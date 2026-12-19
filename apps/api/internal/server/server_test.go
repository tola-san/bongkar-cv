package server

import (
	"context"
	"errors"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/bongkar-cv/bongkar-cv/apps/api/internal/config"
)

type fakePinger struct{ err error }

func (f fakePinger) Ping(context.Context) error { return f.err }

func handler(t *testing.T, db Pinger) http.Handler {
	t.Helper()
	cfg, err := config.Load(func(string) string { return "" })
	if err != nil {
		t.Fatal(err)
	}
	return New(cfg, slog.New(slog.NewTextHandler(io.Discard, nil)), db)
}

func get(h http.Handler, path string) *httptest.ResponseRecorder {
	rec := httptest.NewRecorder()
	req := httptest.NewRequest("GET", path, nil)
	req.RemoteAddr = "10.0.0.1:1234"
	h.ServeHTTP(rec, req)
	return rec
}

func TestHealth(t *testing.T) {
	if rec := get(handler(t, nil), "/healthz"); rec.Code != 200 {
		t.Fatalf("got %d", rec.Code)
	}
}

func TestReadiness(t *testing.T) {
	if rec := get(handler(t, fakePinger{}), "/readyz"); rec.Code != 200 {
		t.Fatalf("ok db: got %d", rec.Code)
	}
	if rec := get(handler(t, fakePinger{errors.New("down")}), "/readyz"); rec.Code != 503 {
		t.Fatalf("down db: got %d", rec.Code)
	}
}

func TestCORSRejectsUnknownOrigin(t *testing.T) {
	rec := httptest.NewRecorder()
	req := httptest.NewRequest("GET", "/healthz", nil)
	req.RemoteAddr = "10.0.0.2:1"
	req.Header.Set("Origin", "https://evil.example")
	handler(t, nil).ServeHTTP(rec, req)
	if v := rec.Header().Get("Access-Control-Allow-Origin"); v != "" {
		t.Fatalf("unexpected ACAO %q", v)
	}
}

func TestDocsAndSpec(t *testing.T) {
	h := handler(t, nil)
	if rec := get(h, "/api/v1/openapi.yaml"); rec.Code != 200 {
		t.Fatalf("spec: %d", rec.Code)
	}
	if rec := get(h, "/api/v1/docs"); rec.Code != 200 {
		t.Fatalf("docs: %d", rec.Code)
	}
}
