// Package resume implements the resume domain: types, validation, service and HTTP handlers.
package resume

import (
	"time"

	"github.com/google/uuid"
)

// Content is the structured body of a resume (modelled on the JSON Resume schema).
type Content struct {
	Basics    Basics       `json:"basics"`
	Work      []Work       `json:"work"`
	Education []Education  `json:"education"`
	Skills    []SkillGroup `json:"skills"`
	Projects  []Project    `json:"projects"`
	Languages []Language   `json:"languages"`
}

type Basics struct {
	Name     string    `json:"name"`
	Label    string    `json:"label"`
	Email    string    `json:"email"`
	Phone    string    `json:"phone"`
	Website  string    `json:"website"`
	Location string    `json:"location"`
	Summary  string    `json:"summary"`
	Profiles []Profile `json:"profiles"`
}

type Profile struct {
	Network string `json:"network"`
	URL     string `json:"url"`
}

type Work struct {
	Company    string   `json:"company"`
	Position   string   `json:"position"`
	Location   string   `json:"location"`
	StartDate  string   `json:"start_date"` // YYYY-MM
	EndDate    string   `json:"end_date"`   // YYYY-MM, empty = present
	Highlights []string `json:"highlights"`
}

type Education struct {
	Institution string `json:"institution"`
	Area        string `json:"area"`
	StudyType   string `json:"study_type"`
	StartDate   string `json:"start_date"`
	EndDate     string `json:"end_date"`
	Score       string `json:"score"`
}

type SkillGroup struct {
	Name     string   `json:"name"`
	Keywords []string `json:"keywords"`
}

type Project struct {
	Name        string   `json:"name"`
	Description string   `json:"description"`
	URL         string   `json:"url"`
	Highlights  []string `json:"highlights"`
}

type Language struct {
	Language string `json:"language"`
	Fluency  string `json:"fluency"`
}

// Resume is the API representation of a stored resume. It never includes the token hash.
type Resume struct {
	ID        uuid.UUID `json:"id"`
	Title     string    `json:"title"`
	Template  string    `json:"template"`
	Locale    string    `json:"locale"`
	Content   Content   `json:"content"`
	Version   int32     `json:"version"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

// CreateInput is the body of POST /resumes.
type CreateInput struct {
	Title    string   `json:"title"`
	Template string   `json:"template"`
	Locale   string   `json:"locale"`
	Content  *Content `json:"content"`
}

// UpdateInput is the body of PATCH /resumes/{id}. Nil fields are left unchanged.
// Version is required and must equal the stored version (optimistic concurrency).
type UpdateInput struct {
	Title    *string  `json:"title"`
	Template *string  `json:"template"`
	Locale   *string  `json:"locale"`
	Content  *Content `json:"content"`
	Version  int32    `json:"version"`
}
