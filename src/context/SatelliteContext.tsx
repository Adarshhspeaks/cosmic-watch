import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import {
  fetchSatelliteCatalog,
  parseNoradId
} from '../services/satelliteApi';
import type {
  OmmSatelliteRecord,
  SatelliteCatalogResponse,
  SatelliteGroupId,
  SatelliteLiveState,
  SatelliteWorkerRequest,
  SatelliteWorkerResponse
} from '../types/satellite';
import { EARTH_RADIUS } from '../services/orbitMath';

export interface PropagatedSatelliteFrame {
  timestampMs: number;
  positions: Float32Array;
  noradIds: Int32Array;
  regimes: Uint8Array;
  selectedState: SatelliteLiveState | null;
  selectedOrbitTrack: Float32Array | null;
}

interface SatelliteContextType {
  isPanelOpen: boolean;
  setIsPanelOpen: (open: boolean) => void;
  showSatellites: boolean;
  setShowSatellites: (show: boolean) => void;
  selectedGroup: SatelliteGroupId;
  setSelectedGroup: (group: SatelliteGroupId) => void;
  catalog: SatelliteCatalogResponse | null;
  loading: boolean;
  error: string | null;
  isMobileLod: boolean;
  lodLimit: number;
  totalParsed: number;
  renderedCount: number;
  selectedNoradId: number | null;
  selectedSatellite: OmmSatelliteRecord | null;
  selectedLiveState: SatelliteLiveState | null;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectSatelliteByNoradId: (noradId: number | null) => void;
  refreshCatalog: (force?: boolean) => Promise<void>;
  requestPropagation: (timestampMs: number, forceTrack?: boolean) => void;
  latestFrameRef: React.MutableRefObject<PropagatedSatelliteFrame | null>;
  workerBusyRef: React.MutableRefObject<boolean>;
  frameVersion: number;
}

const SatelliteContext = createContext<SatelliteContextType | undefined>(undefined);

function detectMobileLod(): { isMobile: boolean; lodLimit: number } {
  if (typeof window === 'undefined') {
    return { isMobile: false, lodLimit: 1800 };
  }
  const narrowScreen = window.innerWidth < 768;
  const lowCores = typeof navigator !== 'undefined' && navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4;
  const isMobile = narrowScreen || lowCores;
  return {
    isMobile,
    lodLimit: isMobile ? 600 : 1800
  };
}

export const SatelliteProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [showSatellites, setShowSatellites] = useState(true);
  const [selectedGroup, setSelectedGroup] = useState<SatelliteGroupId>('visual');
  const [catalog, setCatalog] = useState<SatelliteCatalogResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNoradId, setSelectedNoradId] = useState<number | null>(null);
  const [selectedLiveState, setSelectedLiveState] = useState<SatelliteLiveState | null>(null);
  const [totalParsed, setTotalParsed] = useState(0);
  const [renderedCount, setRenderedCount] = useState(0);
  const [frameVersion, setFrameVersion] = useState(0);

  const [{ isMobile: isMobileLod, lodLimit }, setLodInfo] = useState(detectMobileLod);

  const workerRef = useRef<Worker | null>(null);
  const workerBusyRef = useRef(false);
  const latestFrameRef = useRef<PropagatedSatelliteFrame | null>(null);
  const lastTrackTimestampRef = useRef<number>(0);
  const lastTrackedNoradRef = useRef<number | null>(null);
  const selectedNoradRef = useRef<number | null>(null);

  useEffect(() => {
    selectedNoradRef.current = selectedNoradId;
  }, [selectedNoradId]);

  useEffect(() => {
    const onResize = () => setLodInfo(detectMobileLod());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Initialize dedicated Web Worker for SGP4/OMM propagation
  useEffect(() => {
    const worker = new Worker(new URL('../workers/satelliteWorker.ts', import.meta.url), {
      type: 'module'
    });
    workerRef.current = worker;

    worker.onmessage = (event: MessageEvent<SatelliteWorkerResponse>) => {
      const msg = event.data;
      if (msg.type === 'CATALOG_READY') {
        setTotalParsed(msg.totalParsed);
        setRenderedCount(msg.renderedCount);
        // Trigger an immediate propagation pass so 3D view populates right away
        const initPropagate: SatelliteWorkerRequest = {
          type: 'PROPAGATE',
          timestampMs: Date.now(),
          selectedNoradId: selectedNoradRef.current,
          earthRadiusScene: EARTH_RADIUS,
          requestOrbitTrack: selectedNoradRef.current !== null
        };
        workerBusyRef.current = true;
        worker.postMessage(initPropagate);
        return;
      }

      if (msg.type === 'PROPAGATED') {
        workerBusyRef.current = false;
        latestFrameRef.current = {
          timestampMs: msg.timestampMs,
          positions: msg.positions,
          noradIds: msg.noradIds,
          regimes: msg.regimes,
          selectedState: msg.selectedState,
          selectedOrbitTrack:
            msg.selectedOrbitTrack ?? latestFrameRef.current?.selectedOrbitTrack ?? null
        };
        if (msg.selectedState) {
          setSelectedLiveState(msg.selectedState);
        } else if (selectedNoradRef.current === null) {
          setSelectedLiveState(null);
        }
        setFrameVersion((v) => (v + 1) % 1_000_000);
      }
    };

    return () => {
      worker.terminate();
      workerRef.current = null;
      workerBusyRef.current = false;
    };
  }, []);

  const loadGroup = useCallback(async (group: SatelliteGroupId, bypassClientCache = false) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchSatelliteCatalog(group, { bypassClientCache });
      setCatalog(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load CelesTrak satellite catalog');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGroup(selectedGroup, false);
  }, [selectedGroup, loadGroup]);

  // Send catalog into Web Worker whenever catalog or LOD changes
  useEffect(() => {
    const worker = workerRef.current;
    if (!worker || !catalog?.satellites?.length) return;

    // Default selection to ISS (25544) if present in stations/visual, or first satellite when opening
    const req: SatelliteWorkerRequest = {
      type: 'SET_CATALOG',
      satellites: catalog.satellites,
      maxRenderCount: lodLimit,
      earthRadiusScene: EARTH_RADIUS,
      selectedNoradId: selectedNoradRef.current
    };
    worker.postMessage(req);
  }, [catalog, lodLimit]);

  const requestPropagation = useCallback((timestampMs: number, forceTrack = false) => {
    const worker = workerRef.current;
    if (!worker || workerBusyRef.current || !showSatellites) return;

    const currentSel = selectedNoradRef.current;
    const trackChangedTarget = currentSel !== lastTrackedNoradRef.current;
    const trackStale = Math.abs(timestampMs - lastTrackTimestampRef.current) > 120_000;
    const requestOrbitTrack =
      currentSel !== null && (forceTrack || trackChangedTarget || trackStale);

    if (requestOrbitTrack) {
      lastTrackedNoradRef.current = currentSel;
      lastTrackTimestampRef.current = timestampMs;
    } else if (currentSel === null && lastTrackedNoradRef.current !== null) {
      lastTrackedNoradRef.current = null;
      if (latestFrameRef.current) {
        latestFrameRef.current.selectedOrbitTrack = null;
      }
    }

    workerBusyRef.current = true;
    const req: SatelliteWorkerRequest = {
      type: 'PROPAGATE',
      timestampMs,
      selectedNoradId: currentSel,
      earthRadiusScene: EARTH_RADIUS,
      requestOrbitTrack
    };
    worker.postMessage(req);
  }, [showSatellites]);

  const selectSatelliteByNoradId = useCallback(
    (noradId: number | null) => {
      selectedNoradRef.current = noradId;
      setSelectedNoradId(noradId);
      if (noradId === null) {
        setSelectedLiveState(null);
        if (latestFrameRef.current) {
          latestFrameRef.current.selectedOrbitTrack = null;
        }
      } else {
        setShowSatellites(true);
        setIsPanelOpen(true);
        requestPropagation(Date.now(), true);
      }
    },
    [requestPropagation]
  );

  const selectedSatellite = useMemo(() => {
    if (!catalog || selectedNoradId === null) return null;
    return catalog.satellites.find((s) => parseNoradId(s.NORAD_CAT_ID) === selectedNoradId) ?? null;
  }, [catalog, selectedNoradId]);

  const refreshCatalog = useCallback(
    async (force = false) => {
      await loadGroup(selectedGroup, force);
    },
    [selectedGroup, loadGroup]
  );

  return (
    <SatelliteContext.Provider
      value={{
        isPanelOpen,
        setIsPanelOpen,
        showSatellites,
        setShowSatellites,
        selectedGroup,
        setSelectedGroup,
        catalog,
        loading,
        error,
        isMobileLod,
        lodLimit,
        totalParsed,
        renderedCount,
        selectedNoradId,
        selectedSatellite,
        selectedLiveState,
        searchQuery,
        setSearchQuery,
        selectSatelliteByNoradId,
        refreshCatalog,
        requestPropagation,
        latestFrameRef,
        workerBusyRef,
        frameVersion
      }}
    >
      {children}
    </SatelliteContext.Provider>
  );
};

export function useSatellites() {
  const ctx = useContext(SatelliteContext);
  if (!ctx) {
    throw new Error('useSatellites must be used within a SatelliteProvider');
  }
  return ctx;
}
