import type {P3} from '../../signals/cam';
import {box, gridMesh, lathe, Mesh, merge, mirrorX, pipe3, prism} from './mesh';
import {flat, Mark, Mat, matte, metal, mirrorPart, Part, ring3, Seg} from './Model';

export const RUBBER: Mat = {fill: '#121214', tones: [{k: 'd', lo: 0.5, fill: '#1C1D20'}, {k: 'd', lo: 0.8, fill: '#2B2D31'}]};
export const SATIN: Mat = matte('#17181B', '#26282C', '#4A4E55');
export const BLACK_PLASTIC: Mat = matte('#101113', '#1D1F22', '#33363B');
export const IRON: Mat = metal('#2A2C30', '#5E636A', '#A9AEB5');
export const DISC: Mat = metal('#4A4E54', '#7E848B', '#C4C9CF');

const rad = (d: number) => (d * Math.PI) / 180;

/** Two or three-part mirrored pair. */
export const pair = (p: Part): Part[] => [{...p, id: p.id + 'R'}, mirrorPart(p, p.id + 'L')];

export type WheelSpec = {
  id: string; z: number; r: number; hw: number; rim: number; seg: Seg; steer?: boolean;
  spokes: 'thin9' | 'y5' | 'ten' | 'wire' | 'split5';
  tread: 'block' | 'road' | 'knobby';
  /** wire wheels: spoke colour */
  wire?: string;
  rimMat: Mat; spokeMat: Mat;
  tape?: string; stripe?: string;
  /** brake disc: side (+1 right, −1 left), radius, petal edge */
  disc: {side: 1 | -1; r: number; petal?: boolean; x: number};
  caliper: {mat: Mat; /** deg, 0 = forward, 90 = up */ at: number};
  hubR?: number;
};

/** Complete wheel. Rim, spokes and hub are clipped to the opening you can really see through. */
export const wheelParts = (s: WheelSpec): Part[] => {
  const o: P3 = [0, -s.r, s.z];
  const X: P3 = [1, 0, 0];
  const at = (x: number, r: number, a: number): P3 => [x, o[1] - r * Math.sin(rad(a)), o[2] + r * Math.cos(rad(a))];
  const {hw, r, rim} = s;
  const tyre = lathe(o, X, [[-hw * 0.72, rim - 0.4], [-hw * 0.96, rim + 1.6], [-hw * 1.04, rim + (r - rim) * 0.45], [-hw * 0.96, r - 2.6], [-hw * 0.66, r - 0.9], [-hw * 0.3, r - 0.12], [0, r], [hw * 0.3, r - 0.12], [hw * 0.66, r - 0.9], [hw * 0.96, r - 2.6], [hw * 1.04, rim + (r - rim) * 0.45], [hw * 0.96, rim + 1.6], [hw * 0.72, rim - 0.4]], 56, true);
  // ---- tread: grooves cut across the crown, sidewall ring and shoulder sipes
  const marks: Mark[] = [];
  const n = s.tread === 'block' ? 30 : s.tread === 'knobby' ? 26 : 22;
  const rx = (x: number) => { const k = Math.abs(x) / hw; return r + 0.12 - (k > 0.3 ? (k - 0.3) * (k - 0.3) * 5.2 : 0) * (k > 0.66 ? 1.25 : 1); };
  for (let i = 0; i < n; i++) {
    const a = (360 / n) * i;
    const nn: P3 = [0, -Math.sin(rad(a)), Math.cos(rad(a))];
    if (s.tread === 'block') {
      for (const q of [-1, 1]) {
        marks.push({pts: [[q * 0.4, 0], [q * hw * 0.34, 4], [q * hw * 0.62, 1.4], [q * hw * 0.98, 5]].map(([x, d]) => at(x, rx(x), a + d + (q > 0 ? 6 : 0))), n: nn, open: true, c: '#050506', w: 0.95});
        marks.push({pts: [at(q * hw * 1.0, r - 3, a + 5), at(q * hw * 1.06, rim + (r - rim) * 0.5, a + 7)], n: [q, 0, 0], open: true, c: '#303237', w: 0.7});
      }
    } else if (s.tread === 'knobby') {
      // square knobs: a groove right across the crown, then a short one each side between the shoulder knobs
      marks.push({pts: [-0.98, -0.6, -0.2, 0.2, 0.6, 0.98].map((k) => at(k * hw, rx(k * hw), a)), n: nn, open: true, c: '#050506', w: 1.5});
      for (const q of [-1, 1]) {
        marks.push({pts: [at(q * hw * 0.42, rx(q * hw * 0.42), a), at(q * hw * 0.42, rx(q * hw * 0.42), a + 360 / n)], n: nn, open: true, c: '#050506', w: 1.1});
        marks.push({pts: [at(q * hw * 1.0, r - 3.4, a + 5), at(q * hw * 1.06, rim + (r - rim) * 0.5, a + 6)], n: [q, 0, 0], open: true, c: '#303237', w: 1});
      }
    } else {
      for (const q of [-1, 1]) marks.push({pts: [[q * 0.6, 0], [q * hw * 0.5, 5], [q * hw * 0.92, 12]].map(([x, d]) => at(x, rx(x), a + d + (q > 0 ? 8 : 0))), n: nn, open: true, round: true, c: '#050506', w: 0.8});
    }
  }
  for (const q of [1, -1]) {
    marks.push({pts: ring3([q * hw * 1.02, o[1], o[2]], X, rim + (r - rim) * 0.52, 48), n: [q, 0, 0], round: true, c: '#34363B', w: 0.5});
    marks.push({pts: ring3([q * hw * 0.98, o[1], o[2]], X, rim + 1.5, 48), n: [q, 0, 0], round: true, c: '#2A2C30', w: 0.45});
  }
  const rimMesh = lathe(o, X, [[-hw * 0.76, rim], [-hw * 0.74, rim - 1.2], [-hw * 0.5, rim - 2.3], [0, rim - 3], [hw * 0.5, rim - 2.3], [hw * 0.74, rim - 1.2], [hw * 0.76, rim], [0, rim - 0.6]], 48, true);
  const hub = s.hubR ?? 4.4;
  const sp: Mesh[] = [];
  const blade = (a0: number, a1: number, w0: number, w1: number, x = 1.15): Mesh => {
    const R0 = hub - 0.6, R1 = rim - 2;
    const c0 = at(0, R0, a0), c1 = at(0, R1, a1);
    const d = Math.hypot(c1[1] - c0[1], c1[2] - c0[2]);
    const nz = -(c1[1] - c0[1]) / d, ny = (c1[2] - c0[2]) / d;
    return prism([[c0[2] + nz * w0, c0[1] + ny * w0], [c1[2] + nz * w1, c1[1] + ny * w1], [c1[2] - nz * w1, c1[1] - ny * w1], [c0[2] - nz * w0, c0[1] - ny * w0]], -x, x);
  };
  if (s.spokes === 'thin9') for (let i = 0; i < 9; i++) sp.push(blade(i * 40, i * 40 + 9, 1.2, 0.95));
  else if (s.spokes === 'ten') for (let i = 0; i < 10; i++) sp.push(blade(i * 36, i * 36, 1.5, 0.8));
  else if (s.spokes === 'split5') for (let i = 0; i < 5; i++) for (const k of [-1, 1]) sp.push(blade(i * 72 + k * 8, i * 72 + k * 11, 1.2, 0.85));
  else if (s.spokes === 'wire') sp.push(blade(0, 0, 0.01, 0.01, 0.01));
  else for (let i = 0; i < 5; i++) { sp.push(blade(i * 72 - 9, i * 72 - 17, 1.5, 1.1)); sp.push(blade(i * 72 + 9, i * 72 + 17, 1.5, 1.1)); }
  // wire wheel: 36 crossed spokes from the hub flanges to the rim well
  const wires = (q: number): Mark[] => s.spokes !== 'wire' ? [] : Array.from({length: 36}, (_, i): Mark => {
    const a = i * 10, k = i % 2 ? 1 : -1, fl = i % 4 < 2 ? 1 : -1;
    return {pts: [at(fl * 3.4, hub + 1, a + k * 34), at(0, rim - 2.6, a)], n: [q, 0, 0], open: true, c: s.wire ?? '#C9CDD2', w: 0.4};
  });
  const holeR = rim - 0.4;
  const tapes = (x: number): Mark[] => {
    const out: Mark[] = [];
    if (s.stripe) out.push({pts: ring3([x, o[1], o[2]], X, rim - 0.7, 48), n: [Math.sign(x), 0, 0], round: true, c: s.stripe, w: 1});
    if (s.tape) for (let g = 0; g < 3; g++) for (let k = 0; k < 5; k++) {
      const a = g * 120 + 18 + k * 6.4;
      out.push({pts: [at(x, rim - 0.2, a), at(x, rim - 0.2, a + 4.4), at(x, rim - 1.6, a + 4.4), at(x, rim - 1.6, a)], n: [Math.sign(x), 0, 0], fill: s.tape});
    }
    return out;
  };
  const inside = (q: 1 | -1): P3[] => ring3([q * hw * 0.8, o[1], o[2]], X, holeR, 36);
  const base = {seg: s.seg, steer: s.steer, unsprung: true};
  const D = s.disc;
  const dx = D.x * D.side;
  const discMesh: Mesh = lathe([dx, o[1], o[2]], X, [[-0.35, D.r - 2.9], [-0.35, D.r], [0.35, D.r], [0.35, D.r - 2.9]], 40, true);
  const holes: Mark[] = [];
  for (const q of [1, -1]) for (let i = 0; i < 18; i++) {
    const c = at(dx + q * 0.4, D.r - (i % 2 ? 1 : 1.9), i * 20);
    holes.push({pts: ring3(c, X, 0.34, 7), n: [q, 0, 0], fill: '#1B1C1F'});
  }
  const carrier: Mesh = merge(Array.from({length: 6}, (_, i) => { const a = i * 60; const p0 = at(0, 3, a), p1 = at(0, D.r - 2.2, a + 10); return pipe3([[dx, p0[1], p0[2]], [dx, p1[1], p1[2]]], 0.8, 1, 6); }));
  const calPoly = (k: number): [number, number][] => [[-5.4, -1.9], [-3.4, 2.7], [3.4, 2.7], [5.4, -1.9], [4, -3], [-4, -3]].map(([u, v]) => {
    const t = rad(s.caliper.at);
    const rr = D.r - 1.2 + v * k;
    return [o[2] + rr * Math.cos(t) - u * k * Math.sin(t), o[1] - rr * Math.sin(t) - u * k * Math.cos(t)];
  });
  const cal: Mesh = prism(calPoly(1), dx - 2.1, dx + 2.1, 0.5);
  const boltsC: Mark[] = [-1, 1].map((k) => { const t = rad(s.caliper.at); const u = k * 2.6; const rr = D.r - 1; return {pts: ring3([dx + D.side * 2.15, o[1] - rr * Math.sin(t) - u * Math.cos(t), o[2] + rr * Math.cos(t) - u * Math.sin(t)], X, 0.75, 10), n: [D.side, 0, 0] as P3, fill: '#15161A', c: '#050506', w: 0.3}; });
  const discParts: Part[] = [
    {...base, id: `${s.id}-carrier`, mesh: carrier, mat: matte('#141518', '#26282C'), edge: 0.35, at: [dx, o[1], o[2]], bias: 0.2},
    {...base, id: `${s.id}-disc`, mesh: discMesh, mat: DISC, edge: 0.4, marks: holes, at: [dx, o[1], o[2]], bias: 0.3},
    {...base, id: `${s.id}-cal`, mesh: cal, mat: s.caliper.mat, edge: 0.5, marks: boltsC, at: [dx, o[1], o[2]], bias: 0.5},
  ];
  return [
    {...base, id: `${s.id}-tyre`, mesh: tyre, mat: RUBBER, edge: 0.95, marks, at: o, bias: -0.4},
    ...([1, -1] as const).flatMap((q): Part[] => [
      {...base, id: `${s.id}-rim${q}`, mesh: rimMesh, mat: s.rimMat, edge: 0.4, marks: tapes(q * hw * 0.78), at: o, bias: -0.2, through: inside(q), faceN: [q, 0, 0]},
      {...base, id: `${s.id}-sp${q}`, mesh: merge(sp), mat: s.spokeMat, edge: 0.4, at: o, bias: -0.1, through: inside(q), faceN: [q, 0, 0]},
      {...base, id: `${s.id}-hub${q}`, mesh: lathe(o, X, [[-5.4, 0.1], [-5.4, 2.4], [-4.6, 3.6], [-2.6, hub], [2.6, hub], [4.6, 3.6], [5.4, 2.4], [5.4, 0.1]], 24), mat: SATIN, edge: 0.45, at: o, bias: -0.05, through: inside(q), faceN: [q, 0, 0], marks: wires(q)},
    ]),
    // the disc sits outboard of the rim on its own side; from the other side it shows only through the wheel
    ...discParts,
  ];
};

/** Ellipsoid mirror head: shell toward the front, glass toward the rider. */
export const mirrorHead = (id: string, c: P3, rx: number, ry: number, mat: Mat, seg: Seg, steer: boolean, boxy = 2.2): Part => {
  const rows = [[-1.2, 0.86], [-0.9, 0.98], [0.4, 1], [1.8, 0.86], [2.8, 0.55], [3.1, 0.2]].map(([dz, k]) =>
    Array.from({length: 28}, (_, j) => {
      const a = (j / 28) * Math.PI * 2;
      const p = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), 2 / boxy);
      return [c[0] + rx * k * p(Math.cos(a)), c[1] + ry * k * p(Math.sin(a)), c[2] + dz] as P3;
    }));
  const face = (k: number): P3[] => Array.from({length: 28}, (_, j) => { const a = (j / 28) * Math.PI * 2; const p = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), 2 / boxy); return [c[0] + rx * k * p(Math.cos(a)), c[1] + ry * k * p(Math.sin(a)), c[2] - 1.25] as P3; });
  const gl: P3[] = [[-0.62, 0.1], [-0.2, -0.62], [0.12, -0.7], [-0.34, 0.5]].map(([x, y]) => [c[0] + rx * x, c[1] + ry * y, c[2] - 1.3]);
  const B: P3 = [0, 0, -1];
  return {id, seg, steer, edge: 0.95, mat, mesh: {...gridOf(rows)}, marks: [{pts: face(0.8), n: B, fill: '#7D93A6', c: '#0D0D0D', w: 0.5}, {pts: [...face(0.78).slice(1, 14)], n: B, fill: '#4C5A50', o: 0.85}, {pts: gl, n: B, fill: '#DCE8F2', o: 0.6}]};
};
const gridOf = (rows: P3[][]): Mesh => gridMesh(rows);

/** Handlebar controls for one side: grip, bar end, switch pod, lever with perch. `inn`/`out` = grip ends. */
export const controlParts = (id: string, inn: P3, out: P3, seg: Seg, lever: Mat, opts: {reservoir?: boolean; end?: Mat} = {}): Part[] => {
  const s = Math.sign(out[0]);
  const l = (k: number, dy = 0, dz = 0): P3 => [inn[0] + (out[0] - inn[0]) * k, inn[1] + (out[1] - inn[1]) * k + dy, inn[2] + (out[2] - inn[2]) * k + dz];
  const base = {seg, steer: true};
  const ribs: Mark[] = [];
  for (let i = 1; i < 8; i++) for (const nz of [1, -1]) ribs.push({pts: ring3(l(i / 8), [1, 0, 0], 1.98, 9, nz > 0 ? 20 : 200, nz > 0 ? 160 : 340), open: true, c: '#33363B', w: 0.4, n: undefined, o: 0.5});
  return [
    {...base, id: id + 'grip', mesh: pipe3([inn, out], 1.95, 1, 12), mat: matte('#0E0F10', '#1B1C1F', '#303338'), edge: 0.6, marks: ribs},
    {...base, id: id + 'end', mesh: pipe3([out, l(1.16)], 1.5, 1, 12), mat: opts.end ?? SATIN, edge: 0.5},
    {...base, id: id + 'pod', mesh: box(l(-0.42, -2.3, -2.2), l(-0.03, 2.4, 2.4)), mat: SATIN, edge: 0.6, marks: [
      {pts: [l(-0.32, -1.5, -2.25), l(-0.14, -1.5, -2.25), l(-0.14, -0.4, -2.25), l(-0.32, -0.4, -2.25)], n: [0, 0, -1], fill: s > 0 ? '#C8342A' : '#5B6068', c: '#0D0D0D', w: 0.3},
      {pts: [l(-0.3, 0.6, -2.25), l(-0.16, 0.6, -2.25), l(-0.16, 1.6, -2.25), l(-0.3, 1.6, -2.25)], n: [0, 0, -1], fill: '#4A4E55', c: '#0D0D0D', w: 0.3},
      {pts: [l(-0.42, 0, 2.45), l(-0.03, 0, 2.45)], n: [0, 0, 1], open: true, c: '#3A3D43', w: 0.35},
    ]},
    {...base, id: id + 'perch', mesh: box(l(-0.62, -2, -1), l(-0.46, 1.6, 4)), mat: SATIN, edge: 0.45},
    {...base, id: id + 'lever', mesh: pipe3([l(-0.5, -0.6, 4), l(-0.1, -0.2, 6.6), l(0.35, 0.2, 7.2), l(0.85, 0.5, 6.4), l(0.98, 0.5, 5.6)], 0.72, 4, 8), mat: lever, edge: 0.45},
    ...(opts.reservoir ? [{...base, id: id + 'res', mesh: box(l(-0.86, -5.6, 1), l(-0.5, -1.6, 5)), mat: BLACK_PLASTIC, edge: 0.5, marks: [{pts: [l(-0.8, -4.4, 5.05), l(-0.56, -4.4, 5.05), l(-0.56, -2.6, 5.05), l(-0.8, -2.6, 5.05)], n: [0, 0, 1] as P3, fill: '#8A6A2C', c: '#0D0D0D', w: 0.3}]} as Part] : []),
  ];
};

/** Slim indicator between two points: black body, amber window facing front and back. */
export const slimIndicator = (id: string, a: P3, b: P3, on: boolean, seg: Seg, steer = false): Part => {
  const w = (dz: number): P3[] => {
    const m = (k: number, dy: number): P3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + dy, a[2] + (b[2] - a[2]) * k + dz];
    return [m(0.14, -0.55), m(0.9, -0.5), m(0.9, 0.5), m(0.14, 0.55)];
  };
  const col = on ? '#FFE07A' : '#C8812C';
  return {id, seg, steer, mesh: pipe3([a, b], 1.2, 1, 10), mat: BLACK_PLASTIC, edge: 0.5, marks: [{pts: w(1.25), n: [0, 0, 1], fill: col}, {pts: w(-1.25), n: [0, 0, -1], fill: col}]};
};
export {flat, mirrorX};
