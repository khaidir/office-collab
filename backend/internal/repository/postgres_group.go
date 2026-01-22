package repository

import (
	"context"
	"database/sql"
	"time"

	"github.com/chat-app/backend/internal/domain"
)

type postgresGroupRepository struct {
	db *sql.DB
}

func NewPostgresGroupRepository(db *sql.DB) domain.GroupRepository {
	return &postgresGroupRepository{db: db}
}

func (r *postgresGroupRepository) Create(ctx context.Context, group *domain.Group) error {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	query := `INSERT INTO groups (id, name, creator_id, created_at, updated_at) VALUES ($1, $2, $3, $4, $5)`
	group.CreatedAt = time.Now()
	group.UpdatedAt = time.Now()
	_, err = tx.ExecContext(ctx, query, group.ID, group.Name, group.CreatorID, group.CreatedAt, group.UpdatedAt)
	if err != nil {
		return err
	}

	// Add creator as member
	queryMember := `INSERT INTO group_members (group_id, user_id, joined_at) VALUES ($1, $2, $3)`
	_, err = tx.ExecContext(ctx, queryMember, group.ID, group.CreatorID, group.CreatedAt)
	if err != nil {
		return err
	}

	return tx.Commit()
}

func (r *postgresGroupRepository) GetByID(ctx context.Context, id string) (*domain.Group, error) {
	query := `SELECT id, name, creator_id, created_at FROM groups WHERE id = $1`
	group := &domain.Group{}
	err := r.db.QueryRowContext(ctx, query, id).Scan(&group.ID, &group.Name, &group.CreatorID, &group.CreatedAt)
	if err != nil {
		return nil, err
	}

	// Fetch members
	queryMembers := `SELECT user_id FROM group_members WHERE group_id = $1`
	rows, err := r.db.QueryContext(ctx, queryMembers, id)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		var userID string
		if err := rows.Scan(&userID); err != nil {
			return nil, err
		}
		group.Members = append(group.Members, userID)
	}

	return group, nil
}

func (r *postgresGroupRepository) AddMember(ctx context.Context, groupID, userID string) error {
	query := `INSERT INTO group_members (group_id, user_id, joined_at) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`
	_, err := r.db.ExecContext(ctx, query, groupID, userID, time.Now())
	return err
}

func (r *postgresGroupRepository) RemoveMember(ctx context.Context, groupID, userID string) error {
	query := `DELETE FROM group_members WHERE group_id = $1 AND user_id = $2`
	_, err := r.db.ExecContext(ctx, query, groupID, userID)
	return err
}

func (r *postgresGroupRepository) ListByUser(ctx context.Context, userID string) ([]*domain.Group, error) {
	query := `SELECT g.id, g.name, g.creator_id, g.created_at FROM groups g
              JOIN group_members gm ON g.id = gm.group_id
              WHERE gm.user_id = $1`
	rows, err := r.db.QueryContext(ctx, query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	groups := []*domain.Group{}
	for rows.Next() {
		g := &domain.Group{}
		if err := rows.Scan(&g.ID, &g.Name, &g.CreatorID, &g.CreatedAt); err != nil {
			return nil, err
		}
		groups = append(groups, g)
	}
	return groups, nil
}
