import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { soundFx } from '../../services/soundEffects';

export const Sun: React.FC<{
  showLabels?: boolean;
  onClick?: () => void;
  onHover?: (hovered: boolean) => void;
}> = ({ showLabels = true, onClick, onHover }) => {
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

  // Soft radial solar corona sprite texture
  const coronaSpriteTex = useMemo(() => {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const half = size / 2;
      const g = ctx.createRadialGradient(half, half, 0, half, half, half);
      g.addColorStop(0, 'rgba(255, 247, 237, 0.95)');
      g.addColorStop(0.18, 'rgba(253, 186, 116, 0.55)');
      g.addColorStop(0.42, 'rgba(249, 115, 22, 0.18)');
      g.addColorStop(0.75, 'rgba(234, 88, 12, 0.04)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);
    }
    const tex = new THREE.CanvasTexture(canvas);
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
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          onHover?.(true);
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
          onHover?.(false);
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

        {/* Soft Volumetric Corona Halo Sprite */}
        <sprite scale={[14, 14, 1]}>
          <spriteMaterial
            map={coronaSpriteTex}
            transparent
            opacity={0.75}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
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
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: '10px',
            whiteSpace: 'nowrap'
          }}
        >
          <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-950/75 border border-amber-400/30 text-amber-200 backdrop-blur-md">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            <span className="font-medium">Sun</span>
          </div>
        </Html>
      )}
    </group>
  );
};
