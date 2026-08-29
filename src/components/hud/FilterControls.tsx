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
    <div className="fixed top-28 left-3 z-30 pointer-events-none max-w-xs w-full">
      <div className="hud-panel p-3 rounded-xl pointer-events-auto border border-cyan-500/25 shadow-2xl backdrop-blur-md">
        <div className="hud-corner-tl" />
        <div className="hud-corner-tr" />
        <div className="hud-corner-bl" />
        <div className="hud-corner-br" />

        {/* Panel Header Toggle */}
        <button
          onClick={() => {
            soundFx.playBlip(700, 0.02);
            setIsOpen(!isOpen);
          }}
          className="w-full flex items-center justify-between text-xs font-mono-hud text-cyan-300 font-semibold tracking-wider uppercase hover:text-white"
        >
          <div className="flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>RADAR SEARCH & FILTERS</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-400">
              <strong className="text-cyan-300">{filteredAsteroids.length}</strong>/{asteroids.length}
            </span>
            {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </div>
        </button>

        {/* Expandable Filter Details */}
        {isOpen && (
          <div className="mt-2.5 pt-2 border-t border-cyan-500/15 space-y-2.5">
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-2.5 top-2 w-3.5 h-3.5 text-cyan-400/60" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="SEARCH NAME / SPK-ID..."
                className="w-full pl-8 pr-7 py-1 rounded bg-black/60 border border-cyan-500/30 text-xs font-mono-hud text-cyan-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 uppercase"
              />
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    soundFx.playBlip(500);
                  }}
                  className="absolute right-2 top-1.5 text-slate-400 hover:text-white"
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
              className={`w-full px-2.5 py-1.5 rounded text-[11px] font-mono-hud flex items-center justify-center gap-1.5 transition-all border ${
                hazardousOnly
                  ? 'bg-red-950/80 text-red-300 border-red-500 shadow-[0_0_12px_rgba(255,51,102,0.3)]'
                  : 'bg-black/40 text-slate-400 border-cyan-500/20 hover:border-cyan-500/50 hover:text-slate-200'
              }`}
            >
              <AlertTriangle className={`w-3.5 h-3.5 ${hazardousOnly ? 'text-red-400 animate-pulse' : 'text-slate-500'}`} />
              <span>POTENTIALLY HAZARDOUS ONLY</span>
            </button>

            {/* Min Diameter Slider */}
            <div>
              <div className="flex justify-between text-[10px] font-mono-hud text-slate-400 mb-1">
                <span>MIN DIAMETER:</span>
                <span className="text-cyan-300 font-semibold">
                  {diameterMinMeters === 0 ? 'ALL SIZES' : `> ${diameterMinMeters} METERS`}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1000"
                step="50"
                value={diameterMinMeters}
                onChange={(e) => {
                  setDiameterMinMeters(Number(e.target.value));
                }}
                className="w-full h-1.5 bg-cyan-950/60 rounded-lg appearance-none cursor-pointer accent-cyan-400 border border-cyan-500/30"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
