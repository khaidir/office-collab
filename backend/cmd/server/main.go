package main

import (
	"log"

	"os"

	"github.com/chat-app/backend/internal/delivery/http"
	"github.com/chat-app/backend/internal/delivery/ws"
	"github.com/chat-app/backend/internal/infrastructure"
	"github.com/chat-app/backend/internal/repository"
	"github.com/chat-app/backend/internal/usecase"
	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
)

func main() {
	err := godotenv.Load()
	if err != nil {
		log.Printf("Warning: .env file not found: %v", err)
	}

	log.Println("Initializing database...")
	db := infrastructure.NewDB()
	defer db.Close()

	if db.Postgres == nil {
		log.Fatal("Postgres connection failed (nil)")
	}

	err = db.Postgres.Ping()
	if err != nil {
		log.Fatalf("Postgres ping failed: %v", err)
	}
	log.Println("Database connected successfully!")
	userRepo := repository.NewPostgresUserRepository(db.Postgres)
	groupRepo := repository.NewPostgresGroupRepository(db.Postgres)
	msgRepo := repository.NewMongoMessageRepository(db.Mongo)

	// Usecases
	userUC := usecase.NewUserUsecase(userRepo)
	chatUC := usecase.NewChatUsecase(msgRepo, groupRepo, userRepo, db.Redis)
	groupUC := usecase.NewGroupUsecase(groupRepo)

	// Gin Router
	r := gin.New()
	r.Use(gin.Recovery()) // Keep recovery for stability

	// WS Hub
	hub := ws.NewHub(chatUC)
	go hub.Run()

	// Routes
	http.SetupRouter(r, http.RouterOptions{
		UserUC:  userUC,
		GroupUC: groupUC,
		ChatUC:  chatUC,
		Hub:     hub,
	})

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Server starting on :%s", port)
	if err := r.Run(":" + port); err != nil {
		log.Fatal(err)
	}
}
