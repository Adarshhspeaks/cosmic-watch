import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  PLANET_SPECS,
  createPlanet,
  type PlanetKey
} from '../../services/createPlanet';

export type { PlanetKey };

export interface ProceduralPlanets3DProps {
  /** Which planet to show first (by id/name like 'earth'/'Saturn' or index 0..8) */
  initialPlanet?: PlanetKey | string | number;
  /** Optional callback when user picks a planet in the bottom bar */
  onPlanetSelect?: (planetId: PlanetKey) => void;
  /** Optional container className */
  className?: string;
}

function resolvePlanetIndex(target?: PlanetKey | string | number): number {
  if (typeof target === 'number' && Number.isFinite(target)) {
    const idx = Math.floor(target);
    return idx >= 0 && idx < PLANET_SPECS.length ? idx : 2;
  }
  if (typeof target === 'string') {
    const normalized = target.trim().toLowerCase();
    const idx = PLANET_SPECS.findIndex(
      (p) => p.id === normalized || p.name.toLowerCase() === normalized
    );
    if (idx !== -1) return idx;
  }
  return 2; // Default Earth
}

function disposeGroupGeometriesAndMaterials(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => m.dispose());
      } else {
        obj.material.dispose();
      }
    }
  });
}

export const ProceduralPlanets3D: React.FC<ProceduralPlanets3DProps> = ({
  initialPlanet = 'earth',
  onPlanetSelect,
  className = ''
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [activeIndex, setActiveIndex] = useState(() => resolvePlanetIndex(initialPlanet));
  const [prevInitial, setPrevInitial] = useState(initialPlanet);
  if (prevInitial !== initialPlanet) {
    setPrevInitial(initialPlanet);
    setActiveIndex(resolvePlanetIndex(initialPlanet));
  }

  const showPlanetRef = useRef<((idx: number) => void) | null>(null);
  const curIdxRef = useRef(activeIndex);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x06070b);

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    let dist = 4;

    // 800-star point field matching planets.html
    const sp: number[] = [];
    let s = 4242;
    const starRand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    for (let i = 0; i < 800; i++) {
      const v = new THREE.Vector3(starRand() - 0.5, starRand() - 0.5, starRand() - 0.5)
        .normalize()
        .multiplyScalar(40);
      sp.push(v.x, v.y, v.z);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
    const starMat = new THREE.PointsMaterial({ size: 0.14 });
    scene.add(new THREE.Points(starGeo, starMat));

    scene.add(new THREE.AmbientLight(0x303848, 0.7));
    const sun = new THREE.DirectionalLight(0xfff2e0, 2.4);
    sun.position.set(5, 2, 4);
    scene.add(sun);

    const grp = new THREE.Group();
    grp.rotation.z = 0.2;
    scene.add(grp);

    let clMesh: THREE.Object3D | null = null;

    const clearGroup = () => {
      while (grp.children.length) {
        const child = grp.children[0];
        grp.remove(child);
        disposeGroupGeometriesAndMaterials(child);
      }
      clMesh = null;
    };

    const show = (k: number) => {
      curIdxRef.current = k;
      const spec = PLANET_SPECS[k];
      clearGroup();

      const planetModel = createPlanet(spec.id, 1);
      clMesh = planetModel.getObjectByName('planetClouds') || null;
      grp.add(planetModel);

      dist = spec.hasRing ? 6 : 4;
    };

    showPlanetRef.current = show;
    show(curIdxRef.current);

    let vy = 0.003;
    let vx = 0;
    let drag = false;
    let lx = 0;
    let ly = 0;
    let pd = 0;

    const onPointerDown = (e: PointerEvent) => {
      drag = true;
      lx = e.clientX;
      ly = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    };
    const onPointerUp = () => {
      drag = false;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!drag) return;
      vy = (e.clientX - lx) * 0.005;
      vx = (e.clientY - ly) * 0.003;
      lx = e.clientX;
      ly = e.clientY;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      dist = Math.max(2, Math.min(10, dist + e.deltaY * 0.004));
    };
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        pd = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        const d = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        dist = Math.max(2, Math.min(10, dist - (d - pd) * 0.01));
        pd = d;
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('touchstart', onTouchStart, { passive: true });
    canvas.addEventListener('touchmove', onTouchMove, { passive: true });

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

    const red = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const loop = () => {
      rafId = requestAnimationFrame(loop);
      const spec = PLANET_SPECS[curIdxRef.current];
      grp.rotation.y += vy * (1 / Math.max(0.5, spec.spinFactor));
      grp.rotation.x = Math.max(-0.8, Math.min(0.8, grp.rotation.x + vx));
      if (!drag) {
        vy += ((red ? 0 : 0.004) - vy) * 0.03;
        vx *= 0.9;
      }
      if (clMesh && !red) clMesh.rotation.y += 0.0008;
      camera.position.set(0, 0, dist);
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchmove', onTouchMove);
      showPlanetRef.current = null;
      clearGroup();
      starGeo.dispose();
      starMat.dispose();
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    showPlanetRef.current?.(activeIndex);
  }, [activeIndex]);

  const activePlanet = PLANET_SPECS[activeIndex];

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-60 rounded-xl overflow-hidden bg-[#06070b] border border-[#2a2c36] select-none ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="block w-full h-full touch-none cursor-grab active:cursor-grabbing"
      />

      {/* Top-Left Planet Info Overlay (matching planets.html) */}
      <div className="absolute top-3 left-3.5 right-3.5 pointer-events-none">
        <div className="text-lg font-semibold text-[#ece9e2] leading-tight">
          {activePlanet.name}
        </div>
        <div className="text-[11px] text-[#8d8c88] leading-snug mt-0.5 line-clamp-2">
          {activePlanet.description}
        </div>
      </div>

      {/* Bottom Planet Picker Bar (matching planets.html) */}
      <div className="absolute left-0 right-0 bottom-2.5 flex gap-1.5 overflow-x-auto px-2.5 scrollbar-none">
        {PLANET_SPECS.map((p, idx) => {
          const isOn = idx === activeIndex;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setActiveIndex(idx);
                onPlanetSelect?.(p.id);
              }}
              className={`flex-none px-2.5 py-1 rounded-full border text-[11px] font-medium transition-colors ${
                isOn
                  ? 'border-[#ffa24d] text-[#ffa24d] bg-[rgba(20,21,28,0.88)]'
                  : 'border-[#2a2c36] bg-[rgba(20,21,28,0.8)] text-[#ece9e2] hover:border-[#ffa24d] hover:text-[#ffa24d]'
              }`}
            >
              {p.name}
            </button>
          );
        })}
      </div>
    </div>
  );
};
