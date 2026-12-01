# Xerisia — Urban DERMS & Grid Digital Twin (Detailed Documentation)

**Xerisia** is a web-based Urban Distributed Energy Resource Management System (DERMS) and Grid Digital Twin engineered for **Bhubaneswar's** urban distribution feeders. It addresses bidirectional power-flow and voltage-instability challenges caused by high rooftop solar penetration and rapid cloud transients (40–60% generation swings in minutes).

- **Target Users:** Distribution System Operators (e.g., TPCODL), Smart Grid Planners, Urban Microgrid Operators, and Rooftop Solar Prosumers.
- **Tech Stack:** React 19, TypeScript, Vite, Tailwind CSS v4, Recharts, Lucide React, and Vercel Edge Functions.
- **Visual Theme:** Deep Crimson (`#790B13`) and Warm Cream (`#FFF0DC`) Spider-Verse editorial UI.

---

## 1. System Architecture (Vercel-Ready)

Xerisia uses a **Frontend-First + Edge Serverless** architecture so the entire simulation runs at 60 FPS in the browser while live weather data is fetched from a zero-config Vercel Edge Function:

```text
┌─────────────────────────────────────────────────────────────┐
│                   VERCEL EDGE / CDN                         │
│  React 19 + Tailwind CSS v4 + Recharts + Spider-Verse UI    │
├─────────────────────────────────────────────────────────────┤
│  Client-Side Simulation Engine (TypeScript)                 │
│  • feederModel.ts   -> 4 Bhubaneswar Feeder Clusters        │
│  • powerFlow.ts     -> 15-Bus Linearized DistFlow Solver    │
│  • controller.ts    -> Volt-VAR, BESS, EV & Copilot Logic   │
├─────────────────────────────────────────────────────────────┤
│  Vercel Edge Function (/api/weather)                        │
│  • Fetches live Bhubaneswar irradiance from Open-Meteo API  │
│  • Automatic Clear-Sky + Persistence Fallback on API drop   │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Simulation Engine & Physics Details

### A. Bhubaneswar 4-Cluster Feeder Model (`src/engine/feederModel.ts`)
Models four distinct urban feeder zones in Bhubaneswar:
1. **Patia (`patia`):** IT & EV Hub — `1,850 kW` base load, `2,400 kW` rooftop PV, `800 kWh` BESS, `650 kW` EV Hub, `2,900 kW` hosting capacity, `14,200` households.
2. **Saheed Nagar (`saheed-nagar`):** Dense Residential — `1,420 kW` base load, `2,150 kW` rooftop PV, `500 kWh` BESS, `220 kW` EV Hub, `2,300 kW` hosting capacity, `16,800` households.
3. **Khandagiri (`khandagiri`):** Mixed Commercial — `1,600 kW` base load, `1,450 kW` rooftop PV, `450 kWh` BESS, `180 kW` EV Hub, `2,100 kW` hosting capacity, `11,500` households.
4. **Chandrasekharpur (`chandrasekharpur`):** Suburban Institutional — `1,300 kW` base load, `1,750 kW` rooftop PV, `600 kWh` BESS, `310 kW` EV Hub, `2,450 kW` hosting capacity, `12,900` households.

### B. 15-Bus Linearized DistFlow Solver (`src/engine/powerFlow.ts`)
Computes real-time bus voltages across buses `B1` through `B15`:
- **BTM Solar Disaggregation:** Separates `grossLoadKw` and `btmSolarKw` to compute `netLoadKw = grossLoadKw - btmSolarKw` and `reversePowerKw`.
- **Voltage Deviation:** Uses per-bus resistance (`rPerBus = 0.0028`) and reactance (`xPerBus = 0.0019`) scaled by distance along the 15-bus feeder.
- **Autonomous Mitigation:** When enabled, applies **CEA India Grid Code** (`0.025 p.u.` deadband) or **IEEE 1547-2018** (`0.020 p.u.` deadband) Volt-VAR damping combined with **EV Hub Flexibility (`0–100%`)** to keep bus voltages within `0.95 – 1.05 p.u.`.
- **Health & Stress Metrics:** Outputs `transformerStressPct`, 3-phase Voltage Unbalance Factor (`vufPct`), `healthScore` (`0–100`), and `inverterTripsPrevented`.

### C. Cloud-Ramp Forecasting & AI Copilot (`src/engine/controller.ts`)
- **Probabilistic Ramp Forecast:** Generates `P10`, `P50`, and `P90` solar generation bands across `Now`, `+5m`, `+10m`, `+15m`, `+20m`, `+25m`, and `+30m`.
- **AI Grid Copilot:** Evaluates feeder voltage, cloudburst ramps, and cyclone-prep state to emit plain-English operator alerts with **1-Click Execute** mitigation.

---

## 3. UI & Component Breakdown

| Component | File | Purpose |
| :--- | :--- | :--- |
| **Navbar** | `src/components/Navbar.tsx` | Sticky `#790B13` header with 4-dot geometric logo, section links, Utility/Prosumer view toggle, and `Get Started` pill CTA. |
| **HeroSection** | `src/components/HeroSection.tsx` | Spider-Verse editorial hero with `#790B13` radial glow, halftone comic dots, corner cobwebs, `Anton` display title, and SVG Spider-Man web-shooting hand with glowing `#FFF0DC` webs. |
| **ClusterMap** | `src/components/ClusterMap.tsx` | Interactive 4-cluster Bhubaneswar topology map with cloud-advection overlay, P2P corridor indicator, and per-cluster hosting capacity. |
| **Dashboard** | `src/components/Dashboard.tsx` | What-If Stress Simulator, live `/api/weather` status pill, CEA/IEEE 1547 selector, 1-Click Mitigation toggle, 15-Bus Voltage LineChart, P10/P50/P90 AreaChart, EV Flexibility slider, AI Copilot feed, and Utility ROI & Carbon Ledger. |

---

## 4. Vercel Edge Weather API (`api/weather.ts`)

- **Endpoint:** `GET /api/weather` (Edge Runtime, 60s CDN cache).
- **Live Source:** Queries Open-Meteo for Bhubaneswar (`20.2961° N, 85.8245° E`) returning `irradianceWm2`, `cloudCoverPct`, `temperatureC`, and `windSpeedKmh`.
- **Automatic Fallback:** If Open-Meteo is unreachable, seamlessly returns a Clear-Sky + Persistence fallback payload (`fallback: true`) so the dashboard never breaks during a live demo.

---

## 5. Local Development & Vercel Deployment

### Run Locally
```bash
cd xerisia
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

### Production Build
```bash
npm run build
```

### Deploy to Vercel
1. Push the `xerisia/` directory to GitHub.
2. Open [vercel.com](https://vercel.com) → **Add New Project** → Import your repository.
3. Framework Preset: **Vite** (auto-detected).
4. Click **Deploy** — both the React app and `/api/weather` Edge Function deploy automatically.
