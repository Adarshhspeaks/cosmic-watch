import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Globe,
  Compass,
  Gauge,
  Thermometer,
  RotateCw,
  Orbit,
  Rocket,
  Sparkles,
  Info,
  Layers,
  ChevronRight
} from 'lucide-react';
import { useAsteroid } from '../../context/AsteroidContext';
import { soundFx } from '../../services/soundEffects';

export const CelestialDrawer: React.FC = () => {
  const {
    selectedCelestialBody,
    selectedMoon,
    selectCelestialBody,
    selectMoon
  } = useAsteroid();

  if (!selectedCelestialBody && !selectedMoon) return null;

  const handleClose = () => {
    soundFx.playBlip(480);
    selectCelestialBody(null);
    selectMoon(null);
  };

  const body = selectedCelestialBody;
  const isMoonView = !!selectedMoon;

  const title = isMoonView ? selectedMoon.name : body?.name || '';
  const categoryLabel = isMoonView
    ? 'NATURAL SATELLITE (MOON)'
    : body?.category.toUpperCase().replace('_', ' ') || 'CELESTIAL BODY';

  const categoryColor = isMoonView
    ? 'text-cyan-300 border-cyan-400/50 bg-cyan-950/40'
    : body?.category === 'gas_giant'
    ? 'text-amber-300 border-amber-400/50 bg-amber-950/40'
    : body?.category === 'ice_giant'
    ? 'text-sky-300 border-sky-400/50 bg-sky-950/40'
    : body?.category === 'star'
    ? 'text-yellow-300 border-yellow-400/50 bg-yellow-950/40'
    : body?.category === 'dwarf_planet'
    ? 'text-red-300 border-red-400/50 bg-red-950/40'
    : body?.category === 'asteroid_belt'
    ? 'text-orange-300 border-orange-400/50 bg-orange-950/40'
    : 'text-emerald-300 border-emerald-400/50 bg-emerald-950/40';

  return (
    <AnimatePresence>
      <motion.aside
        initial={{ x: '100%', opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: '100%', opacity: 0 }}
        transition={{ type: 'spring', damping: 26, stiffness: 220 }}
        className="fixed top-16 right-3 bottom-3 z-40 w-full max-w-md overflow-hidden pointer-events-auto"
      >
        <div className="h-full flex flex-col rounded-xl overflow-hidden border border-cyan-500/30 shadow-2xl backdrop-blur-xl hud-panel">
          <div className="hud-corner-tl" />
          <div className="hud-corner-tr" />
          <div className="hud-corner-bl" />
          <div className="hud-corner-br" />

          {/* Header */}
          <div className="p-4 border-b border-cyan-500/20 bg-black/50 flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono-hud font-bold tracking-wider uppercase border flex items-center gap-1.5 ${categoryColor}`}>
                  <Globe className="w-3 h-3" />
                  {categoryLabel}
                </span>
                {!isMoonView && body && (
                  <span className="text-[10px] font-mono-hud text-slate-400">
                    {body.semiMajorAxisAU > 0 ? `${body.semiMajorAxisAU.toFixed(2)} AU from Sun` : 'Center of Solar System'}
                  </span>
                )}
              </div>
              <h2 className="text-xl font-bold text-white tracking-wide font-display-hud glow-cyan">
                {title}
              </h2>
              <p className="text-xs font-mono-hud text-slate-300 mt-1 leading-relaxed">
                {isMoonView ? selectedMoon.description : body?.description}
              </p>
            </div>

            <button
              onClick={handleClose}
              className="p-1.5 rounded hud-btn text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Scrollable Telemetry Dossier */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 font-mono-hud text-xs">
            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              {/* Diameter */}
              <div className="p-2.5 rounded bg-black/50 border border-cyan-500/20">
                <div className="flex items-center gap-1.5 text-slate-400 text-[10px] uppercase mb-0.5">
                  <Compass className="w-3 h-3 text-cyan-400" />
                  <span>DIAMETER</span>
                </div>
                <div className="text-sm font-bold text-white">
                  {(isMoonView ? selectedMoon.diameterKm : body?.diameterKm || 0).toLocaleString()} <span className="text-[10px] text-slate-400 font-normal">km</span>
                </div>
                <div className="text-[9px] text-slate-400">
                  (~{Math.round((isMoonView ? selectedMoon.diameterKm : body?.diameterKm || 0) * 0.621371).toLocaleString()} mi)
                </div>
              </div>

              {/* Surface Gravity */}
              <div className="p-2.5 rounded bg-black/50 border border-cyan-500/20">
                <div className="flex items-center gap-1.5 text-slate-400 text-[10px] uppercase mb-0.5">
                  <Gauge className="w-3 h-3 text-cyan-400" />
                  <span>SURFACE GRAVITY</span>
                </div>
                <div className="text-sm font-bold text-cyan-300">
                  {body?.gravityMps2} <span className="text-[10px] text-slate-400 font-normal">m/s²</span>
                </div>
                <div className="text-[9px] text-slate-400">
                  ({((body?.gravityMps2 || 9.8) / 9.807).toFixed(2)}× Earth g)
                </div>
              </div>

              {/* Temperature */}
              <div className="p-2.5 rounded bg-black/50 border border-cyan-500/20">
                <div className="flex items-center gap-1.5 text-slate-400 text-[10px] uppercase mb-0.5">
                  <Thermometer className="w-3 h-3 text-cyan-400" />
                  <span>MEAN TEMPERATURE</span>
                </div>
                <div className="text-sm font-bold text-amber-300">
                  {body?.meanTempC}°C
                </div>
                <div className="text-[9px] text-slate-400">
                  ({Math.round((body?.meanTempC || 0) * 1.8 + 32)}°F)
                </div>
              </div>

              {/* Rotation / Day Length */}
              <div className="p-2.5 rounded bg-black/50 border border-cyan-500/20">
                <div className="flex items-center gap-1.5 text-slate-400 text-[10px] uppercase mb-0.5">
                  <RotateCw className="w-3 h-3 text-cyan-400" />
                  <span>ROTATION PERIOD</span>
                </div>
                <div className="text-sm font-bold text-white truncate">
                  {Math.abs(body?.rotationPeriodHours || 24).toFixed(1)} <span className="text-[10px] text-slate-400 font-normal">hrs</span>
                </div>
                <div className="text-[9px] text-slate-400">
                  {(body?.rotationPeriodHours || 0) < 0 ? 'Retrograde (Backwards)' : 'Prograde'}
                </div>
              </div>
            </div>

            {/* In-depth Overview Paragraph */}
            {body?.detailedOverview && !isMoonView && (
              <div className="p-3 rounded bg-black/40 border border-cyan-500/20 space-y-1">
                <div className="flex items-center gap-1.5 text-slate-400 text-[10px] uppercase">
                  <Info className="w-3 h-3 text-cyan-400" />
                  <span>NASA PLANETARY SUMMARY</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  {body.detailedOverview}
                </p>
              </div>
            )}

            {/* Atmospheric Composition Meter Bars */}
            {body?.atmosphere && body.atmosphere.length > 0 && !isMoonView && (
              <div className="p-3 rounded bg-black/50 border border-cyan-500/20 space-y-2">
                <div className="flex items-center gap-1.5 text-slate-400 text-[10px] uppercase">
                  <Layers className="w-3 h-3 text-cyan-400" />
                  <span>ATMOSPHERIC COMPOSITION</span>
                </div>
                <div className="space-y-1.5">
                  {body.atmosphere.map((gas) => (
                    <div key={gas.name} className="space-y-0.5">
                      <div className="flex justify-between text-[10px]">
                        <span className="text-slate-300">{gas.name}</span>
                        <span className="text-cyan-300 font-semibold">{gas.percentage}%</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-400"
                          style={{ width: `${Math.min(100, gas.percentage)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Orbiting Moons Selector (if available) */}
            {body?.moons && body.moons.length > 0 && !isMoonView && (
              <div className="p-3 rounded bg-black/50 border border-cyan-500/20 space-y-2">
                <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase">
                  <div className="flex items-center gap-1.5">
                    <Orbit className="w-3 h-3 text-cyan-400" />
                    <span>MAJOR MOONS ({body.moons.length})</span>
                  </div>
                  <span className="text-[9px] text-cyan-400">CLICK TO INSPECT</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {body.moons.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => {
                        soundFx.playLockOn();
                        selectMoon(m, body);
                      }}
                      className="p-2 rounded bg-black/60 border border-white/10 hover:border-cyan-400/60 hover:bg-cyan-950/30 text-left transition-all group flex items-center justify-between"
                    >
                      <div>
                        <div className="text-[11px] font-bold text-white group-hover:text-cyan-300 flex items-center gap-1.5">
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: m.color }}
                          />
                          {m.name}
                        </div>
                        <div className="text-[9px] text-slate-400">
                          {m.diameterKm.toLocaleString()} km · {m.orbitalPeriodDays}d orbit
                        </div>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Return to Planet button when viewing moon */}
            {isMoonView && body && (
              <button
                onClick={() => {
                  soundFx.playBlip(750);
                  selectCelestialBody(body);
                }}
                className="w-full py-2 px-3 rounded hud-btn flex items-center justify-center gap-1.5 text-cyan-300 border-cyan-400/40"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>RETURN TO {body.name.toUpperCase()} SYSTEM</span>
              </button>
            )}

            {/* Historic & Active Spacecraft Exploration Missions */}
            {body?.missions && body.missions.length > 0 && !isMoonView && (
              <div className="p-3 rounded bg-black/50 border border-cyan-500/20 space-y-2">
                <div className="flex items-center gap-1.5 text-slate-400 text-[10px] uppercase">
                  <Rocket className="w-3 h-3 text-cyan-400" />
                  <span>SPACECRAFT EXPLORATION MISSIONS</span>
                </div>

                <div className="space-y-2">
                  {body.missions.map((m) => (
                    <div
                      key={m.name}
                      className="p-2 rounded bg-black/40 border border-white/5 space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-cyan-200 text-[11px]">{m.name}</span>
                        <span className="px-1.5 py-0.2 rounded text-[9px] bg-purple-950/60 text-purple-300 border border-purple-500/30">
                          {m.agency} · {m.year}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 leading-relaxed">
                        {m.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Interesting Astronomy Facts */}
            {body?.interestingFacts && body.interestingFacts.length > 0 && !isMoonView && (
              <div className="p-3 rounded bg-black/50 border border-cyan-500/20 space-y-1.5">
                <div className="flex items-center gap-1.5 text-slate-400 text-[10px] uppercase">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  <span>ASTRONOMICAL HIGHLIGHTS</span>
                </div>
                <ul className="space-y-1 text-[10px] text-slate-300">
                  {body.interestingFacts.map((fact, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-amber-400 font-bold">•</span>
                      <span>{fact}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Moon notable fact */}
            {isMoonView && selectedMoon.notableFact && (
              <div className="p-3 rounded bg-purple-950/30 border border-purple-500/30 space-y-1">
                <div className="flex items-center gap-1.5 text-purple-300 text-[10px] uppercase">
                  <Sparkles className="w-3 h-3 text-purple-400" />
                  <span>NOTABLE FEATURE</span>
                </div>
                <p className="text-[11px] text-purple-200 leading-relaxed">
                  {selectedMoon.notableFact}
                </p>
              </div>
            )}
          </div>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
};
