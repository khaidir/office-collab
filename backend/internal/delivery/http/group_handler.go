package http

import (
	"net/http"
	"time"

	"github.com/chat-app/backend/internal/delivery/ws"
	"github.com/chat-app/backend/internal/domain"
	"github.com/gin-gonic/gin"
)

type GroupHandler struct {
	groupUsecase domain.GroupUsecase
	hub          *ws.Hub
}

func NewGroupHandler(gu domain.GroupUsecase, hub *ws.Hub) *GroupHandler {
	return &GroupHandler{groupUsecase: gu, hub: hub}
}

func (h *GroupHandler) CreateGroup(c *gin.Context) {
	var body struct {
		Name      string `json:"name"`
		CreatorID string `json:"creator_id"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	group, err := h.groupUsecase.CreateGroup(c.Request.Context(), body.Name, body.CreatorID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, group)
}

func (h *GroupHandler) InviteUser(c *gin.Context) {
	groupID := c.Param("id")
	var body struct {
		UserID string `json:"user_id"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := h.groupUsecase.InviteUser(c.Request.Context(), groupID, body.UserID); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	// Notify user about group invitation in real-time
	if h.hub != nil {
		h.hub.Notify(&domain.Message{
			Type:       domain.MessageTypeNotification,
			Content:    "You have been invited to a new group",
			ReceiverID: body.UserID,
			GroupID:    groupID,
			CreatedAt:  time.Now(),
		})
	}

	c.JSON(http.StatusOK, gin.H{"message": "invited"})
}

func (h *GroupHandler) GetUserGroups(c *gin.Context) {
	userID := c.Param("id")
	groups, err := h.groupUsecase.GetUserGroups(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, groups)
}
