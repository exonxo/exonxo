import React from 'react';
import {RiderLook} from '../looks';
import {V} from '../parts/geom';
import {mix} from '../parts/color';

/**
 * Ep09 trouser prints, drawn straight onto a limb so the print follows the leg in every view.
 *
 *   tiger   = real tiger stripes: each one starts broad at an edge of the leg (it wraps round from the back),
 *             slants down toward the middle and tapers to a point; some fork, some break into an island, none
 *             repeats. Every `accentEvery`-th stripe can take the look's accent colour.
 *   leopard = open rosettes (two or three dark arcs round a deeper-tan centre) with small solid spots between.
 *
 * A limb segment runs a → b with full widths wa / wb. The print is generated in the leg's own (u, v) space
 * (u −1…1 across, v 0…1 along) from a hash, so it is a pure function of the seed: no tile, no randomness.
 * The caller supplies a clip (the limb's own shape); `<Print>` below builds a capsule clip itself.
 */
const h1 = (seed: number, i: number) => {
  const x = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const n2 = (v: number) => v.toFixed(2);

type Seg = {a: V; b: V; wa: number; wb: number};
const mapper = ({a, b, wa, wb}: Seg) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  const ax = dx / L;
  const ay = dy / L;
  // across = along rotated +90° (so u = +1 is the limb's left when looking a → b)
  const nx = -ay;
  const ny = ax;
  const P = (u: number, v: number) => {
    const hw = (wa + (wb - wa) * Math.max(0, Math.min(1, v))) / 2;
    return `${n2(a[0] + ax * v * L + nx * u * hw)} ${n2(a[1] + ay * v * L + ny * u * hw)}`;
  };
  return {P, L, hw: (wa + wb) / 4};
};

export type PrintPaths = {main: string; accent: string; ring: string; ringW: number; spot: string};

/** Tiger stripes for one segment. `pitch` = centre-to-centre distance of stripes along the leg, cm. */
export const tigerPaths = (seg: Seg, seed: number, accentEvery = 0, pitch = 5.2): PrintPaths => {
  const {P, L, hw} = mapper(seg);
  const n = Math.max(2, Math.round(L / pitch));
  let main = '';
  let accent = '';
  for (let i = -1; i <= n; i++) {
    for (const side of [-1, 1]) {
      const k = i * 2 + (side > 0 ? 1 : 0);
      const r = (j: number) => h1(seed + side * 3.7, k * 7 + j);
      // the two sides are staggered by half a pitch so stripes interleave down the middle
      const v0 = (i + (side > 0 ? 0.5 : 0) + 0.5 + (r(0) - 0.5) * 0.5) / n;
      const t0 = (1.5 + r(1) * 1.5) / L; // thickness at the edge, in v
      const reach = -0.28 + r(2) * 0.72; // where the tip ends in u·side (−: crosses the centre line)
      const slant = (2.2 + r(3) * 2.6) / L; // the tip sits lower than the root
      const wav = (r(4) - 0.5) * 1.6 / L;
      const tipU = side * -reach;
      const tipV = v0 + slant;
      const midU = side * 0.42;
      const broken = r(5) > 0.7 && reach < 0.25;
      const endU = broken ? side * 0.34 : tipU;
      const endV = broken ? v0 + slant * 0.55 : tipV;
      const d =
        `M ${P(side * 1.25, v0 - t0 * 0.55)} ` +
        `C ${P(side * 0.9, v0 - t0 * 0.5 + wav)} ${P(midU, v0 + slant * 0.3 - t0 * 0.34 + wav)} ${P(endU, endV)} ` +
        `C ${P(midU, v0 + slant * 0.52 + t0 * 0.3 + wav)} ${P(side * 0.9, v0 + t0 * 0.62 + wav * 0.6)} ${P(side * 1.25, v0 + t0 * 0.55)} Z `;
      let extra = '';
      if (broken) {
        // the stripe breaks: a lens-shaped island carries on toward the tip
        const iu0 = side * 0.2;
        const iv0 = v0 + slant * 0.66;
        extra += `M ${P(iu0, iv0)} C ${P(side * 0.02, iv0 - t0 * 0.2)} ${P(tipU + side * 0.12, tipV - t0 * 0.24)} ${P(tipU, tipV + t0 * 0.06)} C ${P(tipU + side * 0.14, tipV + t0 * 0.2)} ${P(side * 0.04, iv0 + t0 * 0.3)} ${P(iu0, iv0)} Z `;
      } else if (r(6) > 0.62) {
        // a fork: a thin second tine leaves the stripe half way and runs under it
        const fu = side * 0.56;
        const fv = v0 + slant * 0.3 + t0 * 0.2;
        extra += `M ${P(fu, fv - t0 * 0.12)} C ${P(side * 0.34, fv + t0 * 0.36)} ${P(side * 0.14, fv + t0 * 0.8)} ${P(side * (0.02 - r(7) * 0.2), fv + t0 * 1.15 + slant * 0.3)} C ${P(side * 0.2, fv + t0 * 1.0)} ${P(side * 0.4, fv + t0 * 0.74)} ${P(fu + side * 0.12, fv + t0 * 0.3)} Z `;
      }
      if (accentEvery > 0 && ((k % accentEvery) + accentEvery) % accentEvery === 1) accent += d + extra;
      else main += d + extra;
    }
    // now and then a short dash floats on the centre line between two stripes
    if (h1(seed, i * 13 + 5) > 0.66) {
      const v = (i + 0.95) / n;
      const u = (h1(seed, i * 13 + 6) - 0.5) * 0.3;
      const l = (1.1 + h1(seed, i * 13 + 7) * 1.2) / hw / 2;
      const t = 0.42 / L;
      main += `M ${P(u - l, v - t * 0.6)} C ${P(u - l * 0.3, v - t * 1.5)} ${P(u + l * 0.4, v + t * 0.4)} ${P(u + l, v + t * 1.2)} C ${P(u + l * 0.3, v + t * 1.9)} ${P(u - l * 0.5, v + t * 0.9)} ${P(u - l, v - t * 0.6)} Z `;
    }
  }
  return {main, accent, ring: '', ringW: 0, spot: ''};
};

/** Leopard rosettes for one segment. `pitch` = rosette spacing, cm. */
export const leopardPaths = (seg: Seg, seed: number, pitch = 4.3): PrintPaths => {
  const {P, L, hw} = mapper(seg);
  const rows = Math.max(2, Math.round(L / pitch));
  const cols = Math.max(2, Math.round((hw * 2) / pitch) + 1);
  let ring = '';
  let spot = '';
  let main = '';
  for (let i = -1; i <= rows; i++) {
    for (let c = 0; c < cols; c++) {
      const k = i * 17 + c * 5;
      const r = (j: number) => h1(seed, k * 3 + j);
      const u0 = cols === 1 ? 0 : -1 + (2 * (c + (i % 2 ? 0.5 : 0) + (r(0) - 0.5) * 0.5)) / (cols - 0.5);
      const v0 = (i + 0.5 + (r(1) - 0.5) * 0.6) / rows;
      const rad = 1.05 + r(2) * 0.6; // cm
      const ru = rad / hw;
      const rv = (rad * (0.85 + r(3) * 0.4)) / L;
      const rot = r(4) * Math.PI * 2;
      const at = (ang: number, kk = 1) => P(u0 + Math.cos(ang) * ru * kk, v0 + Math.sin(ang) * rv * kk);
      // deeper centre
      spot += `M ${at(rot, 0.62)} C ${at(rot + 0.9, 0.86)} ${at(rot + 2.2, 0.86)} ${at(rot + 3.14, 0.62)} C ${at(rot + 4.0, 0.86)} ${at(rot + 5.4, 0.86)} ${at(rot, 0.62)} Z `;
      // two or three arcs round it, with gaps
      const arcs = r(5) > 0.45 ? 3 : 2;
      for (let q = 0; q < arcs; q++) {
        const a0 = rot + (q * Math.PI * 2) / arcs + 0.25;
        const span = (Math.PI * 2) / arcs - 0.75 - r(6 + q) * 0.3;
        ring += `M ${at(a0)} C ${at(a0 + span * 0.33, 1.16)} ${at(a0 + span * 0.66, 1.16)} ${at(a0 + span)} `;
      }
      // a small solid spot in the gap between rosettes
      if (r(9) > 0.4) {
        const su = u0 + (0.5 + r(10) * 0.2) * (2 / cols) * (r(11) > 0.5 ? 1 : -1);
        const sv = v0 + (0.45 + r(12) * 0.15) / rows;
        const sr = 0.34 + r(13) * 0.26;
        const q = (ang: number) => P(su + (Math.cos(ang) * sr) / hw, sv + (Math.sin(ang) * sr * 1.2) / L);
        main += `M ${q(0)} C ${q(0.9)} ${q(2.2)} ${q(3.14)} C ${q(4)} ${q(5.4)} ${q(0)} Z `;
      }
    }
  }
  return {main, accent: '', ring, ringW: 0.62, spot};
};

export const printPaths = (look: RiderLook, seg: Seg, seed: number, scale = 1): PrintPaths | null => {
  const pp = look.pantsPattern;
  if (!pp) return null;
  return pp.kind === 'leopard' ? leopardPaths(seg, seed, 4.3 * scale) : tigerPaths(seg, seed, pp.accentEvery ?? 0, 5.2 * scale);
};

/** The deeper centre colour of a leopard rosette on a base cloth. */
export const rosetteCore = (base: string) => mix(base, '#6A3F1C', 0.5);

/**
 * The print on one limb segment, clipped to the segment's own capsule (or to `clip`, an existing clipPath id).
 * `tone` re-tints the colours (far limb, night); `scale` enlarges the motif for small views; `under` first repaints
 * the segment in the cloth colour, so a segment drawn later cleanly overlaps the print of the one before it.
 */
export const Print: React.FC<{look: RiderLook; a: V; b: V; wa: number; wb?: number; seed: number; id: string; clip?: string; tone?: (c: string) => string; scale?: number; opacity?: number; under?: boolean}> = ({look, a, b, wa, wb = wa, seed, id, clip, tone = (c) => c, scale = 1, opacity = 1, under = false}) => {
  const pp = look.pantsPattern;
  if (!pp) return null;
  const p = printPaths(look, {a, b, wa, wb}, seed, scale);
  if (!p) return null;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L;
  const ny = dx / L;
  const quad = `${n2(a[0] + (nx * wa) / 2)},${n2(a[1] + (ny * wa) / 2)} ${n2(b[0] + (nx * wb) / 2)},${n2(b[1] + (ny * wb) / 2)} ${n2(b[0] - (nx * wb) / 2)},${n2(b[1] - (ny * wb) / 2)} ${n2(a[0] - (nx * wa) / 2)},${n2(a[1] - (ny * wa) / 2)}`;
  return (
    <g stroke="none" opacity={opacity}>
      {!clip && (
        <defs>
          <clipPath id={id}>
            <circle cx={a[0]} cy={a[1]} r={wa / 2} />
            <circle cx={b[0]} cy={b[1]} r={wb / 2} />
            <polygon points={quad} />
          </clipPath>
        </defs>
      )}
      <g clipPath={`url(#${clip ?? id})`}>
        {under && <rect x={Math.min(a[0], b[0]) - wa} y={Math.min(a[1], b[1]) - wa} width={Math.abs(dx) + 2 * wa} height={Math.abs(dy) + 2 * wa} fill={tone(look.pants)} />}
        {p.spot && <path d={p.spot} fill={tone(rosetteCore(look.pants))} />}
        {p.ring && <path d={p.ring} fill="none" stroke={tone(pp.stripe)} strokeWidth={p.ringW * scale} strokeLinecap="round" />}
        {p.main && <path d={p.main} fill={tone(pp.stripe)} />}
        {p.accent && pp.accent && <path d={p.accent} fill={tone(pp.accent)} />}
      </g>
    </g>
  );
};
