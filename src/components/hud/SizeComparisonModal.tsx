import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Maximize2 } from 'lucide-react';
import { useAsteroid } from '../../context/AsteroidContext';
import { soundFx } from '../../services/soundEffects';

interface Landmark {
  name: string;
  heightMeters: number;
  icon: string;
  category: string;
}

const LANDMARKS: Landmark[] = [
  { name: 'Human', heightMeters: 1.8, icon: '🚶', category: 'Scale' },
  { name: 'School Bus', heightMeters: 12, icon: '🚌', category: 'Vehicle' },
  { name: 'Boeing 747', heightMeters: 70, icon: '✈️', category: 'Aircraft' },
  { name: 'Statue of Liberty', heightMeters: 93, icon: '🗽', category: 'Monument' },
  { name: 'Eiffel Tower', heightMeters: 300, icon: '🗼', category: 'Tower' },
  { name: 'Empire State', heightMeters: 443, icon: '🏙️', category: 'Skyscraper' },
  { name: 'Burj Khalifa', heightMeters: 828, icon: '🏢', category: 'Megatall' },
  { name: 'Mount Everest', heightMeters: 8848, icon: '⛰️', category: 'Mountain' }
];

export const SizeComparisonModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
}> = ({ isOpen, onClose }) => {
  const { selectedAsteroid } = useAsteroid();

  if (!isOpen || !selectedAsteroid) return null;

  const minDiaMeters = selectedAsteroid.estimated_diameter?.meters?.estimated_diameter_min || 0;
  const maxDiaMeters = selectedAsteroid.estimated_diameter?.meters?.estimated_diameter_max || 0;
  const avgDiaMeters = Math.round((minDiaMeters + maxDiaMeters) / 2);

  // Maximum scale reference for the bar chart
  const referenceScaleMax = Math.max(avgDiaMeters * 1.3, 1000);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md font-mono-hud text-xs">
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0, y: 15 }}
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
                <Maximize2 className="w-4 h-4 text-cyan-400" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white tracking-wider uppercase font-display-hud glow-cyan">
                  SIZE COMPARISON TOOL
                </h2>
                <p className="text-xs font-mono-hud text-slate-300">
                  {selectedAsteroid.name.replace(/[()]/g, '')} VS. EARTH LANDMARKS
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                soundFx.playBlip(440);
                onClose();
              }}
              className="p-2 rounded-lg hud-btn text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Asteroid Headline Scale */}
          <div className="px-6 py-4 bg-cyan-950/30 border-b border-cyan-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-[10px] uppercase font-space-hud font-bold tracking-wider text-slate-400">ASTEROID ESTIMATED SIZE:</span>
              <div className="text-2xl font-bold text-cyan-300 font-mono-hud mt-0.5">
                {Math.round(minDiaMeters)} - {Math.round(maxDiaMeters)} <span className="text-sm font-normal text-slate-300 font-sans-hud">meters</span>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[10px] uppercase font-space-hud font-bold tracking-wider text-slate-400">IMPERIAL EQUIVALENT:</span>
              <div className="text-lg font-bold text-white font-mono-hud mt-0.5">
                ~{Math.round((minDiaMeters + maxDiaMeters) * 1.64)} <span className="text-xs font-normal text-slate-400 font-sans-hud">feet</span>
              </div>
            </div>
          </div>

          {/* Landmarks Comparison Visual Bars */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {/* Primary Asteroid Bar */}
            <div className="space-y-2 p-3.5 rounded-xl bg-cyan-950/60 border border-cyan-400/50 shadow-[0_0_15px_rgba(0,240,255,0.2)]">
              <div className="flex justify-between items-center text-sm font-bold text-cyan-300 font-space-hud">
                <span className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#00f0ff]" />
                  <span>{selectedAsteroid.name.replace(/[()]/g, '')} (Target)</span>
                </span>
                <span className="font-mono-hud text-base">{avgDiaMeters} m</span>
              </div>
              <div className="w-full bg-black/60 h-3.5 rounded-full overflow-hidden border border-cyan-400/40 p-0.5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-500"
                  style={{ width: `${Math.min(Math.max((avgDiaMeters / referenceScaleMax) * 100, 4), 100)}%` }}
                />
              </div>
            </div>

            {/* Landmark Bars */}
            <div className="space-y-3 pt-2">
              {LANDMARKS.map((landmark) => {
                const pct = Math.min(Math.max((landmark.heightMeters / referenceScaleMax) * 100, 2), 100);
                const isBigger = avgDiaMeters > landmark.heightMeters;

                return (
                  <div key={landmark.name} className="space-y-1.5 font-space-hud">
                    <div className="flex justify-between items-center text-xs text-slate-200">
                      <span className="flex items-center gap-2">
                        <span className="text-sm">{landmark.icon}</span>
                        <span className="font-bold">{landmark.name}</span>
                        <span className="text-[10px] text-slate-400">[{landmark.category}]</span>
                      </span>
                      <span className="text-slate-300 font-mono-hud text-xs">
                        {landmark.heightMeters} m{' '}
                        <span className={`text-[11px] font-bold ${isBigger ? 'text-amber-400' : 'text-slate-400'}`}>
                          ({isBigger ? `${(avgDiaMeters / landmark.heightMeters).toFixed(1)}x` : `${(landmark.heightMeters / avgDiaMeters).toFixed(1)}x larger`})
                        </span>
                      </span>
                    </div>

                    <div className="w-full bg-black/40 h-2.5 rounded-full overflow-hidden border border-white/10">
                      <div
                        className="h-full rounded-full bg-slate-500/60"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
