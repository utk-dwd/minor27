# PROJECT_GUIDE.md — Urban Heat Island Prototype

## Architecture

```
apps/B/   NestJS backend (TypeScript, CommonJS)   → http://localhost:4000
apps/F/   React 18 + Vite frontend (TypeScript)    → http://localhost:3000
```

The Vite dev server proxies `/api/*` → `http://localhost:4000`, stripping the `/api` prefix
(`vite.config.ts:15-18`). The frontend never hits the backend directly in production; all API
calls go through this proxy.

Two endpoints power the entire app:

| Endpoint       | Method | URL                                      | Purpose                           |
|----------------|--------|------------------------------------------|-----------------------------------|
| Grid           | GET    | `/uhi/grid?lat=&lng=&zoom=`              | 15×15 heatmap cells + metadata    |
| Insights       | GET    | `/uhi/insights?ratio=&heatIndex=`        | DeepSeek AI analysis              |

No authentication is required on any endpoint. CORS is wide open (`main.ts:15`).

---

## Directory structure

```
apps/B/src/
  uhi/
    uhi.module.ts          NestJS module wiring
    uhi.controller.ts      @Controller('uhi') — two routes
    uhi.service.ts         Orchestrates weather + overpass + grid + insights
    cache.service.ts       In-memory Map cache, 3dp key rounding
    weather.service.ts     OWM /data/2.5/weather, Steadman heat index
    overpass.service.ts    Overpass API query, 25 s timeout, fallback defaults
    deepseek.service.ts    DeepSeek chat/completions, system prompt, fallback
    grid.util.ts           Pure function: coords → 225-point grid
    dto/uhi-query.dto.ts   class-validator DTOs
    interfaces/uhi.interface.ts   Shared TypeScript types

apps/F/src/
  App.tsx                  Root layout — map + search + panel
  App.css                  All styles
  components/
    SearchBar.tsx          Nominatim search, 400 ms debounce, 3-char min
    MapView.tsx            Leaflet + CartoDB Light + leaflet.heat
    InsightsPanel.tsx      340 px right panel, three cards
    ShimmerSkeleton.tsx    Animated loading placeholder
  hooks/useUhiData.ts      Data fetching with abort, 200 ms insights delay
  services/api.ts          fetch helpers — grid, insights, search, geocode
  types/index.ts           Shared TypeScript interfaces
```

---

## Clone and environment setup

```bash
git clone <repo-url> urban-heatmap
cd urban-heatmap
npm install
```

The project uses **npm workspaces** (`package.json:6`), not pnpm — despite
`packageManager` being `npm@10.9.3` (`package.json:5`). A single `npm install` at
the root installs all dependencies for both `apps/B` and `apps/F`.

### Environment variables

Two `.env` files are in play:

**Root `.env`** (at the monorepo root):
```bash
PORT=4000
OWM_API_KEY=<your-openweathermap-key>
DEEPSEEK_API_KEY=<your-deepseek-key>
OVERPASS_URL=https://overpass-api.de/api/interpreter
```

**`apps/B/.env`** (must also exist — NestJS reads from its CWD):
```bash
PORT=4000
OWM_API_KEY=<your-openweathermap-key>
DEEPSEEK_API_KEY=<your-deepseek-key>
OVERPASS_URL=https://overpass-api.de/api/interpreter
```

The `apps/B/.env` is the file NestJS actually reads. NestJS's `ConfigModule.forRoot()`
(`app.module.ts:7`) loads `.env` relative to the process CWD, which is `apps/B/`
when Turborepo runs `nest start --watch`.

| Variable           | Required | Used by            | Notes                                  |
|--------------------|----------|--------------------|----------------------------------------|
| `OWM_API_KEY`      | Yes      | `WeatherService`   | Free tier at openweathermap.org works |
| `DEEPSEEK_API_KEY` | No       | `DeepseekService`  | Missing → hardcoded fallback fires     |
| `OVERPASS_URL`     | Yes      | `OverpassService`  | Defaults to overpass.kumi.systems      |
| `PORT`             | No       | `main.ts:18`       | Falls back to `4000`                   |

Keys in the root `.env` but absent from `apps/B/.env` (like `GEMINI_API_KEY`,
`TOMORROW_API_KEY`, `AMBEE_API_KEY`, `GOOGLE_WEATHER_API_KEY`) are unused by the
current codebase. They are leftovers from the scaffolding and can be ignored or removed.

---

## Running the project

### Both apps together

```bash
npm run dev
```

Turborepo starts both `nest start --watch` (backend, port 4000) and `vite` (frontend,
port 3000) in parallel. The backend prints:

```
Backend running on http://localhost:4000
```

The frontend prints:

```
VITE v5.x.x  ready in xxx ms
➜  Local:   http://localhost:3000/
```

### Backend only

```bash
npm run dev:B
```

Equivalent to: `turbo run dev --filter=B` (`package.json:14`).

### Frontend only

```bash
npm run dev:F
```

Equivalent to: `turbo run dev --filter=F` (`package.json:13`).

### Production build

```bash
npm run build
```

Runs `nest build` for the backend and `tsc -b && vite build` for the frontend. Output
goes to `apps/B/dist/` and `apps/F/dist/`.

---

## Data flow

```
User types "Indore" in search bar
  → Nominatim /search?q=Indore&countrycodes=IN&limit=5
  → User selects a result
  → useUhiData(lat, lng) fires

useUhiData hook:
  1. GET /api/uhi/grid?lat=22.7196&lng=75.8577
     Backend:
       → WeatherService calls OWM /data/2.5/weather (cached 10 min)
       → OverpassService calls Overpass API (cached 30 min, 25 s timeout)
       → grid.util.ts builds 15×15 grid (225 cells) from counts
       → Returns { grid: Cell[], meta: { heatIndex, avgRatio } }
  2. Frontend renders heatmap immediately
  3. After 200 ms delay, GET /api/uhi/insights?ratio=0.75&heatIndex=42
     Backend:
       → DeepseekService calls https://api.deepseek.com/v1/chat/completions
       → Returns { analysis: AIAnalysis, meta: { ratio, heatIndex } }
  4. Frontend renders the insights panel
```

The 200 ms delay (`useUhiData.ts:31`) ensures the heatmap paints before the panel
starts loading, which avoids a blank-map-first impression.

---

## API reference

### GET /uhi/grid

**Full URL:** `http://localhost:4000/uhi/grid?lat=22.7196&lng=75.8577&zoom=14`

**Query parameters** (`GridQueryDto`):

| Param  | Type   | Required | Range    | Default | Description             |
|--------|--------|----------|----------|---------|-------------------------|
| `lat`  | number | Yes      | –90..90  | —       | Centre latitude         |
| `lng`  | number | Yes      | –180..180| —       | Centre longitude        |
| `zoom` | number | No       | 1..20    | `14`    | Currently unused on BE |

**Example curl:**

```bash
curl 'http://localhost:4000/uhi/grid?lat=22.7196&lng=75.8577'
```

**Example response** (truncated — actual response has 225 cells):

```json
{
  "grid": [
    { "lat": 22.6971, "lng": 75.8334, "ratio": 0.76, "temp": 42.1 },
    { "lat": 22.6971, "lng": 75.8368, "ratio": 0.77, "temp": 42.2 }
  ],
  "meta": {
    "heatIndex": 37.1,
    "avgRatio": 0.75
  }
}
```

**Latency:** 0.5–2 s (OWM call). If Overpass times out, the endpoint still returns in
< 2 s because Overpass failures are silently swallowed.

### GET /uhi/insights

**Full URL:** `http://localhost:4000/uhi/insights?ratio=0.75&heatIndex=42`

**Query parameters** (`InsightsQueryDto`):

| Param       | Type   | Required | Range  | Description                               |
|-------------|--------|----------|--------|-------------------------------------------|
| `ratio`     | number | Yes      | 0..1   | Built-up ratio from grid response         |
| `heatIndex` | number | Yes      | any    | Heat index from grid response             |

**Note:** This endpoint does **not** take `lat`/`lng`. Pass the `avgRatio` and
`heatIndex` values from the grid response's `meta` field. The frontend does this
automatically in `useUhiData.ts:35`.

**Example curl:**

```bash
curl 'http://localhost:4000/uhi/insights?ratio=0.75&heatIndex=42'
```

**Example response (DeepSeek live):**

```json
{
  "analysis": {
    "area": "Dense Commercial Core",
    "severity": "Extreme",
    "riskLevel": "Critical — severe heat stress expected.",
    "peakTime": "2:00 PM – 4:00 PM",
    "interventions": [
      {
        "action": "Plant shade trees along streets",
        "cost": "₹500–₹2,000 per sapling",
        "reduction": "2–4°C"
      }
    ],
    "flora": ["Neem", "Peepal", "Banyan", "Kadamba", "Jamun"]
  },
  "meta": { "ratio": 0.75, "heatIndex": 42 }
}
```

**Example response (fallback — DeepSeek unavailable):**

```json
{
  "analysis": {
    "area": "Urban Zone",
    "severity": "Moderate",
    "riskLevel": "Medium – typical Indian summer conditions",
    "peakTime": "2:00 PM – 4:00 PM",
    "interventions": [
      {
        "action": "Plant shade trees along streets",
        "cost": "₹500–₹2,000 per sapling",
        "reduction": "2–4°C"
      }
    ],
    "flora": ["Neem", "Peepal", "Banyan", "Kadamba", "Jamun"]
  },
  "meta": { "ratio": 0.75, "heatIndex": 42 }
}
```

**Latency:** 3–8 s when DeepSeek is live, < 1 ms for cached fallback.

---

## Smoke-testing

### Backend via curl

```bash
# 1. Grid — Indore (should return 225 cells)
curl -s 'http://localhost:4000/uhi/grid?lat=22.7196&lng=75.8577' | python3 -c "
import sys, json
d = json.load(sys.stdin)
print(f'Cells: {len(d[\"grid\"])}')  # → 225
print(f'HI: {d[\"meta\"][\"heatIndex\"]}')  # → e.g. 37.1
print(f'Ratio: {d[\"meta\"][\"avgRatio\"]}')  # → e.g. 0.75
"

# 2. Grid — Jaipur
curl -s 'http://localhost:4000/uhi/grid?lat=26.9124&lng=75.7873' | python3 -c "
import sys, json
d = json.load(sys.stdin)
print(f'Cells: {len(d[\"grid\"])}')  # → 225
"

# 3. Insights — with real ratio from above
curl -s 'http://localhost:4000/uhi/insights?ratio=0.75&heatIndex=42' | python3 -c "
import sys, json
d = json.load(sys.stdin)
a = d['analysis']
print(f'Area: {a[\"area\"]}')     # → e.g. 'Dense Commercial Core' or 'Urban Zone'
print(f'Sev: {a[\"severity\"]}')   # → Low/Moderate/High/Extreme
print(f'Flora: {a[\"flora\"]}')   # → ['Neem', 'Peepal', ...]
"

# 4. Validation — invalid lat (expect 400)
curl -s 'http://localhost:4000/uhi/grid?lat=999&lng=75.8577'
# → {"message":["lat must not be greater than 90"],"error":"Bad Request",...}

# 5. Validation — missing param (expect 400)
curl -s 'http://localhost:4000/uhi/grid?lat=22.7196'
# → {"message":["lng must be a number..."]}
```

### Backend via Postman / HTTPie

Import the following into Postman:

```
GET http://localhost:4000/uhi/grid?lat=22.7196&lng=75.8577

GET http://localhost:4000/uhi/insights?ratio=0.75&heatIndex=42
```

No headers, no auth. Both return `200` with `Content-Type: application/json`.

### Frontend smoke-test

1. Open `http://localhost:3000` in a browser.
2. The map loads centred on **Indore** with a green–yellow–red heatmap overlay.
3. The "Urban Heat Island · Indore" heading is visible top-left.
4. The right panel shows "Urban Heat Analysis" with three cards (urgency,
   interventions, flora). The panel loads a shimmer skeleton first, then fills
   after 3–8 seconds with DeepSeek results.
5. Type **"Jaipur"** in the search bar (top-centre). A dropdown appears after
   400 ms with up to 5 matches. Click the top result.
6. The map flies to Jaipur. The heatmap reloads. The insights panel reloads.
7. Click **"Hide Analysis"** — the panel collapses. Click **"Show Analysis"** —
   it reopens with the same data.
8. Type fewer than 3 characters — the dropdown does not appear.

**Success:** The Urgency badge shows a coloured circle (green/yellow/orange/red)
matching the severity level. Interventions show ₹ costs and °C reductions.
Flora chips show 5 Indian-native tree species.

---

## Common failure modes

### 1. Overpass 406 / timeout — grid still renders

**Symptom:** Backend logs:

```
[Nest] WARN [OverpassService] Overpass failed, using defaults. Request failed with status code 406
```

**Cause:** The Overpass public API (`overpass-api.de`) frequently returns 406 or hangs.
This is expected. The `OverpassService` (`overpass.service.ts:65-68`) catches all
exceptions and returns `{ grayCount: 3, greenCount: 1 }` — a 0.75 built-up ratio.

**Effect:** The heatmap still renders (225 cells), but every city shows the same
0.75 ratio. The DeepSeek analysis will be less location-specific. This is fine for
demos.

**Fix:** None needed for the showcase. If Overpass must work:

```bash
# Try a different mirror in .env:
OVERPASS_URL=https://overpass.kumi.systems/api/interpreter
# Or a self-hosted instance:
OVERPASS_URL=https://your-overpass.internal/api/interpreter
```

Then restart the backend.

### 2. DeepSeek fallback fires

**Symptom:** The insights panel shows `"area": "Urban Zone"`, `"severity": "Moderate"`,
and the same 4 interventions for every city.

**Cause:** DeepSeek call failed or `DEEPSEEK_API_KEY` is missing. Check the backend
logs:

```
# Missing key:
[Nest] WARN [DeepseekService] No DEEPSEEK_API_KEY set, using fallback

# API error:
[Nest] WARN [DeepseekService] DeepSeek failed, using fallback. Request failed with status code 401
```

**Fix:**
1. Verify `DEEPSEEK_API_KEY` exists in `apps/B/.env`.
2. Verify the key is valid at https://platform.deepseek.com/api_keys.
3. Check that DeepSeek is not rate-limiting your account.
4. The `DeepseekService` (`deepseek.service.ts:86-89`) falls back gracefully — the
   UI shows "Moderate" severity with generic interventions instead of crashing.

### 3. Empty heatmap (no coloured overlay)

**Symptom:** The map shows the CartoDB tile layer but no coloured heatmap.

**Causes:**

| Cause | Debug step |
|-------|------------|
| Grid endpoint returned error | Open DevTools Network tab, look for red `/api/uhi/grid` |
| OWM API key expired or invalid | `curl http://localhost:4000/uhi/grid?lat=22.7\&lng=75.8` — check for HTTP 502 |
| Vite proxy not running | `curl http://localhost:3000/api/uhi/grid?lat=22.7\&lng=75.8` — should return same as above |
| `leaflet.heat` not loaded | Check DevTools Console for `heatLayer is not a function` |
| Grid array empty | Check response: `len(d["grid"])` should be `225`, not `0` |

**Fix:**
1. Ensure the backend is running on port 4000.
2. Ensure `OWM_API_KEY` is set in `apps/B/.env`.
3. If the OWM API returns an error, the backend will throw a 502 — check the NestJS
   terminal for the stack trace.

### 4. Frontend TypeScript errors during build

**Symptom:** `npm run build` fails with TS errors.

**Fix:**
```bash
# Check each app individually:
npx tsc --noEmit -p apps/B/tsconfig.json
npx tsc --noEmit -p apps/F/tsconfig.json
```

Common causes:
- `leaflet.heat` types missing — the `apps/F/src/leaflet-heat.d.ts` file patches this.
- Missing `@types/leaflet` — run `npm install` at the root.
- Stale `.tsbuildinfo` files — delete `apps/F/tsconfig.tsbuildinfo` and rebuild.

### 5. CORS errors in browser

**Symptom:** Browser console shows `Access-Control-Allow-Origin` errors.

**Cause:** The frontend should call `/api/*` (relative, proxied by Vite). If any code
calls `http://localhost:4000` directly from the browser, CORS will block it.

**Fix:** All API calls in `apps/F/src/services/api.ts` use `/api` as the base URL
(`api.ts:1`). If you add new endpoints, follow the same pattern.

### 6. NestJS won't start — "Cannot find module"

**Symptom:**
```
Error: Cannot find module './weather/weather.module'
```

**Cause:** The old weather/heatmap/insights modules were removed when the UHI module
was introduced. Stale build cache may reference deleted files.

**Fix:**
```bash
rm -rf apps/B/dist
npm run dev:B
```

---

## Key design decisions

### Coordinate key rounding (3 decimal places)

The `CacheService` rounds lat/lng to 3 decimal places (`cache.service.ts:23-24`) before
building cache keys. A float like `22.7196123` vs `22.7196789` both become `22.72` —
they share the same cache entry. Without this, every pixel-level coordinate variation
would generate a fresh cache miss.

### 25-second Overpass timeout is non-negotiable

The `OverpassService` (`overpass.service.ts:7`) hardcodes `TIMEOUT = 25000`. Dense
Indian cities like Bengaluru or Mumbai can stress Overpass for > 60 seconds. The
25-second limit prevents the `/uhi/grid` endpoint from blocking indefinitely while
still giving Overpass a fair chance.

### Grid noise is intentional

Each of the 225 grid cells gets `Math.random() * 0.1` noise added to its ratio
(`grid.util.ts:30`). Without this, every cell would have the exact same `0.75`
ratio — the heatmap would be a flat, solid colour. The noise creates realistic
variation that mimics real urban texture.

### Heatmap is simulated, not sensor data

The temperature for each cell is computed as `baseTemp + (ratio - 0.5) * 4`
(`grid.util.ts:33`) — a linear model based on the built-up ratio. There are no
ground sensors, satellites, or IoT devices involved. This is a showcase prototype,
not a precision instrument.

### 200 ms insights delay

The frontend fires the insights call 200 ms after the grid arrives
(`useUhiData.ts:31`). This guarantees the heatmap paints first, so users see
something on screen before the 3–8 second DeepSeek delay. Without this, a loading
spinner would appear while both calls ran simultaneously, reading as "broken."

---

## Quick reference

```bash
# Start everything
npm run dev

# Backend-only
npm run dev:B              # → http://localhost:4000

# Frontend-only
npm run dev:F              # → http://localhost:3000

# Build
npm run build

# Test grid
curl -s 'http://localhost:4000/uhi/grid?lat=22.7196&lng=75.8577' | python3 -m json.tool | head -20

# Test insights
curl -s 'http://localhost:4000/uhi/insights?ratio=0.75&heatIndex=42' | python3 -m json.tool
```
