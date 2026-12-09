import React, { useMemo } from 'react';
import * as THREE from 'three';

function createMilkyWayTexture(): THREE.CanvasTexture {
  const width = 1024;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#02050d';
    ctx.fillRect(0, 0, width, height);

    // Soft galactic plane band across the equator of the sky sphere
    const bandGrad = ctx.createLinearGradient(0, height * 0.15, 0, height * 0.85);
    bandGrad.addColorStop(0, 'rgba(2, 5, 13, 0)');
    bandGrad.addColorStop(0.28, 'rgba(15, 23, 42, 0.25)');
    bandGrad.addColorStop(0.45, 'rgba(30, 58, 138, 0.22)');
    bandGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.14)');
    bandGrad.addColorStop(0.55, 'rgba(88, 28, 135, 0.18)');
    bandGrad.addColorStop(0.72, 'rgba(15, 23, 42, 0.22)');
    bandGrad.addColorStop(1, 'rgba(2, 5, 13, 0)');
    ctx.fillStyle = bandGrad;
    ctx.fillRect(0, 0, width, height);

    // Deterministic pseudo-random nebula clouds along the galactic band
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 42; i++) {
      const cx = rand() * width;
      const cy = height * (0.36 + rand() * 0.28);
      const r = 60 + rand() * 140;
      const huePick = rand();
      const color =
        huePick > 0.65
          ? 'rgba(56, 189, 248, 0.045)'
          : huePick > 0.3
          ? 'rgba(99, 102, 241, 0.05)'
          : 'rgba(168, 85, 247, 0.04)';

      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, color);
      g.addColorStop(1, 'rgba(2, 5, 13, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fine galactic core dust lane & micro-stars
    for (let i = 0; i < 600; i++) {
      const sx = rand() * width;
      const sy = height * (0.28 + rand() * 0.44);
      const alpha = 0.1 + rand() * 0.45;
      const size = rand() > 0.9 ? 1.4 : 0.75;
      ctx.fillStyle = `rgba(226, 232, 240, ${alpha})`;
      ctx.fillRect(sx, sy, size, size);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

/**
 * Procedural deep-space Milky Way galactic band rendered on a distant inverted sky sphere.
 * Adds subtle cosmic depth and atmospheric color contrast behind the starfield.
 */
export const MilkyWayBackdrop: React.FC = () => {
  const galaxyTexture = useMemo(() => createMilkyWayTexture(), []);

  return (
    <mesh rotation={[0.92, 0.35, 0.42]}>
      <sphereGeometry args={[950, 48, 32]} />
      <meshBasicMaterial
        map={galaxyTexture}
        side={THREE.BackSide}
        transparent
        opacity={0.75}
        depthWrite={false}
      />
    </mesh>
  );
};
