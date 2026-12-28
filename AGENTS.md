# AGENTS.md

Rummikub turn timer: Spanish UI, mobile-first PWA. Org-wide rules in `../CLAUDE.md` apply.

## Stack
- Vite + React 19 + TypeScript + Tailwind v4, `lucide-react` icons, `@dnd-kit` for player reordering.
- Tests with Vitest + Testing Library; PWA via `vite-plugin-pwa`.
- Deployed to GitHub Pages (`base: '/rummikub-timer/'`) by `.github/workflows/deploy.yml`.

## Commands (run through `make`)
- `make dev` serves on `:5173` (or `process-compose up`).
- `make test`, `make lint` (eslint + `tsc -b`), `make build`.

## Layout
- `src/domain/` pure game logic (reducer), fully unit-tested.
- `src/hooks/` timer, wake lock, localStorage.
- `src/lib/` side-effect helpers (audio beep, vibration).
- `src/components/{Setup,Game,ui}/` screens and primitives.

## Conventions
- All user-facing text is Spanish.
- Visual language is tile-inspired (ivory tiles, the four Rummikub colors); do not reintroduce the orange/teal look of the original references.
- Game logic stays in `src/domain`; components only dispatch actions.
