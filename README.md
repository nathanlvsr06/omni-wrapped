# omni-wrapped

A local-first, privacy-focused web application to analyze and visualize your music streaming history directly in the browser.

> **Live App:** [nathanlvsr06.github.io/omni-wrapped](https://nathanlvsr06.github.io/omni-wrapped/) · **Current version:** `v1.0.1`

---

## Overview

`omni-wrapped` turns raw streaming exports into interactive listening insights—similar to an annual Wrapped, but available at any time of the year and across your entire listening history.

- **100% Client-Side & Local-First:** All files are parsed and aggregated in browser memory. There is no backend server, no database, and no network upload of your personal data.
- **Custom Timeframes:** Explore a specific calendar year, a custom date range, or your complete all-time history.
- **Platform-Agnostic Core:** Streaming records are normalized into a unified internal schema (`NormalizedStream`), making it straightforward to add support for other platforms after V1.

---

## Project Roadmap & Progress

- [x] Repository setup, core types, and architecture (`omni-wrapped`)
- [x] **V1 — Spotify Import:** Local ingestion of Spotify Extended Streaming History JSON files
- [x] **V1 — Analytics Engine:** Stream filtering, time-period filtering, and listening statistics
- [x] **V1 — Wrapped Dashboard:** Metrics, rankings, activity charts, and data export guidance
- [ ] **V2 — Multi-Platform Support:** Parsers for additional streaming platforms

---

## Implemented Features (V1 — Spotify)

- **Local JSON Import:** Select or drop multiple Spotify Extended Streaming History `.json` files; processing happens in browser memory.
- **Stream Filtering:** Excludes streams shorter than 30 seconds and non-music entries such as podcasts and audiobooks.
- **Time Periods:** Explore all-time listening, an available calendar year, or a custom UTC date range.
- **Listening Metrics:** Total listening time and streams, unique tracks, artists, and albums, average stream length, skip rate, and shuffle rate.
- **Rankings:** Top artists, tracks, and albums, sortable by play time or play count.
- **Activity Charts:** Hourly, weekday, and monthly listening distributions in UTC.
- **Data Export Guide:** An in-app guide explains how to request and prepare supported streaming-history exports.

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
│   ├── components/
│   │   └── wrapped/         # Import, guide, and Wrapped dashboard UI
│   ├── data/                # Platform export guide content
│   ├── engine/              # Pure filtering, aggregation, and metrics logic
│   ├── parsers/             # Platform parsers (V1: Spotify)
│   ├── types/               # Normalized streams and Wrapped statistics
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── vite-env.d.ts
├── tests/
│   ├── components/wrapped/
│   ├── engine/
│   └── parsers/
├── AGENTS.md
├── CHANGELOG.md
├── README.md
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Getting Started

### Prerequisites

- Node.js 22
- npm

### Local Installation

```bash
git clone https://github.com/nathanlvsr06/omni-wrapped.git
cd omni-wrapped
npm ci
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
