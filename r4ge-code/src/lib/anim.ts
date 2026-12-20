import {Easing, interpolate, spring} from 'remotion';
import {VIDEO} from '../brand/tokens';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** 0→1 ramp between frames a and b with an easing. */
export const ramp = (f: number, a: number, b: number, ease: (t: number) => number = Easing.bezier(0.33, 0, 0.2, 1)) =>
  interpolate(f, [a, b], [0, 1], {...clamp, easing: ease});

export const EASE = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  snap: Easing.bezier(0.2, 1.4, 0.3, 1),
};

export const pop = (f: number, delay = 0, damping = 12, stiffness = 180, mass = 0.6) =>
  spring({frame: f - delay, fps: VIDEO.fps, config: {damping, stiffness, mass}});

/** Deterministic hash noise in [-1, 1]. */
export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
};

/** Smooth 1D value noise in [-1, 1]. */
export const noise1 = (t: number, seed = 0) => {
  const i = Math.floor(t);
  const fr = t - i;
  const u = fr * fr * (3 - 2 * fr);
  return hash(i + seed * 57) * (1 - u) + hash(i + 1 + seed * 57) * u;
};

/** Exponentially decaying camera shake offset (px) starting at frame `at`. */
export const shake = (f: number, at: number, amp = 14, tau = 4, seed = 1) => {
  if (f < at) return {x: 0, y: 0, r: 0};
  const t = f - at;
  const k = amp * Math.exp(-t / tau);
  if (k < 0.3) return {x: 0, y: 0, r: 0};
  return {x: hash(t * 3.1 + seed) * k, y: hash(t * 5.7 + seed + 9) * k, r: hash(t * 2.3 + seed + 4) * k * 0.08};
};

/** Global hit-stop: freezes animation time for `len` frames at each hit. */
export const hitStop = (f: number, hits: number[], len = 2) => {
  let frozen = 0;
  for (const h of hits) {
    if (f >= h + len) frozen += len;
    else if (f >= h) frozen += f - h;
  }
  return f - frozen;
};
