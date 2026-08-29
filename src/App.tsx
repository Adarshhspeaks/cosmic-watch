import React from 'react';
import { AuthProvider } from './context/AuthContext';
import { AsteroidProvider, useAsteroid } from './context/AsteroidContext';
import { SpaceScene } from './components/3d/SpaceScene';
import { TopNav } from './components/hud/TopNav';
import { CategoryTabs } from './components/hud/CategoryTabs';
import { ApproachCarousel } from './components/hud/ApproachCarousel';
import { TimeScrubber } from './components/hud/TimeScrubber';
import { FilterControls } from './components/hud/FilterControls';
import { AsteroidEyesCard } from './components/hud/AsteroidEyesCard';
import { CelestialDrawer } from './components/hud/CelestialDrawer';
import { SolarSystemBar } from './components/hud/SolarSystemBar';
import { SizeComparisonModal } from './components/hud/SizeComparisonModal';
import { WatchlistModal } from './components/hud/WatchlistModal';
import { AlertBanner } from './components/hud/AlertBanner';
import { TelemetryLegend } from './components/hud/TelemetryLegend';
import { Radio } from 'lucide-react';

const MainDashboard: React.FC = () => {
  const { loading, isSizeModalOpen, closeSizeModal } = useAsteroid();

  return (
    <div className="relative w-full h-full min-h-screen bg-[#030712] overflow-hidden">
      {/* 3D WebGL Heliocentric Space Scene */}
      <SpaceScene />

      {/* Subtle NASA HUD Scanlines Overlay */}
      <div className="hud-scanlines fixed inset-0 pointer-events-none z-10" />

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm pointer-events-none">
          <div className="hud-panel p-6 rounded-xl text-center space-y-3 border border-cyan-500/40 shadow-2xl">
            <div className="relative flex items-center justify-center w-12 h-12 mx-auto rounded-full bg-cyan-500/10 border border-cyan-400/50">
              <Radio className="w-6 h-6 text-cyan-400 animate-spin" />
            </div>
            <div>
              <h3 className="text-sm font-bold tracking-widest text-white uppercase font-display-hud glow-cyan">
                INITIALIZING SOLAR SYSTEM & ORBITS
              </h3>
              <p className="text-xs font-mono-hud text-slate-400 mt-1">
                COMPUTING KEPLERIAN EPHEMERIDES, PLANETARY MOONS & ASTEROID BELTS...
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 7-Day Approach Alert Banner */}
      <AlertBanner />

      {/* Top Navigation & Telemetry Bar */}
      <TopNav />

      {/* Top Sub-header Mission Category Filter Tabs */}
      <CategoryTabs />

      {/* Solar System Fast-Navigation & Visualization Bar */}
      <SolarSystemBar />

      {/* Bottom Left "Next 5 Close Approaches" Ticker Carousel */}
      <ApproachCarousel />

      {/* Bottom Center Interactive NASA Eyes Time Scrubber */}
      <TimeScrubber />

      {/* Sensor & Search Filter Controls (collapsible) */}
      <FilterControls />

      {/* NASA Eyes on Asteroids Floating Left Dossier Card */}
      <AsteroidEyesCard />

      {/* Right Planetary & Moon Celestial Dossier Drawer */}
      <CelestialDrawer />

      {/* Size Comparison Tool Modal */}
      <SizeComparisonModal
        isOpen={isSizeModalOpen}
        onClose={closeSizeModal}
      />

      {/* Watchlist Modal */}
      <WatchlistModal />

      {/* Bottom Right Legend & Navigation Guide */}
      <TelemetryLegend />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AsteroidProvider>
        <MainDashboard />
      </AsteroidProvider>
    </AuthProvider>
  );
}
