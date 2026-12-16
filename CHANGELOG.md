# Changelog

All notable changes to this project are documented in this file. This changelog follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project adheres to [Semantic Versioning](https://semver.org/).

## [1.0.1] - 2026-12-16

### Added

- Inject the package version at build time and display it in a clickable footer link to the GitHub releases page.

### Changed

- Centralize design tokens in the `@theme` block in `src/index.css`.
- Apply a warm amber accent theme.

## [1.0.0] - 2026-12-08

### Added

- Local-first ingestion of Spotify Extended Streaming History JSON files, processed in browser memory.
- A pure TypeScript filtering and aggregation engine for listening history.
- A terminal-style Wrapped dashboard with time filters, listening statistics, rankings, and activity charts.
- An extensible data export guide modal.
- Automated GitHub Pages deployment.
