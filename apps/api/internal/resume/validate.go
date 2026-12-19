package resume

import (
	"fmt"
	"net/mail"
	"net/url"
	"regexp"
	"strings"
	"unicode/utf8"
)

const (
	maxItems      = 50
	maxHighlights = 20
	maxKeywords   = 50
	maxShort      = 200
	maxText       = 4000
)

var (
	monthRe    = regexp.MustCompile(`^\d{4}-(0[1-9]|1[0-2])$`)
	templateRe = regexp.MustCompile(`^[a-z0-9][a-z0-9-]{0,39}$`)
	localeRe   = regexp.MustCompile(`^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$`)
)

// FieldError describes one invalid field.
type FieldError struct {
	Field   string `json:"field"`
	Message string `json:"message"`
}

// ValidationError aggregates field errors and maps to HTTP 422.
type ValidationError struct{ Fields []FieldError }

func (e *ValidationError) Error() string {
	parts := make([]string, len(e.Fields))
	for i, f := range e.Fields {
		parts[i] = f.Field + ": " + f.Message
	}
	return "validation failed: " + strings.Join(parts, "; ")
}

type checker struct{ errs []FieldError }

func (c *checker) add(field, msg string) { c.errs = append(c.errs, FieldError{field, msg}) }
func (c *checker) err() error {
	if len(c.errs) == 0 {
		return nil
	}
	return &ValidationError{Fields: c.errs}
}

func (c *checker) str(field, v string, max int) {
	if utf8.RuneCountInString(v) > max {
		c.add(field, fmt.Sprintf("must be at most %d characters", max))
	}
}

func (c *checker) month(field, v string) {
	if v != "" && !monthRe.MatchString(v) {
		c.add(field, "must be YYYY-MM")
	}
}

func (c *checker) url(field, v string) {
	if v == "" {
		return
	}
	c.str(field, v, 500)
	u, err := url.Parse(v)
	if err != nil || (u.Scheme != "http" && u.Scheme != "https") || u.Host == "" {
		c.add(field, "must be an http(s) URL")
	}
}

func (c *checker) list(field string, n, max int) bool {
	if n > max {
		c.add(field, fmt.Sprintf("must have at most %d items", max))
		return false
	}
	return true
}

func (c *checker) strs(field string, vs []string, maxN, maxLen int) {
	if !c.list(field, len(vs), maxN) {
		return
	}
	for i, v := range vs {
		c.str(fmt.Sprintf("%s[%d]", field, i), v, maxLen)
	}
}

func validateTitle(c *checker, v string) {
	v = strings.TrimSpace(v)
	if v == "" {
		c.add("title", "is required")
	}
	c.str("title", v, 120)
}

func validateTemplate(c *checker, v string) {
	if !templateRe.MatchString(v) {
		c.add("template", "must be a lowercase slug (a-z, 0-9, -)")
	}
}

func validateLocale(c *checker, v string) {
	if len(v) > 16 || !localeRe.MatchString(v) {
		c.add("locale", "must be a language tag such as en or id-ID")
	}
}

// Validate checks a Content value. Nil slices are fine; they are normalised on save.
func (ct *Content) Validate() error {
	c := &checker{}
	ct.validate(c)
	return c.err()
}

func (ct *Content) validate(c *checker) {
	b := ct.Basics
	c.str("content.basics.name", b.Name, maxShort)
	c.str("content.basics.label", b.Label, maxShort)
	c.str("content.basics.phone", b.Phone, 40)
	c.str("content.basics.location", b.Location, maxShort)
	c.str("content.basics.summary", b.Summary, maxText)
	c.url("content.basics.website", b.Website)
	if b.Email != "" {
		if _, err := mail.ParseAddress(b.Email); err != nil || len(b.Email) > 254 {
			c.add("content.basics.email", "must be a valid email address")
		}
	}
	if c.list("content.basics.profiles", len(b.Profiles), 20) {
		for i, p := range b.Profiles {
			c.str(fmt.Sprintf("content.basics.profiles[%d].network", i), p.Network, 60)
			c.url(fmt.Sprintf("content.basics.profiles[%d].url", i), p.URL)
		}
	}
	if c.list("content.work", len(ct.Work), maxItems) {
		for i, w := range ct.Work {
			p := fmt.Sprintf("content.work[%d]", i)
			c.str(p+".company", w.Company, maxShort)
			c.str(p+".position", w.Position, maxShort)
			c.str(p+".location", w.Location, maxShort)
			c.month(p+".start_date", w.StartDate)
			c.month(p+".end_date", w.EndDate)
			if w.StartDate != "" && w.EndDate != "" && w.EndDate < w.StartDate {
				c.add(p+".end_date", "must not be before start_date")
			}
			c.strs(p+".highlights", w.Highlights, maxHighlights, 500)
		}
	}
	if c.list("content.education", len(ct.Education), maxItems) {
		for i, e := range ct.Education {
			p := fmt.Sprintf("content.education[%d]", i)
			c.str(p+".institution", e.Institution, maxShort)
			c.str(p+".area", e.Area, maxShort)
			c.str(p+".study_type", e.StudyType, maxShort)
			c.str(p+".score", e.Score, 40)
			c.month(p+".start_date", e.StartDate)
			c.month(p+".end_date", e.EndDate)
			if e.StartDate != "" && e.EndDate != "" && e.EndDate < e.StartDate {
				c.add(p+".end_date", "must not be before start_date")
			}
		}
	}
	if c.list("content.skills", len(ct.Skills), maxItems) {
		for i, s := range ct.Skills {
			p := fmt.Sprintf("content.skills[%d]", i)
			c.str(p+".name", s.Name, 80)
			c.strs(p+".keywords", s.Keywords, maxKeywords, 60)
		}
	}
	if c.list("content.projects", len(ct.Projects), maxItems) {
		for i, pr := range ct.Projects {
			p := fmt.Sprintf("content.projects[%d]", i)
			c.str(p+".name", pr.Name, maxShort)
			c.str(p+".description", pr.Description, maxText)
			c.url(p+".url", pr.URL)
			c.strs(p+".highlights", pr.Highlights, maxHighlights, 500)
		}
	}
	if c.list("content.languages", len(ct.Languages), 20) {
		for i, l := range ct.Languages {
			c.str(fmt.Sprintf("content.languages[%d].language", i), l.Language, 60)
			c.str(fmt.Sprintf("content.languages[%d].fluency", i), l.Fluency, 60)
		}
	}
}

// Validate checks a create request and applies defaults in place.
func (in *CreateInput) Validate() error {
	c := &checker{}
	in.Title = strings.TrimSpace(in.Title)
	if in.Template == "" {
		in.Template = "classic"
	}
	if in.Locale == "" {
		in.Locale = "en"
	}
	validateTitle(c, in.Title)
	validateTemplate(c, in.Template)
	validateLocale(c, in.Locale)
	if in.Content != nil {
		in.Content.validate(c)
	}
	return c.err()
}

// Validate checks an update request.
func (in *UpdateInput) Validate() error {
	c := &checker{}
	if in.Version < 1 {
		c.add("version", "is required (the version you last read)")
	}
	if in.Title != nil {
		t := strings.TrimSpace(*in.Title)
		in.Title = &t
		validateTitle(c, t)
	}
	if in.Template != nil {
		validateTemplate(c, *in.Template)
	}
	if in.Locale != nil {
		validateLocale(c, *in.Locale)
	}
	if in.Content != nil {
		in.Content.validate(c)
	}
	return c.err()
}
