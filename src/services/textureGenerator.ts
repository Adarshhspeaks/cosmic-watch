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

export type AsteroidSurfaceType = 'stony' | 'carbonaceous' | 'metallic' | 'rubble' | 'apophis' | 'bennu' | 'ryugu' | 'eros' | 'gaspra' | 'psyche' | 'vesta' | 'ceres';

// ----------------------------------------------------
// 4. FAST ASTEROID TEXTURES (Cached by morphology type)
// ----------------------------------------------------
export function getAsteroidTexture(
  type: AsteroidSurfaceType = 'stony',
  _seed: number = 42
): THREE.CanvasTexture {
  const key = `asteroid_fast_${type}`;
  if (textureCache.has(key)) return textureCache.get(key)!;

  const width = 256;
  const height = 128;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const imgData = ctx.createImageData(width, height);
  const data = imgData.data;

  let baseR = 142, baseG = 137, baseB = 130;
  if (type === 'bennu') { baseR = 48; baseG = 46; baseB = 44; }
  else if (type === 'ryugu') { baseR = 54; baseG = 52; baseB = 50; }
  else if (type === 'eros' || type === 'gaspra') { baseR = 158; baseG = 145; baseB = 132; }
  else if (type === 'carbonaceous') { baseR = 62; baseG = 60; baseB = 58; }
  else if (type === 'metallic' || type === 'psyche') { baseR = 168; baseG = 166; baseB = 164; }
  else if (type === 'vesta') { baseR = 152; baseG = 148; baseB = 142; }
  else if (type === 'ceres') { baseR = 92; baseG = 90; baseB = 88; }

  for (let y = 0; y < height; y++) {
    const v = y / height;
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const noise1 = fbm(u * 6, v * 6, 2, 88);
      const noise2 = smoothNoise(u * 20, v * 20, 99);
      let brightness = 0.85 + (noise1 - 0.5) * 0.35 + (noise2 - 0.5) * 0.15;

      // Ceres Occator Crater bright spot
      if (type === 'ceres' && u > 0.48 && u < 0.52 && v > 0.44 && v < 0.48) {
        brightness += 1.6;
      }

      const idx = (y * width + x) * 4;
      data[idx] = Math.min(255, Math.max(0, Math.round(baseR * brightness)));
      data[idx + 1] = Math.min(255, Math.max(0, Math.round(baseG * brightness)));
      data[idx + 2] = Math.min(255, Math.max(0, Math.round(baseB * brightness)));
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return createTextureFromCanvas(canvas, key);
}

export function getAsteroidBumpMap(_seed: number = 42): THREE.CanvasTexture {
  const key = 'asteroid_bump_master_fast';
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
    const v = y / height;
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const rockNoise = fbm(u * 8, v * 8, 3, 52);
      const val = Math.min(255, Math.max(0, Math.round(rockNoise * 200 + 40)));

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
// 5. CACHED FAST 3D ASTEROID GEOMETRY GENERATOR
// ----------------------------------------------------
export function createAsteroidGeometry(
  radius: number = 0.38,
  seed: number = 42,
  morphology: 'oblong' | 'boulder' | 'contact_binary' | 'faceted' = 'oblong'
): THREE.BufferGeometry {
  const cacheKey = `${morphology}_${seed % 5}`;
  if (geoCache.has(cacheKey)) {
    const cached = geoCache.get(cacheKey)!.clone();
    cached.scale(radius, radius, radius);
    return cached;
  }

  // Fast level of detail (detail = 2 -> 162 vertices)
  const geo = new THREE.IcosahedronGeometry(1.0, 2);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  const normal = new THREE.Vector3();

  let scaleX = 1.35;
  let scaleY = 0.90;
  let scaleZ = 0.75;

  if (morphology === 'contact_binary') {
    scaleX = 1.65;
    scaleY = 0.85;
    scaleZ = 0.85;
  } else if (morphology === 'boulder') {
    scaleX = 1.12;
    scaleY = 0.96;
    scaleZ = 0.92;
  }

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    normal.copy(v).normalize();

    const nx = normal.x * 2.0;
    const ny = normal.y * 2.0;
    const nz = normal.z * 2.0;

    const noise1 = (Math.sin(nx * 1.5 + seed) * Math.cos(ny * 1.5) * Math.sin(nz * 1.5)) * 0.20;
    const noise2 = (Math.sin(nx * 3.5) * Math.cos(ny * 3.5)) * 0.08;

    let radialDisplacement = 1.0 + (noise1 + noise2);

    if (morphology === 'contact_binary') {
      const neckFactor = 1.0 - Math.exp(-Math.pow(v.x / 0.5, 2)) * 0.35;
      radialDisplacement *= neckFactor;
    }

    v.copy(normal).multiplyScalar(radialDisplacement);
    v.x *= scaleX;
    v.y *= scaleY;
    v.z *= scaleZ;

    pos.setXYZ(i, v.x, v.y, v.z);
  }

  geo.computeVertexNormals();
  geoCache.set(cacheKey, geo);

  const finalGeo = geo.clone();
  finalGeo.scale(radius, radius, radius);
  return finalGeo;
}
