import React from 'react';
import {COLORS} from '../../brand/tokens';
import {EASE, hash, ramp} from '../../lib/anim';

/**
 * Ink-splat + radial halftone burst, used behind slam headlines and the logo hit.
 * Absolutely positioned SVG centred on (cx, cy). frame: local, 0 = hit.
 */
const splatPath = (r: number, seed: number) => {
  const n = 30;
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + hash(seed + i * 1.7) * 0.05;
    const spike = i % 3 === 0 && hash(seed + i * 3.1) > -0.2;
    const k = spike ? 1.18 + Math.abs(hash(seed + i * 4.3)) * 0.42 : 0.8 + Math.abs(hash(seed + i * 2.9)) * 0.16;
    pts.push([Math.cos(a) * r * k, Math.sin(a) * r * k * 0.86]);
  }
  // smooth closed curve through midpoints
  const mid = (p: [number, number], q: [number, number]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const m0 = mid(pts[n - 1], pts[0]);
  let d = `M${m0[0].toFixed(1)},${m0[1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const m = mid(p, pts[(i + 1) % n]);
    d += ` Q${p[0].toFixed(1)},${p[1].toFixed(1)} ${m[0].toFixed(1)},${m[1].toFixed(1)}`;
  }
  return d + 'Z';
};

/** Premium art direction (client, Ep01 v2): ink splats/halftone bursts off series-wide. */
export const INK_BURSTS = false;

export const InkBurst: React.FC<{
  frame: number;
  cx: number;
  cy: number;
  r?: number;
  color?: string;
  dotColor?: string;
  mode?: 'both' | 'splat' | 'dots';
  seed?: number;
  /** final opacity of the dot field once settled */
  dotsRest?: number;
  splatOpacity?: number;
}> = ({frame, cx, cy, r = 260, color = COLORS.red, dotColor, mode = 'both', seed = 7, dotsRest = 0, splatOpacity = 1}) => {
  if (!INK_BURSTS) return null; // premium pass: no ink splats behind type/logo
  if (frame < 0) return null;
  const dc = dotColor ?? color;
  const grow = ramp(frame, 0, 5, EASE.snap); // overshooting snap
  const front = ramp(frame, 0, 12, EASE.out);
  const dotsFade = dotsRest + (1 - dotsRest) * (1 - ramp(frame, 10, 26));
  const R = r * 2.2;
  const size = R * 2 + 40;
  const step = Math.max(18, r / 9);
  const dots: React.ReactNode[] = [];
  if (mode !== 'splat') {
    const c = Math.cos(Math.PI / 4);
    const s = Math.sin(Math.PI / 4);
    const nGrid = Math.ceil(R / step);
    for (let gx = -nGrid; gx <= nGrid; gx++) {
      for (let gy = -nGrid; gy <= nGrid; gy++) {
        const x = (gx * c - gy * s) * step;
        const y = (gx * s + gy * c) * step * 0.9;
        const d = Math.hypot(x, y * 1.1);
        if (d > R || d < r * 0.55) continue;
        const reach = front * R;
        if (d > reach) continue;
        const t = 1 - (d - r * 0.55) / (R - r * 0.55);
        const rad = step * 0.46 * Math.pow(t, 0.9) * (0.75 + 0.25 * Math.min(1, (reach - d) / 60));
        if (rad < 0.8) continue;
        dots.push(<circle key={`${gx}_${gy}`} cx={x} cy={y} r={rad} />);
      }
    }
  }
  const drops = Array.from({length: 9}, (_, i) => {
    const a = hash(seed * 3 + i * 7.7) * Math.PI;
    const dist = r * (1.25 + Math.abs(hash(seed + i * 5.3)) * 0.6) * front;
    const rr = r * (0.03 + Math.abs(hash(seed + i * 9.1)) * 0.05);
    return <circle key={i} cx={Math.cos(a) * dist} cy={Math.sin(a) * dist * 0.86} r={rr} />;
  });
  return (
    <svg
      width={size}
      height={size}
      viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`}
      style={{position: 'absolute', left: cx - size / 2, top: cy - size / 2, pointerEvents: 'none', overflow: 'visible'}}
    >
      {mode !== 'splat' && (
        <g fill={dc} opacity={dotsFade}>
          {dots}
        </g>
      )}
      {mode !== 'dots' && (
        <g transform={`scale(${(0.2 + 0.8 * grow).toFixed(4)}) rotate(${(seed * 37) % 360})`} fill={color} opacity={splatOpacity}>
          <path d={splatPath(r, seed)} />
          {drops}
        </g>
      )}
    </svg>
  );
};
