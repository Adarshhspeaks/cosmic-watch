import React, { useRef, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import {
  type PlanetDef,
  degToRad,
  getPlanetOrbitPoints,
  getPlanetPosition,
  getMoonOrbitPoints,
  getMoonPosition
} from '../../services/orbitMath';
import {
  CELESTIAL_BODIES,
  type CelestialBodyData,
  type MoonDef
} from '../../services/celestialData';
import {
  getUranusRingTexture,
  getMoonTexture
} from '../../services/textureGenerator';
import { soundFx } from '../../services/soundEffects';

interface CelestialPlanetProps {
  planet: PlanetDef;
  simulationDays: number;
  showOrbits?: boolean;
  showMoonOrbits?: boolean;
  showLabels?: boolean;
  isSelected?: boolean;
  onSelectPlanet: (data: CelestialBodyData, pos: [number, number, number]) => void;
  onSelectMoon?: (moon: MoonDef, planet: CelestialBodyData, pos: [number, number, number]) => void;
  onHoverTarget?: (target: { name: string; subtitle: string; color: string } | null) => void;
}

// Official NASA Planetary Texture Maps
const PLANET_TEXTURE_MAP: Record<string, string> = {
  mercury: '/textures/mercury_map.jpg',
  venus: '/textures/venus_map.jpg',
  mars: '/textures/mars_map.jpg',
  jupiter: '/textures/jupiter_map.jpg',
  saturn: '/textures/saturn_map.jpg',
  uranus: '/textures/uranus_map.jpg',
  neptune: '/textures/neptune_map.jpg',
  pluto: '/textures/pluto_map.jpg'
};

export const CelestialPlanet: React.FC<CelestialPlanetProps> = ({
  planet,
  simulationDays,
  showOrbits = true,
  showMoonOrbits = true,
  showLabels = true,
  isSelected = false,
  onSelectPlanet,
  onSelectMoon,
  onHoverTarget
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const groupRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Mesh>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const celestialData = CELESTIAL_BODIES[planet.id] || null;

  const textureLoader = useMemo(() => new THREE.TextureLoader(), []);

  const texture = useMemo(() => {
    const path = PLANET_TEXTURE_MAP[planet.id];
    if (path) {
      const tex = textureLoader.load(path);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      return tex;
    }
    return null;
  }, [planet.id, textureLoader]);

  // Planet Ring Texture
  const ringTexture = useMemo(() => {
    if (planet.id === 'saturn') {
      const tex = textureLoader.load('/textures/saturn_ring.jpg');
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }
    if (planet.id === 'uranus') return getUranusRingTexture();
    return null;
  }, [planet.id, textureLoader]);

  // Compute 3D Heliocentric Orbit Line
  const orbitLine = useMemo(() => {
    const pts = getPlanetOrbitPoints(planet, 140);
    const vectors = pts.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
    const geo = new THREE.BufferGeometry().setFromPoints(vectors);
    const mat = new THREE.LineBasicMaterial({
      color: new THREE.Color(planet.orbitColor),
      transparent: true,
      opacity: isSelected ? 0.85 : 0.35,
      linewidth: isSelected ? 2 : 1
    });
    return new THREE.Line(geo, mat);
  }, [planet, isSelected]);

  // Axial tilt in radians
  const axialTiltRad = useMemo(() => degToRad(planet.axialTilt), [planet.axialTilt]);

  // Update real-time position and axial rotation
  useFrame((_, delta) => {
    if (groupRef.current) {
      const pos = getPlanetPosition(planet, simulationDays);
      groupRef.current.position.set(pos[0], pos[1], pos[2]);
    }

    if (bodyRef.current) {
      // Rotation speed scaled by rotation period hours
      const spinSpeed = (24.0 / (planet.rotationPeriodHours || 24.0)) * 0.15;
      bodyRef.current.rotation.y += delta * spinSpeed;
    }

    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += delta * 0.18;
    }
  });

  const curPos = getPlanetPosition(planet, simulationDays);
  const moons = celestialData?.moons || [];
  const rings = celestialData?.rings;

  return (
    <group>
      {/* Heliocentric Orbit Line */}
      {showOrbits && <primitive object={orbitLine} />}

      {/* Planet & Moons Group */}
      <group
        ref={groupRef}
        position={[curPos[0], curPos[1], curPos[2]]}
        onClick={(e) => {
          e.stopPropagation();
          soundFx.playLockOn();
          if (celestialData) {
            onSelectPlanet(celestialData, getPlanetPosition(planet, simulationDays));
          }
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          setIsHovered(true);
          soundFx.playBlip(840, 0.015);
          onHoverTarget?.({
            name: planet.name,
            subtitle: `${planet.semiMajorAxis.toFixed(2)} AU · ${moons.length} ${moons.length === 1 ? 'moon' : 'moons'}`,
            color: planet.color
          });
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
          setIsHovered(false);
          onHoverTarget?.(null);
        }}
      >
        {/* Subtle Hover / Focus Ring */}
        {(isHovered || isSelected) && (
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[planet.radius * 1.26, planet.radius * 1.34, 64]} />
            <meshBasicMaterial
              color={planet.color}
              transparent
              opacity={isSelected ? 0.65 : 0.45}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}
        {/* Tilted Axis Sub-Group */}
        <group rotation={[axialTiltRad, 0, 0]}>
          {/* Main Planet Sphere */}
          <mesh ref={bodyRef} castShadow receiveShadow>
            <sphereGeometry args={[planet.radius, 48, 48]} />
            <meshStandardMaterial
              map={texture || undefined}
              color={texture ? '#ffffff' : planet.textureColor}
              roughness={planet.id === 'venus' ? 0.4 : 0.75}
              metalness={0.05}
              emissive={new THREE.Color(planet.color)}
              emissiveIntensity={isSelected ? 0.25 : 0.04}
            />
          </mesh>

          {/* Atmospheric Glow Fresnel Halo */}
          {['venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'].includes(planet.id) && (
            <mesh>
              <sphereGeometry args={[planet.radius * 1.08, 32, 32]} />
              <meshBasicMaterial
                color={planet.color}
                transparent
                opacity={planet.id === 'venus' ? 0.25 : 0.14}
                blending={THREE.AdditiveBlending}
                side={THREE.BackSide}
              />
            </mesh>
          )}

          {/* Planetary Rings (Saturn, Uranus, Neptune, Jupiter) */}
          {rings && (
            <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[rings.innerRadius, rings.outerRadius, 96]} />
              <meshBasicMaterial
                map={ringTexture || undefined}
                color={ringTexture ? '#ffffff' : rings.color}
                transparent
                opacity={rings.opacity}
                side={THREE.DoubleSide}
              />
            </mesh>
          )}
        </group>

        {/* Orbiting Moon System */}
        {moons.map((moon) => {
          const moonPos = getMoonPosition(moon, simulationDays, planet.axialTilt * 0.5);
          const moonOrbitPts = getMoonOrbitPoints(moon, planet.axialTilt * 0.5, 48);
          const moonVectors = moonOrbitPts.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
          const moonOrbitGeo = new THREE.BufferGeometry().setFromPoints(moonVectors);
          const moonOrbitMat = new THREE.LineBasicMaterial({
            color: new THREE.Color(moon.color),
            transparent: true,
            opacity: 0.25
          });
          const moonOrbitLine = new THREE.Line(moonOrbitGeo, moonOrbitMat);
          const moonTexture = getMoonTexture(moon.textureType);

          return (
            <group key={moon.id}>
              {/* Moon Orbit Ring */}
              {showMoonOrbits && <primitive object={moonOrbitLine} />}

              {/* Moon Body Mesh */}
              <group
                position={[moonPos[0], moonPos[1], moonPos[2]]}
                onClick={(e) => {
                  e.stopPropagation();
                  soundFx.playLockOn();
                  if (onSelectMoon && celestialData) {
                    const worldPlanetPos = getPlanetPosition(planet, simulationDays);
                    const worldMoonPos: [number, number, number] = [
                      worldPlanetPos[0] + moonPos[0],
                      worldPlanetPos[1] + moonPos[1],
                      worldPlanetPos[2] + moonPos[2]
                    ];
                    onSelectMoon(moon, celestialData, worldMoonPos);
                  }
                }}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  document.body.style.cursor = 'pointer';
                  onHoverTarget?.({
                    name: moon.name,
                    subtitle: `Moon of ${planet.name} · ${moon.diameterKm.toLocaleString()} km`,
                    color: moon.color
                  });
                }}
                onPointerOut={() => {
                  document.body.style.cursor = 'auto';
                  onHoverTarget?.(null);
                }}
              >
                <mesh castShadow receiveShadow>
                  <sphereGeometry args={[moon.radius, 24, 24]} />
                  <meshStandardMaterial
                    map={moonTexture}
                    roughness={0.8}
                    metalness={0.1}
                    emissive={new THREE.Color(moon.color)}
                    emissiveIntensity={0.06}
                  />
                </mesh>

                {/* Moon Small Label (only shown when parent planet is selected) */}
                {showLabels && isSelected && (
                  <Html
                    position={[0, moon.radius + 0.3, 0]}
                    center
                    distanceFactor={22}
                    style={{
                      pointerEvents: 'none',
                      userSelect: 'none',
                      fontFamily: "'Space Grotesk', sans-serif",
                      fontSize: '8.5px',
                      color: moon.color,
                      letterSpacing: '0.04em',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    <div className="px-1.5 py-0.5 rounded-full bg-slate-950/80 border border-white/15 text-slate-200">
                      {moon.name}
                    </div>
                  </Html>
                )}
              </group>
            </group>
          );
        })}

        {/* Planet Name Billboard Tag */}
        {showLabels && (
          <Html
            position={[0, planet.radius + (rings ? 0.9 : 0.65), 0]}
            center
            distanceFactor={30}
            zIndexRange={[90, 0]}
            style={{
              pointerEvents: 'none',
              userSelect: 'none',
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: isSelected ? '11px' : '10px',
              whiteSpace: 'nowrap'
            }}
          >
            <div
              className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border backdrop-blur-md transition-all ${
                isSelected
                  ? 'bg-slate-950/90 text-white border-sky-400/60 shadow-lg scale-105'
                  : 'bg-slate-950/70 text-slate-200 border-white/15'
              }`}
            >
              <span
                className="w-1.5 h-1.5 rounded-full inline-block"
                style={{ backgroundColor: planet.color }}
              />
              <span className="font-medium">{planet.name}</span>
            </div>
          </Html>
        )}
      </group>
    </group>
  );
};
