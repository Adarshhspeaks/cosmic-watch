import React, { useState, useEffect } from 'react';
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
import { CommandSearchModal } from './components/hud/CommandSearchModal';
import { Orbit } from 'lucide-react';

const MainDashboard: React.FC = () => {
  const { loading, isSizeModalOpen, closeSizeModal, selectedAsteroid } = useAsteroid();
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="relative w-full h-full min-h-screen bg-[#02050d] overflow-hidden">
      {/* 3D WebGL Heliocentric Space Scene */}
      <SpaceScene />

      {/* Subtle Atmospheric Edge Vignette */}
      <div className="space-vignette fixed inset-0 z-10" />

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#02050d]/85 backdrop-blur-md pointer-events-none">
          <div className="hud-panel px-7 py-5 rounded-2xl text-center space-y-3 max-w-sm mx-4">
            <div className="relative flex items-center justify-center w-11 h-11 mx-auto rounded-full bg-sky-500/10 border border-sky-400/30">
              <Orbit className="w-5 h-5 text-sky-400 animate-spin" style={{ animationDuration: '3s' }} />
            </div>
            <div>
              <h3 className="text-sm font-semibold tracking-wide text-white">
                Initializing Solar System
              </h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Computing Keplerian ephemerides, planetary moons &amp; NEO trajectories…
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Zero-Overlap Responsive HUD Shell */}
      <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-3 sm:p-4 gap-2.5">
        {/* TOP AREA: Command Bar + Category Filter + Alerts */}
        <div className="flex-none flex flex-col items-center gap-2">
          <TopNav onOpenSearch={() => setIsSearchOpen(true)} />
          <CategoryTabs />
          <AlertBanner />
        </div>

        {/* MIDDLE AREA: Left Sidebar/Dossier — Open 3D Viewport — Right Celestial Drawer */}
        <div className="flex-1 min-h-0 flex items-stretch justify-between gap-3">
          {/* Left Column */}
          <div className="flex flex-col justify-between gap-2.5 min-h-0 w-full max-w-[360px] pointer-events-none">
            {selectedAsteroid ? (
              <AsteroidEyesCard />
            ) : (
              <>
                <FilterControls />
                <ApproachCarousel />
              </>
            )}
          </div>

          {/* Center 3D Space Viewport */}
          <div className="hidden md:block flex-1" />

          {/* Right Column: Celestial Body Drawer */}
          <div className="flex items-stretch justify-end min-h-0 pointer-events-none">
            <CelestialDrawer />
          </div>
        </div>

        {/* BOTTOM AREA: Unified Solar System & Time Dock + Legend */}
        <div className="flex-none flex items-end justify-between gap-3">
          <div className="hidden lg:block w-10 shrink-0" />

          <div className="flex-1 flex flex-col items-center gap-2 min-w-0">
            <SolarSystemBar />
            <TimeScrubber />
          </div>

          <div className="flex-none">
            <TelemetryLegend />
          </div>
        </div>
      </div>

      {/* Modals */}
      <CommandSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
      <SizeComparisonModal
        isOpen={isSizeModalOpen}
        onClose={closeSizeModal}
      />
      <WatchlistModal />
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
