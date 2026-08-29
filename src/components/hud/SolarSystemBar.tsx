import React from 'react';
import { useAsteroid } from '../../context/AsteroidContext';
import { soundFx } from '../../services/soundEffects';
import { Orbit, Eye, Layers, Disc } from 'lucide-react';

interface CelestialNavTarget {
  id: string;
  name: string;
  symbol: string;
  color: string;
}

const TARGETS: CelestialNavTarget[] = [
  { id: 'sun', name: 'Sun', symbol: '☉', color: '#ffaa00' },
  { id: 'mercury', name: 'Mercury', symbol: '☿', color: '#a8a29e' },
  { id: 'venus', name: 'Venus', symbol: '♀', color: '#f59e0b' },
  { id: 'earth', name: 'Earth', symbol: '♁', color: '#00d2ff' },
  { id: 'mars', name: 'Mars', symbol: '♂', color: '#ef4444' },
  { id: 'asteroid_belt', name: 'Belt', symbol: '⚳', color: '#d97706' },
  { id: 'jupiter', name: 'Jupiter', symbol: '♃', color: '#fbbf24' },
  { id: 'saturn', name: 'Saturn', symbol: '♄', color: '#fde047' },
  { id: 'uranus', name: 'Uranus', symbol: '♅', color: '#38bdf8' },
  { id: 'neptune', name: 'Neptune', symbol: '♆', color: '#3b82f6' },
  { id: 'pluto', name: 'Pluto', symbol: '♇', color: '#f87171' }
];

export const SolarSystemBar: React.FC = () => {
  const {
    selectedCelestialBody,
    focusOnCelestialBody,
    showOrbits,
    showMoonOrbits,
    showAsteroidBelt,
    showLabels,
    setShowOrbits,
    setShowMoonOrbits,
    setShowAsteroidBelt,
    setShowLabels
  } = useAsteroid();

  const handleSelect = (id: string) => {
    soundFx.playLockOn();
    focusOnCelestialBody(id);
  };

  return (
    <div className="fixed bottom-16 left-1/2 -translate-x-1/2 z-30 pointer-events-none w-full max-w-5xl px-3">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2 p-1.5 rounded-xl hud-panel pointer-events-auto border border-cyan-500/25 shadow-2xl backdrop-blur-md font-space-hud text-xs">
        {/* Left: Planetary Fast Navigation Pill Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1 sm:pb-0 scrollbar-none">
          {TARGETS.map((t) => {
            const isSelected = selectedCelestialBody?.id === t.id;

            return (
              <button
                key={t.id}
                onClick={() => handleSelect(t.id)}
                title={`Focus on ${t.name}`}
                className={`px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 text-xs font-bold transition-all whitespace-nowrap border ${
                  isSelected
                    ? 'bg-cyan-400 text-black border-cyan-300 shadow-[0_0_12px_rgba(0,240,255,0.6)] scale-105'
                    : 'bg-black/60 text-slate-200 border-white/10 hover:border-cyan-400/50 hover:text-white'
                }`}
              >
                <span style={{ color: isSelected ? '#000000' : t.color }} className="font-bold text-sm">
                  {t.symbol}
                </span>
                <span className="hidden md:inline font-space-hud">{t.name}</span>
              </button>
            );
          })}
        </div>

        {/* Right: 3D Visualization Toggles */}
        <div className="flex items-center gap-1.5 text-[11px] font-bold border-t sm:border-t-0 sm:border-l border-cyan-500/20 pt-1 sm:pt-0 sm:pl-2.5">
          {/* Orbits Toggle */}
          <button
            onClick={() => {
              soundFx.playBlip(700, 0.02);
              setShowOrbits(!showOrbits);
            }}
            title="Toggle Planetary Orbit Paths"
            className={`px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 border transition-all ${
              showOrbits
                ? 'bg-cyan-950/80 text-cyan-300 border-cyan-500/40'
                : 'bg-black/40 text-slate-500 border-white/5 opacity-60'
            }`}
          >
            <Orbit className="w-3.5 h-3.5" />
            <span className="hidden lg:inline font-space-hud">ORBITS</span>
          </button>

          {/* Moons Toggle */}
          <button
            onClick={() => {
              soundFx.playBlip(700, 0.02);
              setShowMoonOrbits(!showMoonOrbits);
            }}
            title="Toggle Moon Orbit Paths"
            className={`px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 border transition-all ${
              showMoonOrbits
                ? 'bg-cyan-950/80 text-cyan-300 border-cyan-500/40'
                : 'bg-black/40 text-slate-500 border-white/5 opacity-60'
            }`}
          >
            <Disc className="w-3.5 h-3.5" />
            <span className="hidden lg:inline font-space-hud">MOONS</span>
          </button>

          {/* Asteroid Belt Toggle */}
          <button
            onClick={() => {
              soundFx.playBlip(700, 0.02);
              setShowAsteroidBelt(!showAsteroidBelt);
            }}
            title="Toggle Main Asteroid Belt & Trojans"
            className={`px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 border transition-all ${
              showAsteroidBelt
                ? 'bg-amber-950/80 text-amber-300 border-amber-500/40'
                : 'bg-black/40 text-slate-500 border-white/5 opacity-60'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span className="hidden lg:inline font-space-hud">BELT</span>
          </button>

          {/* Labels Toggle */}
          <button
            onClick={() => {
              soundFx.playBlip(700, 0.02);
              setShowLabels(!showLabels);
            }}
            title="Toggle Celestial HUD Labels"
            className={`px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 border transition-all ${
              showLabels
                ? 'bg-cyan-950/80 text-cyan-300 border-cyan-500/40'
                : 'bg-black/40 text-slate-500 border-white/5 opacity-60'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="hidden lg:inline font-space-hud">TAGS</span>
          </button>
        </div>
      </div>
    </div>
  );
};
