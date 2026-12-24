import React, { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { MotionConfig, motion, AnimatePresence } from 'framer-motion';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AsteroidProvider, useAsteroid } from './context/AsteroidContext';
import { SatelliteProvider, useSatellites } from './context/SatelliteContext';
import { SpaceScene } from './components/3d/SpaceScene';
import { TopNav } from './components/hud/TopNav';
import { CategoryTabs } from './components/hud/CategoryTabs';
import { ExplorerPanel } from './components/hud/ExplorerPanel';
import { TimeScrubber } from './components/hud/TimeScrubber';
import { AsteroidEyesCard } from './components/hud/AsteroidEyesCard';
import { CelestialDrawer } from './components/hud/CelestialDrawer';
import { SatellitePanel } from './components/hud/SatellitePanel';
import { SolarSystemBar } from './components/hud/SolarSystemBar';
import { SizeComparisonModal } from './components/hud/SizeComparisonModal';
import { WatchlistModal } from './components/hud/WatchlistModal';
import { AlertBanner } from './components/hud/AlertBanner';
import { TelemetryLegend } from './components/hud/TelemetryLegend';
import { CommandSearchModal } from './components/hud/CommandSearchModal';
import { ChevronRight, X } from 'lucide-react';
import { soundFx } from './services/soundEffects';

const IntroCinematic = lazy(() => import('./components/3d/IntroCinematic'));
const INTRO_SEEN_KEY = 'cosmic_watch_intro_seen_v1';

interface TourStop {
  label: string;
  kind: 'asteroid' | 'body';
  id: string;
}

const TOUR_STOPS: TourStop[] = [
  { label: '99942 Apophis (2029 Flyby)', kind: 'asteroid', id: '99942' },
  { label: 'Earth & Moon System', kind: 'body', id: 'earth' },
  { label: '65803 Didymos & Dimorphos', kind: 'asteroid', id: '65803' },
  { label: 'Saturn & Ring System', kind: 'body', id: 'saturn' },
  { label: '101955 Bennu (OSIRIS-REx)', kind: 'asteroid', id: '101955' },
  { label: '162173 Ryugu (Hayabusa2)', kind: 'asteroid', id: '162173' }
];

const MainDashboard: React.FC = () => {
  const {
    isSizeModalOpen,
    closeSizeModal,
    selectedAsteroid,
    selectedCelestialBody,
    selectedMoon,
    hoveredTarget,
    selectAsteroid,
    selectCelestialBody,
    selectMoon,
    focusOnAsteroid,
    focusOnCelestialBody,
    focusOnEarthSatellites,
    resetCamera,
    timeSpeed,
    setTimeSpeed
  } = useAsteroid();
  const { isPanelOpen: isSatellitePanelOpen, setIsPanelOpen: setSatellitePanelOpen } = useSatellites();
  const { isWatchlistModalOpen, closeWatchlistModal } = useAuth();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [tourIndex, setTourIndex] = useState<number | null>(null);
  const [showIntro, setShowIntro] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    try {
      return sessionStorage.getItem(INTRO_SEEN_KEY) !== '1';
    } catch {
      return true;
    }
  });

  const handleIntroComplete = useCallback(() => {
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, '1');
    } catch {
      // Ignore storage failures
    }
    setShowIntro(false);
  }, []);

  const goToTourStop = useCallback(
    (idx: number) => {
      const stop = TOUR_STOPS[idx];
      if (!stop) return;
      soundFx.playLockOn();
      if (stop.kind === 'asteroid') {
        focusOnAsteroid(stop.id);
      } else {
        focusOnCelestialBody(stop.id);
      }
      setTourIndex(idx);
    },
    [focusOnAsteroid, focusOnCelestialBody]
  );

  const toggleTour = useCallback(() => {
    if (tourIndex !== null) {
      setTourIndex(null);
      resetCamera();
    } else {
      goToTourStop(0);
    }
  }, [tourIndex, goToTourStop, resetCamera]);

  useEffect(() => {
    if (tourIndex === null) return;
    const timer = setInterval(() => {
      const next = (tourIndex + 1) % TOUR_STOPS.length;
      goToTourStop(next);
    }, 9000);
    return () => clearInterval(timer);
  }, [tourIndex, goToTourStop]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
        return;
      }

      if (isTyping || isSearchOpen) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setTimeSpeed(timeSpeed === 0 ? 1 : 0);
      } else if (e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        setTourIndex(null);
        resetCamera();
      } else if (e.key === 'Escape') {
        if (isSizeModalOpen) {
          closeSizeModal();
        } else if (isWatchlistModalOpen) {
          closeWatchlistModal();
        } else if (tourIndex !== null) {
          setTourIndex(null);
          resetCamera();
        } else if (selectedAsteroid || selectedCelestialBody || selectedMoon) {
          selectAsteroid(null);
          selectCelestialBody(null);
          selectMoon(null);
        } else if (isSatellitePanelOpen) {
          setSatellitePanelOpen(false);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isSearchOpen,
    timeSpeed,
    setTimeSpeed,
    resetCamera,
    isSizeModalOpen,
    closeSizeModal,
    isWatchlistModalOpen,
    closeWatchlistModal,
    tourIndex,
    selectedAsteroid,
    selectedCelestialBody,
    selectedMoon,
    selectAsteroid,
    selectCelestialBody,
    selectMoon,
    isSatellitePanelOpen,
    setSatellitePanelOpen
  ]);

  // Close satellite drawer cleanly if a celestial body or asteroid is opened instead
  useEffect(() => {
    if (selectedCelestialBody || selectedMoon || selectedAsteroid) {
      setSatellitePanelOpen(false);
    }
  }, [selectedCelestialBody, selectedMoon, selectedAsteroid, setSatellitePanelOpen]);

  const hasRightDrawer = Boolean(selectedCelestialBody || selectedMoon || isSatellitePanelOpen);

  return (
    <div className="relative w-full h-[100dvh] bg-[#02050d] overflow-hidden">
      {/* 3D WebGL Heliocentric Space Scene */}
      <SpaceScene />

      {/* Subtle Atmospheric Edge Vignette */}
      <div className="space-vignette fixed inset-0 z-10" />

      {/* Lazy-loaded Sci-Fi Opening Sequence (plays once per visit) */}
      {showIntro && (
        <Suspense fallback={null}>
          <IntroCinematic onComplete={handleIntroComplete} />
        </Suspense>
      )}

      {/* Zero-Overlap Responsive HUD Shell */}
      <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-2.5 sm:p-3.5 pb-[max(0.65rem,env(safe-area-inset-bottom))] gap-2">
        {/* TOP AREA: Command Bar + Category Filter + Guided Tour Pill + Alerts */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', damping: 28, stiffness: 260 }}
          className="flex-none flex flex-col items-center gap-1.5"
        >
          <TopNav
            onOpenSearch={() => setIsSearchOpen(true)}
            isTourActive={tourIndex !== null}
            onToggleTour={toggleTour}
          />
          <CategoryTabs />

          <AnimatePresence>
            {tourIndex !== null && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.95 }}
                transition={{ type: 'spring', damping: 24, stiffness: 300 }}
                className="pointer-events-auto hud-panel px-3 py-1 rounded-full flex items-center gap-2.5 text-xs border border-sky-400/30"
              >
                <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
                <span className="text-slate-400 font-mono-hud text-[11px]">
                  Tour {tourIndex + 1}/{TOUR_STOPS.length}
                </span>
                <span className="font-medium text-white">
                  {TOUR_STOPS[tourIndex].label}
                </span>
                <button
                  onClick={() => goToTourStop((tourIndex + 1) % TOUR_STOPS.length)}
                  className="px-2 py-0.5 rounded-full bg-white/10 hover:bg-white/20 text-sky-300 flex items-center gap-0.5 text-[11px] font-medium transition-colors"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3 h-3" />
                </button>
                <button
                  onClick={() => {
                    setTourIndex(null);
                    resetCamera();
                  }}
                  title="End Tour"
                  className="p-0.5 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <AlertBanner />
        </motion.div>

        {/* MIDDLE AREA: Left Explorer/Dossier — Open 3D Viewport — Right Celestial Drawer */}
        <div className="flex-1 min-h-0 flex items-stretch justify-between gap-3">
          {/* Left Column */}
          <div
            className={`${hasRightDrawer ? 'hidden md:flex' : 'flex'
              } flex-col justify-end md:justify-start gap-2 min-h-0 w-full md:max-w-[352px] pointer-events-none`}
          >
            <AnimatePresence mode="wait">
              {selectedAsteroid ? <AsteroidEyesCard key="asteroid-card" /> : <ExplorerPanel key="explorer-panel" />}
            </AnimatePresence>
          </div>

          {/* Center 3D Space Viewport */}
          <div className="hidden md:block flex-1" />

          {/* Right Column: Celestial Body or Satellite Drawer */}
          <div
            className={`${hasRightDrawer ? 'flex w-full md:w-auto' : 'hidden md:flex'
              } items-end md:items-stretch justify-end min-h-0 pointer-events-none`}
          >
            <AnimatePresence>
              {(selectedCelestialBody || selectedMoon) ? (
                <CelestialDrawer />
              ) : isSatellitePanelOpen ? (
                <SatellitePanel onFocusEarthClose={focusOnEarthSatellites} />
              ) : null}
            </AnimatePresence>
          </div>
        </div>

        {/* BOTTOM AREA: Hover Preview Pill + Miniature Orrery + Slim Time Scrubber + Legend */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', damping: 28, stiffness: 260, delay: 0.08 }}
          className="flex-none flex items-end justify-between gap-2 sm:gap-3"
        >
          <div className="hidden lg:block w-10 shrink-0" />

          <div className="flex-1 flex flex-col items-center gap-1.5 min-w-0">
            <AnimatePresence>
              {hoveredTarget && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.96 }}
                  transition={{ duration: 0.14 }}
                  className="hud-panel px-3 py-1 rounded-full flex items-center gap-2 text-[11px] pointer-events-none"
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: hoveredTarget.color, boxShadow: `0 0 8px ${hoveredTarget.color}` }}
                  />
                  <span className="font-semibold text-white">{hoveredTarget.name}</span>
                  <span className="text-slate-400 font-mono-hud hidden sm:inline">
                    {hoveredTarget.subtitle}
                  </span>
                  <span className="text-sky-300/80 text-[10px] hidden md:inline">· Click to focus</span>
                </motion.div>
              )}
            </AnimatePresence>

            <SolarSystemBar />
            <TimeScrubber />
          </div>

          <div className="flex-none">
            <TelemetryLegend />
          </div>
        </motion.div>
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
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <AsteroidProvider>
          <SatelliteProvider>
            <MainDashboard />
          </SatelliteProvider>
        </AsteroidProvider>
      </AuthProvider>
    </MotionConfig>
  );
}
