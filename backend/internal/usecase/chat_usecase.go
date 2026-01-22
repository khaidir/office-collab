package usecase

import (
	"context"
	"log"
	"time"

	"github.com/chat-app/backend/internal/domain"
	"github.com/google/uuid"
	"github.com/redis/go-redis/v9"
)

type chatUsecase struct {
	msgRepo   domain.MessageRepository
	groupRepo domain.GroupRepository
	userRepo  domain.UserRepository
	redis     *redis.Client
}

func NewChatUsecase(msgRepo domain.MessageRepository, groupRepo domain.GroupRepository, userRepo domain.UserRepository, redis *redis.Client) domain.MessageUsecase {
	return &chatUsecase{msgRepo: msgRepo, groupRepo: groupRepo, userRepo: userRepo, redis: redis}
}

func (u *chatUsecase) SendMessage(ctx context.Context, msg *domain.Message) error {
	msg.ID = uuid.New().String()
	// Ensure sender name is populated if missing
	if msg.SenderName == "" {
		msg.SenderName = u.getUserName(ctx, msg.SenderID)
	}

	// Fetch ReplyTo message info for real-time distribution
	if msg.ReplyToID != "" && msg.ReplyTo == nil {
		replyTo, _ := u.msgRepo.GetByID(ctx, msg.ReplyToID)
		if replyTo != nil {
			msg.ReplyTo = replyTo
		}
	}

	err := u.msgRepo.Save(ctx, msg)
	if err == nil {
		// Background task: Analytics or indexing
		go func(m *domain.Message) {
			log.Printf("Background task: Indexing message %s", m.ID)
			time.Sleep(500 * time.Millisecond)
		}(msg)
	}
	return err
}

func (u *chatUsecase) GetHistory(ctx context.Context, userID, targetID string, isGroup bool) ([]*domain.Message, error) {
	var messages []*domain.Message
	var err error
	if isGroup {
		messages, err = u.msgRepo.GetGroupHistory(ctx, targetID, 50)
	} else {
		messages, err = u.msgRepo.GetChatHistory(ctx, userID, targetID, 50)
	}

	if err != nil {
		return nil, err
	}

	// Populate sender names using caching and reply_to info
	for _, m := range messages {
		if m.SenderName == "" || m.SenderName == "Anonymous" {
			m.SenderName = u.getUserName(ctx, m.SenderID)
		}
		if m.ReplyToID != "" && m.ReplyTo == nil {
			replyTo, _ := u.msgRepo.GetByID(ctx, m.ReplyToID)
			if replyTo != nil {
				m.ReplyTo = replyTo
			}
		}
	}

	return messages, nil
}

func (u *chatUsecase) GetByID(ctx context.Context, messageID string) (*domain.Message, error) {
	msg, err := u.msgRepo.GetByID(ctx, messageID)
	if err != nil {
		return nil, err
	}
	if msg.SenderName == "" || msg.SenderName == "Anonymous" {
		msg.SenderName = u.getUserName(ctx, msg.SenderID)
	}
	return msg, nil
}

func (u *chatUsecase) ToggleReaction(ctx context.Context, messageID, userID, emoji string) error {
	return u.msgRepo.UpdateReaction(ctx, messageID, userID, emoji)
}

func (u *chatUsecase) TogglePin(ctx context.Context, messageID string) error {
	msg, err := u.msgRepo.GetByID(ctx, messageID)
	if err != nil {
		return err
	}
	return u.msgRepo.UpdatePinStatus(ctx, messageID, !msg.IsPinned)
}

func (u *chatUsecase) DeleteMessage(ctx context.Context, messageID, userID string) error {
	msg, err := u.msgRepo.GetByID(ctx, messageID)
	if err != nil {
		return err
	}

	// Basic security: only sender can delete their own message
	// In a real app, group admins might also be allowed to delete
	if msg.SenderID != userID {
		return domain.ErrUnauthorized // Assuming this exists or I'll just return an error
	}

	return u.msgRepo.Delete(ctx, messageID)
}

func (u *chatUsecase) getUserName(ctx context.Context, userID string) string {
	if u.redis != nil {
		cachedName, err := u.redis.Get(ctx, "user:name:"+userID).Result()
		if err == nil && cachedName != "" {
			return cachedName
		}
	}

	user, err := u.userRepo.GetByID(ctx, userID)
	if err == nil && user != nil {
		if u.redis != nil {
			u.redis.Set(ctx, "user:name:"+userID, user.Username, 24*time.Hour)
		}
		return user.Username
	}

	return "Anonymous"
}

type groupUsecase struct {
	groupRepo domain.GroupRepository
}

func NewGroupUsecase(repo domain.GroupRepository) domain.GroupUsecase {
	return &groupUsecase{groupRepo: repo}
}

func (u *groupUsecase) CreateGroup(ctx context.Context, name, creatorID string) (*domain.Group, error) {
	group := &domain.Group{
		ID:        uuid.New().String(),
		Name:      name,
		CreatorID: creatorID,
	}
	err := u.groupRepo.Create(ctx, group)
	if err == nil {
		go func(gID string) {
			log.Printf("Background task: Setting up group initial state for %s", gID)
		}(group.ID)
	}
	return group, err
}

func (u *groupUsecase) InviteUser(ctx context.Context, groupID, userID string) error {
	return u.groupRepo.AddMember(ctx, groupID, userID)
}

func (u *groupUsecase) GetUserGroups(ctx context.Context, userID string) ([]*domain.Group, error) {
	return u.groupRepo.ListByUser(ctx, userID)
}
