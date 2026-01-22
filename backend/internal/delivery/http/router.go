// Package http contains the HTTP handlers and routing logic for the application.
package http

import (
	"github.com/chat-app/backend/internal/delivery/ws"
	"github.com/chat-app/backend/internal/domain"
	"github.com/gin-gonic/gin"
)

type RouterOptions struct {
	UserUC  domain.UserUsecase
	GroupUC domain.GroupUsecase
	ChatUC  domain.MessageUsecase
	Hub     *ws.Hub
}

func SetupRouter(r *gin.Engine, opts RouterOptions) {
	// CORS and basic middleware at the root level
	r.Use(gin.Logger())
	r.Use(func(c *gin.Context) {
		origin := c.Request.Header.Get("Origin")
		if origin != "" {
			c.Writer.Header().Set("Access-Control-Allow-Origin", origin)
		} else {
			c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		}
		c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS, GET, PUT, DELETE")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}
		c.Next()
	})

	// WS route
	r.GET("/ws", func(c *gin.Context) {
		ws.ServeWs(opts.Hub, c)
	})

	userHandler := NewUserHandler(opts.UserUC)
	groupHandler := NewGroupHandler(opts.GroupUC, opts.Hub)
	chatHandler := NewChatHandler(opts.ChatUC)

	api := r
	// Auth routes
	api.POST("/register", userHandler.Register)
	api.POST("/login", userHandler.Login)
	api.GET("/profile", userHandler.Profile)
	api.GET("/users", userHandler.ListUsers)

	// Group routes
	api.POST("/groups", groupHandler.CreateGroup)
	api.POST("/groups/:id/invite", groupHandler.InviteUser)
	api.GET("/users/:id/groups", groupHandler.GetUserGroups)

	// Chat history & Actions
	api.GET("/messages/history", chatHandler.GetHistory)
	api.GET("/messages/:id", chatHandler.GetMessage)
	api.DELETE("/messages/:id", chatHandler.DeleteMessage)
	api.POST("/messages/reaction", chatHandler.ToggleReaction)
	api.POST("/messages/pin", chatHandler.TogglePin)

	// File routes
	api.POST("/upload", UploadFile)
	api.Static("/uploads", "./uploads")
}
