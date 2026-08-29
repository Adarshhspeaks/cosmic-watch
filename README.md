<div align="center">

# 🪐 COSMIC WATCH
### Real-Time NASA 3D Solar System & Near-Earth Object (NEO) Radar

[![React](https://img.shields.io/badge/React-19.x-61dafb?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-r182-black?style=for-the-badge&logo=three.js&logoColor=white)](https://threejs.org/)
[![Vite](https://img.shields.io/badge/Vite-8.x-646cff?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![NASA API](https://img.shields.io/badge/NASA-NeoWs%20Live%20API-0b3d91?style=for-the-badge&logo=nasa&logoColor=white)](https://api.nasa.gov/)
[![License: MIT](https://img.shields.io/badge/License-MIT-emerald?style=for-the-badge)](LICENSE)

<br />

**Cosmic Watch** is a next-generation aerospace HUD dashboard and interactive 3D heliocentric planetary simulation. It tracks real-time Near-Earth Asteroids (NEOs), Potentially Hazardous Asteroids (PHAs), and interplanetary spacecraft missions using live telemetry from **NASA JPL NeoWs** and true 3D Keplerian orbital mechanics.

</div>

---

## 🚀 Key Features

### 1. 🌌 Full 3D Heliocentric Solar System
- **Planets & Moons**: Accurate scaled orbits, rotational speeds, and axial tilts for Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune, and Pluto.
- **High-Resolution NASA Textures**: Surface maps, normal maps, and atmospheric specular reflections.
- **Ring Systems**: True opacity profiles for Saturn’s rings (with Cassini Division) and Uranus's tilted rings.
- **Moon Systems**: 14+ physical planetary satellites including the Moon, Phobos, Deimos, Galilean Moons (Io, Europa, Ganymede, Callisto), Titan, and Triton.

### 2. 🪨 Photographic 3D Asteroid Engine
- **Mission Target Morphologies**: Custom 3D meshes for celebrated asteroids explored by space agencies:
  - **99942 Apophis**: Goldstone radar S-type chondrite profile with concave impact crater bowls and illuminated rims.
  - **101955 Bennu**: **NASA OSIRIS-REx** dark carbonaceous matrix with high-contrast white breccia boulders.
  - **162173 Ryugu**: **JAXA Hayabusa2** diamond spinning-top asteroid with equatorial ridge.
  - **433 Eros**: **NASA NEAR Shoemaker** elongated golden-brown S-type chondrite.
  - **16 Psyche**: **NASA Psyche** metallic nickel-iron texture (`metalness = 0.65`).
  - **65803 Didymos & Dimorphos**: **NASA DART** binary asteroid planetary defense system.
  - **4 Vesta & 1 Ceres**: **NASA Dawn** mission eucrite crust and Occator Crater bright sodium carbonate faculae.
- **Main Asteroid Belt & Jupiter Trojans**: 1,400+ physical 3D asteroid rocks with randomized Keplerian orbits.

### 3. 🛸 NASA Eyes Floating Dossier Card
- **Cinematic 3D Framing**: Smooth camera track and lock-on to any asteroid, positioning it center-right with live rotational tumbling and sunlight terminator shadows.
- **Interactive Story Carousel**: Discovery history, physical dimensions, spacecraft exploration missions, and planetary defense risk assessments.
- **Live Keplerian Orbital Telemetry**: Real-time semi-major axis ($a$), eccentricity ($e$), inclination ($i$), orbital period ($P$), and perihelion/aphelion distances.
- **Close Approach Telemetry**: Flyby dates, miss distance in Lunar Distances ($\text{LD}$) and $\text{km}$, and relative velocity ($\text{km/s}$ & $\text{km/h}$).

### 4. ⏱️ 4D Time Scrubber & Planetary Defense Radar
- **Time Controller**: Play, pause, -10x, -1x, 1x, and 10x timeline speeds with full 1-year date scrubbers.
- **Radar Watchlist**: Save targets locally to receive automatic 7-day close approach flyby alert banners.
- **Landmark Size Comparison**: Compare asteroid bounds against famous megastructures (Burj Khalifa, Eiffel Tower, Statue of Liberty, Boeing 747).
- **Instant < 50ms Loading**: Zero-freeze texture synthesizer with GPU-filtered procedural caching.

---

## 🛠️ Frameworks & Technologies Used

| Layer | Technology | Purpose |
|---|---|---|
| **Core Framework** | **React 19** | Component-driven declarative UI architecture |
| **Language** | **TypeScript 5** | Strict type safety, ephemeris data contracts & math types |
| **3D Rendering** | **Three.js + React Three Fiber** | WebGL canvas scene graph, lighting, shaders & orbital meshes |
| **3D Helpers** | **@react-three/drei** | Camera controls, starfield generation & 3D HTML callout markers |
| **Build Tool** | **Vite 8** | Ultra-fast HMR and optimized production bundling |
| **Styling** | **Tailwind CSS + Vanilla CSS** | Glassmorphism aerospace HUD aesthetic & cyber telemetry themes |
| **Motion** | **Framer Motion** | Micro-interactions, dossier animations & modal transitions |
| **Icons** | **Lucide React** | Aerospace telemetry instrument and UI icons |
| **Typography** | **Google Fonts** | `Chakra Petch`, `Space Grotesk`, `JetBrains Mono`, `Outfit` |
| **Live Data** | **NASA NeoWs REST API** | Near-Earth Object Web Service live orbital ephemeris |
| **Audio** | **Web Audio API** | Procedural sound synthesizer for UI blips, radar sweeps & locks |

---

## 📋 Getting Started

### Prerequisites
- **Node.js**: `v18.0.0` or higher
- **npm** or **pnpm** / **yarn**

### 1. Clone the Repository
```bash
git clone https://github.com/Adarshhspeaks/cosmic-watch.git
cd cosmic-watch
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a `.env.local` file in the root directory:
```env
# Get a free NASA API key at https://api.nasa.gov
VITE_NASA_API_KEY=your_nasa_api_key_here
```
*(If no key is provided, the app will automatically run using NASA's `DEMO_KEY` mode).*

### 4. Run Locally
```bash
npm run dev
```
Open your browser and navigate to `http://localhost:5173`.

---

## 📜 Available Scripts

- `npm run dev` — Starts the local development server with hot module replacement (HMR).
- `npm run build` — Type-checks and compiles production WebGL bundles into `/dist`.
- `npm run preview` — Locally previews the production build.

---

## 🛰️ NASA Data Attribution
- Orbit calculations and physical metrics are synthesized from the **NASA Near-Earth Object Web Service (NeoWs)** and **JPL Small-Body Database (SBDB)**.
- Planetary textures based on public-domain photographic maps courtesy of **NASA / JPL-Caltech / USGS**.

---

<div align="center">
Developed with 🚀 for Space Enthusiasts, Astronomers & Planetary Defense Researchers.
</div>
