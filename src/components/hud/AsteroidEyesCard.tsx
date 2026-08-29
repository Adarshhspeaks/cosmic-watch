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
  Compass
} from 'lucide-react';
import { useAsteroid } from '../../context/AsteroidContext';
import { useAuth } from '../../context/AuthContext';
import { formatDistance, formatVelocity } from '../../services/orbitMath';
import { soundFx } from '../../services/soundEffects';

export const AsteroidEyesCard: React.FC = () => {
  const {
    selectedAsteroid,
    selectAsteroid,
    resetCamera,
    openSizeModal
  } = useAsteroid();

  const { toggleWatchlist, isAsteroidWatchlisted } = useAuth();

  const [activeTab, setActiveTab] = useState<'stats' | 'orbit' | 'approach'>('stats');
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

  // Size comparison benchmark
  let sizeComparison = '~10m (Bus Scale)';
  if (avgDiaMeters > 2000) sizeComparison = '>2 km (Mountain Peak)';
  else if (avgDiaMeters > 800) sizeComparison = '~800m (Burj Khalifa Scale)';
  else if (avgDiaMeters > 300) sizeComparison = '~300m (Eiffel Tower Scale)';
  else if (avgDiaMeters > 90) sizeComparison = '~93m (Statue of Liberty Scale)';
  else if (avgDiaMeters > 50) sizeComparison = '~70m (Boeing 747 Scale)';

  // Build storytelling slides for "Essential stats" tab (NASA Eyes on Asteroids style)
  const slides = useMemo(() => {
    if (!selectedAsteroid) return [];
    const list = [];

    // Slide 1: Discovery & Mission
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
      tag: selectedAsteroid.category ? selectedAsteroid.category.toUpperCase() : 'NEAR-EARTH OBJECT'
    });

    // Slide 2: Physical Size & Dimensions
    let sizeText = `Estimated diameter between ${Math.round(minDiaMeters)} and ${Math.round(maxDiaMeters)} meters (${Math.round(minDiaMeters * 3.28)}–${Math.round(maxDiaMeters * 3.28)} ft).`;
    if (avgDiaMeters > 0) {
      sizeText += ` This object is comparable in size to ${sizeComparison}.`;
    }
    list.push({
      title: 'Physical Size & Geometry',
      content: sizeText,
      tag: `${avgDiaMeters > 0 ? avgDiaMeters : '—'} METERS`
    });

    // Slide 3: Mission & Exploration
    if (selectedAsteroid.missionDescription || selectedAsteroid.missionName) {
      list.push({
        title: selectedAsteroid.missionName || 'Spacecraft Exploration',
        content: selectedAsteroid.missionDescription || 'Target of dedicated planetary defense and exploration missions.',
        tag: 'MISSION TARGET'
      });
    }

    // Slide 4: Planetary Defense & Hazard Status
    let hazardText = isHazardous
      ? 'Classified as a Potentially Hazardous Asteroid (PHA) due to its size (>140m) and its orbit bringing it within 0.05 AU (7.48 million km) of Earth.'
      : 'Currently classified as non-hazardous with zero significant Earth impact probability over the next 100+ years.';
    list.push({
      title: 'Planetary Defense Assessment',
      content: hazardText,
      tag: isHazardous ? 'POTENTIALLY HAZARDOUS' : 'NOMINAL SAFE'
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
      closeApproachDate: approach?.close_approach_date || new Date().toISOString().split('T')[0],
      isHazardous,
      missDistanceKm: missKm,
      missDistanceLunar: parseFloat(approach?.miss_distance?.lunar || '0'),
      estimatedDiameterMaxM: maxDiaMeters,
      velocityKms: velKms
    });
  };

  return (
    <div className="fixed top-16 left-4 z-40 max-w-sm sm:max-w-md w-full pointer-events-auto select-none">
      {/* Top "‹ See all asteroids" Navigation Breadcrumb */}
      <motion.button
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={resetCamera}
        className="flex items-center gap-1.5 px-3.5 py-1.5 mb-3 rounded-full bg-black/70 hover:bg-black/90 text-slate-200 hover:text-white border border-white/15 hover:border-cyan-400/60 backdrop-blur-md text-xs font-space-hud transition-all group shadow-xl"
      >
        <ChevronLeft className="w-4 h-4 text-cyan-400 group-hover:-translate-x-0.5 transition-transform" />
        <span className="font-semibold tracking-wide">See all asteroids</span>
      </motion.button>

      {/* Main NASA Eyes Floating Card */}
      <motion.div
        initial={{ opacity: 0, y: 15, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 15, scale: 0.98 }}
        transition={{ type: 'spring', damping: 25, stiffness: 240 }}
        className="bg-[#080d14]/94 border border-white/15 rounded-2xl backdrop-blur-2xl p-5 shadow-[0_20px_50px_rgba(0,0,0,0.85)] text-white overflow-hidden relative"
      >
        {/* Subtle NASA Ambient Glow Accent */}
        <div
          className={`absolute top-0 left-0 right-0 h-[2px] ${
            isHazardous
              ? 'bg-gradient-to-r from-red-500/0 via-red-500 to-red-500/0'
              : 'bg-gradient-to-r from-cyan-500/0 via-cyan-400 to-cyan-500/0'
          }`}
        />

        {/* Card Header: Hexagon Icon + Asteroid Name + Close Button */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center border shadow-inner ${
                isHazardous
                  ? 'bg-red-950/40 border-red-500/40 text-red-400'
                  : 'bg-cyan-950/40 border-cyan-400/30 text-cyan-300'
              }`}
            >
              <Orbit className="w-5 h-5 animate-spin" style={{ animationDuration: '24s' }} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-white tracking-wide font-display-hud leading-tight">
                {selectedAsteroid.name.replace(/[()]/g, '')}
              </h2>
              <div className="flex items-center gap-2 mt-0.5 text-xs font-mono-hud text-slate-400">
                <span>ID: {selectedAsteroid.id}</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  {isHazardous ? (
                    <span className="text-red-400 flex items-center gap-1 font-semibold">
                      <ShieldAlert className="w-3 h-3 text-red-400" />
                      HAZARDOUS (PHA)
                    </span>
                  ) : (
                    <span className="text-emerald-400 flex items-center gap-1 font-medium">
                      <ShieldCheck className="w-3 h-3" />
                      NON-HAZARDOUS
                    </span>
                  )}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => selectAsteroid(null)}
            title="Deselect Asteroid"
            className="w-7 h-7 rounded-full flex items-center justify-center bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white border border-white/10 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>

        {/* Sub-Navigation Tabs (NASA Eyes style) */}
        <div className="flex items-center gap-6 border-b border-white/10 text-xs font-space-hud pb-2.5 mb-4">
          <button
            onClick={() => {
              soundFx.playBlip(700);
              setActiveTab('stats');
            }}
            className={`relative font-semibold tracking-wide transition-colors ${
              activeTab === 'stats' ? 'text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>Essential stats</span>
            {activeTab === 'stats' && (
              <motion.div
                layoutId="activeTabUnderline"
                className="absolute -bottom-[11px] left-0 right-0 h-[2px] bg-cyan-400 shadow-[0_0_8px_#00f0ff]"
              />
            )}
          </button>

          <button
            onClick={() => {
              soundFx.playBlip(700);
              setActiveTab('orbit');
            }}
            className={`relative font-semibold tracking-wide transition-colors ${
              activeTab === 'orbit' ? 'text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>Orbital path</span>
            {activeTab === 'orbit' && (
              <motion.div
                layoutId="activeTabUnderline"
                className="absolute -bottom-[11px] left-0 right-0 h-[2px] bg-cyan-400 shadow-[0_0_8px_#00f0ff]"
              />
            )}
          </button>

          <button
            onClick={() => {
              soundFx.playBlip(700);
              setActiveTab('approach');
            }}
            className={`relative font-semibold tracking-wide transition-colors ${
              activeTab === 'approach' ? 'text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>Close approach</span>
            {activeTab === 'approach' && (
              <motion.div
                layoutId="activeTabUnderline"
                className="absolute -bottom-[11px] left-0 right-0 h-[2px] bg-cyan-400 shadow-[0_0_8px_#00f0ff]"
              />
            )}
          </button>
        </div>

        {/* TAB 1: Essential stats (Carousel Story Slides) */}
        {activeTab === 'stats' && (
          <div className="space-y-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={slideIndex}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.18 }}
                className="min-h-[110px] space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white tracking-wider font-display-hud">
                    {slides[slideIndex]?.title}
                  </h3>
                  <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 font-mono-hud font-semibold">
                    {slides[slideIndex]?.tag}
                  </span>
                </div>
                <p className="text-[13px] text-slate-200 leading-relaxed font-sans-hud font-normal">
                  {slides[slideIndex]?.content}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Dot Pagination Controls (NASA Eyes Style) */}
            <div className="flex items-center justify-between pt-2.5 border-t border-white/10">
              <div className="flex items-center gap-1.5">
                {slides.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      soundFx.playBlip(650);
                      setSlideIndex(i);
                    }}
                    className={`h-2 rounded-full transition-all ${
                      slideIndex === i ? 'w-5 bg-cyan-400 shadow-[0_0_8px_#00f0ff]' : 'w-2 bg-white/25 hover:bg-white/50'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrevSlide}
                  className="w-7 h-7 rounded-full flex items-center justify-center bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white border border-white/10"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleNextSlide}
                  className="w-7 h-7 rounded-full flex items-center justify-center bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white border border-white/10"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Orbital path (Keplerian Elements) */}
        {activeTab === 'orbit' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10">
                <span className="block text-[10px] text-slate-400 uppercase font-space-hud font-bold tracking-wider">SEMI-MAJOR AXIS (a)</span>
                <span className="text-base font-bold text-cyan-300 font-mono-hud mt-0.5 block">
                  {orbitalData?.semi_major_axis ? `${parseFloat(orbitalData.semi_major_axis).toFixed(3)} AU` : '1.15 AU'}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10">
                <span className="block text-[10px] text-slate-400 uppercase font-space-hud font-bold tracking-wider">ECCENTRICITY (e)</span>
                <span className="text-base font-bold text-amber-300 font-mono-hud mt-0.5 block">
                  {orbitalData?.eccentricity ? parseFloat(orbitalData.eccentricity).toFixed(3) : '0.191'}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10">
                <span className="block text-[10px] text-slate-400 uppercase font-space-hud font-bold tracking-wider">INCLINATION (i)</span>
                <span className="text-base font-bold text-slate-100 font-mono-hud mt-0.5 block">
                  {orbitalData?.inclination ? `${parseFloat(orbitalData.inclination).toFixed(2)}°` : '3.33°'}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10">
                <span className="block text-[10px] text-slate-400 uppercase font-space-hud font-bold tracking-wider">ORBITAL PERIOD</span>
                <span className="text-base font-bold text-slate-100 font-mono-hud mt-0.5 block">
                  {orbitalData?.orbital_period ? `${Math.round(parseFloat(orbitalData.orbital_period))} days` : '323 days'}
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-between text-xs font-space-hud">
              <span className="text-slate-400 font-semibold tracking-wide">PERIHELION / APHELION</span>
              <span className="font-bold text-white font-mono-hud text-xs">
                {orbitalData?.perihelion_distance ? parseFloat(orbitalData.perihelion_distance).toFixed(3) : '0.75'} /{' '}
                {orbitalData?.aphelion_distance ? parseFloat(orbitalData.aphelion_distance).toFixed(3) : '1.10'} AU
              </span>
            </div>
          </div>
        )}

        {/* TAB 3: Close approach */}
        {activeTab === 'approach' && (
          <div className="space-y-3">
            <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-slate-300 flex items-center gap-2 font-space-hud text-xs font-semibold">
                  <Calendar className="w-4 h-4 text-cyan-400" />
                  DATE OF FLYBY
                </span>
                <span className="font-bold text-white font-mono-hud text-sm">
                  {approach?.close_approach_date || '2029-04-13'}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-300 flex items-center gap-2 font-space-hud text-xs font-semibold">
                  <Activity className="w-4 h-4 text-cyan-400" />
                  MISS DISTANCE
                </span>
                <span className="font-bold text-amber-300 font-mono-hud text-sm">
                  {missDistances.ldStr} <span className="text-slate-400 text-xs font-normal">({missDistances.kmStr})</span>
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-300 flex items-center gap-2 font-space-hud text-xs font-semibold">
                  <Compass className="w-4 h-4 text-cyan-400" />
                  RELATIVE SPEED
                </span>
                <span className="font-bold text-cyan-300 font-mono-hud text-sm">
                  {velocities.kmS} <span className="text-slate-400 text-xs font-normal">({velocities.kmH})</span>
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Interactive Actions Bar */}
        <div className="flex items-center gap-2 pt-4 mt-3 border-t border-white/10">
          <button
            onClick={handleWatchToggle}
            className={`flex-1 py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 text-xs font-bold font-space-hud tracking-wider transition-all border ${
              isWatched
                ? 'bg-cyan-500/25 text-cyan-300 border-cyan-400 shadow-[0_0_15px_rgba(0,240,255,0.3)]'
                : 'bg-white/10 hover:bg-white/18 text-white border-white/15'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isWatched ? 'fill-cyan-300' : ''}`} />
            <span>{isWatched ? 'ON RADAR' : 'ADD TO RADAR'}</span>
          </button>

          <button
            onClick={() => {
              soundFx.playBlip(750);
              openSizeModal();
            }}
            title="Compare asteroid size against famous landmarks"
            className="p-2.5 rounded-xl bg-white/10 hover:bg-white/18 text-slate-300 hover:text-white border border-white/15"
          >
            <Ruler className="w-4 h-4" />
          </button>

          {selectedAsteroid.nasa_jpl_url && (
            <a
              href={selectedAsteroid.nasa_jpl_url}
              target="_blank"
              rel="noopener noreferrer"
              title="View JPL Small-Body Database Record"
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/18 text-slate-300 hover:text-white border border-white/15"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>
      </motion.div>
    </div>
  );
};
