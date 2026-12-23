import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Globe, Orbit, Sparkles, AlertTriangle, Rocket, ArrowRight } from 'lucide-react';
import { useAsteroid } from '../../context/AsteroidContext';
import { CELESTIAL_BODIES, type CelestialBodyData, type MoonDef } from '../../services/celestialData';
import type { AsteroidWithOrbit } from '../../types/asteroid';
import { soundFx } from '../../services/soundEffects';

type SearchResult =
  | { kind: 'body'; id: string; title: string; subtitle: string; body: CelestialBodyData }
  | { kind: 'moon'; id: string; title: string; subtitle: string; moon: MoonDef; parent: CelestialBodyData }
  | { kind: 'asteroid'; id: string; title: string; subtitle: string; asteroid: AsteroidWithOrbit };

interface CommandSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CommandSearchModal: React.FC<CommandSearchModalProps> = ({ isOpen, onClose }) => {
  return (
    <AnimatePresence>
      {isOpen && <CommandSearchContent key="cmd-search-content" onClose={onClose} />}
    </AnimatePresence>
  );
};

const CommandSearchContent: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { asteroids, focusOnAsteroid, focusOnCelestialBody, selectMoon } = useAsteroid();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 20);
    return () => clearTimeout(timer);
  }, []);

  const allEntries = useMemo<SearchResult[]>(() => {
    const entries: SearchResult[] = [];

    Object.values(CELESTIAL_BODIES).forEach((body) => {
      entries.push({
        kind: 'body',
        id: `body-${body.id}`,
        title: body.name,
        subtitle: body.semiMajorAxisAU > 0 ? `${body.category.replace('_', ' ')} · ${body.semiMajorAxisAU.toFixed(2)} AU` : 'Solar System Center',
        body
      });

      body.moons?.forEach((moon) => {
        entries.push({
          kind: 'moon',
          id: `moon-${body.id}-${moon.id}`,
          title: moon.name,
          subtitle: `Moon of ${body.name} · ${moon.diameterKm.toLocaleString()} km`,
          moon,
          parent: body
        });
      });
    });

    asteroids.forEach((neo) => {
      const dia = Math.round(neo.estimated_diameter?.meters?.estimated_diameter_max || 0);
      const missLd = neo.close_approach_data?.[0]?.miss_distance?.lunar;
      entries.push({
        kind: 'asteroid',
        id: `neo-${neo.id}`,
        title: neo.name.replace(/[()]/g, ''),
        subtitle: `SPK-ID ${neo.id} · ~${dia}m${missLd ? ` · ${parseFloat(missLd).toFixed(1)} LD` : ''}`,
        asteroid: neo
      });
    });

    return entries;
  }, [asteroids]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      // Show top curated highlights first when query is empty
      const priorityIds = ['body-earth', 'body-mars', 'body-saturn', 'neo-99942', 'neo-101955', 'neo-65803', 'neo-162173'];
      const prioritized = priorityIds
        .map((id) => allEntries.find((e) => e.id === id))
        .filter((e): e is SearchResult => !!e);
      const rest = allEntries.filter((e) => !priorityIds.includes(e.id)).slice(0, 5);
      return [...prioritized, ...rest];
    }

    return allEntries
      .filter((item) => item.title.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q))
      .slice(0, 14);
  }, [allEntries, query]);

  const handleSelect = (item: SearchResult) => {
    soundFx.playLockOn();
    if (item.kind === 'body') {
      focusOnCelestialBody(item.body.id);
    } else if (item.kind === 'moon') {
      selectMoon(item.moon, item.parent);
    } else {
      focusOnAsteroid(item.asteroid.id);
    }
    onClose();
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (results.length > 0 ? (prev - 1 + results.length) % results.length : 0));
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        handleSelect(results[activeIndex]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.14 }}
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-black/70 backdrop-blur-md"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: -12, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -10, scale: 0.97 }}
        transition={{ type: 'spring', damping: 28, stiffness: 340 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl hud-panel overflow-hidden"
      >
          {/* Search Input Bar */}
          <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/10">
            <Search className="w-4 h-4 text-sky-400 shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              placeholder="Jump to planet, moon, or asteroid (e.g. Apophis, Europa, Bennu)…"
              className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
            />
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Results List */}
          <div className="max-h-[55vh] overflow-y-auto p-2 space-y-1">
            {results.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">
                No matching celestial bodies or tracked asteroids found.
              </div>
            ) : (
              results.map((item, idx) => {
                const isSelected = idx === activeIndex;
                const isHazardous = item.kind === 'asteroid' && item.asteroid.is_potentially_hazardous_asteroid;
                const isMission = item.kind === 'asteroid' && item.asteroid.category === 'missions';

                return (
                  <button
                    key={item.id}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => handleSelect(item)}
                    className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 text-left transition-colors ${
                      isSelected ? 'bg-white/12 text-white' : 'text-slate-300 hover:bg-white/[0.06]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center border shrink-0 ${
                          item.kind === 'body'
                            ? 'bg-sky-500/10 border-sky-400/25 text-sky-300'
                            : item.kind === 'moon'
                            ? 'bg-indigo-500/10 border-indigo-400/25 text-indigo-300'
                            : isHazardous
                            ? 'bg-rose-500/10 border-rose-400/25 text-rose-400'
                            : isMission
                            ? 'bg-violet-500/10 border-violet-400/25 text-violet-300'
                            : 'bg-white/[0.05] border-white/10 text-slate-300'
                        }`}
                      >
                        {item.kind === 'body' ? (
                          <Globe className="w-4 h-4" />
                        ) : item.kind === 'moon' ? (
                          <Sparkles className="w-4 h-4" />
                        ) : isHazardous ? (
                          <AlertTriangle className="w-4 h-4" />
                        ) : isMission ? (
                          <Rocket className="w-4 h-4" />
                        ) : (
                          <Orbit className="w-4 h-4" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-white truncate">
                            {item.title}
                          </span>
                          {isHazardous && (
                            <span className="px-1.5 py-0.5 rounded-full bg-rose-500/15 text-rose-300 text-[9px] font-mono-hud font-semibold">
                              PHA
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-mono-hud text-slate-400 truncate capitalize">
                          {item.subtitle}
                        </div>
                      </div>
                    </div>

                    <ArrowRight
                      className={`w-3.5 h-3.5 shrink-0 transition-opacity ${
                        isSelected ? 'opacity-100 text-sky-400' : 'opacity-0'
                      }`}
                    />
                  </button>
                );
              })
            )}
          </div>

          {/* Footer Hints */}
          <div className="px-4 py-2 border-t border-white/10 bg-white/[0.02] flex items-center justify-between text-[11px] text-slate-500">
            <div className="flex items-center gap-3">
              <span><kbd className="px-1.5 py-0.5 rounded bg-white/10 text-slate-300 font-mono-hud">↑↓</kbd> Navigate</span>
              <span><kbd className="px-1.5 py-0.5 rounded bg-white/10 text-slate-300 font-mono-hud">Enter</kbd> Fly to target</span>
            </div>
            <span><kbd className="px-1.5 py-0.5 rounded bg-white/10 text-slate-300 font-mono-hud">Esc</kbd> Close</span>
          </div>
      </motion.div>
    </motion.div>
  );
};
