// Package ws provides a WebSocket hub and client implementation for real-time messaging.
package ws

import (
	"context"
	"encoding/json"
	"log"

	"github.com/chat-app/backend/internal/domain"
)

type Hub struct {
	clients     map[string]*Client // key is userID
	broadcast   chan *domain.Message
	notify      chan *domain.Message // for system notifications
	register    chan *Client
	unregister  chan *Client
	chatUsecase domain.MessageUsecase
}

func NewHub(chatUsecase domain.MessageUsecase) *Hub {
	return &Hub{
		broadcast:   make(chan *domain.Message, 100),
		notify:      make(chan *domain.Message, 100),
		register:    make(chan *Client, 10),
		unregister:  make(chan *Client, 10),
		clients:     make(map[string]*Client),
		chatUsecase: chatUsecase,
	}
}

func (h *Hub) Notify(msg *domain.Message) {
	h.notify <- msg
}

func (h *Hub) broadcastStatus(userID string, status string) {
	msg := &domain.Message{
		Type:     domain.MessageTypeUserStatus,
		SenderID: userID,
		Content:  status,
	}
	msgBytes, _ := json.Marshal(msg)
	for _, client := range h.clients {
		select {
		case client.send <- msgBytes:
		default:
		}
	}
}

func (h *Hub) Run() {
	for {
		select {
		case client := <-h.register:
			// Close old connection if exists for this user to avoid leaks
			if old, ok := h.clients[client.userID]; ok {
				log.Printf("Closing old connection for user: %s (new connection received)", client.userID)
				old.conn.Close()
			}
			h.clients[client.userID] = client
			log.Printf("User %s registered in hub", client.userID)

			// 1. Send current online users to the new client
			// Let's just send individual status messages to the newly connected client
			for id := range h.clients {
				if id == client.userID {
					continue
				}
				statusMsg := &domain.Message{
					Type:     domain.MessageTypeUserStatus,
					SenderID: id,
					Content:  "online",
				}
				msgBytes, _ := json.Marshal(statusMsg)
				client.send <- msgBytes
			}

			// 2. Broadcast new user's online status to others
			h.broadcastStatus(client.userID, "online")

		case client := <-h.unregister:
			if current, ok := h.clients[client.userID]; ok && current == client {
				log.Printf("User %s unregistered from hub", client.userID)
				delete(h.clients, client.userID)
				close(client.send)

				// Broadcast offline status
				h.broadcastStatus(client.userID, "offline")
			}
		case message := <-h.notify:
			// Just forward to the target user without saving to DB
			msgBytes, _ := json.Marshal(message)
			if message.ReceiverID != "" {
				if client, ok := h.clients[message.ReceiverID]; ok {
					select {
					case client.send <- msgBytes:
					default:
					}
				}
			}
		case message := <-h.broadcast:
			if message.Type == domain.MessageTypeTyping {
				msgBytes, _ := json.Marshal(message)
				if message.GroupID != "" {
					for id, client := range h.clients {
						if id == message.SenderID {
							continue
						}
						select {
						case client.send <- msgBytes:
						default:
						}
					}
				} else if message.ReceiverID != "" {
					if client, ok := h.clients[message.ReceiverID]; ok {
						select {
						case client.send <- msgBytes:
						default:
						}
					}
				}
				continue
			}

			// Ensure message has ID and timestamp before broadcasting and saving
			// We can call usecase.SendMessage synchronously or at least set the fields here
			// However, SendMessage also saves to DB.

			// Let's modify the process to be more reliable:
			err := h.chatUsecase.SendMessage(context.Background(), message)
			if err != nil {
				log.Println("Error saving message:", err)
				// We still broadcast it even if save fails? Usually yes, for better UX
			}

			msgBytes, _ := json.Marshal(message)
			if message.GroupID != "" {
				// Broadcast to group members
				for _, client := range h.clients {
					select {
					case client.send <- msgBytes:
					default:
						// If channel is full, we don't want to block the hub
					}
				}
			} else if message.ReceiverID != "" {
				// Private message: send to receiver and sender if online
				if client, ok := h.clients[message.ReceiverID]; ok {
					select {
					case client.send <- msgBytes:
					default:
					}
				}
				// Also send to sender to synchronize across multiple tabs if needed
				if client, ok := h.clients[message.SenderID]; ok {
					select {
					case client.send <- msgBytes:
					default:
					}
				}
			}
		}
	}
}
