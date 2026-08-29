import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Crosshair, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAsteroid } from '../../context/AsteroidContext';
import { soundFx } from '../../services/soundEffects';

export const AlertBanner: React.FC = () => {
  const { upcomingAlerts, dismissAlert } = useAuth();
  const { focusOnAsteroid } = useAsteroid();

  if (upcomingAlerts.length === 0) return null;

  return (
    <div className="fixed top-16 left-1/2 -translate-x-1/2 z-40 w-full max-w-xl px-4 pointer-events-none space-y-2">
      <AnimatePresence>
        {upcomingAlerts.map((alert) => (
          <motion.div
            key={alert.asteroid_id}
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -15, scale: 0.95 }}
            className="pointer-events-auto rounded-lg bg-red-950/90 border border-red-500/80 shadow-[0_0_25px_rgba(255,51,102,0.4)] backdrop-blur-xl p-3 flex items-center justify-between gap-3 text-xs font-mono-hud text-red-100"
          >
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 rounded bg-red-500/20 text-red-400 border border-red-500/40 animate-pulse shrink-0">
                <AlertTriangle className="w-4 h-4 text-red-400" />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white tracking-wide">
                    PROXIMITY ALERT: {alert.asteroid_name.replace(/[()]/g, '')}
                  </span>
                  {alert.is_hazardous && (
                    <span className="px-1 py-0.2 rounded bg-red-500 text-black text-[9px] font-bold">
                      PHA
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-red-200/80">
                  Close approach in{' '}
                  <strong className="text-white font-bold">
                    {alert.daysRemaining === 0 ? 'TODAY' : `${alert.daysRemaining} days`}
                  </strong>{' '}
                  ({alert.close_approach_date})
                  {alert.miss_distance_km && (
                    <span> • Miss: {Math.round(alert.miss_distance_km).toLocaleString()} km</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => {
                  soundFx.playLockOn();
                  focusOnAsteroid(alert.asteroid_id);
                }}
                className="px-2.5 py-1 rounded bg-red-500/30 hover:bg-red-500/50 border border-red-400 text-white font-semibold flex items-center gap-1 text-[11px] transition-all"
              >
                <Crosshair className="w-3 h-3" />
                <span>TRACK</span>
              </button>

              <button
                onClick={() => {
                  soundFx.playBlip(440);
                  dismissAlert(alert.asteroid_id);
                }}
                className="p-1 text-red-300/70 hover:text-white rounded"
                title="Dismiss alert"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
