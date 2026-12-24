import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Bookmark,
  ExternalLink,
  ShieldAlert,
  ShieldCheck,
  Ruler,
  Orbit,
  Calendar,
  Activity,
  Compass,
  X
} from 'lucide-react';
import { useAsteroid } from '../../context/AsteroidContext';
import { useAuth } from '../../context/AuthContext';
import { formatDistance, formatVelocity } from '../../services/orbitMath';
import { soundFx } from '../../services/soundEffects';
import { ProceduralAsteroid3D } from '../3d/ProceduralAsteroid3D';
import { SpotlightPanel } from '../common/MotionPrimitives';

export const AsteroidEyesCard: React.FC = () => {
  const {
    selectedAsteroid,
    selectAsteroid,
    resetCamera,
    openSizeModal
  } = useAsteroid();

  const { toggleWatchlist, isAsteroidWatchlisted } = useAuth();

  const [activeTab, setActiveTab] = useState<'stats' | 'orbit' | 'approach' | 'model'>('stats');
  const [slideIndex, setSlideIndex] = useState(0);

  const isHazardous = selectedAsteroid?.is_potentially_hazardous_asteroid || false;
  const isWatched = selectedAsteroid ? isAsteroidWatchlisted(selectedAsteroid.id) : false;
  const approach = selectedAsteroid?.close_approach_data?.[0];
  const orbitalData = selectedAsteroid?.orbital_data;

  const minDiaMeters = selectedAsteroid?.estimated_diameter?.meters?.estimated_diameter_min || 0;
  const maxDiaMeters = selectedAsteroid?.estimated_diameter?.meters?.estimated_diameter_max || 0;
  const avgDiaMeters = Math.round((minDiaMeters + maxDiaMeters) / 2);

  const missKm = parseFloat(approach?.miss_distance?.kilometers || '0');
  const missDistances = formatDistance(missKm);
  const velKms = parseFloat(approach?.relative_velocity?.kilometers_per_second || '0');
  const velocities = formatVelocity(velKms);

  let sizeComparison = '~10m (Bus scale)';
  if (avgDiaMeters > 2000) sizeComparison = '>2 km (Mountain peak)';
  else if (avgDiaMeters > 800) sizeComparison = '~800m (Burj Khalifa scale)';
  else if (avgDiaMeters > 300) sizeComparison = '~300m (Eiffel Tower scale)';
  else if (avgDiaMeters > 90) sizeComparison = '~93m (Statue of Liberty scale)';
  else if (avgDiaMeters > 50) sizeComparison = '~70m (Boeing 747 scale)';

  const proceduralProps = useMemo(() => {
    if (!selectedAsteroid) {
      return { size: 1, roughness: 45, craters: 22, elongation: 35, seed: 133742 };
    }
    let hash = 0;
    const str = `${selectedAsteroid.id}_${selectedAsteroid.name}`;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    const seed = Math.abs(hash) || 42;
    const size = Math.min(1.15, Math.max(0.85, 0.78 + Math.log10(Math.max(avgDiaMeters, 10)) * 0.1));
    const id = selectedAsteroid.id;
    const roughness =
      id === '101955' || id === '162173' || id === '65803'
        ? 58
        : id === '16'
        ? 30
        : 38 + (seed % 24);
    const craters = 14 + (seed % 18);
    const elongation =
      id === '433' || id === '99942'
        ? 58
        : id === '101955' || id === '162173'
        ? 14
        : 22 + (seed % 38);

    return { size, roughness, craters, elongation, seed };
  }, [selectedAsteroid, avgDiaMeters]);

  const slides = useMemo(() => {
    if (!selectedAsteroid) return [];
    const list = [];

    let discoveryText = `Tracked by NASA Jet Propulsion Laboratory Center for Near-Earth Object Studies (CNEOS).`;
    if (selectedAsteroid.id === '99942') {
      discoveryText = 'Discovered on June 19, 2004 at the Kitt Peak National Observatory in Arizona by Roy A. Tucker, David J. Tholen, and Fabrizio Bernardi.';
    } else if (selectedAsteroid.id === '101955') {
      discoveryText = 'Discovered on September 11, 1999 by the Lincoln Near-Earth Asteroid Research (LINEAR) survey in Socorro, New Mexico.';
    } else if (selectedAsteroid.id === '65803') {
      discoveryText = 'Discovered on April 11, 1996 by Spacewatch at Kitt Peak. In 2003, planetary radar discovered its orbiting moonlet Dimorphos.';
    } else if (selectedAsteroid.id === '162173') {
      discoveryText = 'Discovered on May 10, 1999 by LINEAR. Visited in 2018 by JAXA Hayabusa2, which returned 5.4 grams of pristine asteroid sample to Earth.';
    } else if (orbitalData?.first_observation_date) {
      discoveryText = `First observed on ${orbitalData.first_observation_date}. Tracked across a ${Math.round(orbitalData.data_arc_in_days || 0)} day observational data arc with ${orbitalData.observations_used || 'hundreds of'} telescope measurements.`;
    }

    list.push({
      title: 'Discovery & Origin',
      content: discoveryText,
      tag: selectedAsteroid.category ? selectedAsteroid.category : 'Near-Earth Object'
    });

    let sizeText = `Estimated diameter between ${Math.round(minDiaMeters)} and ${Math.round(maxDiaMeters)} meters (${Math.round(minDiaMeters * 3.28)}–${Math.round(maxDiaMeters * 3.28)} ft).`;
    if (avgDiaMeters > 0) {
      sizeText += ` Comparable in scale to ${sizeComparison}.`;
    }
    list.push({
      title: 'Physical Size',
      content: sizeText,
      tag: `${avgDiaMeters > 0 ? avgDiaMeters : '—'} m avg`
    });

    if (selectedAsteroid.missionDescription || selectedAsteroid.missionName) {
      list.push({
        title: selectedAsteroid.missionName || 'Spacecraft Exploration',
        content: selectedAsteroid.missionDescription || 'Target of dedicated planetary defense and exploration missions.',
        tag: 'Mission Target'
      });
    }

    const hazardText = isHazardous
      ? 'Classified as a Potentially Hazardous Asteroid (PHA) due to its size (>140m) and an orbit bringing it within 0.05 AU (7.48 million km) of Earth.'
      : 'Currently classified as non-hazardous with zero significant Earth impact probability over the next 100+ years.';
    list.push({
      title: 'Planetary Defense',
      content: hazardText,
      tag: isHazardous ? 'PHA Alert' : 'Nominal Safe'
    });

    return list;
  }, [selectedAsteroid, orbitalData, minDiaMeters, maxDiaMeters, avgDiaMeters, sizeComparison, isHazardous]);

  if (!selectedAsteroid) return null;

  const handlePrevSlide = () => {
    soundFx.playBlip(650);
    setSlideIndex((prev) => (prev > 0 ? prev - 1 : slides.length - 1));
  };

  const handleNextSlide = () => {
    soundFx.playBlip(650);
    setSlideIndex((prev) => (prev < slides.length - 1 ? prev + 1 : 0));
  };

  const handleWatchToggle = async () => {
    soundFx.playBlip(800);
    await toggleWatchlist({
      asteroidId: selectedAsteroid.id,
      asteroidName: selectedAsteroid.name,
      closeApproachDate: approach?.close_approach_date || '',
      isHazardous,
      missDistanceKm: missKm,
      missDistanceLunar: parseFloat(approach?.miss_distance?.lunar || '0'),
      estimatedDiameterMaxM: maxDiaMeters,
      velocityKms: velKms
    });
  };

  return (
    <motion.div
      key={selectedAsteroid.id}
      initial={{ opacity: 0, x: -18, scale: 0.98 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: -18, scale: 0.98 }}
      transition={{ type: 'spring', damping: 28, stiffness: 280 }}
      className="pointer-events-auto w-full sm:w-[360px] max-h-[54dvh] md:max-h-full flex flex-col min-h-0"
    >
      {/* Breadcrumb Back Pill */}
      <motion.button
        whileHover={{ x: -2 }}
        whileTap={{ scale: 0.96 }}
        onClick={resetCamera}
        className="self-start flex items-center gap-1.5 px-3 py-1.5 mb-2 rounded-full hud-panel text-slate-300 hover:text-white text-xs font-medium transition-colors group shrink-0"
      >
        <ChevronLeft className="w-3.5 h-3.5 text-sky-400 group-hover:-translate-x-0.5 transition-transform" />
        <span>All asteroids</span>
      </motion.button>

      {/* Main Dossier Card */}
      <SpotlightPanel
        hazard={isHazardous}
        className="rounded-2xl p-4 sm:p-5 text-white relative flex flex-col min-h-0 overflow-hidden"
      >
        {/* Top Accent Hairline */}
        <div
          className={`absolute top-0 left-6 right-6 h-px ${isHazardous
              ? 'bg-gradient-to-r from-transparent via-rose-400/70 to-transparent'
              : 'bg-gradient-to-r from-transparent via-sky-400/60 to-transparent'
            }`}
        />

        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center border shrink-0 ${isHazardous
                  ? 'bg-rose-500/10 border-rose-400/30 text-rose-400'
                  : 'bg-sky-500/10 border-sky-400/25 text-sky-300'
                }`}
            >
              <Orbit className="w-4 h-4" />
            </div>

            <div className="min-w-0">
              <h2 className="text-lg font-bold text-white leading-tight truncate">
                {selectedAsteroid.name.replace(/[()]/g, '')}
              </h2>
              <div className="flex items-center gap-2 mt-0.5 text-[11px] font-mono-hud text-slate-400">
                <span>ID {selectedAsteroid.id}</span>
                <span className="text-slate-600">·</span>
                {isHazardous ? (
                  <span className="text-rose-400 flex items-center gap-1 font-medium font-sans-hud">
                    <ShieldAlert className="w-3 h-3" />
                    Hazardous
                  </span>
                ) : (
                  <span className="text-emerald-400 flex items-center gap-1 font-medium font-sans-hud">
                    <ShieldCheck className="w-3 h-3" />
                    Nominal
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={() => selectAsteroid(null)}
            title="Close dossier"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Vital Telemetry Strip */}
        <div className="hud-bento-grid grid-cols-3 mb-3 shrink-0">
          <div className="hud-bento-cell !py-2 !px-2.5">
            <span className="hud-label block">Diameter</span>
            <span className="text-xs font-semibold text-white font-mono-hud mt-0.5 block">
              ~{avgDiaMeters > 0 ? `${avgDiaMeters} m` : '—'}
            </span>
          </div>
          <div className="hud-bento-cell !py-2 !px-2.5">
            <span className="hud-label block">Miss Dist</span>
            <span className="text-xs font-semibold text-amber-300 font-mono-hud mt-0.5 block">
              {approach ? missDistances.ldStr : '—'}
            </span>
          </div>
          <div className="hud-bento-cell !py-2 !px-2.5">
            <span className="hud-label block">Velocity</span>
            <span className="text-xs font-semibold text-sky-300 font-mono-hud mt-0.5 block">
              {approach ? velocities.kmS : '—'}
            </span>
          </div>
        </div>

        {/* Segmented Tab Bar */}
        <div className="grid grid-cols-4 gap-0.5 p-0.5 rounded-xl bg-white/[0.035] border border-white/[0.06] text-[11px] mb-3 shrink-0">
          {(
            [
              { id: 'stats', label: 'Overview' },
              { id: 'orbit', label: 'Orbit' },
              { id: 'approach', label: 'Approach' },
              { id: 'model', label: '3D Model' }
            ] as const
          ).map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  soundFx.playBlip(700);
                  setActiveTab(tab.id);
                }}
                className={`relative py-1.5 rounded-lg font-medium transition-colors text-center ${
                  isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeAsteroidTabPill"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-white/[0.11] border border-white/[0.14]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Tab Body */}
        <div className="flex-1 overflow-y-auto min-h-0 pr-0.5">
          {activeTab === 'stats' && (
            <div className="space-y-3">
              <AnimatePresence mode="wait">
                <motion.div
                  key={slideIndex}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.16 }}
                  className="min-h-[96px] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-white">
                      {slides[slideIndex]?.title}
                    </h3>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.07] border border-white/10 text-sky-300 font-medium capitalize">
                      {slides[slideIndex]?.tag}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {slides[slideIndex]?.content}
                  </p>
                </motion.div>
              </AnimatePresence>

              {/* Pagination */}
              <div className="flex items-center justify-between pt-2.5 border-t border-white/10">
                <div className="flex items-center gap-1.5">
                  {slides.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        soundFx.playBlip(650);
                        setSlideIndex(i);
                      }}
                      className={`h-1.5 rounded-full transition-all ${slideIndex === i ? 'w-5 bg-sky-400' : 'w-1.5 bg-white/20 hover:bg-white/40'
                        }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={handlePrevSlide}
                    className="w-7 h-7 rounded-full flex items-center justify-center bg-white/[0.05] hover:bg-white/[0.12] text-slate-300 hover:text-white border border-white/10 transition-colors"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={handleNextSlide}
                    className="w-7 h-7 rounded-full flex items-center justify-center bg-white/[0.05] hover:bg-white/[0.12] text-slate-300 hover:text-white border border-white/10 transition-colors"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'orbit' && (
            <div className="space-y-2.5">
              <div className="hud-bento-grid grid-cols-2">
                <div className="hud-bento-cell">
                  <span className="hud-label block">Semi-Major Axis</span>
                  <span className="text-sm font-semibold text-sky-300 font-mono-hud mt-0.5 block">
                    {orbitalData?.semi_major_axis ? `${parseFloat(orbitalData.semi_major_axis).toFixed(3)} AU` : '1.150 AU'}
                  </span>
                </div>

                <div className="hud-bento-cell">
                  <span className="hud-label block">Eccentricity</span>
                  <span className="text-sm font-semibold text-amber-300 font-mono-hud mt-0.5 block">
                    {orbitalData?.eccentricity ? parseFloat(orbitalData.eccentricity).toFixed(3) : '0.191'}
                  </span>
                </div>

                <div className="hud-bento-cell">
                  <span className="hud-label block">Inclination</span>
                  <span className="text-sm font-semibold text-white font-mono-hud mt-0.5 block">
                    {orbitalData?.inclination ? `${parseFloat(orbitalData.inclination).toFixed(2)}°` : '3.33°'}
                  </span>
                </div>

                <div className="hud-bento-cell">
                  <span className="hud-label block">Orbital Period</span>
                  <span className="text-sm font-semibold text-white font-mono-hud mt-0.5 block">
                    {orbitalData?.orbital_period ? `${Math.round(parseFloat(orbitalData.orbital_period))} d` : '323 d'}
                  </span>
                </div>
              </div>

              <div className="px-3 py-2 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-between text-xs">
                <span className="hud-label">Perihelion / Aphelion</span>
                <span className="font-semibold text-white font-mono-hud">
                  {orbitalData?.perihelion_distance ? parseFloat(orbitalData.perihelion_distance).toFixed(2) : '0.75'} /{' '}
                  {orbitalData?.aphelion_distance ? parseFloat(orbitalData.aphelion_distance).toFixed(2) : '1.10'} AU
                </span>
              </div>
            </div>
          )}

          {activeTab === 'approach' && (
            <div className="space-y-2.5 text-xs">
              {!approach ? (
                <div className="p-4 rounded-xl hud-subcard text-center text-xs text-slate-400">
                  No verified flyby data for this object.
                </div>
              ) : (
                <>
                  <div className="p-3 rounded-xl hud-subcard space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-400 flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-sky-400" />
                        Flyby Date
                      </span>
                      <span className="font-semibold text-white font-mono-hud">
                        {approach.close_approach_date}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-400 flex items-center gap-2">
                        <Activity className="w-3.5 h-3.5 text-sky-400" />
                        Miss Distance
                      </span>
                      <span className="font-semibold text-amber-300 font-mono-hud text-right">
                        {missDistances.ldStr}{' '}
                        <span className="text-slate-400 text-[11px] font-normal">({missDistances.kmStr})</span>
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-400 flex items-center gap-2">
                        <Compass className="w-3.5 h-3.5 text-sky-400" />
                        Relative Speed
                      </span>
                      <span className="font-semibold text-sky-300 font-mono-hud text-right">
                        {velocities.kmS}{' '}
                        <span className="text-slate-400 text-[11px] font-normal">({velocities.kmH})</span>
                      </span>
                    </div>
                  </div>

                  {/* Earth-Moon Proximity Visual Scale */}
                  {(() => {
                    const missLd = missKm > 0 ? missKm / 384400 : 1;
                    const scaleMaxLd = Math.max(2, missLd * 1.15);
                    const moonPct = Math.min(95, (1 / scaleMaxLd) * 100);
                    const astPct = Math.min(98, Math.max(4, (missLd / scaleMaxLd) * 100));

                    return (
                      <div className="p-3 rounded-xl hud-subcard space-y-2">
                        <div className="flex items-center justify-between text-[11px] text-slate-400">
                          <span>Earth–Moon Proximity Scale</span>
                          <span className="font-mono-hud text-slate-200">{missLd.toFixed(2)} LD</span>
                        </div>
                        <div className="relative h-5 flex items-center">
                          <div className="w-full h-1 rounded-full bg-white/10" />
                          {/* Earth Marker */}
                          <div
                            className="absolute left-0 w-2.5 h-2.5 rounded-full bg-sky-400 border border-[#02050d]"
                            title="Earth (0 LD)"
                          />
                          {/* Moon Marker (1.0 LD) */}
                          <div
                            className="absolute -translate-x-1/2 w-2 h-2 rounded-full bg-slate-300 border border-[#02050d]"
                            style={{ left: `${moonPct}%` }}
                            title="Moon Orbit (1.0 LD)"
                          />
                          {/* Asteroid Marker */}
                          <div
                            className={`absolute -translate-x-1/2 w-2.5 h-2.5 rounded-full border border-[#02050d] ${isHazardous ? 'bg-rose-400 shadow-[0_0_8px_#f43f5e]' : 'bg-amber-300 shadow-[0_0_8px_#fbbf24]'
                              }`}
                            style={{ left: `${astPct}%` }}
                            title={`Flyby at ${missLd.toFixed(2)} LD`}
                          />
                        </div>
                        <div className="flex justify-between text-[10px] font-mono-hud text-slate-500">
                          <span>Earth (0)</span>
                          <span>Moon (1.0 LD)</span>
                          <span>{scaleMaxLd.toFixed(1)} LD</span>
                        </div>
                      </div>
                    );
                  })()}
                </>
              )}
            </div>
          )}

          {activeTab === 'model' && (
            <div className="space-y-2.5">
              <ProceduralAsteroid3D
                size={proceduralProps.size}
                roughness={proceduralProps.roughness}
                craters={proceduralProps.craters}
                elongation={proceduralProps.elongation}
                seed={proceduralProps.seed}
              />
              <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
                <span>Est. size: <strong className="text-slate-200 font-mono-hud">{avgDiaMeters} m</strong></span>
                <span>Abs. mag: <strong className="text-slate-200 font-mono-hud">H {selectedAsteroid.absolute_magnitude_h?.toFixed(1) ?? '—'}</strong></span>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Actions */}
        <div className="flex items-center gap-2 pt-3.5 mt-3.5 border-t border-white/10 shrink-0">
          <button
            onClick={handleWatchToggle}
            className={`flex-1 py-2 px-3 rounded-xl flex items-center justify-center gap-2 text-xs font-medium transition-all border ${isWatched
                ? 'hud-btn-primary'
                : 'hud-btn'
              }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isWatched ? 'fill-current' : ''}`} />
            <span>{isWatched ? 'On Watchlist' : 'Add to Watchlist'}</span>
          </button>

          <button
            onClick={() => {
              soundFx.playBlip(750);
              openSizeModal();
            }}
            title="Compare size against landmarks"
            className="p-2 rounded-xl hud-btn"
          >
            <Ruler className="w-4 h-4" />
          </button>

          {selectedAsteroid.nasa_jpl_url && (
            <a
              href={selectedAsteroid.nasa_jpl_url}
              target="_blank"
              rel="noopener noreferrer"
              title="Open NASA JPL Small-Body Database"
              className="p-2 rounded-xl hud-btn"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>
      </SpotlightPanel>
    </motion.div>
  );
};
