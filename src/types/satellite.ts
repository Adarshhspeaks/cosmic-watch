import type { OMMJsonObject } from 'satellite.js';

export type SatelliteGroupId =
  | 'stations'
  | 'visual'
  | 'gps-ops'
  | 'galileo'
  | 'weather'
  | 'starlink'
  | 'active';

export interface SatelliteGroupOption {
  id: SatelliteGroupId;
  label: string;
  shortLabel: string;
  description: string;
}

export const SATELLITE_GROUPS: SatelliteGroupOption[] = [
  {
    id: 'stations',
    label: 'Space Stations',
    shortLabel: 'Stations',
    description: 'ISS, Tiangong (CSS), crew & cargo spacecraft'
  },
  {
    id: 'visual',
    label: 'Brightest Tracked',
    shortLabel: 'Brightest',
    description: 'Optically brightest satellites & upper stages'
  },
  {
    id: 'gps-ops',
    label: 'GPS Navigation',
    shortLabel: 'GPS',
    description: 'Operational US Navstar MEO constellation (~20,200 km)'
  },
  {
    id: 'galileo',
    label: 'Galileo GNSS',
    shortLabel: 'Galileo',
    description: 'European MEO navigation constellation (~23,222 km)'
  },
  {
    id: 'weather',
    label: 'Weather',
    shortLabel: 'Weather',
    description: 'LEO polar & GEO meteorological spacecraft'
  },
  {
    id: 'starlink',
    label: 'Starlink Shell',
    shortLabel: 'Starlink',
    description: 'SpaceX LEO broadband constellation (mobile LOD capped)'
  },
  {
    id: 'active',
    label: 'All Active',
    shortLabel: 'Active',
    description: 'All active payloads in CelesTrak GP catalog (LOD capped)'
  }
];

export interface OmmSatelliteRecord extends OMMJsonObject {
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
  ELEMENT_SET_NO: number | string;
  BSTAR: number | string;
  MEAN_MOTION_DOT: number | string;
  MEAN_MOTION_DDOT: number | string;
  RCS_SIZE?: string;
  COUNTRY_CODE?: string;
  OBJECT_TYPE?: string;
  LAUNCH_DATE?: string;
}

export interface SatelliteCatalogResponse {
  group: SatelliteGroupId;
  source: string;
  sourceUrl: string;
  format: 'OMM-JSON';
  fetchedAt: string;
  maxCacheSeconds: number;
  totalCount: number;
  cacheStatus?: 'hit' | 'miss' | 'stale-fallback' | 'client-cache';
  satellites: OmmSatelliteRecord[];
}

export type OrbitRegime = 'LEO' | 'MEO' | 'GEO' | 'HEO';

export interface SatelliteLiveState {
  noradCatId: number;
  altitudeKm: number;
  speedKmS: number;
  latitudeDeg: number;
  longitudeDeg: number;
  regime: OrbitRegime;
  positionScene: [number, number, number];
}

export type SatelliteWorkerRequest =
  | {
      type: 'SET_CATALOG';
      satellites: OmmSatelliteRecord[];
      maxRenderCount: number;
      earthRadiusScene: number;
      selectedNoradId: number | null;
    }
  | {
      type: 'PROPAGATE';
      timestampMs: number;
      selectedNoradId: number | null;
      earthRadiusScene: number;
      requestOrbitTrack: boolean;
    };

export type SatelliteWorkerResponse =
  | {
      type: 'CATALOG_READY';
      totalParsed: number;
      renderedCount: number;
      lodIndices: Int32Array;
      regimes: Uint8Array;
    }
  | {
      type: 'PROPAGATED';
      timestampMs: number;
      positions: Float32Array;
      noradIds: Int32Array;
      regimes: Uint8Array;
      selectedState: SatelliteLiveState | null;
      selectedOrbitTrack: Float32Array | null;
    };
