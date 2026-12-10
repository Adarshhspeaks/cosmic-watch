import * as THREE from 'three';

// Texture cache to prevent redundant Canvas allocations
const textureCache = new Map<string, THREE.CanvasTexture>();
const geoCache = new Map<string, THREE.BufferGeometry>();

/**
 * Fast 2D Perlin-like pseudo noise generator for procedural texturing
 */
function pseudoNoise(x: number, y: number, seed: number = 42): number {
  const n = Math.sin(x * 12.9898 + y * 78.233 + seed * 37.719) * 43758.5453;
  return n - Math.floor(n);
}

function smoothNoise(x: number, y: number, seed: number = 42): number {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const fx = x - i;
  const fy = y - j;

  const s = fx * fx * (3 - 2 * fx);
  const t = fy * fy * (3 - 2 * fy);

  const n00 = pseudoNoise(i, j, seed);
  const n10 = pseudoNoise(i + 1, j, seed);
  const n01 = pseudoNoise(i, j + 1, seed);
  const n11 = pseudoNoise(i + 1, j + 1, seed);

  const nx0 = n00 * (1 - s) + n10 * s;
  const nx1 = n01 * (1 - s) + n11 * s;

  return nx0 * (1 - t) + nx1 * t;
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
// 1. JUPITER TEXTURE (With Great Red Spot & Banded Flows)
// ----------------------------------------------------
export function getJupiterTexture(): THREE.CanvasTexture {
  const key = 'jupiter_fast';
  if (textureCache.has(key)) return textureCache.get(key)!;

  const width = 512;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const imgData = ctx.createImageData(width, height);
  const data = imgData.data;

  const grsU = 0.65;
  const grsV = 0.68;
  const grsRadiusU = 0.055;
  const grsRadiusV = 0.038;

  for (let y = 0; y < height; y++) {
    const v = y / height;
    const lat = (v - 0.5) * Math.PI;
    const bandFreq = 14.0;

    for (let x = 0; x < width; x++) {
      const u = x / width;
      const turb1 = fbm(u * 10, v * 16, 3, 101);
      const bandVal = Math.sin(lat * bandFreq + turb1 * 2.0);

      let r = 210 + bandVal * 40 + turb1 * 25;
      let g = 160 + bandVal * 30 - turb1 * 30;
      let b = 120 + bandVal * 15 - turb1 * 35;

      const polarFactor = Math.cos(lat);
      r *= 0.65 + 0.35 * polarFactor;
      g *= 0.65 + 0.35 * polarFactor;
      b *= 0.7 + 0.3 * polarFactor;

      const du = Math.abs(u - grsU);
      const dv = Math.abs(v - grsV);
      const grsDist = Math.sqrt((du / grsRadiusU) ** 2 + (dv / grsRadiusV) ** 2);

      if (grsDist < 1.0) {
        const spotCore = 1.0 - grsDist;
        r = 220 + spotCore * 35;
        g = 75 + (1.0 - spotCore) * 45;
        b = 45 + (1.0 - spotCore) * 30;
      }

      const idx = (y * width + x) * 4;
      data[idx] = Math.min(255, Math.max(0, r));
      data[idx + 1] = Math.min(255, Math.max(0, g));
      data[idx + 2] = Math.min(255, Math.max(0, b));
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return createTextureFromCanvas(canvas, key);
}

// ----------------------------------------------------
// 2. SATURN TEXTURE & RINGS
// ----------------------------------------------------
export function getSaturnTexture(): THREE.CanvasTexture {
  const key = 'saturn_fast';
  if (textureCache.has(key)) return textureCache.get(key)!;

  const width = 512;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const imgData = ctx.createImageData(width, height);
  const data = imgData.data;

  for (let y = 0; y < height; y++) {
    const v = y / height;
    const lat = (v - 0.5) * Math.PI;

    for (let x = 0; x < width; x++) {
      const u = x / width;
      const turb = fbm(u * 8, v * 12, 2, 55);
      const band = Math.sin(lat * 12.0 + turb * 0.8);

      const r = Math.min(255, Math.max(0, 225 + band * 22 + turb * 15));
      const g = Math.min(255, Math.max(0, 195 + band * 20));
      const b = Math.min(255, Math.max(0, 140 + band * 15 - turb * 20));

      const idx = (y * width + x) * 4;
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return createTextureFromCanvas(canvas, key);
}

export function getSaturnRingTexture(): THREE.CanvasTexture {
  const key = 'saturn_ring_fast';
  if (textureCache.has(key)) return textureCache.get(key)!;

  const width = 256;
  const height = 16;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const imgData = ctx.createImageData(width, height);
  const data = imgData.data;

  for (let x = 0; x < width; x++) {
    const rNorm = x / width;
    let alpha = 0.85;
    let r = 215, g = 190, b = 150;

    // Cassini Division
    if (rNorm > 0.58 && rNorm < 0.65) {
      alpha = 0.05;
    } else if (rNorm < 0.15 || rNorm > 0.95) {
      alpha = 0.0;
    }

    for (let y = 0; y < height; y++) {
      const idx = (y * width + x) * 4;
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = Math.round(alpha * 255);
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return createTextureFromCanvas(canvas, key);
}

export function getUranusRingTexture(): THREE.CanvasTexture {
  const key = 'uranus_ring_fast';
  if (textureCache.has(key)) return textureCache.get(key)!;

  const width = 256;
  const height = 16;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const imgData = ctx.createImageData(width, height);
  const data = imgData.data;

  for (let x = 0; x < width; x++) {
    const rNorm = x / width;
    const alpha = (rNorm > 0.4 && rNorm < 0.85) ? 0.6 : 0.0;

    for (let y = 0; y < height; y++) {
      const idx = (y * width + x) * 4;
      data[idx] = 160;
      data[idx + 1] = 220;
      data[idx + 2] = 240;
      data[idx + 3] = Math.round(alpha * 255);
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return createTextureFromCanvas(canvas, key);
}

// ----------------------------------------------------
// 3. MOON TEXTURES (Fast procedural surfaces)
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
function hash3(ix: number, iy: number, iz: number, seed: number): number {
  const n = Math.sin(ix * 127.1 + iy * 311.7 + iz * 74.7 + seed * 19.19) * 43758.5453123;
  return n - Math.floor(n);
}

function noise3D(x: number, y: number, z: number, seed: number = 42): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;

  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const w = fz * fz * (3 - 2 * fz);

  const n000 = hash3(ix, iy, iz, seed);
  const n100 = hash3(ix + 1, iy, iz, seed);
  const n010 = hash3(ix, iy + 1, iz, seed);
  const n110 = hash3(ix + 1, iy + 1, iz, seed);
  const n001 = hash3(ix, iy, iz + 1, seed);
  const n101 = hash3(ix + 1, iy, iz + 1, seed);
  const n011 = hash3(ix, iy + 1, iz + 1, seed);
  const n111 = hash3(ix + 1, iy + 1, iz + 1, seed);

  const nx00 = n000 * (1 - u) + n100 * u;
  const nx10 = n010 * (1 - u) + n110 * u;
  const nx01 = n001 * (1 - u) + n101 * u;
  const nx11 = n011 * (1 - u) + n111 * u;

  const nxy0 = nx00 * (1 - v) + nx10 * v;
  const nxy1 = nx01 * (1 - v) + nx11 * v;

  return nxy0 * (1 - w) + nxy1 * w;
}

function fbm3D(x: number, y: number, z: number, octaves: number = 4, seed: number = 42): number {
  let val = 0;
  let amp = 0.5;
  let freq = 1.0;
  for (let i = 0; i < octaves; i++) {
    val += amp * noise3D(x * freq, y * freq, z * freq, seed + i * 17.3);
    freq *= 2.05;
    amp *= 0.5;
  }
  return val;
}

function ridged3D(x: number, y: number, z: number, octaves: number = 3, seed: number = 42): number {
  let val = 0;
  let amp = 0.5;
  let freq = 1.0;
  for (let i = 0; i < octaves; i++) {
    const n = noise3D(x * freq, y * freq, z * freq, seed + i * 29.7);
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

// ----------------------------------------------------
// 4. HIGH-DETAIL ASTEROID TEXTURE, BUMP & ROUGHNESS MAPS
// ----------------------------------------------------
export function getAsteroidTexture(
  type: AsteroidSurfaceType = 'stony',
  seed: number = 42
): THREE.CanvasTexture {
  const key = `asteroid_hq_${type}_${seed % 4}`;
  if (textureCache.has(key)) return textureCache.get(key)!;

  const width = 512;
  const height = 256;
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

  const rand = createSeededRand(seed + type.length * 19);
  const microCraters = Array.from({ length: 55 }, () => ({
    u: rand(),
    v: 0.12 + rand() * 0.76,
    r: 0.014 + rand() * 0.036,
    depth: 0.25 + rand() * 0.3
  }));

  const hasBrightBoulders = type === 'bennu' || type === 'ryugu' || type === 'rubble';
  const boulders = hasBrightBoulders
    ? Array.from({ length: 40 }, () => ({
      u: rand(),
      v: 0.15 + rand() * 0.7,
      r: 0.006 + rand() * 0.012
    }))
    : [];

  for (let y = 0; y < height; y++) {
    const v = y / height;
    const phi = v * Math.PI;
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);

    for (let x = 0; x < width; x++) {
      const u = x / width;
      const theta = u * Math.PI * 2;
      const nx = sinPhi * Math.cos(theta);
      const ny = cosPhi;
      const nz = sinPhi * Math.sin(theta);

      // Seamless 3D regolith mottling + fine mineral grit
      const macro = fbm3D(nx * 2.8, ny * 2.8, nz * 2.8, 4, seed + 11);
      const ridge = ridged3D(nx * 5.2, ny * 5.2, nz * 5.2, 3, seed + 37);
      const grit = noise3D(nx * 26, ny * 26, nz * 26, seed + 93);

      let brightness = 0.78 + (macro - 0.5) * 0.36 + (ridge - 0.3) * 0.22 + (grit - 0.5) * 0.16;
      let warmShift = (macro - 0.5) * 14;

      // Micro-crater albedo bowls & bright ejecta rims
      for (let c = 0; c < microCraters.length; c++) {
        const cr = microCraters[c];
        let du = Math.abs(u - cr.u);
        if (du > 0.5) du = 1.0 - du;
        const dv = (v - cr.v) * 0.65;
        const dist = Math.sqrt(du * du + dv * dv) / cr.r;
        if (dist < 1.0) {
          brightness -= (1.0 - dist * dist) * cr.depth;
        } else if (dist < 1.35) {
          const rim = Math.sin(((dist - 1.0) / 0.35) * Math.PI);
          brightness += rim * 0.18;
        }
      }

      // Bright carbonate/breccia boulders (OSIRIS-REx / Hayabusa2 look)
      for (let b = 0; b < boulders.length; b++) {
        const bd = boulders[b];
        let du = Math.abs(u - bd.u);
        if (du > 0.5) du = 1.0 - du;
        const dv = (v - bd.v) * 0.65;
        const dist = Math.sqrt(du * du + dv * dv);
        if (dist < bd.r) {
          brightness += 0.65 * (1.0 - dist / bd.r);
        }
      }

      // Ceres Occator Crater bright sodium carbonate faculae
      if (type === 'ceres' && u > 0.47 && u < 0.53 && v > 0.43 && v < 0.49) {
        const d = Math.hypot(u - 0.5, v - 0.46) / 0.03;
        if (d < 1.0) brightness += 1.45 * (1.0 - d);
      }

      const idx = (y * width + x) * 4;
      data[idx] = Math.min(255, Math.max(0, Math.round(baseR * brightness + warmShift)));
      data[idx + 1] = Math.min(255, Math.max(0, Math.round(baseG * brightness + warmShift * 0.4)));
      data[idx + 2] = Math.min(255, Math.max(0, Math.round(baseB * brightness - warmShift * 0.3)));
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return createTextureFromCanvas(canvas, key);
}

export function getAsteroidBumpMap(seed: number = 42): THREE.CanvasTexture {
  const key = `asteroid_bump_hq_${seed % 4}`;
  if (textureCache.has(key)) return textureCache.get(key)!;

  const width = 512;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const imgData = ctx.createImageData(width, height);
  const data = imgData.data;

  const rand = createSeededRand(seed + 101);
  const microCraters = Array.from({ length: 65 }, () => ({
    u: rand(),
    v: 0.1 + rand() * 0.8,
    r: 0.012 + rand() * 0.032
  }));

  for (let y = 0; y < height; y++) {
    const v = y / height;
    const phi = v * Math.PI;
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);

    for (let x = 0; x < width; x++) {
      const u = x / width;
      const theta = u * Math.PI * 2;
      const nx = sinPhi * Math.cos(theta);
      const ny = cosPhi;
      const nz = sinPhi * Math.sin(theta);

      const coarse = fbm3D(nx * 4.5, ny * 4.5, nz * 4.5, 4, seed + 52);
      const ridge = ridged3D(nx * 9.0, ny * 9.0, nz * 9.0, 3, seed + 77);
      const grit = noise3D(nx * 32, ny * 32, nz * 32, seed + 123);

      let h = coarse * 0.48 + ridge * 0.36 + grit * 0.16;

      for (let c = 0; c < microCraters.length; c++) {
        const cr = microCraters[c];
        let du = Math.abs(u - cr.u);
        if (du > 0.5) du = 1.0 - du;
        const dv = (v - cr.v) * 0.65;
        const dist = Math.sqrt(du * du + dv * dv) / cr.r;
        if (dist < 1.0) {
          h -= (1.0 - dist * dist) * 0.28;
        } else if (dist < 1.3) {
          h += Math.sin(((dist - 1.0) / 0.3) * Math.PI) * 0.12;
        }
      }

      const val = Math.min(255, Math.max(0, Math.round(h * 235 + 15)));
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

export function getAsteroidRoughnessMap(seed: number = 42): THREE.CanvasTexture {
  const key = `asteroid_rough_hq_${seed % 4}`;
  if (textureCache.has(key)) return textureCache.get(key)!;

  const width = 256;
  const height = 128;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const imgData = ctx.createImageData(width, height);
  const data = imgData.data;

  for (let y = 0; y < height; y++) {
    const phi = (y / height) * Math.PI;
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);

    for (let x = 0; x < width; x++) {
      const theta = (x / width) * Math.PI * 2;
      const nx = sinPhi * Math.cos(theta);
      const ny = cosPhi;
      const nz = sinPhi * Math.sin(theta);

      const n = fbm3D(nx * 6, ny * 6, nz * 6, 3, seed + 211);
      // Mostly matte regolith (200-248), slightly smoother exposed rock (165-200)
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
