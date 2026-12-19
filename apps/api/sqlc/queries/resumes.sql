-- name: CreateResume :one
INSERT INTO resumes (owner_token_hash, title, template, locale, content)
VALUES ($1, $2, $3, $4, $5)
RETURNING *;

-- name: GetResume :one
SELECT * FROM resumes WHERE id = $1;

-- name: UpdateResume :one
-- Succeeds only when the caller holds the owner token and the version matches.
UPDATE resumes SET
    title      = COALESCE(sqlc.narg('title'), title),
    template   = COALESCE(sqlc.narg('template'), template),
    locale     = COALESCE(sqlc.narg('locale'), locale),
    content    = COALESCE(sqlc.narg('content'), content),
    version    = version + 1,
    updated_at = now()
WHERE id = @id AND owner_token_hash = @owner_token_hash AND version = @version
RETURNING *;

-- name: DeleteResume :execrows
DELETE FROM resumes WHERE id = $1 AND owner_token_hash = $2;
