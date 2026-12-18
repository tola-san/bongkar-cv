// Package server wires the HTTP router and middleware.
package server

import (
	"context"
	"encoding/json"
	"log/slog"
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"
	chimw "github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"

	"github.com/bongkar-cv/bongkar-cv/apps/api/internal/config"
	"github.com/bongkar-cv/bongkar-cv/apps/api/internal/middleware"
)

// Pinger reports whether a dependency (e.g. the database) is reachable.
type Pinger interface {
	Ping(ctx context.Context) error
}

// New builds the root HTTP handler. db may be nil (readiness then skips it).
func New(cfg config.Config, log *slog.Logger, db Pinger) http.Handler {
	route := chi.NewRouter()
	route.Use(
		chimw.RequestID,
		middleware.RequestLogger(log),
		middleware.Recoverer(log),
		cors.Handler(cors.Options{
			AllowedOrigins:   cfg.CORSOrigins,
			AllowedMethods:   []string{"GET", "POST", "PATCH", "DELETE", "OPTIONS"},
			AllowedHeaders:   []string{"Content-Type", "X-Owner-Token"},
			AllowCredentials: false,
			MaxAge:           300,
		}),
		middleware.MaxBody(cfg.MaxBodyBytes),
		middleware.RateLimit(cfg.RateRPS, cfg.RateBurst),
		chimw.Timeout(30*time.Second),
	)

	route.Get("/healthz", func(w http.ResponseWriter, _ *http.Request) {
		writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
	})
	route.Get("/readyz", func(w http.ResponseWriter, req *http.Request) {
		if db != nil {
			ctx, cancel := context.WithTimeout(req.Context(), 2*time.Second)
			defer cancel()
			if err := db.Ping(ctx); err != nil {
				log.WarnContext(req.Context(), "readiness check failed", slog.Any("error", err))
				writeJSON(w, http.StatusServiceUnavailable, map[string]string{"status": "unavailable"})
				return
			}
		}
		writeJSON(w, http.StatusOK, map[string]string{"status": "ready"})
	})

	route.Route("/api/v1", func(route chi.Router) {
		// Module routes (resume, template, portfolio, ai) are mounted here in Phase 2+.
	})
	return route
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}
