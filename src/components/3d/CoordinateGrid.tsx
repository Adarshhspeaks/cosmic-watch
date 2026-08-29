import React, { useMemo } from 'react';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AU_SCALE, MOON_ORBIT_RADIUS } from '../../services/orbitMath';

export const CoordinateGrid: React.FC = () => {
  const rings = [
    { radius: MOON_ORBIT_RADIUS, label: '1 LD (384,400 km)', color: '#4cc9f0', opacity: 0.25 },
    { radius: MOON_ORBIT_RADIUS * 3, label: '3 LD (~1.15M km)', color: '#4361ee', opacity: 0.15 },
    { radius: MOON_ORBIT_RADIUS * 6, label: '6 LD (~2.3M km)', color: '#3a0ca3', opacity: 0.12 },
    { radius: AU_SCALE * 0.5, label: '0.5 AU', color: '#7209b7', opacity: 0.1 },
    { radius: AU_SCALE, label: '1.0 AU (Earth Orbit)', color: '#00f0ff', opacity: 0.28 }
  ];

  const cardinalLines = useMemo(() => {
    const pts = [
      new THREE.Vector3(-AU_SCALE * 1.5, 0, 0),
      new THREE.Vector3(AU_SCALE * 1.5, 0, 0),
      new THREE.Vector3(0, 0, -AU_SCALE * 1.5),
      new THREE.Vector3(0, 0, AU_SCALE * 1.5)
    ];
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.12
    });
    return new THREE.LineSegments(geo, mat);
  }, []);

  return (
    <group position={[0, -0.05, 0]}>
      {/* Subtle Ecliptic Grid Plane */}
      <gridHelper
        args={[AU_SCALE * 3.2, 48, '#00f0ff', '#0d2238']}
        position={[0, 0, 0]}
      />

      {/* Concentric Distance Rings */}
      {rings.map((ring, idx) => (
        <group key={idx}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[ring.radius - 0.02, ring.radius + 0.02, 120]} />
            <meshBasicMaterial
              color={ring.color}
              transparent
              opacity={ring.opacity}
            />
          </mesh>

          {/* Distance Label Tag */}
          <Html
            position={[ring.radius, 0, 0]}
            center
            distanceFactor={30}
            style={{
              pointerEvents: 'none',
              userSelect: 'none',
              fontFamily: "'JetBrains Mono', 'Space Mono', monospace",
              fontSize: '9px',
              color: ring.color,
              opacity: 0.65,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              whiteSpace: 'nowrap'
            }}
          >
            {ring.label}
          </Html>
        </group>
      ))}

      {/* Cardinal Axes Lines */}
      <primitive object={cardinalLines} />
    </group>
  );
};
