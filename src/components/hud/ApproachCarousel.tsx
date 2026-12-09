import React, { useState } from 'react';
import {
  Crosshair,
  Sparkles,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useAsteroid } from '../../context/AsteroidContext';
import { soundFx } from '../../services/soundEffects';

export const ApproachCarousel: React.FC = () => {
  const { closeApproaches, focusOnAsteroid, selectedAsteroid } = useAsteroid();
  const [isCollapsed, setIsCollapsed] = useState(false);

  if (closeApproaches.length === 0) return null;

  return (
    <div className="pointer-events-auto w-full sm:w-[360px] hidden sm:block">
      <div className="hud-panel p-3 rounded-2xl">
        {/* Carousel Header */}
        <button
          onClick={() => {
            soundFx.playBlip(600, 0.02);
            setIsCollapsed(!isCollapsed);
          }}
          className="w-full flex items-center justify-between text-xs font-medium text-slate-200 hover:text-white transition-colors"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-sky-400" />
            <span>Upcoming Flybys</span>
            <span className="text-[11px] font-mono-hud text-slate-400">
              ({closeApproaches.length})
            </span>
          </div>
          {isCollapsed ? (
            <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          )}
        </button>

        {/* Compact Scrollable Flyby List */}
        {!isCollapsed && (
          <div className="mt-2.5 pt-2.5 border-t border-white/10 space-y-1.5 max-h-48 overflow-y-auto pr-0.5">
            {closeApproaches.map((neo) => {
              const isSelected = selectedAsteroid?.id === neo.id;
              const isHazardous = neo.is_potentially_hazardous_asteroid;
              const approach = neo.close_approach_data?.[0];
              const missLD = approach?.miss_distance?.lunar
                ? parseFloat(approach.miss_distance.lunar).toFixed(1)
                : '—';
              const maxDia = Math.round(neo.estimated_diameter?.meters?.estimated_diameter_max || 0);

              return (
                <button
                  key={neo.id}
                  onClick={() => {
                    soundFx.playLockOn();
                    focusOnAsteroid(neo.id);
                  }}
                  className={`w-full px-2.5 py-2 rounded-xl border text-left transition-all flex items-center justify-between gap-2 group ${
                    isSelected
                      ? 'bg-sky-500/15 border-sky-400/40'
                      : 'bg-white/[0.03] border-white/[0.07] hover:bg-white/[0.08] hover:border-white/15'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          isHazardous ? 'bg-rose-400' : 'bg-sky-400'
                        }`}
                      />
                      <span className="font-medium text-xs text-white truncate">
                        {neo.name.replace(/[()]/g, '')}
                      </span>
                      {isHazardous && (
                        <span className="px-1 py-0.5 rounded bg-rose-500/15 text-rose-300 text-[9px] font-mono-hud font-semibold leading-none">
                          PHA
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] font-mono-hud text-slate-400 mt-0.5 pl-3">
                      {approach?.close_approach_date || 'N/A'} · ~{maxDia}m
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono-hud text-xs font-semibold text-sky-300">
                      {missLD} LD
                    </span>
                    <Crosshair className="w-3.5 h-3.5 text-slate-500 group-hover:text-sky-400 transition-colors" />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
