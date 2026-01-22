package usecase

import (
	"context"
	"errors"
	"log"
	"time"

	"github.com/chat-app/backend/internal/domain"
	"github.com/chat-app/backend/pkg/utils"
	"github.com/google/uuid"
)

type userUsecase struct {
	userRepo domain.UserRepository
}

func NewUserUsecase(repo domain.UserRepository) domain.UserUsecase {
	return &userUsecase{userRepo: repo}
}

func (u *userUsecase) Register(ctx context.Context, user *domain.User) error {
	existingEmail, err := u.userRepo.GetByEmail(ctx, user.Email)
	if err != nil {
		return err
	}
	if existingEmail != nil {
		return errors.New("email already exists")
	}

	existingUsername, err := u.userRepo.GetByUsername(ctx, user.Username)
	if err != nil {
		return err
	}
	if existingUsername != nil {
		return errors.New("username already exists")
	}

	user.ID = uuid.New().String()
	hashed, err := utils.HashPassword(user.Password)
	if err != nil {
		return err
	}
	user.Password = hashed

	err = u.userRepo.Create(ctx, user)
	if err == nil {
		// Example of background process using goroutine
		go func(email string) {
			log.Printf("Background task: Sending welcome email to %s", email)
			// Simulate long task
			time.Sleep(2 * time.Second)
			log.Printf("Background task: Welcome email sent to %s", email)
		}(user.Email)
	}

	return err
}

func (u *userUsecase) Login(ctx context.Context, email, password string) (string, *domain.User, error) {
	user, err := u.userRepo.GetByEmail(ctx, email)
	if err != nil || user == nil {
		return "", nil, errors.New("invalid credentials")
	}

	if !utils.CheckPasswordHash(password, user.Password) {
		return "", nil, errors.New("invalid credentials")
	}

	token, err := utils.GenerateJWT(user.ID)
	if err != nil {
		return "", nil, err
	}

	return token, user, nil
}

func (u *userUsecase) GetProfile(ctx context.Context, id string) (*domain.User, error) {
	return u.userRepo.GetByID(ctx, id)
}

func (u *userUsecase) ListUsers(ctx context.Context) ([]*domain.User, error) {
	return u.userRepo.List(ctx)
}
