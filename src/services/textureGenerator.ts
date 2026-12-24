import * as THREE from 'three';

// Texture cache to prevent redundant Canvas allocations
const textureCache = new Map<string, THREE.CanvasTexture>();
const geoCache = new Map<string, THREE.BufferGeometry>();

// Precomputed permutation + value table for O(1) noise without Math.sin overhead
const PERM = new Uint8Array(512);
const RAND_VAL = new Float32Array(256);
(() => {
  let s = 4242;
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

/**
 * Fast 2D lattice noise generator for procedural texturing
 */
function smoothNoise(x: number, y: number, seed: number = 42): number {
  const shift = seed & 255;
  const i = Math.floor(x) & 255;
  const j = Math.floor(y) & 255;
  const fx = x - Math.floor(x);
  const fy = y - Math.floor(y);

  const s = fx * fx * (3 - 2 * fx);
  const t = fy * fy * (3 - 2 * fy);

  const p0 = PERM[(PERM[i + shift] + j) & 255];
  const p1 = PERM[(PERM[i + 1 + shift] + j) & 255];
  const n00 = RAND_VAL[p0];
  const n10 = RAND_VAL[p1];
  const n01 = RAND_VAL[PERM[(p0 + 1) & 255]];
  const n11 = RAND_VAL[PERM[(p1 + 1) & 255]];

  const nx0 = n00 + (n10 - n00) * s;
  const nx1 = n01 + (n11 - n01) * s;

  return nx0 + (nx1 - nx0) * t;
}

function fbm(x: number, y: number, octaves: number = 3, seed: number = 42): number {
  let val = 0;
  let amp = 0.5;
  let freq = 1.0;
  for (let i = 0; i < octaves; i++) {
    val += amp * smoothNoise(x * freq, y * freq, seed + i * 13);
    freq *= 2.0;
    amp *= 0.5;
  }
  return val;
}

/**
 * Creates a THREE.CanvasTexture configured with high quality filtering
 */
function createTextureFromCanvas(canvas: HTMLCanvasElement, key: string): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  textureCache.set(key, texture);
  return texture;
}

// ----------------------------------------------------
// 1. MOON TEXTURES (Fast procedural surfaces)
// ----------------------------------------------------
export function getMoonTexture(textureType: string = 'silicate'): THREE.CanvasTexture {
  const key = `moon_${textureType}_fast`;
  if (textureCache.has(key)) return textureCache.get(key)!;

  const width = 256;
  const height = 128;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const imgData = ctx.createImageData(width, height);
  const data = imgData.data;

  let baseR = 160, baseG = 160, baseB = 160;
  if (textureType === 'icy') { baseR = 210; baseG = 230; baseB = 245; }
  else if (textureType === 'volcanic' || textureType === 'sulfur') { baseR = 230; baseG = 180; baseB = 60; }
  else if (textureType === 'titan_atmosphere') { baseR = 230; baseG = 150; baseB = 60; }
  else if (textureType === 'dark_ice' || textureType === 'carbonaceous') { baseR = 70; baseG = 65; baseB = 60; }

  for (let y = 0; y < height; y++) {
    const v = y / height;
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const noise = fbm(u * 6, v * 6, 2, 77);
      const val = 0.8 + noise * 0.4;

      const idx = (y * width + x) * 4;
      data[idx] = Math.min(255, Math.round(baseR * val));
      data[idx + 1] = Math.min(255, Math.round(baseG * val));
      data[idx + 2] = Math.min(255, Math.round(baseB * val));
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return createTextureFromCanvas(canvas, key);
}

export type AsteroidSurfaceType =
  | 'stony'
  | 'carbonaceous'
  | 'metallic'
  | 'rubble'
  | 'apophis'
  | 'bennu'
  | 'ryugu'
  | 'eros'
  | 'gaspra'
  | 'psyche'
  | 'vesta'
  | 'ceres';

export type AsteroidMorphology =
  | 'oblong'
  | 'boulder'
  | 'contact_binary'
  | 'faceted'
  | 'diamond_top';

// ----------------------------------------------------
// 3D SEAMLESS NOISE & CRATER HELPERS
// ----------------------------------------------------
function noise3D(x: number, y: number, z: number, seed: number = 42): number {
  const shift = (seed | 0) & 255;
  const ix = Math.floor(x) & 255;
  const iy = Math.floor(y) & 255;
  const iz = Math.floor(z) & 255;
  const fx = x - Math.floor(x);
  const fy = y - Math.floor(y);
  const fz = z - Math.floor(z);

  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const w = fz * fz * (3 - 2 * fz);

  const pX0 = PERM[ix + shift];
  const pX1 = PERM[ix + 1 + shift];
  const p00 = PERM[pX0 + iy];
  const p10 = PERM[pX1 + iy];
  const p01 = PERM[pX0 + iy + 1];
  const p11 = PERM[pX1 + iy + 1];

  const n000 = RAND_VAL[PERM[p00 + iz]];
  const n100 = RAND_VAL[PERM[p10 + iz]];
  const n010 = RAND_VAL[PERM[p01 + iz]];
  const n110 = RAND_VAL[PERM[p11 + iz]];
  const n001 = RAND_VAL[PERM[p00 + iz + 1]];
  const n101 = RAND_VAL[PERM[p10 + iz + 1]];
  const n011 = RAND_VAL[PERM[p01 + iz + 1]];
  const n111 = RAND_VAL[PERM[p11 + iz + 1]];

  const nx00 = n000 + (n100 - n000) * u;
  const nx10 = n010 + (n110 - n010) * u;
  const nx01 = n001 + (n101 - n001) * u;
  const nx11 = n011 + (n111 - n011) * u;

  const nxy0 = nx00 + (nx10 - nx00) * v;
  const nxy1 = nx01 + (nx11 - nx01) * v;

  return nxy0 + (nxy1 - nxy0) * w;
}

function fbm3D(x: number, y: number, z: number, octaves: number = 3, seed: number = 42): number {
  let val = 0;
  let amp = 0.5;
  let freq = 1.0;
  for (let i = 0; i < octaves; i++) {
    val += amp * noise3D(x * freq, y * freq, z * freq, seed + i * 17);
    freq *= 2.05;
    amp *= 0.5;
  }
  return val;
}

function ridged3D(x: number, y: number, z: number, octaves: number = 2, seed: number = 42): number {
  let val = 0;
  let amp = 0.5;
  let freq = 1.0;
  for (let i = 0; i < octaves; i++) {
    const n = noise3D(x * freq, y * freq, z * freq, seed + i * 29);
    const r = 1.0 - Math.abs(n * 2.0 - 1.0);
    val += amp * r * r;
    freq *= 2.1;
    amp *= 0.5;
  }
  return val;
}

function createSeededRand(seed: number) {
  let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Spatial O(r^2) crater stamp helper on an equirectangular brightness buffer (avoids O(W*H*C))
 */
function stampCraterGrid(
  buf: Float32Array,
  width: number,
  height: number,
  u0: number,
  v0: number,
  rNorm: number,
  depth: number,
  rimBoost: number
) {
  const rx = Math.ceil(rNorm * 1.38 * width);
  const ry = Math.ceil((rNorm * 1.38 / 0.65) * height);
  const cx = Math.round(u0 * width);
  const cy = Math.round(v0 * height);
  const minY = Math.max(0, cy - ry);
  const maxY = Math.min(height - 1, cy + ry);

  for (let y = minY; y <= maxY; y++) {
    const dv = (y / height - v0) * 0.65;
    for (let dx = -rx; dx <= rx; dx++) {
      const x = ((cx + dx) % width + width) % width;
      let du = Math.abs(x / width - u0);
      if (du > 0.5) du = 1.0 - du;
      const dist = Math.sqrt(du * du + dv * dv) / rNorm;
      const p = y * width + x;
      if (dist < 1.0) {
        buf[p] -= (1.0 - dist * dist) * depth;
      } else if (dist < 1.35) {
        buf[p] += Math.sin(((dist - 1.0) / 0.35) * Math.PI) * rimBoost;
      }
    }
  }
}

// ----------------------------------------------------
// 4. HIGH-DETAIL ASTEROID TEXTURE, BUMP & ROUGHNESS MAPS
// ----------------------------------------------------
export function getAsteroidTexture(
  type: AsteroidSurfaceType = 'stony',
  seed: number = 42
): THREE.CanvasTexture {
  const key = `asteroid_hq_${type}_${seed % 2}`;
  if (textureCache.has(key)) return textureCache.get(key)!;

  const width = 256;
  const height = 128;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const imgData = ctx.createImageData(width, height);
  const data = imgData.data;

  let baseR = 145, baseG = 138, baseB = 128;
  if (type === 'bennu') { baseR = 54; baseG = 52; baseB = 50; }
  else if (type === 'ryugu') { baseR = 60; baseG = 57; baseB = 54; }
  else if (type === 'apophis') { baseR = 148; baseG = 136; baseB = 122; }
  else if (type === 'eros' || type === 'gaspra') { baseR = 166; baseG = 149; baseB = 130; }
  else if (type === 'carbonaceous') { baseR = 66; baseG = 63; baseB = 60; }
  else if (type === 'metallic' || type === 'psyche') { baseR = 164; baseG = 166; baseB = 172; }
  else if (type === 'vesta') { baseR = 156; baseG = 152; baseB = 145; }
  else if (type === 'ceres') { baseR = 96; baseG = 94; baseB = 92; }

  const total = width * height;
  const brightnessBuf = new Float32Array(total);
  const warmBuf = new Float32Array(total);

  // Precompute longitude trig once (W ops instead of W*H ops)
  const cosTheta = new Float32Array(width);
  const sinTheta = new Float32Array(width);
  for (let x = 0; x < width; x++) {
    const theta = (x / width) * Math.PI * 2;
    cosTheta[x] = Math.cos(theta);
    sinTheta[x] = Math.sin(theta);
  }

  for (let y = 0; y < height; y++) {
    const phi = (y / height) * Math.PI;
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);

    for (let x = 0; x < width; x++) {
      const nx = sinPhi * cosTheta[x];
      const ny = cosPhi;
      const nz = sinPhi * sinTheta[x];

      const macro = fbm3D(nx * 2.8, ny * 2.8, nz * 2.8, 3, seed + 11);
      const ridge = ridged3D(nx * 5.2, ny * 5.2, nz * 5.2, 2, seed + 37);
      const grit = noise3D(nx * 26, ny * 26, nz * 26, seed + 93);

      const p = y * width + x;
      brightnessBuf[p] = 0.78 + (macro - 0.5) * 0.36 + (ridge - 0.3) * 0.22 + (grit - 0.5) * 0.16;
      warmBuf[p] = (macro - 0.5) * 14;
    }
  }

  // Stamp micro-craters & boulders only over their local bounding pixels (O(C * r^2))
  const rand = createSeededRand(seed + type.length * 19);
  for (let c = 0; c < 48; c++) {
    stampCraterGrid(brightnessBuf, width, height, rand(), 0.12 + rand() * 0.76, 0.015 + rand() * 0.034, 0.25 + rand() * 0.3, 0.18);
  }

  if (type === 'bennu' || type === 'ryugu' || type === 'rubble') {
    for (let b = 0; b < 32; b++) {
      const u0 = rand();
      const v0 = 0.15 + rand() * 0.7;
      const rNorm = 0.008 + rand() * 0.012;
      const rx = Math.ceil(rNorm * width);
      const ry = Math.ceil((rNorm / 0.65) * height);
      const cx = Math.round(u0 * width);
      const cy = Math.round(v0 * height);
      for (let y = Math.max(0, cy - ry); y <= Math.min(height - 1, cy + ry); y++) {
        const dv = (y / height - v0) * 0.65;
        for (let dx = -rx; dx <= rx; dx++) {
          const x = ((cx + dx) % width + width) % width;
          let du = Math.abs(x / width - u0);
          if (du > 0.5) du = 1.0 - du;
          const dist = Math.sqrt(du * du + dv * dv);
          if (dist < rNorm) {
            brightnessBuf[y * width + x] += 0.65 * (1.0 - dist / rNorm);
          }
        }
      }
    }
  }

  if (type === 'ceres') {
    stampCraterGrid(brightnessBuf, width, height, 0.5, 0.46, 0.03, -1.45, 0);
  }

  for (let p = 0; p < total; p++) {
    const brightness = brightnessBuf[p];
    const warmShift = warmBuf[p];
    const idx = p * 4;
    data[idx] = Math.min(255, Math.max(0, Math.round(baseR * brightness + warmShift)));
    data[idx + 1] = Math.min(255, Math.max(0, Math.round(baseG * brightness + warmShift * 0.4)));
    data[idx + 2] = Math.min(255, Math.max(0, Math.round(baseB * brightness - warmShift * 0.3)));
    data[idx + 3] = 255;
  }

  ctx.putImageData(imgData, 0, 0);
  return createTextureFromCanvas(canvas, key);
}

export function getAsteroidBumpMap(seed: number = 42): THREE.CanvasTexture {
  const key = `asteroid_bump_hq_${seed % 2}`;
  if (textureCache.has(key)) return textureCache.get(key)!;

  const width = 256;
  const height = 128;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const imgData = ctx.createImageData(width, height);
  const data = imgData.data;

  const total = width * height;
  const heightBuf = new Float32Array(total);
  const cosTheta = new Float32Array(width);
  const sinTheta = new Float32Array(width);
  for (let x = 0; x < width; x++) {
    const theta = (x / width) * Math.PI * 2;
    cosTheta[x] = Math.cos(theta);
    sinTheta[x] = Math.sin(theta);
  }

  for (let y = 0; y < height; y++) {
    const phi = (y / height) * Math.PI;
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);

    for (let x = 0; x < width; x++) {
      const nx = sinPhi * cosTheta[x];
      const ny = cosPhi;
      const nz = sinPhi * sinTheta[x];

      const coarse = fbm3D(nx * 4.5, ny * 4.5, nz * 4.5, 3, seed + 52);
      const ridge = ridged3D(nx * 9.0, ny * 9.0, nz * 9.0, 2, seed + 77);
      const grit = noise3D(nx * 32, ny * 32, nz * 32, seed + 123);

      heightBuf[y * width + x] = coarse * 0.48 + ridge * 0.36 + grit * 0.16;
    }
  }

  const rand = createSeededRand(seed + 101);
  for (let c = 0; c < 50; c++) {
    stampCraterGrid(heightBuf, width, height, rand(), 0.1 + rand() * 0.8, 0.014 + rand() * 0.032, 0.28, 0.12);
  }

  for (let p = 0; p < total; p++) {
    const val = Math.min(255, Math.max(0, Math.round(heightBuf[p] * 235 + 15)));
    const idx = p * 4;
    data[idx] = val;
    data[idx + 1] = val;
    data[idx + 2] = val;
    data[idx + 3] = 255;
  }

  ctx.putImageData(imgData, 0, 0);
  return createTextureFromCanvas(canvas, key);
}

export function getAsteroidRoughnessMap(seed: number = 42): THREE.CanvasTexture {
  const key = `asteroid_rough_hq_${seed % 2}`;
  if (textureCache.has(key)) return textureCache.get(key)!;

  const width = 128;
  const height = 64;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const imgData = ctx.createImageData(width, height);
  const data = imgData.data;

  const cosTheta = new Float32Array(width);
  const sinTheta = new Float32Array(width);
  for (let x = 0; x < width; x++) {
    const theta = (x / width) * Math.PI * 2;
    cosTheta[x] = Math.cos(theta);
    sinTheta[x] = Math.sin(theta);
  }

  for (let y = 0; y < height; y++) {
    const phi = (y / height) * Math.PI;
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);

    for (let x = 0; x < width; x++) {
      const nx = sinPhi * cosTheta[x];
      const ny = cosPhi;
      const nz = sinPhi * sinTheta[x];

      const n = fbm3D(nx * 6, ny * 6, nz * 6, 2, seed + 211);
      const val = Math.min(255, Math.max(150, Math.round(170 + n * 85)));
      const idx = (y * width + x) * 4;
      data[idx] = val;
      data[idx + 1] = val;
      data[idx + 2] = val;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return createTextureFromCanvas(canvas, key);
}

// ----------------------------------------------------
// 5. HIGH-DETAIL CRATERED 3D ASTEROID GEOMETRY GENERATOR
// ----------------------------------------------------
export function createAsteroidGeometry(
  radius: number = 0.38,
  seed: number = 42,
  morphology: AsteroidMorphology = 'oblong',
  detail: 'low' | 'high' = 'high'
): THREE.BufferGeometry {
  const segW = detail === 'high' ? 64 : 34;
  const segH = detail === 'high' ? 48 : 26;
  const cacheKey = `${morphology}_${seed % 8}_${detail}`;
  if (geoCache.has(cacheKey)) {
    const cached = geoCache.get(cacheKey)!.clone();
    cached.scale(radius, radius, radius);
    return cached;
  }

  // Indexed smooth sphere gives shared normals & seamless equirectangular UVs
  const geo = new THREE.SphereGeometry(1.0, segW, segH);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const v = new THREE.Vector3();
  const normal = new THREE.Vector3();

  // Triaxial ellipsoid ratios per morphology
  let scaleX = 1.38;
  let scaleY = 0.88;
  let scaleZ = 0.78;

  if (morphology === 'contact_binary') {
    scaleX = 1.68;
    scaleY = 0.86;
    scaleZ = 0.82;
  } else if (morphology === 'diamond_top') {
    scaleX = 1.06;
    scaleY = 0.86;
    scaleZ = 1.04;
  } else if (morphology === 'boulder') {
    scaleX = 1.12;
    scaleY = 0.96;
    scaleZ = 0.92;
  } else if (morphology === 'faceted') {
    scaleX = 1.24;
    scaleY = 0.94;
    scaleZ = 0.88;
  }

  // Generate 16 deterministic 3D impact craters on unit sphere
  const rand = createSeededRand(seed + 313);
  const craters = Array.from({ length: 16 }, (_, idx) => {
    const z = rand() * 2 - 1;
    const phi = rand() * Math.PI * 2;
    const rXY = Math.sqrt(Math.max(0, 1 - z * z));
    const isMajorBasin = idx === 0;
    return {
      cx: rXY * Math.cos(phi),
      cy: z,
      cz: rXY * Math.sin(phi),
      radius: isMajorBasin ? 0.52 + rand() * 0.14 : 0.16 + rand() * 0.22,
      depth: isMajorBasin ? 0.22 : 0.08 + rand() * 0.11
    };
  });

  // Generate subtle surface boulder lumps for rubble-pile asteroids
  const hasBoulders = morphology === 'diamond_top' || morphology === 'boulder';
  const surfaceBoulders = hasBoulders
    ? Array.from({ length: 18 }, () => {
      const z = rand() * 2 - 1;
      const phi = rand() * Math.PI * 2;
      const rXY = Math.sqrt(Math.max(0, 1 - z * z));
      return {
        cx: rXY * Math.cos(phi),
        cy: z,
        cz: rXY * Math.sin(phi),
        radius: 0.09 + rand() * 0.09,
        height: 0.035 + rand() * 0.045
      };
    })
    : [];

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    normal.copy(v).normalize();

    const nx = normal.x;
    const ny = normal.y;
    const nz = normal.z;

    // Multi-octave 3D rock undulation + sharp ridged fractures
    const baseShape = (fbm3D(nx * 1.9, ny * 1.9, nz * 1.9, 4, seed) - 0.5) * 0.42;
    const ridges = (ridged3D(nx * 3.4, ny * 3.4, nz * 3.4, 3, seed + 41) - 0.35) * 0.16;
    const micro = (noise3D(nx * 8.5, ny * 8.5, nz * 8.5, seed + 79) - 0.5) * 0.05;

    let radial = 1.0 + baseShape + ridges + micro;
    let ao = 0.88 + ridges * 0.45 + baseShape * 0.3;

    // Morphology-specific macroscopic silhouette
    if (morphology === 'diamond_top') {
      // Ryugu / Bennu spinning-top equatorial bulge
      const eqBulge = Math.exp(-(ny * ny) / 0.085) * 0.15;
      radial += eqBulge;
      ao += eqBulge * 0.5;
    } else if (morphology === 'contact_binary') {
      // Apophis / Eros bilobed peanut waist + slight bend
      const waist = Math.exp(-(nx * nx) / 0.16) * 0.32;
      const lobeAsymmetry = nx * 0.08;
      radial = radial * (1.0 - waist) + lobeAsymmetry;
      ao -= waist * 0.35;
    } else if (morphology === 'faceted') {
      // Angular cleaved facets (Psyche / Gaspra)
      const facetSnap = Math.round(ridged3D(nx * 2.2, ny * 2.2, nz * 2.2, 2, seed + 7) * 5) / 5;
      radial += (facetSnap - 0.4) * 0.14;
    }

    // Apply 3D crater bowls & raised ejecta rims
    for (let c = 0; c < craters.length; c++) {
      const cr = craters[c];
      const dx = nx - cr.cx;
      const dy = ny - cr.cy;
      const dz = nz - cr.cz;
      const chordDist = Math.sqrt(dx * dx + dy * dy + dz * dz);
      const t = chordDist / cr.radius;

      if (t < 1.0) {
        // Smooth parabolic crater bowl
        const bowl = (1.0 - t * t) * cr.depth;
        radial -= bowl;
        ao -= bowl * 1.45;
      } else if (t < 1.38) {
        // Raised crater rim
        const rimWave = Math.sin(((t - 1.0) / 0.38) * Math.PI);
        const rim = rimWave * cr.depth * 0.32;
        radial += rim;
        ao += rim * 1.2;
      }
    }

    // Apply surface boulders for rubble-pile morphologies
    for (let b = 0; b < surfaceBoulders.length; b++) {
      const bd = surfaceBoulders[b];
      const dx = nx - bd.cx;
      const dy = ny - bd.cy;
      const dz = nz - bd.cz;
      const t = Math.sqrt(dx * dx + dy * dy + dz * dz) / bd.radius;
      if (t < 1.0) {
        const bump = (1.0 - t * t) * bd.height;
        radial += bump;
        ao += bump * 1.1;
      }
    }

    v.copy(normal).multiplyScalar(Math.max(0.45, radial));
    v.x *= scaleX;
    v.y *= scaleY;
    if (morphology === 'contact_binary') {
      // Gentle natural curvature along long axis
      v.y += Math.pow(nx, 2) * 0.14;
    }
    v.z *= scaleZ;

    pos.setXYZ(i, v.x, v.y, v.z);

    // Baked Ambient Occlusion in vertex colors
    const shade = Math.min(1.12, Math.max(0.48, ao));
    colors[i * 3] = shade;
    colors[i * 3 + 1] = shade;
    colors[i * 3 + 2] = shade;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  geoCache.set(cacheKey, geo);

  const finalGeo = geo.clone();
  finalGeo.scale(radius, radius, radius);
  return finalGeo;
}
