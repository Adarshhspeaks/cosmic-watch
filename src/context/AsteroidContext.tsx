import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import type { AsteroidWithOrbit, TelemetryStats, AsteroidCategory } from '../types/asteroid';
import type { CelestialBodyData, MoonDef } from '../services/celestialData';
import { CELESTIAL_BODIES } from '../services/celestialData';
import { fetchNeoWsFeed } from '../services/nasaApi';
import { soundFx } from '../services/soundEffects';
import { getPlanetPosition, getEarthPositionAtDays, PLANETS } from '../services/orbitMath';

export interface HoveredTargetInfo {
  name: string;
  subtitle: string;
  color: string;
  isHazardous?: boolean;
}

interface AsteroidContextType {
  asteroids: AsteroidWithOrbit[];
  filteredAsteroids: AsteroidWithOrbit[];
  closeApproaches: AsteroidWithOrbit[];
  selectedAsteroid: AsteroidWithOrbit | null;
  hoveredAsteroid: AsteroidWithOrbit | null;
  hoveredTarget: HoveredTargetInfo | null;
  selectedCelestialBody: CelestialBodyData | null;
  selectedMoon: MoonDef | null;
  loading: boolean;
  isFallback: boolean;
  error?: string;
  searchQuery: string;
  selectedCategory: AsteroidCategory;
  hazardousOnly: boolean;
  diameterMinMeters: number;
  timeSpeed: number;
  simulationDays: number;
  currentSimulatedDate: Date;
  viewMode: 'solar' | 'earth';
  cameraTarget: [number, number, number] | null;
  cameraLookAt: [number, number, number] | null;
  targetFocusName: string | null;
  telemetryStats: TelemetryStats;
  isSizeModalOpen: boolean;
  showOrbits: boolean;
  showMoonOrbits: boolean;
  showAsteroidBelt: boolean;
  showLabels: boolean;
  showGrid: boolean;
  activeDateRange: { start: string; end: string };
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (cat: AsteroidCategory) => void;
  setHazardousOnly: (val: boolean) => void;
  setDiameterMinMeters: (val: number) => void;
  setTimeSpeed: (speed: number) => void;
  setSimulationDays: (days: number) => void;
  setViewMode: (mode: 'solar' | 'earth') => void;
  setShowOrbits: (show: boolean) => void;
  setShowMoonOrbits: (show: boolean) => void;
  setShowAsteroidBelt: (show: boolean) => void;
  setShowLabels: (show: boolean) => void;
  setShowGrid: (show: boolean) => void;
  setHoveredAsteroid: (neo: AsteroidWithOrbit | null) => void;
  setHoveredTarget: (target: HoveredTargetInfo | null) => void;
  selectAsteroid: (neo: AsteroidWithOrbit | null) => void;
  selectCelestialBody: (body: CelestialBodyData | null, pos?: [number, number, number]) => void;
  selectMoon: (moon: MoonDef | null, parentPlanet?: CelestialBodyData, pos?: [number, number, number]) => void;
  lastSyncTime: Date;
  focusOnAsteroid: (asteroidId: string) => void;
  focusOnEarth: (pos?: [number, number, number]) => void;
  focusOnEarthSatellites: () => void;
  focusOnSun: () => void;
  focusOnPlanetPosition: (name: string, pos: [number, number, number]) => void;
  focusOnCelestialBody: (bodyId: string) => void;
  resetCamera: () => void;
  refreshData: (start?: string, end?: string) => Promise<void>;
  openSizeModal: () => void;
  closeSizeModal: () => void;
}

const AsteroidContext = createContext<AsteroidContextType | undefined>(undefined);

export const AsteroidProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [asteroids, setAsteroids] = useState<AsteroidWithOrbit[]>([]);
  const [selectedAsteroid, setSelectedAsteroid] = useState<AsteroidWithOrbit | null>(null);
  const [hoveredAsteroid, setHoveredAsteroid] = useState<AsteroidWithOrbit | null>(null);
  const [hoveredBodyTarget, setHoveredBodyTarget] = useState<HoveredTargetInfo | null>(null);
  const [selectedCelestialBody, setSelectedCelestialBody] = useState<CelestialBodyData | null>(null);
  const [selectedMoon, setSelectedMoon] = useState<MoonDef | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFallback, setIsFallback] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  const [lastSyncTime, setLastSyncTime] = useState<Date>(new Date());

  // Filters & Categories
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<AsteroidCategory>('all');
  const [hazardousOnly, setHazardousOnly] = useState(false);
  const [diameterMinMeters, setDiameterMinMeters] = useState(0);

  // Time Scrubbing & Playback
  const [timeSpeed, setTimeSpeed] = useState(1);
  const [simulationDays, setSimulationDays] = useState(0);

  // Visual Toggles
  const [showOrbits, setShowOrbits] = useState(true);
  const [showMoonOrbits, setShowMoonOrbits] = useState(true);
  const [showAsteroidBelt, setShowAsteroidBelt] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [showGrid, setShowGrid] = useState(false);
  const [activeDateRange, setActiveDateRange] = useState<{ start: string; end: string }>(() => {
    const start = new Date().toISOString().split('T')[0];
    const end = new Date(Date.now() + 6 * 86400000).toISOString().split('T')[0];
    return { start, end };
  });

  // Modals & Camera Controls
  const [viewMode, setViewMode] = useState<'solar' | 'earth'>('solar');
  const [isSizeModalOpen, setIsSizeModalOpen] = useState(false);

  const [cameraTarget, setCameraTarget] = useState<[number, number, number] | null>(null);
  const [cameraLookAt, setCameraLookAt] = useState<[number, number, number] | null>(null);
  const [targetFocusName, setTargetFocusName] = useState<string | null>('Solar System Overview');

  // Animation Loop for Time Progression
  useEffect(() => {
    let animationFrameId: number;
    let lastTime = performance.now();

    const loop = (currentTime: number) => {
      const delta = (currentTime - lastTime) / 1000;
      lastTime = currentTime;

      if (timeSpeed !== 0) {
        // 1 second real-time = 0.25 simulated days at 1x speed
        setSimulationDays((prev) => prev + delta * 0.25 * timeSpeed);
      }

      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [timeSpeed]);

  // Compute Current Simulated Date
  const currentSimulatedDate = useMemo(() => {
    return new Date(Date.now() + simulationDays * 86400000);
  }, [simulationDays]);

  // Load NASA Asteroid Data with live auto-sync & cache updating
  const loadData = useCallback(async (start?: string, end?: string, showSpinner = true) => {
    if (showSpinner) setLoading(true);
    setError(undefined);
    const targetStart = start || activeDateRange.start;
    const targetEnd = end || activeDateRange.end;
    if (start && end) {
      setActiveDateRange({ start, end });
    }
    try {
      const res = await fetchNeoWsFeed(targetStart, targetEnd);
      setAsteroids((prev) => {
        // If user explicitly picked a custom date range, keep curated famous/mission objects and blend the new window
        const basePrev = start && end
          ? prev.filter((a) => a.category === 'famous' || a.category === 'missions')
          : prev;
        const existingMap = new Map(basePrev.map((a) => [a.id, a]));
        res.asteroids.forEach((neo) => {
          existingMap.set(neo.id, neo);
        });
        return Array.from(existingMap.values());
      });
      setIsFallback(res.isFallback);
      setLastSyncTime(new Date());
      if (res.error) setError(res.error);
    } catch (err: unknown) {
      console.error('Asteroid fetch error:', err);
      setIsFallback(true);
      setError(err instanceof Error ? err.message : 'Failed to fetch asteroid data');
    } finally {
      if (showSpinner) setLoading(false);
    }
  }, [activeDateRange.start, activeDateRange.end]);

  // Initial load
  useEffect(() => {
    loadData();
  }, [loadData]);

  // Background Live NASA Auto-Sync: automatically polls NASA feed every 2 minutes
  useEffect(() => {
    const syncInterval = setInterval(() => {
      loadData(undefined, undefined, false);
    }, 120000); // 2 minutes

    return () => clearInterval(syncInterval);
  }, [loadData]);

  // Next 5 Close Approaches ranking
  const closeApproaches = useMemo(() => {
    const sorted = [...asteroids].sort((a, b) => {
      const distA = parseFloat(a.close_approach_data?.[0]?.miss_distance?.kilometers || '999999999');
      const distB = parseFloat(b.close_approach_data?.[0]?.miss_distance?.kilometers || '999999999');
      return distA - distB;
    });
    return sorted.slice(0, 5);
  }, [asteroids]);

  // Filtered Asteroids List based on category, search, and sliders
  const filteredAsteroids = useMemo(() => {
    return asteroids.filter((neo) => {
      // Category filter
      if (selectedCategory === 'approaches') {
        const isClose = closeApproaches.some((ca) => ca.id === neo.id);
        if (!isClose && neo.category !== 'approaches') return false;
      } else if (selectedCategory === 'hazardous') {
        if (!neo.is_potentially_hazardous_asteroid) return false;
      } else if (selectedCategory === 'famous') {
        if (neo.category !== 'famous' && neo.category !== 'missions') return false;
      } else if (selectedCategory === 'missions') {
        if (neo.category !== 'missions') return false;
      }

      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = neo.name.toLowerCase().includes(q);
        const matchesId = neo.id.includes(q) || neo.neo_reference_id?.includes(q);
        if (!matchesName && !matchesId) return false;
      }

      // Explicit Hazardous checkbox
      if (hazardousOnly && !neo.is_potentially_hazardous_asteroid) {
        return false;
      }

      // Diameter filter
      const maxDia = neo.estimated_diameter?.meters?.estimated_diameter_max || 0;
      if (diameterMinMeters > 0 && maxDia < diameterMinMeters) {
        return false;
      }

      return true;
    });
  }, [asteroids, selectedCategory, searchQuery, hazardousOnly, diameterMinMeters, closeApproaches]);

  // Select Asteroid & Camera Lock-on
  const selectAsteroid = useCallback((neo: AsteroidWithOrbit | null) => {
    setSelectedAsteroid(neo);
    if (neo) {
      setSelectedCelestialBody(null);
      setSelectedMoon(null);
      if (neo.is_potentially_hazardous_asteroid) {
        soundFx.playHazardAlert();
      } else {
        soundFx.playLockOn();
      }

      const curPos = neo.computedOrbit?.currentPosition || [15, 0, 15];
      // Frame asteroid on the right side of the screen matching NASA Eyes on Asteroids
      setCameraLookAt([curPos[0] - 0.35, curPos[1], curPos[2]]);
      setCameraTarget([curPos[0] + 1.25, curPos[1] + 0.3, curPos[2] + 1.6]);
      setTargetFocusName(neo.name);
    }
  }, []);

  // Select Celestial Body (Planet / Star / Belt Object)
  const selectCelestialBody = useCallback(
    (body: CelestialBodyData | null, pos?: [number, number, number]) => {
      setSelectedCelestialBody(body);
      setSelectedMoon(null);
      if (body) {
        setSelectedAsteroid(null);
        soundFx.playLockOn();
        setTargetFocusName(body.name);

        let targetPos = pos;
        if (!targetPos) {
          if (body.id === 'sun') {
            targetPos = [0, 0, 0];
          } else {
            const planetDef = PLANETS.find((p) => p.id === body.id);
            targetPos = planetDef ? getPlanetPosition(planetDef, simulationDays) : [0, 0, 0];
          }
        }

        const distMultiplier = body.radiusScene ? body.radiusScene * 3.8 + 2.5 : 6;
        setCameraLookAt(targetPos);
        setCameraTarget([targetPos[0] + distMultiplier * 0.8, targetPos[1] + distMultiplier * 0.45, targetPos[2] + distMultiplier]);
      }
    },
    [simulationDays]
  );

  // Select Moon
  const selectMoon = useCallback(
    (moon: MoonDef | null, parentPlanet?: CelestialBodyData, pos?: [number, number, number]) => {
      setSelectedMoon(moon);
      if (moon && parentPlanet) {
        setSelectedAsteroid(null);
        setSelectedCelestialBody(parentPlanet);
        soundFx.playLockOn();
        setTargetFocusName(`${moon.name} (${parentPlanet.name})`);

        if (pos) {
          setCameraLookAt(pos);
          setCameraTarget([pos[0] + 1.6, pos[1] + 0.9, pos[2] + 1.8]);
        } else {
          const planetDef = PLANETS.find((p) => p.id === parentPlanet.id);
          const parentPos: [number, number, number] = planetDef ? getPlanetPosition(planetDef, simulationDays) : [0, 0, 0];
          const dist = parentPlanet.radiusScene ? parentPlanet.radiusScene * 3.8 + 2.5 : 6;
          setCameraLookAt(parentPos);
          setCameraTarget([parentPos[0] + dist * 0.8, parentPos[1] + dist * 0.45, parentPos[2] + dist]);
        }
      }
    },
    [simulationDays]
  );

  const focusOnAsteroid = useCallback(
    (asteroidId: string) => {
      const found = asteroids.find((a) => a.id === asteroidId);
      if (found) {
        selectAsteroid(found);
      }
    },
    [asteroids, selectAsteroid]
  );

  const focusOnEarth = useCallback(
    (pos?: [number, number, number]) => {
      const earthBody = CELESTIAL_BODIES.earth;
      selectCelestialBody(earthBody, pos);
    },
    [selectCelestialBody]
  );

  const focusOnEarthSatellites = useCallback(() => {
    const earthPos = getEarthPositionAtDays(simulationDays);
    setSelectedAsteroid(null);
    setSelectedCelestialBody(null);
    setSelectedMoon(null);
    setTargetFocusName('Earth Satellites');
    setCameraLookAt(earthPos);
    setCameraTarget([earthPos[0] + 1.85, earthPos[1] + 1.05, earthPos[2] + 2.35]);
    soundFx.playLockOn();
  }, [simulationDays]);

  const focusOnSun = useCallback(() => {
    const sunBody = CELESTIAL_BODIES.sun;
    selectCelestialBody(sunBody, [0, 0, 0]);
  }, [selectCelestialBody]);

  const focusOnPlanetPosition = useCallback(
    (name: string, pos: [number, number, number]) => {
      const body = Object.values(CELESTIAL_BODIES).find((b) => b.name.toLowerCase().includes(name.toLowerCase()));
      if (body) {
        selectCelestialBody(body, pos);
      } else {
        setSelectedAsteroid(null);
        setCameraLookAt(pos);
        setCameraTarget([pos[0] + 5, pos[1] + 3, pos[2] + 6]);
        setTargetFocusName(name);
        soundFx.playLockOn();
      }
    },
    [selectCelestialBody]
  );

  const focusOnCelestialBody = useCallback(
    (bodyId: string) => {
      const body = CELESTIAL_BODIES[bodyId];
      if (body) {
        selectCelestialBody(body);
      }
    },
    [selectCelestialBody]
  );

  const resetCamera = useCallback(() => {
    setSelectedAsteroid(null);
    setSelectedCelestialBody(null);
    setSelectedMoon(null);
    setCameraLookAt([0, 0, 0]);
    setCameraTarget([0, 58, 88]);
    setTargetFocusName('Solar System Overview');
    soundFx.playBlip(600, 0.05);
  }, []);

  // Calculate Telemetry Summary Stats
  const telemetryStats = useMemo<TelemetryStats>(() => {
    if (asteroids.length === 0) {
      return {
        totalCount: 0,
        hazardousCount: 0,
        closestDistanceKm: 0,
        closestDistanceLD: 0,
        closestAsteroidName: 'N/A',
        fastestSpeedKmh: 0,
        fastestAsteroidName: 'N/A',
        largestDiameterM: 0,
        largestAsteroidName: 'N/A'
      };
    }

    let hazardousCount = 0;
    let closestDistanceKm = Infinity;
    let closestAsteroidName = '';
    let fastestSpeedKmh = 0;
    let fastestAsteroidName = '';
    let largestDiameterM = 0;
    let largestAsteroidName = '';

    asteroids.forEach((neo) => {
      if (neo.is_potentially_hazardous_asteroid) hazardousCount++;

      const approach = neo.close_approach_data?.[0];
      if (approach) {
        const distKm = parseFloat(approach.miss_distance?.kilometers || 'Infinity');
        if (distKm < closestDistanceKm) {
          closestDistanceKm = distKm;
          closestAsteroidName = neo.name;
        }

        const speedKmh = parseFloat(approach.relative_velocity?.kilometers_per_hour || '0');
        if (speedKmh > fastestSpeedKmh) {
          fastestSpeedKmh = speedKmh;
          fastestAsteroidName = neo.name;
        }
      }

      const diaM = neo.estimated_diameter?.meters?.estimated_diameter_max || 0;
      if (diaM > largestDiameterM) {
        largestDiameterM = diaM;
        largestAsteroidName = neo.name;
      }
    });

    return {
      totalCount: asteroids.length,
      hazardousCount,
      closestDistanceKm: closestDistanceKm === Infinity ? 0 : closestDistanceKm,
      closestDistanceLD: closestDistanceKm === Infinity ? 0 : closestDistanceKm / 384400,
      closestAsteroidName,
      fastestSpeedKmh,
      fastestAsteroidName,
      largestDiameterM,
      largestAsteroidName
    };
  }, [asteroids]);

  const hoveredTarget = useMemo<HoveredTargetInfo | null>(() => {
    if (hoveredAsteroid) {
      const missLd = hoveredAsteroid.close_approach_data?.[0]?.miss_distance?.lunar;
      const dia = Math.round(hoveredAsteroid.estimated_diameter?.meters?.estimated_diameter_max || 0);
      return {
        name: hoveredAsteroid.name.replace(/[()]/g, ''),
        subtitle: `~${dia}m${missLd ? ` · ${parseFloat(missLd).toFixed(1)} LD` : ''}`,
        color: hoveredAsteroid.is_potentially_hazardous_asteroid ? '#fb7185' : '#38bdf8',
        isHazardous: hoveredAsteroid.is_potentially_hazardous_asteroid
      };
    }
    return hoveredBodyTarget;
  }, [hoveredAsteroid, hoveredBodyTarget]);

  return (
    <AsteroidContext.Provider
      value={{
        asteroids,
        filteredAsteroids,
        closeApproaches,
        selectedAsteroid,
        hoveredAsteroid,
        hoveredTarget,
        selectedCelestialBody,
        selectedMoon,
        loading,
        isFallback,
        error,
        lastSyncTime,
        searchQuery,
        selectedCategory,
        hazardousOnly,
        diameterMinMeters,
        timeSpeed,
        simulationDays,
        currentSimulatedDate,
        viewMode,
        cameraTarget,
        cameraLookAt,
        targetFocusName,
        telemetryStats,
        isSizeModalOpen,
        showOrbits,
        showMoonOrbits,
        showAsteroidBelt,
        showLabels,
        showGrid,
        activeDateRange,
        setSearchQuery,
        setSelectedCategory,
        setHazardousOnly,
        setDiameterMinMeters,
        setTimeSpeed,
        setSimulationDays,
        setViewMode,
        setShowOrbits,
        setShowMoonOrbits,
        setShowAsteroidBelt,
        setShowLabels,
        setShowGrid,
        setHoveredAsteroid,
        setHoveredTarget: setHoveredBodyTarget,
        selectAsteroid,
        selectCelestialBody,
        selectMoon,
        focusOnAsteroid,
        focusOnEarth,
        focusOnEarthSatellites,
        focusOnSun,
        focusOnPlanetPosition,
        focusOnCelestialBody,
        resetCamera,
        refreshData: loadData,
        openSizeModal: () => setIsSizeModalOpen(true),
        closeSizeModal: () => setIsSizeModalOpen(false)
      }}
    >
      {children}
    </AsteroidContext.Provider>
  );
};

export const useAsteroid = () => {
  const context = useContext(AsteroidContext);
  if (!context) {
    throw new Error('useAsteroid must be used within an AsteroidProvider');
  }
  return context;
};
