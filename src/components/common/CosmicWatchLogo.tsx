import React from 'react';

interface CosmicWatchLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  animate?: boolean;
  className?: string;
}

export const CosmicWatchLogo: React.FC<CosmicWatchLogoProps> = ({
  size = 'md',
  showText = true,
  animate = true,
  className = ''
}) => {
  const iconDimensions = {
    sm: { w: 32, h: 32, textScale: 'scale-[0.85]' },
    md: { w: 42, h: 42, textScale: 'scale-100' },
    lg: { w: 60, h: 60, textScale: 'scale-125' }
  }[size];

  return (
    <div className={`flex items-center gap-3.5 select-none ${className}`}>
      {/* Dynamic Emblem Graphic */}
      <div
        className="relative flex-shrink-0 flex items-center justify-center"
        style={{ width: iconDimensions.w, height: iconDimensions.h }}
      >
        <svg
          viewBox="0 0 120 120"
          className="w-full h-full overflow-visible"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Glowing Celestial Body Gradient */}
            <radialGradient id="cwPlanetGlow" cx="42%" cy="38%" r="60%">
              <stop offset="0%" stopColor="#cffafe" />
              <stop offset="25%" stopColor="#38bdf8" />
              <stop offset="65%" stopColor="#0284c7" />
              <stop offset="90%" stopColor="#075985" />
              <stop offset="100%" stopColor="#082f49" />
            </radialGradient>

            {/* Atmosphere Halo Glow Filter */}
            <filter id="cwHaloGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Satellite Beacon Glow Filter */}
            <filter id="cwDotGlow" x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Outer Orbital Ring (Heliocentric Orbit) */}
          <circle
            cx="60"
            cy="60"
            r="48"
            fill="none"
            stroke="#00f0ff"
            strokeWidth="1.2"
            strokeOpacity="0.55"
          />

          {/* Outer Satellite / Watch Dot (3 o'clock position) */}
          <g className={animate ? 'animate-pulse' : ''} style={{ animationDuration: '3s' }}>
            <circle
              cx="108"
              cy="60"
              r="4.2"
              fill="#ffffff"
              filter="url(#cwDotGlow)"
            />
          </g>

          {/* Inclined Orbit Ring 1 (Tilted +28°) */}
          <ellipse
            cx="60"
            cy="60"
            rx="45"
            ry="19"
            fill="none"
            stroke="#00f0ff"
            strokeWidth="1.1"
            strokeOpacity="0.4"
            transform="rotate(28 60 60)"
          />

          {/* Inclined Orbit Ring 2 (Tilted -28°) */}
          <ellipse
            cx="60"
            cy="60"
            rx="45"
            ry="19"
            fill="none"
            stroke="#00f0ff"
            strokeWidth="1.1"
            strokeOpacity="0.4"
            transform="rotate(-28 60 60)"
          />

          {/* Inner Orbiting Beacon / Moonlet Dot (roughly 5 o'clock on inclined orbit) */}
          <circle
            cx="84"
            cy="77"
            r="2.5"
            fill="#38bdf8"
            filter="url(#cwDotGlow)"
          />

          {/* Outer Atmospheric Radiant Aura */}
          <circle
            cx="60"
            cy="60"
            r="26"
            fill="#00f0ff"
            fillOpacity="0.25"
            filter="url(#cwHaloGlow)"
          />

          {/* Central Photorealistic Glowing Celestial Sphere */}
          <circle
            cx="60"
            cy="60"
            r="21"
            fill="url(#cwPlanetGlow)"
            filter="url(#cwHaloGlow)"
          />

          {/* Surface Specular Highlight Glint */}
          <ellipse
            cx="54"
            cy="52"
            rx="9"
            ry="6"
            fill="#ffffff"
            fillOpacity="0.45"
          />
        </svg>
      </div>

      {/* Official Typography Lockup */}
      {showText && (
        <div className="flex flex-col justify-center leading-none tracking-tight">
          {/* Top Line: COSMIC */}
          <div className="font-mono-hud font-black text-white tracking-[0.28em] text-[15px] sm:text-[17px] leading-tight">
            COSMIC
          </div>

          {/* Middle Line: WATCH */}
          <div className="font-mono-hud font-black text-[#00f0ff] tracking-[0.28em] text-[15px] sm:text-[17px] leading-tight drop-shadow-[0_0_8px_rgba(0,240,255,0.6)]">
            WATCH
          </div>

          {/* Subtitle: NEAR-EARTH OBJECT TRACKER */}
          <div className="font-space-hud font-bold text-[#38bdf8] tracking-[0.22em] text-[8px] sm:text-[9px] uppercase mt-0.5 opacity-90">
            NEAR-EARTH OBJECT TRACKER
          </div>
        </div>
      )}
    </div>
  );
};
