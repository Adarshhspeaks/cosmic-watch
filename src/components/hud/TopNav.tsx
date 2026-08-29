import React, { useState, useEffect } from 'react';
import {
  Globe,
  Compass,
  Bookmark,
  Volume2,
  VolumeX,
  RefreshCw,
  Sun
} from 'lucide-react';
import { useAsteroid } from '../../context/AsteroidContext';
import { useAuth } from '../../context/AuthContext';
import { soundFx } from '../../services/soundEffects';
import { CosmicWatchLogo } from '../common/CosmicWatchLogo';

export const TopNav: React.FC = () => {
  const {
    telemetryStats,
    focusOnEarth,
    focusOnSun,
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
      setTimeUtc(now.toUTCString().replace('GMT', 'UTC'));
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
    <header className="fixed top-0 left-0 right-0 z-40 pointer-events-none">
      <div className="flex items-center justify-between px-4 py-2 m-3 rounded-xl hud-panel pointer-events-auto border border-cyan-500/25 shadow-2xl backdrop-blur-md">
        <div className="hud-corner-tl" />
        <div className="hud-corner-tr" />
        <div className="hud-corner-bl" />
        <div className="hud-corner-br" />

        {/* Left: Official Brand Logo & Status */}
        <div className="flex items-center gap-4">
          <CosmicWatchLogo size="md" showText={true} />

          <div className="hidden lg:flex flex-col gap-0.5 pl-3.5 border-l border-cyan-500/20">
            <div className="flex items-center gap-2">
              {isFallback ? (
                <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-500/30 font-mono-hud font-semibold flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 inline-block" />
                  NASA EPHEMERIS ACTIVE
                </span>
              ) : (
                <span
                  title={`Last automatic sync with NASA NeoWs: ${lastSyncTime.toLocaleTimeString()}`}
                  className="text-[10px] px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-500/30 font-mono-hud font-semibold flex items-center gap-1.5 shadow-[0_0_10px_rgba(16,185,129,0.2)]"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping inline-block" />
                  <span>NASA AUTO-SYNC ({lastSyncTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})</span>
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs font-space-hud text-slate-300">
              <span>TARGET: <strong className="text-cyan-300 font-mono-hud uppercase tracking-wide">{targetFocusName || 'SOLAR SYSTEM'}</strong></span>
            </div>
          </div>
        </div>

        {/* Center: Live Telemetry Ticker */}
        <div className="hidden xl:flex items-center gap-6 px-4 py-2 rounded-xl bg-black/60 border border-cyan-500/25">
          <div className="text-center">
            <span className="block text-[10px] uppercase font-space-hud font-bold tracking-wider text-slate-400">UTC CLOCK</span>
            <span className="font-semibold text-slate-200 font-mono-hud text-xs">{timeUtc || '00:00:00 UTC'}</span>
          </div>

          <div className="w-[1px] h-7 bg-cyan-500/20" />

          <div className="text-center">
            <span className="block text-[10px] uppercase font-space-hud font-bold tracking-wider text-slate-400">TRACKED NEOS</span>
            <span className="font-bold text-cyan-300 font-mono-hud text-sm">{telemetryStats.totalCount}</span>
          </div>

          <div className="w-[1px] h-7 bg-cyan-500/20" />

          <div className="text-center">
            <span className="block text-[10px] uppercase font-space-hud font-bold tracking-wider text-slate-400">HAZARDOUS (PHA)</span>
            <span className={`font-bold font-mono-hud text-sm ${telemetryStats.hazardousCount > 0 ? 'text-red-400 glow-red' : 'text-slate-300'}`}>
              {telemetryStats.hazardousCount}
            </span>
          </div>

          <div className="w-[1px] h-7 bg-cyan-500/20" />

          <div className="text-center">
            <span className="block text-[10px] uppercase font-space-hud font-bold tracking-wider text-slate-400">CLOSEST FLYBY</span>
            <span className="font-bold text-amber-300 font-mono-hud text-sm" title={telemetryStats.closestAsteroidName}>
              {telemetryStats.closestDistanceLD ? `${telemetryStats.closestDistanceLD.toFixed(1)} LD` : '—'}
            </span>
          </div>
        </div>

        {/* Right: Camera Presets & Actions */}
        <div className="flex items-center gap-2">
          {/* Quick Focus Controls */}
          <button
            onClick={resetCamera}
            title="System Orbit Overview"
            className="px-3 py-1.5 rounded-lg hud-btn flex items-center gap-1.5 text-xs font-space-hud font-bold tracking-wide"
          >
            <Compass className="w-4 h-4 text-cyan-400" />
            <span className="hidden lg:inline">SOLAR SYSTEM</span>
          </button>

          <button
            onClick={() => focusOnEarth()}
            title="Center Camera on Earth"
            className="px-3 py-1.5 rounded-lg hud-btn flex items-center gap-1.5 text-xs font-space-hud font-bold tracking-wide"
          >
            <Globe className="w-4 h-4 text-blue-400" />
            <span className="hidden lg:inline">EARTH</span>
          </button>

          <button
            onClick={() => focusOnSun()}
            title="Center Camera on Sun"
            className="px-3 py-1.5 rounded-lg hud-btn flex items-center gap-1.5 text-xs font-space-hud font-bold tracking-wide"
          >
            <Sun className="w-4 h-4 text-amber-400" />
            <span className="hidden lg:inline">SUN</span>
          </button>

          <div className="w-[1px] h-6 bg-cyan-500/20 mx-1 hidden sm:block" />

          {/* Refresh / Sync Live Data */}
          <button
            onClick={() => refreshData()}
            disabled={loading}
            title="Fetch Fresh NASA Live Stream Data"
            className="p-2 rounded hud-btn text-cyan-400 hover:text-cyan-300 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>

          {/* Watchlist Quick Access */}
          <button
            onClick={openWatchlistModal}
            title="Tracked Objects Watchlist"
            className="px-2.5 py-1.5 rounded hud-btn flex items-center gap-1.5 text-xs font-space-hud font-semibold text-cyan-300"
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">RADAR</span>
            {watchlist.length > 0 && (
              <span className="w-4 h-4 rounded-full bg-cyan-500 text-black font-bold text-[9px] flex items-center justify-center font-mono-hud">
                {watchlist.length}
              </span>
            )}
          </button>

          {/* Sound FX Mute Toggle */}
          <button
            onClick={handleMuteToggle}
            title={isMuted ? 'Unmute Audio Feedback' : 'Mute Audio Feedback'}
            className="p-2 rounded hud-btn text-slate-300 hover:text-white"
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5 text-red-400" /> : <Volume2 className="w-3.5 h-3.5 text-cyan-400" />}
          </button>
        </div>
      </div>
    </header>
  );
};
