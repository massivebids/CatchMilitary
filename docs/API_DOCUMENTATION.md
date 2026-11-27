# API Documentation — CatchMilitary Backend

Base URL (development): `http://localhost:4000/api`

All responses return a consistent JSON envelope:

### Success Envelope
```json
{
  "success": true,
  "data": {},
  "meta": {
    "timestamp": "2025-01-15T14:26:08.000Z",
    "demoData": true,
    "note": "Optional contextual note"
  }
}
```

### Error Envelope
```json
{
  "success": false,
  "error": {
    "code": "INVALID_QUERY_PARAMETERS",
    "message": "Request query validation failed.",
    "details": ["..."]
  }
}
```

---

## Endpoints

### 1. Health Check
- **Method & Path**: `GET /api/health`
- **Description**: Verifies the Express server is running and reports uptime and demonstration mode.
- **Example Response (`200 OK`)**:
```json
{
  "success": true,
  "data": {
    "status": "ok",
    "service": "catchmilitary-api",
    "uptimeSeconds": 42,
    "mode": "demonstration-data"
  },
  "meta": {
    "timestamp": "2025-01-15T14:26:08.000Z",
    "demoData": true
  }
}
```

### 2. Telemetry Overview
- **Method & Path**: `GET /api/telemetry`
- **Description**: Returns demonstration telemetry metrics for the status bar, Sector Wire breaking alerts, Sector Surveillance counts, Temporal Window counts, and SAR Radar Mesh readout.

### 3. Globe Locations, Hotspots, Chokepoints & Presets
- **Method & Path**: `GET /api/globe/locations`
- **Optional Query Params**:
  - `sector`: `all | conflicts | aviation | naval | drones | hypersonic | labs`
- **Description**: Returns the 15 3D globe coordinate markers, 6 HUD hotspot overlays, 5 Priority Maritime Chokepoints, and 5 camera presets.

### 4. List / Search Countries & Theatres
- **Method & Path**: `GET /api/countries`
- **Optional Query Params**:
  - `q`: Free-text search across name, formal name, code, theatre, tagline, and industrial nodes.
  - `theatre`: `indo-pacific | europe-nato | middle-east | north-america-arctic`
  - `sector`: `all | conflicts | aviation | naval | drones | hypersonic | labs`
  - `window`: `today | 7d | 30d | custom`
- **Description**: Returns matching `CountrySummary[]` records with coordinates and filtered dispatch counts.

### 5. Country / Theatre Intelligence Dossier
- **Method & Path**: `GET /api/countries/:id`
- **Path Params**: `id` (e.g., `india`, `taiwan-strait`, `south-china-sea`, `japan`, `korean-peninsula`, `suwalki-corridor`, `black-sea`, `baltic-shield`, `bab-el-mandeb`, `strait-of-hormuz`, `levant-perimeter`, `united-states`, `giuk-gap`)
- **Optional Query Params**:
  - `sector`: Filters the dossier's `dispatches` list by sector.
  - `window`: Filters the dossier's `dispatches` list by temporal window (`today`, `7d`, `30d`, `custom`).
- **Error (`404 Not Found`)**: Returns `COUNTRY_NOT_FOUND` if `:id` does not exist.

### 6. 24-Hour Global Telemetry Timeline
- **Method & Path**: `GET /api/timeline`
- **Optional Query Params**:
  - `position`: Number `0–100` representing scrubber playhead percentage (defaults to `78`).
  - `sector`: Optional sector filter.
  - `window`: Optional temporal window.
- **Description**: Returns timeline incident markers, the closest `activeMarkerId`, and the Live Micro Event Feed cards corresponding to the scrubber position.

### 7. Newsletter Dispatch Subscription
- **Method & Path**: `POST /api/newsletter/subscribe`
- **Request Body**:
```json
{
  "email": "intel.officer@domain.mil"
}
```
- **Responses**:
  - `201 Created`: Newly recorded in the demonstration in-memory store.
  - `200 OK`: Email already recorded (`status: "already_subscribed"`).
  - `400 Bad Request`: Invalid email format (`code: "INVALID_EMAIL"`).
