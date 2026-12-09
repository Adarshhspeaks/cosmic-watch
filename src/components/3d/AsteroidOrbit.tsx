import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { AsteroidWithOrbit } from '../../types/asteroid';

interface AsteroidOrbitProps {
  asteroid: AsteroidWithOrbit;
  isSelected: boolean;
  isHovered: boolean;
}

export const AsteroidOrbit: React.FC<AsteroidOrbitProps> = ({
  asteroid,
  isSelected,
  isHovered
}) => {
  const points = asteroid.computedOrbit?.points;
  const isHazardous = asteroid.is_potentially_hazardous_asteroid;

  const lineMesh = useMemo(() => {
    if (!points || points.length === 0) return null;
    const vectors = points.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
    const geo = new THREE.BufferGeometry().setFromPoints(vectors);

    let color = isHazardous ? '#f43f5e' : '#38bdf8';
    let opacity = 0.08;
    let linewidth = 1;

    if (isSelected) {
      color = '#ffffff';
      opacity = 0.9;
      linewidth = 2.5;
    } else if (isHovered) {
      color = isHazardous ? '#fb7185' : '#7dd3fc';
      opacity = 0.65;
      linewidth = 1.8;
    }

    const mat = new THREE.LineBasicMaterial({
      color: new THREE.Color(color),
      transparent: true,
      opacity,
      linewidth,
      blending: THREE.AdditiveBlending
    });

    return new THREE.Line(geo, mat);
  }, [points, isHazardous, isSelected, isHovered]);

  if (!lineMesh) return null;

  return <primitive object={lineMesh} />;
};
