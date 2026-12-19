package resume

import (
	"context"
	"io"
	"log/slog"
	"net/http"
	"os"
	"strings"
	"testing"

	"github.com/go-chi/chi/v5"

	"github.com/bongkar-cv/bongkar-cv/apps/api/internal/platform/database"
	"github.com/bongkar-cv/bongkar-cv/apps/api/internal/store"
	"github.com/bongkar-cv/bongkar-cv/apps/api/migrations"
)

// Runs the full lifecycle against a real PostgreSQL. Set TEST_DATABASE_URL to enable.
func TestPostgresLifecycle(t *testing.T) {
	url := os.Getenv("TEST_DATABASE_URL")
	if url == "" {
		t.Skip("TEST_DATABASE_URL not set")
	}
	ctx := context.Background()
	pool, err := database.Connect(ctx, url)
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()
	if err := database.Migrate(ctx, pool, migrations.FS); err != nil {
		t.Fatal(err)
	}
	if err := database.Migrate(ctx, pool, migrations.FS); err != nil { // idempotent
		t.Fatal(err)
	}

	var h http.Handler
	{
		r := chi.NewRouter()
		NewHandler(NewService(store.New(pool)), slog.New(slog.NewTextHandler(io.Discard, nil))).Routes(r)
		h = r
	}

	rec := do(t, h, "POST", "/resumes", "", `{"title":"DB CV","locale":"id-ID","content":{"work":[{"company":"Acme","start_date":"2020-01","highlights":["Shipped"]}]}}`)
	if rec.Code != 201 {
		t.Fatalf("create: %d %s", rec.Code, rec.Body)
	}
	c := decodeBody[createResponse](t, rec)
	path := "/resumes/" + c.ID.String()
	defer pool.Exec(ctx, "DELETE FROM resumes WHERE id = $1", c.ID)

	rec = do(t, h, "GET", path, c.OwnerToken, "")
	got := decodeBody[Resume](t, rec)
	if rec.Code != 200 || got.Locale != "id-ID" || len(got.Content.Work) != 1 || got.Content.Work[0].Highlights[0] != "Shipped" {
		t.Fatalf("get: %d %+v", rec.Code, got)
	}
	if rec := do(t, h, "GET", path, "wrong", ""); rec.Code != 404 {
		t.Fatalf("wrong token: %d", rec.Code)
	}

	rec = do(t, h, "PATCH", path, c.OwnerToken, `{"version":1,"content":{"basics":{"name":"Budi"}}}`)
	up := decodeBody[Resume](t, rec)
	if rec.Code != 200 || up.Version != 2 || up.Title != "DB CV" || up.Content.Basics.Name != "Budi" || len(up.Content.Work) != 0 {
		t.Fatalf("update: %d %+v", rec.Code, up)
	}
	if rec := do(t, h, "PATCH", path, c.OwnerToken, `{"version":1,"title":"stale"}`); rec.Code != 409 {
		t.Fatalf("stale: %d", rec.Code)
	}
	if rec := do(t, h, "DELETE", path, c.OwnerToken, ""); rec.Code != 204 {
		t.Fatalf("delete: %d", rec.Code)
	}
	if rec := do(t, h, "GET", path, c.OwnerToken, ""); rec.Code != 404 || strings.Contains(rec.Body.String(), "DB CV") {
		t.Fatalf("after delete: %d", rec.Code)
	}
}
