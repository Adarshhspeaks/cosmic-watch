import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { AsteroidWithOrbit } from '../../types/asteroid';
import { calculateDistanceKm, getEarthPositionAtDays } from '../../services/orbitMath';
import { soundFx } from '../../services/soundEffects';
import {
  createAsteroidGeometry,
  getAsteroidTexture,
  getAsteroidBumpMap,
  getAsteroidRoughnessMap,
  type AsteroidSurfaceType,
  type AsteroidMorphology
} from '../../services/textureGenerator';

interface AsteroidMeshProps {
  asteroid: AsteroidWithOrbit;
  isSelected: boolean;
  isHovered: boolean;
  simulationDays: number;
  onSelect: (neo: AsteroidWithOrbit) => void;
  onHover: (neo: AsteroidWithOrbit | null) => void;
}

// Module-level shared photographic normal and bump maps
const sharedTextureLoader = new THREE.TextureLoader();
let sharedRockNormalMap: THREE.Texture | null = null;
let sharedRockBumpMap: THREE.Texture | null = null;

function getSharedRockNormalMap() {
  if (!sharedRockNormalMap) {
    sharedRockNormalMap = sharedTextureLoader.load('/textures/asteroid_rock_normal.jpg');
    sharedRockNormalMap.anisotropy = 4;
    sharedRockNormalMap.wrapS = THREE.RepeatWrapping;
    sharedRockNormalMap.wrapT = THREE.RepeatWrapping;
  }
  return sharedRockNormalMap;
}

function getSharedRockBumpMap() {
  if (!sharedRockBumpMap) {
    sharedRockBumpMap = sharedTextureLoader.load('/textures/asteroid_rock_bump.jpg');
    sharedRockBumpMap.anisotropy = 4;
    sharedRockBumpMap.wrapS = THREE.RepeatWrapping;
    sharedRockBumpMap.wrapT = THREE.RepeatWrapping;
  }
  return sharedRockBumpMap;
}

export const AsteroidMesh: React.FC<AsteroidMeshProps> = ({
  asteroid,
  isSelected,
  isHovered,
  simulationDays,
  onSelect,
  onHover
}) => {
  const meshRef = useRef<THREE.Group>(null);
  const rockRef = useRef<THREE.Mesh>(null);
  const moonletRef = useRef<THREE.Mesh>(null);

  const isHazardous = asteroid.is_potentially_hazardous_asteroid;
  const isMission = asteroid.category === 'missions';
  const isBinary = asteroid.id === '65803'; // Didymos & Dimorphos binary system

  const orbitPoints = asteroid.computedOrbit?.points;
  const initialPos = asteroid.computedOrbit?.currentPosition || [15, 0, 15];

  // Derive stable numerical seed from asteroid ID string
  const seed = useMemo(() => {
    let hash = 0;
    const str = `${asteroid.id}_${asteroid.name}`;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash);
  }, [asteroid.id, asteroid.name]);

  // Determine surface type & morphology based on real NASA / JAXA mission targets
  const { surfaceType, morphology } = useMemo<{
    surfaceType: AsteroidSurfaceType;
    morphology: AsteroidMorphology;
  }>(() => {
    if (asteroid.id === '101955') return { surfaceType: 'bennu', morphology: 'diamond_top' };
    if (asteroid.id === '162173') return { surfaceType: 'ryugu', morphology: 'diamond_top' };
    if (asteroid.id === '433') return { surfaceType: 'eros', morphology: 'contact_binary' };
    if (asteroid.id === '951' || asteroid.id === '243') return { surfaceType: 'gaspra', morphology: 'faceted' };
    if (asteroid.id === '16') return { surfaceType: 'psyche', morphology: 'faceted' };
    if (asteroid.id === '65803') return { surfaceType: 'rubble', morphology: 'boulder' };
    if (asteroid.id === '99942') return { surfaceType: 'apophis', morphology: 'contact_binary' };
    if (isHazardous) return { surfaceType: 'stony', morphology: 'contact_binary' };
    const ecc = asteroid.computedOrbit?.eccentricity || 0.15;
    return {
      surfaceType: ecc > 0.35 ? 'carbonaceous' : 'stony',
      morphology: 'oblong'
    };
  }, [asteroid.id, isHazardous, asteroid.computedOrbit?.eccentricity]);

  // Procedural cratered asteroid 3D rock geometry (high detail when selected)
  const radius = 0.38;
  const rockGeometry = useMemo(() => {
    return createAsteroidGeometry(radius, seed % 1000, morphology, isSelected ? 'high' : 'low');
  }, [radius, seed, morphology, isSelected]);

  // Binary companion asteroid geometry (Dimorphos)
  const moonletGeometry = useMemo(() => {
    if (!isBinary) return null;
    return createAsteroidGeometry(0.14, (seed + 99) % 1000, 'boulder', isSelected ? 'high' : 'low');
  }, [isBinary, seed, isSelected]);

  // Photographic high-resolution rock normal and bump maps
  const rockNormalMap = useMemo(() => getSharedRockNormalMap(), []);
  const rockBumpMap = useMemo(() => getSharedRockBumpMap(), []);

  // Procedural crater textures, bump & roughness maps
  const texture = useMemo(() => getAsteroidTexture(surfaceType, seed % 1000), [surfaceType, seed]);
  const proceduralBumpMap = useMemo(() => getAsteroidBumpMap(seed % 1000), [seed]);
  const roughnessMap = useMemo(() => getAsteroidRoughnessMap(seed % 1000), [seed]);

  // Update asteroid position and rotation along orbit curve
  useFrame((_, delta) => {
    if (meshRef.current) {
      // Rotate asteroid on its tumbling axis
      if (rockRef.current) {
        rockRef.current.rotation.x += delta * 0.45;
        rockRef.current.rotation.y += delta * 0.65;
        rockRef.current.rotation.z += delta * 0.2;
      }

      // Orbit binary moonlet (Dimorphos around Didymos)
      if (moonletRef.current) {
        const moonAngle = Date.now() * 0.002;
        const moonDist = 0.85;
        moonletRef.current.position.set(
          Math.cos(moonAngle) * moonDist,
          Math.sin(moonAngle * 0.5) * 0.25,
          Math.sin(moonAngle) * moonDist
        );
        moonletRef.current.rotation.y += delta * 0.8;
      }

      // Heliocentric orbital progression
      if (orbitPoints && orbitPoints.length > 0) {
        const periodDays = asteroid.computedOrbit?.periodDays || 450;
        const progress = ((simulationDays / periodDays) % 1 + 1) % 1;
        const index = Math.floor(progress * (orbitPoints.length - 1));
        const pt = orbitPoints[index];
        if (pt) {
          meshRef.current.position.set(pt[0], pt[1], pt[2]);
        }
      }
    }
  });

  const curPos = initialPos;
  const earthPos = getEarthPositionAtDays(simulationDays);
  const liveDistKm = calculateDistanceKm(curPos, earthPos);
  const liveDistLD = (liveDistKm / 384400).toFixed(1);

  const baseColor = isHazardous ? '#f43f5e' : isMission ? '#a78bfa' : '#38bdf8';

  return (
    <group
      ref={meshRef}
      position={[curPos[0], curPos[1], curPos[2]]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(asteroid);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        onHover(asteroid);
        soundFx.playBlip(920, 0.02);
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
        onHover(null);
      }}
    >
      {/* Primary 3D Cratered Asteroid Rock */}
      <mesh
        ref={rockRef}
        geometry={rockGeometry}
        scale={isSelected ? [1.6, 1.6, 1.6] : [1.0, 1.0, 1.0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          map={texture}
          vertexColors
          normalMap={rockNormalMap}
          normalScale={new THREE.Vector2(1.35, 1.35)}
          bumpMap={proceduralBumpMap || rockBumpMap}
          bumpScale={0.18}
          roughnessMap={roughnessMap}
          roughness={surfaceType === 'psyche' || surfaceType === 'metallic' ? 0.55 : 0.94}
          metalness={surfaceType === 'psyche' || surfaceType === 'metallic' ? 0.65 : 0.04}
        />
      </mesh>

      {/* Binary Moonlet (e.g. Dimorphos orbiting Didymos) */}
      {isBinary && moonletGeometry && (
        <mesh
          ref={moonletRef}
          geometry={moonletGeometry}
          scale={isSelected ? [1.5, 1.5, 1.5] : [1.0, 1.0, 1.0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            map={texture}
            vertexColors
            normalMap={rockNormalMap}
            normalScale={new THREE.Vector2(1.15, 1.15)}
            bumpMap={proceduralBumpMap || rockBumpMap}
            bumpScale={0.14}
            roughnessMap={roughnessMap}
            roughness={0.94}
            metalness={0.04}
          />
        </mesh>
      )}

      {/* NASA Reticle Target Ring (only shown on hover or selection) */}
      {(isSelected || isHovered) && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.48, 0.54, 32]} />
          <meshBasicMaterial
            color={baseColor}
            transparent
            opacity={isSelected ? 0.85 : 0.65}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Asteroid HUD Callout Marker */}
      {(isSelected || isHovered) && (
        <Html
          position={[0, 0.8, 0]}
          center
          distanceFactor={18}
          className="pointer-events-none select-none whitespace-nowrap"
        >
          <div
            className={`px-3 py-2 rounded-xl border backdrop-blur-xl text-[11px] shadow-2xl transition-all ${
              isHazardous
                ? 'bg-slate-950/90 border-rose-500/45 text-rose-100'
                : 'bg-slate-950/90 border-white/15 text-slate-200'
            }`}
          >
            <div className="flex items-center gap-1.5 font-semibold">
              <span
                className="w-2 h-2 rounded-full inline-block"
                style={{ backgroundColor: baseColor }}
              />
              <span className="text-white text-xs">{asteroid.name.replace(/[()]/g, '')}</span>
              {isHazardous && (
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-mono-hud font-semibold">
                  PHA
                </span>
              )}
            </div>

            <div className="text-[10px] font-mono-hud text-slate-400 mt-1 space-y-0.5">
              <div>
                Earth dist: <strong className="text-slate-100">{liveDistLD} LD</strong> ({Math.round(liveDistKm).toLocaleString()} km)
              </div>
              <div>
                Period: <strong className="text-slate-100">{Math.round(asteroid.computedOrbit?.periodDays || 365)} d</strong>
              </div>
            </div>
          </div>
        </Html>
      )}
    </group>
  );
};
