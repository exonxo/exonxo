import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS, VIDEO} from '../../brand/tokens';
import {hash} from '../../lib/anim';

/**
 * Comic speed lines.
 *  - 'radial': anime focus lines (tapered wedges converging on cx,cy). Re-shaped every `swap`
 *    frames so they crackle instead of sliding.
 *  - 'horizontal': streaks travelling along x (motion / whip).
 */
export const SpeedLines: React.FC<{
  frame: number;
  type?: 'radial' | 'horizontal';
  cx?: number;
  cy?: number;
  /** radial: clean radius around the focus point */
  inner?: number;
  count?: number;
  color?: string;
  opacity?: number;
  /** horizontal: px per frame, sign = direction (+ = streaks move right) */
  speed?: number;
  /** horizontal: restrict to a band */
  band?: [number, number];
  thickness?: number;
  swap?: number;
  seed?: number;
}> = ({
  frame,
  type = 'radial',
  cx = VIDEO.width / 2,
  cy = VIDEO.height / 2,
  inner = 360,
  count,
  color = COLORS.ink,
  opacity = 1,
  speed = -90,
  band = [0, VIDEO.height],
  thickness = 1,
  swap = 2,
  seed = 1,
}) => {
  const W = VIDEO.width;
  const H = VIDEO.height;
  if (type === 'radial') {
    const n = count ?? 64;
    const ph = Math.floor(frame / swap);
    const R = 2400;
    const polys: string[] = [];
    for (let i = 0; i < n; i++) {
      const k = i * 13.7 + ph * 101.3 + seed * 7;
      const ang = ((i + 0.5) / n) * Math.PI * 2 + hash(k) * 0.05;
      const r0 = inner * (1 + Math.abs(hash(k + 1)) * 0.55);
      const halfW = ((4 + Math.abs(hash(k + 2)) * 18) * thickness) / R;
      const ax = cx + Math.cos(ang) * r0;
      const ay = cy + Math.sin(ang) * r0;
      polys.push(
        `${ax.toFixed(1)},${ay.toFixed(1)} ${(cx + Math.cos(ang - halfW) * R).toFixed(1)},${(cy + Math.sin(ang - halfW) * R).toFixed(1)} ${(cx + Math.cos(ang + halfW) * R).toFixed(1)},${(cy + Math.sin(ang + halfW) * R).toFixed(1)}`,
      );
    }
    return (
      <AbsoluteFill style={{pointerEvents: 'none', opacity}}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          {polys.map((p, i) => (
            <polygon key={i} points={p} fill={color} />
          ))}
        </svg>
      </AbsoluteFill>
    );
  }
  const n = count ?? 26;
  const lines = [];
  for (let i = 0; i < n; i++) {
    const h0 = hash(i * 3.3 + seed);
    const h1 = hash(i * 5.1 + seed + 2);
    const h2 = hash(i * 7.9 + seed + 4);
    const y = band[0] + (h0 * 0.5 + 0.5) * (band[1] - band[0]);
    const len = 180 + (h1 * 0.5 + 0.5) * 520;
    const th = (3 + (h2 * 0.5 + 0.5) * 9) * thickness;
    const span = W + len * 2;
    const v = speed * (0.7 + 0.6 * (h1 * 0.5 + 0.5));
    let x = ((((frame * v + (h2 * 0.5 + 0.5) * span) % span) + span) % span) - len;
    lines.push(<rect key={i} x={x} y={y - th / 2} width={len} height={th} rx={th / 2} fill={color} />);
  }
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {lines}
      </svg>
    </AbsoluteFill>
  );
};
