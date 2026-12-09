import React, { useMemo } from 'react';
import { Html, Line } from '@react-three/drei';
import type { AsteroidWithOrbit } from '../../types/asteroid';
import {
  calculateDistanceKm,
  formatDistance,
  getEarthPositionAtDays
} from '../../services/orbitMath';

interface EarthAsteroidVectorProps {
  asteroid: AsteroidWithOrbit;
  simulationDays: number;
  showLabels?: boolean;
}

/**
 * Draws a dashed 3D vector line between Earth and the currently selected asteroid,
 * with a midpoint telemetry pill showing live distance in Lunar Distances (LD) and km.
 */
export const EarthAsteroidVector: React.FC<EarthAsteroidVectorProps> = ({
  asteroid,
  simulationDays,
  showLabels = true
}) => {
  const { earthPos, asteroidPos, midpoint, ldStr, kmStr, isHazardous } = useMemo(() => {
    const earth = getEarthPositionAtDays(simulationDays);
    const orbitPoints = asteroid.computedOrbit?.points;
    let astPos: [number, number, number] = asteroid.computedOrbit?.currentPosition || [15, 0, 15];

    if (orbitPoints && orbitPoints.length > 0) {
      const periodDays = asteroid.computedOrbit?.periodDays || 450;
      const progress = ((simulationDays / periodDays) % 1 + 1) % 1;
      const index = Math.floor(progress * (orbitPoints.length - 1));
      if (orbitPoints[index]) {
        astPos = orbitPoints[index];
      }
    }

    const mid: [number, number, number] = [
      (earth[0] + astPos[0]) / 2,
      (earth[1] + astPos[1]) / 2 + 0.35,
      (earth[2] + astPos[2]) / 2
    ];

    const distKm = calculateDistanceKm(astPos, earth);
    const formatted = formatDistance(distKm);

    return {
      earthPos: earth,
      asteroidPos: astPos,
      midpoint: mid,
      ldStr: formatted.ldStr,
      kmStr: formatted.kmStr,
      isHazardous: asteroid.is_potentially_hazardous_asteroid
    };
  }, [asteroid, simulationDays]);

  const lineColor = isHazardous ? '#fb7185' : '#38bdf8';

  return (
    <group>
      <Line
        points={[earthPos, asteroidPos]}
        color={lineColor}
        lineWidth={1.4}
        dashed
        dashSize={0.55}
        gapSize={0.35}
        transparent
        opacity={0.75}
      />

      {showLabels && (
        <Html
          position={midpoint}
          center
          distanceFactor={26}
          zIndexRange={[80, 0]}
          style={{ pointerEvents: 'none', userSelect: 'none' }}
        >
          <div
            className={`px-2.5 py-1 rounded-full border backdrop-blur-md text-[10px] font-mono-hud whitespace-nowrap shadow-lg flex items-center gap-1.5 ${
              isHazardous
                ? 'bg-slate-950/85 border-rose-400/40 text-rose-200'
                : 'bg-slate-950/85 border-sky-400/35 text-sky-200'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isHazardous ? 'bg-rose-400' : 'bg-sky-400'
              }`}
            />
            <span className="font-semibold text-white">{ldStr}</span>
            <span className="text-slate-400">({kmStr})</span>
          </div>
        </Html>
      )}
    </group>
  );
};
