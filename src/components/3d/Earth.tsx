import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import {
  EARTH_RADIUS,
  MOON_ORBIT_RADIUS,
  PLANETS,
  getPlanetOrbitPoints,
  getEarthPositionAtDays
} from '../../services/orbitMath';
import { CELESTIAL_BODIES, type CelestialBodyData, type MoonDef } from '../../services/celestialData';
import { soundFx } from '../../services/soundEffects';

interface EarthProps {
  simulationDays: number;
  showOrbits?: boolean;
  showMoonOrbits?: boolean;
  showLabels?: boolean;
  isSelected?: boolean;
  onSelectEarth?: (data: CelestialBodyData, pos: [number, number, number]) => void;
  onSelectMoon?: (moon: MoonDef, planet: CelestialBodyData, pos: [number, number, number]) => void;
}

export const Earth: React.FC<EarthProps> = ({
  simulationDays,
  showOrbits = true,
  showMoonOrbits = true,
  showLabels = true,
  isSelected = false,
  onSelectEarth,
  onSelectMoon
}) => {
  const earthDef = PLANETS[2];
  const earthData = CELESTIAL_BODIES.earth;
  const moonDef = earthData?.moons?.[0];

  const textureLoader = useMemo(() => new THREE.TextureLoader(), []);

  const earthTexture = useMemo(() => {
    const tex = textureLoader.load('/textures/earth_daymap.jpg');
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }, [textureLoader]);

  const earthNormalMap = useMemo(() => {
    const tex = textureLoader.load('/textures/earth_normal.jpg');
    tex.anisotropy = 8;
    return tex;
  }, [textureLoader]);

  const earthSpecularMap = useMemo(() => {
    const tex = textureLoader.load('/textures/earth_specular.jpg');
    tex.anisotropy = 8;
    return tex;
  }, [textureLoader]);

  const moonTexture = useMemo(() => {
    const tex = textureLoader.load('/textures/moon_map.jpg');
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }, [textureLoader]);

  const earthOrbitLine = useMemo(() => {
    const pts = getPlanetOrbitPoints(earthDef, 140);
    const vectors = pts.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
    const geo = new THREE.BufferGeometry().setFromPoints(vectors);
    const mat = new THREE.LineBasicMaterial({
      color: new THREE.Color('#00d2ff'),
      transparent: true,
      opacity: isSelected ? 0.85 : 0.38,
      linewidth: isSelected ? 2 : 1.5
    });
    return new THREE.Line(geo, mat);
  }, [earthDef, isSelected]);

  const earthGroupRef = useRef<THREE.Group>(null);
  const globeRef = useRef<THREE.Mesh>(null);
  const atmosphereRef = useRef<THREE.Mesh>(null);
  const moonPivotRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    // Update Earth heliocentric position along 1.0 AU orbit
    if (earthGroupRef.current) {
      const pos = getEarthPositionAtDays(simulationDays);
      earthGroupRef.current.position.set(pos[0], pos[1], pos[2]);
    }

    if (globeRef.current) {
      globeRef.current.rotation.y += delta * 0.08;
    }
    if (moonPivotRef.current) {
      // Moon orbital period: 27.32 days
      const moonAngle = ((simulationDays / 27.32) % 1) * 2 * Math.PI;
      moonPivotRef.current.rotation.y = moonAngle;
    }
  });

  const curEarthPos = getEarthPositionAtDays(simulationDays);

  return (
    <group>
      {/* 1.0 AU Earth Orbit Line */}
      {showOrbits && <primitive object={earthOrbitLine} />}

      {/* Earth System Group */}
      <group
        ref={earthGroupRef}
        position={[curEarthPos[0], curEarthPos[1], curEarthPos[2]]}
        onClick={(e) => {
          e.stopPropagation();
          soundFx.playLockOn();
          if (onSelectEarth && earthData) {
            onSelectEarth(earthData, getEarthPositionAtDays(simulationDays));
          }
        }}
      >
        {/* Core Earth Globe with 23.44° Axial Tilt */}
        <group rotation={[0.409, 0, 0]}>
          {/* Photorealistic NASA Blue Marble Earth Sphere (2048x1024) */}
          <mesh ref={globeRef} castShadow receiveShadow>
            <sphereGeometry args={[EARTH_RADIUS, 128, 128]} />
            <meshStandardMaterial
              map={earthTexture}
              normalMap={earthNormalMap}
              normalScale={new THREE.Vector2(0.85, 0.85)}
              roughnessMap={earthSpecularMap}
              roughness={0.62}
              metalness={0.06}
            />
          </mesh>

          {/* Atmospheric Rayleigh Blue Limb Halo */}
          <mesh ref={atmosphereRef}>
            <sphereGeometry args={[EARTH_RADIUS * 1.032, 64, 64]} />
            <meshBasicMaterial
              color="#38bdf8"
              transparent
              opacity={0.22}
              blending={THREE.AdditiveBlending}
              side={THREE.BackSide}
            />
          </mesh>
        </group>

        {/* Moon Orbit Ring (1 Lunar Distance ~ 384,400 km) */}
        {showMoonOrbits && (
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[MOON_ORBIT_RADIUS - 0.015, MOON_ORBIT_RADIUS + 0.015, 96]} />
            <meshBasicMaterial
              color="#4cc9f0"
              transparent
              opacity={0.35}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}

        {/* Orbiting Moon with Pivot */}
        <group ref={moonPivotRef}>
          <group
            position={[MOON_ORBIT_RADIUS, 0, 0]}
            onClick={(e) => {
              e.stopPropagation();
              soundFx.playLockOn();
              if (onSelectMoon && moonDef && earthData) {
                const worldEarth = getEarthPositionAtDays(simulationDays);
                const moonAngle = ((simulationDays / 27.32) % 1) * 2 * Math.PI;
                const moonX = worldEarth[0] + MOON_ORBIT_RADIUS * Math.cos(moonAngle);
                const moonZ = worldEarth[2] + MOON_ORBIT_RADIUS * Math.sin(moonAngle);
                onSelectMoon(moonDef, earthData, [moonX, worldEarth[1], moonZ]);
              }
            }}
          >
            <mesh castShadow receiveShadow>
              <sphereGeometry args={[0.23, 28, 28]} />
              <meshStandardMaterial
                map={moonTexture}
                roughness={0.9}
                metalness={0.1}
                emissive="#cbd5e1"
                emissiveIntensity={0.05}
              />
            </mesh>

            {/* Moon Tag */}
            {showLabels && (
              <Html
                position={[0, 0.5, 0]}
                center
                distanceFactor={22}
                style={{
                  pointerEvents: 'none',
                  userSelect: 'none',
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: '7.5px',
                  color: '#cbd5e1',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  whiteSpace: 'nowrap'
                }}
              >
                <div className="px-1 py-0.2 rounded bg-black/75 border border-white/10 opacity-70">
                  MOON (LUNA)
                </div>
              </Html>
            )}
          </group>
        </group>

        {/* Earth Label Tag */}
        {showLabels && (
          <Html
            position={[0, EARTH_RADIUS + 0.65, 0]}
            center
            distanceFactor={30}
            zIndexRange={[90, 0]}
            style={{
              pointerEvents: 'none',
              userSelect: 'none',
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: isSelected ? '11px' : '9.5px',
              color: '#00f0ff',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              whiteSpace: 'nowrap',
              textShadow: '0 0 8px rgba(0, 240, 255, 0.9)'
            }}
          >
            <div
              className={`flex items-center gap-1.5 px-2 py-0.5 rounded border transition-all ${
                isSelected
                  ? 'bg-black/90 text-white border-cyan-400 shadow-[0_0_15px_rgba(0,240,255,0.6)] scale-110'
                  : 'bg-black/75 text-cyan-200 border-cyan-500/40'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_6px_#00f0ff]" />
              <span className="font-bold">EARTH [1.0 AU]</span>
            </div>
          </Html>
        )}
      </group>
    </group>
  );
};
