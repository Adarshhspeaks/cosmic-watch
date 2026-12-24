import { getCache } from '@vercel/functions';

export const CELESTRAK_GROUPS = [
  'stations',
  'visual',
  'gps-ops',
  'galileo',
  'weather',
  'starlink',
  'active'
] as const;

export type SatelliteGroupId = (typeof CELESTRAK_GROUPS)[number];

export interface OmmSatelliteRecord {
  OBJECT_NAME: string;
  OBJECT_ID: string;
  NORAD_CAT_ID: number | string;
  EPOCH: string;
  MEAN_MOTION: number | string;
  ECCENTRICITY: number | string;
  INCLINATION: number | string;
  RA_OF_ASC_NODE: number | string;
  ARG_OF_PERICENTER: number | string;
  MEAN_ANOMALY: number | string;
  EPHEMERIS_TYPE?: 0 | '0';
  CLASSIFICATION_TYPE?: 'U' | 'C';
  ELEMENT_SET_NO: number | string;
  REV_AT_EPOCH?: number | string;
  BSTAR: number | string;
  MEAN_MOTION_DOT: number | string;
  MEAN_MOTION_DDOT: number | string;
  RCS_SIZE?: string;
  COUNTRY_CODE?: string;
  OBJECT_TYPE?: string;
  LAUNCH_DATE?: string;
}

export interface SatelliteCatalogPayload {
  group: SatelliteGroupId;
  source: string;
  sourceUrl: string;
  format: 'OMM-JSON';
  fetchedAt: string;
  maxCacheSeconds: number;
  totalCount: number;
  satellites: OmmSatelliteRecord[];
}

// CelesTrak asks automated clients not to request GP elements faster than once per 2 hours.
export const CELESTRAK_MIN_REFRESH_MS = 2 * 60 * 60 * 1000;
export const CELESTRAK_CACHE_TTL_SECONDS = 4 * 60 * 60; // 4 hours

interface MemoryEntry {
  payload: SatelliteCatalogPayload;
  fetchedAtMs: number;
}

const memoryCache = new Map<SatelliteGroupId, MemoryEntry>();
const inFlightRequests = new Map<SatelliteGroupId, Promise<SatelliteCatalogPayload>>();

export function isValidSatelliteGroup(value: string | null | undefined): value is SatelliteGroupId {
  return Boolean(value && (CELESTRAK_GROUPS as readonly string[]).includes(value));
}

export function buildCelesTrakOmmUrl(group: SatelliteGroupId): string {
  return `https://celestrak.org/NORAD/elements/gp.php?GROUP=${encodeURIComponent(group)}&FORMAT=json`;
}

function sanitizeOmmRecord(raw: Record<string, unknown>): OmmSatelliteRecord | null {
  const objectName = typeof raw.OBJECT_NAME === 'string' ? raw.OBJECT_NAME.trim() : '';
  const objectId = typeof raw.OBJECT_ID === 'string' ? raw.OBJECT_ID.trim() : '';
  const noradRaw = raw.NORAD_CAT_ID;
  const epoch = typeof raw.EPOCH === 'string' ? raw.EPOCH : '';

  if (
    !objectName ||
    !epoch ||
    (typeof noradRaw !== 'number' && typeof noradRaw !== 'string') ||
    raw.MEAN_MOTION === undefined ||
    raw.ECCENTRICITY === undefined ||
    raw.INCLINATION === undefined ||
    raw.RA_OF_ASC_NODE === undefined ||
    raw.ARG_OF_PERICENTER === undefined ||
    raw.MEAN_ANOMALY === undefined ||
    raw.ELEMENT_SET_NO === undefined ||
    raw.BSTAR === undefined ||
    raw.MEAN_MOTION_DOT === undefined ||
    raw.MEAN_MOTION_DDOT === undefined
  ) {
    return null;
  }

  const record: OmmSatelliteRecord = {
    OBJECT_NAME: objectName,
    OBJECT_ID: objectId,
    NORAD_CAT_ID: noradRaw,
    EPOCH: epoch,
    MEAN_MOTION: raw.MEAN_MOTION as number | string,
    ECCENTRICITY: raw.ECCENTRICITY as number | string,
    INCLINATION: raw.INCLINATION as number | string,
    RA_OF_ASC_NODE: raw.RA_OF_ASC_NODE as number | string,
    ARG_OF_PERICENTER: raw.ARG_OF_PERICENTER as number | string,
    MEAN_ANOMALY: raw.MEAN_ANOMALY as number | string,
    ELEMENT_SET_NO: raw.ELEMENT_SET_NO as number | string,
    BSTAR: raw.BSTAR as number | string,
    MEAN_MOTION_DOT: raw.MEAN_MOTION_DOT as number | string,
    MEAN_MOTION_DDOT: raw.MEAN_MOTION_DDOT as number | string
  };

  if (raw.EPHEMERIS_TYPE === 0 || raw.EPHEMERIS_TYPE === '0') {
    record.EPHEMERIS_TYPE = raw.EPHEMERIS_TYPE;
  }
  if (raw.CLASSIFICATION_TYPE === 'U' || raw.CLASSIFICATION_TYPE === 'C') {
    record.CLASSIFICATION_TYPE = raw.CLASSIFICATION_TYPE;
  }
  if (typeof raw.REV_AT_EPOCH === 'number' || typeof raw.REV_AT_EPOCH === 'string') {
    record.REV_AT_EPOCH = raw.REV_AT_EPOCH;
  }
  if (typeof raw.RCS_SIZE === 'string' && raw.RCS_SIZE.trim()) {
    record.RCS_SIZE = raw.RCS_SIZE.trim();
  }
  if (typeof raw.COUNTRY_CODE === 'string' && raw.COUNTRY_CODE.trim()) {
    record.COUNTRY_CODE = raw.COUNTRY_CODE.trim();
  }
  if (typeof raw.OBJECT_TYPE === 'string' && raw.OBJECT_TYPE.trim()) {
    record.OBJECT_TYPE = raw.OBJECT_TYPE.trim();
  }
  if (typeof raw.LAUNCH_DATE === 'string' && raw.LAUNCH_DATE.trim()) {
    record.LAUNCH_DATE = raw.LAUNCH_DATE.trim();
  }

  return record;
}

function cacheKeyForGroup(group: SatelliteGroupId): string {
  return `celestrak:omm:v1:${group}`;
}

async function readRuntimeCache(group: SatelliteGroupId): Promise<SatelliteCatalogPayload | null> {
  try {
    const cache = getCache();
    const cached = (await cache.get(cacheKeyForGroup(group))) as SatelliteCatalogPayload | null;
    if (cached && Array.isArray(cached.satellites) && cached.satellites.length > 0) {
      return cached;
    }
  } catch {
    // Runtime Cache is only populated when running on Vercel infrastructure; fall back to in-memory.
  }

  const mem = memoryCache.get(group);
  if (mem && Date.now() - mem.fetchedAtMs < CELESTRAK_CACHE_TTL_SECONDS * 1000) {
    return mem.payload;
  }
  return null;
}

async function writeRuntimeCache(group: SatelliteGroupId, payload: SatelliteCatalogPayload): Promise<void> {
  memoryCache.set(group, {
    payload,
    fetchedAtMs: new Date(payload.fetchedAt).getTime()
  });

  try {
    const cache = getCache();
    await cache.set(cacheKeyForGroup(group), payload, {
      name: `celestrak-${group}`,
      tags: ['satellites', `satellites:${group}`],
      ttl: CELESTRAK_CACHE_TTL_SECONDS
    });
  } catch {
    // Safe no-op outside Vercel runtime cache environments
  }
}

export interface FetchSatellitesResult {
  payload: SatelliteCatalogPayload;
  cacheStatus: 'hit' | 'miss' | 'stale-fallback';
}

export async function getSatelliteCatalog(
  group: SatelliteGroupId,
  options: { forceRefresh?: boolean } = {}
): Promise<FetchSatellitesResult> {
  const existingMem = memoryCache.get(group);

  if (!options.forceRefresh) {
    const cached = await readRuntimeCache(group);
    if (cached) {
      return { payload: cached, cacheStatus: 'hit' };
    }
  } else if (existingMem && Date.now() - existingMem.fetchedAtMs < CELESTRAK_MIN_REFRESH_MS) {
    // Never bypass CelesTrak's 2-hour minimum polling interval
    return { payload: existingMem.payload, cacheStatus: 'hit' };
  }

  const pending = inFlightRequests.get(group);
  if (pending) {
    const payload = await pending;
    return { payload, cacheStatus: 'hit' };
  }

  const fetchPromise = (async (): Promise<SatelliteCatalogPayload> => {
    const sourceUrl = buildCelesTrakOmmUrl(group);
    const response = await fetch(sourceUrl, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'CosmicWatch/1.0 (+https://cosmic-watch-nine.vercel.app)'
      },
      signal: AbortSignal.timeout(15000)
    });

    if (!response.ok) {
      throw new Error(`CelesTrak GP OMM request failed with HTTP ${response.status}`);
    }

    const rawJson: unknown = await response.json();
    if (!Array.isArray(rawJson)) {
      throw new Error('Unexpected CelesTrak OMM response shape (expected JSON array)');
    }

    const satellites: OmmSatelliteRecord[] = [];
    for (const item of rawJson) {
      if (item && typeof item === 'object') {
        const clean = sanitizeOmmRecord(item as Record<string, unknown>);
        if (clean) satellites.push(clean);
      }
    }

    if (satellites.length === 0) {
      throw new Error(`CelesTrak returned zero valid OMM records for group "${group}"`);
    }

    const payload: SatelliteCatalogPayload = {
      group,
      source: 'CelesTrak GP (OMM JSON)',
      sourceUrl,
      format: 'OMM-JSON',
      fetchedAt: new Date().toISOString(),
      maxCacheSeconds: CELESTRAK_CACHE_TTL_SECONDS,
      totalCount: satellites.length,
      satellites
    };

    await writeRuntimeCache(group, payload);
    return payload;
  })();

  inFlightRequests.set(group, fetchPromise);
  try {
    const payload = await fetchPromise;
    return { payload, cacheStatus: 'miss' };
  } catch (err) {
    // Serve last known cached CelesTrak data if available rather than failing or inventing data
    if (existingMem) {
      return { payload: existingMem.payload, cacheStatus: 'stale-fallback' };
    }
    throw err;
  } finally {
    inFlightRequests.delete(group);
  }
}
