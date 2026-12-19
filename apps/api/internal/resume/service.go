package resume

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"

	"github.com/bongkar-cv/bongkar-cv/apps/api/internal/store"
)

var (
	// ErrNotFound is returned when the resume does not exist or the token is wrong.
	// The two cases are deliberately indistinguishable to callers.
	ErrNotFound = errors.New("resume not found")
	// ErrConflict is returned when the supplied version is stale.
	ErrConflict = errors.New("resume was modified by someone else")
)

// Repository is the persistence surface the service needs; *store.Queries implements it.
type Repository interface {
	CreateResume(ctx context.Context, arg store.CreateResumeParams) (store.Resume, error)
	GetResume(ctx context.Context, id uuid.UUID) (store.Resume, error)
	UpdateResume(ctx context.Context, arg store.UpdateResumeParams) (store.Resume, error)
	DeleteResume(ctx context.Context, arg store.DeleteResumeParams) (int64, error)
}

// Service holds the resume business rules.
type Service struct{ repo Repository }

func NewService(repo Repository) *Service { return &Service{repo: repo} }

func newToken() (token string, hash []byte, err error) {
	b := make([]byte, 32)
	if _, err = rand.Read(b); err != nil {
		return "", nil, fmt.Errorf("generate token: %w", err)
	}
	token = base64.RawURLEncoding.EncodeToString(b)
	return token, hashToken(token), nil
}

func hashToken(t string) []byte {
	h := sha256.Sum256([]byte(t))
	return h[:]
}

// Create stores a new resume and returns it with its one-time owner token.
func (s *Service) Create(ctx context.Context, in CreateInput) (Resume, string, error) {
	if err := in.Validate(); err != nil {
		return Resume{}, "", err
	}
	content := Content{}
	if in.Content != nil {
		content = *in.Content
	}
	raw, err := encode(content)
	if err != nil {
		return Resume{}, "", err
	}
	token, hash, err := newToken()
	if err != nil {
		return Resume{}, "", err
	}
	row, err := s.repo.CreateResume(ctx, store.CreateResumeParams{
		OwnerTokenHash: hash, Title: in.Title, Template: in.Template, Locale: in.Locale, Content: raw,
	})
	if err != nil {
		return Resume{}, "", fmt.Errorf("create resume: %w", err)
	}
	res, err := toResume(row)
	return res, token, err
}

// Get returns a resume if the token owns it.
func (s *Service) Get(ctx context.Context, id uuid.UUID, token string) (Resume, error) {
	row, err := s.owned(ctx, id, token)
	if err != nil {
		return Resume{}, err
	}
	return toResume(row)
}

// Update applies a partial update guarded by the owner token and version.
func (s *Service) Update(ctx context.Context, id uuid.UUID, token string, in UpdateInput) (Resume, error) {
	if _, err := s.owned(ctx, id, token); err != nil {
		return Resume{}, err
	}
	if err := in.Validate(); err != nil {
		return Resume{}, err
	}
	p := store.UpdateResumeParams{ID: id, OwnerTokenHash: hashToken(token), Version: in.Version}
	if in.Title != nil {
		p.Title = pgtype.Text{String: *in.Title, Valid: true}
	}
	if in.Template != nil {
		p.Template = pgtype.Text{String: *in.Template, Valid: true}
	}
	if in.Locale != nil {
		p.Locale = pgtype.Text{String: *in.Locale, Valid: true}
	}
	if in.Content != nil {
		raw, err := encode(*in.Content)
		if err != nil {
			return Resume{}, err
		}
		p.Content = raw
	}
	row, err := s.repo.UpdateResume(ctx, p)
	switch {
	case errors.Is(err, pgx.ErrNoRows):
		// Owner was verified above, so no row means the version moved (or it was deleted meanwhile).
		return Resume{}, ErrConflict
	case err != nil:
		return Resume{}, fmt.Errorf("update resume: %w", err)
	}
	return toResume(row)
}

// Delete removes a resume owned by the token.
func (s *Service) Delete(ctx context.Context, id uuid.UUID, token string) error {
	if token == "" {
		return ErrNotFound
	}
	n, err := s.repo.DeleteResume(ctx, store.DeleteResumeParams{ID: id, OwnerTokenHash: hashToken(token)})
	if err != nil {
		return fmt.Errorf("delete resume: %w", err)
	}
	if n == 0 {
		return ErrNotFound
	}
	return nil
}

func (s *Service) owned(ctx context.Context, id uuid.UUID, token string) (store.Resume, error) {
	if token == "" {
		return store.Resume{}, ErrNotFound
	}
	row, err := s.repo.GetResume(ctx, id)
	if errors.Is(err, pgx.ErrNoRows) {
		return store.Resume{}, ErrNotFound
	}
	if err != nil {
		return store.Resume{}, fmt.Errorf("get resume: %w", err)
	}
	if subtle.ConstantTimeCompare(row.OwnerTokenHash, hashToken(token)) != 1 {
		return store.Resume{}, ErrNotFound
	}
	return row, nil
}

func encode(c Content) ([]byte, error) {
	c.normalize()
	return json.Marshal(c)
}

func toResume(row store.Resume) (Resume, error) {
	var c Content
	if err := json.Unmarshal(row.Content, &c); err != nil {
		return Resume{}, fmt.Errorf("decode content: %w", err)
	}
	c.normalize()
	return Resume{
		ID: row.ID, Title: row.Title, Template: row.Template, Locale: row.Locale,
		Content: c, Version: row.Version, CreatedAt: row.CreatedAt, UpdatedAt: row.UpdatedAt,
	}, nil
}

// normalize replaces nil slices with empty ones so JSON output is stable ([] not null).
func (c *Content) normalize() {
	if c.Basics.Profiles == nil {
		c.Basics.Profiles = []Profile{}
	}
	if c.Work == nil {
		c.Work = []Work{}
	}
	for i := range c.Work {
		if c.Work[i].Highlights == nil {
			c.Work[i].Highlights = []string{}
		}
	}
	if c.Education == nil {
		c.Education = []Education{}
	}
	if c.Skills == nil {
		c.Skills = []SkillGroup{}
	}
	for i := range c.Skills {
		if c.Skills[i].Keywords == nil {
			c.Skills[i].Keywords = []string{}
		}
	}
	if c.Projects == nil {
		c.Projects = []Project{}
	}
	for i := range c.Projects {
		if c.Projects[i].Highlights == nil {
			c.Projects[i].Highlights = []string{}
		}
	}
	if c.Languages == nil {
		c.Languages = []Language{}
	}
}
