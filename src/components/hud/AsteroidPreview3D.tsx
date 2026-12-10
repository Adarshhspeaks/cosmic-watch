import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import {
  createAsteroidGeometry,
  getAsteroidTexture,
  getAsteroidBumpMap,
  getAsteroidRoughnessMap,
  type AsteroidSurfaceType,
  type AsteroidMorphology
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
    morphology: AsteroidMorphology;
  }>(() => {
    if (asteroidId === '101955') return { surfaceType: 'bennu', morphology: 'diamond_top' };
    if (asteroidId === '162173') return { surfaceType: 'ryugu', morphology: 'diamond_top' };
    if (asteroidId === '433') return { surfaceType: 'eros', morphology: 'contact_binary' };
    if (asteroidId === '951' || asteroidId === '243') return { surfaceType: 'gaspra', morphology: 'faceted' };
    if (asteroidId === '16') return { surfaceType: 'psyche', morphology: 'faceted' };
    if (asteroidId === '65803') return { surfaceType: 'rubble', morphology: 'boulder' };
    if (asteroidId === '99942') return { surfaceType: 'apophis', morphology: 'contact_binary' };
    if (category === 'missions') return { surfaceType: 'rubble', morphology: 'boulder' };
    if (isHazardous) return { surfaceType: 'stony', morphology: 'contact_binary' };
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

  const geo = useMemo(
    () => createAsteroidGeometry(1.15, seed % 1000, morphology, 'high'),
    [seed, morphology]
  );
  const tex = useMemo(() => getAsteroidTexture(surfaceType, seed % 1000), [surfaceType, seed]);
  const proceduralBump = useMemo(() => getAsteroidBumpMap(seed % 1000), [seed]);
  const roughnessMap = useMemo(() => getAsteroidRoughnessMap(seed % 1000), [seed]);

  const isBinary = asteroidId === '65803';
  const moonletGeo = useMemo(() => {
    if (!isBinary) return null;
    return createAsteroidGeometry(0.36, (seed + 99) % 1000, 'boulder', 'high');
  }, [isBinary, seed]);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.28;
      meshRef.current.rotation.x += delta * 0.08;
    }
    if (moonletRef.current) {
      const angle = Date.now() * 0.0014;
      moonletRef.current.position.set(
        Math.cos(angle) * 2.25,
        Math.sin(angle * 0.5) * 0.4,
        Math.sin(angle) * 2.25
      );
      moonletRef.current.rotation.y += delta * 0.55;
    }
  });

  const isMetal = surfaceType === 'metallic' || surfaceType === 'psyche';

  return (
    <group>
      <mesh ref={meshRef} geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial
          map={tex}
          vertexColors
          normalMap={normalMap}
          normalScale={new THREE.Vector2(1.45, 1.45)}
          bumpMap={proceduralBump || bumpMap}
          bumpScale={0.18}
          roughnessMap={roughnessMap}
          roughness={isMetal ? 0.52 : 0.94}
          metalness={isMetal ? 0.68 : 0.04}
        />
      </mesh>

      {isBinary && moonletGeo && (
        <mesh ref={moonletRef} geometry={moonletGeo} castShadow receiveShadow>
          <meshStandardMaterial
            map={tex}
            vertexColors
            normalMap={normalMap}
            normalScale={new THREE.Vector2(1.2, 1.2)}
            bumpMap={proceduralBump || bumpMap}
            bumpScale={0.14}
            roughnessMap={roughnessMap}
            roughness={0.95}
            metalness={0.04}
          />
        </mesh>
      )}
    </group>
  );
};

export const AsteroidPreview3D: React.FC<AsteroidPreview3DProps> = (props) => {
  return (
    <div className="relative w-full h-52 rounded-xl bg-gradient-to-b from-[#060b16] to-[#02050d] border border-white/10 overflow-hidden shadow-inner">
      {/* 3D WebGL Canvas */}
      <Canvas
        camera={{ position: [0, 0.85, 3.65], fov: 40 }}
        gl={{
          antialias: true,
          alpha: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12
        }}
      >
        {/* Dramatic Solar Terminator & Cool Rim Lighting */}
        <ambientLight intensity={0.22} color="#cbd5e1" />
        <directionalLight position={[5, 3.2, 3.5]} intensity={3.2} color="#fff7ed" castShadow />
        <directionalLight position={[-4, -2.5, -3]} intensity={0.55} color="#38bdf8" />
        <AsteroidRockMesh {...props} />
        <OrbitControls
          enableZoom
          minDistance={2.1}
          maxDistance={6.2}
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
        />
      </Canvas>

      {/* Subtle Overlay Pills */}
      <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-950/75 border border-white/10 text-[10px] font-medium text-sky-300 backdrop-blur-md pointer-events-none">
        <Eye className="w-3 h-3 text-sky-400" />
        <span>3D Shape</span>
      </div>

      <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-950/75 border border-white/10 text-[10px] text-slate-400 backdrop-blur-md pointer-events-none">
        <RotateCw className="w-2.5 h-2.5" />
        <span>Drag · Scroll zoom</span>
      </div>
    </div>
  );
};
