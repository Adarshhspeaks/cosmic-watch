import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  SlidersHorizontal,
  Search,
  AlertTriangle,
  Crosshair,
  X,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useAsteroid } from '../../context/AsteroidContext';
import { soundFx } from '../../services/soundEffects';
import { SpotlightPanel } from '../common/MotionPrimitives';

export const ExplorerPanel: React.FC = () => {
  const {
    closeApproaches,
    focusOnAsteroid,
    selectedAsteroid,
    searchQuery,
    setSearchQuery,
    hazardousOnly,
    setHazardousOnly,
    diameterMinMeters,
    setDiameterMinMeters,
    filteredAsteroids,
    asteroids
  } = useAsteroid();

  const [isExpanded, setIsExpanded] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 640 : true
  );
  const [activeTab, setActiveTab] = useState<'flybys' | 'filter'>('flybys');

  const hasActiveFilters = searchQuery.trim().length > 0 || hazardousOnly || diameterMinMeters > 0;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -16 }}
      transition={{ type: 'spring', damping: 28, stiffness: 280 }}
      className="pointer-events-auto w-full sm:w-[340px] max-h-full flex flex-col min-h-0"
    >
      <SpotlightPanel className="rounded-2xl overflow-hidden flex flex-col min-h-0">
        {/* Compact Header Bar */}
        <div className="px-3 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 bg-white/[0.04] p-0.5 rounded-full border border-white/[0.07]">
            <button
              onClick={() => {
                soundFx.playBlip(700, 0.02);
                setActiveTab('flybys');
                setIsExpanded(true);
              }}
              className={`relative px-2.5 py-1 rounded-full text-[11px] font-medium flex items-center gap-1.5 transition-colors ${
                activeTab === 'flybys' && isExpanded
                  ? 'text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {activeTab === 'flybys' && isExpanded && (
                <motion.span
                  layoutId="explorerTabPill"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  className="absolute inset-0 rounded-full bg-white/12 border border-white/15"
                />
              )}
              <Sparkles className="w-3 h-3 text-sky-400 relative z-10" />
              <span className="relative z-10">Flybys</span>
              <span className="font-mono-hud text-[10px] text-slate-400 relative z-10">
                {closeApproaches.length}
              </span>
            </button>

            <button
              onClick={() => {
                soundFx.playBlip(700, 0.02);
                setActiveTab('filter');
                setIsExpanded(true);
              }}
              className={`relative px-2.5 py-1 rounded-full text-[11px] font-medium flex items-center gap-1.5 transition-colors ${
                activeTab === 'filter' && isExpanded
                  ? 'text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {activeTab === 'filter' && isExpanded && (
                <motion.span
                  layoutId="explorerTabPill"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  className="absolute inset-0 rounded-full bg-white/12 border border-white/15"
                />
              )}
              <SlidersHorizontal className="w-3 h-3 text-sky-400 relative z-10" />
              <span className="relative z-10">Filter</span>
              {hasActiveFilters && (
                <span className="w-1.5 h-1.5 rounded-full bg-sky-400 relative z-10" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono-hud text-slate-400">
              <strong className="text-slate-200 font-medium">{filteredAsteroids.length}</strong>/{asteroids.length}
            </span>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => {
                soundFx.playBlip(600, 0.02);
                setIsExpanded((prev) => !prev);
              }}
              title={isExpanded ? 'Collapse explorer' : 'Expand explorer'}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </motion.button>
          </div>
        </div>

        {/* Body */}
        <AnimatePresence initial={false}>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="border-t border-white/[0.08] overflow-hidden"
            >
              <AnimatePresence mode="wait">
                {activeTab === 'flybys' ? (
                  <motion.div
                    key="flybys"
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 6 }}
                    transition={{ duration: 0.14 }}
                    className="p-2.5 space-y-1.5 max-h-48 sm:max-h-60 overflow-y-auto"
                  >
                    {closeApproaches.length === 0 ? (
                      <div className="py-6 text-center text-xs text-slate-400">
                        No close approach data available.
                      </div>
                    ) : (
                      closeApproaches.map((neo, idx) => {
                        const isSelected = selectedAsteroid?.id === neo.id;
                        const isHazardous = neo.is_potentially_hazardous_asteroid;
                        const approach = neo.close_approach_data?.[0];
                        const missLdNum = approach?.miss_distance?.lunar
                          ? parseFloat(approach.miss_distance.lunar)
                          : null;
                        const missLD = missLdNum !== null ? missLdNum.toFixed(1) : '—';
                        const maxDia = Math.round(neo.estimated_diameter?.meters?.estimated_diameter_max || 0);
                        const proximityRatio = missLdNum !== null ? Math.max(8, Math.min(100, (1 / Math.max(missLdNum, 0.2)) * 35)) : 15;

                        return (
                          <motion.button
                            key={neo.id}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.035, duration: 0.18 }}
                            whileHover={{ x: 2 }}
                            whileTap={{ scale: 0.985 }}
                            onClick={() => {
                              soundFx.playLockOn();
                              focusOnAsteroid(neo.id);
                            }}
                            className={`w-full px-2.5 py-2 rounded-xl text-left transition-colors group ${
                              isSelected
                                ? 'bg-sky-500/15 border border-sky-400/40'
                                : 'hud-subcard'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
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
                                    <span className="px-1.5 py-0.2 rounded-full bg-rose-500/15 text-rose-300 text-[9px] font-mono-hud font-semibold leading-tight">
                                      PHA
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] font-mono-hud text-slate-400 mt-0.5 pl-3">
                                  {approach?.close_approach_date || 'N/A'} · ~{maxDia}m
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <span
                                  className={`font-mono-hud text-xs font-semibold ${
                                    missLdNum !== null && missLdNum < 1
                                      ? 'text-amber-300'
                                      : 'text-sky-300'
                                  }`}
                                >
                                  {missLD} LD
                                </span>
                                <Crosshair className="w-3.5 h-3.5 text-slate-500 group-hover:text-sky-400 transition-colors" />
                              </div>
                            </div>

                            <div className="mt-1.5 h-0.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${proximityRatio}%` }}
                                transition={{ duration: 0.45, delay: idx * 0.04 }}
                                className={`h-full rounded-full ${
                                  isHazardous ? 'bg-rose-400/70' : 'bg-sky-400/60'
                                }`}
                              />
                            </div>
                          </motion.button>
                        );
                      })
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key="filter"
                    initial={{ opacity: 0, x: 6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -6 }}
                    transition={{ duration: 0.14 }}
                    className="p-3 space-y-3"
                  >
                    <div className="relative">
                      <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Filter name or SPK-ID…"
                        className="w-full pl-8 pr-8 py-1.5 rounded-xl bg-white/[0.05] border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400/60 focus:bg-white/[0.08] transition-colors"
                      />
                      {searchQuery && (
                        <button
                          onClick={() => {
                            setSearchQuery('');
                            soundFx.playBlip(500);
                          }}
                          className="absolute right-2.5 top-2 text-slate-400 hover:text-white"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <button
                      onClick={() => {
                        const next = !hazardousOnly;
                        setHazardousOnly(next);
                        if (next) soundFx.playHazardAlert();
                        else soundFx.playBlip(600);
                      }}
                      className={`w-full px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-center gap-2 transition-all border ${
                        hazardousOnly
                          ? 'bg-rose-500/15 text-rose-200 border-rose-500/40'
                          : 'bg-white/[0.04] text-slate-300 border-white/10 hover:bg-white/[0.08] hover:text-white'
                      }`}
                    >
                      <AlertTriangle className={`w-3.5 h-3.5 ${hazardousOnly ? 'text-rose-400' : 'text-slate-400'}`} />
                      <span>Potentially hazardous only</span>
                    </button>

                    <div>
                      <div className="flex justify-between text-[11px] text-slate-400 mb-1.5">
                        <span>Minimum diameter</span>
                        <span className="font-mono-hud text-sky-300 font-medium">
                          {diameterMinMeters === 0 ? 'Any size' : `≥ ${diameterMinMeters} m`}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="1000"
                        step="50"
                        value={diameterMinMeters}
                        onChange={(e) => setDiameterMinMeters(Number(e.target.value))}
                        className="w-full hud-slider cursor-pointer"
                      />
                    </div>

                    {hasActiveFilters && (
                      <button
                        onClick={() => {
                          setSearchQuery('');
                          setHazardousOnly(false);
                          setDiameterMinMeters(0);
                          soundFx.playBlip(500);
                        }}
                        className="w-full py-1.5 rounded-xl hud-btn text-[11px] text-slate-300"
                      >
                        Clear all filters
                      </button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </SpotlightPanel>
    </motion.div>
  );
};
