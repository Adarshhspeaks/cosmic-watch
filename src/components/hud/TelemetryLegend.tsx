import React, { useState, useRef, useEffect } from 'react';
import { HelpCircle, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { soundFx } from '../../services/soundEffects';

export const TelemetryLegend: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, [isOpen]);

  return (
    <div className="relative pointer-events-auto" ref={containerRef}>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.16 }}
            className="absolute bottom-11 sm:bottom-12 right-0 w-72 max-w-[85vw] hud-panel p-4 rounded-2xl text-xs space-y-3 z-40"
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-white">Legend &amp; Shortcuts</span>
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
              <div className="pt-1.5 mt-1 border-t border-white/10 space-y-1.5">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">Earth Satellites (CelesTrak OMM)</div>
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-400 shrink-0" />
                  <span>LEO (&lt; 2,000 km)</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0" />
                  <span>MEO (GPS / Galileo)</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shrink-0" />
                  <span>GEO (~35,786 km)</span>
                </div>
              </div>
            </div>

            <div className="pt-2.5 border-t border-white/10 text-[11px] text-slate-400 space-y-1.5">
              <div className="flex justify-between">
                <span>Orbit / Pan / Zoom</span>
                <span className="text-slate-200 font-mono-hud">Drag / R-Drag / Scroll</span>
              </div>
              <div className="flex justify-between">
                <span>Quick Search</span>
                <span className="text-slate-200 font-mono-hud">Ctrl + K</span>
              </div>
              <div className="flex justify-between">
                <span>Play / Pause Time</span>
                <span className="text-slate-200 font-mono-hud">Space</span>
              </div>
              <div className="flex justify-between">
                <span>Reset Overview</span>
                <span className="text-slate-200 font-mono-hud">R</span>
              </div>
              <div className="flex justify-between">
                <span>Close Dossier</span>
                <span className="text-slate-200 font-mono-hud">Esc</span>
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
        title="Legend & Shortcuts"
        className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full hud-panel flex items-center justify-center transition-all ${
          isOpen ? 'border-sky-400/50 text-sky-300' : 'text-slate-400 hover:text-white'
        }`}
      >
        <HelpCircle className="w-4 h-4" />
      </button>
    </div>
  );
};
