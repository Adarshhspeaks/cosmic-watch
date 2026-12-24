import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAsteroid } from '../../context/AsteroidContext';
import { useSatellites } from '../../context/SatelliteContext';
import { soundFx } from '../../services/soundEffects';
import { Orbit, Disc, Layers, Tag, Grid, SlidersHorizontal, Satellite } from 'lucide-react';
import { SpotlightPanel } from '../common/MotionPrimitives';

interface CelestialNavTarget {
  id: string;
  name: string;
  sizePx: number;
  gradient: string;
  glow?: string;
  hasRing?: boolean;
}

const TARGETS: CelestialNavTarget[] = [
  {
    id: 'sun',
    name: 'Sun',
    sizePx: 16,
    gradient: 'radial-gradient(circle at 35% 35%, #fef08a 0%, #f59e0b 55%, #ea580c 100%)',
    glow: '0 0 10px rgba(251, 191, 36, 0.7)'
  },
  {
    id: 'mercury',
    name: 'Mercury',
    sizePx: 9,
    gradient: 'radial-gradient(circle at 35% 30%, #d6d3d1 0%, #78716c 75%, #44403c 100%)'
  },
  {
    id: 'venus',
    name: 'Venus',
    sizePx: 11,
    gradient: 'radial-gradient(circle at 35% 30%, #fde68a 0%, #d97706 70%, #78350f 100%)'
  },
  {
    id: 'earth',
    name: 'Earth',
    sizePx: 12,
    gradient: 'radial-gradient(circle at 35% 30%, #7dd3fc 0%, #0284c7 55%, #064e3b 100%)',
    glow: '0 0 8px rgba(56, 189, 248, 0.45)'
  },
  {
    id: 'mars',
    name: 'Mars',
    sizePx: 10,
    gradient: 'radial-gradient(circle at 35% 30%, #fca5a5 0%, #dc2626 65%, #7f1d1d 100%)'
  },
  {
    id: 'asteroid_belt',
    name: 'Belt',
    sizePx: 11,
    gradient: 'radial-gradient(circle at 40% 40%, #cbd5e1 0%, #64748b 65%, #334155 100%)'
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    sizePx: 15,
    gradient: 'linear-gradient(160deg, #fed7aa 0%, #d97706 32%, #fef3c7 52%, #b45309 76%, #78350f 100%)'
  },
  {
    id: 'saturn',
    name: 'Saturn',
    sizePx: 13,
    gradient: 'radial-gradient(circle at 35% 30%, #fef08a 0%, #ca8a04 75%, #713f12 100%)',
    hasRing: true
  },
  {
    id: 'uranus',
    name: 'Uranus',
    sizePx: 12,
    gradient: 'radial-gradient(circle at 35% 30%, #cffafe 0%, #22d3ee 65%, #0e7490 100%)'
  },
  {
    id: 'neptune',
    name: 'Neptune',
    sizePx: 12,
    gradient: 'radial-gradient(circle at 35% 30%, #93c5fd 0%, #2563eb 65%, #1e3a8a 100%)'
  },
  {
    id: 'pluto',
    name: 'Pluto',
    sizePx: 9,
    gradient: 'radial-gradient(circle at 35% 30%, #fecdd3 0%, #9f1239 75%, #4c0519 100%)'
  }
];

export const SolarSystemBar: React.FC = () => {
  const {
    selectedCelestialBody,
    focusOnCelestialBody,
    focusOnEarthSatellites,
    showOrbits,
    showMoonOrbits,
    showAsteroidBelt,
    showLabels,
    showGrid,
    setShowOrbits,
    setShowMoonOrbits,
    setShowAsteroidBelt,
    setShowLabels,
    setShowGrid
  } = useAsteroid();

  const {
    showSatellites,
    setShowSatellites,
    isPanelOpen: isSatPanelOpen,
    setIsPanelOpen: setSatPanelOpen
  } = useSatellites();

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [layersOpen, setLayersOpen] = useState(false);
  const layersRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!layersOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (layersRef.current && !layersRef.current.contains(e.target as Node)) {
        setLayersOpen(false);
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, [layersOpen]);

  const handleSelect = (id: string) => {
    soundFx.playLockOn();
    focusOnCelestialBody(id);
  };

  const activeLayersCount = [showOrbits, showMoonOrbits, showAsteroidBelt, showSatellites, showLabels, showGrid].filter(Boolean).length;

  const layerItems = [
    { label: 'Orbital Paths', active: showOrbits, toggle: () => setShowOrbits(!showOrbits), icon: <Orbit className="w-3.5 h-3.5" />, accent: 'bg-sky-400' },
    { label: 'Moon Orbits', active: showMoonOrbits, toggle: () => setShowMoonOrbits(!showMoonOrbits), icon: <Disc className="w-3.5 h-3.5" />, accent: 'bg-sky-400' },
    { label: 'Earth Satellites', active: showSatellites, toggle: () => setShowSatellites(!showSatellites), icon: <Satellite className="w-3.5 h-3.5" />, accent: 'bg-sky-400' },
    { label: 'Asteroid Belt', active: showAsteroidBelt, toggle: () => setShowAsteroidBelt(!showAsteroidBelt), icon: <Layers className="w-3.5 h-3.5" />, accent: 'bg-amber-400' },
    { label: '3D Labels', active: showLabels, toggle: () => setShowLabels(!showLabels), icon: <Tag className="w-3.5 h-3.5" />, accent: 'bg-sky-400' },
    { label: 'Distance Grid', active: showGrid, toggle: () => setShowGrid(!showGrid), icon: <Grid className="w-3.5 h-3.5" />, accent: 'bg-sky-400' }
  ];

  return (
    <div className="pointer-events-auto max-w-full relative" ref={layersRef}>
      {/* Layers Popover */}
      <AnimatePresence>
        {layersOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.14 }}
            className="absolute bottom-11 right-0 w-56 hud-panel p-2.5 rounded-2xl space-y-1 z-40"
          >
            <div className="px-2 py-1 text-[11px] font-medium text-slate-400 flex items-center justify-between">
              <span>Scene Layers</span>
              <span className="font-mono-hud text-[10px] text-slate-500">{activeLayersCount}/6</span>
            </div>
            {layerItems.map((item) => (
              <button
                key={item.label}
                onClick={() => {
                  soundFx.playBlip(700, 0.02);
                  item.toggle();
                }}
                className="w-full px-2.5 py-1.5 rounded-xl hover:bg-white/[0.06] flex items-center justify-between text-xs transition-colors"
              >
                <span className={`flex items-center gap-2 ${item.active ? 'text-white' : 'text-slate-400'}`}>
                  <span className={item.active ? 'text-sky-400' : 'text-slate-500'}>{item.icon}</span>
                  <span>{item.label}</span>
                </span>
                <span
                  className={`w-7 h-4 rounded-full p-0.5 transition-colors flex items-center ${
                    item.active ? 'bg-sky-500/35 justify-end' : 'bg-white/10 justify-start'
                  }`}
                >
                  <span
                    className={`w-3 h-3 rounded-full transition-colors ${
                      item.active ? item.accent : 'bg-slate-400'
                    }`}
                  />
                </span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Miniature Solar System Orrery Strip */}
      <SpotlightPanel className="px-2 py-0.5 rounded-full flex items-center gap-0.5 text-[11px] max-w-[94vw] overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-0.5">
          {TARGETS.map((t) => {
            const isSelected = selectedCelestialBody?.id === t.id;
            const isHovered = hoveredId === t.id;

            return (
              <motion.button
                key={t.id}
                layout
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => handleSelect(t.id)}
                onMouseEnter={() => setHoveredId(t.id)}
                onMouseLeave={() => setHoveredId(null)}
                title={`Focus on ${t.name}`}
                className={`relative px-2 py-1 rounded-full flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  isSelected
                    ? 'bg-white/15 text-white border border-white/20 shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.07] border border-transparent'
                }`}
              >
                <span className="relative flex items-center justify-center shrink-0" style={{ width: Math.max(t.sizePx, 14), height: 16 }}>
                  <span
                    className="rounded-full block transition-transform duration-200"
                    style={{
                      width: t.sizePx,
                      height: t.sizePx,
                      background: t.gradient,
                      boxShadow: t.glow,
                      transform: isHovered || isSelected ? 'scale(1.18)' : 'scale(1)'
                    }}
                  />
                  {t.hasRing && (
                    <span
                      className="absolute pointer-events-none rounded-full border border-amber-200/75"
                      style={{
                        width: t.sizePx + 9,
                        height: 5,
                        transform: 'rotate(-20deg)'
                      }}
                    />
                  )}
                </span>

                {(isSelected || isHovered) ? (
                  <motion.span
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: 'auto' }}
                    className="font-medium text-white text-[11px] pr-0.5 overflow-hidden"
                  >
                    {t.name}
                  </motion.span>
                ) : (
                  <span className="hidden xl:inline text-[11px]">{t.name}</span>
                )}
              </motion.button>
            );
          })}
        </div>

        <div className="w-px h-4 bg-white/10 mx-1 shrink-0" />

        {/* Earth Satellites Quick Focus & Inspector Trigger */}
        <motion.button
          whileTap={{ scale: 0.94 }}
          onClick={() => {
            if (isSatPanelOpen) {
              soundFx.playBlip(520, 0.02);
              setSatPanelOpen(false);
            } else {
              setShowSatellites(true);
              setSatPanelOpen(true);
              focusOnEarthSatellites();
            }
          }}
          title="Track Live Earth Satellites (CelesTrak OMM + SGP4)"
          className={`px-2.5 py-1 rounded-full flex items-center gap-1.5 transition-all shrink-0 ${
            isSatPanelOpen
              ? 'bg-sky-500/20 text-sky-200 border border-sky-400/35'
              : 'text-slate-300 hover:text-white hover:bg-white/[0.08] border border-transparent'
          }`}
        >
          <Satellite className="w-3.5 h-3.5 text-sky-400" />
          <span className="font-medium">Satellites</span>
        </motion.button>

        {/* Layers Popover Trigger */}
        <motion.button
          whileTap={{ scale: 0.94 }}
          onClick={() => {
            soundFx.playBlip(700, 0.02);
            setLayersOpen((prev) => !prev);
          }}
          title="Toggle Scene Layers (Orbits, Moons, Belt, Labels, Grid)"
          className={`px-2.5 py-1 rounded-full flex items-center gap-1.5 transition-all shrink-0 ${
            layersOpen
              ? 'bg-sky-500/20 text-sky-200 border border-sky-400/35'
              : 'text-slate-300 hover:text-white hover:bg-white/[0.08] border border-transparent'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-sky-400" />
          <span className="hidden sm:inline font-medium">Layers</span>
          <span className="text-[10px] font-mono-hud px-1.5 py-0.2 rounded-full bg-white/10 text-slate-300">
            {activeLayersCount}
          </span>
        </motion.button>
      </SpotlightPanel>
    </div>
  );
};
