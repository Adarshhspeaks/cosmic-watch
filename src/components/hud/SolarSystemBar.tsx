import React from 'react';
import { useAsteroid } from '../../context/AsteroidContext';
import { soundFx } from '../../services/soundEffects';
import { Orbit, Disc, Layers, Tag, Grid } from 'lucide-react';

interface CelestialNavTarget {
  id: string;
  name: string;
  dotColor: string;
}

const TARGETS: CelestialNavTarget[] = [
  { id: 'sun', name: 'Sun', dotColor: '#fbbf24' },
  { id: 'mercury', name: 'Mercury', dotColor: '#a8a29e' },
  { id: 'venus', name: 'Venus', dotColor: '#f59e0b' },
  { id: 'earth', name: 'Earth', dotColor: '#38bdf8' },
  { id: 'mars', name: 'Mars', dotColor: '#ef4444' },
  { id: 'asteroid_belt', name: 'Belt', dotColor: '#d97706' },
  { id: 'jupiter', name: 'Jupiter', dotColor: '#fbbf24' },
  { id: 'saturn', name: 'Saturn', dotColor: '#fde047' },
  { id: 'uranus', name: 'Uranus', dotColor: '#67e8f9' },
  { id: 'neptune', name: 'Neptune', dotColor: '#60a5fa' },
  { id: 'pluto', name: 'Pluto', dotColor: '#fca5a5' }
];

export const SolarSystemBar: React.FC = () => {
  const {
    selectedCelestialBody,
    focusOnCelestialBody,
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

  const handleSelect = (id: string) => {
    soundFx.playLockOn();
    focusOnCelestialBody(id);
  };

  return (
    <div className="pointer-events-auto max-w-full">
      <div className="hud-panel px-2 py-1 rounded-full flex items-center gap-1.5 text-[11px] overflow-x-auto scrollbar-none max-w-[94vw]">
        {/* Planet Quick Jump */}
        <div className="flex items-center gap-0.5">
          {TARGETS.map((t) => {
            const isSelected = selectedCelestialBody?.id === t.id;

            return (
              <button
                key={t.id}
                onClick={() => handleSelect(t.id)}
                title={`Focus on ${t.name}`}
                className={`px-2.5 py-1 rounded-full flex items-center gap-1.5 font-medium transition-all whitespace-nowrap ${
                  isSelected
                    ? 'bg-white/15 text-white border border-white/20 shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.06] border border-transparent'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: t.dotColor }}
                />
                <span className="hidden md:inline">{t.name}</span>
                <span className="md:hidden text-[10px]">{t.name.slice(0, 3)}</span>
              </button>
            );
          })}
        </div>

        <div className="w-px h-4 bg-white/10 shrink-0" />

        {/* Visualization Layer Toggles */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => {
              soundFx.playBlip(700, 0.02);
              setShowOrbits(!showOrbits);
            }}
            title="Toggle Orbital Paths"
            className={`px-2 py-1 rounded-full flex items-center gap-1 transition-all ${
              showOrbits
                ? 'bg-sky-500/15 text-sky-300 border border-sky-400/25'
                : 'text-slate-500 hover:text-slate-300 border border-transparent'
            }`}
          >
            <Orbit className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Orbits</span>
          </button>

          <button
            onClick={() => {
              soundFx.playBlip(700, 0.02);
              setShowMoonOrbits(!showMoonOrbits);
            }}
            title="Toggle Moon Orbits"
            className={`px-2 py-1 rounded-full flex items-center gap-1 transition-all ${
              showMoonOrbits
                ? 'bg-sky-500/15 text-sky-300 border border-sky-400/25'
                : 'text-slate-500 hover:text-slate-300 border border-transparent'
            }`}
          >
            <Disc className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Moons</span>
          </button>

          <button
            onClick={() => {
              soundFx.playBlip(700, 0.02);
              setShowAsteroidBelt(!showAsteroidBelt);
            }}
            title="Toggle Asteroid Belt"
            className={`px-2 py-1 rounded-full flex items-center gap-1 transition-all ${
              showAsteroidBelt
                ? 'bg-amber-500/15 text-amber-300 border border-amber-400/25'
                : 'text-slate-500 hover:text-slate-300 border border-transparent'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Belt</span>
          </button>

          <button
            onClick={() => {
              soundFx.playBlip(700, 0.02);
              setShowLabels(!showLabels);
            }}
            title="Toggle 3D Labels"
            className={`px-2 py-1 rounded-full flex items-center gap-1 transition-all ${
              showLabels
                ? 'bg-sky-500/15 text-sky-300 border border-sky-400/25'
                : 'text-slate-500 hover:text-slate-300 border border-transparent'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Labels</span>
          </button>

          <button
            onClick={() => {
              soundFx.playBlip(700, 0.02);
              setShowGrid(!showGrid);
            }}
            title="Toggle Ecliptic Distance Grid (LD / AU)"
            className={`px-2 py-1 rounded-full flex items-center gap-1 transition-all ${
              showGrid
                ? 'bg-sky-500/15 text-sky-300 border border-sky-400/25'
                : 'text-slate-500 hover:text-slate-300 border border-transparent'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Grid</span>
          </button>
        </div>
      </div>
    </div>
  );
};
