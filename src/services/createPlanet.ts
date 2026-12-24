import * as THREE from 'three';
import earthMapUrl from '../assets/earth.jpg';

export type PlanetKey =
  | 'mercury'
  | 'venus'
  | 'earth'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'uranus'
  | 'neptune'
  | 'pluto';

export interface PlanetModelSpec {
  id: PlanetKey;
  name: string;
  description: string;
  spinFactor: number;
  kind: 'rock' | 'swirl' | 'earth' | 'mars' | 'jup' | 'sat' | 'ice' | 'nep' | 'pluto';
  palette?: [[number, number, number], [number, number, number]];
  hasRing?: boolean;
}

export const PLANET_SPECS: PlanetModelSpec[] = [
  {
    id: 'mercury',
    name: 'Mercury',
    description: 'Diameter 4,879 km. Day 59 Earth days. No moons. Cratered and airless.',
    spinFactor: 0.4,
    kind: 'rock',
    palette: [
      [0.35, 0.33, 0.31],
      [0.62, 0.59, 0.55]
    ]
  },
  {
    id: 'venus',
    name: 'Venus',
    description: 'Diameter 12,104 km. Day 243 Earth days (backwards). No moons. Thick acid clouds.',
    spinFactor: 0.95,
    kind: 'swirl',
    palette: [
      [0.72, 0.55, 0.28],
      [0.93, 0.82, 0.55]
    ]
  },
  {
    id: 'earth',
    name: 'Earth',
    description: 'Diameter 12,742 km. Day 24 hours. 1 moon. The only known world with life.',
    spinFactor: 0.9,
    kind: 'earth'
  },
  {
    id: 'mars',
    name: 'Mars',
    description: 'Diameter 6,779 km. Day 24.6 hours. 2 moons. Iron-oxide dust and polar ice.',
    spinFactor: 0.85,
    kind: 'mars'
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    description: 'Diameter 139,820 km. Day 9.9 hours. 95 known moons. Great Red Spot storm.',
    spinFactor: 2.1,
    kind: 'jup',
    palette: [
      [0.55, 0.38, 0.25],
      [0.93, 0.85, 0.72]
    ]
  },
  {
    id: 'saturn',
    name: 'Saturn',
    description: 'Diameter 116,460 km. Day 10.7 hours. 146 known moons. Ice and rock rings.',
    spinFactor: 1.9,
    kind: 'sat',
    palette: [
      [0.72, 0.6, 0.4],
      [0.95, 0.88, 0.68]
    ],
    hasRing: true
  },
  {
    id: 'uranus',
    name: 'Uranus',
    description: 'Diameter 50,724 km. Day 17.2 hours. 28 known moons. Tilted on its side.',
    spinFactor: 1.3,
    kind: 'ice',
    palette: [
      [0.5, 0.8, 0.85],
      [0.7, 0.92, 0.93]
    ],
    hasRing: true
  },
  {
    id: 'neptune',
    name: 'Neptune',
    description: 'Diameter 49,244 km. Day 16.1 hours. 16 known moons. Fastest winds in the solar system.',
    spinFactor: 1.3,
    kind: 'nep',
    palette: [
      [0.12, 0.22, 0.65],
      [0.3, 0.5, 0.9]
    ]
  },
  {
    id: 'pluto',
    name: 'Pluto',
    description: 'Diameter 2,377 km. Day 6.4 Earth days (retrograde). 5 moons. Kuiper Belt world with nitrogen heart.',
    spinFactor: 0.65,
    kind: 'pluto',
    palette: [
      [0.45, 0.34, 0.3],
      [0.86, 0.78, 0.7]
    ]
  }
];

const textureCache = new Map<string, THREE.Texture>();
const sharedLoader = new THREE.TextureLoader();

// Precomputed O(1) 3D lattice value table (eliminates Math.sin hashes & GC array allocations)
const TABLE_MASK = 255;
const PERM = new Uint8Array(512);
const RAND_VAL = new Float32Array(256);
(() => {
  let s = 1337;
  const lcg = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = 0; i < 256; i++) {
    PERM[i] = i;
    RAND_VAL[i] = lcg();
  }
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(lcg() * (i + 1));
    const tmp = PERM[i];
    PERM[i] = PERM[j];
    PERM[j] = tmp;
  }
  for (let i = 0; i < 256; i++) {
    PERM[i + 256] = PERM[i];
  }
})();

function vn(x: number, y: number, z: number): number {
  const X = Math.floor(x) & TABLE_MASK;
  const Y = Math.floor(y) & TABLE_MASK;
  const Z = Math.floor(z) & TABLE_MASK;
  let u = x - Math.floor(x);
  let v = y - Math.floor(y);
  let w = z - Math.floor(z);
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  w = w * w * (3 - 2 * w);

  const pX0 = PERM[X];
  const pX1 = PERM[X + 1];
  const p00 = PERM[pX0 + Y];
  const p10 = PERM[pX1 + Y];
  const p01 = PERM[pX0 + Y + 1];
  const p11 = PERM[pX1 + Y + 1];

  const c000 = RAND_VAL[PERM[p00 + Z]];
  const c100 = RAND_VAL[PERM[p10 + Z]];
  const c010 = RAND_VAL[PERM[p01 + Z]];
  const c110 = RAND_VAL[PERM[p11 + Z]];
  const c001 = RAND_VAL[PERM[p00 + Z + 1]];
  const c101 = RAND_VAL[PERM[p10 + Z + 1]];
  const c011 = RAND_VAL[PERM[p01 + Z + 1]];
  const c111 = RAND_VAL[PERM[p11 + Z + 1]];

  const nx00 = c000 + (c100 - c000) * u;
  const nx10 = c010 + (c110 - c010) * u;
  const nx01 = c001 + (c101 - c001) * u;
  const nx11 = c011 + (c111 - c011) * u;

  const nxy0 = nx00 + (nx10 - nx00) * v;
  const nxy1 = nx01 + (nx11 - nx01) * v;
  return nxy0 + (nxy1 - nxy0) * w;
}

function fbm(x: number, y: number, z: number, octaves: number): number {
  let s = 0;
  let a = 0.5;
  let f = 1;
  for (let i = 0; i < octaves; i++) {
    s += a * vn(x * f, y * f, z * f);
    a *= 0.5;
    f *= 2;
  }
  return s;
}

export function resolvePlanetSpec(nameOrId: string | number): PlanetModelSpec {
  if (typeof nameOrId === 'number' && Number.isFinite(nameOrId)) {
    const idx = Math.max(0, Math.min(PLANET_SPECS.length - 1, Math.floor(nameOrId)));
    return PLANET_SPECS[idx];
  }
  const q = String(nameOrId).trim().toLowerCase();
  return PLANET_SPECS.find((p) => p.id === q || p.name.toLowerCase() === q) || PLANET_SPECS[2];
}

export function getPlanetSurfaceTexture(
  kind: PlanetModelSpec['kind'] | 'cloud',
  palette?: PlanetModelSpec['palette']
): THREE.Texture {
  const cacheKey = `planet_tex_${kind}`;
  if (textureCache.has(cacheKey)) {
    return textureCache.get(cacheKey)!;
  }

  if (kind === 'earth') {
    const tex = sharedLoader.load(earthMapUrl);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    textureCache.set(cacheKey, tex);
    return tex;
  }

  // 256x128 with O(1) permutation noise + precomputed longitude trig gives ~40x faster startup
  const W = 256;
  const H = 128;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const g = cv.getContext('2d')!;
  const im = g.createImageData(W, H);
  const data = im.data;

  // Hoist longitude cos/sin outside the pixel loop (W evals instead of W*H evals)
  const cosLon = new Float32Array(W);
  const sinLon = new Float32Array(W);
  const lonArr = new Float32Array(W);
  for (let i = 0; i < W; i++) {
    const lon = (i / W) * 6.2831853;
    lonArr[i] = lon;
    cosLon[i] = Math.cos(lon);
    sinLon[i] = Math.sin(lon);
  }

  const p0 = palette?.[0];
  const p1 = palette?.[1];

  for (let j = 0; j < H; j++) {
    const lat = (0.5 - j / H) * Math.PI;
    const cl = Math.cos(lat);
    const sl = Math.sin(lat);

    for (let i = 0; i < W; i++) {
      const lon = lonArr[i];
      const x = cl * cosLon[i];
      const z = cl * sinLon[i];
      const y = sl;

      let r = 0.5;
      let gr = 0.5;
      let b = 0.5;
      let al = 255;
      const n = fbm(x * 3 + 5, y * 3, z * 3, 3);

      switch (kind) {
        case 'rock': {
          const a = p0 || [0.35, 0.33, 0.31];
          const c = p1 || [0.62, 0.59, 0.55];
          const t = Math.max(0, Math.min(1, n * 1.6 - 0.3 + Math.max(0, vn(x * 14, y * 14, z * 14) - 0.7) * 1.5));
          r = a[0] + (c[0] - a[0]) * t;
          gr = a[1] + (c[1] - a[1]) * t;
          b = a[2] + (c[2] - a[2]) * t;
          break;
        }
        case 'swirl': {
          const a = p0 || [0.72, 0.55, 0.28];
          const c = p1 || [0.93, 0.82, 0.55];
          const t = Math.max(0, Math.min(1, fbm(x * 2 + n * 2, y * 5 + n * 3, z * 2, 3) * 1.6 - 0.1));
          r = a[0] + (c[0] - a[0]) * t;
          gr = a[1] + (c[1] - a[1]) * t;
          b = a[2] + (c[2] - a[2]) * t;
          break;
        }
        case 'cloud': {
          const c2 = fbm(x * 3 + 20, y * 4 + n, z * 3, 4);
          al = Math.max(0, Math.min(1, (c2 - 0.48) * 4)) * 235;
          r = 1;
          gr = 1;
          b = 1;
          break;
        }
        case 'mars': {
          const t1 = Math.max(0, Math.min(1, n * 1.5));
          r = 0.55 + 0.25 * t1;
          gr = 0.25 + 0.2 * t1;
          b = 0.12 + 0.13 * t1;
          const darkT = Math.max(0, Math.min(1, Math.max(0, fbm(x * 4, y * 4, z * 4, 3) - 0.55) * 4));
          r += (0.3 - r) * darkT;
          gr += (0.15 - gr) * darkT;
          b += (0.1 - b) * darkT;
          if (Math.abs(y) > 0.9) {
            const capT = Math.max(0, Math.min(1, (Math.abs(y) - 0.9) * 14));
            r += (0.95 - r) * capT;
            gr += (0.95 - gr) * capT;
            b += (0.98 - b) * capT;
          }
          break;
        }
        case 'jup':
        case 'sat': {
          const a = p0 || [0.55, 0.38, 0.25];
          const c = p1 || [0.93, 0.85, 0.72];
          const band = Math.sin(
            y * (kind === 'jup' ? 18 : 12) + fbm(x * 3, y * 8, z * 3, 3) * (kind === 'jup' ? 3 : 1.2)
          );
          const t = Math.max(0, Math.min(1, band * 0.5 + 0.5 + (n - 0.5) * 0.3));
          r = a[0] + (c[0] - a[0]) * t;
          gr = a[1] + (c[1] - a[1]) * t;
          b = a[2] + (c[2] - a[2]) * t;
          if (kind === 'jup') {
            const dx = (lon - 3.8) * cl * 1.2;
            const dy = (lat + 0.3) * 2.2;
            const distSq = dx * dx + dy * dy;
            if (distSq < 0.12) {
              const spotT = 1 - distSq / 0.12;
              r += (0.75 - r) * spotT;
              gr += (0.3 - gr) * spotT;
              b += (0.15 - b) * spotT;
            }
          }
          break;
        }
        case 'ice': {
          const a = p0 || [0.5, 0.8, 0.85];
          const c = p1 || [0.7, 0.92, 0.93];
          const t = Math.max(0, Math.min(1, 0.5 + Math.sin(y * 8) * 0.15 + (n - 0.5) * 0.15));
          r = a[0] + (c[0] - a[0]) * t;
          gr = a[1] + (c[1] - a[1]) * t;
          b = a[2] + (c[2] - a[2]) * t;
          break;
        }
        case 'nep': {
          const a = p0 || [0.12, 0.22, 0.65];
          const c = p1 || [0.3, 0.5, 0.9];
          const t = Math.max(0, Math.min(1, 0.5 + Math.sin(y * 14 + n * 3) * 0.25 + (n - 0.5) * 0.4));
          r = a[0] + (c[0] - a[0]) * t;
          gr = a[1] + (c[1] - a[1]) * t;
          b = a[2] + (c[2] - a[2]) * t;
          const qx = (lon - 2) * cl;
          const qy = lat + 0.35;
          const qr = qx * qx * 2 + qy * qy * 6;
          if (qr < 0.05) {
            const spotT = 1 - qr / 0.05;
            r += (0.05 - r) * spotT;
            gr += (0.08 - gr) * spotT;
            b += (0.3 - b) * spotT;
          }
          break;
        }
        case 'pluto': {
          const a = p0 || [0.45, 0.34, 0.3];
          const c = p1 || [0.86, 0.78, 0.7];
          const t = Math.max(0, Math.min(1, n * 1.4 - 0.2));
          r = a[0] + (c[0] - a[0]) * t;
          gr = a[1] + (c[1] - a[1]) * t;
          b = a[2] + (c[2] - a[2]) * t;
          const px = (lon - 3.1) * cl * 1.4;
          const py = (lat - 0.15) * 1.8;
          const pr = px * px + py * py;
          if (pr < 0.22) {
            const heartT = Math.min(1, (1 - pr / 0.22) * 1.2);
            r += (0.94 - r) * heartT;
            gr += (0.91 - gr) * heartT;
            b += (0.87 - b) * heartT;
          }
          break;
        }
      }

      const o = (j * W + i) * 4;
      data[o] = r * 255;
      data[o + 1] = gr * 255;
      data[o + 2] = b * 255;
      data[o + 3] = al;
    }
  }

  g.putImageData(im, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  textureCache.set(cacheKey, tex);
  return tex;
}

function getRingTexture(planetId: PlanetKey): THREE.Texture {
  const key = `ring_tex_${planetId}`;
  if (textureCache.has(key)) return textureCache.get(key)!;

  const rc = document.createElement('canvas');
  rc.width = 256;
  rc.height = 2;
  const rx = rc.getContext('2d')!;

  if (planetId === 'uranus') {
    for (let i = 0; i < 256; i++) {
      const t = i / 256;
      const a = t > 0.35 && t < 0.88 ? 0.28 * Math.abs(Math.sin(t * 28)) : 0;
      rx.fillStyle = `rgba(125, 211, 252, ${a})`;
      rx.fillRect(i, 0, 1, 2);
    }
  } else {
    for (let i = 0; i < 256; i++) {
      const t = i / 256;
      const a =
        (t > 0.43 && t < 0.47
          ? 0
          : 0.35 + 0.5 * Math.abs(Math.sin(t * 38 + Math.sin(t * 9) * 2))) *
        (t < 0.08 ? t / 0.08 : 1) *
        (t > 0.93 ? (1 - t) / 0.07 : 1);
      rx.fillStyle = `rgba(215, 195, 150, ${a})`;
      rx.fillRect(i, 0, 1, 2);
    }
  }

  const tex = new THREE.CanvasTexture(rc);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Creates a procedural 3D planet THREE.Group matching planets.html's visual style
 * scaled cleanly to the provided scene radius.
 * Named children:
 *  - 'planetBody': main sphere mesh (spin on Y-axis)
 *  - 'planetClouds': Earth's rotating cloud sphere (spin slightly faster on Y-axis)
 *  - 'planetAtmosphere': Earth's additive Fresnel atmosphere glow
 *  - 'planetRings': Saturn/Uranus ring mesh (tilts with the returned group)
 */
export function createPlanet(name: string, radius: number): THREE.Group {
  const spec = resolvePlanetSpec(name);
  const group = new THREE.Group();
  group.name = `planet-${spec.id}`;

  const surfaceTex = getPlanetSurfaceTexture(spec.kind, spec.palette);
  const bodyGeo = new THREE.SphereGeometry(radius, 64, 48);
  const bodyMat = new THREE.MeshStandardMaterial({
    map: surfaceTex,
    roughness: spec.kind === 'earth' ? 0.55 : 0.9,
    metalness: 0
  });
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  bodyMesh.name = 'planetBody';
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  group.add(bodyMesh);

  if (spec.kind === 'earth') {
    const cloudTex = getPlanetSurfaceTexture('cloud');
    const cloudGeo = new THREE.SphereGeometry(radius * 1.015, 64, 48);
    const cloudMat = new THREE.MeshStandardMaterial({
      map: cloudTex,
      transparent: true,
      depthWrite: false,
      roughness: 1
    });
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    cloudMesh.name = 'planetClouds';
    group.add(cloudMesh);

    const atmoGeo = new THREE.SphereGeometry(radius * 1.18, 64, 48);
    const atmoMat = new THREE.ShaderMaterial({
      vertexShader:
        'varying vec3 vN;void main(){vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec3 vN;void main(){float i=pow(max(0.,.65-dot(vN,vec3(0.,0.,1.))),4.);gl_FragColor=vec4(.3,.6,1.,1.)*i*2.;}',
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false
    });
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    atmoMesh.name = 'planetAtmosphere';
    group.add(atmoMesh);
  }

  if (spec.hasRing) {
    const innerR = radius * 1.35;
    const outerR = spec.id === 'uranus' ? radius * 1.85 : radius * 2.3;
    const rg = new THREE.RingGeometry(innerR, outerR, 128);
    const pa = rg.attributes.position;
    const uv = rg.attributes.uv;
    const vv = new THREE.Vector3();
    const span = Math.max(0.0001, outerR - innerR);
    for (let i = 0; i < pa.count; i++) {
      vv.fromBufferAttribute(pa, i);
      uv.setXY(i, (vv.length() - innerR) / span, 0.5);
    }
    uv.needsUpdate = true;

    const ringMesh = new THREE.Mesh(
      rg,
      new THREE.MeshBasicMaterial({
        map: getRingTexture(spec.id),
        side: THREE.DoubleSide,
        transparent: true
      })
    );
    ringMesh.name = 'planetRings';
    ringMesh.rotation.x = Math.PI / 2;
    group.add(ringMesh);
  }

  return group;
}
