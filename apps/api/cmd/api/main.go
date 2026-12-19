// Command api runs the Bongkar CV HTTP API.
package main

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/go-chi/chi/v5"

	"github.com/bongkar-cv/bongkar-cv/apps/api/internal/config"
	"github.com/bongkar-cv/bongkar-cv/apps/api/internal/platform/database"
	"github.com/bongkar-cv/bongkar-cv/apps/api/internal/resume"
	"github.com/bongkar-cv/bongkar-cv/apps/api/internal/server"
	"github.com/bongkar-cv/bongkar-cv/apps/api/internal/store"
	"github.com/bongkar-cv/bongkar-cv/apps/api/migrations"
)

func main() {
	if err := run(); err != nil {
		slog.Error("fatal", slog.Any("error", err))
		os.Exit(1)
	}
}

func run() error {
	cfg, err := config.LoadFromEnv()
	if err != nil {
		return err
	}
	log := slog.New(slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{Level: cfg.LogLevel}))
	slog.SetDefault(log)

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	var pinger server.Pinger
	var mounts []func(chi.Router)
	if cfg.DatabaseURL != "" {
		pool, err := database.Connect(ctx, cfg.DatabaseURL)
		if err != nil {
			return err
		}
		defer pool.Close()
		if cfg.AutoMigrate {
			if err := database.Migrate(ctx, pool, migrations.FS); err != nil {
				return err
			}
			log.Info("migrations applied")
		}
		pinger = pool
		resumes := resume.NewHandler(resume.NewService(store.New(pool)), log)
		mounts = append(mounts, resumes.Routes)
	} else {
		log.Warn("DATABASE_URL not set; running without database")
	}

	srv := &http.Server{
		Addr:              cfg.Addr,
		Handler:           server.New(cfg, log, pinger, mounts...),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       15 * time.Second,
		WriteTimeout:      60 * time.Second,
		IdleTimeout:       90 * time.Second,
	}

	errc := make(chan error, 1)
	go func() {
		log.Info("api listening", slog.String("addr", cfg.Addr), slog.String("env", cfg.Env))
		errc <- srv.ListenAndServe()
	}()

	select {
	case err := <-errc:
		if !errors.Is(err, http.ErrServerClosed) {
			return err
		}
	case <-ctx.Done():
		log.Info("shutting down")
		sctx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
		defer cancel()
		if err := srv.Shutdown(sctx); err != nil {
			return err
		}
	}
	return nil
}
