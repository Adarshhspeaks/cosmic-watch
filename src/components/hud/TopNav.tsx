import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Compass,
  Bookmark,
  Volume2,
  VolumeX,
  RefreshCw,
  Search,
  CalendarRange,
  Camera,
  Check,
  Play
} from 'lucide-react';
import { useAsteroid } from '../../context/AsteroidContext';
import { useAuth } from '../../context/AuthContext';
import { soundFx } from '../../services/soundEffects';
import { CosmicWatchLogo } from '../common/CosmicWatchLogo';
import { SpotlightPanel, AnimatedCounter } from '../common/MotionPrimitives';

interface TopNavProps {
  onOpenSearch?: () => void;
  isTourActive?: boolean;
  onToggleTour?: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  onOpenSearch,
  isTourActive = false,
  onToggleTour
}) => {
  const {
    telemetryStats,
    resetCamera,
    refreshData,
    loading,
    isFallback,
    targetFocusName,
    lastSyncTime,
    activeDateRange
  } = useAsteroid();

  const {
    watchlist,
    openWatchlistModal
  } = useAuth();

  const [timeUtc, setTimeUtc] = useState('');
  const [isMuted, setIsMuted] = useState(soundFx.getMuted());
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [selectedStartDate, setSelectedStartDate] = useState(activeDateRange.start);
  const [snapshotSaved, setSnapshotSaved] = useState(false);
  const datePickerRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    if (!isDatePickerOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (datePickerRef.current && !datePickerRef.current.contains(e.target as Node)) {
        setIsDatePickerOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, [isDatePickerOpen]);

  const handleMuteToggle = () => {
    const nextMuted = soundFx.toggleMute();
    setIsMuted(nextMuted);
    if (!nextMuted) {
      soundFx.playBlip(880);
    }
  };

  const handleApplyDateWindow = async (startStr: string) => {
    const startMs = new Date(`${startStr}T00:00:00Z`).getTime();
    if (Number.isNaN(startMs)) return;
    const endStr = new Date(startMs + 6 * 86400000).toISOString().split('T')[0];
    setIsDatePickerOpen(false);
    soundFx.playBlip(820);
    await refreshData(startStr, endStr);
  };

  const handleResetDateWindow = async () => {
    const today = new Date().toISOString().split('T')[0];
    setSelectedStartDate(today);
    await handleApplyDateWindow(today);
  };

  const handleSnapshot = () => {
    const canvas = document.querySelector('#cosmic-watch-scene canvas') as HTMLCanvasElement | null;
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      const slug = (targetFocusName || 'solar-system').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      link.download = `cosmic-watch-${slug}-${new Date().toISOString().split('T')[0]}.png`;
      link.href = dataUrl;
      link.click();
      soundFx.playSuccess();
      setSnapshotSaved(true);
      setTimeout(() => setSnapshotSaved(false), 1800);
    } catch (err) {
      console.warn('Snapshot failed:', err);
    }
  };

  return (
    <header className="w-full max-w-[1440px] mx-auto pointer-events-auto relative">
      <SpotlightPanel className="flex items-center justify-between gap-2 sm:gap-3 px-3 sm:px-4 py-1.5 rounded-2xl">
        {/* Left: Brand + Live Telemetry Status */}
        <div className="flex items-center gap-3 min-w-0">
          <CosmicWatchLogo size="sm" showText={true} />

          <div className="hidden md:flex items-center gap-2 pl-3 border-l border-white/[0.08] min-w-0">
            {isFallback ? (
              <span className="text-[10px] font-mono-hud uppercase tracking-wider px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-300 border border-sky-400/20 font-medium flex items-center gap-1.5 whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                Ephemeris
              </span>
            ) : (
              <span
                title={`Last synced with NASA NeoWs: ${lastSyncTime.toLocaleTimeString()}`}
                className="text-[10px] font-mono-hud uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-400/20 font-medium flex items-center gap-1.5 whitespace-nowrap"
              >
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
                </span>
                Live NeoWs
              </span>
            )}

            <div className="hidden lg:flex items-center gap-1.5 text-[11px] text-slate-400 px-2.5 py-0.5 rounded-full bg-white/[0.03] border border-white/[0.06] truncate max-w-[175px]">
              <span className="hud-label text-[9px]">Target</span>
              <span className="text-slate-100 font-medium truncate">
                {targetFocusName || 'Solar System'}
              </span>
            </div>
          </div>
        </div>

        {/* Center: Precision Telemetry Readout */}
        <div className="hidden xl:flex items-center gap-4 text-xs">
          <div className="flex items-baseline gap-1.5">
            <span className="hud-label text-[9px]">UTC</span>
            <span className="font-mono-hud text-slate-200 font-medium">
              {timeUtc || '00:00:00 UTC'}
            </span>
          </div>

          <div className="w-px h-3.5 bg-white/[0.08]" />

          <div className="flex items-baseline gap-1.5">
            <span className="hud-label text-[9px]">Tracked</span>
            <AnimatedCounter
              value={telemetryStats.totalCount}
              className="font-mono-hud text-white font-semibold"
            />
          </div>

          <div className="w-px h-3.5 bg-white/[0.08]" />

          <div className="flex items-baseline gap-1.5">
            <span className="hud-label text-[9px]">PHA</span>
            <AnimatedCounter
              value={telemetryStats.hazardousCount}
              className={`font-mono-hud font-semibold ${
                telemetryStats.hazardousCount > 0 ? 'text-rose-400' : 'text-slate-300'
              }`}
            />
          </div>

          <div className="w-px h-3.5 bg-white/[0.08]" />

          <div className="flex items-baseline gap-1.5" title={telemetryStats.closestAsteroidName}>
            <span className="hud-label text-[9px]">Closest</span>
            <span className="font-mono-hud text-amber-300 font-semibold">
              {telemetryStats.closestDistanceLD ? `${telemetryStats.closestDistanceLD.toFixed(1)} LD` : '—'}
            </span>
          </div>
        </div>

        {/* Right: Quick Search, Date Window & Segmented Utilities */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {onOpenSearch && (
            <button
              onClick={() => {
                soundFx.playBlip(750, 0.02);
                onOpenSearch();
              }}
              title="Quick Search (Ctrl+K)"
              className="p-2 sm:px-2.5 sm:py-1.5 rounded-xl hud-btn flex items-center gap-2"
            >
              <Search className="w-3.5 h-3.5 text-sky-400" />
              <span className="hidden md:inline text-slate-300">Search</span>
              <kbd className="hidden lg:inline px-1.5 py-0.5 rounded bg-white/[0.08] text-[10px] font-mono-hud text-slate-400 leading-none">
                Ctrl K
              </kbd>
            </button>
          )}

          {/* NASA NeoWs 7-Day Date Window Picker */}
          <div className="relative hidden sm:block" ref={datePickerRef}>
            <button
              onClick={() => {
                soundFx.playBlip(700, 0.02);
                setSelectedStartDate(activeDateRange.start);
                setIsDatePickerOpen((prev) => !prev);
              }}
              title={`NASA NeoWs feed window: ${activeDateRange.start} to ${activeDateRange.end}`}
              className={`px-2.5 py-1.5 rounded-xl hud-btn flex items-center gap-1.5 ${
                isDatePickerOpen ? 'border-sky-400/50 text-white' : ''
              }`}
            >
              <CalendarRange className="w-3.5 h-3.5 text-sky-400" />
              <span className="hidden lg:inline font-mono-hud text-[11px]">
                {activeDateRange.start}
              </span>
            </button>

            <AnimatePresence>
              {isDatePickerOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-72 p-3.5 rounded-2xl hud-panel z-50 space-y-3 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">NASA Feed Window</span>
                    <span className="text-[10px] font-mono-hud text-slate-400">7-day range</span>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[11px] text-slate-400">
                      Start date (auto-fetches +6 days)
                    </label>
                    <input
                      type="date"
                      value={selectedStartDate}
                      onChange={(e) => setSelectedStartDate(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-xl bg-white/[0.06] border border-white/15 text-xs font-mono-hud text-white focus:outline-none focus:border-sky-400/60"
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={handleResetDateWindow}
                      className="px-3 py-1.5 rounded-xl hud-btn text-[11px]"
                    >
                      This Week
                    </button>
                    <button
                      onClick={() => handleApplyDateWindow(selectedStartDate)}
                      className="flex-1 px-3 py-1.5 rounded-xl hud-btn hud-btn-primary text-[11px] font-medium"
                    >
                      Fetch NASA Feed
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {onToggleTour && (
            <button
              onClick={() => {
                soundFx.playBlip(780, 0.03);
                onToggleTour();
              }}
              title="Start Guided Solar System & Asteroid Tour"
              className={`hidden sm:flex px-2.5 py-1.5 rounded-xl hud-btn items-center gap-1.5 ${
                isTourActive ? 'hud-btn-primary' : ''
              }`}
            >
              <Play className={`w-3.5 h-3.5 ${isTourActive ? 'fill-current text-sky-300' : 'text-sky-400'}`} />
              <span className="hidden md:inline">Tour</span>
            </button>
          )}

          <button
            onClick={resetCamera}
            title="Reset to Solar System Overview (R)"
            className="p-2 sm:px-2.5 sm:py-1.5 rounded-xl hud-btn flex items-center gap-1.5"
          >
            <Compass className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden sm:inline">Overview</span>
          </button>

          <button
            onClick={openWatchlistModal}
            title="Saved Radar Watchlist"
            className="p-2 sm:px-2.5 sm:py-1.5 rounded-xl hud-btn flex items-center gap-1.5"
          >
            <Bookmark className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden sm:inline">Watchlist</span>
            {watchlist.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-sky-400 text-slate-950 font-mono-hud font-bold text-[10px] leading-none">
                {watchlist.length}
              </span>
            )}
          </button>

          {/* Compact Utility Icon Group */}
          <div className="flex items-center bg-white/[0.04] border border-white/[0.08] rounded-xl p-0.5">
            <button
              onClick={handleSnapshot}
              title="Capture 3D Scene Snapshot (PNG)"
              className={`hidden sm:inline-flex p-1.5 rounded-lg transition-colors ${
                snapshotSaved
                  ? 'text-emerald-300 bg-emerald-500/15'
                  : 'text-slate-300 hover:text-white hover:bg-white/[0.08]'
              }`}
            >
              {snapshotSaved ? <Check className="w-3.5 h-3.5" /> : <Camera className="w-3.5 h-3.5" />}
            </button>

            <button
              onClick={() => refreshData()}
              disabled={loading}
              title="Sync Fresh NASA Data"
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/[0.08] transition-colors disabled:opacity-40"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-sky-400' : ''}`} />
            </button>

            <button
              onClick={handleMuteToggle}
              title={isMuted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/[0.08] transition-colors"
            >
              {isMuted ? (
                <VolumeX className="w-3.5 h-3.5 text-rose-400" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      </SpotlightPanel>
    </header>
  );
};
