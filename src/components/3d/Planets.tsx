import React, { useMemo } from 'react';
import { PLANETS } from '../../services/orbitMath';
import { CelestialPlanet } from './CelestialPlanet';
import type { CelestialBodyData, MoonDef } from '../../services/celestialData';

interface PlanetsProps {
  simulationDays: number;
  showOrbits?: boolean;
  showMoonOrbits?: boolean;
  showLabels?: boolean;
  selectedBodyId?: string | null;
  onSelectPlanet: (data: CelestialBodyData, pos: [number, number, number]) => void;
  onSelectMoon?: (moon: MoonDef, planet: CelestialBodyData, pos: [number, number, number]) => void;
  onHoverTarget?: (target: { name: string; subtitle: string; color: string } | null) => void;
}

export const Planets: React.FC<PlanetsProps> = ({
  simulationDays,
  showOrbits = true,
  showMoonOrbits = true,
  showLabels = true,
  selectedBodyId,
  onSelectPlanet,
  onSelectMoon,
  onHoverTarget
}) => {
  // Exclude Earth because it has its own dedicated high-res Earth.tsx component
  const otherPlanets = useMemo(() => PLANETS.filter((p) => p.id !== 'earth'), []);

  return (
    <group>
      {otherPlanets.map((planet) => (
        <CelestialPlanet
          key={planet.id}
          planet={planet}
          simulationDays={simulationDays}
          showOrbits={showOrbits}
          showMoonOrbits={showMoonOrbits}
          showLabels={showLabels}
          isSelected={selectedBodyId === planet.id}
          onSelectPlanet={onSelectPlanet}
          onSelectMoon={onSelectMoon}
          onHoverTarget={onHoverTarget}
        />
      ))}
    </group>
  );
};
