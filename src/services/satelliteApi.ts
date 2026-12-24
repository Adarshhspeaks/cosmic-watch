import type { SatelliteCatalogResponse, SatelliteGroupId } from '../types/satellite';

const CLIENT_CACHE_PREFIX = 'cosmic_watch_celestrak_omm_v1_';
const CLIENT_CACHE_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours (respects CelesTrak GP update cadence)

interface CachedEntry {
  cachedAtMs: number;
  data: SatelliteCatalogResponse;
}

const memoryCatalogs = new Map<SatelliteGroupId, CachedEntry>();

export function parseNoradId(value: number | string): number {
  if (typeof value === 'number') return Number.isFinite(value) ? Math.trunc(value) : 0;
  const parsed = Number.parseInt(String(value).trim(), 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function classifyOrbitRegime(meanMotionRevPerDay: number, eccentricity: number): 'LEO' | 'MEO' | 'GEO' | 'HEO' {
  if (eccentricity >= 0.25) return 'HEO';
  if (meanMotionRevPerDay >= 11.25) return 'LEO';
  if (meanMotionRevPerDay >= 0.9 && meanMotionRevPerDay <= 1.1 && eccentricity < 0.05) return 'GEO';
  if (meanMotionRevPerDay < 0.9) return 'HEO';
  return 'MEO';
}

function readStorageCache(group: SatelliteGroupId): SatelliteCatalogResponse | null {
  try {
    const raw = localStorage.getItem(`${CLIENT_CACHE_PREFIX}${group}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedEntry;
    if (!parsed?.data?.satellites || !Array.isArray(parsed.data.satellites)) return null;
    const fetchedMs = new Date(parsed.data.fetchedAt).getTime();
    if (!Number.isFinite(fetchedMs) || Date.now() - fetchedMs > CLIENT_CACHE_TTL_MS) {
      return null;
    }
    return { ...parsed.data, cacheStatus: 'client-cache' };
  } catch {
    return null;
  }
}

function writeStorageCache(group: SatelliteGroupId, data: SatelliteCatalogResponse): void {
  const entry: CachedEntry = { cachedAtMs: Date.now(), data };
  memoryCatalogs.set(group, entry);

  // Only persist moderately sized catalogs in localStorage to avoid exceeding ~5MB quota
  if (data.satellites.length <= 2500) {
    try {
      localStorage.setItem(`${CLIENT_CACHE_PREFIX}${group}`, JSON.stringify(entry));
    } catch {
      // Ignore storage quota issues on large groups or private browsing
    }
  }
}

export async function fetchSatelliteCatalog(
  group: SatelliteGroupId,
  options: { bypassClientCache?: boolean } = {}
): Promise<SatelliteCatalogResponse> {
  if (!options.bypassClientCache) {
    const mem = memoryCatalogs.get(group);
    if (mem && Date.now() - new Date(mem.data.fetchedAt).getTime() < CLIENT_CACHE_TTL_MS) {
      return { ...mem.data, cacheStatus: 'client-cache' };
    }

    const stored = readStorageCache(group);
    if (stored) {
      memoryCatalogs.set(group, { cachedAtMs: Date.now(), data: stored });
      return stored;
    }
  }

  const response = await fetch(`/api/satellites?group=${encodeURIComponent(group)}`, {
    headers: { Accept: 'application/json' }
  });

  if (!response.ok) {
    let detail = `Satellite catalog API returned HTTP ${response.status}`;
    try {
      const errJson = (await response.json()) as { error?: string };
      if (errJson?.error) detail = errJson.error;
    } catch {
      // Keep status message
    }
    throw new Error(detail);
  }

  const payload = (await response.json()) as SatelliteCatalogResponse;
  if (!payload || !Array.isArray(payload.satellites) || !payload.fetchedAt) {
    throw new Error('Malformed satellite catalog payload from server');
  }

  writeStorageCache(group, payload);
  return payload;
}
