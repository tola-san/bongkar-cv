package config

import "testing"

func env(m map[string]string) func(string) string { return func(k string) string { return m[k] } }

func TestLoadDefaults(t *testing.T) {
	c, err := Load(env(nil))
	if err != nil {
		t.Fatal(err)
	}
	if c.Addr != ":8080" || c.MaxBodyBytes != 1048576 || len(c.CORSOrigins) != 1 {
		t.Fatalf("unexpected defaults: %+v", c)
	}
}

func TestLoadRejectsBadValues(t *testing.T) {
	cases := map[string]map[string]string{
		"wildcard cors": {"API_CORS_ORIGINS": "*"},
		"bad body":      {"API_MAX_BODY_BYTES": "-1"},
		"bad level":     {"API_LOG_LEVEL": "loud"},
		"prod no db":    {"APP_ENV": "production"},
	}
	for name, m := range cases {
		t.Run(name, func(t *testing.T) {
			if _, err := Load(env(m)); err == nil {
				t.Fatal("expected error")
			}
		})
	}
}
