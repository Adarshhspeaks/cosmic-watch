import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import {
  createAsteroidGeometry,
  getAsteroidTexture,
  getAsteroidBumpMap,
  type AsteroidSurfaceType
} from '../../services/textureGenerator';
import { Eye, RotateCw } from 'lucide-react';

interface AsteroidPreview3DProps {
  asteroidId: string;
  asteroidName: string;
  isHazardous?: boolean;
  category?: string;
}

const AsteroidRockMesh: React.FC<{
  asteroidId: string;
  asteroidName: string;
  isHazardous?: boolean;
  category?: string;
}> = ({ asteroidId, asteroidName, isHazardous, category }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const moonletRef = useRef<THREE.Mesh>(null);

  const seed = useMemo(() => {
    let hash = 0;
    const str = `${asteroidId}_${asteroidName}`;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash);
  }, [asteroidId, asteroidName]);

  const { surfaceType, morphology } = useMemo<{
    surfaceType: AsteroidSurfaceType;
    morphology: 'oblong' | 'boulder' | 'contact_binary' | 'faceted';
  }>(() => {
    if (asteroidId === '101955') {
      return { surfaceType: 'bennu', morphology: 'boulder' };
    }
    if (asteroidId === '162173') {
      return { surfaceType: 'ryugu', morphology: 'boulder' };
    }
    if (asteroidId === '433') {
      return { surfaceType: 'eros', morphology: 'oblong' };
    }
    if (asteroidId === '951' || asteroidId === '243') {
      return { surfaceType: 'gaspra', morphology: 'oblong' };
    }
    if (asteroidId === '16') {
      return { surfaceType: 'psyche', morphology: 'faceted' };
    }
    if (asteroidId === '65803' || category === 'missions') {
      return { surfaceType: 'rubble', morphology: 'oblong' };
    }
    if (asteroidId === '99942') {
      return { surfaceType: 'apophis', morphology: 'oblong' };
    }
    if (isHazardous) {
      return { surfaceType: 'stony', morphology: 'oblong' };
    }
    return { surfaceType: 'stony', morphology: 'oblong' };
  }, [asteroidId, isHazardous, category]);

  const textureLoader = useMemo(() => new THREE.TextureLoader(), []);
  const normalMap = useMemo(() => {
    const t = textureLoader.load('/textures/asteroid_rock_normal.jpg');
    t.anisotropy = 8;
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    return t;
  }, [textureLoader]);
  const bumpMap = useMemo(() => {
    const t = textureLoader.load('/textures/asteroid_rock_bump.jpg');
    t.anisotropy = 8;
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    return t;
  }, [textureLoader]);

  const geo = useMemo(() => createAsteroidGeometry(1.35, seed % 1000, morphology), [seed, morphology]);
  const tex = useMemo(() => getAsteroidTexture(surfaceType, seed % 1000), [surfaceType, seed]);
  const bump = useMemo(() => getAsteroidBumpMap(seed % 1000), [seed]);

  const isBinary = asteroidId === '65803';
  const moonletGeo = useMemo(() => {
    if (!isBinary) return null;
    return createAsteroidGeometry(0.48, (seed + 99) % 1000, 'boulder');
  }, [isBinary, seed]);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.45;
      meshRef.current.rotation.x += delta * 0.15;
    }
    if (moonletRef.current) {
      const angle = Date.now() * 0.0015;
      moonletRef.current.position.set(Math.cos(angle) * 2.5, Math.sin(angle * 0.5) * 0.5, Math.sin(angle) * 2.5);
      moonletRef.current.rotation.y += delta * 0.6;
    }
  });

  return (
    <group>
      <mesh ref={meshRef} geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial
          map={tex}
          normalMap={normalMap}
          normalScale={new THREE.Vector2(1.3, 1.3)}
          bumpMap={bumpMap || bump}
          bumpScale={0.28}
          roughness={0.92}
          metalness={surfaceType === 'metallic' || surfaceType === 'psyche' ? 0.65 : 0.05}
        />
      </mesh>

      {isBinary && moonletGeo && (
        <mesh ref={moonletRef} geometry={moonletGeo} castShadow receiveShadow>
          <meshStandardMaterial
            map={tex}
            normalMap={normalMap}
            normalScale={new THREE.Vector2(1.1, 1.1)}
            bumpMap={bumpMap || bump}
            bumpScale={0.22}
            roughness={0.94}
            metalness={0.05}
          />
        </mesh>
      )}
    </group>
  );
};

export const AsteroidPreview3D: React.FC<AsteroidPreview3DProps> = (props) => {
  return (
    <div className="relative w-full h-48 rounded-xl bg-gradient-to-b from-[#060b16] to-[#02050d] border border-white/10 overflow-hidden shadow-inner">
      {/* 3D WebGL Canvas */}
      <Canvas
        camera={{ position: [0, 1.1, 3.6], fov: 42 }}
        gl={{
          antialias: true,
          alpha: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1
        }}
      >
        <ambientLight intensity={0.45} />
        <directionalLight position={[4, 3, 3]} intensity={2.8} castShadow />
        <pointLight position={[-3, -2, -2]} intensity={0.5} color="#38bdf8" />
        <AsteroidRockMesh {...props} />
        <OrbitControls enableZoom={false} enablePan={false} autoRotate={false} />
      </Canvas>

      {/* Subtle Overlay Pills */}
      <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-950/75 border border-white/10 text-[10px] font-medium text-sky-300 backdrop-blur-md">
        <Eye className="w-3 h-3 text-sky-400" />
        <span>3D Shape</span>
      </div>

      <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-950/75 border border-white/10 text-[10px] text-slate-400 backdrop-blur-md">
        <RotateCw className="w-2.5 h-2.5" />
        <span>Drag to rotate</span>
      </div>
    </div>
  );
};
