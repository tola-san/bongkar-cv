# Bongkar CV logo: usage guide

**Mark:** a monogram B on a rounded tile. Two CV text lines sit in the B's openings and a spark marks the AI polish.

## Colour
| Role | HEX |
|---|---|
| Ink (tile, text on light) | `#141A27` |
| Lime (mark, "CV" on dark) | `#C6F36B` |
| White (text on dark) | `#FFFFFF` |

## Files
- `i-symbol.svg`: master mark (use from 32px up).
- `i-small.svg`: small-size cut with no text lines (use below 32px, favicons).
- `i-horizontal.svg` / `i-stacked.svg`: lockups for light backgrounds.
- `i-horizontal-reversed.svg` / `i-stacked-reversed.svg`: lockups for dark backgrounds.
- `exports/`: black and white silhouettes, app icon, favicon.ico, PNG icon set, webmanifest, head snippet.
- `board.html` and `slides/`: presentation board with mockups.

## Rules
- **Clear space:** at least the width of the B's stem (about 1/8 of the mark) on all sides.
- **Minimum size:** 32px with the full mark; below that use `i-small.svg`. Lockup: 120px wide.
- **Backgrounds:** the tile makes the mark work on any background. Use the reversed lockup on dark.
- **Don't:** recolour the lime, stretch, add shadows or gradients, rotate, or remove the tile.

## Open items
- The wordmark is outlined from Segoe UI Bold as a placeholder. The app uses Plus Jakarta Sans. Re-outline the wordmark from Plus Jakarta Sans (OFL licence) before using it as final art.
- No trademark search has been done.
- The app still uses the old logo (`apps/web/components/logo.tsx`, `app/icon.svg`, `public/logo-mark.svg`).
