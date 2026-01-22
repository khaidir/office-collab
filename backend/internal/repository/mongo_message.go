package repository

import (
	"context"
	"time"

	"github.com/chat-app/backend/internal/domain"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

type mongoMessageRepository struct {
	collection *mongo.Collection
}

func NewMongoMessageRepository(db *mongo.Client) domain.MessageRepository {
	return &mongoMessageRepository{
		collection: db.Database("chat").Collection("messages"),
	}
}

func (r *mongoMessageRepository) Save(ctx context.Context, msg *domain.Message) error {
	msg.CreatedAt = time.Now()
	_, err := r.collection.InsertOne(ctx, msg)
	return err
}

func (r *mongoMessageRepository) GetByID(ctx context.Context, id string) (*domain.Message, error) {
	var msg domain.Message
	err := r.collection.FindOne(ctx, bson.M{"_id": id}).Decode(&msg)
	if err != nil {
		return nil, err
	}
	return &msg, nil
}

func (r *mongoMessageRepository) GetChatHistory(ctx context.Context, user1, user2 string, limit int64) ([]*domain.Message, error) {
	filter := bson.M{
		"$or": []bson.M{
			{"sender_id": user1, "receiver_id": user2},
			{"sender_id": user2, "receiver_id": user1},
		},
	}
	opts := options.Find().SetSort(bson.D{{Key: "created_at", Value: -1}}).SetLimit(limit)
	cursor, err := r.collection.Find(ctx, filter, opts)
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var messages []*domain.Message
	if err := cursor.All(ctx, &messages); err != nil {
		return nil, err
	}

	// Reverse to get chronological order
	for i, j := 0, len(messages)-1; i < j; i, j = i+1, j-1 {
		messages[i], messages[j] = messages[j], messages[i]
	}

	return messages, nil
}

func (r *mongoMessageRepository) GetGroupHistory(ctx context.Context, groupID string, limit int64) ([]*domain.Message, error) {
	filter := bson.M{"group_id": groupID}
	opts := options.Find().SetSort(bson.D{{Key: "created_at", Value: -1}}).SetLimit(limit)
	cursor, err := r.collection.Find(ctx, filter, opts)
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var messages []*domain.Message
	if err := cursor.All(ctx, &messages); err != nil {
		return nil, err
	}

	for i, j := 0, len(messages)-1; i < j; i, j = i+1, j-1 {
		messages[i], messages[j] = messages[j], messages[i]
	}

	return messages, nil
}

func (r *mongoMessageRepository) UpdateReaction(ctx context.Context, messageID, userID, emoji string) error {
	filter := bson.M{"_id": messageID}

	var msg domain.Message
	err := r.collection.FindOne(ctx, filter).Decode(&msg)
	if err != nil {
		return err
	}

	foundEmoji := false
	for i, rct := range msg.Reactions {
		if rct.Emoji == emoji {
			foundEmoji = true
			foundUser := false
			for j, uID := range rct.UserIDs {
				if uID == userID {
					foundUser = true
					// Remove user
					msg.Reactions[i].UserIDs = append(msg.Reactions[i].UserIDs[:j], msg.Reactions[i].UserIDs[j+1:]...)
					break
				}
			}
			if !foundUser {
				msg.Reactions[i].UserIDs = append(msg.Reactions[i].UserIDs, userID)
			}
			if len(msg.Reactions[i].UserIDs) == 0 {
				msg.Reactions = append(msg.Reactions[:i], msg.Reactions[i+1:]...)
			}
			break
		}
	}

	if !foundEmoji {
		msg.Reactions = append(msg.Reactions, domain.Reaction{
			Emoji:   emoji,
			UserIDs: []string{userID},
		})
	}

	_, err = r.collection.UpdateOne(ctx, filter, bson.M{"$set": bson.M{"reactions": msg.Reactions}})
	return err
}

func (r *mongoMessageRepository) UpdatePinStatus(ctx context.Context, messageID string, isPinned bool) error {
	filter := bson.M{"_id": messageID}
	_, err := r.collection.UpdateOne(ctx, filter, bson.M{"$set": bson.M{"is_pinned": isPinned}})
	return err
}

func (r *mongoMessageRepository) Delete(ctx context.Context, id string) error {
	_, err := r.collection.DeleteOne(ctx, bson.M{"_id": id})
	return err
}
