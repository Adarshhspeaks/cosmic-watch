import React, { useState } from 'react';
import {
  Crosshair,
  Sparkles
} from 'lucide-react';
import { useAsteroid } from '../../context/AsteroidContext';
import { soundFx } from '../../services/soundEffects';

export const ApproachCarousel: React.FC = () => {
  const { closeApproaches, focusOnAsteroid, selectedAsteroid } = useAsteroid();
  const [isCollapsed, setIsCollapsed] = useState(false);

  if (closeApproaches.length === 0) return null;

  return (
    <div className="fixed bottom-24 left-3 z-30 pointer-events-none max-w-xl w-full">
      <div className="hud-panel p-3 rounded-xl pointer-events-auto border border-cyan-500/25 shadow-2xl backdrop-blur-md">
        <div className="hud-corner-tl" />
        <div className="hud-corner-tr" />
        <div className="hud-corner-bl" />
        <div className="hud-corner-br" />

        {/* Carousel Header */}
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-cyan-500/15">
          <div className="flex items-center gap-2 text-xs font-mono-hud text-cyan-300 font-bold tracking-wider uppercase">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>NEXT 5 CLOSE APPROACHES</span>
          </div>

          <button
            onClick={() => {
              soundFx.playBlip(600, 0.02);
              setIsCollapsed(!isCollapsed);
            }}
            className="text-[10px] font-mono-hud text-slate-400 hover:text-cyan-300 uppercase flex items-center gap-0.5"
          >
            <span>{isCollapsed ? 'EXPAND' : 'COLLAPSE'}</span>
          </button>
        </div>

        {/* Horizontal Cards */}
        {!isCollapsed && (
          <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-none font-mono-hud">
            {closeApproaches.map((neo) => {
              const isSelected = selectedAsteroid?.id === neo.id;
              const isHazardous = neo.is_potentially_hazardous_asteroid;
              const approach = neo.close_approach_data?.[0];
              const missLD = approach?.miss_distance?.lunar
                ? parseFloat(approach.miss_distance.lunar).toFixed(1)
                : '—';

              const maxDia = Math.round(neo.estimated_diameter?.meters?.estimated_diameter_max || 0);

              return (
                <div
                  key={neo.id}
                  onClick={() => {
                    soundFx.playLockOn();
                    focusOnAsteroid(neo.id);
                  }}
                  className={`shrink-0 w-44 p-2.5 rounded-lg border transition-all cursor-pointer select-none ${
                    isSelected
                      ? 'bg-cyan-950/80 border-cyan-400 shadow-[0_0_12px_rgba(0,240,255,0.4)] scale-102'
                      : isHazardous
                      ? 'bg-red-950/20 border-red-500/30 hover:border-red-500/70'
                      : 'bg-black/50 border-cyan-500/20 hover:border-cyan-500/60 hover:bg-black/80'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`text-[9px] px-1.5 py-0.2 rounded font-bold uppercase ${
                        isHazardous ? 'bg-red-500/30 text-red-300' : 'bg-cyan-500/20 text-cyan-300'
                      }`}
                    >
                      {isHazardous ? 'PHA' : 'SAFE'}
                    </span>
                    <span className="text-[9px] text-slate-400">{maxDia}m</span>
                  </div>

                  <div className="font-bold text-xs text-white truncate mb-1" title={neo.name}>
                    {neo.name.replace(/[()]/g, '')}
                  </div>

                  <div className="space-y-0.5 text-[10px] text-slate-400">
                    <div className="flex items-center justify-between">
                      <span>MISS:</span>
                      <strong className="text-cyan-300 font-bold">{missLD} LD</strong>
                    </div>
                    <div className="flex items-center justify-between text-[9px] text-slate-500 truncate">
                      <span>{approach?.close_approach_date || 'N/A'}</span>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      soundFx.playLockOn();
                      focusOnAsteroid(neo.id);
                    }}
                    className="w-full mt-2 py-1 rounded bg-cyan-500/15 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/30 text-[10px] font-semibold flex items-center justify-center gap-1 transition-all"
                  >
                    <Crosshair className="w-2.5 h-2.5" />
                    <span>FLY TO</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
