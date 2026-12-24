import React, { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { useAsteroid } from '../../context/AsteroidContext';
import { Sun } from './Sun';
import { Earth } from './Earth';
import { Planets } from './Planets';
import { AsteroidBelts } from './AsteroidBelts';
import { AsteroidOrbit } from './AsteroidOrbit';
import { AsteroidMesh } from './AsteroidMesh';
import { CameraFocus } from './CameraFocus';
import { CoordinateGrid } from './CoordinateGrid';
import { EarthAsteroidVector } from './EarthAsteroidVector';
import { MilkyWayBackdrop } from './MilkyWayBackdrop';

export const SpaceScene: React.FC = () => {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const {
    filteredAsteroids,
    selectedAsteroid,
    hoveredAsteroid,
    selectedCelestialBody,
    simulationDays,
    showOrbits,
    showMoonOrbits,
    showAsteroidBelt,
    showLabels,
    showGrid,
    selectAsteroid,
    setHoveredAsteroid,
    setHoveredTarget,
    selectCelestialBody,
    selectMoon,
    focusOnSun
  } = useAsteroid();

  return (
    <div id="cosmic-watch-scene" className="w-full h-full absolute inset-0 bg-[#02050d] overflow-hidden select-none touch-none">
      <Canvas
        camera={{ position: [0, 58, 88], fov: 45, near: 0.1, far: 3500 }}
        gl={{
          antialias: true,
          alpha: false,
          preserveDrawingBuffer: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08
        }}
        onPointerMissed={() => {
          document.body.style.cursor = 'auto';
          setHoveredTarget(null);
          selectAsteroid(null);
          selectCelestialBody(null);
          selectMoon(null);
        }}
      >
        <color attach="background" args={['#02050d']} />

        {/* Global Space Lighting */}
        <ambientLight intensity={0.32} color="#e2e8f0" />
        <hemisphereLight args={['#38bdf8', '#02050d', 0.2]} />

        {/* Distant Milky Way Galactic Skyband */}
        <MilkyWayBackdrop />

        {/* Dynamic High-Density Starfield */}
        <Stars
          radius={600}
          depth={120}
          count={3500}
          factor={5.2}
          saturation={0.1}
          fade
          speed={1.0}
        />

        {/* Smooth OrbitControls */}
        <OrbitControls
          ref={controlsRef}
          enableDamping
          dampingFactor={0.07}
          rotateSpeed={0.7}
          zoomSpeed={0.9}
          panSpeed={0.6}
          minDistance={1.15}
          maxDistance={550}
          maxPolarAngle={Math.PI / 2 + 0.3}
          touches={{
            ONE: THREE.TOUCH.ROTATE,
            TWO: THREE.TOUCH.DOLLY_PAN
          }}
        />

        {/* Camera Smooth Lerp Controller */}
        <CameraFocus controlsRef={controlsRef} />

        {/* Optional Ecliptic Coordinate & Distance Grid */}
        {showGrid && <CoordinateGrid showLabels={showLabels} />}

        {/* Live Earth-to-Selected-Asteroid Distance Vector */}
        {selectedAsteroid && (
          <EarthAsteroidVector
            asteroid={selectedAsteroid}
            simulationDays={simulationDays}
            showLabels={showLabels}
          />
        )}

        {/* Centerpiece: Radiant Sun (Sol) */}
        <Sun
          showLabels={showLabels}
          onClick={focusOnSun}
          onHover={(hovered) =>
            setHoveredTarget(
              hovered ? { name: 'Sun (Sol)', subtitle: 'G-Type Main-Sequence Star', color: '#fbbf24' } : null
            )
          }
        />

        {/* Photorealistic Earth & Moon at 1.0 AU */}
        <Earth
          simulationDays={simulationDays}
          showOrbits={showOrbits}
          showMoonOrbits={showMoonOrbits}
          showLabels={showLabels}
          isSelected={selectedCelestialBody?.id === 'earth'}
          onSelectEarth={(data, pos) => selectCelestialBody(data, pos)}
          onSelectMoon={(moon, planet, pos) => selectMoon(moon, planet, pos)}
          onHoverTarget={setHoveredTarget}
        />

        {/* Solar System Planets (Mercury, Venus, Mars, Jupiter, Saturn, Uranus, Neptune, Pluto) */}
        <Planets
          simulationDays={simulationDays}
          showOrbits={showOrbits}
          showMoonOrbits={showMoonOrbits}
          showLabels={showLabels}
          selectedBodyId={selectedCelestialBody?.id}
          onSelectPlanet={(data, pos) => selectCelestialBody(data, pos)}
          onSelectMoon={(moon, planet, pos) => selectMoon(moon, planet, pos)}
          onHoverTarget={setHoveredTarget}
        />

        {/* Main Asteroid Belt (1400+ asteroids), Trojans, & Major Belt Bodies (Ceres, Vesta, Pallas, etc.) */}
        <AsteroidBelts
          simulationDays={simulationDays}
          showBelt={showAsteroidBelt}
          showLabels={showLabels}
          onSelectBeltObject={(data, pos) => selectCelestialBody(data, pos)}
          onHoverTarget={setHoveredTarget}
        />

        {/* Tracked NASA NEOs & Keplerian Orbits */}
        {filteredAsteroids.map((asteroid) => {
          const isSelected = selectedAsteroid?.id === asteroid.id;
          const isHovered = hoveredAsteroid?.id === asteroid.id;

          return (
            <group key={asteroid.id}>
              {/* Elliptical Keplerian Orbit Line */}
              {showOrbits && (
                <AsteroidOrbit
                  asteroid={asteroid}
                  isSelected={isSelected}
                  isHovered={isHovered}
                />
              )}

              {/* 3D Asteroid Rock Mesh */}
              <AsteroidMesh
                asteroid={asteroid}
                isSelected={isSelected}
                isHovered={isHovered}
                simulationDays={simulationDays}
                onSelect={selectAsteroid}
                onHover={setHoveredAsteroid}
              />
            </group>
          );
        })}
      </Canvas>
    </div>
  );
};
