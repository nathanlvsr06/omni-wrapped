# omni-wrapped

A local-first, privacy-focused web application to analyze and visualize your complete music streaming history directly in the browser.

> **Project Status:** `v0.1.0-alpha` — Currently focusing on **V1 (Spotify Extended Streaming History MVP)**.

---

## Overview

`omni-wrapped` turns raw streaming exports into interactive listening insights—similar to an annual Wrapped, but available at any time of the year and across your entire listening history.

- **100% Client-Side & Local-First:** All files are parsed and aggregated in browser memory. There is no backend server, no database, and no network upload of your personal data.
- **Custom Timeframes:** Explore a specific calendar year, a custom date range, or your complete all-time history.
- **Platform-Agnostic Core:** Streaming records are normalized into a unified internal schema (`NormalizedStream`), making it straightforward to add support for other platforms after V1.

---

## Project Roadmap & Progress

- [x] Repository setup, core types, and architecture (`omni-wrapped`)
- [x] **V1 — Spotify Parser:** Ingestion and validation of `Streaming_History_Audio_*.json` files
- [x] **V1 — Aggregation Engine:** Timeframe filtering and statistical calculations
- [x] **V1 — Wrapped UI:** Interactive dashboard, rankings, and listening habit charts
- [ ] **V2 — Multi-Platform Support:** Parsers for Last.fm, Apple Music, and Deezer

---

## Planned Features (V1 — Spotify)

- **Drag-and-Drop Import:** Load multiple `.json` files or an archive directly from your Spotify data export.
- **Automatic Data Cleaning:**
  - Filters out accidental plays shorter than 30 seconds (`ms_played < 30000`).
  - Separates or excludes non-music entries (podcasts and audiobooks).
- **Global Metrics:** Total listening time (minutes, hours, days), valid stream count, and unique track, artist, and album counts.
- **Top Rankings:** Top artists, tracks, and albums sortable by total playtime or play count.
- **Listening Habits:** Hourly (0–23h), weekday, and monthly activity distributions, plus skip rate and shuffle ratio.

---

## Tech Stack

- **Framework:** React + TypeScript (`strict` mode)
- **Build Tool:** Vite
- **Styling:** Tailwind CSS

---

## Project Structure

```text
omni-wrapped/
├── public/
├── src/
│   ├── types/               # Strict TypeScript interfaces (NormalizedStream, WrappedStats)
│   ├── parsers/             # Platform-specific parsers (V1: spotify.ts)
│   ├── engine/              # Filtering, aggregation, and metrics calculation
│   ├── components/
│   │   ├── ui/              # Generic reusable UI primitives
│   │   └── wrapped/         # Wrapped cards, charts, and dashboard views
│   ├── App.tsx
│   └── main.tsx
├── README.md
├── package.json
└── tsconfig.json
```

---

## Getting Started

### Prerequisites

- Node.js (v20+ recommended)
- npm

### Local Installation

```bash
git clone [https://github.com/](https://github.com/)nathanlvsr06/omni-wrapped.git
cd omni-wrapped
npm install
npm run dev
```

### Preparing Your Spotify Data (V1)

1. Go to your **Spotify Account Privacy Settings**.
2. Request your **Extended streaming history** (not the basic "Account data" package).
3. Once received, extract the archive and locate the `Streaming_History_Audio_*.json` files.
4. Drop those files into the `omni-wrapped` import zone in your browser.

---

## License

MIT
