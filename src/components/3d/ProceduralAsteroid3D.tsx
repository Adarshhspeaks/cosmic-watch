import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { SlidersHorizontal } from 'lucide-react';

export interface ProceduralAsteroid3DProps {
  /** Base radius scale of the asteroid mesh (default: 1) */
  size?: number;
  /** Surface noise roughness 0..100 (default: 45) */
  roughness?: number;
  /** Number of procedural craters 0..40 (default: 22) */
  craters?: number;
  /** Triaxial elongation percentage 0..100 (default: 35) */
  elongation?: number;
  /** Deterministic PRNG seed */
  seed?: number;
  /** Show interactive roughness/craters/elongation/new controls (default: true) */
  showControls?: boolean;
  /** Optional container className */
  className?: string;
}

function rng(s: number) {
  let state = s | 0;
  return function () {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeNoise(r: () => number) {
  const p: number[] = [];
  for (let i = 0; i < 256; i++) p.push(i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    const t = p[i];
    p[i] = p[j];
    p[j] = t;
  }
  const perm = p.concat(p);

  const g: [number, number, number][] = [];
  for (let i = 0; i < 256; i++) {
    const a = r() * 6.2831853;
    const b = Math.acos(2 * r() - 1);
    g.push([Math.sin(b) * Math.cos(a), Math.sin(b) * Math.sin(a), Math.cos(b)]);
  }

  function fade(t: number) {
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  function lerp(a: number, b: number, t: number) {
    return a + (b - a) * t;
  }

  return function (x: number, y: number, z: number) {
    const X0 = Math.floor(x);
    const Y0 = Math.floor(y);
    const Z0 = Math.floor(z);
    const fx = x - X0;
    const fy = y - Y0;
    const fz = z - Z0;
    const X = X0 & 255;
    const Y = Y0 & 255;
    const Z = Z0 & 255;

    function dotGrid(i: number, j: number, k: number, dx: number, dy: number, dz: number) {
      const q = g[perm[(perm[(perm[X + i] + Y + j) & 511] + Z + k) & 511] % 256];
      return q[0] * dx + q[1] * dy + q[2] * dz;
    }

    const u = fade(fx);
    const v = fade(fy);
    const w = fade(fz);

    return lerp(
      lerp(
        lerp(dotGrid(0, 0, 0, fx, fy, fz), dotGrid(1, 0, 0, fx - 1, fy, fz), u),
        lerp(dotGrid(0, 1, 0, fx, fy - 1, fz), dotGrid(1, 1, 0, fx - 1, fy - 1, fz), u),
        v
      ),
      lerp(
        lerp(dotGrid(0, 0, 1, fx, fy, fz - 1), dotGrid(1, 0, 1, fx - 1, fy, fz - 1), u),
        lerp(dotGrid(0, 1, 1, fx, fy - 1, fz - 1), dotGrid(1, 1, 1, fx - 1, fy - 1, fz - 1), u),
        v
      ),
      w
    );
  };
}

function buildAsteroidGeometry(
  seed: number,
  size: number,
  roughnessPct: number,
  craterCount: number,
  elongationPct: number
): THREE.BufferGeometry {
  const r = rng(seed);
  const noise = makeNoise(r);
  const rough = Math.max(0, Math.min(1, roughnessPct / 100));
  const nc = Math.max(0, Math.round(craterCount));
  const el = Math.max(0, Math.min(1, elongationPct / 100));

  const geo = new THREE.IcosahedronGeometry(1, 6);
  const pos = geo.attributes.position;

  const craters: { d: THREE.Vector3; r: number; dp: number }[] = [];
  for (let i = 0; i < nc; i++) {
    const a = r() * 6.2831853;
    const b = Math.acos(2 * r() - 1);
    craters.push({
      d: new THREE.Vector3(Math.sin(b) * Math.cos(a), Math.sin(b) * Math.sin(a), Math.cos(b)),
      r: 0.12 + r() * 0.28,
      dp: 0.05 + r() * 0.12
    });
  }

  const sx = (1 + el * 0.6) * size;
  const sy = (1 - el * 0.15) * size;
  const sz = (1 - el * 0.25) * size;
  const cols = new Float32Array(pos.count * 3);
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize();
    const n =
      noise(v.x * 1.3, v.y * 1.3, v.z * 1.3) * 0.5 +
      noise(v.x * 3, v.y * 3, v.z * 3) * 0.25 * rough * 2 +
      noise(v.x * 8, v.y * 8, v.z * 8) * 0.08 * rough * 2 +
      noise(v.x * 20, v.y * 20, v.z * 20) * 0.025 * rough * 2;
    let h = 1 + n * (0.25 + rough * 0.6);

    let cr = 0;
    for (let k = 0; k < craters.length; k++) {
      const c = craters[k];
      const ang = Math.acos(Math.max(-1, Math.min(1, v.dot(c.d))));
      const t = ang / c.r;
      if (t < 1) {
        cr -= c.dp * (1 - t * t);
      } else if (t < 1.25) {
        cr += c.dp * 0.5 * Math.sin(((t - 1) / 0.25) * Math.PI);
      }
    }
    h += cr;

    const px = v.x * h * sx;
    const py = v.y * h * sy;
    const pz = v.z * h * sz;
    pos.setXYZ(i, px, py, pz);

    let shade =
      0.33 +
      noise(v.x * 5 + 9, v.y * 5, v.z * 5) * 0.18 +
      (cr < 0 ? cr * 1.2 : cr * 0.6) +
      (h - 1) * 0.25;
    shade = Math.max(0.12, Math.min(0.75, shade));
    cols[i * 3] = shade * 1.05;
    cols[i * 3 + 1] = shade * 0.92;
    cols[i * 3 + 2] = shade * 0.8;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  geo.computeVertexNormals();
  return geo;
}

export const ProceduralAsteroid3D: React.FC<ProceduralAsteroid3DProps> = ({
  size = 1,
  roughness = 45,
  craters = 22,
  elongation = 35,
  seed = 133742,
  showControls = true,
  className = ''
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [localRoughness, setLocalRoughness] = useState(roughness);
  const [localCraters, setLocalCraters] = useState(craters);
  const [localElongation, setLocalElongation] = useState(elongation);
  const [localSeed, setLocalSeed] = useState(seed);
  const [controlsOpen, setControlsOpen] = useState(false);

  // Sync internal state when parent props change (e.g. selecting a new asteroid)
  const [prevProps, setPrevProps] = useState({ roughness, craters, elongation, seed });
  if (
    prevProps.roughness !== roughness ||
    prevProps.craters !== craters ||
    prevProps.elongation !== elongation ||
    prevProps.seed !== seed
  ) {
    setPrevProps({ roughness, craters, elongation, seed });
    setLocalRoughness(roughness);
    setLocalCraters(craters);
    setLocalElongation(elongation);
    setLocalSeed(seed);
  }

  // Three.js scene lifecycle ref to update geometry without recreating WebGL context
  const rebuildRef = useRef<
    ((s: number, sz: number, r: number, c: number, el: number) => void) | null
  >(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x07080c);

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    let dist = 4.2;

    // 900-star background matching asteroid.html
    const sp: number[] = [];
    const starRng = rng(9001);
    for (let i = 0; i < 900; i++) {
      const v = new THREE.Vector3(starRng() - 0.5, starRng() - 0.5, starRng() - 0.5)
        .normalize()
        .multiplyScalar(40 + starRng() * 20);
      sp.push(v.x, v.y, v.z);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.12,
      sizeAttenuation: true
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    const ambient = new THREE.AmbientLight(0x2a3040, 0.6);
    const sun = new THREE.DirectionalLight(0xfff1dd, 2.4);
    sun.position.set(5, 2.5, 3);
    const rim = new THREE.DirectionalLight(0x4466aa, 0.5);
    rim.position.set(-4, -1, -3);
    scene.add(ambient, sun, rim);

    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.95,
      metalness: 0.05,
      flatShading: false
    });

    let mesh: THREE.Mesh | null = null;

    const construct = (s: number, sz: number, r: number, c: number, el: number) => {
      const geo = buildAsteroidGeometry(s, sz, r, c, el);
      const prevRot = mesh ? mesh.rotation.clone() : new THREE.Euler(0.3, 0, 0.2);
      if (mesh) {
        scene.remove(mesh);
        mesh.geometry.dispose();
      }
      mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.copy(prevRot);
      scene.add(mesh);
    };

    rebuildRef.current = construct;
    construct(localSeed, size, localRoughness, localCraters, localElongation);

    // Drag to rotate + wheel / pinch zoom controls (matching asteroid.html)
    let vy = 0.002;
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
      vx = (e.clientY - ly) * 0.005;
      lx = e.clientX;
      ly = e.clientY;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      dist = Math.max(2.2, Math.min(9, dist + e.deltaY * 0.004));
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
        dist = Math.max(2.2, Math.min(9, dist - (d - pd) * 0.01));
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

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const loop = () => {
      rafId = requestAnimationFrame(loop);
      if (mesh) {
        mesh.rotation.y += vy;
        mesh.rotation.x += vx;
        if (!drag) {
          vy += ((reduceMotion ? 0 : 0.002) - vy) * 0.03;
          vx *= 0.92;
        }
      }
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
      rebuildRef.current = null;
      if (mesh) {
        mesh.geometry.dispose();
      }
      mat.dispose();
      starGeo.dispose();
      starMat.dispose();
      renderer.dispose();
    };
    // Mount once per component lifecycle; geometry updates flow through rebuildRef
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    rebuildRef.current?.(localSeed, size, localRoughness, localCraters, localElongation);
  }, [localSeed, size, localRoughness, localCraters, localElongation]);

  const handleNewAsteroid = () => {
    setLocalSeed(Math.floor(Math.random() * 1e9));
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-56 rounded-xl overflow-hidden bg-[#07080c] border border-[#2a2c36] select-none ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="block w-full h-full touch-none cursor-grab active:cursor-grabbing"
      />

      {showControls && (
        <>
          <button
            type="button"
            onClick={() => setControlsOpen((prev) => !prev)}
            title="Toggle procedural asteroid parameters"
            className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-[rgba(20,21,28,0.78)] backdrop-blur-md border border-[#2a2c36] text-[11px] text-[#e8e6e1] hover:border-[#ff9d4d] flex items-center gap-1.5 transition-colors"
          >
            <SlidersHorizontal className="w-3 h-3 text-[#ff9d4d]" />
            <span>{controlsOpen ? 'Hide' : 'Controls'}</span>
          </button>

          <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[rgba(20,21,28,0.72)] border border-[#2a2c36] text-[10px] text-[#8b8a86] pointer-events-none">
            Drag to rotate · Scroll to zoom
          </div>

          {controlsOpen && (
            <div className="absolute left-2.5 right-2.5 bottom-2.5 rounded-xl bg-[rgba(20,21,28,0.86)] backdrop-blur-md border border-[#2a2c36] p-3 text-[#e8e6e1] space-y-2">
              <div>
                <div className="flex justify-between text-[11px] text-[#8b8a86] mb-0.5">
                  <span>Roughness</span>
                  <span className="font-mono-hud text-[#e8e6e1]">{Math.round(localRoughness)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={localRoughness}
                  onChange={(e) => setLocalRoughness(Number(e.target.value))}
                  className="w-full accent-[#ff9d4d] cursor-pointer h-1.5"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-[#8b8a86] mb-0.5">
                  <span>Craters</span>
                  <span className="font-mono-hud text-[#e8e6e1]">{Math.round(localCraters)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={40}
                  value={localCraters}
                  onChange={(e) => setLocalCraters(Number(e.target.value))}
                  className="w-full accent-[#ff9d4d] cursor-pointer h-1.5"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-[#8b8a86] mb-0.5">
                  <span>Elongation</span>
                  <span className="font-mono-hud text-[#e8e6e1]">{Math.round(localElongation)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={localElongation}
                  onChange={(e) => setLocalElongation(Number(e.target.value))}
                  className="w-full accent-[#ff9d4d] cursor-pointer h-1.5"
                />
              </div>

              <button
                type="button"
                onClick={handleNewAsteroid}
                className="w-full py-1.5 rounded-lg border border-[#ff9d4d] text-[#ff9d4d] hover:bg-[#ff9d4d] hover:text-[#111] text-xs font-medium transition-colors"
              >
                New asteroid
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
