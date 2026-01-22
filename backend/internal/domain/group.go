package domain

import (
	"context"
	"time"
)

type Group struct {
	ID          string    `json:"id" bson:"_id,omitempty"`
	Name        string    `json:"name" bson:"name"`
	CreatorID   string    `json:"creator_id" bson:"creator_id"`
	Members     []string  `json:"members" bson:"members"` // List of User IDs
	CreatedAt   time.Time `json:"created_at" bson:"created_at"`
	UpdatedAt   time.Time `json:"updated_at" bson:"updated_at"`
}

type GroupRepository interface {
	Create(ctx context.Context, group *Group) error
	GetByID(ctx context.Context, id string) (*Group, error)
	AddMember(ctx context.Context, groupID, userID string) error
	RemoveMember(ctx context.Context, groupID, userID string) error
	ListByUser(ctx context.Context, userID string) ([]*Group, error)
}

type GroupUsecase interface {
	CreateGroup(ctx context.Context, name, creatorID string) (*Group, error)
	InviteUser(ctx context.Context, groupID, userID string) error
	GetUserGroups(ctx context.Context, userID string) ([]*Group, error)
}
