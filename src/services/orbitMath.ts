import type { OrbitalData, ComputedOrbit } from '../types/asteroid';
import type { MoonDef } from './celestialData';

// Visual scale: 1 AU (Astronomical Unit) in 3D scene units
export const AU_SCALE = 22.0;
// Earth visual radius in scene units
export const EARTH_RADIUS = 0.85;
// Moon orbit distance in scene units
export const MOON_ORBIT_RADIUS = 2.2;

/**
 * Degrees to radians converter
 */
export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export interface PlanetDef {
  id: string;
  name: string;
  semiMajorAxis: number; // in AU (scaled for scene visibility)
  eccentricity: number;
  inclination: number; // in deg
  periodDays: number;
  rotationPeriodHours: number;
  axialTilt: number; // in deg
  meanLongitudeJ2000: number; // L0 in deg at J2000.0
  longitudeOfPerihelion: number; // varpi in deg at J2000.0
  radius: number; // visual scale
  color: string;
  orbitColor: string;
  textureColor: string;
  description: string;
}

export const PLANETS: PlanetDef[] = [
  {
    id: 'mercury',
    name: 'Mercury',
    semiMajorAxis: 0.387,
    eccentricity: 0.2056,
    inclination: 7.0,
    periodDays: 87.97,
    rotationPeriodHours: 1407.6,
    axialTilt: 0.034,
    meanLongitudeJ2000: 252.25084,
    longitudeOfPerihelion: 77.45645,
    radius: 0.42,
    color: '#a8a29e',
    orbitColor: '#78716c',
    textureColor: '#a8a29e',
    description: 'Smallest planet, innermost terrestrial world.'
  },
  {
    id: 'venus',
    name: 'Venus',
    semiMajorAxis: 0.723,
    eccentricity: 0.0067,
    inclination: 3.39,
    periodDays: 224.7,
    rotationPeriodHours: -5832.5,
    axialTilt: 177.3,
    meanLongitudeJ2000: 181.97973,
    longitudeOfPerihelion: 131.53298,
    radius: 0.78,
    color: '#f59e0b',
    orbitColor: '#b45309',
    textureColor: '#eab308',
    description: 'Veiled in thick clouds of sulfuric acid and high heat.'
  },
  {
    id: 'earth',
    name: 'Earth',
    semiMajorAxis: 1.0,
    eccentricity: 0.0167,
    inclination: 0.0,
    periodDays: 365.256,
    rotationPeriodHours: 23.934,
    axialTilt: 23.44,
    meanLongitudeJ2000: 100.46435,
    longitudeOfPerihelion: 102.94719,
    radius: EARTH_RADIUS,
    color: '#00d2ff',
    orbitColor: '#00b4d8',
    textureColor: '#1b4965',
    description: 'Our home planet, cradle of humanity and life.'
  },
  {
    id: 'mars',
    name: 'Mars',
    semiMajorAxis: 1.524,
    eccentricity: 0.0934,
    inclination: 1.85,
    periodDays: 686.98,
    rotationPeriodHours: 24.62,
    axialTilt: 25.19,
    meanLongitudeJ2000: 355.45332,
    longitudeOfPerihelion: 336.04084,
    radius: 0.55,
    color: '#ef4444',
    orbitColor: '#991b1b',
    textureColor: '#dc2626',
    description: 'The Red Planet, home to Olympus Mons and exploration rovers.'
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    semiMajorAxis: 3.2, // scaled for scene coherence
    eccentricity: 0.0489,
    inclination: 1.3,
    periodDays: 4332.6,
    rotationPeriodHours: 9.925,
    axialTilt: 3.13,
    meanLongitudeJ2000: 34.40438,
    longitudeOfPerihelion: 14.75385,
    radius: 1.65,
    color: '#fbbf24',
    orbitColor: '#d97706',
    textureColor: '#f59e0b',
    description: 'Gas giant king guarding the inner asteroid belt.'
  },
  {
    id: 'saturn',
    name: 'Saturn',
    semiMajorAxis: 4.6, // scaled for scene coherence
    eccentricity: 0.0565,
    inclination: 2.49,
    periodDays: 10759.2,
    rotationPeriodHours: 10.656,
    axialTilt: 26.73,
    meanLongitudeJ2000: 49.94432,
    longitudeOfPerihelion: 92.43194,
    radius: 1.38,
    color: '#fde047',
    orbitColor: '#ca8a04',
    textureColor: '#eab308',
    description: 'Jewel of the Solar System with prominent ring system.'
  },
  {
    id: 'uranus',
    name: 'Uranus',
    semiMajorAxis: 6.0, // scaled for scene coherence
    eccentricity: 0.0463,
    inclination: 0.77,
    periodDays: 30685.4,
    rotationPeriodHours: -17.24,
    axialTilt: 97.77,
    meanLongitudeJ2000: 313.23218,
    longitudeOfPerihelion: 170.96424,
    radius: 1.05,
    color: '#38bdf8',
    orbitColor: '#0284c7',
    textureColor: '#38bdf8',
    description: 'Cyan ice giant rotating on its side with vertical rings.'
  },
  {
    id: 'neptune',
    name: 'Neptune',
    semiMajorAxis: 7.4, // scaled for scene coherence
    eccentricity: 0.0086,
    inclination: 1.77,
    periodDays: 60190.0,
    rotationPeriodHours: 16.11,
    axialTilt: 28.32,
    meanLongitudeJ2000: 304.88003,
    longitudeOfPerihelion: 44.97135,
    radius: 1.0,
    color: '#3b82f6',
    orbitColor: '#1d4ed8',
    textureColor: '#2563eb',
    description: 'Deep cobalt ice giant with supersonic winds.'
  },
  {
    id: 'pluto',
    name: 'Pluto',
    semiMajorAxis: 8.8, // scaled for scene coherence
    eccentricity: 0.2488,
    inclination: 17.16,
    periodDays: 90560.0,
    rotationPeriodHours: -153.29,
    axialTilt: 122.53,
    meanLongitudeJ2000: 238.92881,
    longitudeOfPerihelion: 224.06676,
    radius: 0.35,
    color: '#f87171',
    orbitColor: '#b91c1c',
    textureColor: '#ef4444',
    description: 'Binary dwarf planet world with nitrogen heart.'
  }
];

// J2000.0 reference epoch: 2000-01-01 12:00:00 UTC
const J2000_MS = Date.UTC(2000, 0, 1, 12, 0, 0);

/**
 * Calculate planet position in heliocentric coordinates given a day offset from now
 */
export function getPlanetPosition(planet: PlanetDef, daysFromEpoch: number): [number, number, number] {
  const daysSinceJ2000 = (Date.now() - J2000_MS) / 86400000 + daysFromEpoch;
  const meanMotion = (2 * Math.PI) / planet.periodDays;
  const lonPeri = degToRad(planet.longitudeOfPerihelion);
  const meanLongitude = degToRad(planet.meanLongitudeJ2000) + meanMotion * daysSinceJ2000;
  const meanAnomaly = meanLongitude - lonPeri;
  const a = planet.semiMajorAxis * AU_SCALE;
  const e = planet.eccentricity;
  const inc = degToRad(planet.inclination);

  // Keplerian true anomaly approximation
  const trueAnomaly =
    meanAnomaly +
    (2 * e - (e * e * e) / 4) * Math.sin(meanAnomaly) +
    (5 / 4) * e * e * Math.sin(2 * meanAnomaly);
  const r = (a * (1 - e * e)) / (1 + e * Math.cos(trueAnomaly));

  // Heliocentric ecliptic longitude in computeKeplerianOrbit scene axes (+X, +Y, -Z)
  const helioLon = trueAnomaly + lonPeri;
  const x = r * Math.cos(helioLon);
  const z = -r * Math.sin(helioLon) * Math.cos(inc);
  const y = r * Math.sin(helioLon) * Math.sin(inc);

  return [x, y, z];
}

/**
 * Calculate Earth position at a specific day offset
 */
export function getEarthPositionAtDays(daysFromEpoch: number): [number, number, number] {
  const earthDef = PLANETS[2];
  return getPlanetPosition(earthDef, daysFromEpoch);
}

/**
 * Calculate moon relative position around its parent planet
 */
export function getMoonPosition(
  moon: MoonDef,
  daysFromEpoch: number,
  tiltDeg: number = 0
): [number, number, number] {
  const angle = ((daysFromEpoch / moon.periodDays) % 1) * 2 * Math.PI;
  const r = moon.orbitRadius;
  const tiltRad = degToRad(tiltDeg);

  const x = r * Math.cos(angle);
  const z = r * Math.sin(angle) * Math.cos(tiltRad);
  const y = r * Math.sin(angle) * Math.sin(tiltRad);

  return [x, y, z];
}

/**
 * Generate 3D orbit curve points for a planet around the Sun
 */
export function getPlanetOrbitPoints(planet: PlanetDef, numPoints: number = 120): [number, number, number][] {
  const points: [number, number, number][] = [];
  const a = planet.semiMajorAxis * AU_SCALE;
  const e = planet.eccentricity;
  const inc = degToRad(planet.inclination);
  const lonPeri = degToRad(planet.longitudeOfPerihelion);

  for (let i = 0; i <= numPoints; i++) {
    const theta = (i / numPoints) * 2 * Math.PI;
    const r = (a * (1 - e * e)) / (1 + e * Math.cos(theta));
    const helioLon = theta + lonPeri;
    const x = r * Math.cos(helioLon);
    const z = -r * Math.sin(helioLon) * Math.cos(inc);
    const y = r * Math.sin(helioLon) * Math.sin(inc);
    points.push([x, y, z]);
  }
  return points;
}

/**
 * Generate 3D orbit points for a moon around a planet
 */
export function getMoonOrbitPoints(
  moon: MoonDef,
  tiltDeg: number = 0,
  numPoints: number = 64
): [number, number, number][] {
  const points: [number, number, number][] = [];
  const r = moon.orbitRadius;
  const tiltRad = degToRad(tiltDeg);

  for (let i = 0; i <= numPoints; i++) {
    const theta = (i / numPoints) * 2 * Math.PI;
    const x = r * Math.cos(theta);
    const z = r * Math.sin(theta) * Math.cos(tiltRad);
    const y = r * Math.sin(theta) * Math.sin(tiltRad);
    points.push([x, y, z]);
  }
  return points;
}

/**
 * Convert Keplerian orbital parameters into 3D Cartesian point array for rendering the orbit line
 * and compute current asteroid position on the ellipse.
 */
export function computeKeplerianOrbit(
  orbitalData: OrbitalData | undefined,
  isHazardous: boolean,
  anomalyOffset: number = 0,
  numPoints: number = 140
): ComputedOrbit {
  const a = orbitalData ? parseFloat(orbitalData.semi_major_axis) || 1.25 : 1.25;
  const e = orbitalData ? Math.min(Math.max(parseFloat(orbitalData.eccentricity) || 0.18, 0.0), 0.95) : 0.18;
  const i = orbitalData ? degToRad(parseFloat(orbitalData.inclination) || 6.0) : degToRad(6.0);
  const omega = orbitalData ? degToRad(parseFloat(orbitalData.ascending_node_longitude) || 45.0) : degToRad(45.0);
  const w = orbitalData ? degToRad(parseFloat(orbitalData.perihelion_argument) || 30.0) : degToRad(30.0);
  const periodDays = orbitalData ? parseFloat(orbitalData.orbital_period) || 480 : 480;

  const semiMajorScaled = a * AU_SCALE;
  const perihelionDist = a * (1 - e);
  const aphelionDist = a * (1 + e);

  // Euler rotation vectors P and Q
  const Px = Math.cos(omega) * Math.cos(w) - Math.sin(omega) * Math.sin(w) * Math.cos(i);
  const Py = Math.sin(w) * Math.sin(i);
  const Pz = -(Math.sin(omega) * Math.cos(w) + Math.cos(omega) * Math.sin(w) * Math.cos(i));

  const Qx = -Math.cos(omega) * Math.sin(w) - Math.sin(omega) * Math.cos(w) * Math.cos(i);
  const Qy = Math.cos(w) * Math.sin(i);
  const Qz = -(-Math.sin(omega) * Math.sin(w) + Math.cos(omega) * Math.cos(w) * Math.cos(i));

  const points: [number, number, number][] = [];

  for (let step = 0; step <= numPoints; step++) {
    const trueAnomaly = (step / numPoints) * 2 * Math.PI;
    const r = (semiMajorScaled * (1 - e * e)) / (1 + e * Math.cos(trueAnomaly));

    const xOrbital = r * Math.cos(trueAnomaly);
    const yOrbital = r * Math.sin(trueAnomaly);

    const x = xOrbital * Px + yOrbital * Qx;
    const y = xOrbital * Py + yOrbital * Qy;
    const z = xOrbital * Pz + yOrbital * Qz;

    points.push([x, y, z]);
  }

  // Calculate current asteroid position on orbit
  const meanAnomalyDeg = orbitalData ? parseFloat(orbitalData.mean_anomaly) || 0 : 0;
  const currentTrueAnomaly = degToRad(meanAnomalyDeg) + anomalyOffset;
  const currentR = (semiMajorScaled * (1 - e * e)) / (1 + e * Math.cos(currentTrueAnomaly));

  const curXOrb = currentR * Math.cos(currentTrueAnomaly);
  const curYOrb = currentR * Math.sin(currentTrueAnomaly);

  const curX = curXOrb * Px + curYOrb * Qx;
  const curY = curXOrb * Py + curYOrb * Qy;
  const curZ = curXOrb * Pz + curYOrb * Qz;

  return {
    points,
    currentPosition: [curX, curY, curZ],
    semiMajorAxis: a,
    eccentricity: e,
    inclination: parseFloat(orbitalData?.inclination || '6.0'),
    ascendingNode: parseFloat(orbitalData?.ascending_node_longitude || '45.0'),
    perihelionArg: parseFloat(orbitalData?.perihelion_argument || '30.0'),
    periodDays,
    perihelionDist,
    aphelionDist,
    color: isHazardous ? '#ff3366' : '#00f0ff'
  };
}

/**
 * Calculate dynamic distance in km between two 3D positions in scene
 */
export function calculateDistanceKm(
  posA: [number, number, number],
  posB: [number, number, number]
): number {
  const dx = posA[0] - posB[0];
  const dy = posA[1] - posB[1];
  const dz = posA[2] - posB[2];
  const distUnits = Math.sqrt(dx * dx + dy * dy + dz * dz);
  // Convert scene units back to Astronomical Units, then to Kilometers
  const distAU = distUnits / AU_SCALE;
  return distAU * 149597870.7;
}

/**
 * Format large distances into human-readable strings (km, AU, LD)
 */
export function formatDistance(km: number): { kmStr: string; ldStr: string; auStr: string } {
  const kmStr = km.toLocaleString(undefined, { maximumFractionDigits: 0 }) + ' km';
  const ld = km / 384400; // 1 Lunar Distance ~ 384,400 km
  const ldStr = ld.toFixed(2) + ' LD';
  const au = km / 149597870.7; // 1 AU ~ 149.6 million km
  const auStr = au.toFixed(4) + ' AU';

  return { kmStr, ldStr, auStr };
}

/**
 * Format velocity
 */
export function formatVelocity(kmPerSec: number): { kmS: string; kmH: string; mph: string } {
  const kmS = kmPerSec.toFixed(2) + ' km/s';
  const kmH = (kmPerSec * 3600).toLocaleString(undefined, { maximumFractionDigits: 0 }) + ' km/h';
  const mph = (kmPerSec * 2236.94).toLocaleString(undefined, { maximumFractionDigits: 0 }) + ' mph';

  return { kmS, kmH, mph };
}
