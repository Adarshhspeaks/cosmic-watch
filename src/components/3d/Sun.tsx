import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { soundFx } from '../../services/soundEffects';

export const Sun: React.FC<{
  showLabels?: boolean;
  onClick?: () => void;
}> = ({ showLabels = true, onClick }) => {
  const sunCoreRef = useRef<THREE.Mesh>(null);
  const coronaRef = useRef<THREE.Mesh>(null);
  const outerGlowRef = useRef<THREE.Mesh>(null);
  const flareRingRef = useRef<THREE.Mesh>(null);

  const sunTexture = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const tex = loader.load('/textures/sun_map.jpg');
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useFrame((_, delta) => {
    if (sunCoreRef.current) {
      sunCoreRef.current.rotation.y += delta * 0.06;
    }
    if (coronaRef.current) {
      coronaRef.current.rotation.z -= delta * 0.04;
      const scale = 1.0 + Math.sin(Date.now() * 0.003) * 0.05;
      coronaRef.current.scale.set(scale, scale, scale);
    }
    if (outerGlowRef.current) {
      const pulse = 1.0 + Math.cos(Date.now() * 0.002) * 0.08;
      outerGlowRef.current.scale.set(pulse, pulse, pulse);
    }
    if (flareRingRef.current) {
      flareRingRef.current.rotation.z += delta * 0.02;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* High-intensity Sun Omnidirectional Light */}
      <pointLight color="#fff7ed" intensity={4.2} distance={380} decay={1.1} />
      <ambientLight color="#0f172a" intensity={0.5} />

      {/* Sun Mesh Group */}
      <group
        onClick={(e) => {
          e.stopPropagation();
          soundFx.playLockOn();
          onClick?.();
        }}
      >
        {/* Core Radiant Photosphere */}
        <mesh ref={sunCoreRef}>
          <sphereGeometry args={[2.0, 64, 64]} />
          <meshBasicMaterial map={sunTexture} color="#ffffff" />
        </mesh>

        {/* Inner Convective Corona Layer */}
        <mesh ref={coronaRef}>
          <sphereGeometry args={[2.35, 36, 36]} />
          <meshBasicMaterial
            color="#ff6600"
            transparent
            opacity={0.4}
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
          />
        </mesh>

        {/* Outer Radiant Flare Glow */}
        <mesh ref={outerGlowRef}>
          <sphereGeometry args={[2.95, 32, 32]} />
          <meshBasicMaterial
            color="#ff3300"
            transparent
            opacity={0.18}
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
          />
        </mesh>

        {/* Dynamic Solar Equator Flare Disk */}
        <mesh ref={flareRingRef} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.1, 3.8, 64]} />
          <meshBasicMaterial
            color="#fbbf24"
            transparent
            opacity={0.12}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Sun Label Tag */}
      {showLabels && (
        <Html
          position={[0, 2.7, 0]}
          center
          distanceFactor={35}
          zIndexRange={[90, 0]}
          style={{
            pointerEvents: 'none',
            userSelect: 'none',
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: '10px',
            color: '#fbbf24',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            fontWeight: 'bold',
            whiteSpace: 'nowrap',
            textShadow: '0 0 10px rgba(251, 191, 36, 0.9)'
          }}
        >
          <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-black/80 border border-amber-500/40 shadow-[0_0_12px_rgba(251,191,36,0.4)]">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_6px_#fbbf24]" />
            <span>☉ SUN (SOL)</span>
          </div>
        </Html>
      )}
    </group>
  );
};
