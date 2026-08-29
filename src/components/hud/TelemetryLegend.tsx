import React, { useState } from 'react';
import { Eye, ChevronDown, ChevronUp } from 'lucide-react';
import { soundFx } from '../../services/soundEffects';

export const TelemetryLegend: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-3 right-3 z-30 pointer-events-none">
      <div className="pointer-events-auto">
        <div className="hud-panel p-3 rounded-xl border border-cyan-500/25 shadow-2xl backdrop-blur-md max-w-xs font-space-hud text-xs">
          <div className="hud-corner-tl" />
          <div className="hud-corner-tr" />
          <div className="hud-corner-bl" />
          <div className="hud-corner-br" />

          {/* Toggle Header */}
          <button
            onClick={() => {
              soundFx.playBlip(700, 0.02);
              setIsOpen(!isOpen);
            }}
            className="w-full flex items-center justify-between text-cyan-300 font-bold tracking-wider uppercase text-xs hover:text-white"
          >
            <div className="flex items-center gap-2">
              <Eye className="w-3.5 h-3.5 text-cyan-400" />
              <span>RADAR & CELESTIAL LEGEND</span>
            </div>
            {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>

          {/* Collapsible Content */}
          {isOpen && (
            <div className="mt-2.5 pt-2.5 border-t border-cyan-500/20 space-y-2.5 text-slate-200">
              {/* Color Code */}
              <div className="space-y-1.5 text-xs font-sans-hud">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#00f0ff]" />
                  <span>Safe Near-Earth Asteroid (NEO)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_8px_#ff3366]" />
                  <span className="text-red-300 font-semibold">Potentially Hazardous (PHA)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-[0_0_8px_#f59e0b]" />
                  <span>Main Asteroid Belt & Trojans</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
                  <span>Planets & Moons</span>
                </div>
              </div>

              {/* Navigation Guide */}
              <div className="pt-2 border-t border-white/10 text-[11px] text-slate-300 font-space-hud space-y-1 leading-relaxed">
                <div>• <strong className="text-cyan-300">Left Click + Drag:</strong> Orbit 3D View</div>
                <div>• <strong className="text-cyan-300">Right Click + Drag:</strong> Pan Scene</div>
                <div>• <strong className="text-cyan-300">Scroll Wheel:</strong> Zoom In / Out</div>
                <div>• <strong className="text-cyan-300">Click Celestial Body:</strong> 3D Lock-On</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
