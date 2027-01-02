import React from 'react';
import type {P3} from '../../signals/cam';
import {a3, cross3, m3, n3, s3} from '../../signals/cam';
import {Glow, INK} from '../ink';
import {box, gridMesh, lathe, loftX, merge, Mesh, pipe3, prism, Sec} from './mesh';
import {flat, Mark, Mat, matte, metal, Part, ring3, Seg, SteerAxis} from './Model';
import {BLACK_PLASTIC, pair, SATIN} from './parts';

/**
 * Building blocks shared by the crew bikes' solid models (cb350rs3d, classic3d, himalayan3d, xpulse3d).
 * World = the rear rig's: cm, +x rider's right, +y down, +z forward, origin under the rear axle.
 * Side-view numbers (bikes/*.tsx) map straight in: side x = z here, side y = y here.
 */
export const CHROME: Mat = metal('#6F757D', '#C4C9CF', '#F4F6F8');
export const ALLOY: Mat = metal('#5A5F66', '#9EA3A9', '#DDE0E4');
export const STEEL: Mat = metal('#3A3D43', '#7E848B', '#C4C9CF');
const rad = (d: number) => (d * Math.PI) / 180;

export type ForkFn = (l: number, o?: number, x?: number) => P3;
/** fork frame: l cm up the steering axis from the front axle, o cm forward, x across */
export const forkOf = (WB: number, FR: number, rakeDeg: number): {fp: ForkFn; axis: SteerAxis; up: P3} => {
  const r = rad(rakeDeg);
  const fp: ForkFn = (l, o = 0, x = 0) => [x, -FR - Math.cos(r) * l - Math.sin(r) * o, WB - Math.sin(r) * l + Math.cos(r) * o];
  return {fp, axis: {o: fp(0, -5), d: [0, -Math.cos(r), -Math.sin(r)]}, up: [0, -Math.cos(r), -Math.sin(r)]};
};

/** point list on a side-view outline pushed out to the surface of a loft (tank graphics, knee pads) */
export const flank = (secs: Sec[], pts: [number, number][], side: 1 | -1, off = 0.25): P3[] => pts.map(([z, y]) => [side * (loftX(secs, z, y) + off), y, z]);

const F: {seg: Seg; steer: boolean} = {seg: 'front', steer: true};

/** Telescopic fork, both legs. Conventional: fat lower slider on the axle, bright stanchion above, optional rubber gaiter. */
export const teleFork = (o: {
  fp: ForkFn; x: number; up: P3;
  /** slider (unsprung): from / to along the axis, radius */
  lower: [number, number, number]; lowerMat: Mat;
  /** stanchion / upper tube */
  upper: [number, number, number]; upperMat: Mat;
  gaiter?: [number, number, number];
  /** yoke heights along the axis, half width, material */
  yokes: [number, number]; yokeMat?: Mat; yokeHalf?: number;
  /** upside-down: the fat tube is the sprung one */
  reflector?: boolean;
}): Part[] => {
  const {fp, x} = o;
  const P: Part[] = [];
  P.push(...pair({...F, id: 'forkLo', unsprung: true, mesh: pipe3([fp(o.lower[0], 0, x), fp(o.lower[1], 0, x)], o.lower[2], 1, 14), mat: o.lowerMat, edge: 0.6, at: fp((o.lower[0] + o.lower[1]) / 2, 3, x),
    marks: [{pts: ring3(fp(0, 0, x + o.lower[2] + 0.1), [1, 0, 0], 1.5, 12), n: [1, 0, 0], fill: '#A6AAB0', c: INK, w: 0.4}, ...(o.reflector ? [{pts: [fp(18, 1, x + o.lower[2] + 0.1), fp(23, 1, x + o.lower[2] + 0.1), fp(23, -1, x + o.lower[2] + 0.1), fp(18, -1, x + o.lower[2] + 0.1)], n: [1, 0, 0] as P3, fill: '#E0892A', c: INK, w: 0.3}] : [])]}));
  P.push(...pair({...F, id: 'forkUp', mesh: pipe3([fp(o.upper[0], 0, x), fp(o.upper[1], 0, x)], o.upper[2], 1, 14), mat: o.upperMat, edge: 0.6}));
  if (o.gaiter) {
    const [g0, g1, gr] = o.gaiter;
    const n = Math.round((g1 - g0) / 2.2);
    const prof: [number, number][] = [];
    for (let i = 0; i <= n * 2; i++) prof.push([g0 + ((g1 - g0) * i) / (n * 2), gr * (i % 2 ? 1 : 0.8)]);
    P.push(...pair({...F, id: 'gaiter', bias: 0.6, mesh: {...lathe(fp(0, 0, x), o.up, prof, 14), smooth: true}, mat: matte('#0F1012', '#1E2023', '#3A3D43'), edge: 0.55,
      marks: Array.from({length: n}, (_, i): Mark => ({pts: ring3(fp(g0 + ((g1 - g0) * (i + 0.5)) / n, 0, x), o.up, gr + 0.05, 14), round: true, c: '#4A4D53', w: 0.35, o: 0.8}))}));
  }
  const yh = o.yokeHalf ?? x + 3.4;
  const ym = o.yokeMat ?? SATIN;
  P.push({...F, id: 'yokeLo', mesh: box(fp(o.yokes[0] - 1.6, -4.5, -yh), fp(o.yokes[0] + 1.6, 3.4, yh)), mat: ym, edge: 0.6});
  P.push({...F, id: 'yokeUp', mesh: box(fp(o.yokes[1] - 1.3, -5.5, -yh), fp(o.yokes[1] + 1.3, 3.4, yh)), mat: ym, edge: 0.6, marks: [x, -x].map((q) => ({pts: ring3(fp(o.yokes[1] + 1.4, 0, q), o.up, o.upper[2] + 0.3, 14), n: [0, -1, 0] as P3, fill: '#3B3F45', c: INK, w: 0.4})).concat([{pts: ring3(fp(o.yokes[1] + 1.4, -1, 0), o.up, 1.8, 12), n: [0, -1, 0] as P3, fill: '#8A9098', c: INK, w: 0.4}])});
  return P;
};

/** Mudguard wrapped round a wheel: angles in deg (0 = forward, 90 = straight up), R = inner radius, w = half width. */
export const arcFender = (o: {id: string; axle: P3; R: number; a0: number; a1: number; w: number; th?: number; mat: Mat; seg: Seg; steer?: boolean; unsprung?: boolean; bias?: number; /** valance depth at the sides */ skirt?: number; stripe?: string; step?: number}): Part => {
  const n = Math.max(5, Math.round(Math.abs(o.a1 - o.a0) / (o.step ?? 9)));
  const th = o.th ?? 1.1;
  const sk = o.skirt ?? 2.4;
  const rows: P3[][] = [];
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    const t = rad(o.a0 + (o.a1 - o.a0) * k);
    const end = Math.min(1, Math.min(k, 1 - k) * 5 + 0.45);
    rows.push(Array.from({length: 14}, (_, j) => {
      const q = (j / 14) * Math.PI * 2;
      const c = Math.cos(q);
      const R = o.R + (Math.sin(q) < 0 ? th : 0) + sk - sk * c * c * c * c - (1 - end) * 0;
      return [o.axle[0] + o.w * end * c, o.axle[1] - R * Math.sin(t), o.axle[2] + R * Math.cos(t)] as P3;
    }));
  }
  const line = (x: number): Mark => ({pts: Array.from({length: n + 1}, (_, i) => { const t = rad(o.a0 + ((o.a1 - o.a0) * i) / n); const R = o.R + th + sk * (1 - Math.pow(x / o.w, 4)) + 0.15; return [o.axle[0] + x, o.axle[1] - R * Math.sin(t), o.axle[2] + R * Math.cos(t)] as P3; }).slice(1, -1), open: true, round: true, c: o.stripe, w: 0.55});
  return {id: o.id, seg: o.seg, steer: o.steer, unsprung: o.unsprung, bias: o.bias ?? 1, mat: o.mat, edge: 0.75, mesh: gridMesh(rows), marks: o.stripe ? [line(-o.w * 0.5), line(o.w * 0.5)] : undefined};
};

export type LampStyle = 'led' | 'classic' | 'halo';
/** Round headlamp facing forward at `c`: bucket, bright ring, lens. */
export const roundLamp = (o: {c: P3; r: number; depth?: number; bucket: Mat; ring?: string; on: boolean; style?: LampStyle; seg?: Seg; steer?: boolean; glow?: boolean}): Part[] => {
  const {c, r, on} = o;
  const d = o.depth ?? 10;
  const seg = o.seg ?? 'front';
  const steer = o.steer ?? true;
  const Lz = c[2] + d * 0.5;
  const N: P3 = [0, 0, 1];
  const q = (x: number, y: number, dz = 0.3): P3 => [c[0] + x, c[1] + y, Lz + dz];
  const st = o.style ?? 'led';
  const lens: Mark[] = [
    {pts: ring3([c[0], c[1], Lz], N, r, 36), n: N, round: true, fill: o.ring ?? '#2A2E35', c: INK, w: 0.6},
    {pts: ring3([c[0], c[1], Lz + 0.2], N, r * 0.86, 36), n: N, round: true, fill: on ? '#F2DDA2' : '#39424D', c: INK, w: 0.4},
    {pts: ring3([c[0], c[1], Lz + 0.25], N, r * 0.78, 20, 200, 340), n: N, fill: on ? '#FFF1C4' : '#55616E', o: 0.9},
  ];
  if (st === 'classic') {
    for (let i = -3; i <= 3; i++) lens.push({pts: [q(i * r * 0.2, -r * 0.74 * Math.sqrt(1 - (i * 0.22) ** 2)), q(i * r * 0.2, r * 0.74 * Math.sqrt(1 - (i * 0.22) ** 2))], n: N, open: true, c: on ? '#E3CE95' : '#6D7986', w: 0.35});
    lens.push({pts: ring3(q(0, 0, 0.35), N, r * 0.3, 18), n: N, round: true, fill: on ? '#FFFFFF' : '#252C35', c: on ? '#C9B06C' : INK, w: 0.4});
  } else {
    // LED: split reflector with a bright bar, ring-shaped day light
    lens.push({pts: [q(-r * 0.74, 0), q(r * 0.74, 0)], n: N, open: true, c: on ? '#A98A45' : '#1D232B', w: r * 0.24});
    lens.push({pts: [q(-r * 0.7, 0, 0.35), q(r * 0.7, 0, 0.35)], n: N, open: true, c: on ? '#FFFFFF' : '#C9D2DC', w: r * 0.11});
    for (const s of [-1, 1]) lens.push({pts: ring3(q(0, s * r * 0.42, 0.35), N, r * 0.2, 14), n: N, round: true, fill: on ? '#FFFFFF' : '#1D232B', c: on ? '#C9B06C' : INK, w: 0.4});
    if (st === 'halo') lens.push({pts: ring3(q(0, 0, 0.4), N, r * 0.8, 30), n: N, round: true, c: on ? '#FFFFFF' : '#C9D2DC', w: r * 0.07});
  }
  lens.push({pts: [q(-r * 0.56, -r * 0.5, 0.5), q(-r * 0.32, -r * 0.7, 0.5)], n: N, open: true, c: '#FFFFFF', w: 0.7, o: 0.8});
  return [
    {id: 'lampBucket', seg, steer, bias: 4, mesh: lathe([c[0], c[1], c[2]], [0, 0, 1], [[-d, 0.2], [-d * 0.94, r * 0.5], [-d * 0.64, r * 0.84], [-d * 0.1, r], [d * 0.34, r * 1.02], [d * 0.48, r * 0.98]], 40), mat: o.bucket, edge: 0.95},
    {id: 'lampLens', seg, steer, bias: 12, at: [c[0], c[1], Lz], marks: lens, draw: (v) => { const p = v.cam.p([c[0], c[1], Lz + 2]); return on && o.glow !== false && v.eye[2] > Lz ? <Glow cx={p[0]} cy={p[1]} r={r * 2.7} color="#FFF3C4" o={0.4} /> : null; }},
    {id: 'lampRing', seg, steer, bias: 13, at: [c[0], c[1], Lz], marks: [{pts: ring3([c[0], c[1], Lz + 0.6], N, r + 0.1, 24, 100, 200), n: N, open: true, round: true, c: '#E4E7EB', w: 0.5}]},
  ];
};

/** Round "bullet" indicator on a stalk, pointing along x from `a` to `b`: amber lens front and back. */
export const bulletInd = (id: string, a: P3, b: P3, on: boolean, seg: Seg, steer = false, body: Mat = BLACK_PLASTIC, r = 1.9): Part[] => {
  const col = on ? '#FFE07A' : '#C8812C';
  const lens = (dz: number): Mark => ({pts: ring3([b[0], b[1], b[2] + dz], [0, 0, 1], r * 0.8, 12), n: [0, 0, Math.sign(dz)], round: true, fill: col, c: INK, w: 0.3});
  return [
    {id: id + 's', seg, steer, mesh: pipe3([a, b], 0.6, 1, 6), mat: BLACK_PLASTIC, edge: 0.35},
    {id, seg, steer, bias: 0.5, mesh: lathe([b[0], b[1], b[2] - r * 1.1], [0, 0, 1], [[0, r * 0.5], [r * 0.4, r * 0.95], [r * 1.1, r], [r * 1.8, r * 0.95], [r * 2.2, r * 0.5]], 14), mat: body, edge: 0.5, marks: [lens(r * 1.15), lens(-r * 1.15)],
      draw: on ? (v, tf) => { const p = v.cam.p(tf(b)); return <Glow cx={p[0]} cy={p[1]} r={11} color="#FFA51F" o={0.8} />; } : undefined},
  ];
};

/** Air-cooled single: finned barrel + head, standing on `o` = [z, y] and leaning `tilt` deg forward. */
export const finnedSingle = (o: {o: [number, number]; tilt: number; hx: number; hz: number; h: number; fins: number; over?: number; headH?: number; body?: string; fin?: Mat; edge?: string; head?: Mat; seg?: Seg}): Part[] => {
  const t = rad(o.tilt);
  const [oz, oy] = o.o;
  const cy = (z: number, y: number, x: number): P3 => { const u = z - oz, v = y - oy; return [x, oy + v * Math.cos(t) + u * Math.sin(t), oz + u * Math.cos(t) - v * Math.sin(t)]; };
  const slab = (x: number, y0: number, y1: number, z0: number, z1: number): Mesh => { const b = box([-x, y0, z0], [x, y1, z1]); return {...b, v: b.v.map((p) => cy(p[2], p[1], p[0]))}; };
  const seg = o.seg ?? 'mid';
  const ov = o.over ?? 2.2;
  const hh = o.headH ?? 7;
  const fin = o.fin ?? {fill: '#1B1C1F', tones: [{k: 'd' as const, lo: 0.4, fill: '#2A2C31'}, {k: 'd' as const, lo: 0.86, fill: '#4A4E55'}]};
  const ec = o.edge ?? '#8D9298';
  const at: P3 = cy(oz, oy - o.h / 2, 0);
  const P: Part[] = [{id: 'barrel', seg, at, mesh: slab(o.hx, oy - o.h, oy, oz - o.hz, oz + o.hz), mat: flat(o.body ?? '#0C0D0E'), edge: 0.5}];
  const step = (o.h - hh - 2) / o.fins;
  for (let i = 0; i < o.fins; i++) {
    const y = oy - 2.4 - i * step;
    P.push({id: 'fin' + i, seg, at, bias: 0.1 * (i + 1), edge: 0.32, mat: fin, mesh: slab(o.hx + ov, y - 0.6, y + 0.6, oz - o.hz - ov, oz + o.hz + ov), marks: [
      {pts: [cy(oz + o.hz + ov + 0.05, y - 0.2, -o.hx - ov + 0.2), cy(oz + o.hz + ov + 0.05, y - 0.2, o.hx + ov - 0.2)], n: [0, 0, 1], open: true, c: ec, w: 0.4},
      ...[1, -1].map((s): Mark => ({pts: [cy(oz - o.hz - ov + 0.2, y - 0.2, s * (o.hx + ov + 0.05)), cy(oz + o.hz + ov - 0.2, y - 0.2, s * (o.hx + ov + 0.05))], n: [s, 0, 0], open: true, c: ec, w: 0.4})),
    ]});
  }
  const y0 = oy - o.h - 1.4, y1 = oy - o.h + hh;
  P.push({id: 'head', seg, at, bias: 1, edge: 0.6, mat: o.head ?? matte('#1D1F22', '#303338', '#5E636A'), mesh: slab(o.hx + ov - 0.8, y0, y1, oz - o.hz - ov + 0.4, oz + o.hz + ov - 0.4), marks: [y0 + hh * 0.36, y0 + hh * 0.66].flatMap((y): Mark[] => [
    ...[1, -1].map((s): Mark => ({pts: [cy(oz - o.hz - ov + 0.8, y, s * (o.hx + ov - 0.7)), cy(oz + o.hz + ov - 0.8, y, s * (o.hx + ov - 0.7))], n: [s, 0, 0], open: true, c: ec, w: 0.4})),
    {pts: [cy(oz + o.hz + ov - 0.3, y, -o.hx - ov + 1.2), cy(oz + o.hz + ov - 0.3, y, o.hx + ov - 1.2)], n: [0, 0, 1], open: true, c: ec, w: 0.4},
  ])});
  // spark plug lead on the right
  P.push({id: 'plug', seg, bias: 3, mesh: pipe3([cy(oz + 2, y0 + 2, o.hx + ov - 1), cy(oz + 3, y0 - 1, o.hx + ov + 2.4), cy(oz - 4, y0 - 5, o.hx - 2)], 0.7, 3, 6), mat: flat('#1A1B1D'), edge: 0.35});
  return P;
};

/** Round engine cover on one side of the crankcase (clutch / generator). */
export const roundCover = (id: string, side: 1 | -1, x: number, c: [number, number], r: number, mat: Mat, bolts = 6, depth = 3.2, boltC = '#8D9298'): Part => ({
  id, seg: 'mid', bias: 2, mesh: lathe([side * x, c[1], c[0]], [side, 0, 0], [[0, r], [depth * 0.5, r * 0.98], [depth * 0.8, r * 0.82], [depth * 0.92, r * 0.6], [depth, r * 0.56], [depth + 0.1, 0.2]], 34), mat, edge: 0.6,
  marks: [
    {pts: ring3([side * (x + depth + 0.15), c[1], c[0]], [side, 0, 0], r * 0.56, 22), n: [side, 0, 0], round: true, c: '#0D0D0D', w: 0.4},
    ...Array.from({length: bolts}, (_, i): Mark => { const a = rad((360 / bolts) * i + 20); return {pts: ring3([side * (x + depth * 0.62), c[1] - r * 0.88 * Math.sin(a), c[0] + r * 0.88 * Math.cos(a)], [side, 0, 0], 0.55, 8), n: [side, 0, 0], fill: boltC, c: INK, w: 0.25}; }),
  ],
});

/** Crankcase block cut from the side outline, with a slightly smaller raised face each side. */
export const crankcase = (poly: [number, number][], hx: number, mat: Mat, side: Mat, bolts: [number, number][] = []): Part[] => {
  const c = poly.reduce((a, p) => [a[0] + p[0] / poly.length, a[1] + p[1] / poly.length], [0, 0]);
  return [
    {id: 'case', seg: 'mid', mesh: prism(poly, -hx, hx), mat, edge: 0.8, at: [0, c[1], c[0]], bias: -2},
    ...pair({id: 'caseSide', seg: 'mid', mesh: prism(poly.map(([z, y]) => [c[0] + (z - c[0]) * 0.94, c[1] + (y - c[1]) * 0.94] as [number, number]), hx, hx + 2, 1), mat: side, edge: 0.5, marks: bolts.map(([z, y]) => ({pts: ring3([hx + 2.05, y, z], [1, 0, 0], 0.7, 9), n: [1, 0, 0] as P3, fill: '#8D9298', c: INK, w: 0.25}))}),
  ];
};

/** Silencer (or any turned body) along the line a → b; prof = [cm from a, radius][]. */
export const canAlong = (id: string, a: P3, b: P3, prof: [number, number][], mat: Mat, seg: Seg, o: {bias?: number; at?: P3; marks?: (pt: (u: number, ang: number, R: number) => P3, ax: P3, radial: (ang: number) => P3) => Mark[]; edge?: number} = {}): Part => {
  const ax = n3(s3(b, a));
  const up = n3(cross3([1, 0, 0], ax));
  const pt = (u: number, ang: number, R: number): P3 => { const t = rad(ang); return a3(a3(a, m3(ax, u)), a3([R * Math.cos(t), 0, 0], m3(up, -R * Math.sin(t)))); };
  const radial = (ang: number): P3 => s3(pt(0, ang, 1), a);
  return {id, seg, bias: o.bias, at: o.at, mesh: lathe(a, ax, prof, 30), mat, edge: o.edge ?? 0.85, marks: o.marks ? o.marks(pt, ax, radial) : undefined};
};
/** Outlet rings for the end of a can made with canAlong. */
export const canOutlet = (pt: (u: number, ang: number, R: number) => P3, ax: P3, u: number, r: number): Mark[] => [
  {pts: ring3(pt(u, 0, 0), ax, r, 22), n: ax, round: true, fill: '#3B3F45', c: INK, w: 0.5},
  {pts: ring3(pt(u + 0.05, 0, 0), ax, r * 0.66, 18), n: ax, round: true, fill: '#050506', c: '#6A6F77', w: 0.4},
];

/** Coil-over shock from top to bottom mount (one side; mirror it with pair()). */
export const coilShock = (id: string, a: P3, b: P3, seg: Seg, spring: Mat, r = 2.5, coils = 8, body: Mat = SATIN, bias = 4): Part[] => {
  const ax = n3(s3(b, a));
  const u = n3(cross3(ax, [1, 0, 0]));
  const w = cross3(ax, u);
  const L = Math.hypot(...s3(b, a));
  const n = coils * 8;
  const helix: P3[] = Array.from({length: n + 1}, (_, i) => { const k = i / n; const t = k * coils * Math.PI * 2; return a3(a3(a, m3(ax, L * (0.14 + 0.72 * k))), a3(m3(u, r * Math.cos(t)), m3(w, r * Math.sin(t)))); });
  return [
    {id: id + 'b', seg, bias, mesh: merge([pipe3([a, a3(a, m3(ax, L * 0.5))], r * 0.62, 1, 10), pipe3([a3(a, m3(ax, L * 0.5)), b], r * 0.36, 1, 8), pipe3([a3(a, m3(ax, L * 0.02)), a3(a, m3(ax, L * 0.14))], r * 1.12, 1, 12), pipe3([a3(a, m3(ax, L * 0.86)), a3(a, m3(ax, L * 0.94))], r * 1.12, 1, 12)]), mat: body, edge: 0.45, at: a3(a, m3(ax, L / 2))},
    {id: id + 'c', seg, bias: bias + 0.4, mesh: pipe3(helix, 0.55, 1, 5), mat: spring, edge: 0.3, at: a3(a, m3(ax, L / 2))},
  ];
};

/** Twin-sided swingarm + chain run + rear sprocket (chain on the left). */
export const swingarm = (o: {poly: [number, number][]; x0: number; x1: number; mat: Mat; RR: number; sprR?: number; front: [number, number]; chainX?: number; guard?: [number, number][]; axleCap?: string}): Part[] => {
  const cx = o.chainX ?? o.x0 - 0.4;
  const sr = o.sprR ?? 9.6;
  const r: {seg: Seg; unsprung: boolean} = {seg: 'rear', unsprung: true};
  const P: Part[] = [
    ...pair({...r, id: 'arm', bias: 3, mesh: prism(o.poly, o.x0, o.x1, 0.7), mat: o.mat, edge: 0.7, marks: [{pts: ring3([o.x1 + 0.1, -o.RR, 0], [1, 0, 0], 2.6, 14), n: [1, 0, 0], fill: '#4A4E55', c: INK, w: 0.4}, {pts: ring3([o.x1 + 0.2, -o.RR, 0], [1, 0, 0], 1.4, 10), n: [1, 0, 0], fill: o.axleCap ?? '#A6AAB0', c: INK, w: 0.3}, {pts: [[o.x1 + 0.1, -o.RR - 1.6, 5], [o.x1 + 0.1, -o.RR - 1.6, 9]], n: [1, 0, 0], open: true, c: '#8C9095', w: 0.5}]}),
    {...r, id: 'sprocket', bias: 1, mesh: lathe([-cx + 0.6, -o.RR, 0], [-1, 0, 0], [[0, sr], [0.8, sr], [0.8, sr * 0.62], [0.4, 0.2]], 36), mat: STEEL, edge: 0.45, marks: [0, 72, 144, 216, 288].map((a) => ({pts: ring3([-cx - 0.3, -o.RR - sr * 0.74 * Math.sin(rad(a)), sr * 0.74 * Math.cos(rad(a))], [-1, 0, 0], 0.6, 8), n: [-1, 0, 0] as P3, fill: '#A6AAB0'}))},
    {...r, id: 'chain', bias: 1.6, at: [-cx, o.front[1], o.front[0] / 2], marks: ([[-o.RR - sr, o.front[1] - 3.4], [-o.RR + sr, o.front[1] + 3.4]] as [number, number][]).flatMap(([y0, y1]): Mark[] => [{pts: [[-cx, y0, 0], [-cx, y1, o.front[0]]], open: true, c: INK, w: 2}, {pts: [[-cx, y0, 0], [-cx, y1, o.front[0]]], open: true, c: '#7A7F86', w: 1.1, dash: '0.9 0.6'}])},
  ];
  if (o.guard) P.push({...r, id: 'chainGuard', bias: 4, mesh: prism(o.guard, -o.x0 + 0.6, -o.x1 - 0.2, 0.5), mat: BLACK_PLASTIC, edge: 0.45});
  return P;
};

/** Blank number plate hanging from `top`, leaning back: w wide, h tall, dz how far its foot swings rearward. */
export const blankPlate = (top: P3, w: number, h: number, dz: number, seg: Seg = 'near', colour = '#E9E7E0'): Part[] => {
  const pl = (x: number, v: number, off = 0): P3 => [top[0] + x, top[1] + v * h, top[2] - v * dz - off];
  const nn = n3([0, -dz, -h]);
  const hw = w / 2;
  return [
    {id: 'plate', seg, bias: 5, at: pl(0, 0.5, 3), mesh: {v: [pl(-hw, 0), pl(hw, 0), pl(hw, 1), pl(-hw, 1), pl(-hw, 0, -0.6), pl(hw, 0, -0.6), pl(hw, 1, -0.6), pl(-hw, 1, -0.6)], f: [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], smooth: false}, mat: flat(colour), edge: 0.7, marks: [
      {pts: [pl(-hw + 0.8, 0.1, 0.1), pl(hw - 0.8, 0.1, 0.1), pl(hw - 0.8, 0.9, 0.1), pl(-hw + 0.8, 0.9, 0.1)], n: nn, c: '#B9B5AA', w: 0.45},
      ...[-hw * 0.66, hw * 0.66].map((x): Mark => ({pts: ring3(pl(x, 0.2, 0.2), nn, 0.5, 8), n: nn, fill: '#8C9095'})),
    ]},
    {id: 'plateLamp', seg, bias: 6, mesh: box([top[0] - 2.4, top[1] - 2, top[2]], [top[0] + 2.4, top[1], top[2] + 1.4]), mat: BLACK_PLASTIC, edge: 0.4, marks: [{pts: [[top[0] - 1.6, top[1] - 0.6, top[2] - 0.1], [top[0] + 1.6, top[1] - 0.6, top[2] - 0.1]], n: [0, 0, -1], open: true, c: '#FFF6D8', w: 0.5}]},
  ];
};

/** Footpeg pair with a ribbed rubber top; `x0`/`x1` = inner and outer end. */
export const pegs = (id: string, c: [number, number], x0: number, x1: number, seg: Seg, bias = 12): Part[] =>
  pair({id, seg, bias, mesh: pipe3([[x0, c[1], c[0]], [x1, c[1] - 0.3, c[0] - 0.3]], 1.6, 1, 10), mat: matte('#0E0F10', '#232528', '#454950'), edge: 0.5, marks: [0.25, 0.45, 0.65, 0.85].map((k) => ({pts: [[x0 + (x1 - x0) * k, c[1] - 1.7, c[0] - 1.2], [x0 + (x1 - x0) * k, c[1] - 1.7, c[0] + 1]] as P3[], n: [0, -1, 0] as P3, open: true, c: '#5E636A', w: 0.5}))});

/** Stitch line along a seat loft at height y on both flanks. */
export const seatStitch = (secs: Sec[], pts: [number, number][], colour: string): Mark[] => ([1, -1] as const).map((s): Mark => ({pts: pts.map(([z, y]) => [s * (loftX(secs, z, y) + 0.2), y, z] as P3), n: [s, -0.6, 0], open: true, round: true, c: colour, w: 0.5, dash: '1.2 0.9'}));

/** Hex bolt heads on a flat face at x. */
export const boltsX = (x: number, at: [number, number][], r = 0.6, c = '#A6AAB0'): Mark[] => at.map(([z, y]) => ({pts: ring3([x, y, z], [Math.sign(x) || 1, 0, 0], r, 8), n: [Math.sign(x) || 1, 0, 0] as P3, fill: c, c: INK, w: 0.25}));
