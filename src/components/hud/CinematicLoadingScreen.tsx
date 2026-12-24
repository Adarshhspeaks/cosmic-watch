import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { motion } from 'framer-motion';

interface CinematicLoadingScreenProps {
  /** Whether initial data is still actively loading */
  isLoadingData: boolean;
  /** Optional callback to skip intro immediately */
  onSkip?: () => void;
}

const BOOT_MESSAGES = [
  'Igniting deep-space telemetry link…',
  'Computing Keplerian planetary ephemerides…',
  'Synchronizing NASA NeoWs orbital vectors…',
  'Entering heliocentric observation orbit…'
];

/**
 * Full-screen cinematic 3D loading sequence featuring an accelerating spacecraft
 * cruising through outer space with glowing ion engines, warp star streaks,
 * and a distant illuminated planetary horizon.
 */
export const CinematicLoadingScreen: React.FC<CinematicLoadingScreenProps> = ({
  isLoadingData,
  onSkip
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [progress, setProgress] = useState(16);

  useEffect(() => {
    const msgTimer = setInterval(() => {
      setPhaseIdx((prev) => (prev < BOOT_MESSAGES.length - 1 ? prev + 1 : prev));
    }, 450);

    const progTimer = setInterval(() => {
      setProgress((prev) => {
        const cap = isLoadingData ? 90 : 100;
        if (prev >= cap) return prev;
        return Math.min(cap, prev + (isLoadingData ? 9 : 16));
      });
    }, 120);

    return () => {
      clearInterval(msgTimer);
      clearInterval(progTimer);
    };
  }, [isLoadingData]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x02040a);
    scene.fog = new THREE.FogExp2(0x02040a, 0.008);

    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 260);
    camera.position.set(3.2, 1.25, 4.9);

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    // Cinematic 3-point + thruster lighting
    const ambient = new THREE.AmbientLight(0x162238, 0.95);
    const keySun = new THREE.DirectionalLight(0xffeed6, 2.5);
    keySun.position.set(-16, 8, -20);

    const rimCyan = new THREE.DirectionalLight(0x38bdf8, 1.45);
    rimCyan.position.set(8, 5, 6);

    const engineGlowLight = new THREE.PointLight(0x38bdf8, 4.6, 18, 1.5);
    engineGlowLight.position.set(0, 0, 2.5);

    scene.add(ambient, keySun, rimCyan, engineGlowLight);

    // --------------------------------------------------------
    // 1. Distant Atmospheric Crescent Planet & Starlight Horizon
    // --------------------------------------------------------
    const planetGroup = new THREE.Group();
    planetGroup.position.set(-19, 5.8, -68);

    const planetGeo = track(new THREE.SphereGeometry(10, 32, 24));
    const planetMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x0a1c38,
        roughness: 0.78,
        metalness: 0.1
      })
    );
    const distantPlanet = new THREE.Mesh(planetGeo, planetMat);

    const atmoGeo = track(new THREE.SphereGeometry(11.1, 32, 24));
    const atmoMat = track(
      new THREE.ShaderMaterial({
        vertexShader:
          'varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader:
          'varying vec3 vN; void main(){ float f = pow(max(0.0, 0.68 - dot(vN, vec3(0.0, 0.0, 1.0))), 3.4); gl_FragColor = vec4(0.22, 0.74, 0.98, 1.0) * f * 1.5; }',
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false
      })
    );
    planetGroup.add(distantPlanet, new THREE.Mesh(atmoGeo, atmoMat));
    scene.add(planetGroup);

    // Distant solar corona glow on left horizon
    const sunHaloGeo = track(new THREE.SphereGeometry(2.4, 20, 16));
    const sunHaloMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xffd29d,
        transparent: true,
        opacity: 0.9
      })
    );
    const distantSun = new THREE.Mesh(sunHaloGeo, sunHaloMat);
    distantSun.position.set(-46, 18, -110);
    scene.add(distantSun);

    // --------------------------------------------------------
    // 2. Procedural 3D Deep-Space Explorer Cruiser
    // --------------------------------------------------------
    const ship = new THREE.Group();

    const hullPrimaryMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        roughness: 0.32,
        metalness: 0.7
      })
    );
    const hullDarkMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.45,
        metalness: 0.75
      })
    );
    const canopyMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x0ea5e9,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.9,
        roughness: 0.1,
        metalness: 0.9
      })
    );
    const thrusterCoreMat = track(new THREE.MeshBasicMaterial({ color: 0xe0f2fe }));
    const plumeMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.62,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      })
    );
    const strobePortMat = track(new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
    const strobeStarboardMat = track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));

    const fuselageGeo = track(new THREE.CylinderGeometry(0.18, 0.4, 2.35, 16));
    fuselageGeo.rotateX(Math.PI / 2);
    ship.add(new THREE.Mesh(fuselageGeo, hullPrimaryMat));

    const noseGeo = track(new THREE.ConeGeometry(0.18, 0.95, 16));
    noseGeo.rotateX(-Math.PI / 2);
    const nose = new THREE.Mesh(noseGeo, hullDarkMat);
    nose.position.set(0, -0.01, -1.62);
    ship.add(nose);

    const canopyGeo = track(new THREE.SphereGeometry(0.16, 14, 10));
    canopyGeo.scale(0.85, 0.55, 2.3);
    const canopy = new THREE.Mesh(canopyGeo, canopyMat);
    canopy.position.set(0, 0.17, -0.45);
    ship.add(canopy);

    const spineGeo = track(new THREE.BoxGeometry(0.1, 0.16, 1.55));
    const spine = new THREE.Mesh(spineGeo, hullDarkMat);
    spine.position.set(0, 0.24, 0.2);
    ship.add(spine);

    const finShape = new THREE.Shape();
    finShape.moveTo(0, 0);
    finShape.lineTo(0.85, 0);
    finShape.lineTo(1.05, 0.55);
    finShape.lineTo(0.55, 0.55);
    finShape.closePath();
    const finGeo = track(new THREE.ExtrudeGeometry(finShape, { depth: 0.04, bevelEnabled: false }));
    finGeo.rotateY(Math.PI / 2);
    const dorsalFin = new THREE.Mesh(finGeo, hullDarkMat);
    dorsalFin.position.set(-0.02, 0.22, 0.28);
    ship.add(dorsalFin);

    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0.2);
    wingShape.lineTo(1.65, 1.05);
    wingShape.lineTo(1.65, 1.38);
    wingShape.lineTo(0, 1.08);
    wingShape.closePath();

    const wingGeo = track(
      new THREE.ExtrudeGeometry(wingShape, {
        depth: 0.045,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.01,
        bevelSegments: 2
      })
    );
    wingGeo.rotateX(Math.PI / 2);

    const rightWing = new THREE.Mesh(wingGeo, hullPrimaryMat);
    rightWing.position.set(0.24, -0.02, -0.15);
    ship.add(rightWing);

    const leftWing = new THREE.Mesh(wingGeo, hullPrimaryMat);
    leftWing.scale.x = -1;
    leftWing.position.set(-0.24, -0.02, -0.15);
    ship.add(leftWing);

    const beaconGeo = track(new THREE.SphereGeometry(0.036, 8, 8));
    const portBeacon = new THREE.Mesh(beaconGeo, strobePortMat);
    portBeacon.position.set(-1.89, -0.02, 1.06);
    const starboardBeacon = new THREE.Mesh(beaconGeo, strobeStarboardMat);
    starboardBeacon.position.set(1.89, -0.02, 1.06);
    ship.add(portBeacon, starboardBeacon);

    const nacelleGeo = track(new THREE.CylinderGeometry(0.14, 0.17, 1.05, 14));
    nacelleGeo.rotateX(Math.PI / 2);
    const coreGeo = track(new THREE.CircleGeometry(0.125, 16));
    const plumeGeo = track(new THREE.ConeGeometry(0.16, 2.0, 14, 1, true));
    plumeGeo.rotateX(Math.PI / 2);
    plumeGeo.translate(0, 0, 1.0);

    const plumeMeshes: THREE.Mesh[] = [];
    const thrusterOffsets: Array<[number, number, number]> = [
      [-0.46, -0.03, 0.88],
      [0.46, -0.03, 0.88],
      [0, 0.04, 1.05]
    ];

    thrusterOffsets.forEach(([tx, ty, tz], idx) => {
      const scale = idx === 2 ? 1.15 : 0.82;
      const nacelle = new THREE.Mesh(nacelleGeo, hullDarkMat);
      nacelle.scale.setScalar(scale);
      nacelle.position.set(tx, ty, tz);
      ship.add(nacelle);

      const core = new THREE.Mesh(coreGeo, thrusterCoreMat);
      core.scale.setScalar(scale);
      core.position.set(tx, ty, tz + 0.53 * scale);
      ship.add(core);

      const plume = new THREE.Mesh(plumeGeo, plumeMat);
      plume.scale.set(scale, scale, 1);
      plume.position.set(tx, ty, tz + 0.5 * scale);
      ship.add(plume);
      plumeMeshes.push(plume);
    });

    scene.add(ship);

    // --------------------------------------------------------
    // 3. Elongated Warp Star Streaks + Background Stars + Ion Trail
    // --------------------------------------------------------
    let seed = 7331;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const STREAK_COUNT = 260;
    const streakPositions = new Float32Array(STREAK_COUNT * 6);
    const streakSpeeds = new Float32Array(STREAK_COUNT);
    const streakLengths = new Float32Array(STREAK_COUNT);

    for (let i = 0; i < STREAK_COUNT; i++) {
      const angle = rand() * Math.PI * 2;
      const radius = 2.8 + Math.pow(rand(), 0.72) * 38;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      const zHead = -135 + rand() * 158;
      const len = 1.6 + rand() * 4.2;

      streakSpeeds[i] = 44 + rand() * 54;
      streakLengths[i] = len;
      const o = i * 6;
      streakPositions[o] = x;
      streakPositions[o + 1] = y;
      streakPositions[o + 2] = zHead;
      streakPositions[o + 3] = x;
      streakPositions[o + 4] = y;
      streakPositions[o + 5] = zHead - len;
    }

    const streakGeo = track(new THREE.BufferGeometry());
    streakGeo.setAttribute('position', new THREE.BufferAttribute(streakPositions, 3));
    const streakMat = track(
      new THREE.LineBasicMaterial({
        color: 0xcfe8ff,
        transparent: true,
        opacity: 0.62,
        blending: THREE.AdditiveBlending
      })
    );
    scene.add(new THREE.LineSegments(streakGeo, streakMat));

    // Ambient distant star backdrop
    const BG_STAR_COUNT = 420;
    const bgPos = new Float32Array(BG_STAR_COUNT * 3);
    for (let i = 0; i < BG_STAR_COUNT; i++) {
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      const r = 90 + rand() * 50;
      bgPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      bgPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      bgPos[i * 3 + 2] = r * Math.cos(phi);
    }
    const bgGeo = track(new THREE.BufferGeometry());
    bgGeo.setAttribute('position', new THREE.BufferAttribute(bgPos, 3));
    const bgMat = track(
      new THREE.PointsMaterial({
        color: 0xe2f1ff,
        size: 0.24,
        transparent: true,
        opacity: 0.72
      })
    );
    scene.add(new THREE.Points(bgGeo, bgMat));

    // Ion Exhaust Particle Stream
    const EXHAUST_COUNT = 90;
    const exhaustPos = new Float32Array(EXHAUST_COUNT * 3);
    const exhaustLife = new Float32Array(EXHAUST_COUNT);
    for (let i = 0; i < EXHAUST_COUNT; i++) {
      exhaustLife[i] = rand();
      const source = thrusterOffsets[i % thrusterOffsets.length];
      exhaustPos[i * 3] = source[0] + (rand() - 0.5) * 0.08;
      exhaustPos[i * 3 + 1] = source[1] + (rand() - 0.5) * 0.08;
      exhaustPos[i * 3 + 2] = source[2] + 0.5 + exhaustLife[i] * 7.5;
    }
    const exhaustGeo = track(new THREE.BufferGeometry());
    exhaustGeo.setAttribute('position', new THREE.BufferAttribute(exhaustPos, 3));
    const exhaustMat = track(
      new THREE.PointsMaterial({
        color: 0x7dd3fc,
        size: 0.11,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    ship.add(new THREE.Points(exhaustGeo, exhaustMat));

    const updateSize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    updateSize();

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let prevTime = performance.now();
    let elapsed = 0;

    const animateScene = (now: number) => {
      rafId = requestAnimationFrame(animateScene);
      const delta = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;
      elapsed += delta;

      const motionScale = reducedMotion ? 0.15 : 1;

      ship.position.y = Math.sin(elapsed * 1.45) * 0.075 * motionScale;
      ship.position.x = Math.cos(elapsed * 0.95) * 0.11 * motionScale;
      ship.rotation.z = Math.sin(elapsed * 0.9) * 0.14 * motionScale - 0.14;
      ship.rotation.x = Math.cos(elapsed * 1.1) * 0.04 * motionScale;

      const pulse = 0.85 + Math.sin(elapsed * 24) * 0.16 + Math.cos(elapsed * 39) * 0.08;
      plumeMeshes.forEach((plume, i) => {
        const baseScale = i === 2 ? 1.15 : 0.82;
        plume.scale.set(baseScale, baseScale, pulse);
      });
      engineGlowLight.intensity = 3.8 + pulse * 1.3;

      const blink = Math.sin(elapsed * 7) > 0.45 ? 1 : 0.2;
      strobePortMat.color.setRGB(0.95 * blink, 0.24 * blink, 0.36 * blink);
      strobeStarboardMat.color.setRGB(0.22 * blink, 0.74 * blink, 0.98 * blink);

      // Update streaking warp lines along +Z
      const stAttr = streakGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < STREAK_COUNT; i++) {
        const o = i * 6;
        let zHead = streakPositions[o + 2] + streakSpeeds[i] * delta * motionScale;
        if (zHead > 24) {
          zHead = -135 - (i % 19);
        }
        streakPositions[o + 2] = zHead;
        streakPositions[o + 5] = zHead - streakLengths[i];
      }
      stAttr.needsUpdate = true;

      // Update ion exhaust stream
      const ePosAttr = exhaustGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < EXHAUST_COUNT; i++) {
        exhaustLife[i] += delta * 2.4 * motionScale;
        if (exhaustLife[i] >= 1) {
          exhaustLife[i] -= 1;
          const src = thrusterOffsets[i % thrusterOffsets.length];
          ePosAttr.setXYZ(
            i,
            src[0] + Math.sin(i * 19 + elapsed * 10) * 0.05,
            src[1] + Math.cos(i * 23 + elapsed * 10) * 0.05,
            src[2] + 0.48
          );
        } else {
          ePosAttr.setZ(i, ePosAttr.getZ(i) + delta * 15 * motionScale);
        }
      }
      ePosAttr.needsUpdate = true;

      const camSweep = Math.sin(elapsed * 0.42) * 0.9 * motionScale;
      camera.position.x = 3.15 + camSweep;
      camera.position.y = 1.18 + Math.cos(elapsed * 0.5) * 0.22 * motionScale;
      camera.position.z = 4.75 - Math.min(0.85, elapsed * 0.18);
      camera.lookAt(ship.position.x * 0.5, ship.position.y * 0.5, -1.7);

      planetGroup.rotation.y += delta * 0.03;
      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animateScene);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, []);

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 bg-[#02040a] overflow-hidden select-none"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, transparent 44%, rgba(2,4,10,0.62) 86%, rgba(2,4,10,0.92) 100%)'
        }}
      />

      <div className="absolute top-6 left-6 right-6 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-2.5 text-[11px] font-mono-hud tracking-[0.2em] uppercase text-sky-300/85">
          <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-ping" />
          <span>Transit Telemetry · Sector 01</span>
        </div>

        {onSkip && (
          <button
            type="button"
            onClick={onSkip}
            className="pointer-events-auto px-3 py-1 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/[0.12] text-[11px] font-mono-hud text-slate-300 hover:text-white transition-colors"
          >
            Skip →
          </button>
        )}
      </div>

      <div className="absolute bottom-8 sm:bottom-11 left-6 right-6 flex flex-col items-center text-center pointer-events-none">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="space-y-2 max-w-md w-full"
        >
          <div className="font-display-hud text-xl sm:text-2xl font-bold tracking-[0.26em] text-white uppercase">
            COSMIC <span className="text-sky-400">WATCH</span>
          </div>

          <p className="text-xs font-mono-hud text-slate-300/85 tracking-wide">
            {BOOT_MESSAGES[phaseIdx]}
          </p>

          <div className="w-64 sm:w-80 mx-auto pt-2">
            <div className="h-[2px] w-full rounded-full bg-white/10 overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-sky-500 via-cyan-300 to-white shadow-[0_0_12px_rgba(56,189,248,0.85)]"
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              />
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};
