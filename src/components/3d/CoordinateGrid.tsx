import React, { useMemo } from 'react';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AU_SCALE, MOON_ORBIT_RADIUS } from '../../services/orbitMath';

export const CoordinateGrid: React.FC<{ showLabels?: boolean }> = ({ showLabels = true }) => {
  const rings = [
    { radius: MOON_ORBIT_RADIUS, label: '1 LD', color: '#38bdf8', opacity: 0.22 },
    { radius: MOON_ORBIT_RADIUS * 6, label: '6 LD', color: '#60a5fa', opacity: 0.14 },
    { radius: AU_SCALE * 0.5, label: '0.5 AU', color: '#818cf8', opacity: 0.12 },
    { radius: AU_SCALE, label: '1.0 AU', color: '#38bdf8', opacity: 0.24 },
    { radius: AU_SCALE * 2, label: '2.0 AU', color: '#94a3b8', opacity: 0.12 }
  ];

  const cardinalLines = useMemo(() => {
    const pts = [
      new THREE.Vector3(-AU_SCALE * 2.4, 0, 0),
      new THREE.Vector3(AU_SCALE * 2.4, 0, 0),
      new THREE.Vector3(0, 0, -AU_SCALE * 2.4),
      new THREE.Vector3(0, 0, AU_SCALE * 2.4)
    ];
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.08
    });
    return new THREE.LineSegments(geo, mat);
  }, []);

  return (
    <group position={[0, -0.05, 0]}>
      {/* Subtle Ecliptic Grid Plane */}
      <gridHelper
        args={[AU_SCALE * 4.8, 48, '#1e293b', '#0b1322']}
        position={[0, 0, 0]}
      />

      {/* Concentric Distance Rings */}
      {rings.map((ring) => (
        <group key={ring.label}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[ring.radius - 0.025, ring.radius + 0.025, 128]} />
            <meshBasicMaterial
              color={ring.color}
              transparent
              opacity={ring.opacity}
              side={THREE.DoubleSide}
            />
          </mesh>

          {showLabels && (
            <Html
              position={[ring.radius, 0, 0]}
              center
              distanceFactor={32}
              style={{
                pointerEvents: 'none',
                userSelect: 'none',
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '9px',
                color: '#94a3b8',
                whiteSpace: 'nowrap'
              }}
            >
              <div className="px-1.5 py-0.5 rounded-full bg-slate-950/75 border border-white/10">
                {ring.label}
              </div>
            </Html>
          )}
        </group>
      ))}

      {/* Cardinal Axes Lines */}
      <primitive object={cardinalLines} />
    </group>
  );
};
