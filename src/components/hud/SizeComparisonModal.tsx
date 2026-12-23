import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Ruler, Flame } from 'lucide-react';
import { useAsteroid } from '../../context/AsteroidContext';
import { soundFx } from '../../services/soundEffects';

interface Landmark {
  name: string;
  heightMeters: number;
  category: string;
}

const LANDMARKS: Landmark[] = [
  { name: 'School Bus', heightMeters: 12, category: 'Vehicle' },
  { name: 'Boeing 747', heightMeters: 70, category: 'Aircraft' },
  { name: 'Statue of Liberty', heightMeters: 93, category: 'Monument' },
  { name: 'Eiffel Tower', heightMeters: 300, category: 'Tower' },
  { name: 'Empire State', heightMeters: 443, category: 'Skyscraper' },
  { name: 'Burj Khalifa', heightMeters: 828, category: 'Megatall' }
];

function formatMassKg(kg: number): string {
  if (kg <= 0) return '—';
  if (kg >= 1e12) return `${(kg / 1e12).toFixed(2)} Gt`;
  if (kg >= 1e9) return `${(kg / 1e9).toFixed(2)} Mt`;
  if (kg >= 1e6) return `${(kg / 1e6).toFixed(1)} kt`;
  return `${Math.round(kg / 1000).toLocaleString()} t`;
}

function formatMegatons(mt: number): string {
  if (mt <= 0) return '—';
  if (mt >= 1e6) return `${(mt / 1e6).toFixed(2)}M Mt`;
  if (mt >= 1e3) return `${(mt / 1e3).toFixed(1)}k Mt`;
  if (mt >= 1) return `${mt.toFixed(1)} Mt`;
  return `${(mt * 1000).toFixed(0)} kt`;
}

export const SizeComparisonModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
}> = ({ isOpen, onClose }) => {
  const { selectedAsteroid } = useAsteroid();

  const minDiaMeters = selectedAsteroid?.estimated_diameter?.meters?.estimated_diameter_min || 0;
  const maxDiaMeters = selectedAsteroid?.estimated_diameter?.meters?.estimated_diameter_max || 0;
  const avgDiaMeters = Math.round((minDiaMeters + maxDiaMeters) / 2);
  const isHazardous = selectedAsteroid?.is_potentially_hazardous_asteroid || false;

  // Kinetic impact energy estimate (spherical S-type chondrite density 2,600 kg/m³)
  const radiusM = Math.max(avgDiaMeters / 2, 0.5);
  const volumeM3 = (4 / 3) * Math.PI * Math.pow(radiusM, 3);
  const estMassKg = volumeM3 * 2600;
  const velKms = parseFloat(selectedAsteroid?.close_approach_data?.[0]?.relative_velocity?.kilometers_per_second || '18');
  const velMs = velKms * 1000;
  const kineticJoules = 0.5 * estMassKg * velMs * velMs;
  const megatonsTnt = kineticJoules / 4.184e15;

  let energyBenchmark = 'Local meteor airburst';
  if (megatonsTnt >= 10000) energyBenchmark = 'Global-scale impact event';
  else if (megatonsTnt >= 100) energyBenchmark = 'Regional cratering event';
  else if (megatonsTnt >= 20) energyBenchmark = 'Exceeds Tsar Bomba (~50 Mt)';
  else if (megatonsTnt >= 1) energyBenchmark = 'Tunguska-class airburst (~15 Mt)';
  else if (megatonsTnt >= 0.05) energyBenchmark = 'Chelyabinsk-class airburst (~0.5 Mt)';

  // SVG Skyline scale math (max height 118px in 156px viewport)
  const skylineMaxM = Math.max(avgDiaMeters * 1.18, 900);
  const pxPerMeter = 118 / skylineMaxM;
  const groundY = 140;
  const astPx = Math.max(10, Math.min(126, avgDiaMeters * pxPerMeter));
  const astCx = 105;
  const astCy = groundY - astPx / 2 - 4;

  const eiffelH = Math.max(6, 300 * pxPerMeter);
  const empireH = Math.max(8, 443 * pxPerMeter);
  const burjH = Math.max(12, 828 * pxPerMeter);
  const libertyH = Math.max(4, 93 * pxPerMeter);
  const planeW = Math.max(8, 70 * pxPerMeter);

  const referenceScaleMax = Math.max(avgDiaMeters * 1.25, 900);

  return (
    <AnimatePresence>
      {isOpen && selectedAsteroid && (
        <motion.div
          key="size-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md text-xs"
          onClick={onClose}
        >
          <motion.div
            key="size-modal-panel"
            initial={{ scale: 0.95, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl hud-panel overflow-hidden"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08]">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-sky-500/10 border border-sky-400/25">
                  <Ruler className="w-4 h-4 text-sky-400" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">
                    Size &amp; Impact Energy
                  </h2>
                  <p className="text-xs text-slate-400">
                    {selectedAsteroid.name.replace(/[()]/g, '')} vs. Earth skyline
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

            {/* Headline Scale + Kinetic Energy Bento Strip */}
            <div className="px-6 pt-4 pb-1">
              <div className="hud-bento-grid grid-cols-1 sm:grid-cols-3">
                <div className="hud-bento-cell">
                  <span className="hud-label block">Estimated Diameter</span>
                  <div className="text-lg font-bold text-sky-300 font-mono-hud mt-0.5">
                    {Math.round(minDiaMeters)}–{Math.round(maxDiaMeters)}{' '}
                    <span className="text-xs font-normal text-slate-400 font-sans-hud">m</span>
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono-hud mt-0.5">
                    ~{Math.round((minDiaMeters + maxDiaMeters) * 1.64)} ft
                  </div>
                </div>

                <div className="hud-bento-cell">
                  <span className="hud-label block">Est. Mass &amp; Speed</span>
                  <div className="text-lg font-bold text-white font-mono-hud mt-0.5">
                    {formatMassKg(estMassKg)}
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono-hud mt-0.5">
                    at {velKms.toFixed(1)} km/s
                  </div>
                </div>

                <div className="hud-bento-cell">
                  <span className="hud-label flex items-center gap-1">
                    <Flame className="w-3 h-3 text-amber-400" />
                    Kinetic Yield
                  </span>
                  <div className="text-lg font-bold text-amber-300 font-mono-hud mt-0.5">
                    {formatMegatons(megatonsTnt)}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5 truncate" title={energyBenchmark}>
                    {energyBenchmark}
                  </div>
                </div>
              </div>
            </div>

          {/* Scrollable Visual Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {/* True-Scale SVG Skyline Silhouette Diagram */}
            <div className="rounded-xl hud-subcard p-3 bg-gradient-to-b from-[#060b16] to-[#03060f]">
              <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1 px-1">
                <span>Proportional Skyline Silhouette</span>
                <span className="font-mono-hud text-slate-300">Max scale: {Math.round(skylineMaxM)} m</span>
              </div>
              <svg viewBox="0 0 600 165" className="w-full h-40 overflow-visible">
                <defs>
                  <radialGradient id="astSilhouetteGrad" cx="35%" cy="30%" r="70%">
                    <stop offset="0%" stopColor={isHazardous ? '#fda4af' : '#7dd3fc'} />
                    <stop offset="55%" stopColor={isHazardous ? '#e11d48' : '#0284c7'} />
                    <stop offset="100%" stopColor="#0f172a" />
                  </radialGradient>
                </defs>

                {/* Altitude Gridlines */}
                {[0.25, 0.5, 0.75, 1].map((f) => (
                  <line
                    key={f}
                    x1="12"
                    y1={groundY - 118 * f}
                    x2="588"
                    y2={groundY - 118 * f}
                    stroke="rgba(255,255,255,0.06)"
                    strokeDasharray="3 4"
                  />
                ))}

                {/* Ground Horizon */}
                <line x1="12" y1={groundY} x2="588" y2={groundY} stroke="rgba(148,163,184,0.35)" strokeWidth="1.2" />

                {/* Target Asteroid Rock Silhouette */}
                <g>
                  <circle
                    cx={astCx}
                    cy={astCy}
                    r={astPx / 2}
                    fill="url(#astSilhouetteGrad)"
                    opacity="0.92"
                    stroke={isHazardous ? '#fb7185' : '#38bdf8'}
                    strokeWidth="1.2"
                  />
                  <text x={astCx} y={156} textAnchor="middle" fill="#e2e8f0" fontSize="10" fontFamily="Space Grotesk, sans-serif">
                    {avgDiaMeters}m Asteroid
                  </text>
                </g>

                {/* Boeing 747 (70m length) */}
                <g transform={`translate(220, ${groundY - 18})`}>
                  <rect x={-planeW / 2} y={-2} width={planeW} height={3} rx="1.5" fill="#94a3b8" />
                  <polygon points={`0,-6 ${planeW * 0.15},0 ${-planeW * 0.15},0`} fill="#64748b" />
                  <text x="0" y={34} textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="Space Grotesk, sans-serif">
                    747 (70m)
                  </text>
                </g>

                {/* Statue of Liberty (93m) */}
                <g transform={`translate(295, ${groundY})`}>
                  <rect x="-5" y={-libertyH} width="10" height={libertyH} rx="2" fill="#64748b" />
                  <circle cx="0" cy={-libertyH - 2} r="2.5" fill="#94a3b8" />
                  <text x="0" y="16" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="Space Grotesk, sans-serif">
                    Liberty (93m)
                  </text>
                </g>

                {/* Eiffel Tower (300m) */}
                <g transform={`translate(375, ${groundY})`}>
                  <polygon
                    points={`-14,0 -4,${-eiffelH * 0.55} -1.5,${-eiffelH} 1.5,${-eiffelH} 4,${-eiffelH * 0.55} 14,0 7,0 0,${-eiffelH * 0.25} -7,0`}
                    fill="#94a3b8"
                    opacity="0.85"
                  />
                  <text x="0" y="16" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="Space Grotesk, sans-serif">
                    Eiffel (300m)
                  </text>
                </g>

                {/* Empire State Building (443m) */}
                <g transform={`translate(460, ${groundY})`}>
                  <rect x="-10" y={-empireH * 0.72} width="20" height={empireH * 0.72} fill="#64748b" />
                  <rect x="-6" y={-empireH * 0.88} width="12" height={empireH * 0.16} fill="#94a3b8" />
                  <line x1="0" y1={-empireH * 0.88} x2="0" y2={-empireH} stroke="#cbd5e1" strokeWidth="1.5" />
                  <text x="0" y="16" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="Space Grotesk, sans-serif">
                    Empire (443m)
                  </text>
                </g>

                {/* Burj Khalifa (828m) */}
                <g transform={`translate(545, ${groundY})`}>
                  <polygon
                    points={`-12,0 -7,${-burjH * 0.45} -4,${-burjH * 0.78} -1,${-burjH * 0.92} 0,${-burjH} 1,${-burjH * 0.92} 4,${-burjH * 0.78} 7,${-burjH * 0.45} 12,0`}
                    fill="#94a3b8"
                    opacity="0.9"
                  />
                  <text x="0" y="16" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="Space Grotesk, sans-serif">
                    Burj (828m)
                  </text>
                </g>
              </svg>
            </div>

            {/* Landmark Scale Bars */}
            <div className="space-y-2.5">
              {LANDMARKS.map((landmark) => {
                const pct = Math.min(Math.max((landmark.heightMeters / referenceScaleMax) * 100, 2), 100);
                const isBigger = avgDiaMeters > landmark.heightMeters;

                return (
                  <div key={landmark.name} className="space-y-1">
                    <div className="flex justify-between items-center text-xs text-slate-200">
                      <span className="flex items-center gap-2">
                        <span className="font-medium">{landmark.name}</span>
                        <span className="text-[11px] text-slate-500">{landmark.category}</span>
                      </span>
                      <span className="text-slate-300 font-mono-hud text-xs">
                        {landmark.heightMeters} m{' '}
                        <span className={`text-[11px] ${isBigger ? 'text-amber-300' : 'text-slate-500'}`}>
                          ({isBigger ? `asteroid ${(avgDiaMeters / landmark.heightMeters).toFixed(1)}× larger` : `${(landmark.heightMeters / Math.max(avgDiaMeters, 1)).toFixed(1)}× taller`})
                        </span>
                      </span>
                    </div>

                    <div className="w-full bg-white/[0.05] h-1.5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-slate-500/70"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="text-[11px] text-slate-500 pt-2 border-t border-white/10">
              Note: Kinetic yield is an educational estimate assuming a spherical stony body (density 2.6 g/cm³) at average diameter and current encounter velocity.
            </p>
          </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
