import React, { useState } from 'react';
import { Search, AlertTriangle, SlidersHorizontal, X, ChevronDown, ChevronUp } from 'lucide-react';
import { useAsteroid } from '../../context/AsteroidContext';
import { soundFx } from '../../services/soundEffects';

export const FilterControls: React.FC = () => {
  const {
    searchQuery,
    setSearchQuery,
    hazardousOnly,
    setHazardousOnly,
    diameterMinMeters,
    setDiameterMinMeters,
    filteredAsteroids,
    asteroids
  } = useAsteroid();

  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="pointer-events-auto w-full sm:w-80">
      <div className="hud-panel px-3.5 py-2.5 rounded-2xl">
        {/* Header Toggle */}
        <button
          onClick={() => {
            soundFx.playBlip(700, 0.02);
            setIsOpen(!isOpen);
          }}
          className="w-full flex items-center justify-between text-xs font-medium text-slate-200 hover:text-white transition-colors"
        >
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-sky-400" />
            <span>Search &amp; Filters</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono-hud text-slate-400">
              <strong className="text-slate-100 font-semibold">{filteredAsteroids.length}</strong>/{asteroids.length}
            </span>
            {isOpen ? (
              <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            )}
          </div>
        </button>

        {/* Expandable Filter Details */}
        {isOpen && (
          <div className="mt-3 pt-3 border-t border-white/10 space-y-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name or SPK-ID…"
                className="w-full pl-8 pr-8 py-1.5 rounded-xl bg-white/[0.05] border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400/60 focus:bg-white/[0.08] transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    soundFx.playBlip(500);
                  }}
                  className="absolute right-2.5 top-2 text-slate-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Hazardous Only Toggle */}
            <button
              onClick={() => {
                const next = !hazardousOnly;
                setHazardousOnly(next);
                if (next) soundFx.playHazardAlert();
                else soundFx.playBlip(600);
              }}
              className={`w-full px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-center gap-2 transition-all border ${
                hazardousOnly
                  ? 'bg-rose-500/15 text-rose-200 border-rose-500/40'
                  : 'bg-white/[0.04] text-slate-300 border-white/10 hover:bg-white/[0.08] hover:text-white'
              }`}
            >
              <AlertTriangle className={`w-3.5 h-3.5 ${hazardousOnly ? 'text-rose-400' : 'text-slate-400'}`} />
              <span>Potentially hazardous only</span>
            </button>

            {/* Min Diameter Slider */}
            <div>
              <div className="flex justify-between text-[11px] text-slate-400 mb-1.5">
                <span>Minimum diameter</span>
                <span className="font-mono-hud text-sky-300 font-medium">
                  {diameterMinMeters === 0 ? 'Any size' : `≥ ${diameterMinMeters} m`}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1000"
                step="50"
                value={diameterMinMeters}
                onChange={(e) => setDiameterMinMeters(Number(e.target.value))}
                className="w-full hud-slider cursor-pointer"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
