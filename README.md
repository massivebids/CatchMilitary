# CatchMilitary — Defence Intelligence Platform

Full-stack React, TypeScript, Three.js, and Node.js/Express conversion of the supplied Google Stitch interface (`stitch_catchmilitary_intelligence_platform.zip`).

The codebase preserves the exact visual identity, color tokens, typography (`EB Garamond` + `IBM Plex Sans`), sharp `0px` border-radius geometry from `DESIGN.md`, and interactive scope of the supplied Explore World command screen without adding out-of-scope modules, authentication, or unnecessary databases.

---

## 1. Project Overview

- **Source of Truth**: Strictly converted from `code.html`, `screen.png`, and `DESIGN.md`.
- **Three-Column Command Interface**:
  - **Header & Sector Wire**: CatchMilitary branding, primary navigation, `Search (⌘K)`, DEFCON status indicator, bookmark filter toggle, analyst badge, and Sector Wire alert bar.
  - **Geospatial Orbital Telemetry Bar**: Live updating UTC clock, dynamic focus coordinates (`LAT`/`LON`), tracked asset readout, and fullscreen toggle.
  - **Left Sidebar (`Geo Intel Filter`)**: Live country/theatre search, Temporal Window selector (`Today`, `7 Days`, `30 Days`, `Custom Range`), Sector Surveillance filters, collapsible Theatre Commands accordions, Priority Maritime Chokepoints, and SAR Radar Mesh status.
  - **Central 3D Globe Canvas**: Interactive Three.js 3D globe with mouse/touch drag, wheel zoom, auto-rotation, camera preset buttons (`Reset Global Orbit`, `Focus Indo-Pacific`, `Focus Europe`, `Middle East`, `Americas`), raycast 3D marker selection, clickable HUD hotspot overlays, live Bearing/FOV telemetry, layer toggle switches (`Satellite Orbits`, `EEZ Maritime Limits`, `Radar Coverage Overlays`, `Strategic Chokepoints`), and Zoom/Recenter controls.
  - **Right Sidebar (`Country Intelligence Dossier`)**: Dynamic dossier header, flag/region emblem, Strategic Defence Metrics, Primary Defence Industrial Nodes, filterable & bookmarkable Verified Defence Wire, Active Theatre Exercises, and Dossier Brief drawer.
  - **Bottom 24-Hour Scrubbable Telemetry Timeline**: Interactive scrubber track with draggable playhead, clickable incident markers, Audio Ticker toggle, Projection toggle (`WGS-84` / `MERCATOR`), Print/PDF export trigger, and 3-card Live Micro Event Feed.
  - **Footer**: Editorial standards, intelligence services links, and functional Newsletter Dispatch subscription form connected to the backend API.

---

## 2. Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite 6, Tailwind CSS 3, Three.js, Lucide React |
| **Backend** | Node.js (18+), Express 4, TypeScript, CORS, Helmet, dotenv |
| **Shared** | Shared TypeScript domain interfaces (`shared/types/intelligence.ts`) |
| **Database** | None required — all interface views are served from structured demonstration data and an in-memory newsletter dispatch store |

---

## 3. Folder Structure

```text
catchmilitary/
├── backend/
│   ├── src/
│   │   ├── config/env.ts
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/demoData.ts
│   │   ├── routes/
│   │   ├── services/
│   │   ├── types/index.ts
│   │   ├── utils/apiResponse.ts
│   │   ├── app.ts
│   │   └── server.ts
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── public/assets/catchmilitary-emblem.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── country/
│   │   │   ├── filters/
│   │   │   ├── globe/
│   │   │   ├── layout/
│   │   │   ├── timeline/
│   │   │   └── ui/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── styles/index.css
│   │   ├── types/index.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   ├── tsconfig.node.json
│   └── vite.config.ts
├── shared/
│   └── types/intelligence.ts
├── docs/
│   ├── API_DOCUMENTATION.md
│   └── PROJECT_STRUCTURE.md
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

See `docs/PROJECT_STRUCTURE.md` for file-by-file responsibilities.

---

## 4. Prerequisites

- **Node.js** `>= 18.0.0` (Node 20 LTS recommended)
- **npm** `>= 9.0.0`

---

## 5. Installation

From the `catchmilitary/` root directory:

```bash
npm install
npm run install:all
```

This installs root tooling (`concurrently`), backend dependencies, and frontend dependencies, and generates `package-lock.json` files locally.

---

## 6. Environment Variable Setup

Copy the example environment files before starting the servers:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Default values:
- `backend/.env`: `PORT=4000`, `NODE_ENV=development`, `CORS_ORIGIN=http://localhost:5173`
- `frontend/.env`: `VITE_API_BASE_URL=http://localhost:4000/api` (Vite also proxies `/api` to `http://localhost:4000` in development)

---

## 7. Running the Application

### Start Backend Only
```bash
npm run dev:backend
```
API runs at `http://localhost:4000/api` (health check: `http://localhost:4000/api/health`).

### Start Frontend Only
```bash
npm run dev:frontend
```
Frontend runs at `http://localhost:5173`.

### Run Frontend & Backend Together
```bash
npm run dev
```

---

## 8. Type Checking & Production Build

```bash
# Type-check both backend and frontend
npm run typecheck

# Build both backend (dist/) and frontend (dist/)
npm run build

# Start compiled backend
npm run start:backend
```

---

## 9. API Endpoints

Full request/response schemas are documented in `docs/API_DOCUMENTATION.md`.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health check and uptime |
| `GET` | `/api/telemetry` | Demonstration orbital telemetry, asset counts, SAR status, breaking alerts |
| `GET` | `/api/globe/locations` | 3D globe markers, HUD hotspots, chokepoints, and camera presets |
| `GET` | `/api/countries` | Search and filter countries/theatres (`?q=&theatre=&sector=&window=`) |
| `GET` | `/api/countries/:id` | Full intelligence dossier & filtered dispatches (`?sector=&window=`) |
| `GET` | `/api/timeline` | 24-hour timeline markers and micro event feed (`?position=&sector=&window=`) |
| `POST` | `/api/newsletter/subscribe` | Validate and record email in the demonstration in-memory dispatch list |

---

## 10. Known Limitations & Honest Notes

1. **Demonstration Data Only**: All defence budgets, personnel figures, DEFCON statuses, tracked asset counts (`4,129`), SAR radar uptime (`99.4%`), and dispatches are static demonstration values derived from the supplied Stitch prototype. No external live OSINT or military API is connected.
2. **Procedural 3D Globe Dot Matrix**: Preserving the original Stitch Three.js implementation, the 4,800 surface dots on the 3D globe are procedurally distributed for visual aesthetics and do **not** represent geographically accurate continent polygons or sovereign borders.
3. **Single-Screen Stitch Scope**: Only the `Explore World` command screen was included in the uploaded Stitch ZIP. Clicking top navigation tabs (`Home`, `Latest News`, `Country Intel`, `Newsroom Admin`) stays within this command screen and displays a clear inline notice rather than fabricating unrequested pages.
4. **Offline Sandbox Build Note**: This archive was generated in an offline sandbox where outbound internet and `npm install` are disabled. Static verification (JSON validation, relative import resolution across all 47 TS/TSX files, zero `any`, asset existence, and frontend-to-backend route parity) passed with 0 errors. Run `npm install && npm run install:all && npm run typecheck && npm run build` locally to generate lockfiles and execute the live TypeScript compiler and dev servers.
5. **In-Memory Newsletter Store**: `POST /api/newsletter/subscribe` stores submitted emails in server memory for demonstration purposes and resets on server restart.

---

## 11. Pushing to GitHub

```bash
cd catchmilitary
git init
git add .
git commit -m "Initial full-stack conversion of CatchMilitary Stitch interface"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```
