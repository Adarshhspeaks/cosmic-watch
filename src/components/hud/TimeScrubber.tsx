import React from 'react';
import {
  Pause,
  FastForward,
  Rewind,
  Calendar,
  Clock,
  Zap
} from 'lucide-react';
import { useAsteroid } from '../../context/AsteroidContext';
import { soundFx } from '../../services/soundEffects';

export const TimeScrubber: React.FC = () => {
  const {
    simulationDays,
    setSimulationDays,
    timeSpeed,
    setTimeSpeed,
    currentSimulatedDate
  } = useAsteroid();

  const handleSpeedChange = (speed: number) => {
    setTimeSpeed(speed);
    if (speed === 0) soundFx.playBlip(440);
    else if (speed > 0) soundFx.playBlip(750 + speed * 15);
    else soundFx.playBlip(550);
  };

  const handleResetToNow = () => {
    setSimulationDays(0);
    setTimeSpeed(1);
    soundFx.playSuccess();
  };

  // Convert simulated date to NASA style readable format
  const dateFormatted = currentSimulatedDate.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric'
  }).toUpperCase();

  const timeFormatted = currentSimulatedDate.toTimeString().split(' ')[0] + ' UTC';

  // Calculate Julian Day approximation
  const julianDate = (2440587.5 + currentSimulatedDate.getTime() / 86400000).toFixed(2);

  return (
    <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-30 pointer-events-none w-full max-w-2xl px-3">
      <div className="hud-panel px-4 py-2.5 rounded-xl pointer-events-auto border border-cyan-500/30 shadow-2xl backdrop-blur-md">
        <div className="hud-corner-tl" />
        <div className="hud-corner-tr" />
        <div className="hud-corner-bl" />
        <div className="hud-corner-br" />

        <div className="flex flex-col gap-2 text-xs">
          {/* Top Row: Date display, Epoch, and playback controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 text-cyan-300 font-bold text-sm tracking-wider font-display-hud">
                <Calendar className="w-4 h-4 text-cyan-400" />
                <span>{dateFormatted}</span>
              </div>
              <span className="text-[11px] text-slate-300 flex items-center gap-1 font-mono-hud">
                <Clock className="w-3 h-3 text-cyan-400" />
                {timeFormatted}
              </span>
              <span className="hidden sm:inline text-[10px] text-slate-400 font-mono-hud">
                JD: <strong className="text-slate-200 font-bold">{julianDate}</strong>
              </span>
            </div>

            {/* Playback Controls */}
            <div className="flex items-center bg-black/60 rounded-lg border border-cyan-500/25 p-0.5 text-[11px] font-space-hud font-bold">
              {/* -10x */}
              <button
                onClick={() => handleSpeedChange(-10)}
                title="Reverse 10x"
                className={`px-2 py-1 rounded transition-colors flex items-center gap-0.5 ${
                  timeSpeed === -10 ? 'bg-cyan-500 text-black font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Rewind className="w-3 h-3" />
                <span className="text-[10px]">10x</span>
              </button>

              {/* -1x */}
              <button
                onClick={() => handleSpeedChange(-1)}
                title="Reverse 1x"
                className={`px-2 py-1 rounded transition-colors ${
                  timeSpeed === -1 ? 'bg-cyan-500 text-black font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                -1x
              </button>

              {/* Pause */}
              <button
                onClick={() => handleSpeedChange(0)}
                title="Pause Simulation"
                className={`px-2.5 py-1 rounded transition-colors ${
                  timeSpeed === 0 ? 'bg-cyan-500 text-black font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Pause className="w-3 h-3" />
              </button>

              {/* NOW (Reset to live UTC) */}
              <button
                onClick={handleResetToNow}
                title="Reset to Real-Time UTC Now"
                className={`px-2.5 py-1 rounded transition-colors text-[10px] font-bold ${
                  Math.abs(simulationDays) < 0.1 && timeSpeed === 1
                    ? 'bg-emerald-500 text-black shadow-[0_0_8px_#10b981]'
                    : 'text-amber-300 hover:bg-amber-500/20'
                }`}
              >
                NOW
              </button>

              {/* 1x */}
              <button
                onClick={() => handleSpeedChange(1)}
                title="Real-Time 1x"
                className={`px-2 py-1 rounded transition-colors ${
                  timeSpeed === 1 ? 'bg-cyan-500 text-black font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                1x
              </button>

              {/* 10x */}
              <button
                onClick={() => handleSpeedChange(10)}
                title="Forward 10x"
                className={`px-2 py-1 rounded transition-colors flex items-center gap-0.5 ${
                  timeSpeed === 10 ? 'bg-cyan-500 text-black font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                <span className="text-[10px]">10x</span>
                <FastForward className="w-3 h-3" />
              </button>

              {/* 50x Warp */}
              <button
                onClick={() => handleSpeedChange(50)}
                title="Warp 50x"
                className={`px-2 py-1 rounded transition-colors flex items-center gap-0.5 ${
                  timeSpeed === 50 ? 'bg-cyan-500 text-black font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Zap className="w-3 h-3 text-amber-400" />
                <span className="text-[10px]">50x</span>
              </button>
            </div>
          </div>

          {/* Bottom Row: Time Scrubbing Slider */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-space-hud font-semibold text-slate-400 w-12 text-left">-1 YEAR</span>
            <div className="relative flex-1 flex items-center">
              <input
                type="range"
                min="-365"
                max="365"
                step="0.5"
                value={simulationDays}
                onChange={(e) => {
                  setSimulationDays(parseFloat(e.target.value));
                }}
                className="w-full h-1.5 bg-cyan-950 rounded-lg appearance-none cursor-pointer accent-cyan-400 border border-cyan-500/30"
              />
              {/* Zero Marker */}
              <div className="absolute left-1/2 -translate-x-1/2 w-0.5 h-3 bg-emerald-400 pointer-events-none" />
            </div>
            <span className="text-[10px] font-space-hud font-semibold text-slate-400 w-12 text-right">+1 YEAR</span>
          </div>
        </div>
      </div>
    </div>
  );
};
