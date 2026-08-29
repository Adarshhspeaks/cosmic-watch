import React from 'react';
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

  if (!isWatchlistModalOpen) return null;

  const handleTrackAsteroid = (asteroidId: string) => {
    soundFx.playLockOn();
    closeWatchlistModal();
    focusOnAsteroid(asteroidId);
  };

  const handleRemove = async (item: typeof watchlist[0]) => {
    soundFx.playBlip(500);
    await toggleWatchlist({
      asteroidId: item.asteroid_id,
      asteroidName: item.asteroid_name,
      closeApproachDate: item.close_approach_date
    });
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0, y: 15 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-2xl max-h-[85vh] flex flex-col rounded-xl hud-panel border border-cyan-500/35 shadow-2xl overflow-hidden"
        >
          <div className="hud-corner-tl" />
          <div className="hud-corner-tr" />
          <div className="hud-corner-bl" />
          <div className="hud-corner-br" />

          {/* Modal Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-cyan-500/20 bg-black/40">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-400/40">
                <Bookmark className="w-4 h-4 text-cyan-400" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white tracking-wider uppercase font-display-hud glow-cyan">
                  RADAR WATCHLIST
                </h2>
                <p className="text-xs font-mono-hud text-slate-400 flex items-center gap-2 mt-0.5">
                  <span>{watchlist.length} SAVED TARGETS</span>
                  <span>•</span>
                  <span className="flex items-center gap-1 text-cyan-400 font-semibold">
                    <HardDrive className="w-3.5 h-3.5" />
                    SAVED LOCALLY IN BROWSER
                  </span>
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                soundFx.playBlip(440);
                closeWatchlistModal();
              }}
              className="p-2 rounded-lg hud-btn text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Watchlist Items List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-3 font-space-hud">
            {watchlist.length === 0 ? (
              <div className="py-12 text-center text-slate-500 space-y-3">
                <Bookmark className="w-10 h-10 mx-auto opacity-30 text-cyan-400" />
                <p className="text-sm font-bold text-slate-300">NO ASTEROIDS ON YOUR RADAR WATCHLIST</p>
                <p className="text-xs max-w-sm mx-auto text-slate-400 font-sans-hud leading-relaxed">
                  Click on any asteroid in the 3D space scene and press "ADD TO RADAR" to track close approaches and receive alert notifications.
                </p>
              </div>
            ) : (
              watchlist.map((item) => {
                const isHazardous = item.is_hazardous;
                const approachDate = new Date(item.close_approach_date);
                const diffDays = Math.ceil((approachDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                const isApproachingSoon = diffDays >= 0 && diffDays <= 7;

                return (
                  <div
                    key={item.id}
                    className={`p-4 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      isHazardous
                        ? 'bg-red-950/20 border-red-500/30 hover:border-red-500/60'
                        : 'bg-black/50 border-cyan-500/20 hover:border-cyan-500/50'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-base tracking-wide font-display-hud">
                          {item.asteroid_name.replace(/[()]/g, '')}
                        </span>
                        {isHazardous && (
                          <span className="px-2 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/40 text-[10px] font-bold flex items-center gap-1 font-mono-hud">
                            <ShieldAlert className="w-3 h-3 text-red-400" />
                            HAZARDOUS
                          </span>
                        )}
                        {isApproachingSoon && (
                          <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-bold animate-pulse flex items-center gap-1 font-mono-hud">
                            <AlertTriangle className="w-3 h-3" />
                            {diffDays === 0 ? 'APPROACH TODAY' : `${diffDays}D TO FLYBY`}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-xs font-mono-hud text-slate-300">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                          {item.close_approach_date}
                        </span>
                        {item.miss_distance_km && (
                          <span className="flex items-center gap-1.5">
                            <Activity className="w-3.5 h-3.5 text-cyan-400" />
                            {item.miss_distance_lunar ? `${item.miss_distance_lunar.toFixed(1)} LD` : `${Math.round(item.miss_distance_km).toLocaleString()} km`}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      <button
                        onClick={() => handleTrackAsteroid(item.asteroid_id)}
                        className="px-3.5 py-2 rounded-lg hud-btn hud-btn-primary flex items-center gap-2 text-xs font-bold font-space-hud tracking-wide"
                        title="Fly camera to this asteroid in 3D"
                      >
                        <Crosshair className="w-4 h-4" />
                        <span>TRACK IN 3D</span>
                      </button>

                      <a
                        href={`https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${item.asteroid_id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded hud-btn text-slate-400 hover:text-white"
                        title="View JPL SBDB"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>

                      <button
                        onClick={() => handleRemove(item)}
                        className="p-2 rounded hud-btn hud-btn-hazard text-red-400 hover:text-white"
                        title="Remove from watchlist"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
