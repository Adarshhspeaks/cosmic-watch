import React from 'react';
import { motion } from 'framer-motion';
import {
  Pause,
  Play,
  FastForward,
  Rewind,
  Zap
} from 'lucide-react';
import { useAsteroid } from '../../context/AsteroidContext';
import { soundFx } from '../../services/soundEffects';
import { SpotlightPanel } from '../common/MotionPrimitives';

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

  const speedButton = (
    speed: number,
    content: React.ReactNode,
    title: string,
    extraClass = ''
  ) => {
    const active = timeSpeed === speed;
    return (
      <button
        onClick={() => handleSpeedChange(speed)}
        title={title}
        className={`relative px-1.5 sm:px-2 py-0.5 rounded-full transition-colors items-center gap-0.5 ${extraClass} ${
          active ? 'text-slate-950 font-semibold' : 'text-slate-400 hover:text-white'
        }`}
      >
        {active && (
          <motion.span
            layoutId="speedPillHighlight"
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="absolute inset-0 rounded-full bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.45)]"
          />
        )}
        <span className="relative z-10 flex items-center gap-0.5">{content}</span>
      </button>
    );
  };

  return (
    <div className="pointer-events-auto w-full max-w-2xl">
      <SpotlightPanel className="px-3 py-1.5 sm:px-3.5 rounded-2xl sm:rounded-full flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3">
        {/* Left: Epoch Readout */}
        <div className="flex items-center justify-between sm:justify-start gap-2 shrink-0">
          <div className="flex items-center gap-1.5 text-[11px] min-w-0">
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isLiveNow ? 'bg-emerald-400 animate-pulse' : 'bg-sky-400'}`} />
            <span className="font-mono-hud font-semibold text-white whitespace-nowrap">
              {dateFormatted}
            </span>
            <span className="hidden lg:inline font-mono-hud text-slate-400 text-[10px] whitespace-nowrap">
              {timeFormatted}
            </span>
          </div>

          {/* Mobile Playback Buttons (inline on right side of row 1 on xs screens) */}
          <div className="flex sm:hidden items-center gap-0.5 bg-white/[0.04] rounded-full border border-white/[0.08] p-0.5 text-[10px] font-mono-hud shrink-0">
            {speedButton(-1, '-1x', 'Reverse 1x', 'flex')}
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => handleSpeedChange(timeSpeed === 0 ? 1 : 0)}
              title={timeSpeed === 0 ? 'Resume (Space)' : 'Pause (Space)'}
              className={`p-1 rounded-full transition-colors mx-0.5 ${
                timeSpeed === 0 ? 'bg-amber-400 text-slate-950' : 'text-slate-200 hover:text-white'
              }`}
            >
              {timeSpeed === 0 ? <Play className="w-2.5 h-2.5 fill-current" /> : <Pause className="w-2.5 h-2.5" />}
            </motion.button>
            <button
              onClick={handleResetToNow}
              className={`px-1.5 py-0.5 rounded-full font-sans-hud font-medium ${
                isLiveNow ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-300'
              }`}
            >
              Live
            </button>
            {speedButton(1, '1x', 'Real-Time 1x', 'flex')}
            {speedButton(10, '10x', 'Forward 10x', 'flex')}
          </div>
        </div>

        {/* Center (Desktop): Compact Playback Controls */}
        <div className="hidden sm:flex items-center gap-0.5 bg-white/[0.04] rounded-full border border-white/[0.08] p-0.5 text-[10px] font-mono-hud shrink-0">
          {speedButton(
            -10,
            <>
              <Rewind className="w-2.5 h-2.5" />
              <span>10x</span>
            </>,
            'Reverse 10x',
            'hidden md:flex'
          )}

          {speedButton(-1, '-1x', 'Reverse 1x', 'flex')}

          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => handleSpeedChange(timeSpeed === 0 ? 1 : 0)}
            title={timeSpeed === 0 ? 'Resume (Space)' : 'Pause (Space)'}
            className={`p-1 rounded-full transition-colors mx-0.5 ${
              timeSpeed === 0 ? 'bg-amber-400 text-slate-950' : 'text-slate-200 hover:text-white hover:bg-white/10'
            }`}
          >
            {timeSpeed === 0 ? <Play className="w-3 h-3 fill-current" /> : <Pause className="w-3 h-3" />}
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.94 }}
            onClick={handleResetToNow}
            title="Snap to Live Real-Time"
            className={`px-2 py-0.5 rounded-full transition-colors font-sans-hud font-medium ${
              isLiveNow
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                : 'text-slate-300 hover:text-white hover:bg-white/10'
            }`}
          >
            Live
          </motion.button>

          {speedButton(1, '1x', 'Real-Time 1x', 'flex')}

          {speedButton(
            10,
            <>
              <span>10x</span>
              <FastForward className="w-2.5 h-2.5 hidden lg:inline" />
            </>,
            'Forward 10x',
            'flex'
          )}

          {speedButton(
            50,
            <>
              <Zap className="w-2.5 h-2.5 text-amber-400" />
              <span>50x</span>
            </>,
            'Warp 50x',
            'hidden md:flex'
          )}
        </div>

        {/* Right: Sleek Timeline Scrubber */}
        <div className="flex items-center gap-2 flex-1 min-w-[120px]">
          <span className="text-[10px] font-mono-hud text-slate-500 shrink-0">-1y</span>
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
          <span className="text-[10px] font-mono-hud text-slate-500 shrink-0">+1y</span>
        </div>
      </SpotlightPanel>
    </div>
  );
};
