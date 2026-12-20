# CatchMilitary — Defence Intelligence Platform

CatchMilitary is a full-stack defence intelligence and geopolitical monitoring platform designed to explore global defence developments through geospatial visualisation, country intelligence dossiers, strategic location monitoring, defence news aggregation, and historical event analysis.

The platform combines an interactive 3D globe with a structured intelligence API, PostgreSQL-backed data, and an editorial workflow for reviewing and classifying defence-related news.

> **Data transparency:** CatchMilitary currently combines database-backed records, RSS-sourced articles, and clearly labelled demonstration data. It is an intelligence exploration platform, not a live military surveillance system or an independently verified intelligence source.

---

## 1. Features

### Geospatial Intelligence
- Interactive Three.js 3D globe.
- Country and theatre exploration.
- Strategic maritime chokepoint monitoring.
- Globe markers, geographic overlays, and camera presets.
- Searchable geographic intelligence filters.
- Satellite orbit, EEZ, radar, and chokepoint visualisation layers.

### Country Intelligence Dossiers
- Country-level defence profiles.
- Strategic defence metrics.
- Defence industrial infrastructure and organisations.
- Military exercise profiles.
- Defence dispatch feeds.
- Demonstration-data indicators and verification labels.

### Defence Newsroom
- RSS-based defence news ingestion.
- Article categorisation across Army, Navy, Air Force, Defence Technology, and Geopolitics.
- Article classification statuses: automatic, review, unclassified, and rejected.
- Publication workflow with published, pending, and unpublished states.
- Article search and filtering by category and source.
- Newsroom administration tools for approving, rejecting, and classifying articles.

### Timeline and Strategic Monitoring
- Historical and temporal event exploration.
- Interactive timeline markers.
- Sector-based event filtering.
- Strategic location records and verification statuses.
- Globe and timeline integration.

### Backend and API
- REST API built with Express and TypeScript.
- PostgreSQL integration using Neon.
- RSS article ingestion infrastructure.
- Structured API responses with timestamps and demonstration-data metadata.
- Environment-based configuration.
- CORS and security middleware.

---

## 2. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, TypeScript, Vite 6 |
| Styling | Tailwind CSS 3 |
| Geospatial visualisation | Three.js |
| Icons | Lucide React |
| Backend | Node.js, Express 4, TypeScript |
| Database | PostgreSQL (Neon) |
| News ingestion | RSS Parser |
| Shared types | TypeScript domain interfaces |
| Development | npm, tsx, TypeScript |

---

## 3. Project Structure

```text
CatchMilitary/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── ingestion/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── scripts/
│   │   ├── services/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── types/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── .env.example
│   └── package.json
├── shared/
│   └── types/
│       └── intelligence.ts
├── docs/
│   ├── API_DOCUMENTATION.md
│   └── PROJECT_STRUCTURE.md
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## 4. Prerequisites

- Node.js 18 or later (Node.js 20 LTS recommended).
- npm 9 or later.
- A PostgreSQL database (Neon is used for the hosted database).

---

## 5. Installation

Clone the repository:

```bash
git clone https://github.com/massivebids/CatchMilitary.git
cd CatchMilitary
```

Install dependencies:

```bash
npm install
npm run install:all
```

---

## 6. Environment Configuration

Create local environment files using the supplied examples.

**Backend**

```bash
cp backend/.env.example backend/.env
```

**Frontend**

```bash
cp frontend/.env.example frontend/.env
```

Configure the backend environment with your PostgreSQL connection details and application settings.

Typical configuration includes:

- `DATABASE_URL` — PostgreSQL connection string.
- `PORT` — backend server port.
- `NODE_ENV` — application environment.
- `CORS_ORIGIN` — permitted frontend origin.

Frontend configuration:

- `VITE_API_BASE_URL` — backend API base URL.

Refer to the `.env.example` files for the exact variable names and defaults.

**Security:** Never commit `.env` files, database passwords, API keys, or other credentials.

---

## 7. Running Locally

### Start Backend

```bash
npm run dev:backend
```

### Start Frontend

Open another terminal:

```bash
npm run dev:frontend
```

### Start Both Services Together

```bash
npm run dev
```

Default development addresses:

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:4000 |
| API health check | http://localhost:4000/api/health |

---

## 8. Type Checking and Production Build

Run the project-wide TypeScript checks:

```bash
npm run typecheck
```

Build the project:

```bash
npm run build
```

Start the compiled backend:

```bash
npm run start:backend
```

---

## 9. API Documentation

The backend exposes REST endpoints for health monitoring, geospatial data, country intelligence, news articles, and editorial administration.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | API health check |
| GET | `/api/telemetry` | Demonstration telemetry overview |
| GET | `/api/globe/locations` | Globe markers and geographic data |
| GET | `/api/countries` | Country and theatre search |
| GET | `/api/countries/:id` | Country intelligence dossier |
| GET | `/api/strategic-locations` | Strategic location records |
| GET | `/api/timeline` | Timeline events and markers |
| GET | `/api/articles` | Paginated article feed |
| GET | `/api/articles/:id` | Article details |
| GET | `/api/articles/categories` | Article categories |
| GET | `/api/articles/sources` | Article sources |
| PATCH | `/api/articles/:id/approve` | Approve an article |
| PATCH | `/api/articles/:id/reject` | Reject an article |
| PATCH | `/api/articles/:id/classify` | Classify an article |
| POST | `/api/newsletter/subscribe` | Demonstration newsletter subscription |

For complete request parameters, validation rules, and response schemas, refer to:

`docs/API_DOCUMENTATION.md`

---

## 10. Data Sources and Transparency

CatchMilitary distinguishes between database-backed information, RSS-sourced articles, and demonstration content.

- **RSS articles:** Aggregated from configured news feeds. RSS ingestion does not independently verify the accuracy of an article.
- **Article classification:** Automated classification is an organisational aid and should not be treated as factual verification.
- **Country dossiers:** Some records and metrics are demonstration data.
- **Industrial nodes and military exercises:** Currently include demonstration records.
- **Strategic locations:** Records currently carry unverified status.
- **Telemetry:** Certain orbital, radar, asset, and readiness-style figures are static demonstration values.
- **Timeline:** Some markers and events are demonstration records.
- **Newsletter:** The current subscription workflow uses an in-memory demonstration store.

API responses expose a `meta.demoData` flag to identify whether the response represents demonstration data. This flag is separate from article classification and editorial publication status.

---

## 11. Current Limitations

- The platform does not connect to classified military systems.
- No live military asset tracking or independently verified operational intelligence is provided.
- RSS ingestion depends on configured public feeds and their availability.
- Automated article classification can produce incorrect or uncertain results.
- Some country profiles, metrics, exercises, timeline events, and telemetry values remain demonstration content.
- Newsletter subscriptions are not yet persisted in the database.
- Production deployment and automated scheduled ingestion require additional configuration.

---

## 12. Development Status

CatchMilitary is under active development.

The current implementation includes:

- React-based intelligence interface.
- Interactive Three.js globe.
- Express and TypeScript REST API.
- Neon PostgreSQL integration.
- RSS article ingestion infrastructure.
- Article classification and newsroom administration workflows.
- Database-backed country intelligence services.
- Strategic location and timeline services.
- Demonstration-data transparency indicators.

---

## 13. License

No license has currently been specified. All rights reserved unless a license is added to this repository.