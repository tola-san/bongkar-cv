-- +goose Up
-- +goose StatementBegin
CREATE TABLE resumes (
    id               uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
    -- SHA-256 of the owner token. The raw token is shown once, at creation.
    owner_token_hash bytea       NOT NULL CHECK (octet_length(owner_token_hash) = 32),
    title            text        NOT NULL CHECK (char_length(title) BETWEEN 1 AND 120),
    template         text        NOT NULL DEFAULT 'classic' CHECK (char_length(template) BETWEEN 1 AND 40),
    locale           text        NOT NULL DEFAULT 'en' CHECK (char_length(locale) BETWEEN 2 AND 16),
    content          jsonb       NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(content) = 'object'),
    -- Incremented on every update; clients send it back for optimistic concurrency.
    version          integer     NOT NULL DEFAULT 1,
    created_at       timestamptz NOT NULL DEFAULT now(),
    updated_at       timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX resumes_updated_at_idx ON resumes (updated_at DESC);
-- +goose StatementEnd

-- +goose Down
DROP TABLE resumes;
