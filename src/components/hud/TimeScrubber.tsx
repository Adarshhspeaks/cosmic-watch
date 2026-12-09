import React from 'react';
import {
  Pause,
  Play,
  FastForward,
  Rewind,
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

  const dateFormatted = currentSimulatedDate.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric'
  });

  const timeFormatted = currentSimulatedDate.toTimeString().split(' ')[0];
  const isLiveNow = Math.abs(simulationDays) < 0.1 && timeSpeed === 1;

  return (
    <div className="pointer-events-auto w-full max-w-xl">
      <div className="hud-panel px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-2xl flex flex-col gap-1.5">
        {/* Top Row: Timestamp + Compact Playback Controls */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs min-w-0">
            <span className="font-mono-hud font-semibold text-white whitespace-nowrap">
              {dateFormatted}
            </span>
            <span className="hidden sm:inline font-mono-hud text-slate-400 text-[11px] whitespace-nowrap">
              {timeFormatted} UTC
            </span>
          </div>

          <div className="flex items-center gap-0.5 bg-white/[0.04] rounded-full border border-white/[0.08] p-0.5 text-[10px] sm:text-[11px] font-mono-hud shrink-0">
            <button
              onClick={() => handleSpeedChange(-10)}
              title="Reverse 10x"
              className={`hidden sm:flex px-2 py-0.5 rounded-full transition-colors items-center gap-0.5 ${
                timeSpeed === -10 ? 'bg-sky-400 text-slate-950 font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Rewind className="w-2.5 h-2.5" />
              <span>10x</span>
            </button>

            <button
              onClick={() => handleSpeedChange(-1)}
              title="Reverse 1x"
              className={`px-1.5 sm:px-2 py-0.5 rounded-full transition-colors ${
                timeSpeed === -1 ? 'bg-sky-400 text-slate-950 font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              -1x
            </button>

            <button
              onClick={() => handleSpeedChange(timeSpeed === 0 ? 1 : 0)}
              title={timeSpeed === 0 ? 'Resume (Space)' : 'Pause (Space)'}
              className={`p-1 rounded-full transition-colors mx-0.5 ${
                timeSpeed === 0 ? 'bg-amber-400 text-slate-950' : 'text-slate-200 hover:text-white hover:bg-white/10'
              }`}
            >
              {timeSpeed === 0 ? <Play className="w-3 h-3 fill-current" /> : <Pause className="w-3 h-3" />}
            </button>

            <button
              onClick={handleResetToNow}
              title="Snap to Live Real-Time"
              className={`px-2 py-0.5 rounded-full transition-colors font-sans-hud font-medium ${
                isLiveNow
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              Live
            </button>

            <button
              onClick={() => handleSpeedChange(1)}
              title="Real-Time 1x"
              className={`px-1.5 sm:px-2 py-0.5 rounded-full transition-colors ${
                timeSpeed === 1 ? 'bg-sky-400 text-slate-950 font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              1x
            </button>

            <button
              onClick={() => handleSpeedChange(10)}
              title="Forward 10x"
              className={`px-1.5 sm:px-2 py-0.5 rounded-full transition-colors flex items-center gap-0.5 ${
                timeSpeed === 10 ? 'bg-sky-400 text-slate-950 font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>10x</span>
              <FastForward className="w-2.5 h-2.5 hidden sm:inline" />
            </button>

            <button
              onClick={() => handleSpeedChange(50)}
              title="Warp 50x"
              className={`hidden sm:flex px-2 py-0.5 rounded-full transition-colors items-center gap-0.5 ${
                timeSpeed === 50 ? 'bg-sky-400 text-slate-950 font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Zap className="w-2.5 h-2.5 text-amber-400" />
              <span>50x</span>
            </button>
          </div>
        </div>

        {/* Bottom Row: Smooth Timeline Scrubber */}
        <div className="flex items-center gap-2.5">
          <span className="text-[10px] font-mono-hud text-slate-500 w-8 shrink-0">-1y</span>
          <div className="relative flex-1 flex items-center">
            <input
              type="range"
              min="-365"
              max="365"
              step="0.5"
              value={simulationDays}
              onChange={(e) => setSimulationDays(parseFloat(e.target.value))}
              className="w-full hud-slider cursor-pointer"
            />
            <div className="absolute left-1/2 -translate-x-1/2 w-0.5 h-2 bg-emerald-400/70 rounded-full pointer-events-none" />
          </div>
          <span className="text-[10px] font-mono-hud text-slate-500 w-8 text-right shrink-0">+1y</span>
        </div>
      </div>
    </div>
  );
};
