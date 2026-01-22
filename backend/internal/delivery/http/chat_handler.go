package http

import (
	"log"
	"net/http"

	"github.com/chat-app/backend/internal/domain"
	"github.com/gin-gonic/gin"
)

type ChatHandler struct {
	ChatUC domain.MessageUsecase
}

func NewChatHandler(chatUC domain.MessageUsecase) *ChatHandler {
	return &ChatHandler{ChatUC: chatUC}
}

func (h *ChatHandler) GetHistory(c *gin.Context) {
	userID := c.Query("user_id")
	targetID := c.Query("target_id")
	isGroupStr := c.Query("is_group")

	log.Printf("GetHistory called: user_id=%s, target_id=%s, is_group=%s", userID, targetID, isGroupStr)

	if userID == "" || targetID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "user_id and target_id are required"})
		return
	}

	isGroup := isGroupStr == "true"

	messages, err := h.ChatUC.GetHistory(c.Request.Context(), userID, targetID, isGroup)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch history"})
		return
	}

	c.JSON(http.StatusOK, messages)
}

func (h *ChatHandler) ToggleReaction(c *gin.Context) {
	var req struct {
		MessageID string `json:"message_id"`
		UserID    string `json:"user_id"`
		Emoji     string `json:"emoji"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.ChatUC.ToggleReaction(c.Request.Context(), req.MessageID, req.UserID, req.Emoji); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"status": "success"})
}

func (h *ChatHandler) TogglePin(c *gin.Context) {
	var req struct {
		MessageID string `json:"message_id"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.ChatUC.TogglePin(c.Request.Context(), req.MessageID); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"status": "success"})
}

func (h *ChatHandler) GetMessage(c *gin.Context) {
	msgID := c.Param("id")
	msg, err := h.ChatUC.GetByID(c.Request.Context(), msgID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "message not found"})
		return
	}
	c.JSON(http.StatusOK, msg)
}

func (h *ChatHandler) DeleteMessage(c *gin.Context) {
	msgID := c.Param("id")
	userID := c.Query("user_id") // In real app, get from auth context

	if userID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "user_id is required"})
		return
	}

	if err := h.ChatUC.DeleteMessage(c.Request.Context(), msgID, userID); err != nil {
		if err == domain.ErrUnauthorized {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		}
		return
	}

	c.JSON(http.StatusOK, gin.H{"status": "success"})
}
