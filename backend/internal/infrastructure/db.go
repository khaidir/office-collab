package infrastructure

import (
	"context"
	"database/sql"
	"log"
	"os"

	_ "github.com/lib/pq"
	"github.com/redis/go-redis/v9"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

type DB struct {
	Postgres *sql.DB
	Mongo    *mongo.Client
	Redis    *redis.Client
}

func NewDB() *DB {
	pgConn := os.Getenv("POSTGRES_URL")
	log.Printf("Connecting to Postgres with: %s", pgConn)
	if pgConn == "" {
		pgConn = "host=localhost port=5432 user=postgres password=postgres dbname=chat sslmode=disable"
		log.Printf("Using default Postgres connection string")
	}
	db, err := sql.Open("postgres", pgConn)
	if err != nil {
		log.Fatalf("Postgres open error: %v", err)
	}

	err = db.Ping()
	if err != nil {
		log.Printf("Warning: Postgres ping failed: %v", err)
	} else {
		log.Println("Postgres ping successful")
	}

	mongoURI := os.Getenv("MONGO_URI")
	log.Printf("Connecting to Mongo with: %s", mongoURI)
	if mongoURI == "" {
		mongoURI = "mongodb://localhost:2717"
	}
	mongoClient, err := mongo.Connect(context.TODO(), options.Client().ApplyURI(mongoURI))
	if err != nil {
		log.Printf("Mongo connection error: %v", err)
	}

	redisAddr := os.Getenv("REDIS_ADDR")
	log.Printf("Connecting to Redis with: %s", redisAddr)
	if redisAddr == "" {
		redisAddr = "localhost:6379"
	}
	rdb := redis.NewClient(&redis.Options{
		Addr: redisAddr,
	})

	return &DB{
		Postgres: db,
		Mongo:    mongoClient,
		Redis:    rdb,
	}
}

func (db *DB) Close() {
	if db.Postgres != nil {
		db.Postgres.Close()
	}
	if db.Mongo != nil {
		db.Mongo.Disconnect(context.TODO())
	}
	if db.Redis != nil {
		db.Redis.Close()
	}
}
