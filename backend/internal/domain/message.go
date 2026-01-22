package domain

import (
	"context"
	"errors"
	"time"
)

var (
	ErrUnauthorized = errors.New("unauthorized")
)

type MessageType string

const (
	MessageTypeText         MessageType = "text"
	MessageTypeFile         MessageType = "file"
	MessageTypeNotification MessageType = "notification"
	MessageTypeUserStatus   MessageType = "user_status"
	MessageTypeTyping       MessageType = "typing"
)

type Message struct {
	ID         string      `json:"id" bson:"_id,omitempty"`
	SenderID   string      `json:"sender_id" bson:"sender_id"`
	SenderName string      `json:"sender_name,omitempty" bson:"sender_name,omitempty"`
	ReceiverID string      `json:"receiver_id,omitempty" bson:"receiver_id,omitempty"` // For 1-on-1
	GroupID    string      `json:"group_id,omitempty" bson:"group_id,omitempty"`       // For group chat
	Type       MessageType `json:"type" bson:"type"`
	Content    string      `json:"content" bson:"content"` // This will be the encrypted content
	FileURL    string      `json:"file_url,omitempty" bson:"file_url,omitempty"`
	FileName   string      `json:"file_name,omitempty" bson:"file_name,omitempty"`
	CreatedAt  time.Time   `json:"created_at" bson:"created_at"`
	IsPinned   bool        `json:"is_pinned" bson:"is_pinned"`
	Reactions  []Reaction  `json:"reactions,omitempty" bson:"reactions,omitempty"`
	ReplyToID  string      `json:"reply_to_id,omitempty" bson:"reply_to_id,omitempty"`
	ReplyTo    *Message    `json:"reply_to,omitempty" bson:"reply_to,omitempty"`
	IsForwarded bool       `json:"is_forwarded" bson:"is_forwarded"`
	ForwardedFrom string   `json:"forwarded_from,omitempty" bson:"forwarded_from,omitempty"`
}

type Reaction struct {
	Emoji   string   `json:"emoji" bson:"emoji"`
	UserIDs []string `json:"user_ids" bson:"user_ids"`
}

type MessageRepository interface {
	Save(ctx context.Context, msg *Message) error
	GetByID(ctx context.Context, id string) (*Message, error)
	GetChatHistory(ctx context.Context, user1, user2 string, limit int64) ([]*Message, error)
	GetGroupHistory(ctx context.Context, groupID string, limit int64) ([]*Message, error)
	UpdateReaction(ctx context.Context, messageID, userID, emoji string) error
	UpdatePinStatus(ctx context.Context, messageID string, isPinned bool) error
	Delete(ctx context.Context, id string) error
}

type MessageUsecase interface {
	SendMessage(ctx context.Context, msg *Message) error
	GetHistory(ctx context.Context, userID, targetID string, isGroup bool) ([]*Message, error)
	GetByID(ctx context.Context, messageID string) (*Message, error)
	ToggleReaction(ctx context.Context, messageID, userID, emoji string) error
	TogglePin(ctx context.Context, messageID string) error
	DeleteMessage(ctx context.Context, messageID, userID string) error
}
