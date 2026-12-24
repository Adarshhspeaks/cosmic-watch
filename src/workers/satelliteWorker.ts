import {
  json2satrec,
  propagate,
  gstime,
  eciToGeodetic,
  degreesLat,
  degreesLong,
  type SatRec
} from 'satellite.js';
import type {
  OmmSatelliteRecord,
  OrbitRegime,
  SatelliteLiveState,
  SatelliteWorkerRequest,
  SatelliteWorkerResponse
} from '../types/satellite';

const EARTH_MEAN_RADIUS_KM = 6371.0;

interface CompiledSatellite {
  noradCatId: number;
  meanMotion: number;
  regimeCode: number; // 0 = LEO, 1 = MEO, 2 = GEO, 3 = HEO
  satrec: SatRec;
}

let allCompiled: CompiledSatellite[] = [];
let activeIndices: number[] = [];
let indexByNoradId = new Map<number, number>();
let currentMaxRenderCount = 1200;

function parseNoradId(value: number | string): number {
  if (typeof value === 'number') return Number.isFinite(value) ? Math.trunc(value) : 0;
  const parsed = Number.parseInt(String(value).trim(), 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

function regimeCodeFromOmm(meanMotion: number, eccentricity: number): number {
  if (eccentricity >= 0.25) return 3; // HEO
  if (meanMotion >= 11.25) return 0; // LEO
  if (meanMotion >= 0.9 && meanMotion <= 1.1 && eccentricity < 0.05) return 2; // GEO
  if (meanMotion < 0.9) return 3; // HEO
  return 1; // MEO
}

function regimeLabel(code: number): OrbitRegime {
  if (code === 0) return 'LEO';
  if (code === 1) return 'MEO';
  if (code === 2) return 'GEO';
  return 'HEO';
}

function rebuildLodSelection(selectedNoradId: number | null): void {
  const total = allCompiled.length;
  if (total === 0) {
    activeIndices = [];
    return;
  }

  const cap = Math.max(1, currentMaxRenderCount);
  if (total <= cap) {
    activeIndices = Array.from({ length: total }, (_, i) => i);
    return;
  }

  const selectedIdx = selectedNoradId !== null ? indexByNoradId.get(selectedNoradId) : undefined;
  const chosen = new Set<number>();
  if (selectedIdx !== undefined) {
    chosen.add(selectedIdx);
  }

  const step = total / cap;
  for (let i = 0; i < cap && chosen.size < cap; i++) {
    const idx = Math.min(total - 1, Math.floor(i * step));
    chosen.add(idx);
  }

  activeIndices = Array.from(chosen).sort((a, b) => a - b);
}

function eciToScene(xKm: number, yKm: number, zKm: number, kmToScene: number): [number, number, number] {
  // Align TEME ECI (+Z = North Celestial Pole, +X = Vernal Equinox, +Y = +90E)
  // to right-handed Three.js Y-up Equatorial group (+Y = North, +X = Equinox, -Z = +90E).
  return [xKm * kmToScene, zKm * kmToScene, -yKm * kmToScene];
}

function computeOrbitTrack(
  sat: CompiledSatellite,
  timestampMs: number,
  kmToScene: number
): Float32Array | null {
  const safeMeanMotion = Math.max(0.05, sat.meanMotion);
  const periodMinutes = 1440 / safeMeanMotion;
  // Cap trace duration for very high orbits so sampling remains fast and tight
  const spanMinutes = Math.min(periodMinutes, 24 * 60);
  const segments = 96;
  const track = new Float32Array((segments + 1) * 3);
  let validCount = 0;

  for (let i = 0; i <= segments; i++) {
    const offsetMin = (i / segments - 0.15) * spanMinutes;
    const sampleDate = new Date(timestampMs + offsetMin * 60000);
    const pv = propagate(sat.satrec, sampleDate, { communityDecayCheckEnabled: true });
    if (!pv) continue;

    const [sx, sy, sz] = eciToScene(pv.position.x, pv.position.y, pv.position.z, kmToScene);
    if (!Number.isFinite(sx) || !Number.isFinite(sy) || !Number.isFinite(sz)) continue;

    const base = validCount * 3;
    track[base] = sx;
    track[base + 1] = sy;
    track[base + 2] = sz;
    validCount++;
  }

  if (validCount < 8) return null;
  return track.subarray(0, validCount * 3).slice();
}

self.onmessage = (event: MessageEvent<SatelliteWorkerRequest>) => {
  const msg = event.data;

  if (msg.type === 'SET_CATALOG') {
    currentMaxRenderCount = msg.maxRenderCount;
    allCompiled = [];
    indexByNoradId = new Map();

    msg.satellites.forEach((record: OmmSatelliteRecord) => {
      const noradCatId = parseNoradId(record.NORAD_CAT_ID);
      if (!noradCatId) return;

      try {
        const satrec = json2satrec(record);
        if (satrec.error !== 0) return;

        const meanMotion = Number(record.MEAN_MOTION);
        const ecc = Number(record.ECCENTRICITY);
        const compiled: CompiledSatellite = {
          noradCatId,
          meanMotion: Number.isFinite(meanMotion) && meanMotion > 0 ? meanMotion : 15,
          regimeCode: regimeCodeFromOmm(
            Number.isFinite(meanMotion) ? meanMotion : 15,
            Number.isFinite(ecc) ? ecc : 0
          ),
          satrec
        };
        indexByNoradId.set(noradCatId, allCompiled.length);
        allCompiled.push(compiled);
      } catch {
        // Skip invalid OMM record silently without crashing the catalog
      }
    });

    rebuildLodSelection(msg.selectedNoradId);

    const lodIndices = new Int32Array(activeIndices.length);
    const regimes = new Uint8Array(activeIndices.length);
    activeIndices.forEach((idx, i) => {
      lodIndices[i] = allCompiled[idx].noradCatId;
      regimes[i] = allCompiled[idx].regimeCode;
    });

    const response: SatelliteWorkerResponse = {
      type: 'CATALOG_READY',
      totalParsed: allCompiled.length,
      renderedCount: activeIndices.length,
      lodIndices,
      regimes
    };
    self.postMessage(response, { transfer: [lodIndices.buffer, regimes.buffer] });
    return;
  }

  if (msg.type === 'PROPAGATE') {
    const kmToScene = msg.earthRadiusScene / EARTH_MEAN_RADIUS_KM;
    const date = new Date(msg.timestampMs);
    const gmst = gstime(date);

    // Ensure a newly selected satellite is included in activeIndices even under LOD sampling
    if (msg.selectedNoradId !== null) {
      const selIdx = indexByNoradId.get(msg.selectedNoradId);
      if (selIdx !== undefined && !activeIndices.includes(selIdx)) {
        rebuildLodSelection(msg.selectedNoradId);
      }
    }

    const count = activeIndices.length;
    const positions = new Float32Array(count * 3);
    const noradIds = new Int32Array(count);
    const regimes = new Uint8Array(count);
    let selectedState: SatelliteLiveState | null = null;
    let selectedOrbitTrack: Float32Array | null = null;
    let writeCount = 0;

    for (let i = 0; i < count; i++) {
      const sat = allCompiled[activeIndices[i]];
      const pv = propagate(sat.satrec, date, { communityDecayCheckEnabled: true });
      if (!pv) continue;

      const [sx, sy, sz] = eciToScene(pv.position.x, pv.position.y, pv.position.z, kmToScene);
      if (!Number.isFinite(sx) || !Number.isFinite(sy) || !Number.isFinite(sz)) continue;

      const base = writeCount * 3;
      positions[base] = sx;
      positions[base + 1] = sy;
      positions[base + 2] = sz;
      noradIds[writeCount] = sat.noradCatId;
      regimes[writeCount] = sat.regimeCode;
      writeCount++;

      if (msg.selectedNoradId !== null && sat.noradCatId === msg.selectedNoradId) {
        const geodetic = eciToGeodetic(pv.position, gmst);
        const speedKmS = Math.hypot(pv.velocity.x, pv.velocity.y, pv.velocity.z);
        selectedState = {
          noradCatId: sat.noradCatId,
          altitudeKm: geodetic.height,
          speedKmS,
          latitudeDeg: degreesLat(geodetic.latitude),
          longitudeDeg: degreesLong(geodetic.longitude),
          regime: regimeLabel(sat.regimeCode),
          positionScene: [sx, sy, sz]
        };

        if (msg.requestOrbitTrack) {
          selectedOrbitTrack = computeOrbitTrack(sat, msg.timestampMs, kmToScene);
        }
      }
    }

    const outPositions = positions.subarray(0, writeCount * 3).slice();
    const outIds = noradIds.subarray(0, writeCount).slice();
    const outRegimes = regimes.subarray(0, writeCount).slice();

    const transferList: Transferable[] = [
      outPositions.buffer,
      outIds.buffer,
      outRegimes.buffer
    ];
    if (selectedOrbitTrack) {
      transferList.push(selectedOrbitTrack.buffer);
    }

    const response: SatelliteWorkerResponse = {
      type: 'PROPAGATED',
      timestampMs: msg.timestampMs,
      positions: outPositions,
      noradIds: outIds,
      regimes: outRegimes,
      selectedState,
      selectedOrbitTrack
    };

    self.postMessage(response, { transfer: transferList });
  }
};
