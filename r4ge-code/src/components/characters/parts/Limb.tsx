import React from 'react';
import {V, add, mul, norm, perpCW, sub} from './geom';
import {CONTOUR, HT, INK, RIM} from './ink';
import {shadowOf, isDark, lightOf} from './color';

/** Key light comes from the upper-front-right (screen space). */
export const LIGHT: V = norm([0.6, -0.8]);

/** Unit perpendicular of a→b that faces AWAY from the key light (the shadow side). */
export const shadowSide = (a: V, b: V): V => {
  const n = perpCW(norm(sub(b, a)));
  const d = n[0] * LIGHT[0] + n[1] * LIGHT[1];
  return d > 0 ? mul(n, -1) : n;
};

const line = (a: V, b: V) => ({x1: a[0], y1: a[1], x2: b[0], y2: b[1]});

/**
 * A comic limb: thick round-capped stroke over a 3.2-unit-wider ink stroke, a single flat shadow
 * tone + halftone on the side away from the light, and an optional thin off-white rim on the lit side.
 * `layer` lets callers draw all inks first ('ink') then all colours ('fill') so joints merge cleanly.
 */
export const Limb: React.FC<{
  pts: V[];
  w: number | number[]; // per-segment widths
  fill: string;
  shadow?: string;
  rim?: boolean;
  layer?: 'ink' | 'fill' | 'both';
  ht?: boolean;
}> = ({pts, w, fill, shadow, rim = true, layer = 'both', ht = true}) => {
  const segs: {a: V; b: V; w: number}[] = [];
  for (let i = 0; i < pts.length - 1; i++) segs.push({a: pts[i], b: pts[i + 1], w: Array.isArray(w) ? w[i] ?? w[w.length - 1] : w});
  const sh = shadow ?? shadowOf(fill);
  const showInk = layer !== 'fill';
  const showFill = layer !== 'ink';
  return (
    <g>
      {showInk && segs.map((s, i) => <line key={'i' + i} {...line(s.a, s.b)} stroke={INK} strokeWidth={s.w + CONTOUR * 2} strokeLinecap="round" />)}
      {showFill && (
        <>
          {segs.map((s, i) => (
            <line key={'f' + i} {...line(s.a, s.b)} stroke={fill} strokeWidth={s.w} strokeLinecap="round" />
          ))}
          {segs.map((s, i) => {
            const n = shadowSide(s.a, s.b);
            const off = mul(n, s.w * 0.27);
            const a = add(s.a, off);
            const b = add(s.b, off);
            return (
              <g key={'s' + i}>
                <line {...line(a, b)} stroke={sh} strokeWidth={s.w * 0.44} strokeLinecap="round" />
                {ht && <line {...line(a, b)} stroke={HT} strokeWidth={s.w * 0.44} strokeLinecap="round" opacity={isDark(fill) ? 0.5 : 0.85} />}
              </g>
            );
          })}
          {rim &&
            segs.map((s, i) => {
              const n = mul(shadowSide(s.a, s.b), -1);
              const d = norm(sub(s.b, s.a));
              const off = mul(n, s.w * 0.5 - 1.0);
              const a = add(add(s.a, off), mul(d, s.w * 0.15));
              const b = add(add(s.b, off), mul(d, -s.w * 0.15));
              return (
                <line
                  key={'r' + i}
                  {...line(a, b)}
                  stroke={isDark(fill) ? lightOf(fill, 0.35) : RIM}
                  strokeWidth={0.9}
                  strokeLinecap="round"
                  opacity={isDark(fill) ? 0.9 : 0.75}
                />
              );
            })}
        </>
      )}
    </g>
  );
};
