# Urban Heatmap (MinorProj)

A full-stack, workspace-based weather and heatmap analytics application.

## Overview

This repository contains a monorepo:
- `apps/B`: NestJS backend with weather, insights, heatmap APIs.
- `apps/F`: React + Vite frontend with Leaflet heatmap overlay, geolocation, forecast and actionable insights.

## Core features

- Urban temperature heatmap generation
- Real-time weather data fetching
- Forecast cards and urgency ranking
- API-driven insights and actionable planning
- Modular app architecture using Turborepo workspaces

## Installation

```bash
git clone https://github.com/utk-dwd/minor27.git
cd minor27
npm install
```

## Run

### Backend

```bash
npm run dev:B
```

### Frontend

```bash
npm run dev:F
```

## Build

```bash
npm run build
```

## Lint

```bash
npm run lint
```

## Repository setup

- Node >= 20, npm >= 10.
- Turborepo orchestrates workspace tasks.

## Contribution

1. Create a new branch.
2. Add tests and document behavior in `README.md`.
3. Open PR against `main`.

## Data Sources & APIs

This application fetches weather data from **free, public APIs** — no paid subscriptions or API keys are needed to run the project.

### 1. Weather Data — Open-Meteo (open-meteo.com)

| Aspect | Details |
|--------|---------|
| **What it provides** | Current temperature, humidity, wind speed, hourly forecast (48 hours), and 10-year historical daily mean temperatures |
| **Data origin** | Aggregates from ERA5 (a global climate reanalysis by the European Centre for Medium-Range Weather Forecasts) and national weather services |
| **Precision** | Grid resolution is ~**11 km**. A single data point covers roughly an 11×11 km area |
| **Accuracy** | Reliable for regional trends and city-level estimates; temperature typically within **±1–3°C** of local ground observations. **Not** suitable for hyperlocal microclimate differences (e.g., street vs. park) |
| **Update frequency** | Current conditions update every **1 hour**; forecasts update every **6 hours** |
| **Limits in this project** | No authentication required, generous free tier with no hard request cap, but may throttle under heavy load |

### 2. Place Search & Location Names — Nominatim (OpenStreetMap)

| Aspect | Details |
|--------|---------|
| **What it provides** | Turns coordinates into place names (e.g., "Vijay Nagar, Indore") and vice versa |
| **Data origin** | Crowd-sourced OpenStreetMap geographic database |
| **Precision** | Street-to-neighbourhood level in well-mapped urban areas; coarse in rural regions |
| **Accuracy** | Depends on OSM community contributions — usually excellent in cities, patchy elsewhere |
| **Limits in this project** | **Hard limit: 1 request per second**. Exceeding this results in being temporarily blocked. This project makes at most one reverse-geocode call per location change, so the limit is rarely hit during normal use |

### 3. Map Tiles — CartoDB (CARTO)

| Aspect | Details |
|--------|---------|
| **What it provides** | Dark-themed street map images shown underneath the heatmap overlay |
| **Purpose** | Purely visual (rendering only) — carries no weather or sensor data |
| **Limits in this project** | Free public CDN; no authentication needed |

### Key Limitations

- The **heatmap overlay itself is a simulation**, not real sensor data. The backend fetches a single current temperature from Open-Meteo, then applies simulated urban heat island effects and random variation across a 7×7 grid to create the visualisation.
- **No real-time ground sensors, satellite readings, or IoT devices** are used.
- This makes the tool useful for **educational and illustrative purposes** (understanding urban heat patterns at a city level), but **not for precision-critical decisions** like emergency response or infrastructure planning.

## License

MIT
