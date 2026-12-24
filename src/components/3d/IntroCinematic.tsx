import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { AfterimagePass } from 'three/examples/jsm/postprocessing/AfterimagePass.js';
import { FilmPass } from 'three/examples/jsm/postprocessing/FilmPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { Lensflare, LensflareElement } from 'three/examples/jsm/objects/Lensflare.js';
import { Volume2, VolumeX } from 'lucide-react';
import earthHorizonUrl from '../../assets/earth.jpg';

export interface IntroCinematicProps {
  /** Called when intro finishes or user skips */
  onComplete: () => void;
}

// Unified master timeline shot boundaries (seconds)
const TIMELINE = {
  SHOT_1_END: 3.0,  // 0-3s: Black screen + rumble -> stars fade in -> camera tilts down to Earth sunrise
  SHOT_2_END: 6.0,  // 3-6s: Huge detailed spacecraft passes just over camera with hull panels, strobes & engines
  SHOT_3_END: 9.0,  // 6-9s: Camera swings behind ship turning toward deep space; engines charge & light ripples along hull
  SHOT_4_END: 11.0, // 9-11s: Flies through tumbling asteroid field with close-call evasive maneuvers
  SHOT_5_END: 13.0, // 11-13s: Brief silence -> warp jump with stretched stars, shockwave, camera shake & white flash
  SHOT_6_END: 15.0  // 13-15s: "COSMIC WATCH" forms from particles, then glides smoothly into dashboard
} as const;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeInExpo(t: number): number {
  return t <= 0 ? 0 : Math.pow(2, 10 * (t - 1));
}

function createRng(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Procedural optical radial flare & wide anamorphic streak textures for Lensflare
 */
function createLensflareTextures(): { glowTex: THREE.CanvasTexture; streakTex: THREE.CanvasTexture } {
  const gCv = document.createElement('canvas');
  gCv.width = 256;
  gCv.height = 256;
  const gCtx = gCv.getContext('2d')!;
  const grad = gCtx.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, 'rgba(255, 252, 240, 1)');
  grad.addColorStop(0.18, 'rgba(255, 224, 165, 0.85)');
  grad.addColorStop(0.45, 'rgba(125, 211, 252, 0.28)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  gCtx.fillStyle = grad;
  gCtx.fillRect(0, 0, 256, 256);

  const sCv = document.createElement('canvas');
  sCv.width = 512;
  sCv.height = 64;
  const sCtx = sCv.getContext('2d')!;
  const hGrad = sCtx.createLinearGradient(0, 0, 512, 0);
  hGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
  hGrad.addColorStop(0.35, 'rgba(125, 211, 252, 0.35)');
  hGrad.addColorStop(0.5, 'rgba(255, 248, 225, 0.95)');
  hGrad.addColorStop(0.65, 'rgba(125, 211, 252, 0.35)');
  hGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  sCtx.fillStyle = hGrad;
  sCtx.fillRect(0, 0, 512, 64);

  const vMask = sCtx.createLinearGradient(0, 0, 0, 64);
  vMask.addColorStop(0, 'rgba(0,0,0,1)');
  vMask.addColorStop(0.5, 'rgba(0,0,0,0)');
  vMask.addColorStop(1, 'rgba(0,0,0,1)');
  sCtx.globalCompositeOperation = 'destination-out';
  sCtx.fillStyle = vMask;
  sCtx.fillRect(0, 0, 512, 64);

  const glowTex = new THREE.CanvasTexture(gCv);
  glowTex.colorSpace = THREE.SRGBColorSpace;
  const streakTex = new THREE.CanvasTexture(sCv);
  streakTex.colorSpace = THREE.SRGBColorSpace;
  return { glowTex, streakTex };
}

/**
 * Procedural metallic hull panel plating (albedo + bump) for closeup flyover detail
 */
function createHullPanelTextures(): {
  hullMap: THREE.CanvasTexture;
  hullBumpMap: THREE.CanvasTexture;
} {
  const w = 512;
  const h = 512;
  const cCv = document.createElement('canvas');
  cCv.width = w;
  cCv.height = h;
  const cCtx = cCv.getContext('2d')!;

  const bCv = document.createElement('canvas');
  bCv.width = w;
  bCv.height = h;
  const bCtx = bCv.getContext('2d')!;

  cCtx.fillStyle = '#303b4d';
  cCtx.fillRect(0, 0, w, h);

  bCtx.fillStyle = '#b0b0b0';
  bCtx.fillRect(0, 0, w, h);

  const rng = createRng(4096);
  // Layered armor plates with subtle tonal variation
  for (let row = 0; row < 12; row++) {
    const y = (row / 12) * h;
    const rh = h / 12;
    let x = 0;
    while (x < w) {
      const pw = 32 + Math.floor(rng() * 6) * 20;
      const shade = 44 + Math.floor(rng() * 34);
      const blueTint = 12 + Math.floor(rng() * 14);
      cCtx.fillStyle = `rgb(${shade}, ${shade + 7}, ${shade + blueTint})`;
      cCtx.fillRect(x + 2, y + 2, Math.min(pw - 3, w - x - 2), rh - 3);

      const bumpShade = 135 + Math.floor(rng() * 75);
      bCtx.fillStyle = `rgb(${bumpShade}, ${bumpShade}, ${bumpShade})`;
      bCtx.fillRect(x + 2, y + 2, Math.min(pw - 3, w - x - 2), rh - 3);

      // Seam recess line
      cCtx.strokeStyle = '#121824';
      cCtx.lineWidth = 2;
      cCtx.strokeRect(x + 1, y + 1, Math.min(pw - 2, w - x - 1), rh - 2);

      bCtx.strokeStyle = '#262626';
      bCtx.lineWidth = 2;
      bCtx.strokeRect(x + 1, y + 1, Math.min(pw - 2, w - x - 1), rh - 2);

      // Micro vents & fastener strips on select plates
      if (rng() > 0.65 && pw > 64) {
        cCtx.fillStyle = '#1a2333';
        cCtx.fillRect(x + 10, y + rh * 0.35, 18, 6);
        bCtx.fillStyle = '#383838';
        bCtx.fillRect(x + 10, y + rh * 0.35, 18, 6);
      }

      x += pw;
    }
  }

  const hullMap = new THREE.CanvasTexture(cCv);
  hullMap.colorSpace = THREE.SRGBColorSpace;
  hullMap.wrapS = THREE.RepeatWrapping;
  hullMap.wrapT = THREE.RepeatWrapping;
  hullMap.repeat.set(3, 4);
  hullMap.anisotropy = 4;

  const hullBumpMap = new THREE.CanvasTexture(bCv);
  hullBumpMap.wrapS = THREE.RepeatWrapping;
  hullBumpMap.wrapT = THREE.RepeatWrapping;
  hullBumpMap.repeat.set(3, 4);
  hullBumpMap.anisotropy = 4;

  return { hullMap, hullBumpMap };
}

/**
 * Generates jagged craggy 3D asteroid geometries for the Shot 4 field
 */
function createCinematicRockGeometry(seed: number): THREE.BufferGeometry {
  const rng = createRng(seed);
  const geo = new THREE.IcosahedronGeometry(1, 2);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  const n = new THREE.Vector3();

  const sx = 0.72 + rng() * 0.78;
  const sy = 0.65 + rng() * 0.65;
  const sz = 0.75 + rng() * 0.8;
  const p1 = rng() * 6.28;
  const p2 = rng() * 6.28;

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    n.copy(v).normalize();
    const ridges =
      1 +
      Math.sin(n.x * 2.9 + p1) * Math.cos(n.y * 3.3 + p2) * 0.24 +
      Math.sin(n.z * 5.7 + p1) * 0.11;
    v.multiplyScalar(Math.max(0.45, ridges));
    v.set(v.x * sx, v.y * sy, v.z * sz);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Fast 128x128 procedural rocky regolith texture for Shot 4 tumbling asteroids
 */
function createCinematicRockTexture(): THREE.CanvasTexture {
  const s = 128;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d')!;
  const rng = createRng(7741);

  ctx.fillStyle = '#5a5f68';
  ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 65; i++) {
    const cx = rng() * s;
    const cy = rng() * s;
    const r = 3 + rng() * 14;
    const shade = 55 + Math.floor(rng() * 65);
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, `rgba(${shade}, ${shade + 2}, ${shade + 6}, 0.65)`);
    g.addColorStop(1, 'rgba(90, 95, 104, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Samples crisp 3D point cloud target coordinates for "COSMIC WATCH" (Shot 6)
 */
function createTitleParticleBuffers(isCompact: boolean): {
  initialPositions: Float32Array;
  scatteredOffsets: Float32Array;
  targetPositions: Float32Array;
  count: number;
} {
  const w = 860;
  const h = 160;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d')!;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 84px "Space Grotesk", system-ui, sans-serif';
  ctx.fillText('COSMIC WATCH', w / 2, h / 2);

  const img = ctx.getImageData(0, 0, w, h).data;
  const step = isCompact ? 5 : 3;
  const targets: number[] = [];

  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const alpha = img[(y * w + x) * 4 + 3];
      if (alpha > 135) {
        const wx = ((x / w) - 0.5) * 14.5;
        const wy = (0.5 - (y / h)) * 2.75 + 0.45;
        targets.push(wx, wy, -25.0);
      }
    }
  }

  const count = targets.length / 3;
  const targetPositions = new Float32Array(targets);
  const scatteredOffsets = new Float32Array(count * 3);
  const initialPositions = new Float32Array(count * 3);

  const rng = createRng(202612);
  for (let i = 0; i < count; i++) {
    const angle = rng() * Math.PI * 2;
    const rad = 2.5 + rng() * 14.0;
    const sx = Math.cos(angle) * rad;
    const sy = 0.45 + Math.sin(angle) * rad * 0.65;
    const sz = -25.0 + (rng() - 0.5) * 26.0;

    scatteredOffsets[i * 3] = sx;
    scatteredOffsets[i * 3 + 1] = sy;
    scatteredOffsets[i * 3 + 2] = sz;

    initialPositions[i * 3] = sx;
    initialPositions[i * 3 + 1] = sy;
    initialPositions[i * 3 + 2] = sz;
  }

  return { initialPositions, scatteredOffsets, targetPositions, count };
}

/**
 * Original Web Audio synthesizer for deep space sub-rumble, overhead pass Doppler & future cues.
 * Starts muted by default; toggled safely via user gesture.
 */
class IntroSynthAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscLow: OscillatorNode | null = null;
  private oscSub: OscillatorNode | null = null;
  private chargeOsc: OscillatorNode | null = null;
  private chargeFilter: BiquadFilterNode | null = null;
  private chargeGain: GainNode | null = null;
  private whooshFilter: BiquadFilterNode | null = null;
  private whooshGain: GainNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private rumbleFilter: BiquadFilterNode | null = null;
  private dopplerGain: GainNode | null = null;
  private rumbleBedGain: GainNode | null = null;
  private hasTriggeredJumpImpact = false;
  private isRunning = false;

  start(muted: boolean) {
    if (this.isRunning) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.78;
      master.connect(ctx.destination);
      this.masterGain = master;

      const oscLow = ctx.createOscillator();
      oscLow.type = 'sine';
      oscLow.frequency.value = 34;

      const oscSub = ctx.createOscillator();
      oscSub.type = 'triangle';
      oscSub.frequency.value = 51;

      const subGain = ctx.createGain();
      subGain.gain.value = 0.24;

      const rumbleFilter = ctx.createBiquadFilter();
      rumbleFilter.type = 'lowpass';
      rumbleFilter.frequency.value = 85;
      rumbleFilter.Q.value = 1.6;
      this.rumbleFilter = rumbleFilter;

      // Overhead massive hull turbine whoosh layer
      const dopplerGain = ctx.createGain();
      dopplerGain.gain.value = 0.25;
      this.dopplerGain = dopplerGain;

      const bufSize = ctx.sampleRate * 2;
      const noiseBuf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const out = noiseBuf.getChannelData(0);
      let lastOut = 0;
      let seed = 8821;
      for (let i = 0; i < bufSize; i++) {
        seed = (seed * 16807) % 2147483647;
        const white = ((seed - 1) / 2147483646) * 2 - 1;
        lastOut = (lastOut + 0.03 * white) / 1.03;
        out[i] = lastOut * 2.5;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      noise.loop = true;

      // Engine charge-up harmonic turbine sweep (active during Shot 3+)
      const chargeOsc = ctx.createOscillator();
      chargeOsc.type = 'sawtooth';
      chargeOsc.frequency.value = 64;

      const chargeFilter = ctx.createBiquadFilter();
      chargeFilter.type = 'lowpass';
      chargeFilter.frequency.value = 180;
      chargeFilter.Q.value = 3.2;

      const chargeGain = ctx.createGain();
      chargeGain.gain.value = 0;

      const rumbleBedGain = ctx.createGain();
      rumbleBedGain.gain.value = 1.0;
      this.rumbleBedGain = rumbleBedGain;

      // Near-miss asteroid flyby whoosh channel (Shot 4)
      const whooshFilter = ctx.createBiquadFilter();
      whooshFilter.type = 'bandpass';
      whooshFilter.frequency.value = 320;
      whooshFilter.Q.value = 1.2;

      const whooshGain = ctx.createGain();
      whooshGain.gain.value = 0;

      oscLow.connect(subGain);
      oscSub.connect(subGain);
      subGain.connect(rumbleFilter);
      noise.connect(dopplerGain);
      dopplerGain.connect(rumbleFilter);
      rumbleFilter.connect(rumbleBedGain);
      rumbleBedGain.connect(master);

      noise.connect(whooshFilter);
      whooshFilter.connect(whooshGain);
      whooshGain.connect(master);

      chargeOsc.connect(chargeFilter);
      chargeFilter.connect(chargeGain);
      chargeGain.connect(master);

      oscLow.start();
      oscSub.start();
      chargeOsc.start();
      noise.start();

      this.oscLow = oscLow;
      this.oscSub = oscSub;
      this.chargeOsc = chargeOsc;
      this.chargeFilter = chargeFilter;
      this.chargeGain = chargeGain;
      this.whooshFilter = whooshFilter;
      this.whooshGain = whooshGain;
      this.noiseSource = noise;
      this.isRunning = true;
    } catch {
      // Audio unavailable
    }
  }

  setMuted(muted: boolean) {
    if (!muted && !this.isRunning) {
      this.start(false);
    }
    if (!this.ctx || !this.masterGain) return;
    if (!muted && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.78, now, 0.08);
  }

  private triggerJumpImpact() {
    if (!this.ctx || !this.masterGain || this.hasTriggeredJumpImpact) return;
    this.hasTriggeredJumpImpact = true;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // 1. Deep sub-bass pitch-drop boom (160 Hz -> 26 Hz)
    const boomOsc = ctx.createOscillator();
    boomOsc.type = 'sine';
    boomOsc.frequency.setValueAtTime(160, now);
    boomOsc.frequency.exponentialRampToValueAtTime(26, now + 0.75);

    const boomGain = ctx.createGain();
    boomGain.gain.setValueAtTime(0.001, now);
    boomGain.gain.linearRampToValueAtTime(0.95, now + 0.025);
    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 1.15);

    boomOsc.connect(boomGain);
    boomGain.connect(this.masterGain);
    boomOsc.start(now);
    boomOsc.stop(now + 1.2);

    // 2. Crisp shockwave transient crack
    const crackSize = Math.floor(ctx.sampleRate * 0.75);
    const crackBuf = ctx.createBuffer(1, crackSize, ctx.sampleRate);
    const ch = crackBuf.getChannelData(0);
    let s = 31337;
    for (let i = 0; i < crackSize; i++) {
      s = (s * 16807) % 2147483647;
      ch[i] = (((s - 1) / 2147483646) * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.14));
    }
    const crackSrc = ctx.createBufferSource();
    crackSrc.buffer = crackBuf;

    const crackFilter = ctx.createBiquadFilter();
    crackFilter.type = 'lowpass';
    crackFilter.frequency.setValueAtTime(2400, now);
    crackFilter.frequency.exponentialRampToValueAtTime(160, now + 0.65);

    const crackGain = ctx.createGain();
    crackGain.gain.setValueAtTime(0.7, now);
    crackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);

    crackSrc.connect(crackFilter);
    crackFilter.connect(crackGain);
    crackGain.connect(this.masterGain);
    crackSrc.start(now);
  }

  updateTimeline(t: number) {
    if (!this.ctx || !this.rumbleFilter || !this.dopplerGain || !this.oscLow) return;
    const now = this.ctx.currentTime;
    // Shot 1 sunrise swell + Shot 2 overhead Doppler + Shot 3 engine charge-up
    const swell = smoothstep(0.0, 2.2, t);
    const overhead = smoothstep(3.0, 4.35, t) * (1 - smoothstep(4.65, 6.0, t));
    const charge = smoothstep(6.1, 8.95, t);
    // Shot 5 brief vacuum silence (11.05s -> 11.65s) then warp ignition & post-flash settle
    const silenceDip =
      1 - smoothstep(11.0, 11.2, t) * (1 - smoothstep(11.62, 11.78, t)) * 0.94;
    const warpIgnite = smoothstep(11.64, 12.02, t) * (1 - smoothstep(12.2, 13.0, t));

    if (this.rumbleBedGain) {
      const shot6FadeOut = 1 - smoothstep(14.1, 15.0, t);
      this.rumbleBedGain.gain.setTargetAtTime(
        silenceDip * (t > 12.15 ? 1 - smoothstep(12.15, 13.0, t) * 0.72 : 1) * shot6FadeOut,
        now,
        0.04
      );
    }

    this.rumbleFilter.frequency.setTargetAtTime(
      70 + swell * 65 + overhead * 140 + charge * 90 + warpIgnite * 320,
      now,
      0.08
    );
    this.dopplerGain.gain.setTargetAtTime(0.28 + overhead * 0.65 + charge * 0.25 + warpIgnite * 0.6, now, 0.08);
    this.oscLow.frequency.setTargetAtTime(34 + overhead * 14 + charge * 18 + warpIgnite * 26, now, 0.1);

    if (this.chargeOsc && this.chargeFilter && this.chargeGain) {
      const freq = 64 + charge * 124 + warpIgnite * 340;
      const gain = (charge * 0.16 + warpIgnite * 0.26) * silenceDip * (1 - smoothstep(12.08, 12.6, t));
      this.chargeOsc.frequency.setTargetAtTime(freq, now, 0.06);
      this.chargeFilter.frequency.setTargetAtTime(160 + charge * 780 + warpIgnite * 1400, now, 0.06);
      this.chargeGain.gain.setTargetAtTime(gain, now, 0.05);
    }

    // Shot 4 near-miss asteroid flyby whoosh peaks around 9.5s & 10.2s
    if (this.whooshGain && this.whooshFilter) {
      const miss1 = smoothstep(9.2, 9.52, t) * (1 - smoothstep(9.55, 9.9, t));
      const miss2 = smoothstep(9.95, 10.22, t) * (1 - smoothstep(10.25, 10.65, t));
      const wAmp = Math.max(miss1, miss2);
      this.whooshFilter.frequency.setTargetAtTime(220 + wAmp * 540, now, 0.04);
      this.whooshGain.gain.setTargetAtTime(wAmp * 0.38, now, 0.04);
    }

    if (t >= 12.0 && t <= 12.4) {
      this.triggerJumpImpact();
    }
  }

  dispose() {
    try {
      this.oscLow?.stop();
      this.oscSub?.stop();
      this.chargeOsc?.stop();
      this.noiseSource?.stop();
      this.ctx?.close();
    } catch {
      // Ignore already stopped nodes
    }
    this.oscLow = null;
    this.oscSub = null;
    this.chargeOsc = null;
    this.chargeFilter = null;
    this.chargeGain = null;
    this.whooshFilter = null;
    this.whooshGain = null;
    this.rumbleBedGain = null;
    this.noiseSource = null;
    this.ctx = null;
    this.isRunning = false;
  }
}

/**
 * Film post-processing pipeline: Depth of Field, Bloom, Motion Blur, and Film Grain.
 * Lighter pass stack automatically selected on phones for smooth performance.
 */
const CinemaPostProcessing: React.FC<{ isCompact: boolean }> = ({ isCompact }) => {
  const { gl, scene, camera, size } = useThree();
  const composerRef = useRef<EffectComposer | null>(null);
  const bloomRef = useRef<UnrealBloomPass | null>(null);

  useEffect(() => {
    const composer = new EffectComposer(gl);
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    let bokehPass: BokehPass | null = null;
    let afterimagePass: AfterimagePass | null = null;
    let filmPass: FilmPass | null = null;

    if (!isCompact) {
      bokehPass = new BokehPass(scene, camera, {
        focus: 10.0,
        aperture: 0.00012,
        maxblur: 0.004
      });
      composer.addPass(bokehPass);
    }

    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(Math.max(1, size.width), Math.max(1, size.height)),
      0.78,
      0.58,
      0.66
    );
    bloomRef.current = bloomPass;
    composer.addPass(bloomPass);

    if (!isCompact) {
      afterimagePass = new AfterimagePass(0.38);
      composer.addPass(afterimagePass);

      filmPass = new FilmPass(0.24, false);
      composer.addPass(filmPass);
    }

    const outputPass = new OutputPass();
    composer.addPass(outputPass);

    composerRef.current = composer;

    return () => {
      composerRef.current = null;
      bloomRef.current = null;
      if (bokehPass) {
        bokehPass.renderTargetColor.dispose();
        bokehPass.renderTargetDepth.dispose();
        bokehPass.materialDepth.dispose();
        bokehPass.materialBokeh.dispose();
      }
      if (afterimagePass) {
        afterimagePass.compFsMaterial.dispose();
        afterimagePass.copyFsMaterial.dispose();
      }
      if (filmPass) {
        filmPass.material.dispose();
        filmPass.fsQuad.dispose();
      }
      bloomPass.dispose();
      renderPass.dispose();
      outputPass.dispose();
      composer.dispose();
    };
  }, [gl, scene, camera, size.width, size.height, isCompact]);

  useEffect(() => {
    composerRef.current?.setSize(Math.max(1, size.width), Math.max(1, size.height));
    bloomRef.current?.resolution.set(Math.max(1, size.width), Math.max(1, size.height));
  }, [size.width, size.height]);

  useFrame(() => {
    composerRef.current?.render();
  }, 1);

  return null;
};

interface StageProps {
  elapsedRef: React.MutableRefObject<number>;
  isCompact: boolean;
}

const CinematicStage: React.FC<StageProps> = ({ elapsedRef, isCompact }) => {
  const starFarMatRef = useRef<THREE.PointsMaterial>(null);
  const starNearMatRef = useRef<THREE.PointsMaterial>(null);
  const earthGroupRef = useRef<THREE.Group>(null);
  const earthAtmoMatRef = useRef<THREE.ShaderMaterial>(null);
  const sunLightRef = useRef<THREE.DirectionalLight>(null);
  const sunFlareAnchorRef = useRef<THREE.PointLight>(null);

  // Huge Hero Spacecraft refs (Shot 2+)
  const shipGroupRef = useRef<THREE.Group>(null);
  const engineLightRef = useRef<THREE.PointLight>(null);
  const hullRippleLightRef = useRef<THREE.PointLight>(null);
  const engineCoreRefs = useRef<Array<THREE.Mesh | null>>([null, null, null, null]);
  const engineCoreMatRefs = useRef<Array<THREE.MeshBasicMaterial | null>>([null, null, null, null]);
  const enginePlumeRefs = useRef<Array<THREE.Mesh | null>>([null, null, null, null]);
  const engineRingRefs = useRef<Array<THREE.Mesh | null>>([null, null, null, null]);
  const conduitMatRefs = useRef<Array<THREE.MeshBasicMaterial | null>>([]);
  const strobeRedMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const strobeCyanMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const strobeAmberMatRef = useRef<THREE.MeshBasicMaterial>(null);

  // Shot 4 Asteroid Field refs
  const asteroidGroupRef = useRef<THREE.Group>(null);
  const asteroidMeshRefs = useRef<Array<THREE.Mesh | null>>([]);

  // Shot 5 Warp Jump, Shockwave & Flash refs
  const streaksGeomRef = useRef<THREE.BufferGeometry>(null);
  const streakMatRef = useRef<THREE.LineBasicMaterial>(null);
  const jumpBeamRef = useRef<THREE.Mesh>(null);
  const flashSphereRef = useRef<THREE.Mesh>(null);
  const shockRingOuterRef = useRef<THREE.Mesh>(null);
  const shockRingInnerRef = useRef<THREE.Mesh>(null);

  // Shot 6 Particle Title refs
  const titleGeomRef = useRef<THREE.BufferGeometry>(null);
  const titleMatRef = useRef<THREE.PointsMaterial>(null);

  // Textures with explicit disposal
  const earthTexture = useMemo(() => {
    const tex = new THREE.TextureLoader().load(earthHorizonUrl);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);

  const { glowTex, streakTex } = useMemo(() => createLensflareTextures(), []);
  const { hullMap, hullBumpMap } = useMemo(() => createHullPanelTextures(), []);
  const rockMap = useMemo(() => createCinematicRockTexture(), []);

  useEffect(() => {
    return () => {
      earthTexture.dispose();
      glowTex.dispose();
      streakTex.dispose();
      hullMap.dispose();
      hullBumpMap.dispose();
      rockMap.dispose();
    };
  }, [earthTexture, glowTex, streakTex, hullMap, hullBumpMap, rockMap]);

  // Attach Three.js optical Lensflare directly to solar pointLight anchor
  useEffect(() => {
    const anchor = sunFlareAnchorRef.current;
    if (!anchor) return;
    const flare = new Lensflare();
    flare.addElement(new LensflareElement(glowTex, isCompact ? 220 : 340, 0, new THREE.Color(0xfff1d6)));
    flare.addElement(new LensflareElement(streakTex, isCompact ? 340 : 540, 0, new THREE.Color(0x7dd3fc)));
    flare.addElement(new LensflareElement(glowTex, 64, 0.28, new THREE.Color(0x38bdf8)));
    flare.addElement(new LensflareElement(glowTex, 96, 0.55, new THREE.Color(0x818cf8)));
    anchor.add(flare);

    return () => {
      anchor.remove(flare);
      flare.dispose();
    };
  }, [glowTex, streakTex, isCompact]);

  // Custom sculpted raptor-silhouette wing, beak prow, split lower-foil, feather vane & Shot 4 rock geometries
  const { mainWingGeo, blueWingInlayGeo, goldCheekGeo, lowerFoilGeo, wingletGeo, featherVaneGeo, prowGeo, keelFinGeo, rockGeos } = useMemo(() => {
    // Sweeping raptor upper gull-wing (sleek wide falcon profile from photo)
    const wShape = new THREE.Shape();
    wShape.moveTo(0, -3.4);
    wShape.lineTo(3.2, -1.35);
    wShape.lineTo(6.9, 0.35);
    wShape.lineTo(7.35, 1.55);
    wShape.lineTo(4.6, 2.15);
    wShape.lineTo(1.2, 2.65);
    wShape.lineTo(0, 2.8);
    wShape.closePath();

    const wing = new THREE.ExtrudeGeometry(wShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.055,
      bevelSize: 0.055,
      bevelSegments: 2
    });
    wing.rotateX(Math.PI / 2);

    // Cobalt-blue sculpted upper/leading wing armor plate
    const bShape = new THREE.Shape();
    bShape.moveTo(0.15, -2.55);
    bShape.lineTo(3.0, -0.95);
    bShape.lineTo(5.6, 0.45);
    bShape.lineTo(4.2, 1.45);
    bShape.lineTo(0.25, 1.65);
    bShape.closePath();
    const blueInlay = new THREE.ExtrudeGeometry(bShape, {
      depth: 0.09,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 1
    });
    blueInlay.rotateX(Math.PI / 2);

    // Burnished gold leading cheek / shoulder trim fairing
    const gShape = new THREE.Shape();
    gShape.moveTo(0.0, -4.6);
    gShape.lineTo(1.05, -2.45);
    gShape.lineTo(3.1, -0.85);
    gShape.lineTo(2.45, -0.35);
    gShape.lineTo(0.45, -1.7);
    gShape.lineTo(0.0, -3.55);
    gShape.closePath();
    const goldCheek = new THREE.ExtrudeGeometry(gShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.035,
      bevelSegments: 1
    });
    goldCheek.rotateX(Math.PI / 2);

    // Parallel dark gunmetal split lower-wing blade
    const lfShape = new THREE.Shape();
    lfShape.moveTo(1.8, -0.2);
    lfShape.lineTo(6.3, 0.65);
    lfShape.lineTo(6.55, 1.45);
    lfShape.lineTo(2.1, 1.2);
    lfShape.closePath();
    const lowerFoil = new THREE.ExtrudeGeometry(lfShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.035,
      bevelSegments: 1
    });
    lowerFoil.rotateX(Math.PI / 2);

    // Upturned outer wingtip stabilizer blade
    const wlShape = new THREE.Shape();
    wlShape.moveTo(0, 0);
    wlShape.lineTo(1.35, 1.75);
    wlShape.lineTo(1.95, 1.82);
    wlShape.lineTo(1.05, 0);
    wlShape.closePath();
    const winglet = new THREE.ExtrudeGeometry(wlShape, {
      depth: 0.09,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 1
    });

    // Fanned stepped dorsal feather vane (signature layered stern blades)
    const fvShape = new THREE.Shape();
    fvShape.moveTo(0, -0.35);
    fvShape.lineTo(0.45, 2.75);
    fvShape.lineTo(0.05, 3.15);
    fvShape.lineTo(-0.34, 2.45);
    fvShape.lineTo(-0.26, -0.35);
    fvShape.closePath();
    const featherVane = new THREE.ExtrudeGeometry(fvShape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 1
    });
    featherVane.rotateX(Math.PI / 2);

    // Downward-hooked forward raptor beak prow (side-extruded silhouette rotated into XZ)
    const beakShape = new THREE.Shape();
    beakShape.moveTo(0, 0.52);
    beakShape.lineTo(-4.8, 0.18);
    beakShape.lineTo(-6.15, -0.82);
    beakShape.lineTo(-5.05, -0.25);
    beakShape.lineTo(-2.4, -0.58);
    beakShape.lineTo(0, -0.55);
    beakShape.closePath();
    const prow = new THREE.ExtrudeGeometry(beakShape, {
      depth: 1.5,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.12,
      bevelSegments: 2
    });
    prow.rotateY(-Math.PI / 2);

    // Ventral dorsal keel fin
    const kShape = new THREE.Shape();
    kShape.moveTo(0, 0);
    kShape.lineTo(4.2, 0);
    kShape.lineTo(4.9, 1.05);
    kShape.lineTo(1.2, 0.9);
    kShape.closePath();

    const keel = new THREE.ExtrudeGeometry(kShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 1
    });
    keel.rotateY(Math.PI / 2);

    const rocks = [
      createCinematicRockGeometry(111),
      createCinematicRockGeometry(222),
      createCinematicRockGeometry(333),
      createCinematicRockGeometry(444)
    ];

    return {
      mainWingGeo: wing,
      blueWingInlayGeo: blueInlay,
      goldCheekGeo: goldCheek,
      lowerFoilGeo: lowerFoil,
      wingletGeo: winglet,
      featherVaneGeo: featherVane,
      prowGeo: prow,
      keelFinGeo: keel,
      rockGeos: rocks
    };
  }, []);

  useEffect(() => {
    return () => {
      mainWingGeo.dispose();
      blueWingInlayGeo.dispose();
      goldCheekGeo.dispose();
      lowerFoilGeo.dispose();
      wingletGeo.dispose();
      featherVaneGeo.dispose();
      prowGeo.dispose();
      keelFinGeo.dispose();
      rockGeos.forEach((g) => g.dispose());
    };
  }, [
    mainWingGeo,
    blueWingInlayGeo,
    goldCheekGeo,
    lowerFoilGeo,
    wingletGeo,
    featherVaneGeo,
    prowGeo,
    keelFinGeo,
    rockGeos
  ]);

  // Shot 4 tumbling asteroid field specs (3 hero near misses + background field)
  const asteroidSpecs = useMemo(() => {
    const heroRocks = [
      // Near miss #1: grazes right past starboard wingtip at t ~ 9.5s
      {
        startX: 3.1,
        startY: 0.75,
        startZ: -44,
        endZ: 4,
        tStart: 8.85,
        tEnd: 9.85,
        scale: 2.35,
        geoIdx: 0,
        rx: 1.4,
        ry: 1.8,
        rz: 0.7,
        tint: '#64748b'
      },
      // Near miss #2: whips close past port flank & lens at t ~ 10.2s
      {
        startX: -2.4,
        startY: 0.15,
        startZ: -52,
        endZ: 6,
        tStart: 9.55,
        tEnd: 10.55,
        scale: 2.75,
        geoIdx: 1,
        rx: -1.6,
        ry: 1.2,
        rz: 1.1,
        tint: '#52525b'
      },
      // Near miss #3: massive monolith passing just beneath keel at t ~ 10.65s
      {
        startX: 0.85,
        startY: -2.15,
        startZ: -56,
        endZ: 5,
        tStart: 9.95,
        tEnd: 10.95,
        scale: 3.1,
        geoIdx: 2,
        rx: 0.9,
        ry: -1.5,
        rz: 0.8,
        tint: '#475569'
      }
    ];

    const rng = createRng(9110);
    const fieldCount = isCompact ? 7 : 14;
    const fieldRocks = Array.from({ length: fieldCount }, (_, i) => {
      const side = i % 2 === 0 ? 1 : -1;
      const spreadX = side * (6.2 + rng() * 14);
      const spreadY = (rng() - 0.5) * 11;
      const tStart = 8.4 + rng() * 1.4;
      return {
        startX: spreadX,
        startY: spreadY,
        startZ: -75 - rng() * 35,
        endZ: 4 + rng() * 6,
        tStart,
        tEnd: tStart + 1.45 + rng() * 0.65,
        scale: 0.85 + rng() * 2.1,
        geoIdx: i % 4,
        rx: (rng() - 0.5) * 3.0,
        ry: (rng() - 0.5) * 3.0,
        rz: (rng() - 0.5) * 2.2,
        tint: i % 3 === 0 ? '#64748b' : '#475569'
      };
    });

    return [...heroRocks, ...fieldRocks];
  }, [isCompact]);

  // Atmosphere limb shader combining cool Rayleigh blue + fiery sunrise gold
  const earthAtmoMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uSunDir: { value: new THREE.Vector3(-0.35, 0.12, -0.9).normalize() },
          uSunrisePower: { value: 0 }
        },
        vertexShader: `
          varying vec3 vNormalWorld;
          varying vec3 vViewNormal;
          void main() {
            vViewNormal = normalize(normalMatrix * normal);
            vNormalWorld = normalize(mat3(modelMatrix) * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 uSunDir;
          uniform float uSunrisePower;
          varying vec3 vNormalWorld;
          varying vec3 vViewNormal;
          void main() {
            float rim = pow(max(0.0, 0.76 - dot(vViewNormal, vec3(0.0, 0.0, 1.0))), 3.0);
            float sunDot = dot(normalize(vNormalWorld), normalize(uSunDir));
            float terminator = smoothstep(-0.35, 0.45, sunDot);
            float crestGlow = pow(clamp(1.0 - abs(sunDot - 0.12) * 2.4, 0.0, 1.0), 2.5);
            vec3 coolBlue = vec3(0.16, 0.55, 1.0);
            vec3 warmAmber = vec3(1.0, 0.68, 0.28);
            vec3 color = mix(coolBlue * 0.45, mix(coolBlue, warmAmber, crestGlow * 0.85), terminator);
            gl_FragColor = vec4(color, 1.0) * rim * (0.65 + uSunrisePower * 1.9);
          }
        `,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false
      }),
    []
  );

  useEffect(() => {
    return () => {
      earthAtmoMat.dispose();
    };
  }, [earthAtmoMat]);

  const farCount = isCompact ? 320 : 850;
  const nearCount = isCompact ? 160 : 420;
  const streakCount = isCompact ? 140 : 360;

  const { farPositions, nearPositions, initialStreakBuf, streakSpeeds, titleParticles } = useMemo(() => {
    const rng = createRng(1979);
    const farArr = new Float32Array(farCount * 3);
    for (let i = 0; i < farCount; i++) {
      farArr[i * 3] = (rng() - 0.5) * 210;
      farArr[i * 3 + 1] = -25 + rng() * 125;
      farArr[i * 3 + 2] = -45 - rng() * 110;
    }

    const nearArr = new Float32Array(nearCount * 3);
    for (let i = 0; i < nearCount; i++) {
      nearArr[i * 3] = (rng() - 0.5) * 130;
      nearArr[i * 3 + 1] = -16 + rng() * 85;
      nearArr[i * 3 + 2] = -22 - rng() * 75;
    }

    const sBuf = new Float32Array(streakCount * 6);
    const speeds = new Float32Array(streakCount);
    for (let i = 0; i < streakCount; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = 2.6 + Math.pow(rng(), 0.72) * 32;
      const x = Math.cos(ang) * rad;
      const y = 0.45 + Math.sin(ang) * rad;
      const z = -120 + rng() * 120;
      speeds[i] = 36 + rng() * 52;
      const o = i * 6;
      sBuf[o] = x;
      sBuf[o + 1] = y;
      sBuf[o + 2] = z;
      sBuf[o + 3] = x;
      sBuf[o + 4] = y;
      sBuf[o + 5] = z - 0.1;
    }
    return {
      farPositions: farArr,
      nearPositions: nearArr,
      initialStreakBuf: sBuf,
      streakSpeeds: speeds,
      titleParticles: createTitleParticleBuffers(isCompact)
    };
  }, [farCount, nearCount, streakCount, isCompact]);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const t = Math.min(TIMELINE.SHOT_6_END, elapsedRef.current);
    const cam = state.camera;

    // ------------------------------------------------------------------
    // SHOT 1 (0-3s) -> SHOT 2 (3-6s) -> SHOT 3 (6-9s) -> SHOT 4 (9-11s) -> SHOT 5 (11-13s)
    // ------------------------------------------------------------------
    const starsFade = smoothstep(0.28, 1.55, t);
    if (starFarMatRef.current) starFarMatRef.current.opacity = starsFade * 0.78;
    if (starNearMatRef.current) starNearMatRef.current.opacity = starsFade * 0.95;

    const tiltProgress = easeInOutCubic(smoothstep(0.75, 2.95, t));
    const shot2CamEase = easeInOutCubic(smoothstep(3.0, 6.0, t));
    const shot3CamEase = easeInOutCubic(smoothstep(6.0, 9.0, t));
    const shot4Progress = smoothstep(9.0, 11.0, t);

    // Shot 5 curves: silence stillness -> ignition stretch -> jump launch -> post-flash calm
    const silenceDip =
      1 - smoothstep(11.0, 11.2, t) * (1 - smoothstep(11.62, 11.82, t)) * 0.78;
    const warpStretchT = smoothstep(11.62, 12.15, t);
    const warpSettleT = smoothstep(12.25, 13.0, t);
    const jumpLaunchT = easeInExpo(smoothstep(11.98, 12.36, t));

    // Evasive banking trajectory through tumbling asteroids in Shot 4
    const dodgeLeft = Math.sin(smoothstep(9.0, 9.95, t) * Math.PI);
    const dodgeRight = Math.sin(smoothstep(9.75, 10.75, t) * Math.PI);
    const evasiveX = -dodgeLeft * 2.1 + dodgeRight * 1.95;
    const evasiveY = dodgeRight * 0.65 - dodgeLeft * 0.2;
    const evasiveRoll = dodgeLeft * 0.36 - dodgeRight * 0.44;

    // Base Shot 1 -> Shot 2 camera path
    const s12CamX = THREE.MathUtils.lerp(-0.4, 0.25, tiltProgress) - shot2CamEase * 0.65;
    const s12CamY = THREE.MathUtils.lerp(1.4, 0.55, tiltProgress) - shot2CamEase * 0.35;
    const s12CamZ = THREE.MathUtils.lerp(6.8, 5.9, tiltProgress) + shot2CamEase * 0.5;

    const s12LookX = shot2CamEase * -0.2;
    const s12LookY = THREE.MathUtils.lerp(4.4, -1.65, tiltProgress) + shot2CamEase * 2.15;
    const s12LookZ = -18;

    // Shot 3 (6-9s): Camera swings around starboard flank behind stern
    const swingArc = Math.sin(shot3CamEase * Math.PI) * 6.4;
    const s3CamX = THREE.MathUtils.lerp(s12CamX, 0.35, shot3CamEase) + swingArc;
    const s3CamY = THREE.MathUtils.lerp(s12CamY, 1.85, shot3CamEase);
    const s3CamZ = THREE.MathUtils.lerp(s12CamZ, -4.6, shot3CamEase);

    // Near-miss buffeting (Shot 4) + heavy warp ignition & shockwave camera shake (Shot 5)
    const missShake1 = smoothstep(9.35, 9.52, t) * (1 - smoothstep(9.55, 9.85, t));
    const missShake2 = smoothstep(10.05, 10.22, t) * (1 - smoothstep(10.25, 10.55, t));
    const warpShakeEnv = smoothstep(11.62, 12.06, t) * (1 - smoothstep(12.14, 12.75, t));
    const totalShake = Math.max(missShake1, missShake2) * 0.08 + warpShakeEnv * 0.22;
    const shakeX = (Math.sin(t * 72) + Math.cos(t * 127) * 0.5) * totalShake;
    const shakeY = (Math.cos(t * 89) + Math.sin(t * 109) * 0.5) * totalShake;
    const shakeRoll = Math.sin(t * 63) * warpShakeEnv * 0.065;

    const shot5CamPullZ = warpStretchT * 1.45 - warpSettleT * 1.1;
    const shot6GlideZ = easeInOutCubic(smoothstep(14.15, 15.0, t)) * 18.0;
    const camX =
      (t < TIMELINE.SHOT_2_END
        ? s12CamX
        : THREE.MathUtils.lerp(s3CamX + evasiveX * 0.58 * shot4Progress, 0, warpStretchT)) + shakeX;
    const camY =
      (t < TIMELINE.SHOT_2_END
        ? s12CamY
        : THREE.MathUtils.lerp(s3CamY + evasiveY * 0.5 * shot4Progress, 0.45, warpStretchT)) + shakeY;
    const camZ =
      (t < TIMELINE.SHOT_2_END ? s12CamZ : s3CamZ - shot4Progress * 4.2) + shot5CamPullZ - shot6GlideZ;
    cam.position.set(camX, camY, camZ);

    // Speed FOV push in Shot 4 -> intense wide warp FOV pull in Shot 5 -> settle
    if (cam instanceof THREE.PerspectiveCamera) {
      const targetFov = 40 + shot4Progress * 9 + warpStretchT * 24 - warpSettleT * 26;
      if (Math.abs(cam.fov - targetFov) > 0.05) {
        cam.fov = targetFov;
        cam.updateProjectionMatrix();
      }
    }

    // Earth horizon sinks downward cleanly as ship turns out toward deep space
    if (earthGroupRef.current) {
      const earthAway = smoothstep(6.0, 8.8, t);
      earthGroupRef.current.position.set(0, -23.8 - earthAway * 14, -18 - earthAway * 12);
      earthGroupRef.current.rotation.y = 0.75 + t * 0.014;
    }

    const sunriseT = easeInOutCubic(smoothstep(1.35, 2.95, t));
    const sunX = -11.5;
    const sunY = THREE.MathUtils.lerp(-16.2, -9.6, sunriseT);
    const sunZ = -34;

    if (sunFlareAnchorRef.current) {
      sunFlareAnchorRef.current.position.set(sunX, sunY, sunZ);
      const flareFadeShot3 = 1 - smoothstep(6.0, 7.6, t);
      sunFlareAnchorRef.current.intensity = sunriseT * 1.4 * flareFadeShot3;
      sunFlareAnchorRef.current.visible = sunriseT > 0.05 && flareFadeShot3 > 0.02;
    }

    if (sunLightRef.current) {
      sunLightRef.current.position.set(sunX, sunY + 12, sunZ + 8);
      sunLightRef.current.intensity = 0.25 + sunriseT * 3.1;
    }

    if (earthAtmoMatRef.current) {
      earthAtmoMatRef.current.uniforms.uSunrisePower.value = sunriseT;
      earthAtmoMatRef.current.uniforms.uSunDir.value.set(sunX, sunY + 23.8, sunZ + 18).normalize();
    }

    // ------------------------------------------------------------------
    // SHOT 2 -> SHOT 3 -> SHOT 4 Spacecraft Trajectory & Evasive Banking
    // ------------------------------------------------------------------
    let shipX = 1.6;
    let shipY = 3.1;
    let shipZ = 14.5;

    if (shipGroupRef.current) {
      const flyT = smoothstep(2.92, 6.0, t);
      const turnT = easeInOutCubic(smoothstep(6.0, 9.0, t));
      shipGroupRef.current.visible = t >= 2.85 && t < 12.38;

      const s2X = THREE.MathUtils.lerp(1.6, -0.35, flyT);
      const s2Y = THREE.MathUtils.lerp(3.1, 1.35, easeInOutCubic(flyT));
      const s2Z = THREE.MathUtils.lerp(14.5, -13.5, flyT);

      shipX = THREE.MathUtils.lerp(s2X, 0.0, turnT) + evasiveX * (1 - warpStretchT);
      shipY = THREE.MathUtils.lerp(s2Y, 0.45, turnT) + evasiveY * (1 - warpStretchT);
      shipZ = THREE.MathUtils.lerp(s2Z, -19.5, turnT) - shot4Progress * 4.5 - jumpLaunchT * 145;

      shipGroupRef.current.position.set(shipX, shipY, shipZ);

      const s2RotX = THREE.MathUtils.lerp(-0.04, 0.04, flyT);
      const s2RotY = THREE.MathUtils.lerp(0.14, 0.04, flyT);
      const s2RotZ = THREE.MathUtils.lerp(-0.18, -0.06, flyT);

      const bankPeak = Math.sin(turnT * Math.PI);
      shipGroupRef.current.rotation.set(
        THREE.MathUtils.lerp(s2RotX, -0.05, turnT) + (dodgeRight - dodgeLeft) * 0.08 * (1 - warpStretchT),
        THREE.MathUtils.lerp(s2RotY, 0.0, turnT) - bankPeak * 0.24 - evasiveX * 0.05 * (1 - warpStretchT),
        THREE.MathUtils.lerp(s2RotZ, -0.04, turnT) - bankPeak * 0.34 + evasiveRoll * (1 - warpStretchT)
      );
    }

    // Update Shot 4 Tumbling Asteroid Field & Near Misses
    if (asteroidGroupRef.current) {
      asteroidGroupRef.current.visible = t >= 8.4 && t <= 11.4;
      asteroidSpecs.forEach((spec, idx) => {
        const mesh = asteroidMeshRefs.current[idx];
        if (!mesh) return;
        const p = smoothstep(spec.tStart, spec.tEnd, t);
        const active = p > 0.005 && p < 0.995;
        mesh.visible = active;
        if (!active) return;
        const zPos = THREE.MathUtils.lerp(spec.startZ, spec.endZ, p);
        mesh.position.set(spec.startX, spec.startY, zPos);
        mesh.rotation.set(t * spec.rx, t * spec.ry, t * spec.rz);
      });
    }

    // Update Shot 5 Warp Star Streaks, Tunnel Beam, Shockwave & Flash Sphere
    if (streaksGeomRef.current && streakMatRef.current) {
      const attr = streaksGeomRef.current.attributes.position as THREE.BufferAttribute;
      const streakActive = smoothstep(11.6, 12.1, t) * (1 - smoothstep(12.35, 13.0, t));
      streakMatRef.current.opacity = streakActive * 0.88;
      const streakLen = 0.2 + streakActive * 19.0;
      const speedBoost = 0.3 + streakActive * 4.2;

      for (let i = 0; i < streakCount; i++) {
        const vHead = i * 2;
        const vTail = vHead + 1;
        const x = attr.getX(vHead);
        const y = attr.getY(vHead);
        let zHead = attr.getZ(vHead) + streakSpeeds[i] * speedBoost * dt;
        if (zHead > 8) zHead = -120;
        attr.setZ(vHead, zHead);
        attr.setXYZ(vTail, x, y, zHead - streakLen);
      }
      attr.needsUpdate = true;
    }

    const flashEnv = smoothstep(11.98, 12.12, t) * (1 - smoothstep(12.16, 12.78, t));
    if (flashSphereRef.current) {
      flashSphereRef.current.visible = flashEnv > 0.01;
      flashSphereRef.current.scale.setScalar(0.5 + flashEnv * 14.0);
      (flashSphereRef.current.material as THREE.MeshBasicMaterial).opacity = flashEnv * 0.98;
    }

    if (jumpBeamRef.current) {
      const beamEnv = smoothstep(11.88, 12.1, t) * (1 - smoothstep(12.22, 12.72, t));
      jumpBeamRef.current.visible = beamEnv > 0.01;
      jumpBeamRef.current.scale.set(0.45 + beamEnv * 1.8, 1 + beamEnv * 3.5, 0.45 + beamEnv * 1.8);
      (jumpBeamRef.current.material as THREE.MeshBasicMaterial).opacity = beamEnv * 0.72;
    }

    const shockProgress = smoothstep(12.0, 12.88, t);
    if (shockRingOuterRef.current) {
      shockRingOuterRef.current.visible = shockProgress > 0.01 && shockProgress < 0.99;
      shockRingOuterRef.current.scale.setScalar(0.8 + shockProgress * 32.0);
      (shockRingOuterRef.current.material as THREE.MeshBasicMaterial).opacity = (1 - shockProgress) * 0.85;
    }
    if (shockRingInnerRef.current) {
      const innerP = smoothstep(12.04, 12.78, t);
      shockRingInnerRef.current.visible = innerP > 0.01 && innerP < 0.99;
      shockRingInnerRef.current.scale.setScalar(0.4 + innerP * 20.0);
      (shockRingInnerRef.current.material as THREE.MeshBasicMaterial).opacity = (1 - innerP) * 0.68;
    }

    // Update Shot 6 "COSMIC WATCH" Particle Constellation Assembly & Dissolve
    if (titleGeomRef.current && titleMatRef.current) {
      const titleAppear = smoothstep(12.55, 13.05, t);
      const titleForm = easeInOutCubic(smoothstep(12.6, 13.95, t));
      const titleDissolve = smoothstep(14.3, 14.95, t);
      titleMatRef.current.opacity = titleAppear * (1 - titleDissolve) * 0.96;

      if (titleAppear > 0.01 && titleDissolve < 0.99) {
        const posAttr = titleGeomRef.current.attributes.position as THREE.BufferAttribute;
        const swirl = (1 - titleForm) * 2.1 + titleDissolve * 1.8;
        for (let i = 0; i < titleParticles.count; i++) {
          const i3 = i * 3;
          const sx = titleParticles.scatteredOffsets[i3];
          const sy = titleParticles.scatteredOffsets[i3 + 1];
          const sz = titleParticles.scatteredOffsets[i3 + 2];

          const tx = titleParticles.targetPositions[i3];
          const ty = titleParticles.targetPositions[i3 + 1];
          const tz = titleParticles.targetPositions[i3 + 2];

          const px = THREE.MathUtils.lerp(sx, tx, titleForm) + Math.sin(t * 2.2 + i) * 0.14 * swirl;
          const py = THREE.MathUtils.lerp(sy, ty, titleForm) + Math.cos(t * 2.0 + i) * 0.12 * swirl;
          const pz = THREE.MathUtils.lerp(sz, tz, titleForm) + titleDissolve * 9.0;
          posAttr.setXYZ(i, px, py, pz);
        }
        posAttr.needsUpdate = true;
      }
    }

    // Smoothly pivot lookAt onto the ship heading (lock straight ahead once ship jumps)
    const targetLookZ = t >= 11.98 ? -60 : shipZ - 6;
    const targetLookX = t >= 11.98 ? 0 : shipX * 0.65;
    const targetLookY = t >= 11.98 ? 0.5 : shipY + 0.15;
    const lookX = THREE.MathUtils.lerp(s12LookX, targetLookX, shot3CamEase);
    const lookY = THREE.MathUtils.lerp(s12LookY, targetLookY, shot3CamEase);
    const lookZ = THREE.MathUtils.lerp(s12LookZ, targetLookZ, shot3CamEase);
    cam.lookAt(lookX, lookY, lookZ);
    cam.rotation.z =
      shot2CamEase * -0.055 * (1 - shot3CamEase) +
      Math.sin(shot3CamEase * Math.PI) * -0.08 +
      evasiveRoll * 0.24 * (1 - warpStretchT) +
      shakeRoll;

    // Blinking spacecraft nav & ventral keel strobes (crisp double-pulse pattern)
    const strobePhase = (t * 1.35) % 1;
    const pulse = strobePhase < 0.08 || (strobePhase > 0.16 && strobePhase < 0.24) ? 1 : 0.14;
    if (strobeRedMatRef.current) {
      strobeRedMatRef.current.color.setRGB(0.98 * pulse, 0.18 * pulse, 0.32 * pulse);
    }
    if (strobeCyanMatRef.current) {
      const cPulse = strobePhase > 0.45 && strobePhase < 0.56 ? 1 : 0.22;
      strobeCyanMatRef.current.color.setRGB(0.22 * cPulse, 0.78 * cPulse, 1.0 * cPulse);
    }
    if (strobeAmberMatRef.current) {
      const aPulse = strobePhase > 0.7 && strobePhase < 0.8 ? 1 : 0.18;
      strobeAmberMatRef.current.color.setRGB(1.0 * aPulse, 0.72 * aPulse, 0.22 * aPulse);
    }

    // Shot 3 charge -> Shot 5 vacuum dip -> warp ignition overcharge
    const chargeT = easeInOutCubic(smoothstep(6.2, 8.95, t));
    const warpFlameBoost = warpStretchT * 2.4;
    const rippleEnv = smoothstep(6.25, 6.7, t) * (1 - smoothstep(8.7, 9.0, t));

    const engineFlicker =
      (0.88 + Math.sin(t * 28) * 0.12 + Math.cos(t * 43) * 0.07 + chargeT * 0.95 + warpFlameBoost) *
      silenceDip;

    if (engineLightRef.current) {
      engineLightRef.current.intensity = (9.5 + engineFlicker * 4.0) * (1 + chargeT * 1.65) * silenceDip;
    }
    enginePlumeRefs.current.forEach((plume, idx) => {
      if (!plume) return;
      const baseW = (idx < 2 ? 1.05 : 0.78) * (1 + chargeT * 0.22);
      plume.scale.set(baseW, engineFlicker, baseW);
    });
    engineCoreRefs.current.forEach((core, idx) => {
      if (!core) return;
      core.scale.setScalar(0.94 + engineFlicker * 0.08 + chargeT * 0.16);
      const mat = engineCoreMatRefs.current[idx];
      if (mat) {
        mat.color.setRGB(
          THREE.MathUtils.lerp(0.88, 1.0, chargeT),
          THREE.MathUtils.lerp(0.95, 1.0, chargeT),
          1.0
        );
      }
    });
    engineRingRefs.current.forEach((ring, idx) => {
      if (!ring) return;
      const pulseWave = Math.sin(t * 8 - idx * 0.6) * 0.08;
      ring.visible = chargeT > 0.05;
      ring.scale.setScalar(1 + chargeT * (0.28 + pulseWave));
    });

    // Traveling light wave rippling forward along dorsal/wing hull conduits + specular PointLight
    if (hullRippleLightRef.current) {
      const waveCycle = ((t - 6.2) * 0.85) % 1;
      const rippleZ = THREE.MathUtils.lerp(4.4, -6.4, waveCycle);
      hullRippleLightRef.current.position.set(0, 1.15, rippleZ);
      hullRippleLightRef.current.intensity = rippleEnv * 14.0;
    }

    conduitMatRefs.current.forEach((mat, i) => {
      if (!mat) return;
      const segIdx = Math.floor(i / 2);
      const wave = 0.5 + 0.5 * Math.sin(segIdx * 0.9 + (t - 6.0) * 8.5);
      const activeGlow = 0.35 + rippleEnv * wave * 1.45 + chargeT * 0.4;
      mat.color.setRGB(0.22 * activeGlow, 0.76 * activeGlow, 1.0 * activeGlow);
    });
  });

  return (
    <>
      <color attach="background" args={['#000000']} />

      {/* Cool blue space shadow fill vs warm grazing sunlight */}
      <ambientLight intensity={0.18} color="#0e2242" />
      <hemisphereLight args={['#1d4ed8', '#020617', 0.32]} />
      <directionalLight ref={sunLightRef} position={[-11.5, 2, -26]} intensity={0.25} color="#ffd9a0" />
      {/* Cool blue underbelly bounce from Earth's atmosphere illuminating Shot 2 hull panels */}
      <directionalLight position={[2, -12, -2]} intensity={0.65} color="#38bdf8" />

      {/* Optical Sunrise Flare Anchor behind Earth's upper-left curve */}
      <pointLight
        ref={sunFlareAnchorRef}
        position={[-11.5, -16.2, -34]}
        color="#ffe6bd"
        intensity={0}
        distance={90}
        decay={1.2}
      />

      {/* Parallax Starfield Layers */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[farPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial ref={starFarMatRef} color="#cbd5e1" size={0.17} transparent opacity={0} sizeAttenuation />
      </points>

      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[nearPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial ref={starNearMatRef} color="#e0f2fe" size={0.21} transparent opacity={0} sizeAttenuation />
      </points>

      {/* Stretched Warp Star Streaks (Shot 5) */}
      <lineSegments>
        <bufferGeometry ref={streaksGeomRef}>
          <bufferAttribute attach="attributes-position" args={[initialStreakBuf, 3]} />
        </bufferGeometry>
        <lineBasicMaterial
          ref={streakMatRef}
          color="#bae6fd"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>

      {/* Shot 5 Hyperjump Tunnel, Shockwave Rings & Bright White Flash */}
      <mesh ref={jumpBeamRef} position={[0, 0.45, -36]} rotation={[Math.PI / 2, 0, 0]} visible={false}>
        <cylinderGeometry args={[0.9, 0.1, 24, 20, 1, true]} />
        <meshBasicMaterial
          color="#e0f2fe"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      <mesh ref={flashSphereRef} position={[0, 0.45, -24]} visible={false}>
        <sphereGeometry args={[1, 24, 18]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      <mesh ref={shockRingOuterRef} position={[0, 0.45, -24]} visible={false}>
        <ringGeometry args={[0.82, 1.0, 56]} />
        <meshBasicMaterial
          color="#7dd3fc"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      <mesh ref={shockRingInnerRef} position={[0, 0.45, -24]} visible={false}>
        <ringGeometry args={[0.7, 0.96, 48]} />
        <meshBasicMaterial
          color="#e0f2fe"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Shot 6: "COSMIC WATCH" 3D Particle Formation */}
      <points>
        <bufferGeometry ref={titleGeomRef}>
          <bufferAttribute attach="attributes-position" args={[titleParticles.initialPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          ref={titleMatRef}
          color="#bae6fd"
          size={isCompact ? 0.14 : 0.11}
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation
        />
      </points>

      {/* Earth's Massive Curved Horizon */}
      <group ref={earthGroupRef} position={[0, -23.8, -18]} rotation={[0.14, 0.75, 0.08]}>
        <mesh>
          <sphereGeometry args={[21.5, isCompact ? 48 : 84, isCompact ? 36 : 64]} />
          <meshStandardMaterial map={earthTexture} roughness={0.62} metalness={0.05} />
        </mesh>
        <mesh>
          <sphereGeometry args={[22.45, isCompact ? 48 : 84, isCompact ? 36 : 64]} />
          <primitive ref={earthAtmoMatRef} object={earthAtmoMat} attach="material" />
        </mesh>
      </group>

      {/* ===================================================================
          SHOT 4: TUMBLING ASTEROID FIELD & CLOSE-CALL HERO ROCKS
         =================================================================== */}
      <group ref={asteroidGroupRef} visible={false}>
        {asteroidSpecs.map((spec, idx) => (
          <mesh
            key={`shot4-rock-${idx}`}
            ref={(el) => {
              asteroidMeshRefs.current[idx] = el;
            }}
            geometry={rockGeos[spec.geoIdx]}
            scale={spec.scale}
            visible={false}
          >
            <meshStandardMaterial
              map={rockMap}
              bumpMap={rockMap}
              bumpScale={0.07}
              color={spec.tint}
              roughness={0.9}
              metalness={0.06}
            />
          </mesh>
        ))}
      </group>

      {/* ===================================================================
          SLEEK BLUE-GOLD-SILVER RAPTOR SPLIT-WING SPACECRAFT
         =================================================================== */}
      <group ref={shipGroupRef} visible={false} position={[1.6, 3.1, 14.5]}>
        {/* Engine glow pointLight illuminating stern feather vanes & wings */}
        <pointLight
          ref={engineLightRef}
          position={[0, -0.1, 6.4]}
          color="#38bdf8"
          intensity={11}
          distance={26}
          decay={1.4}
        />

        {/* Traveling Hull Charge Light Rippling Along Dorsal/Wing Plates in Shot 3 */}
        <pointLight
          ref={hullRippleLightRef}
          position={[0, 1.25, 4.4]}
          color="#7dd3fc"
          intensity={0}
          distance={12}
          decay={1.5}
        />

        {/* Forward Downward-Curved Raptor Beak Prow (Metallic Silver-Gunmetal) */}
        <mesh geometry={prowGeo} position={[0.75, 0.18, -1.65]}>
          <meshStandardMaterial
            map={hullMap}
            bumpMap={hullBumpMap}
            bumpScale={0.04}
            color="#cbd5e1"
            roughness={0.32}
            metalness={0.82}
          />
        </mesh>

        {/* Gold Center Nose Ridge Trim */}
        <mesh position={[0, 0.56, -4.65]} rotation={[0.14, 0, 0]}>
          <boxGeometry args={[0.38, 0.14, 2.8]} />
          <meshStandardMaterial color="#d97706" roughness={0.34} metalness={0.78} />
        </mesh>

        {/* Sculpted Bubble Glass Cockpit Dome + Illuminated Flight Deck Interior */}
        <mesh position={[0, 0.62, -3.55]} scale={[0.72, 0.48, 1.45]}>
          <sphereGeometry args={[0.72, 22, 16]} />
          <meshStandardMaterial
            color="#0ea5e9"
            emissive="#0284c7"
            emissiveIntensity={0.55}
            roughness={0.08}
            metalness={0.92}
            transparent
            opacity={0.78}
          />
        </mesh>
        <mesh position={[0, 0.54, -3.55]} scale={[0.52, 0.28, 1.05]}>
          <sphereGeometry args={[0.55, 14, 10]} />
          <meshBasicMaterial color="#7dd3fc" />
        </mesh>

        {/* Tapered Stepped Brushed-Titanium Central Fuselage */}
        <mesh position={[0, 0.16, 0.15]}>
          <boxGeometry args={[2.55, 0.88, 7.6]} />
          <meshStandardMaterial
            map={hullMap}
            bumpMap={hullBumpMap}
            bumpScale={0.05}
            color="#cbd5e1"
            roughness={0.34}
            metalness={0.82}
          />
        </mesh>

        {/* Recessed Dark Charcoal Armored Belly Keel */}
        <mesh position={[0, -0.36, -0.1]}>
          <boxGeometry args={[1.38, 0.28, 8.4]} />
          <meshStandardMaterial
            map={hullMap}
            bumpMap={hullBumpMap}
            bumpScale={0.045}
            color="#1e293b"
            roughness={0.48}
            metalness={0.84}
          />
        </mesh>

        {/* Ventral Dorsal Keel Fin */}
        <mesh geometry={keelFinGeo} position={[-0.08, -1.05, -0.8]} rotation={[0, 0, Math.PI]}>
          <meshStandardMaterial color="#1e293b" roughness={0.48} metalness={0.84} />
        </mesh>

        {/* Wide Sweeping Brushed-Silver Gull Wings */}
        <mesh geometry={mainWingGeo} position={[1.05, 0.12, 0.45]}>
          <meshStandardMaterial
            map={hullMap}
            bumpMap={hullBumpMap}
            bumpScale={0.045}
            color="#cbd5e1"
            roughness={0.34}
            metalness={0.8}
          />
        </mesh>
        <mesh geometry={mainWingGeo} position={[-1.05, 0.12, 0.45]} scale={[-1, 1, 1]}>
          <meshStandardMaterial
            map={hullMap}
            bumpMap={hullBumpMap}
            bumpScale={0.045}
            color="#cbd5e1"
            roughness={0.34}
            metalness={0.8}
          />
        </mesh>

        {/* Sapphire Blue Outer Wing Armor Overlay Panels (Top & Underside Visibility) */}
        <mesh geometry={blueWingInlayGeo} position={[1.15, 0.23, 0.42]}>
          <meshStandardMaterial color="#2563eb" roughness={0.3} metalness={0.78} />
        </mesh>
        <mesh geometry={blueWingInlayGeo} position={[-1.15, 0.23, 0.42]} scale={[-1, 1, 1]}>
          <meshStandardMaterial color="#2563eb" roughness={0.3} metalness={0.78} />
        </mesh>
        <mesh geometry={blueWingInlayGeo} position={[1.15, -0.14, 0.42]}>
          <meshStandardMaterial color="#1d4ed8" roughness={0.34} metalness={0.78} />
        </mesh>
        <mesh geometry={blueWingInlayGeo} position={[-1.15, -0.14, 0.42]} scale={[-1, 1, 1]}>
          <meshStandardMaterial color="#1d4ed8" roughness={0.34} metalness={0.78} />
        </mesh>

        {/* Burnished Amber-Gold Forward Cheek & Wing-Shoulder Chevrons */}
        <mesh geometry={goldCheekGeo} position={[0.72, 0.27, -0.15]}>
          <meshStandardMaterial color="#d97706" roughness={0.32} metalness={0.78} />
        </mesh>
        <mesh geometry={goldCheekGeo} position={[-0.72, 0.27, -0.15]} scale={[-1, 1, 1]}>
          <meshStandardMaterial color="#d97706" roughness={0.32} metalness={0.78} />
        </mesh>
        <mesh geometry={goldCheekGeo} position={[0.72, -0.16, -0.15]}>
          <meshStandardMaterial color="#b45309" roughness={0.36} metalness={0.78} />
        </mesh>
        <mesh geometry={goldCheekGeo} position={[-0.72, -0.16, -0.15]} scale={[-1, 1, 1]}>
          <meshStandardMaterial color="#b45309" roughness={0.36} metalness={0.78} />
        </mesh>

        {/* Parallel Dark-Gunmetal Split Under-Wing Blades + Glowing Wing-Slot Floodlights */}
        <mesh geometry={lowerFoilGeo} position={[1.05, -0.44, 0.5]} rotation={[0.04, 0, -0.05]}>
          <meshStandardMaterial color="#1e293b" roughness={0.44} metalness={0.85} />
        </mesh>
        <mesh geometry={lowerFoilGeo} position={[-1.05, -0.44, 0.5]} scale={[-1, 1, 1]} rotation={[0.04, 0, 0.05]}>
          <meshStandardMaterial color="#1e293b" roughness={0.44} metalness={0.85} />
        </mesh>
        <mesh position={[3.65, -0.22, 0.15]}>
          <boxGeometry args={[0.55, 0.1, 0.18]} />
          <meshBasicMaterial color="#e0f2fe" />
        </mesh>
        <mesh position={[-3.65, -0.22, 0.15]}>
          <boxGeometry args={[0.55, 0.1, 0.18]} />
          <meshBasicMaterial color="#e0f2fe" />
        </mesh>

        {/* Upturned Outer Wingtip Stabilizer Winglets */}
        <mesh geometry={wingletGeo} position={[7.95, 0.05, 1.5]} rotation={[0, -0.35, -0.52]}>
          <meshStandardMaterial color="#334155" roughness={0.38} metalness={0.82} />
        </mesh>
        <mesh geometry={wingletGeo} position={[-7.95, 0.05, 1.5]} scale={[-1, 1, 1]} rotation={[0, 0.35, 0.52]}>
          <meshStandardMaterial color="#334155" roughness={0.38} metalness={0.82} />
        </mesh>

        {/* Circular Aerospace Wing Emblem Roundels */}
        <mesh position={[6.15, 0.16, 1.15]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.26, 0.44, 24]} />
          <meshBasicMaterial color="#cbd5e1" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[-6.15, 0.16, 1.15]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.26, 0.44, 24]} />
          <meshBasicMaterial color="#cbd5e1" side={THREE.DoubleSide} />
        </mesh>

        {/* Signature 4-Tier Fanned Dorsal Feather Vanes Over Aft Deck */}
        {[
          { x: 0.72, y: 0.72, z: 0.8, rx: 0.24, ry: -0.24, rz: 0.18, color: '#cbd5e1' },
          { x: 1.05, y: 0.62, z: 1.15, rx: 0.18, ry: -0.44, rz: 0.26, color: '#2563eb' },
          { x: 1.38, y: 0.5, z: 1.45, rx: 0.12, ry: -0.62, rz: 0.32, color: '#94a3b8' },
          { x: 1.68, y: 0.38, z: 1.7, rx: 0.08, ry: -0.78, rz: 0.38, color: '#d97706' }
        ].map((vane, idx) => (
          <React.Fragment key={`feather-pair-${idx}`}>
            <mesh
              geometry={featherVaneGeo}
              position={[vane.x, vane.y, vane.z]}
              rotation={[vane.rx, vane.ry, vane.rz]}
            >
              <meshStandardMaterial color={vane.color} roughness={0.34} metalness={0.8} />
            </mesh>
            <mesh
              geometry={featherVaneGeo}
              position={[-vane.x, vane.y, vane.z]}
              scale={[-1, 1, 1]}
              rotation={[vane.rx, -vane.ry, -vane.rz]}
            >
              <meshStandardMaterial color={vane.color} roughness={0.34} metalness={0.8} />
            </mesh>
          </React.Fragment>
        ))}

        {/* Dorsal Spine Conduit Energy Strips (propagate light ripples from stern to prow) */}
        {[3.2, 2.0, 0.8, -0.4, -1.6, -2.8, -4.0, -5.0].map((zPos, i) => (
          <React.Fragment key={`dorsal-${i}`}>
            <mesh position={[0.42, 0.66, zPos]}>
              <boxGeometry args={[0.14, 0.05, 0.72]} />
              <meshBasicMaterial
                ref={(el) => {
                  conduitMatRefs.current[i * 2] = el;
                }}
                color="#38bdf8"
              />
            </mesh>
            <mesh position={[-0.42, 0.66, zPos]}>
              <boxGeometry args={[0.14, 0.05, 0.72]} />
              <meshBasicMaterial
                ref={(el) => {
                  conduitMatRefs.current[i * 2 + 1] = el;
                }}
                color="#38bdf8"
              />
            </mesh>
          </React.Fragment>
        ))}

        {/* Ventral Sensor & Side Intake Glowing Slits */}
        {[-3.0, -1.4, 0.2, 1.8].map((zPos, i) => (
          <React.Fragment key={i}>
            <mesh position={[0.88, -0.34, zPos]}>
              <boxGeometry args={[0.2, 0.06, 0.6]} />
              <meshBasicMaterial color="#38bdf8" />
            </mesh>
            <mesh position={[-0.88, -0.34, zPos]}>
              <boxGeometry args={[0.2, 0.06, 0.6]} />
              <meshBasicMaterial color="#38bdf8" />
            </mesh>
          </React.Fragment>
        ))}

        {/* Blinking Navigation & Wingtip Strobe Beacons */}
        <mesh position={[0, -0.58, -4.2]}>
          <sphereGeometry args={[0.09, 10, 10]} />
          <meshBasicMaterial ref={strobeRedMatRef} color="#fb7185" />
        </mesh>
        <mesh position={[0, -0.58, 2.8]}>
          <sphereGeometry args={[0.09, 10, 10]} />
          <meshBasicMaterial ref={strobeAmberMatRef} color="#fbbf24" />
        </mesh>
        <mesh position={[8.35, 0.14, 1.8]}>
          <sphereGeometry args={[0.095, 10, 10]} />
          <meshBasicMaterial ref={strobeCyanMatRef} color="#38bdf8" />
        </mesh>
        <mesh position={[-8.35, 0.14, 1.8]}>
          <sphereGeometry args={[0.095, 10, 10]} />
          <meshBasicMaterial color="#fb7185" />
        </mesh>

        {/* Massive Stern Propulsion Bay (4 Vectoring Ion Engine Bells) */}
        {[
          { x: -1.15, y: 0.14, z: 4.1, r: 0.62 },
          { x: 1.15, y: 0.14, z: 4.1, r: 0.62 },
          { x: -2.65, y: 0.04, z: 3.7, r: 0.44 },
          { x: 2.65, y: 0.04, z: 3.7, r: 0.44 }
        ].map((eng, idx) => (
          <group key={idx} position={[eng.x, eng.y, eng.z]}>
            {/* Outer Engine Cowling */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[eng.r * 0.92, eng.r * 1.14, 1.35, 24]} />
              <meshStandardMaterial color="#0f172a" roughness={0.45} metalness={0.88} />
            </mesh>
            {/* Glowing Core Dish */}
            <mesh
              ref={(el) => {
                engineCoreRefs.current[idx] = el;
              }}
              position={[0, 0, 0.7]}
            >
              <circleGeometry args={[eng.r * 0.96, 24]} />
              <meshBasicMaterial
                ref={(el) => {
                  engineCoreMatRefs.current[idx] = el;
                }}
                color="#e0f2fe"
              />
            </mesh>
            {/* Pulsing Ion Charge Ring Halo */}
            <mesh
              ref={(el) => {
                engineRingRefs.current[idx] = el;
              }}
              position={[0, 0, 0.72]}
              visible={false}
            >
              <ringGeometry args={[eng.r * 0.98, eng.r * 1.24, 28]} />
              <meshBasicMaterial
                color="#bae6fd"
                transparent
                opacity={0.78}
                blending={THREE.AdditiveBlending}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
            {/* Volumetric Ion Flame Cone extending aft (+Z) from nozzle */}
            <mesh
              ref={(el) => {
                enginePlumeRefs.current[idx] = el;
              }}
              position={[0, 0, 2.95]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <coneGeometry args={[eng.r * 1.04, 4.6, 22, 1, true]} />
              <meshBasicMaterial
                color="#38bdf8"
                transparent
                opacity={0.72}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        ))}
      </group>

      <CinemaPostProcessing isCompact={isCompact} />
    </>
  );
};

export const IntroCinematic: React.FC<IntroCinematicProps> = ({ onComplete }) => {
  const [isCompact] = useState(() =>
    typeof window !== 'undefined' &&
    (window.innerWidth < 768 || (navigator.hardwareConcurrency || 4) <= 4)
  );
  const [prefersReduced] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  const [isMuted, setIsMuted] = useState(true);
  const [shotTimeDisplay, setShotTimeDisplay] = useState(0);
  const [flashOverlayOpacity, setFlashOverlayOpacity] = useState(0);
  const [containerOpacity, setContainerOpacity] = useState(1);
  const [letterboxScale, setLetterboxScale] = useState(1);
  const [subtitleOpacity, setSubtitleOpacity] = useState(0);

  const elapsedRef = useRef(0);
  const completedRef = useRef(false);
  const audioRef = useRef<IntroSynthAudio | null>(null);

  useEffect(() => {
    if (prefersReduced && !completedRef.current) {
      completedRef.current = true;
      onComplete();
    }
  }, [prefersReduced, onComplete]);

  useEffect(() => {
    if (prefersReduced) return;

    const synth = new IntroSynthAudio();
    audioRef.current = synth;

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      elapsedRef.current = elapsed;
      synth.updateTimeline(elapsed);

      const whiteFlash = smoothstep(11.98, 12.12, elapsed) * (1 - smoothstep(12.16, 12.82, elapsed));
      setFlashOverlayOpacity(whiteFlash * 0.85);

      const subReveal = smoothstep(13.55, 14.05, elapsed) * (1 - smoothstep(14.3, 14.8, elapsed));
      setSubtitleOpacity(subReveal);

      const fadeToDashboard = smoothstep(14.25, TIMELINE.SHOT_6_END, elapsed);
      setContainerOpacity(1 - fadeToDashboard);
      setLetterboxScale(1 - smoothstep(14.1, 14.85, elapsed));

      setShotTimeDisplay(Math.min(TIMELINE.SHOT_6_END, elapsed));

      if (elapsed >= TIMELINE.SHOT_6_END) {
        if (!completedRef.current) {
          completedRef.current = true;
          onComplete();
        }
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      synth.dispose();
      audioRef.current = null;
    };
  }, [prefersReduced, onComplete]);

  const toggleSound = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    audioRef.current?.setMuted(nextMuted);
  };

  const handleSkip = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  };

  if (prefersReduced) return null;

  const activeShotLabel =
    shotTimeDisplay < TIMELINE.SHOT_1_END
      ? 'Shot 1 · Sunrise Reveal'
      : shotTimeDisplay < TIMELINE.SHOT_2_END
      ? 'Shot 2 · Overhead Flyover'
      : shotTimeDisplay < TIMELINE.SHOT_3_END
      ? 'Shot 3 · Deep Space Turn & Charge'
      : shotTimeDisplay < TIMELINE.SHOT_4_END
      ? 'Shot 4 · Asteroid Field Near Misses'
      : shotTimeDisplay < TIMELINE.SHOT_5_END
      ? 'Shot 5 · Warp Jump & Shockwave'
      : 'Shot 6 · Cosmic Watch';

  return (
    <div
      style={{ opacity: containerOpacity }}
      className="fixed inset-0 z-50 bg-black overflow-hidden select-none flex flex-col justify-between"
    >
      {/* Top 2.39:1 Cinema Letterbox Matte Bar */}
      <div
        className="w-full bg-black z-20 flex items-center justify-between px-4 sm:px-6 shrink-0 origin-top transition-transform duration-150"
        style={{
          height: 'clamp(28px, calc((100dvh - 100vw / 2.39) / 2), 18vh)',
          transform: `scaleY(${letterboxScale})`
        }}
      >
        <span className="text-[10px] font-mono-hud tracking-[0.2em] uppercase text-slate-500">
          {activeShotLabel} · {shotTimeDisplay.toFixed(1)}s / 15.0s
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleSound}
            className="px-3 py-1 rounded-full bg-white/[0.07] hover:bg-white/[0.15] border border-white/[0.14] text-[11px] font-medium text-slate-200 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {isMuted ? (
              <>
                <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                <span>Sound on</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-sky-400" />
                <span>Sound off</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleSkip}
            className="px-3 py-1 rounded-full bg-white/[0.07] hover:bg-white/[0.15] border border-white/[0.14] text-[11px] font-medium text-slate-200 hover:text-white transition-colors cursor-pointer"
          >
            Skip intro
          </button>
        </div>
      </div>

      {/* 2.39:1 Widescreen 3D Film Frame */}
      <div className="relative flex-1 min-h-0 w-full bg-black">
        <Canvas
          dpr={[1, isCompact ? 1.25 : 1.75]}
          camera={{ position: [-0.4, 1.4, 6.8], fov: 40, near: 0.1, far: 300 }}
          gl={{
            antialias: !isCompact,
            alpha: false,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08
          }}
        >
          <CinematicStage elapsedRef={elapsedRef} isCompact={isCompact} />
        </Canvas>

        {/* Shot 5 Hyperwarp White-Blue Flash Overlay */}
        {flashOverlayOpacity > 0.01 && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              opacity: flashOverlayOpacity,
              background:
                'radial-gradient(circle at 50% 48%, rgba(255,255,255,0.98) 0%, rgba(186,230,253,0.65) 45%, rgba(2,4,11,0) 85%)'
            }}
          />
        )}

        {/* Shot 6 Subtle Luminous Subtitle Beneath Assembled Particles */}
        {subtitleOpacity > 0.01 && (
          <div
            className="absolute inset-x-0 bottom-[22%] flex justify-center pointer-events-none px-4"
            style={{ opacity: subtitleOpacity }}
          >
            <span className="text-[11px] sm:text-xs font-mono-hud uppercase tracking-[0.34em] text-sky-200/85">
              Near-Earth Object Observatory
            </span>
          </div>
        )}
      </div>

      {/* Bottom 2.39:1 Cinema Letterbox Matte Bar */}
      <div
        className="w-full bg-black z-20 shrink-0 origin-bottom transition-transform duration-150"
        style={{
          height: 'clamp(28px, calc((100dvh - 100vw / 2.39) / 2), 18vh)',
          transform: `scaleY(${letterboxScale})`
        }}
      />
    </div>
  );
};

export default IntroCinematic;
