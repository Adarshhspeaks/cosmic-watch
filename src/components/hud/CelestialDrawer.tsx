import React from 'react';
import { motion } from 'framer-motion';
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
  ChevronRight,
  Satellite
} from 'lucide-react';
import { useAsteroid } from '../../context/AsteroidContext';
import { useSatellites } from '../../context/SatelliteContext';
import { soundFx } from '../../services/soundEffects';
import { SpotlightPanel } from '../common/MotionPrimitives';
import { ProceduralPlanets3D } from '../3d/ProceduralPlanets3D';

const VIEWER_PLANET_IDS = new Set([
  'mercury',
  'venus',
  'earth',
  'mars',
  'jupiter',
  'saturn',
  'uranus',
  'neptune',
  'pluto'
]);

export const CelestialDrawer: React.FC = () => {
  const {
    selectedCelestialBody,
    selectedMoon,
    selectCelestialBody,
    selectMoon,
    focusOnCelestialBody,
    focusOnEarthSatellites
  } = useAsteroid();

  const { setShowSatellites, setIsPanelOpen: setSatPanelOpen } = useSatellites();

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
    ? 'Natural Satellite'
    : (body?.category || 'Celestial Body').replace('_', ' ');

  const categoryColor = isMoonView
    ? 'text-sky-300 border-sky-400/25 bg-sky-500/10'
    : body?.category === 'gas_giant'
    ? 'text-amber-300 border-amber-400/25 bg-amber-500/10'
    : body?.category === 'ice_giant'
    ? 'text-cyan-300 border-cyan-400/25 bg-cyan-500/10'
    : body?.category === 'star'
    ? 'text-yellow-300 border-yellow-400/25 bg-yellow-500/10'
    : body?.category === 'dwarf_planet'
    ? 'text-rose-300 border-rose-400/25 bg-rose-500/10'
    : body?.category === 'asteroid_belt'
    ? 'text-orange-300 border-orange-400/25 bg-orange-500/10'
    : 'text-emerald-300 border-emerald-400/25 bg-emerald-500/10';

  return (
    <motion.aside
      key={isMoonView ? `moon-${selectedMoon.id}` : `body-${body?.id}`}
      initial={{ x: 24, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 24, opacity: 0 }}
      transition={{ type: 'spring', damping: 28, stiffness: 260 }}
      className="w-full sm:w-[360px] max-h-[54dvh] md:h-full md:max-h-full pointer-events-auto flex flex-col min-h-0"
    >
      <SpotlightPanel className="h-full flex flex-col rounded-2xl overflow-hidden">
          {/* Header with Miniature Planet Orb */}
          <div className="p-4 border-b border-white/10 flex items-start justify-between gap-3 shrink-0">
            <div className="flex items-start gap-3 min-w-0">
              <div className="relative w-11 h-11 flex items-center justify-center shrink-0 mt-0.5">
                <div
                  className="w-9 h-9 rounded-full shadow-inner"
                  style={{
                    background: `radial-gradient(circle at 32% 30%, #ffffffcc 0%, ${
                      isMoonView ? selectedMoon.color : body?.color || '#38bdf8'
                    } 48%, #02050d 100%)`,
                    boxShadow: `0 0 18px ${isMoonView ? selectedMoon.color : body?.color || '#38bdf8'}40`
                  }}
                />
                {!isMoonView && body?.rings && (
                  <div
                    className="absolute w-12 h-3 rounded-full border border-amber-200/70 pointer-events-none"
                    style={{ transform: 'rotate(-20deg)' }}
                  />
                )}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium capitalize border flex items-center gap-1 ${categoryColor}`}>
                    <Globe className="w-3 h-3" />
                    {categoryLabel}
                  </span>
                  {!isMoonView && body && (
                    <span className="text-[11px] font-mono-hud text-slate-400">
                      {body.semiMajorAxisAU > 0 ? `${body.semiMajorAxisAU.toFixed(2)} AU` : 'Solar Center'}
                    </span>
                  )}
                </div>
                <h2 className="text-lg font-bold text-white leading-tight">
                  {title}
                </h2>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  {isMoonView ? selectedMoon.description : body?.description}
                </p>
              </div>
            </div>

            <button
              onClick={handleClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Scrollable Telemetry Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs min-h-0">
            {/* Interactive 3D Planet Viewer */}
            {!isMoonView && body && VIEWER_PLANET_IDS.has(body.id) && (
              <ProceduralPlanets3D
                initialPlanet={body.id}
                onPlanetSelect={(planetId) => focusOnCelestialBody(planetId)}
              />
            )}

            {/* Quick Metrics Bento Grid */}
            <div className="hud-bento-grid grid-cols-2">
              <div className="hud-bento-cell">
                <div className="flex items-center gap-1.5 hud-label mb-1">
                  <Compass className="w-3 h-3 text-sky-400" />
                  <span>Diameter</span>
                </div>
                <div className="text-sm font-semibold text-white font-mono-hud">
                  {(isMoonView ? selectedMoon.diameterKm : body?.diameterKm || 0).toLocaleString()}{' '}
                  <span className="text-[11px] text-slate-400 font-normal">km</span>
                </div>
              </div>

              <div className="hud-bento-cell">
                <div className="flex items-center gap-1.5 hud-label mb-1">
                  <Gauge className="w-3 h-3 text-sky-400" />
                  <span>Gravity</span>
                </div>
                <div className="text-sm font-semibold text-sky-300 font-mono-hud">
                  {body?.gravityMps2} <span className="text-[11px] text-slate-400 font-normal">m/s²</span>
                </div>
              </div>

              <div className="hud-bento-cell">
                <div className="flex items-center gap-1.5 hud-label mb-1">
                  <Thermometer className="w-3 h-3 text-sky-400" />
                  <span>Mean Temp</span>
                </div>
                <div className="text-sm font-semibold text-amber-300 font-mono-hud">
                  {body?.meanTempC}°C
                </div>
              </div>

              <div className="hud-bento-cell">
                <div className="flex items-center gap-1.5 hud-label mb-1">
                  <RotateCw className="w-3 h-3 text-sky-400" />
                  <span>Day Length</span>
                </div>
                <div className="text-sm font-semibold text-white font-mono-hud truncate">
                  {Math.abs(body?.rotationPeriodHours || 24).toFixed(1)}{' '}
                  <span className="text-[11px] text-slate-400 font-normal">hrs</span>
                </div>
              </div>
            </div>

            {/* Summary */}
            {body?.detailedOverview && !isMoonView && (
              <div className="pt-2 border-t border-white/[0.06] space-y-1.5">
                <div className="flex items-center gap-1.5 hud-label">
                  <Info className="w-3 h-3 text-sky-400" />
                  <span>Planetary Overview</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {body.detailedOverview}
                </p>
              </div>
            )}

            {/* Earth Satellite Tracker Launch Button */}
            {body?.id === 'earth' && !isMoonView && (
              <button
                onClick={() => {
                  setShowSatellites(true);
                  setSatPanelOpen(true);
                  focusOnEarthSatellites();
                }}
                className="w-full py-2 px-3 rounded-xl hud-btn hud-btn-primary flex items-center justify-center gap-2 text-xs font-medium"
              >
                <Satellite className="w-3.5 h-3.5" />
                <span>Inspect Live Earth Satellites (OMM)</span>
              </button>
            )}

            {/* Atmosphere */}
            {body?.atmosphere && body.atmosphere.length > 0 && !isMoonView && (
              <div className="pt-2.5 border-t border-white/[0.06] space-y-2">
                <div className="flex items-center gap-1.5 hud-label">
                  <Layers className="w-3 h-3 text-sky-400" />
                  <span>Atmosphere</span>
                </div>
                <div className="space-y-1.5">
                  {body.atmosphere.map((gas) => (
                    <div key={gas.name} className="space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-300">{gas.name}</span>
                        <span className="text-sky-300 font-mono-hud font-medium">{gas.percentage}%</span>
                      </div>
                      <div className="w-full h-1 rounded-full bg-white/[0.08] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-300"
                          style={{ width: `${Math.min(100, gas.percentage)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Moons */}
            {body?.moons && body.moons.length > 0 && !isMoonView && (
              <div className="pt-2.5 border-t border-white/[0.06] space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 hud-label">
                    <Orbit className="w-3 h-3 text-sky-400" />
                    <span>Major Moons ({body.moons.length})</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {body.moons.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => {
                        soundFx.playLockOn();
                        selectMoon(m, body);
                      }}
                      className="p-2 rounded-xl bg-white/[0.04] border border-white/[0.08] hover:border-sky-400/40 hover:bg-white/[0.08] text-left transition-all group flex items-center justify-between"
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] font-medium text-white group-hover:text-sky-300 flex items-center gap-1.5 truncate">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: m.color }}
                          />
                          <span className="truncate">{m.name}</span>
                        </div>
                        <div className="text-[10px] font-mono-hud text-slate-400 pl-3.5">
                          {m.diameterKm.toLocaleString()} km
                        </div>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-sky-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Return to Planet */}
            {isMoonView && body && (
              <button
                onClick={() => {
                  soundFx.playBlip(750);
                  selectCelestialBody(body);
                }}
                className="w-full py-2 px-3 rounded-xl hud-btn hud-btn-primary flex items-center justify-center gap-1.5"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Return to {body.name}</span>
              </button>
            )}

            {/* Spacecraft Missions */}
            {body?.missions && body.missions.length > 0 && !isMoonView && (
              <div className="pt-2.5 border-t border-white/[0.06] space-y-2">
                <div className="flex items-center gap-1.5 hud-label">
                  <Rocket className="w-3 h-3 text-sky-400" />
                  <span>Exploration Missions</span>
                </div>
                <div className="divide-y divide-white/[0.05] rounded-xl bg-white/[0.02] border border-white/[0.06] overflow-hidden">
                  {body.missions.map((m) => (
                    <div
                      key={m.name}
                      className="p-2.5 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-white text-xs">{m.name}</span>
                        <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono-hud bg-violet-500/15 text-violet-300 border border-violet-400/20">
                          {m.agency} · {m.year}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        {m.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Facts */}
            {body?.interestingFacts && body.interestingFacts.length > 0 && !isMoonView && (
              <div className="pt-2.5 border-t border-white/[0.06] space-y-1.5">
                <div className="flex items-center gap-1.5 hud-label">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  <span>Highlights</span>
                </div>
                <ul className="space-y-1.5 text-[11px] text-slate-300 leading-relaxed">
                  {body.interestingFacts.map((fact, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-amber-400 mt-0.5">•</span>
                      <span>{fact}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {isMoonView && selectedMoon.notableFact && (
              <div className="p-3 rounded-xl bg-violet-500/10 border border-violet-400/25 space-y-1">
                <div className="flex items-center gap-1.5 text-violet-300 font-medium">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Notable Feature</span>
                </div>
                <p className="text-xs text-violet-100/90 leading-relaxed">
                  {selectedMoon.notableFact}
                </p>
              </div>
            )}
          </div>
      </SpotlightPanel>
    </motion.aside>
  );
};
