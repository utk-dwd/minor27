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

## License

MIT
