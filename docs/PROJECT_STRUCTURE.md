# Project Structure — CatchMilitary Full-Stack Codebase

This document describes the responsibility of each directory and file in the `catchmilitary/` repository.

## Root Files

- `package.json`: Root monorepo orchestration scripts (`install:all`, `dev`, `dev:backend`, `dev:frontend`, `build`, `typecheck`).
- `.env.example`: Combined reference of backend and frontend environment variables.
- `.gitignore`: Excludes `node_modules/`, build outputs (`dist/`), `.env` files, and OS/editor artifacts.
- `README.md`: Setup, run, build, API, limitations, and GitHub push instructions.

## `shared/`

- `shared/types/intelligence.ts`: Canonical TypeScript interfaces shared by the Express backend and React frontend (`CountryDossier`, `DefenceDispatch`, `GlobeLocation`, `HotspotOverlay`, `ChokepointItem`, `TimelineMarker`, `TimelineFeedEvent`, `TelemetryOverview`, `ApiSuccessResponse`, `ApiErrorResponse`).

## `backend/`

Express + TypeScript REST API structured with clear separation between routing, validation, controllers, services, and data models.

- `backend/src/config/env.ts`: Typed environment variable loader (`PORT`, `NODE_ENV`, `CORS_ORIGIN`).
- `backend/src/models/demoData.ts`: Structured demonstration dataset extracted from the supplied Stitch `code.html`. Every record is tagged `isDemoData: true`.
- `backend/src/services/`:
  - `countryService.ts`: Country/theatre search, sector/window filtering, and dossier lookup.
  - `telemetryService.ts`: Telemetry overview, 3D globe markers, hotspots, chokepoints, and camera presets.
  - `timelineService.ts`: 24-hour timeline scrubber position filtering and active marker resolution.
  - `newsletterService.ts`: In-memory demonstration email subscription store.
- `backend/src/controllers/`: Thin HTTP handlers delegating to services and returning standardized envelopes.
- `backend/src/routes/`: Modular Express routers mounted under `/api` (`index.ts`, `countryRoutes.ts`, `telemetryRoutes.ts`, `timelineRoutes.ts`, `newsletterRoutes.ts`).
- `backend/src/middleware/`:
  - `validateRequest.ts`: Strict validation for query parameters (`sector`, `window`, `theatre`, `position`) and newsletter payloads.
  - `errorHandler.ts`: `HttpError` class, `404` catch-all handler, and JSON error formatter.
- `backend/src/utils/apiResponse.ts`: Consistent `sendSuccess` and `sendError` JSON helpers.
- `backend/src/app.ts` & `backend/src/server.ts`: Express app factory (Helmet, CORS, JSON parser) and HTTP listener.

## `frontend/`

React 18 + TypeScript + Vite + Tailwind CSS + Three.js application preserving the Stitch `DESIGN.md` system.

- `frontend/public/assets/catchmilitary-emblem.svg`: Local geometric SVG emblem replacing the expired external placeholder URL from the Stitch HTML.
- `frontend/tailwind.config.ts` & `frontend/src/styles/index.css`: Authoritative color palette, `EB Garamond` / `IBM Plex Sans` typography scale, spacing tokens, and `0px` border-radius rules.
- `frontend/src/services/`:
  - `apiClient.ts`: Centralized `fetch` wrapper with typed `ApiClientError`.
  - `intelligenceApi.ts`: Typed API functions for all backend endpoints.
- `frontend/src/hooks/`:
  - `useUtcClock.ts`: 1-second live UTC clock formatter.
  - `useFullscreen.ts`: Fullscreen API toggle and state synchronization.
- `frontend/src/components/`:
  - `layout/`: `Header.tsx`, `Navigation.tsx`, `StatusBar.tsx`, `Footer.tsx`.
  - `filters/`: `LeftSidebar.tsx`, `CountrySearch.tsx`, `TemporalFilter.tsx`, `SectorFilter.tsx`, `TheatreCommands.tsx`.
  - `globe/`: `Globe.tsx` (Three.js scene, drag/touch/zoom, raycasting, layer visibility, cleanup), `GlobeControls.tsx` (presets + layer toggles + zoom/recenter), `CountryMarkers.tsx` (HUD hotspot overlays).
  - `country/`: `CountryPanel.tsx`, `CountryInformation.tsx`.
  - `timeline/`: `Timeline.tsx` (scrubbable 24-hour track, playhead, markers, micro event feed).
  - `ui/`: `FlagEmblem.tsx`.
- `frontend/src/App.tsx`: Shared state coordination connecting filters, 3D globe, dossier panel, timeline, and backend APIs.
