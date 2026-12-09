import React, { useState, useEffect } from 'react';
import {
  Compass,
  Bookmark,
  Volume2,
  VolumeX,
  RefreshCw
} from 'lucide-react';
import { useAsteroid } from '../../context/AsteroidContext';
import { useAuth } from '../../context/AuthContext';
import { soundFx } from '../../services/soundEffects';
import { CosmicWatchLogo } from '../common/CosmicWatchLogo';

export const TopNav: React.FC = () => {
  const {
    telemetryStats,
    resetCamera,
    refreshData,
    loading,
    isFallback,
    targetFocusName,
    lastSyncTime
  } = useAsteroid();

  const {
    watchlist,
    openWatchlistModal
  } = useAuth();

  const [timeUtc, setTimeUtc] = useState('');
  const [isMuted, setIsMuted] = useState(soundFx.getMuted());

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hh = String(now.getUTCHours()).padStart(2, '0');
      const mm = String(now.getUTCMinutes()).padStart(2, '0');
      const ss = String(now.getUTCSeconds()).padStart(2, '0');
      setTimeUtc(`${hh}:${mm}:${ss} UTC`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleMuteToggle = () => {
    const nextMuted = soundFx.toggleMute();
    setIsMuted(nextMuted);
    if (!nextMuted) {
      soundFx.playBlip(880);
    }
  };

  return (
    <header className="w-full max-w-[1440px] mx-auto pointer-events-auto">
      <div className="flex items-center justify-between gap-4 px-3.5 py-2 rounded-2xl hud-panel">
        {/* Left: Brand + Live Telemetry Status */}
        <div className="flex items-center gap-3.5 min-w-0">
          <CosmicWatchLogo size="sm" showText={true} />

          <div className="hidden md:flex items-center gap-2 pl-3.5 border-l border-white/10 min-w-0">
            {isFallback ? (
              <span className="text-[11px] px-2.5 py-1 rounded-full bg-sky-500/10 text-sky-300 border border-sky-400/20 font-medium flex items-center gap-1.5 whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                NASA Ephemeris
              </span>
            ) : (
              <span
                title={`Last synced with NASA NeoWs: ${lastSyncTime.toLocaleTimeString()}`}
                className="text-[11px] px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-400/20 font-medium flex items-center gap-1.5 whitespace-nowrap"
              >
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
                </span>
                Live NeoWs
              </span>
            )}

            <div className="hidden lg:flex items-center gap-1.5 text-xs text-slate-400 px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.07] truncate max-w-[200px]">
              <span className="text-slate-500">Focus</span>
              <span className="text-slate-100 font-medium truncate">
                {targetFocusName || 'Solar System'}
              </span>
            </div>
          </div>
        </div>

        {/* Center: Clean Inline Telemetry Readout */}
        <div className="hidden xl:flex items-center gap-5 text-xs">
          <div className="flex items-baseline gap-2">
            <span className="text-slate-500 text-[11px]">UTC</span>
            <span className="font-mono-hud text-slate-200 font-medium">
              {timeUtc || '00:00:00 UTC'}
            </span>
          </div>

          <div className="w-px h-4 bg-white/10" />

          <div className="flex items-baseline gap-2">
            <span className="text-slate-500 text-[11px]">Tracked</span>
            <span className="font-mono-hud text-white font-semibold">
              {telemetryStats.totalCount}
            </span>
          </div>

          <div className="w-px h-4 bg-white/10" />

          <div className="flex items-baseline gap-2">
            <span className="text-slate-500 text-[11px]">Hazardous</span>
            <span
              className={`font-mono-hud font-semibold ${
                telemetryStats.hazardousCount > 0 ? 'text-rose-400' : 'text-slate-300'
              }`}
            >
              {telemetryStats.hazardousCount}
            </span>
          </div>

          <div className="w-px h-4 bg-white/10" />

          <div className="flex items-baseline gap-2" title={telemetryStats.closestAsteroidName}>
            <span className="text-slate-500 text-[11px]">Closest Flyby</span>
            <span className="font-mono-hud text-amber-300 font-semibold">
              {telemetryStats.closestDistanceLD ? `${telemetryStats.closestDistanceLD.toFixed(1)} LD` : '—'}
            </span>
          </div>
        </div>

        {/* Right: Concise Utility Actions */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={resetCamera}
            title="Reset to Solar System Overview"
            className="px-2.5 py-1.5 rounded-xl hud-btn flex items-center gap-1.5"
          >
            <Compass className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden sm:inline">Overview</span>
          </button>

          <button
            onClick={openWatchlistModal}
            title="Saved Radar Watchlist"
            className="px-2.5 py-1.5 rounded-xl hud-btn flex items-center gap-1.5"
          >
            <Bookmark className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden sm:inline">Watchlist</span>
            {watchlist.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-sky-400 text-slate-950 font-mono-hud font-bold text-[10px] leading-none">
                {watchlist.length}
              </span>
            )}
          </button>

          <button
            onClick={() => refreshData()}
            disabled={loading}
            title="Sync Fresh NASA Data"
            className="p-2 rounded-xl hud-btn disabled:opacity-40"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-sky-400' : ''}`} />
          </button>

          <button
            onClick={handleMuteToggle}
            title={isMuted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
            className="p-2 rounded-xl hud-btn"
          >
            {isMuted ? (
              <VolumeX className="w-3.5 h-3.5 text-rose-400" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-slate-300" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
