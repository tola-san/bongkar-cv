package resume

import (
	"bytes"
	"context"
	"encoding/json"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"

	"github.com/bongkar-cv/bongkar-cv/apps/api/internal/store"
)

// memRepo is an in-memory Repository that mimics the SQL semantics.
type memRepo struct{ rows map[uuid.UUID]store.Resume }

func (m *memRepo) CreateResume(_ context.Context, a store.CreateResumeParams) (store.Resume, error) {
	r := store.Resume{ID: uuid.New(), OwnerTokenHash: a.OwnerTokenHash, Title: a.Title, Template: a.Template,
		Locale: a.Locale, Content: a.Content, Version: 1, CreatedAt: time.Now(), UpdatedAt: time.Now()}
	m.rows[r.ID] = r
	return r, nil
}

func (m *memRepo) GetResume(_ context.Context, id uuid.UUID) (store.Resume, error) {
	r, ok := m.rows[id]
	if !ok {
		return store.Resume{}, pgx.ErrNoRows
	}
	return r, nil
}

func (m *memRepo) UpdateResume(_ context.Context, a store.UpdateResumeParams) (store.Resume, error) {
	r, ok := m.rows[a.ID]
	if !ok || !bytes.Equal(r.OwnerTokenHash, a.OwnerTokenHash) || r.Version != a.Version {
		return store.Resume{}, pgx.ErrNoRows
	}
	if a.Title.Valid {
		r.Title = a.Title.String
	}
	if a.Template.Valid {
		r.Template = a.Template.String
	}
	if a.Locale.Valid {
		r.Locale = a.Locale.String
	}
	if a.Content != nil {
		r.Content = a.Content
	}
	r.Version++
	m.rows[r.ID] = r
	return r, nil
}

func (m *memRepo) DeleteResume(_ context.Context, a store.DeleteResumeParams) (int64, error) {
	if r, ok := m.rows[a.ID]; ok && bytes.Equal(r.OwnerTokenHash, a.OwnerTokenHash) {
		delete(m.rows, a.ID)
		return 1, nil
	}
	return 0, nil
}

func newServer() http.Handler {
	h := NewHandler(NewService(&memRepo{rows: map[uuid.UUID]store.Resume{}}), slog.New(slog.NewTextHandler(io.Discard, nil)))
	r := chi.NewRouter()
	h.Routes(r)
	return r
}

func do(t *testing.T, h http.Handler, method, path, token, body string) *httptest.ResponseRecorder {
	t.Helper()
	req := httptest.NewRequest(method, path, strings.NewReader(body))
	if token != "" {
		req.Header.Set(TokenHeader, token)
	}
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)
	return rec
}

func decodeBody[T any](t *testing.T, rec *httptest.ResponseRecorder) T {
	t.Helper()
	var v T
	if err := json.Unmarshal(rec.Body.Bytes(), &v); err != nil {
		t.Fatalf("decode %q: %v", rec.Body.String(), err)
	}
	return v
}

func TestLifecycle(t *testing.T) {
	h := newServer()
	rec := do(t, h, "POST", "/resumes", "", `{"title":"  My CV ","content":{"basics":{"name":"Ayu","email":"ayu@example.com"}}}`)
	if rec.Code != 201 {
		t.Fatalf("create: %d %s", rec.Code, rec.Body)
	}
	created := decodeBody[createResponse](t, rec)
	if created.OwnerToken == "" || created.Title != "My CV" || created.Template != "classic" || created.Version != 1 {
		t.Fatalf("unexpected create response: %+v", created)
	}
	if strings.Contains(rec.Body.String(), "hash") {
		t.Fatal("response leaks token hash")
	}
	path := "/resumes/" + created.ID.String()

	// Get: lists are [] not null.
	rec = do(t, h, "GET", path, created.OwnerToken, "")
	if rec.Code != 200 || !strings.Contains(rec.Body.String(), `"work":[]`) {
		t.Fatalf("get: %d %s", rec.Code, rec.Body)
	}

	// Wrong / missing token and unknown id all look like 404.
	for _, tok := range []string{"", "nope"} {
		if rec := do(t, h, "GET", path, tok, ""); rec.Code != 404 {
			t.Fatalf("token %q: want 404 got %d", tok, rec.Code)
		}
	}
	if rec := do(t, h, "GET", "/resumes/"+uuid.NewString(), created.OwnerToken, ""); rec.Code != 404 {
		t.Fatalf("unknown id: %d", rec.Code)
	}
	if rec := do(t, h, "GET", "/resumes/not-a-uuid", created.OwnerToken, ""); rec.Code != 404 {
		t.Fatalf("bad id: %d", rec.Code)
	}

	// Update bumps version; stale version conflicts.
	rec = do(t, h, "PATCH", path, created.OwnerToken, `{"version":1,"title":"Renamed"}`)
	if rec.Code != 200 {
		t.Fatalf("update: %d %s", rec.Code, rec.Body)
	}
	if up := decodeBody[Resume](t, rec); up.Version != 2 || up.Title != "Renamed" || up.Content.Basics.Name != "Ayu" {
		t.Fatalf("unexpected update: %+v", up)
	}
	if rec := do(t, h, "PATCH", path, created.OwnerToken, `{"version":1,"title":"Again"}`); rec.Code != 409 {
		t.Fatalf("stale: want 409 got %d", rec.Code)
	}
	if rec := do(t, h, "PATCH", path, "nope", `{"version":2,"title":"Hijack"}`); rec.Code != 404 {
		t.Fatalf("other owner update: %d", rec.Code)
	}

	// Delete requires the token.
	if rec := do(t, h, "DELETE", path, "nope", ""); rec.Code != 404 {
		t.Fatalf("other owner delete: %d", rec.Code)
	}
	if rec := do(t, h, "DELETE", path, created.OwnerToken, ""); rec.Code != 204 {
		t.Fatalf("delete: %d", rec.Code)
	}
	if rec := do(t, h, "GET", path, created.OwnerToken, ""); rec.Code != 404 {
		t.Fatalf("after delete: %d", rec.Code)
	}
}

func TestValidationAndBadInput(t *testing.T) {
	h := newServer()
	cases := []struct {
		name, body string
		want       int
		field      string
	}{
		{"missing title", `{}`, 422, "title"},
		{"bad template", `{"title":"x","template":"Bad Template"}`, 422, "template"},
		{"bad email", `{"title":"x","content":{"basics":{"email":"nope"}}}`, 422, "content.basics.email"},
		{"bad date", `{"title":"x","content":{"work":[{"start_date":"2020-13"}]}}`, 422, "content.work[0].start_date"},
		{"end before start", `{"title":"x","content":{"work":[{"start_date":"2021-05","end_date":"2020-01"}]}}`, 422, "content.work[0].end_date"},
		{"js url", `{"title":"x","content":{"basics":{"website":"javascript:alert(1)"}}}`, 422, "content.basics.website"},
		{"unknown field", `{"title":"x","owner":"me"}`, 400, ""},
		{"not json", `{`, 400, ""},
		{"trailing data", `{"title":"x"} {}`, 400, ""},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			rec := do(t, h, "POST", "/resumes", "", c.body)
			if rec.Code != c.want {
				t.Fatalf("got %d %s", rec.Code, rec.Body)
			}
			if c.field != "" && !strings.Contains(rec.Body.String(), `"field":"`+c.field+`"`) {
				t.Fatalf("missing field error %q in %s", c.field, rec.Body)
			}
		})
	}
	rec := do(t, h, "POST", "/resumes", "", `{"title":"x"}`)
	created := decodeBody[createResponse](t, rec)
	if rec := do(t, h, "PATCH", "/resumes/"+created.ID.String(), created.OwnerToken, `{"title":"y"}`); rec.Code != 422 {
		t.Fatalf("update without version: %d", rec.Code)
	}
}
