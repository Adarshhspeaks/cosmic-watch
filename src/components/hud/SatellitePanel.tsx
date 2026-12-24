import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Satellite,
  X,
  Search,
  RefreshCw,
  Compass,
  Clock,
  Database,
  Info,
  Eye,
  EyeOff
} from 'lucide-react';
import { useSatellites } from '../../context/SatelliteContext';
import { useAsteroid } from '../../context/AsteroidContext';
import { SATELLITE_GROUPS, type OmmSatelliteRecord } from '../../types/satellite';
import { classifyOrbitRegime, parseNoradId } from '../../services/satelliteApi';
import { SpotlightPanel } from '../common/MotionPrimitives';
import { soundFx } from '../../services/soundEffects';

interface SatellitePanelProps {
  onFocusEarthClose: () => void;
}

function formatAge(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(diffMs) || diffMs < 0) return 'just now';
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  return `${hrs}h ${mins % 60}m ago`;
}

function regimeBadgeClass(regime: 'LEO' | 'MEO' | 'GEO' | 'HEO'): string {
  if (regime === 'LEO') return 'bg-sky-500/15 text-sky-300 border-sky-400/30';
  if (regime === 'MEO') return 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30';
  if (regime === 'GEO') return 'bg-amber-500/15 text-amber-300 border-amber-400/30';
  return 'bg-purple-500/15 text-purple-300 border-purple-400/30';
}

export const SatellitePanel: React.FC<SatellitePanelProps> = ({ onFocusEarthClose }) => {
  const {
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
    totalParsed,
    renderedCount,
    selectedNoradId,
    selectedSatellite,
    selectedLiveState,
    searchQuery,
    setSearchQuery,
    selectSatelliteByNoradId,
    refreshCatalog
  } = useSatellites();

  const { currentSimulatedDate } = useAsteroid();

  const filteredList = useMemo(() => {
    if (!catalog?.satellites) return [];
    const q = searchQuery.trim().toLowerCase();
    const list = q
      ? catalog.satellites.filter((sat) => {
          const idStr = String(sat.NORAD_CAT_ID);
          return (
            sat.OBJECT_NAME.toLowerCase().includes(q) ||
            idStr.includes(q) ||
            (sat.OBJECT_ID && sat.OBJECT_ID.toLowerCase().includes(q))
          );
        })
      : catalog.satellites;
    return list.slice(0, 60);
  }, [catalog, searchQuery]);

  if (!isPanelOpen) return null;

  const activeGroupMeta = SATELLITE_GROUPS.find((g) => g.id === selectedGroup);

  const renderSatRow = (sat: OmmSatelliteRecord) => {
    const norad = parseNoradId(sat.NORAD_CAT_ID);
    const mm = Number(sat.MEAN_MOTION);
    const ecc = Number(sat.ECCENTRICITY);
    const regime = classifyOrbitRegime(
      Number.isFinite(mm) ? mm : 15,
      Number.isFinite(ecc) ? ecc : 0
    );
    const isSel = selectedNoradId === norad;

    return (
      <button
        key={`${norad}-${sat.OBJECT_ID}`}
        onClick={() => {
          soundFx.playLockOn();
          selectSatelliteByNoradId(isSel ? null : norad);
          onFocusEarthClose();
        }}
        className={`w-full px-2.5 py-2 rounded-xl text-left transition-all flex items-center justify-between gap-2 border ${
          isSel
            ? 'bg-sky-500/15 border-sky-400/45 text-white'
            : 'bg-white/[0.03] border-white/[0.06] hover:bg-white/[0.07] hover:border-white/15 text-slate-200'
        }`}
      >
        <div className="min-w-0">
          <div className="text-xs font-medium truncate">{sat.OBJECT_NAME}</div>
          <div className="text-[10px] font-mono-hud text-slate-400 truncate">
            NORAD #{norad}
            {sat.OBJECT_ID ? ` · ${sat.OBJECT_ID}` : ''}
          </div>
        </div>
        <span
          className={`px-1.5 py-0.5 rounded text-[9.5px] font-mono-hud font-semibold border shrink-0 ${regimeBadgeClass(
            regime
          )}`}
        >
          {regime}
        </span>
      </button>
    );
  };

  return (
    <motion.aside
      key="satellite-panel"
      initial={{ x: 24, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 24, opacity: 0 }}
      transition={{ type: 'spring', damping: 28, stiffness: 260 }}
      className="w-full sm:w-[372px] max-h-[56dvh] md:h-full md:max-h-full pointer-events-auto flex flex-col min-h-0"
    >
      <SpotlightPanel className="h-full flex flex-col rounded-2xl overflow-hidden">
        {/* Header */}
        <div className="p-3.5 border-b border-white/10 flex items-start justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-sky-500/15 border border-sky-400/30 text-sky-300">
                <Satellite className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-white leading-tight">
                  Earth Satellites
                </h2>
                <p className="text-[10.5px] text-slate-400">
                  CelesTrak OMM JSON · SGP4 Worker
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                soundFx.playBlip(700, 0.02);
                setShowSatellites(!showSatellites);
              }}
              title={showSatellites ? 'Hide 3D Satellites' : 'Show 3D Satellites'}
              className={`p-1.5 rounded-lg transition-colors ${
                showSatellites
                  ? 'text-sky-300 bg-sky-500/15 border border-sky-400/30'
                  : 'text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {showSatellites ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => {
                soundFx.playBlip(680, 0.02);
                onFocusEarthClose();
              }}
              title="Zoom camera closely onto Earth orbit shell"
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            >
              <Compass className="w-3.5 h-3.5 text-sky-400" />
            </button>
            <button
              onClick={() => {
                soundFx.playBlip(480);
                setIsPanelOpen(false);
              }}
              title="Close Satellite Panel"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Group Selector */}
        <div className="px-3.5 pt-2.5 pb-2 border-b border-white/[0.06] space-y-2 shrink-0">
          <div className="flex items-center gap-1 overflow-x-auto scrollbar-none pb-0.5">
            {SATELLITE_GROUPS.map((g) => {
              const active = g.id === selectedGroup;
              return (
                <button
                  key={g.id}
                  onClick={() => {
                    soundFx.playBlip(740, 0.02);
                    selectSatelliteByNoradId(null);
                    setSelectedGroup(g.id);
                  }}
                  title={g.description}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap transition-colors border ${
                    active
                      ? 'bg-sky-500/20 text-sky-200 border-sky-400/40'
                      : 'bg-white/[0.04] text-slate-400 hover:text-white border-transparent hover:border-white/10'
                  }`}
                >
                  {g.shortLabel}
                </button>
              );
            })}
          </div>

          {/* Search input supporting 6+ digit NORAD catalog IDs */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter name, NORAD ID (incl. 6-digit), COSPAR..."
              className="w-full pl-8 pr-7 py-1.5 rounded-xl bg-white/[0.05] border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400/50"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-3 text-xs">
          {/* Provenance & Scale Disclosure Bar */}
          <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] space-y-1.5 text-[10.5px]">
            <div className="flex items-center justify-between gap-2 text-slate-300">
              <span className="flex items-center gap-1.5 font-medium text-white">
                <Database className="w-3 h-3 text-sky-400 shrink-0" />
                <span>{catalog?.source || 'CelesTrak GP (OMM JSON)'}</span>
              </span>
              <button
                onClick={() => refreshCatalog(false)}
                disabled={loading}
                title="Refresh from cache / check freshness"
                className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 disabled:opacity-40"
              >
                <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin text-sky-400' : ''}`} />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-1 text-slate-400 font-mono-hud text-[10px]">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-slate-400" />
                {catalog?.fetchedAt
                  ? `Updated ${formatAge(catalog.fetchedAt)} (${new Date(catalog.fetchedAt)
                      .toISOString()
                      .slice(11, 16)} UTC)`
                  : loading
                  ? 'Fetching OMM catalog...'
                  : 'Not loaded'}
              </span>
              {catalog && (
                <span>
                  {renderedCount.toLocaleString()}/{totalParsed.toLocaleString()} shown
                  {isMobileLod ? ' (Mobile LOD)' : ''}
                </span>
              )}
            </div>

            <div className="flex items-start gap-1.5 text-[10px] text-slate-400 leading-snug pt-0.5 border-t border-white/[0.06]">
              <Info className="w-3 h-3 text-sky-400 shrink-0 mt-0.5" />
              <span>
                Altitude scaled true to Earth&apos;s radius (R⊕). Point glow size is enlarged for visibility; Moon orbit &amp; solar distances remain compressed.
              </span>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-200 text-xs">
              {error}
            </div>
          )}

          {/* Selected Satellite Telemetry Dossier */}
          {selectedSatellite && selectedNoradId !== null && (
            <div className="p-3 rounded-2xl bg-sky-500/[0.08] border border-sky-400/30 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white truncate">
                    {selectedSatellite.OBJECT_NAME}
                  </div>
                  <div className="text-[10.5px] font-mono-hud text-sky-300">
                    NORAD #{selectedNoradId}
                    {selectedSatellite.OBJECT_ID ? ` · ${selectedSatellite.OBJECT_ID}` : ''}
                  </div>
                </div>
                <button
                  onClick={() => selectSatelliteByNoradId(null)}
                  className="px-2 py-0.5 rounded-lg text-[10px] bg-white/10 hover:bg-white/20 text-slate-200"
                >
                  Clear
                </button>
              </div>

              {selectedLiveState ? (
                <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                  <div className="p-2 rounded-xl bg-slate-950/60 border border-white/10">
                    <div className="text-[9.5px] uppercase tracking-wider text-slate-400">Altitude</div>
                    <div className="font-mono-hud font-semibold text-white">
                      {selectedLiveState.altitudeKm.toFixed(1)} km
                    </div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-950/60 border border-white/10">
                    <div className="text-[9.5px] uppercase tracking-wider text-slate-400">Speed (ECI)</div>
                    <div className="font-mono-hud font-semibold text-white">
                      {selectedLiveState.speedKmS.toFixed(2)} km/s
                    </div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-950/60 border border-white/10">
                    <div className="text-[9.5px] uppercase tracking-wider text-slate-400">Sub-Point</div>
                    <div className="font-mono-hud text-slate-200">
                      {selectedLiveState.latitudeDeg.toFixed(2)}°, {selectedLiveState.longitudeDeg.toFixed(2)}°
                    </div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-950/60 border border-white/10">
                    <div className="text-[9.5px] uppercase tracking-wider text-slate-400">Regime</div>
                    <div className="font-mono-hud font-semibold text-sky-300">
                      {selectedLiveState.regime} (SGP4)
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-[11px] text-slate-400 font-mono-hud">
                  Propagating SGP4 state for {currentSimulatedDate.toISOString().slice(0, 19)}Z...
                </div>
              )}

              {/* Verified OMM Orbital Elements */}
              <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10.5px] pt-1.5 border-t border-white/10 text-slate-300 font-mono-hud">
                <div className="flex justify-between">
                  <span className="text-slate-400">Inc:</span>
                  <span>{Number(selectedSatellite.INCLINATION).toFixed(2)}°</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Ecc:</span>
                  <span>{Number(selectedSatellite.ECCENTRICITY).toFixed(5)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Period:</span>
                  <span>{(1440 / Math.max(0.01, Number(selectedSatellite.MEAN_MOTION))).toFixed(1)} m</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Rev/d:</span>
                  <span>{Number(selectedSatellite.MEAN_MOTION).toFixed(3)}</span>
                </div>
                {selectedSatellite.COUNTRY_CODE && (
                  <div className="flex justify-between">
                    <span className="text-slate-400">Country:</span>
                    <span>{selectedSatellite.COUNTRY_CODE}</span>
                  </div>
                )}
                {selectedSatellite.RCS_SIZE && (
                  <div className="flex justify-between">
                    <span className="text-slate-400">RCS:</span>
                    <span>{selectedSatellite.RCS_SIZE}</span>
                  </div>
                )}
              </div>

              <div className="text-[10px] font-mono-hud text-slate-400 truncate">
                OMM Epoch: {selectedSatellite.EPOCH}
              </div>
            </div>
          )}

          {/* Catalog List */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[10.5px] text-slate-400 px-0.5">
              <span>{activeGroupMeta?.description || 'Catalog objects'}</span>
              <span className="font-mono-hud">{filteredList.length} listed</span>
            </div>

            {loading && !catalog ? (
              <div className="py-8 text-center text-slate-400 text-xs">
                Loading CelesTrak OMM JSON catalog...
              </div>
            ) : filteredList.length === 0 ? (
              <div className="py-6 text-center text-slate-400 text-xs">
                No satellites matched your filter.
              </div>
            ) : (
              <div className="space-y-1.5">
                {filteredList.map(renderSatRow)}
              </div>
            )}
          </div>
        </div>
      </SpotlightPanel>
    </motion.aside>
  );
};
