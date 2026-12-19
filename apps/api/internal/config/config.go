// Package config loads application configuration from environment variables.
package config

import (
	"errors"
	"fmt"
	"log/slog"
	"os"
	"strconv"
	"strings"
)

// Config holds all runtime configuration for the API.
type Config struct {
	Env          string
	Addr         string
	LogLevel     slog.Level
	CORSOrigins  []string
	MaxBodyBytes int64
	RateRPS      float64
	RateBurst    int
	DatabaseURL  string
	AutoMigrate  bool
}

// Load reads configuration from the environment and validates it.
func Load(getenv func(string) string) (Config, error) {
	var errs []error
	c := Config{
		Env:         str(getenv, "APP_ENV", "development"),
		Addr:        str(getenv, "API_ADDR", ":8080"),
		DatabaseURL: getenv("DATABASE_URL"),
	}

	if err := c.LogLevel.UnmarshalText([]byte(str(getenv, "API_LOG_LEVEL", "info"))); err != nil {
		errs = append(errs, fmt.Errorf("API_LOG_LEVEL: %w", err))
	}
	for _, o := range strings.Split(str(getenv, "API_CORS_ORIGINS", "http://localhost:3000"), ",") {
		if o = strings.TrimSpace(o); o != "" {
			if o == "*" {
				errs = append(errs, errors.New("API_CORS_ORIGINS: wildcard origin is not allowed"))
			}
			c.CORSOrigins = append(c.CORSOrigins, o)
		}
	}

	var err error
	if c.MaxBodyBytes, err = strconv.ParseInt(str(getenv, "API_MAX_BODY_BYTES", "1048576"), 10, 64); err != nil || c.MaxBodyBytes <= 0 {
		errs = append(errs, errors.New("API_MAX_BODY_BYTES: must be a positive integer"))
	}
	if c.RateRPS, err = strconv.ParseFloat(str(getenv, "API_RATE_LIMIT_RPS", "10"), 64); err != nil || c.RateRPS <= 0 {
		errs = append(errs, errors.New("API_RATE_LIMIT_RPS: must be a positive number"))
	}
	if c.RateBurst, err = strconv.Atoi(str(getenv, "API_RATE_LIMIT_BURST", "20")); err != nil || c.RateBurst <= 0 {
		errs = append(errs, errors.New("API_RATE_LIMIT_BURST: must be a positive integer"))
	}
	switch strings.ToLower(str(getenv, "API_AUTO_MIGRATE", "true")) {
	case "true", "1":
		c.AutoMigrate = true
	case "false", "0":
	default:
		errs = append(errs, errors.New("API_AUTO_MIGRATE: must be true or false"))
	}
	if c.Env == "production" && c.DatabaseURL == "" {
		errs = append(errs, errors.New("DATABASE_URL: required in production"))
	}
	return c, errors.Join(errs...)
}

// LoadFromEnv loads configuration from the process environment.
func LoadFromEnv() (Config, error) { return Load(os.Getenv) }

func str(getenv func(string) string, key, def string) string {
	if v := getenv(key); v != "" {
		return v
	}
	return def
}
