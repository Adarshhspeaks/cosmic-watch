import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Bookmark,
  Trash2,
  Crosshair,
  AlertTriangle,
  ExternalLink,
  Calendar,
  Activity,
  ShieldAlert,
  HardDrive
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAsteroid } from '../../context/AsteroidContext';
import { soundFx } from '../../services/soundEffects';

export const WatchlistModal: React.FC = () => {
  const {
    watchlist,
    isWatchlistModalOpen,
    closeWatchlistModal,
    toggleWatchlist
  } = useAuth();

  const { focusOnAsteroid } = useAsteroid();
  const [renderedAtMs] = useState(() => Date.now());

  const handleTrackAsteroid = (asteroidId: string) => {
    soundFx.playLockOn();
    closeWatchlistModal();
    focusOnAsteroid(asteroidId);
  };

  const handleRemove = async (item: (typeof watchlist)[0]) => {
    soundFx.playBlip(500);
    await toggleWatchlist({
      asteroidId: item.asteroid_id,
      asteroidName: item.asteroid_name,
      closeApproachDate: item.close_approach_date
    });
  };

  return (
    <AnimatePresence>
      {isWatchlistModalOpen && (
        <motion.div
          key="watchlist-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={closeWatchlistModal}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
        >
          <motion.div
            key="watchlist-panel"
            initial={{ scale: 0.95, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl hud-panel overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08]">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-sky-500/10 border border-sky-400/25">
                  <Bookmark className="w-4 h-4 text-sky-400" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">
                    Radar Watchlist
                  </h2>
                  <p className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                    <span className="font-mono-hud">{watchlist.length} saved</span>
                    <span>·</span>
                    <span className="flex items-center gap-1 text-sky-300">
                      <HardDrive className="w-3 h-3" />
                      Stored locally
                    </span>
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  soundFx.playBlip(440);
                  closeWatchlistModal();
                }}
                className="p-2 rounded-xl hud-btn"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Watchlist Items */}
            <div className="flex-1 overflow-y-auto p-5">
              {watchlist.length === 0 ? (
                <div className="py-12 text-center text-slate-400 space-y-2.5">
                  <Bookmark className="w-9 h-9 mx-auto opacity-30 text-sky-400" />
                  <p className="text-sm font-semibold text-slate-200">No asteroids saved yet</p>
                  <p className="text-xs max-w-sm mx-auto text-slate-400 leading-relaxed">
                    Select any asteroid in the 3D scene and click &ldquo;Add to Watchlist&rdquo; to monitor close approaches.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-white/[0.06] rounded-xl border border-white/[0.07] bg-white/[0.02] overflow-hidden">
                  {watchlist.map((item) => {
                    const isHazardous = item.is_hazardous;
                    const approachDate = new Date(item.close_approach_date);
                    const diffDays = Math.ceil((approachDate.getTime() - renderedAtMs) / (1000 * 60 * 60 * 24));
                    const isApproachingSoon = diffDays >= 0 && diffDays <= 7;

                    return (
                      <div
                        key={item.id}
                        className={`p-4 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                          isHazardous
                            ? 'bg-rose-500/[0.04] hover:bg-rose-500/[0.08]'
                            : 'hover:bg-white/[0.04]'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                isHazardous ? 'bg-rose-400' : 'bg-sky-400'
                              }`}
                            />
                            <span className="font-semibold text-white text-sm">
                              {item.asteroid_name.replace(/[()]/g, '')}
                            </span>
                            {isHazardous && (
                              <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/25 text-[10px] font-medium flex items-center gap-1">
                                <ShieldAlert className="w-3 h-3" />
                                Hazardous
                              </span>
                            )}
                            {isApproachingSoon && (
                              <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/25 text-[10px] font-medium flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3" />
                                {diffDays === 0 ? 'Today' : `In ${diffDays}d`}
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-4 text-xs font-mono-hud text-slate-400 pl-3.5">
                            <span className="flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-sky-400" />
                              {item.close_approach_date}
                            </span>
                            {item.miss_distance_km && (
                              <span className="flex items-center gap-1.5">
                                <Activity className="w-3.5 h-3.5 text-sky-400" />
                                {item.miss_distance_lunar
                                  ? `${item.miss_distance_lunar.toFixed(1)} LD`
                                  : `${Math.round(item.miss_distance_km).toLocaleString()} km`}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-auto">
                          <button
                            onClick={() => handleTrackAsteroid(item.asteroid_id)}
                            className="px-3 py-1.5 rounded-xl hud-btn hud-btn-primary flex items-center gap-1.5 text-xs font-medium"
                          >
                            <Crosshair className="w-3.5 h-3.5" />
                            <span>Track</span>
                          </button>

                          <a
                            href={`https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${item.asteroid_id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-xl hud-btn"
                            title="View JPL SBDB"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>

                          <button
                            onClick={() => handleRemove(item)}
                            className="p-2 rounded-xl hud-btn hud-btn-hazard"
                            title="Remove from watchlist"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
