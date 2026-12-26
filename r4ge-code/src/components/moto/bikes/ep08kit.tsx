import React from 'react';
import {f, INK, LD, P, Panel, tube} from '../ink';

/** Small shared pieces of the three Ep08 side views (Scrambler 400 X, Guerrilla 450, Apache RTR 310). */

/** Catmull-Rom samples, so a bent pipe is a curve and not a polygon. */
export const curve = (p: P[], n = 6): P[] =>
  p
    .slice(0, -1)
    .flatMap((b, i): P[] => {
      const a = p[Math.max(0, i - 1)];
      const c = p[i + 1];
      const d = p[Math.min(p.length - 1, i + 2)];
      return Array.from({length: n}, (_, k): P => {
        const t = k / n;
        const q = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
        return [q(0), q(1)];
      });
    })
    .concat([p[p.length - 1]]);

/** Point `t` of the way from a to b, pushed `o` cm to the side (up, when a→b runs to the rear). */
export const on = (a: P, b: P, t: number, o = 0): P => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  return [a[0] + dx * t - (dy / L) * o, a[1] + dy * t + (dx / L) * o];
};

/** A closed strip along a→b from t0 to t1 between the offsets o0 and o1 (heat shields, pads, stripes). */
export const strip = (a: P, b: P, t0: number, t1: number, o0: number, o1: number) => `M${f(on(a, b, t0, o0))} L${f(on(a, b, t1, o0))} L${f(on(a, b, t1, o1))} L${f(on(a, b, t0, o1))} Z`;

/**
 * Upside-down fork leg, near side. `fp` is the bike's fork frame. The thick outer tube is sprung (rides with the
 * body), the slim inner tube and the axle clamp stay with the wheel: draw `part="lower"` outside the bob group and
 * `part="upper"` inside it.
 */
export const UsdLeg: React.FC<{fp: (l: number, o?: number) => P; part: 'upper' | 'lower'; bob: number; split: number; top: number; outer: string; outerHi: string; outerSh?: string; inner?: string; clamp?: string; w?: number}> = ({fp, part, bob, split, top, outer, outerHi, outerSh, inner = '#C9CDD2', clamp = '#1E1F22', w = 6}) =>
  part === 'lower' ? (
    <g>
      <Panel d={tube(fp(5), fp(split + 3 + bob * 0.9), w - 1.8, w - 1.8, false)} fill={inner} shade="#7E848B" sh={[1.1, 0.5]} ht={false} rimW={[-0.5, -0.2]} />
      <Panel d={`M${f(fp(-3.4, -2.6))} L${f(fp(9, -3.4))} L${f(fp(11, 3))} L${f(fp(3, 4.4))} L${f(fp(-3.4, 3))} Z`} fill={clamp} shade={false} rim="#8C9197" rimW={[-0.4, 0.5]} stroke={LD + 0.3} />
      <circle cx={fp(0)[0]} cy={fp(0)[1]} r={1.7} fill="#C4C9CF" stroke={INK} strokeWidth={0.6} />
    </g>
  ) : (
    <g>
      <Panel d={tube(fp(split), fp(top), w, w + 0.2, false)} fill={outer} shade={outerSh ?? false} sh={[2.2, 1]} rim={outerHi} rimW={[-0.7, -0.3]} ht={false} />
      <path d={tube(fp(split - 0.6), fp(split + 2), w + 0.5, w + 0.5, false)} fill="#0E0E10" stroke={INK} strokeWidth={LD} />
    </g>
  );
