<div align="center">

# 🪐 COSMIC WATCH
### Real-Time NASA 3D Solar System & Near-Earth Object (NEO) Radar

[![React](https://img.shields.io/badge/React-19.x-61dafb?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.x-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-r185-black?style=for-the-badge&logo=three.js&logoColor=white)](https://threejs.org/)
[![Vite](https://img.shields.io/badge/Vite-8.x-646cff?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![NASA API](https://img.shields.io/badge/NASA-NeoWs%20Live%20API-0b3d91?style=for-the-badge&logo=nasa&logoColor=white)](https://api.nasa.gov/)
[![License: MIT](https://img.shields.io/badge/License-MIT-emerald?style=for-the-badge)](LICENSE)

<br />

**Cosmic Watch** is a dark-glass aerospace HUD dashboard and interactive 3D heliocentric planetary simulation. It tracks real-time Near-Earth Asteroids (NEOs), Potentially Hazardous Asteroids (PHAs), and spacecraft mission targets using live telemetry from **NASA JPL NeoWs** and 3D Keplerian orbital mechanics.

</div>

---

## 🚀 Key Features

### 1. 🌌 Full 3D Heliocentric Solar System
- **Planets & Moons**: Scaled orbits, axial tilts, and rotational speeds for Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune, and Pluto, plus 14+ natural satellites.
- **High-Resolution Planetary Textures**: NASA/JPL surface maps, normal maps, specular maps, and ring systems (Saturn and Uranus).
- **ACES Filmic Tone Mapping & Ecliptic Grid**: Toggleable `1 LD`, `6 LD`, `0.5 AU`, `1.0 AU`, and `2.0 AU` distance rings via the **Grid** layer control.
- **Live Earth–Asteroid Distance Vector**: Dashed 3D telemetry line connecting Earth to the selected asteroid with live Lunar Distance (`LD`) and `km` callout.

### 2. 🪨 Procedural 3D Asteroid Engine
- **Mission Target Morphologies**: Custom procedural shapes and surface shaders for **99942 Apophis**, **101955 Bennu**, **162173 Ryugu**, **433 Eros**, **16 Psyche**, and binary **65803 Didymos & Dimorphos**.
- **Interactive 3D Shape Inspector**: Dedicated **3D Model** tab inside the asteroid dossier for close-up drag-to-rotate inspection.
- **Main Asteroid Belt & Jupiter Trojans**: Instanced 3D asteroid belt (1,400+ bodies) and Trojan swarms plus major belt objects (Ceres, Vesta, Pallas, Hygiea, Psyche).

### 3. 🛸 Zero-Overlap Dark-Glass Mission HUD
- **Spotlight Command Search (`Ctrl+K` / `Cmd+K`)**: Keyboard-navigable quick jump across all planets, moons, mission targets, and tracked NEOs.
- **7-Day NASA NeoWs Feed Window Picker**: Select any start date to fetch a 7-day NASA NeoWs feed window directly from the top command bar.
- **Asteroid Dossier Card**: Overview story slides, Keplerian orbital elements ($a, e, i, P$), close approach telemetry, interactive **3D Model** viewer, and local Radar Watchlist alerts.
- **Size & Kinetic Impact Energy Estimator**: Compare asteroid diameters against Earth landmarks (Boeing 747, Eiffel Tower, Burj Khalifa, Mount Everest) alongside estimated mass and kinetic yield in Megatons of TNT.
- **4D Time Scrubber & PNG Snapshot**: Scrub ±1 year, control playback (`-10x` to `50x`), and capture one-click PNG snapshots of the 3D scene.

---

## 🛠️ Frameworks & Technologies Used

| Layer | Technology | Purpose |
|---|---|---|
| **Core Framework** | **React 19** | Declarative UI & HUD architecture |
| **Language** | **TypeScript** | Strict data contracts & orbital math types |
| **3D Rendering** | **Three.js + React Three Fiber** | WebGL canvas, ACES tone mapping, lighting & orbital meshes |
| **3D Helpers** | **@react-three/drei** | Orbit controls, dashed distance vectors, starfields & HTML callouts |
| **Build Tool** | **Vite 8** | Fast HMR and optimized production bundling |
| **Styling** | **Tailwind CSS v4** | Dark-glass HUD shell and responsive flexbox layout |
| **Motion** | **Framer Motion** | Animated tab pills, modals & dossier transitions |
| **Icons** | **Lucide React** | Clean aerospace UI iconography |
| **Typography** | **Google Fonts** | `Space Grotesk` & `JetBrains Mono` (`tabular-nums`) |
| **Live Data** | **NASA NeoWs REST API** | Near-Earth Object Web Service live orbital ephemeris |
| **Audio** | **Web Audio API** | Procedural synthesizer for lock-on, radar & UI feedback |

---

## 📋 Getting Started

### Prerequisites
- **Node.js**: `v18.0.0` or higher
- **npm** (or `pnpm` / `yarn`)

### 1. Clone & Install
```bash
git clone https://github.com/Adarshhspeaks/cosmic-watch.git
cd cosmic-watch
npm install
```

### 2. Configure Environment Variables (Optional)
Create a `.env.local` file in the root directory:
```env
# Get a free NASA API key at https://api.nasa.gov
VITE_NASA_API_KEY=your_nasa_api_key_here
```
*(Without a key, the app uses NASA's `DEMO_KEY` and seamlessly blends with the built-in Keplerian ephemeris fallback.)*

### 3. Run Locally
```bash
npm run dev
```
Open `http://localhost:5173`.

---

## 📜 Available Scripts

- `npm run dev` — Starts the Vite development server with HMR.
- `npm run build` — Type-checks with `tsc -b` and bundles into `/dist`.
- `npm run lint` — Runs `oxlint` across `src/`.
- `npm run preview` — Previews the production `/dist` bundle locally.

---

## 🛰️ NASA Data Attribution
- Orbit calculations and physical metrics are sourced from the **NASA Near-Earth Object Web Service (NeoWs)** and **JPL Small-Body Database (SBDB)**.
- Planetary textures are based on public-domain maps courtesy of **NASA / JPL-Caltech / USGS**.
