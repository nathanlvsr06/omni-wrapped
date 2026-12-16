# Repository guidance

## Stack & Commands

- This is a Vite + React + strict TypeScript app (`strict: true`). The entrypoint is `src/main.tsx` → `src/App.tsx`, which provides Spotify history import and the Wrapped dashboard.
- Install dependencies with `npm ci` (CI uses Node 22).
- Always run checks in CI order before finishing a task: `npm run format:check`, `npm run typecheck`, `npm run lint`, `npm test`, then `npm run build`.
- Unit tests live under root `tests/`, mirroring `src/` (for example, `tests/parsers/`). `npm run format` and `format:check` cover `src/**/*.{ts,tsx,css}` and `tests/**/*.{ts,tsx}`; `npm run typecheck` checks both directories.
- `vite.config.ts` sets `base: "/omni-wrapped/"` for subpath hosting; keep it in sync if the deployment path changes.

## Architecture & Boundaries

- **100% Client-Side (Local-First):** Never add backend code, external API calls (no Spotify Web API), analytics, or network requests. All file parsing and aggregation run strictly in browser memory.
- **Pure Logic Layers:** `src/types/`, `src/parsers/`, and `src/engine/` must remain pure TypeScript with zero React or DOM dependencies. UI code lives exclusively in `src/components/`.
- **Platform-Agnostic Core:** Normalize all imported streams into `NormalizedStream` (`src/types/`) so V2 platforms (YouTube, Apple Music, Deezer) plug into the same engine.

## V1 Scope & Data Rules (Spotify)

- V1 targets Spotify Extended Streaming History (`Streaming_History_Audio_*.json`) only.
- Ingestion filtering rules:
  - Exclude streams shorter than 30 seconds (`ms_played < 30000`).
  - Exclude non-music entries (podcasts, audiobooks) where `master_metadata_track_name` is `null`.

## Versioning & Releases

- `package.json`'s `version` is the single source of truth and must follow Semantic Versioning.
- UI components must read `__APP_VERSION__`; never hardcode version numbers in UI code.
- Update `CHANGELOG.md` in English before every release pull request to `main`.

## Documentation Hygiene

- The README’s feature list is the V1 roadmap; update its checkboxes in `README.md` as modules are implemented.
- Do not create or commit a `SPECIFICATIONS.md` file in this repository.
