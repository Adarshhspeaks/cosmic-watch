import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ShieldAlert,
  ShieldCheck,
  Bookmark,
  ExternalLink,
  Activity,
  Maximize2,
  Gauge,
  Calendar,
  Orbit,
  Rocket,
  Ruler
} from 'lucide-react';
import { useAsteroid } from '../../context/AsteroidContext';
import { useAuth } from '../../context/AuthContext';
import { formatDistance, formatVelocity, calculateDistanceKm, getEarthPositionAtDays } from '../../services/orbitMath';
import { soundFx } from '../../services/soundEffects';
import { AsteroidPreview3D } from './AsteroidPreview3D';

export const AsteroidDrawer: React.FC = () => {
  const { selectedAsteroid, selectAsteroid, simulationDays, openSizeModal } = useAsteroid();
  const { toggleWatchlist, isAsteroidWatchlisted } = useAuth();

  if (!selectedAsteroid) return null;

  const isHazardous = selectedAsteroid.is_potentially_hazardous_asteroid;
  const isWatched = isAsteroidWatchlisted(selectedAsteroid.id);
  const isMission = selectedAsteroid.category === 'missions';

  const approach = selectedAsteroid.close_approach_data?.[0];
  const missKm = parseFloat(approach?.miss_distance?.kilometers || '0');
  const missDistances = formatDistance(missKm);

  const velKms = parseFloat(approach?.relative_velocity?.kilometers_per_second || '0');
  const velocities = formatVelocity(velKms);

  const minDiaMeters = selectedAsteroid.estimated_diameter?.meters?.estimated_diameter_min || 0;
  const maxDiaMeters = selectedAsteroid.estimated_diameter?.meters?.estimated_diameter_max || 0;
  const avgDiaMeters = Math.round((minDiaMeters + maxDiaMeters) / 2);

  // Live dynamic distance from Earth right now
  const curPos = selectedAsteroid.computedOrbit?.currentPosition || [15, 0, 15];
  const earthPos = getEarthPositionAtDays(simulationDays);
  const liveDistKm = calculateDistanceKm(curPos, earthPos);
  const liveDistances = formatDistance(liveDistKm);

  // Size comparison reference text
  let sizeComparison = 'Bus size (~10m)';
  if (avgDiaMeters > 2000) sizeComparison = 'Mountain Peak (>2 km)';
  else if (avgDiaMeters > 800) sizeComparison = 'Burj Khalifa Scale (~800m)';
  else if (avgDiaMeters > 300) sizeComparison = 'Eiffel Tower Scale (~300m)';
  else if (avgDiaMeters > 90) sizeComparison = 'Statue of Liberty (~93m)';
  else if (avgDiaMeters > 50) sizeComparison = 'Boeing 747 (~70m)';

  const orbitalData = selectedAsteroid.orbital_data;

  const handleWatchToggle = async () => {
    soundFx.playBlip(800);
    await toggleWatchlist({
      asteroidId: selectedAsteroid.id,
      asteroidName: selectedAsteroid.name,
      closeApproachDate: approach?.close_approach_date || new Date().toISOString().split('T')[0],
      isHazardous,
      missDistanceKm: missKm,
      missDistanceLunar: parseFloat(approach?.miss_distance?.lunar || '0'),
      estimatedDiameterMaxM: maxDiaMeters,
      velocityKms: velKms
    });
  };

  const handleClose = () => {
    soundFx.playBlip(480);
    selectAsteroid(null);
  };

  return (
    <AnimatePresence>
      <motion.aside
        initial={{ x: '100%', opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: '100%', opacity: 0 }}
        transition={{ type: 'spring', damping: 26, stiffness: 220 }}
        className="fixed top-16 right-3 bottom-3 z-40 w-full max-w-md overflow-hidden pointer-events-auto"
      >
        <div
          className={`h-full flex flex-col rounded-xl overflow-hidden border shadow-2xl backdrop-blur-xl ${
            isHazardous ? 'hud-panel-hazard' : 'hud-panel'
          }`}
        >
          <div className="hud-corner-tl" />
          <div className="hud-corner-tr" />
          <div className="hud-corner-bl" />
          <div className="hud-corner-br" />

          {/* Drawer Header */}
          <div className="p-4 border-b border-cyan-500/20 bg-black/40 flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-mono-hud font-bold tracking-wider uppercase flex items-center gap-1.5 ${
                    isHazardous
                      ? 'bg-red-500/20 text-red-400 border border-red-500/50'
                      : isMission
                      ? 'bg-purple-500/20 text-purple-300 border border-purple-500/50'
                      : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50'
                  }`}
                >
                  {isHazardous ? (
                    <>
                      <ShieldAlert className="w-3 h-3 text-red-400 animate-pulse" />
                      HAZARDOUS (PHA)
                    </>
                  ) : isMission ? (
                    <>
                      <Rocket className="w-3 h-3 text-purple-400" />
                      SPACECRAFT MISSION
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-3 h-3 text-emerald-400" />
                      SAFE TRAJECTORY
                    </>
                  )}
                </span>
                <span className="text-[10px] font-mono-hud text-slate-400">
                  ID: {selectedAsteroid.id}
                </span>
              </div>
              <h2 className="text-lg font-bold text-white tracking-wide font-display-hud glow-cyan">
                {selectedAsteroid.name.replace(/[()]/g, '')}
              </h2>
              {selectedAsteroid.missionName && (
                <div className="text-[11px] font-mono-hud text-purple-300 font-semibold mt-0.5">
                  ✦ {selectedAsteroid.missionName}
                </div>
              )}
            </div>

            <button
              onClick={handleClose}
              className="p-1.5 rounded hud-btn text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 font-mono-hud text-xs">
            {/* Live 3D Asteroid Physical Inspector */}
            <AsteroidPreview3D
              asteroidId={selectedAsteroid.id}
              asteroidName={selectedAsteroid.name}
              isHazardous={isHazardous}
              category={selectedAsteroid.category}
            />

            {/* Primary Watch / Radar Save Button */}
            <button
              onClick={handleWatchToggle}
              className={`w-full py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 font-bold tracking-wider transition-all border ${
                isWatched
                  ? 'bg-cyan-500/30 text-cyan-200 border-cyan-400 shadow-[0_0_15px_rgba(0,240,255,0.4)]'
                  : 'hud-btn-primary'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isWatched ? 'fill-cyan-300 text-cyan-300' : ''}`} />
              <span>
                {isWatched ? 'TRACKED ON RADAR (WATCHLISTED)' : 'ADD TO RADAR WATCHLIST'}
              </span>
            </button>

            {/* Mission Description if available */}
            {selectedAsteroid.missionDescription && (
              <div className="p-3 rounded bg-purple-950/30 border border-purple-500/30 text-[11px] text-purple-200 leading-relaxed">
                {selectedAsteroid.missionDescription}
              </div>
            )}

            {/* Telemetry Row: Live Distance & Velocity */}
            <div className="grid grid-cols-2 gap-2.5">
              {/* Dynamic Live Distance to Earth */}
              <div className="p-3 rounded bg-black/50 border border-cyan-500/20">
                <div className="flex items-center gap-1.5 text-slate-400 text-[10px] uppercase mb-1">
                  <Activity className="w-3 h-3 text-cyan-400" />
                  <span>CURRENT DISTANCE</span>
                </div>
                <div className="text-base font-bold text-cyan-300 font-mono-hud">
                  {liveDistances.ldStr}
                </div>
                <div className="text-[10px] text-slate-400 truncate">
                  {liveDistances.kmStr}
                </div>
              </div>

              {/* Relative Velocity */}
              <div className="p-3 rounded bg-black/50 border border-cyan-500/20">
                <div className="flex items-center gap-1.5 text-slate-400 text-[10px] uppercase mb-1">
                  <Gauge className="w-3 h-3 text-cyan-400" />
                  <span>VELOCITY</span>
                </div>
                <div className="text-base font-bold text-amber-300 font-mono-hud">
                  {velocities.kmS}
                </div>
                <div className="text-[10px] text-slate-400 truncate">
                  {velocities.kmH}
                </div>
              </div>
            </div>

            {/* Diameter & Size Comparison Button */}
            <div className="p-3 rounded bg-black/50 border border-cyan-500/20 space-y-2">
              <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase">
                <div className="flex items-center gap-1.5">
                  <Maximize2 className="w-3 h-3 text-cyan-400" />
                  <span>ESTIMATED DIAMETER</span>
                </div>
                <span className="text-cyan-300 font-semibold">{sizeComparison}</span>
              </div>

              <div className="flex items-baseline justify-between">
                <span className="text-base font-bold text-white">
                  {Math.round(minDiaMeters)} - {Math.round(maxDiaMeters)} <span className="text-xs text-slate-400 font-normal">meters</span>
                </span>
                <span className="text-[11px] text-slate-400">
                  (~{Math.round((minDiaMeters + maxDiaMeters) * 1.64)} ft)
                </span>
              </div>

              {/* Size Comparison Modal Button */}
              <button
                onClick={() => {
                  soundFx.playBlip(750);
                  openSizeModal();
                }}
                className="w-full py-1.5 rounded hud-btn flex items-center justify-center gap-1.5 text-[11px] text-cyan-300 border-cyan-400/40"
              >
                <Ruler className="w-3 h-3 text-cyan-400" />
                <span>OPEN LANDMARK SIZE COMPARISON TOOL</span>
              </button>
            </div>

            {/* Close Approach Details */}
            <div className="p-3 rounded bg-black/50 border border-cyan-500/20 space-y-1.5">
              <div className="flex items-center gap-1.5 text-slate-400 text-[10px] uppercase mb-1">
                <Calendar className="w-3 h-3 text-cyan-400" />
                <span>CLOSEST FLYBY TIMING</span>
              </div>
              <div className="flex justify-between py-1 border-b border-white/5">
                <span className="text-slate-400">DATE (UTC):</span>
                <span className="font-semibold text-slate-200">{approach?.close_approach_date_full || approach?.close_approach_date || 'N/A'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-white/5">
                <span className="text-slate-400">MISS DISTANCE:</span>
                <span className="font-semibold text-amber-300">{missDistances.ldStr} ({missDistances.kmStr})</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">ABS. MAGNITUDE (H):</span>
                <span className="font-semibold text-slate-200">{selectedAsteroid.absolute_magnitude_h}</span>
              </div>
            </div>

            {/* Keplerian Orbital Elements Table */}
            <div className="p-3 rounded bg-black/50 border border-cyan-500/20 space-y-2">
              <div className="flex items-center gap-1.5 text-slate-400 text-[10px] uppercase mb-1">
                <Orbit className="w-3 h-3 text-cyan-400" />
                <span>KEPLERIAN ORBITAL ELEMENTS</span>
              </div>

              <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
                <div className="flex justify-between border-b border-white/5 pb-1">
                  <span className="text-slate-400">SEMI-MAJOR (a):</span>
                  <span className="text-cyan-300 font-semibold">{orbitalData ? `${parseFloat(orbitalData.semi_major_axis).toFixed(3)} AU` : '1.250 AU'}</span>
                </div>
                <div className="flex justify-between border-b border-white/5 pb-1">
                  <span className="text-slate-400">ECCENTRICITY (e):</span>
                  <span className="text-cyan-300 font-semibold">{orbitalData ? parseFloat(orbitalData.eccentricity).toFixed(3) : '0.180'}</span>
                </div>
                <div className="flex justify-between border-b border-white/5 pb-1">
                  <span className="text-slate-400">INCLINATION (i):</span>
                  <span className="text-cyan-300 font-semibold">{orbitalData ? `${parseFloat(orbitalData.inclination).toFixed(2)}°` : '6.00°'}</span>
                </div>
                <div className="flex justify-between border-b border-white/5 pb-1">
                  <span className="text-slate-400">PERIOD:</span>
                  <span className="text-cyan-300 font-semibold">{orbitalData ? `${Math.round(parseFloat(orbitalData.orbital_period))}d` : '450d'}</span>
                </div>
                <div className="flex justify-between border-b border-white/5 pb-1">
                  <span className="text-slate-400">PERIHELION (q):</span>
                  <span className="text-cyan-300 font-semibold">{orbitalData ? `${parseFloat(orbitalData.perihelion_distance).toFixed(3)} AU` : '0.900 AU'}</span>
                </div>
                <div className="flex justify-between border-b border-white/5 pb-1">
                  <span className="text-slate-400">APHELION (Q):</span>
                  <span className="text-cyan-300 font-semibold">{orbitalData ? `${parseFloat(orbitalData.aphelion_distance).toFixed(3)} AU` : '1.450 AU'}</span>
                </div>
              </div>
            </div>

            {/* External NASA JPL link */}
            <a
              href={selectedAsteroid.nasa_jpl_url || `https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${selectedAsteroid.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2 px-3 rounded hud-btn flex items-center justify-center gap-1.5 text-[11px] text-slate-300 hover:text-cyan-300"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>VIEW ON NASA JPL SMALL-BODY DATABASE</span>
            </a>
          </div>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
};
