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

	"github.com/bongkar-cv/bongkar-cv/apps/api/api"
	"github.com/bongkar-cv/bongkar-cv/apps/api/internal/config"
	"github.com/bongkar-cv/bongkar-cv/apps/api/internal/middleware"
)

// Pinger reports whether a dependency (e.g. the database) is reachable.
type Pinger interface {
	Ping(ctx context.Context) error
}

// New builds the root HTTP handler. db may be nil (readiness then skips it).
// Each mount registers module routes under /api/v1.
func New(cfg config.Config, log *slog.Logger, db Pinger, mounts ...func(chi.Router)) http.Handler {

	route := chi.NewRouter()

	route.Use(
		

		
		chimw.RequestID,    // generate a unique ID for every request 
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
		route.Get("/openapi.yaml", func(w http.ResponseWriter, _ *http.Request) {
			w.Header().Set("Content-Type", "application/yaml")
			_, _ = w.Write(api.OpenAPI)
		})
		if cfg.Env != "production" {
			// Interactive docs (Swagger UI from a CDN); disabled in production.
			route.Get("/docs", func(w http.ResponseWriter, _ *http.Request) {
				w.Header().Set("Content-Type", "text/html; charset=utf-8")
				_, _ = w.Write([]byte(docsHTML))
			})
		}
		for _, mount := range mounts {
			mount(route)
		}
	})
	return route
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}

const docsHTML = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Bongkar CV API</title>
<link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css"></head>
<body><div id="ui"></div>
<script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
<script>SwaggerUIBundle({url: "/api/v1/openapi.yaml", dom_id: "#ui"});</script>
</body></html>`
