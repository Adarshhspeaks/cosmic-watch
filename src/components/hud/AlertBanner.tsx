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
    <div className="w-full max-w-xl px-2 pointer-events-none space-y-1.5">
      <AnimatePresence>
        {upcomingAlerts.map((alert) => (
          <motion.div
            key={alert.asteroid_id}
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            className="pointer-events-auto rounded-2xl hud-panel-hazard px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs text-rose-100"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="p-1.5 rounded-lg bg-rose-500/15 text-rose-400 border border-rose-500/30 shrink-0">
                <AlertTriangle className="w-3.5 h-3.5" />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white truncate">
                    Proximity Alert: {alert.asteroid_name.replace(/[()]/g, '')}
                  </span>
                  {alert.is_hazardous && (
                    <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px] font-mono-hud font-semibold">
                      PHA
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-rose-200/75 truncate">
                  Flyby{' '}
                  <strong className="text-white font-medium">
                    {alert.daysRemaining === 0 ? 'today' : `in ${alert.daysRemaining}d`}
                  </strong>{' '}
                  ({alert.close_approach_date})
                  {alert.miss_distance_km && (
                    <span className="font-mono-hud">
                      {' '}· {Math.round(alert.miss_distance_km).toLocaleString()} km
                    </span>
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
                className="px-2.5 py-1 rounded-lg hud-btn hud-btn-hazard flex items-center gap-1 text-[11px] font-medium"
              >
                <Crosshair className="w-3 h-3" />
                <span>Track</span>
              </button>

              <button
                onClick={() => {
                  soundFx.playBlip(440);
                  dismissAlert(alert.asteroid_id);
                }}
                className="p-1 text-rose-300/70 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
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
