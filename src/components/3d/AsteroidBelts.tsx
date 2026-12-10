import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AU_SCALE, degToRad } from '../../services/orbitMath';
import { type CelestialBodyData } from '../../services/celestialData';
import { soundFx } from '../../services/soundEffects';
import {
  createAsteroidGeometry,
  getAsteroidTexture,
  getAsteroidBumpMap
} from '../../services/textureGenerator';

interface MajorBeltAsteroid {
  id: string;
  name: string;
  semiMajorAxisAU: number;
  eccentricity: number;
  inclinationDeg: number;
  periodDays: number;
  radiusScene: number;
  color: string;
  diameterKm: number;
  description: string;
}

export const MAJOR_BELT_ASTEROIDS: MajorBeltAsteroid[] = [
  {
    id: 'ceres',
    name: '1 Ceres (Dwarf Planet)',
    semiMajorAxisAU: 2.77,
    eccentricity: 0.076,
    inclinationDeg: 10.6,
    periodDays: 1682,
    radiusScene: 0.32,
    color: '#e2e8f0',
    diameterKm: 940,
    description: 'Largest object in the asteroid belt, containing 30% of its total mass and water ice mantle.'
  },
  {
    id: 'vesta',
    name: '4 Vesta',
    semiMajorAxisAU: 2.36,
    eccentricity: 0.089,
    inclinationDeg: 7.14,
    periodDays: 1325,
    radiusScene: 0.24,
    color: '#cbd5e1',
    diameterKm: 525,
    description: 'Differentiated protoplanet with massive Rheasilvia south polar impact crater.'
  },
  {
    id: 'pallas',
    name: '2 Pallas',
    semiMajorAxisAU: 2.77,
    eccentricity: 0.231,
    inclinationDeg: 34.8, // High inclination
    periodDays: 1686,
    radiusScene: 0.22,
    color: '#94a3b8',
    diameterKm: 512,
    description: 'Protoplanetary survivor with unusually high 34.8° orbital inclination.'
  },
  {
    id: 'hygiea',
    name: '10 Hygiea',
    semiMajorAxisAU: 3.14,
    eccentricity: 0.117,
    inclinationDeg: 3.84,
    periodDays: 2031,
    radiusScene: 0.18,
    color: '#64748b',
    diameterKm: 434,
    description: 'Fourth-largest asteroid and smallest known dwarf planet candidate in the solar system.'
  },
  {
    id: 'psyche',
    name: '16 Psyche',
    semiMajorAxisAU: 2.92,
    eccentricity: 0.134,
    inclinationDeg: 3.1,
    periodDays: 1823,
    radiusScene: 0.19,
    color: '#d4d4d8',
    diameterKm: 226,
    description: 'Massive M-type metallic asteroid believed to be the exposed core of an early protoplanet.'
  }
];

interface AsteroidBeltsProps {
  simulationDays: number;
  showBelt?: boolean;
  showLabels?: boolean;
  onSelectBeltObject?: (data: CelestialBodyData, pos: [number, number, number]) => void;
  onHoverTarget?: (target: { name: string; subtitle: string; color: string } | null) => void;
}

export const AsteroidBelts: React.FC<AsteroidBeltsProps> = ({
  simulationDays,
  showBelt = true,
  showLabels = true,
  onSelectBeltObject,
  onHoverTarget
}) => {
  const beltMeshRef = useRef<THREE.InstancedMesh>(null);
  const trojanMeshRef = useRef<THREE.InstancedMesh>(null);

  const beltCount = 1400;
  const trojanCount = 400;

  // Generate Keplerian orbital seeds for 1400 main belt asteroids
  const beltSeeds = useMemo(() => {
    const seeds = [];
    const minAU = 2.15;
    const maxAU = 3.3;

    for (let i = 0; i < beltCount; i++) {
      // Semi-major axis distribution (Kirkwood gaps simulated)
      let aAU = minAU + Math.random() * (maxAU - minAU);
      // Avoid 3:1 resonance at 2.5 AU and 5:2 resonance at 2.82 AU
      if (Math.abs(aAU - 2.5) < 0.04 || Math.abs(aAU - 2.82) < 0.03) {
        aAU += 0.08;
      }

      const eccentricity = Math.random() * 0.16 + 0.02;
      const inclination = (Math.random() - 0.5) * degToRad(18.0);
      const initialTheta = Math.random() * 2 * Math.PI;
      const periodDays = Math.pow(aAU, 1.5) * 365.25; // Kepler's 3rd law
      const scale = Math.random() * 0.09 + 0.035;
      const rotSpeedX = (Math.random() - 0.5) * 1.5;
      const rotSpeedY = (Math.random() - 0.5) * 1.5;

      seeds.push({ aAU, eccentricity, inclination, initialTheta, periodDays, scale, rotSpeedX, rotSpeedY });
    }
    return seeds;
  }, []);

  // Generate seeds for Jupiter Trojan swarms (L4 +60° and L5 -60°)
  const trojanSeeds = useMemo(() => {
    const seeds = [];
    const jupiterA = 3.2; // Matching scaled Jupiter semi-major axis

    for (let i = 0; i < trojanCount; i++) {
      const isL4 = i < trojanCount / 2;
      const baseLagrangeAngle = isL4 ? Math.PI / 3 : -Math.PI / 3; // +60° or -60°
      const angleDispersion = (Math.random() - 0.5) * 0.35;
      const aAU = jupiterA + (Math.random() - 0.5) * 0.3;
      const inclination = (Math.random() - 0.5) * degToRad(16.0);
      const periodDays = 4332.6; // Same as Jupiter
      const scale = Math.random() * 0.08 + 0.035;

      seeds.push({ aAU, baseLagrangeAngle, angleDispersion, inclination, periodDays, scale });
    }
    return seeds;
  }, []);

  // Irregular rock geometry for instanced asteroids
  const rockGeometry = useMemo(() => {
    const geo = new THREE.DodecahedronGeometry(1.0, 0);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const noise = (Math.sin(v.x * 3.5) * Math.cos(v.y * 3.5) * Math.sin(v.z * 3.5)) * 0.22;
      v.addScaledVector(v.clone().normalize(), noise);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Frame update for instanced Main Belt and Trojans
  useFrame(() => {
    if (!showBelt) return;

    // 1. Update Main Asteroid Belt
    if (beltMeshRef.current) {
      for (let i = 0; i < beltCount; i++) {
        const seed = beltSeeds[i];
        const meanMotion = (2 * Math.PI) / seed.periodDays;
        const theta = seed.initialTheta + meanMotion * simulationDays;
        const r = (seed.aAU * AU_SCALE * (1 - seed.eccentricity * seed.eccentricity)) / (1 + seed.eccentricity * Math.cos(theta));

        const x = r * Math.cos(theta);
        const z = r * Math.sin(theta) * Math.cos(seed.inclination);
        const y = r * Math.sin(theta) * Math.sin(seed.inclination);

        dummy.position.set(x, y, z);
        dummy.scale.set(seed.scale, seed.scale * 0.8, seed.scale * 0.9);
        dummy.rotation.x = simulationDays * seed.rotSpeedX;
        dummy.rotation.y = simulationDays * seed.rotSpeedY;
        dummy.updateMatrix();

        beltMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      beltMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    // 2. Update Jupiter Trojans (L4 & L5)
    if (trojanMeshRef.current) {
      const jupiterMeanMotion = (2 * Math.PI) / 4332.6;
      const jupiterTheta = jupiterMeanMotion * simulationDays;

      for (let i = 0; i < trojanCount; i++) {
        const seed = trojanSeeds[i];
        const theta = jupiterTheta + seed.baseLagrangeAngle + seed.angleDispersion;
        const r = seed.aAU * AU_SCALE;

        const x = r * Math.cos(theta);
        const z = r * Math.sin(theta) * Math.cos(seed.inclination);
        const y = r * Math.sin(theta) * Math.sin(seed.inclination);

        dummy.position.set(x, y, z);
        dummy.scale.set(seed.scale, seed.scale, seed.scale);
        dummy.rotation.y = simulationDays * 0.2;
        dummy.updateMatrix();

        trojanMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      trojanMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  // Pre-generate major belt asteroid meshes and textures once
  const beltAssets = useMemo(() => {
    return MAJOR_BELT_ASTEROIDS.map((ast, idx) => {
      const surfaceType: 'ceres' | 'vesta' | 'metallic' | 'carbonaceous' | 'stony' =
        ast.id === 'ceres' ? 'ceres' :
        ast.id === 'vesta' ? 'vesta' :
        ast.id === 'psyche' ? 'metallic' :
        ast.id === 'hygiea' ? 'carbonaceous' : 'stony';

      const morphology: 'boulder' | 'oblong' | 'faceted' =
        ast.id === 'ceres' || ast.id === 'hygiea' ? 'boulder' :
        ast.id === 'psyche' ? 'faceted' : 'oblong';

      const geo = createAsteroidGeometry(ast.radiusScene, idx * 37 + 10, morphology);
      const tex = getAsteroidTexture(surfaceType, idx * 37 + 10);
      const bump = getAsteroidBumpMap(idx * 37 + 10);
      return { ast, geo, tex, bump };
    });
  }, []);

  if (!showBelt) return null;

  return (
    <group>
      {/* Instanced Main Asteroid Belt (1,400 Asteroids) */}
      <instancedMesh
        ref={beltMeshRef}
        args={[rockGeometry, undefined, beltCount]}
        castShadow
      >
        <meshStandardMaterial
          color="#94a3b8"
          roughness={0.9}
          metalness={0.15}
        />
      </instancedMesh>

      {/* Instanced Jupiter Trojans (400 Asteroids) */}
      <instancedMesh
        ref={trojanMeshRef}
        args={[rockGeometry, undefined, trojanCount]}
        castShadow
      >
        <meshStandardMaterial
          color="#d97706"
          roughness={0.85}
          metalness={0.2}
          emissive="#78350f"
          emissiveIntensity={0.15}
        />
      </instancedMesh>

      {/* Major Named Belt Asteroids (Ceres, Vesta, Pallas, Hygiea, Psyche) */}
      {beltAssets.map(({ ast, geo, tex, bump }) => {
        const meanMotion = (2 * Math.PI) / ast.periodDays;
        const theta = meanMotion * simulationDays;
        const incRad = degToRad(ast.inclinationDeg);
        const r = (ast.semiMajorAxisAU * AU_SCALE * (1 - ast.eccentricity * ast.eccentricity)) / (1 + ast.eccentricity * Math.cos(theta));

        const x = r * Math.cos(theta);
        const z = r * Math.sin(theta) * Math.cos(incRad);
        const y = r * Math.sin(theta) * Math.sin(incRad);

        return (
          <group
            key={ast.id}
            position={[x, y, z]}
            onClick={(e) => {
              e.stopPropagation();
              soundFx.playLockOn();
              if (onSelectBeltObject) {
                const data: CelestialBodyData = {
                  id: ast.id,
                  name: ast.name,
                  category: 'asteroid_belt',
                  semiMajorAxisAU: ast.semiMajorAxisAU,
                  eccentricity: ast.eccentricity,
                  inclinationDeg: ast.inclinationDeg,
                  orbitalPeriodDays: ast.periodDays,
                  rotationPeriodHours: 9.07,
                  axialTiltDeg: 4.0,
                  radiusScene: ast.radiusScene,
                  diameterKm: ast.diameterKm,
                  massKg: ast.id === 'ceres' ? '9.39 × 10²⁰ kg' : '2.6 × 10²⁰ kg',
                  gravityMps2: 0.28,
                  meanTempC: -106,
                  color: ast.color,
                  orbitColor: '#d97706',
                  description: ast.description,
                  detailedOverview: ast.description,
                  atmosphere: [{ name: 'Exosphere', percentage: 100 }],
                  moons: [],
                  missions: [
                    { name: 'Dawn', agency: 'NASA', year: '2007–2018', type: 'Orbiter', description: 'Orbited Vesta in 2011 and Ceres in 2015.' }
                  ],
                  interestingFacts: [
                    `Diameter of ${ast.diameterKm} km.`,
                    'High priority target for asteroid resource and composition studies.'
                  ]
                };
                onSelectBeltObject(data, [x, y, z]);
              }
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'pointer';
              onHoverTarget?.({
                name: ast.name,
                subtitle: `${ast.semiMajorAxisAU.toFixed(2)} AU · ${ast.diameterKm} km`,
                color: '#fbbf24'
              });
            }}
            onPointerOut={() => {
              document.body.style.cursor = 'auto';
              onHoverTarget?.(null);
            }}
          >
            <mesh geometry={geo} castShadow receiveShadow>
              <meshStandardMaterial
                map={tex}
                vertexColors
                bumpMap={bump}
                bumpScale={0.16}
                roughness={ast.id === 'psyche' ? 0.62 : 0.92}
                metalness={ast.id === 'psyche' ? 0.7 : 0.05}
              />
            </mesh>

            {/* Major Asteroid Tag */}
            {showLabels && (
              <Html
                position={[0, ast.radiusScene + 0.35, 0]}
                center
                distanceFactor={24}
                style={{
                  pointerEvents: 'none',
                  userSelect: 'none',
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: '9px',
                  whiteSpace: 'nowrap'
                }}
              >
                <div className="px-2 py-0.5 rounded-full bg-slate-950/75 border border-amber-400/25 text-amber-200/90 font-medium backdrop-blur-sm">
                  {ast.name.split(' ')[1] || ast.name}
                </div>
              </Html>
            )}
          </group>
        );
      })}
    </group>
  );
};
