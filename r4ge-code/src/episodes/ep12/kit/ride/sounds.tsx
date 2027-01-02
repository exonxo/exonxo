import React from 'react';
import {COLORS} from '../../../../brand/tokens';
import {C4} from '../../../../components/edu4/kit';
import {INTERCOM_C} from '../Intercom';

/** What can be heard, drawn: music notes, the green equaliser beside a unit, and thin radio arcs. All in screen pixels. */
const NOTE_C = [C4.good, C4.amber, '#4FB3F0', '#FF7AB6', C4.good, '#4FB3F0'];
const Note: React.FC<{c: string; two?: boolean}> = ({c, two}) => {
  const d = two ? 'M -16 14 V -26 L 18 -32 V 8 M -16 -14 L 18 -20' : 'M 4 14 V -30 C 8 -18 20 -18 18 -4';
  const heads = two ? <><ellipse cx={-23} cy={15} rx={9.5} ry={7.5} transform="rotate(-18 -23 15)" /><ellipse cx={11} cy={9} rx={9.5} ry={7.5} transform="rotate(-18 11 9)" /></> : <ellipse cx={-4} cy={15} rx={10} ry={8} transform="rotate(-18 -4 15)" />;
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d={d} fill="none" stroke={C4.ink} strokeWidth={14} /><g fill={C4.ink} stroke={C4.ink} strokeWidth={7}>{heads}</g>
      <path d={d} fill="none" stroke={c} strokeWidth={6.5} /><g fill={c}>{heads}</g>
    </g>
  );
};
/** Notes pour from (x, y) and rise. `k` 0..1 = how many are left; each fades at its own time, none pops. */
export const Notes: React.FC<{f: number; x: number; y: number; s?: number; n?: number; k?: number; rise?: number; spread?: number}> = ({f, x, y, s = 1, n = 9, k = 1, rise = 300, spread = 130}) => {
  const LIFE = 54;
  return (
    <g>
      {Array.from({length: n}, (_, i) => {
        const t = (((f + 400 + (i * LIFE) / n) % LIFE) + LIFE) % LIFE / LIFE, turn = Math.floor((f + 400 + (i * LIFE) / n) / LIFE), dir = (i % 2 ? 1 : -1) * (0.45 + ((i * 37 + turn * 53) % 60) / 100);
        const o = Math.min(1, t * 6) * Math.min(1, (1 - t) * 3.5) * Math.max(0, Math.min(1, k * 1.5 - (i % 3) * 0.25));
        if (o <= 0.02) return null;
        const px = x + dir * spread * Math.pow(t, 0.7) + Math.sin(f * 0.16 + i * 2) * 9 * s, py = y - rise * t;
        return <g key={i} opacity={o} transform={`translate(${px.toFixed(1)} ${py.toFixed(1)}) scale(${(s * (0.62 + 0.5 * Math.min(1, t * 2.4))).toFixed(3)}) rotate(${(Math.sin(f * 0.13 + i) * 13).toFixed(1)})`}><Note c={NOTE_C[(i + turn) % NOTE_C.length]} two={(i + turn) % 3 !== 1} /></g>;
      })}
    </g>
  );
};
/** the green light of a unit that is playing: a glow and a small moving equaliser. `side` = which way it stands off the helmet. */
export const Equaliser: React.FC<{f: number; x: number; y: number; s?: number; k?: number; side?: -1 | 1; uid: string}> = ({f, x, y, s = 1, k = 1, side = 1, uid}) => (k <= 0.01 ? null : (
  <g opacity={k} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`}>
    <radialGradient id={uid}><stop offset="0" stopColor={INTERCOM_C.on} stopOpacity={0.6} /><stop offset="0.4" stopColor={INTERCOM_C.on} stopOpacity={0.2} /><stop offset="1" stopColor={INTERCOM_C.on} stopOpacity={0} /></radialGradient>
    <circle r={58 + 7 * Math.sin(f * 0.41)} fill={`url(#${uid})`} />
    {[0, 1, 2, 3, 4].map((i) => { const h = 12 + 34 * Math.abs(Math.sin(f * (0.27 + i * 0.05) + i * 1.9)); return <rect key={i} x={side * (26 + i * 12) - 4} y={-h / 2} width={8} height={h} rx={4} fill={INTERCOM_C.on} stroke={C4.ink} strokeWidth={2.5} paintOrder="stroke" />; })}
  </g>
));
/** A thin radio arc from a to b. `t` 0..1 = where the pulse is; `end` < 1 = it dies there. A dotted path stays faintly behind it. */
export const RadioArc: React.FC<{a: [number, number]; b: [number, number]; t: number; k?: number; lift?: number; end?: number}> = ({a, b, t, k = 1, lift = 120, end = 1}) => {
  if (k <= 0.01 || t <= 0) return null;
  const m: [number, number] = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - lift];
  const at = (u: number): [number, number] => [(1 - u) ** 2 * a[0] + 2 * u * (1 - u) * m[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * m[1] + u * u * b[1]];
  const path = (u0: number, u1: number) => Array.from({length: 25}, (_, i) => { const p = at(u0 + ((u1 - u0) * i) / 24); return `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`; }).join('');
  const u = Math.min(t, 1) * end, tail = Math.max(0, u - 0.3), p = at(u);
  return (
    <g fill="none" strokeLinecap="round" opacity={k}>
      <path d={path(0, u)} stroke={C4.ink} strokeWidth={13} opacity={0.72} />
      <path d={path(0, u)} stroke="#FFFFFF" strokeWidth={5} strokeDasharray="1 13" />
      <path d={path(tail, u)} stroke={COLORS.white} strokeWidth={7} />
      {t < 1 ? <><circle cx={p[0]} cy={p[1]} r={15} fill="#FFFFFF" opacity={0.35} /><circle cx={p[0]} cy={p[1]} r={7.5} fill="#FFFFFF" /></> : null}
    </g>
  );
};
/** rings opening at a unit: speaking (from the Captain) or a message that has arrived */
export const Rings: React.FC<{f: number; x: number; y: number; from: number; to: number; r?: number; every?: number}> = ({f, x, y, from, to, r = 58, every = 14}) => (
  <g fill="none">
    {Array.from({length: Math.ceil((to - from) / every)}, (_, i) => { const t = (f - from - i * every) / 20; return t <= 0 || t >= 1 ? null : <g key={i} opacity={(1 - t) * Math.min(1, t * 6)}><circle cx={x} cy={y} r={12 + r * t} stroke={C4.ink} strokeWidth={8} opacity={0.4} /><circle cx={x} cy={y} r={12 + r * t} stroke="#FFFFFF" strokeWidth={4.5} /></g>; })}
  </g>
);
