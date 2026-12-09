import React, { useState } from 'react';
import { HelpCircle, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { soundFx } from '../../services/soundEffects';

export const TelemetryLegend: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative pointer-events-auto">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.16 }}
            className="absolute bottom-12 right-0 w-72 hud-panel p-4 rounded-2xl text-xs space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-white">Legend &amp; Controls</span>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2 text-slate-300">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-400 shrink-0" />
                <span>Nominal Near-Earth Object</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
                <span>Potentially Hazardous (PHA)</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shrink-0" />
                <span>Main Asteroid Belt &amp; Trojans</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-violet-400 shrink-0" />
                <span>Spacecraft Mission Target</span>
              </div>
            </div>

            <div className="pt-2.5 border-t border-white/10 text-[11px] text-slate-400 space-y-1">
              <div className="flex justify-between">
                <span>Orbit camera</span>
                <span className="text-slate-200 font-mono-hud">Left drag</span>
              </div>
              <div className="flex justify-between">
                <span>Pan scene</span>
                <span className="text-slate-200 font-mono-hud">Right drag</span>
              </div>
              <div className="flex justify-between">
                <span>Zoom</span>
                <span className="text-slate-200 font-mono-hud">Scroll</span>
              </div>
              <div className="flex justify-between">
                <span>Inspect object</span>
                <span className="text-slate-200 font-mono-hud">Click body</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => {
          soundFx.playBlip(700, 0.02);
          setIsOpen(!isOpen);
        }}
        title="Legend & Navigation Help"
        className={`w-10 h-10 rounded-full hud-panel flex items-center justify-center transition-all ${
          isOpen ? 'border-sky-400/50 text-sky-300' : 'text-slate-300 hover:text-white'
        }`}
      >
        <HelpCircle className="w-4 h-4" />
      </button>
    </div>
  );
};
