package ws

import (
	"encoding/json"
	"log"
	"net/http"
	"time"

	"github.com/chat-app/backend/internal/domain"
	"github.com/chat-app/backend/pkg/utils"
	"github.com/gin-gonic/gin"
	"github.com/gorilla/websocket"
)

const (
	writeWait      = 10 * time.Second
	pongWait       = 60 * time.Second
	pingPeriod     = (pongWait * 9) / 10
	maxMessageSize = 512 * 1024 // 512KB
)

var upgrader = websocket.Upgrader{
	ReadBufferSize:  1024,
	WriteBufferSize: 1024,
	CheckOrigin: func(r *http.Request) bool {
		return true // For dev
	},
}

type Client struct {
	hub    *Hub
	conn   *websocket.Conn
	send   chan []byte
	userID string
}

func (c *Client) readPump() {
	defer func() {
		log.Printf("readPump terminating for user: %s", c.userID)
		c.hub.unregister <- c
		c.conn.Close()
	}()
	c.conn.SetReadLimit(maxMessageSize)
	c.conn.SetReadDeadline(time.Now().Add(pongWait))
	c.conn.SetPongHandler(func(string) error { c.conn.SetReadDeadline(time.Now().Add(pongWait)); return nil })
	for {
		_, message, err := c.conn.ReadMessage()
		if err != nil {
			if websocket.IsUnexpectedCloseError(err, websocket.CloseGoingAway, websocket.CloseAbnormalClosure) {
				log.Printf("readPump error for user %s: %v", c.userID, err)
			} else {
				log.Printf("readPump closed for user %s: %v", c.userID, err)
			}
			break
		}

		var chatMsg domain.Message
		if err := json.Unmarshal(message, &chatMsg); err != nil {
			log.Printf("json unmarshal error: %v", err)
			continue
		}

		// Ignore client-side keep-alive pings
		if chatMsg.Type == "ping" {
			continue
		}

		chatMsg.SenderID = c.userID
		c.hub.broadcast <- &chatMsg
	}
}

func (c *Client) writePump() {
	ticker := time.NewTicker(pingPeriod)
	defer func() {
		ticker.Stop()
		c.conn.Close()
	}()
	for {
		select {
		case message, ok := <-c.send:
			c.conn.SetWriteDeadline(time.Now().Add(writeWait))
			if !ok {
				c.conn.WriteMessage(websocket.CloseMessage, []byte{})
				return
			}

			if err := c.conn.WriteMessage(websocket.TextMessage, message); err != nil {
				return
			}
		case <-ticker.C:
			c.conn.SetWriteDeadline(time.Now().Add(writeWait))
			if err := c.conn.WriteMessage(websocket.PingMessage, nil); err != nil {
				return
			}
		}
	}
}

func ServeWs(hub *Hub, c *gin.Context) {
	// Support both token and user_id for flexibility
	token := c.Query("token")
	userID := c.Query("user_id")

	if token != "" {
		fromToken, err := utils.ValidateJWT(token)
		if err == nil {
			userID = fromToken
		} else {
			log.Printf("WS Token validation failed: %v", err)
		}
	}

	if userID == "" {
		log.Println("Rejecting WS: identity missing (no valid token or user_id)")
		c.JSON(http.StatusBadRequest, gin.H{"error": "Authentication required (token or user_id)"})
		return
	}

	log.Printf("Attempting WS upgrade for user: %s", userID)
	conn, err := upgrader.Upgrade(c.Writer, c.Request, nil)
	if err != nil {
		log.Printf("WS Upgrade Error for user %s: %v", userID, err)
		return
	}
	client := &Client{hub: hub, conn: conn, send: make(chan []byte, 256), userID: userID}
	client.hub.register <- client

	go client.writePump()
	go client.readPump()
	log.Printf("WS connection established for user: %s", userID)
}
