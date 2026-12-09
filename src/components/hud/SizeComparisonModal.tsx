import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Ruler } from 'lucide-react';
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

  const referenceScaleMax = Math.max(avgDiaMeters * 1.3, 1000);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md text-xs">
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 12 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 12 }}
          className="relative w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl hud-panel overflow-hidden"
        >
          {/* Modal Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-sky-500/10 border border-sky-400/25">
                <Ruler className="w-4 h-4 text-sky-400" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">
                  Size Comparison
                </h2>
                <p className="text-xs text-slate-400">
                  {selectedAsteroid.name.replace(/[()]/g, '')} vs. Earth landmarks
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                soundFx.playBlip(440);
                onClose();
              }}
              className="p-2 rounded-xl hud-btn"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Headline Scale */}
          <div className="px-6 py-4 bg-white/[0.03] border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-[11px] text-slate-400">Estimated Diameter</span>
              <div className="text-2xl font-bold text-sky-300 font-mono-hud mt-0.5">
                {Math.round(minDiaMeters)}–{Math.round(maxDiaMeters)}{' '}
                <span className="text-sm font-normal text-slate-400 font-sans-hud">meters</span>
              </div>
            </div>

            <div className="sm:text-right">
              <span className="text-[11px] text-slate-400">Imperial Equivalent</span>
              <div className="text-lg font-semibold text-white font-mono-hud mt-0.5">
                ~{Math.round((minDiaMeters + maxDiaMeters) * 1.64)}{' '}
                <span className="text-xs font-normal text-slate-400 font-sans-hud">ft</span>
              </div>
            </div>
          </div>

          {/* Comparison Bars */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <div className="space-y-2 p-3.5 rounded-xl bg-sky-500/10 border border-sky-400/30">
              <div className="flex justify-between items-center text-sm font-semibold text-sky-300">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-sky-400" />
                  <span>{selectedAsteroid.name.replace(/[()]/g, '')}</span>
                </span>
                <span className="font-mono-hud">{avgDiaMeters} m</span>
              </div>
              <div className="w-full bg-black/40 h-2.5 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-400 to-blue-500 transition-all duration-500"
                  style={{ width: `${Math.min(Math.max((avgDiaMeters / referenceScaleMax) * 100, 4), 100)}%` }}
                />
              </div>
            </div>

            <div className="space-y-3 pt-1">
              {LANDMARKS.map((landmark) => {
                const pct = Math.min(Math.max((landmark.heightMeters / referenceScaleMax) * 100, 2), 100);
                const isBigger = avgDiaMeters > landmark.heightMeters;

                return (
                  <div key={landmark.name} className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs text-slate-200">
                      <span className="flex items-center gap-2">
                        <span className="text-sm">{landmark.icon}</span>
                        <span className="font-medium">{landmark.name}</span>
                        <span className="text-[11px] text-slate-500">{landmark.category}</span>
                      </span>
                      <span className="text-slate-300 font-mono-hud text-xs">
                        {landmark.heightMeters} m{' '}
                        <span className={`text-[11px] ${isBigger ? 'text-amber-300' : 'text-slate-500'}`}>
                          ({isBigger ? `asteroid is ${(avgDiaMeters / landmark.heightMeters).toFixed(1)}× larger` : `${(landmark.heightMeters / Math.max(avgDiaMeters, 1)).toFixed(1)}× taller`})
                        </span>
                      </span>
                    </div>

                    <div className="w-full bg-white/[0.05] h-2 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-slate-500/70"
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
