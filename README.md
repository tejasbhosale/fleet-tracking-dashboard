# Fleet Tracking Dashboard

Real-time Fleet Tracking Dashboard built with **React 19**, **TypeScript**, **Vite**, and **Material UI (MUI)** for the LogiNext UI Programming Challenge.

## App link
https://tejasbhosale.github.io/fleet-tracking-dashboard/

## Features Implemented

- **Real-Time Vehicle Monitoring**: Fetches initial data from `/api/vehicles` and `/api/statistics`, and maintains a live RFC 6455 WebSocket connection (`wss://case-study-26cf.onrender.com`) with exponential-backoff reconnection.
- **Fleet Statistics Panel**: Displays live **Total Fleet**, **Avg Speed**, **Moving** (`en_route`), **Last Update** timestamp, and a live relative-time ticker (`Updated Xs ago • Next update in ~3 minutes`).
- **Status Filtering with Counts**: Interactive filter cards (`All`, `Idle`, `En Route`, `Delivered`) powered by `/api/vehicles` and `/api/vehicles/status/{status}` with `AbortController` race-condition protection.
- **Vehicle Details Modal**: Clicking any vehicle row (or pressing `Enter`/`Space` while focused) opens an accessible modal showing driver info, phone, status, current speed, destination, 6-decimal coordinates, battery & fuel progress bars, and last updated timestamp, backed by `/api/vehicles/{id}` and live WebSocket updates.
- **Dark Mode (bonus)**: A header toggle switches between light (default, matching the mockups) and dark. The choice is remembered in the browser.
- **Map View (bonus)**: A Table / Map toggle plots the filtered vehicles with Leaflet and OpenStreetMap, coloured by status. Clicking a marker opens the same details modal. The map code is loaded only when opened.

## Architecture

```text
src/
├── config/env.ts                  # API & WebSocket endpoints + reconnect constants
├── types/fleet.ts                 # Domain & API/WebSocket TypeScript interfaces
├── utils/formatters.ts            # Date, coordinate, speed, telemetry & stats helpers
├── services/
│   ├── fleetApi.ts                # Typed REST client with normalized FleetApiError
│   └── fleetWebSocket.ts          # Resilient WebSocket client with backoff & teardown
├── context/
│   ├── fleetContextStore.ts       # Context & state type definitions
│   └── FleetContext.tsx           # State management via Context API + useReducer
├── hooks/
│   ├── useFleet.ts                # Typed context consumer hook
│   └── useRelativeTime.ts         # Live 1s relative timestamp ticker
├── theme/theme.ts                 # MUI v5+ theme tokens matching UX specs
└── components/
    ├── layout/                    # Header & Sidebar
    ├── vehicles/                  # LiveStatusPill, StatusFilterGrid, FleetStatsGrid,
    │                              # StatusBadge, VehicleTable, VehicleMap, VehicleDetailModal
    └── common/                    # ErrorBanner
```

## Getting Started

```bash
npm install
npm run dev
```

### Other Scripts

- `npm run build` — Type-check (`tsc -b`) and build production bundle (`vite build`)
- `npm run lint` — Run ESLint across the repository
- `npm test` — Run unit and integration tests (`vitest run`)
- `npm run test:e2e` — Run Playwright Chromium E2E tests against `vite preview`

### Environment Overrides (Optional)

- `VITE_API_BASE_URL` (defaults to `https://case-study-26cf.onrender.com`)
- `VITE_WS_URL` (defaults to `wss://case-study-26cf.onrender.com`)

## Assumptions & Notes

- **Speed Unit**: The Swagger specification defines `speed` in km/h, so the dashboard displays km/h (the UX mockup's `mph` label was not used, since the values are not converted). Formatting is centralized in `src/utils/formatters.ts` (`formatSpeed`).
- **Derived state**: The filtered list and the selected vehicle are derived from the stored vehicle list, so the table and modal stay in step after every live update. When REST and live data overlap, the vehicle with the newer `lastUpdated` is kept.
- **Statistics**: `/api/statistics` is the preferred source. Until it responds, or if it fails, statistics are computed from the vehicle list.
- **WebSocket Update Cadence**: The server pushes updates roughly every 3 minutes; upon receiving a WebSocket snapshot or vehicle update, the dashboard updates vehicle rows, the open modal and the statistics, then refreshes `/api/statistics`.
