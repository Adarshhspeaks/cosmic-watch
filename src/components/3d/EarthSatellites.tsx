import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useSatellites } from '../../context/SatelliteContext';
import { parseNoradId } from '../../services/satelliteApi';
import { soundFx } from '../../services/soundEffects';

interface EarthSatellitesProps {
  simulationDays: number;
  showLabels?: boolean;
  onHoverSatellite?: (target: { name: string; subtitle: string; color: string } | null) => void;
}

const REGIME_COLORS: Record<number, THREE.Color> = {
  0: new THREE.Color('#38bdf8'), // LEO - sky cyan
  1: new THREE.Color('#34d399'), // MEO - emerald
  2: new THREE.Color('#fbbf24'), // GEO - amber gold
  3: new THREE.Color('#c084fc')  // HEO - violet
};

function createGlowDotTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.28, 'rgba(255, 255, 255, 0.92)');
    grad.addColorStop(0.6, 'rgba(255, 255, 255, 0.25)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export const EarthSatellites: React.FC<EarthSatellitesProps> = ({
  simulationDays,
  showLabels = true,
  onHoverSatellite
}) => {
  const {
    showSatellites,
    catalog,
    isMobileLod,
    selectedNoradId,
    selectedSatellite,
    selectedLiveState,
    selectSatelliteByNoradId,
    requestPropagation,
    latestFrameRef,
    frameVersion
  } = useSatellites();

  const pointsRef = useRef<THREE.Points>(null);
  const selectedMarkerRef = useRef<THREE.Mesh>(null);
  const lastAppliedVersionRef = useRef<number>(-1);
  const lastRequestAtRef = useRef<number>(0);
  const simAnchorMsRef = useRef<number>(0);
  const worldVecRef = useRef(new THREE.Vector3());

  const dotTexture = useMemo(() => createGlowDotTexture(), []);

  useEffect(() => {
    return () => {
      dotTexture.dispose();
    };
  }, [dotTexture]);

  const pointsGeometry = useMemo(() => new THREE.BufferGeometry(), []);
  const orbitLineGeometry = useMemo(() => new THREE.BufferGeometry(), []);

  const orbitLineMaterial = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: '#38bdf8',
        transparent: true,
        opacity: 0.72
      }),
    []
  );

  const orbitLineObj = useMemo(
    () => new THREE.Line(orbitLineGeometry, orbitLineMaterial),
    [orbitLineGeometry, orbitLineMaterial]
  );

  useEffect(() => {
    return () => {
      pointsGeometry.dispose();
      orbitLineGeometry.dispose();
      orbitLineMaterial.dispose();
    };
  }, [pointsGeometry, orbitLineGeometry, orbitLineMaterial]);

  // Quick lookup from NORAD catalog ID to name for smooth hover pills
  const nameByNoradId = useMemo(() => {
    const map = new Map<number, string>();
    if (catalog?.satellites) {
      for (const s of catalog.satellites) {
        map.set(parseNoradId(s.NORAD_CAT_ID), s.OBJECT_NAME);
      }
    }
    return map;
  }, [catalog]);

  // Keep anchor timestamp initialized & reset when simulationDays resets near 0
  useEffect(() => {
    if (simAnchorMsRef.current === 0 || Math.abs(simulationDays) < 0.0002) {
      simAnchorMsRef.current = Date.now();
    }
  }, [simulationDays]);

  useFrame(({ camera }, delta) => {
    if (!showSatellites) return;

    const nowPerf = performance.now();
    let distToEarth = 20;
    if (pointsRef.current) {
      pointsRef.current.getWorldPosition(worldVecRef.current);
      distToEarth = camera.position.distanceTo(worldVecRef.current);
    }

    // Distance & device-aware propagation cadence (battery friendly on phones & deep-space view)
    const minIntervalMs = distToEarth > 28 ? 650 : isMobileLod ? 66 : 42;
    if (nowPerf - lastRequestAtRef.current >= minIntervalMs) {
      lastRequestAtRef.current = nowPerf;
      const targetTimestampMs = simAnchorMsRef.current + simulationDays * 86400_000;
      requestPropagation(targetTimestampMs, false);
    }

    // Apply latest worker buffer onto GPU geometry when a new frame arrives
    if (lastAppliedVersionRef.current !== frameVersion && latestFrameRef.current) {
      lastAppliedVersionRef.current = frameVersion;
      const frame = latestFrameRef.current;

      const count = frame.noradIds.length;
      if (count > 0) {
        pointsGeometry.setAttribute(
          'position',
          new THREE.BufferAttribute(frame.positions, 3)
        );

        const colors = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
          const isSel = selectedNoradId !== null && frame.noradIds[i] === selectedNoradId;
          const col = isSel
            ? new THREE.Color('#ffffff')
            : REGIME_COLORS[frame.regimes[i]] ?? REGIME_COLORS[0];
          const base = i * 3;
          colors[base] = col.r;
          colors[base + 1] = col.g;
          colors[base + 2] = col.b;
        }
        pointsGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        pointsGeometry.computeBoundingSphere();
      } else {
        pointsGeometry.deleteAttribute('position');
        pointsGeometry.deleteAttribute('color');
      }

      if (frame.selectedOrbitTrack && frame.selectedOrbitTrack.length >= 6) {
        orbitLineGeometry.setAttribute(
          'position',
          new THREE.BufferAttribute(frame.selectedOrbitTrack, 3)
        );
        orbitLineGeometry.computeBoundingSphere();
      } else {
        orbitLineGeometry.deleteAttribute('position');
      }
    }

    // Gentle pulse on selected satellite marker
    if (selectedMarkerRef.current && selectedLiveState) {
      const pulse = 1 + Math.sin(nowPerf * 0.005 + delta) * 0.16;
      selectedMarkerRef.current.scale.setScalar(pulse);
    }
  });

  if (!showSatellites) return null;

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    const idx = e.index;
    const frame = latestFrameRef.current;
    if (idx === undefined || !frame || idx >= frame.noradIds.length) return;
    e.stopPropagation();
    document.body.style.cursor = 'pointer';
    const noradId = frame.noradIds[idx];
    const name = nameByNoradId.get(noradId) || `NORAD ${noradId}`;
    const regimeCode = frame.regimes[idx];
    const regimeText =
      regimeCode === 0 ? 'LEO' : regimeCode === 1 ? 'MEO' : regimeCode === 2 ? 'GEO' : 'HEO';
    const color =
      regimeCode === 0
        ? '#38bdf8'
        : regimeCode === 1
        ? '#34d399'
        : regimeCode === 2
        ? '#fbbf24'
        : '#c084fc';
    onHoverSatellite?.({
      name,
      subtitle: `NORAD ${noradId} · ${regimeText} · CelesTrak OMM`,
      color
    });
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    const idx = e.index;
    const frame = latestFrameRef.current;
    if (idx === undefined || !frame || idx >= frame.noradIds.length) return;
    e.stopPropagation();
    const noradId = frame.noradIds[idx];
    soundFx.playLockOn();
    selectSatelliteByNoradId(noradId);
  };

  const selectedPos = selectedLiveState?.positionScene;

  return (
    <group name="earth-satellites-layer">
      {/* GPU Points Cloud for Tracked Earth Satellites */}
      <points
        ref={pointsRef}
        geometry={pointsGeometry}
        frustumCulled={false}
        onPointerMove={handlePointerMove}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
          onHoverSatellite?.(null);
        }}
        onClick={handleClick}
      >
        <pointsMaterial
          size={isMobileLod ? 0.085 : 0.068}
          sizeAttenuation
          map={dotTexture}
          alphaTest={0.02}
          transparent
          depthWrite={false}
          vertexColors
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Selected Satellite Live SGP4 Orbit Track & Marker */}
      {selectedNoradId !== null && selectedLiveState && selectedPos && (
        <>
          <primitive object={orbitLineObj} />
          <mesh ref={selectedMarkerRef} position={selectedPos}>
            <sphereGeometry args={[0.028, 12, 12]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>

          {showLabels && selectedSatellite && (
            <Html
              position={[selectedPos[0], selectedPos[1] + 0.09, selectedPos[2]]}
              center
              distanceFactor={6}
              style={{ pointerEvents: 'none', userSelect: 'none' }}
            >
              <div className="px-2 py-0.5 rounded-full bg-slate-950/90 border border-sky-400/60 text-[9.5px] font-mono-hud text-sky-200 whitespace-nowrap shadow-lg">
                {selectedSatellite.OBJECT_NAME} · #{selectedNoradId}
              </div>
            </Html>
          )}
        </>
      )}
    </group>
  );
};
