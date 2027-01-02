import type {P3} from '../../signals/cam';
import {INK} from '../../moto/ink';
import type {Mesh, Tone} from '../../moto/views/mesh';
import type {Mark, Part, SteerAxis} from '../../moto/views/Model';

/**
 * The same flat-ink look as moto/views/Model (tones with true contour borders, one path per tone, painter's order), made
 * for many bikes in one frame: mesh topology and normals are worked out once, a part is moved by one matrix, edges are
 * cancelled by index instead of by string, back faces are skipped, and anything too small to see is not written.
 * It also turns the wheels. The result is one SVG string, in cm at the middle of the bike.
 */

// ------------------------------------------------------------------ rigid transforms: [r00 r01 r02 tx, r10 …, r20 …]
export type M34 = number[];
export const mul = (a: M34, b: M34): M34 => {
  const o = new Array<number>(12);
  for (let r = 0; r < 3; r++) {
    const i = r * 4;
    for (let c = 0; c < 4; c++) o[i + c] = a[i] * b[c] + a[i + 1] * b[4 + c] + a[i + 2] * b[8 + c] + (c === 3 ? a[i + 3] : 0);
  }
  return o;
};
const ID: M34 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
const rad = (d: number) => (d * Math.PI) / 180;
export const rotZ = (deg: number): M34 => { const c = Math.cos(rad(deg)), s = Math.sin(rad(deg)); return [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]; };
const shift = (x: number, y: number, z: number): M34 => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z];
/** turn about an axis through a point (the Model's sense: + = rider's right) */
export const rotAbout = (ax: SteerAxis, deg: number): M34 => {
  const L = Math.hypot(...ax.d) || 1, [x, y, z] = ax.d.map((v) => v / L);
  const c = Math.cos(rad(deg)), s = Math.sin(rad(deg)), k = 1 - c;
  const r = [c + x * x * k, x * y * k - z * s, x * z * k + y * s, 0, y * x * k + z * s, c + y * y * k, y * z * k - x * s, 0, z * x * k - y * s, z * y * k + x * s, c + z * z * k, 0];
  return mul(mul(shift(ax.o[0], ax.o[1], ax.o[2]), r), shift(-ax.o[0], -ax.o[1], -ax.o[2]));
};
/** a wheel rolling forward by `deg` about its axle through `o` */
const roll = (o: P3, deg: number): M34 => {
  const c = Math.cos(rad(deg)), s = Math.sin(rad(deg));
  return mul(mul(shift(0, o[1], o[2]), [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0]), shift(0, -o[1], -o[2]));
};
export const apply = (m: M34, p: P3): P3 => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]];

// ------------------------------------------------------------------ prepared meshes
type Topo = {nf: number; ne: number; start: Int32Array; idx: Int32Array; /** neighbour face across each corner's edge, −1 = open */ twin: Int32Array; eid: Int32Array};
type Prep = {topo: Topo; nv: number; v: Float64Array; fn: Float64Array; vn: Float64Array | null; sheet: boolean; c: P3; r: number};
const topoCache = new Map<string, Topo>();
const topoOf = (m: Mesh, share: boolean): Topo => {
  const key = share ? `${m.v.length}/${m.f.length}/${m.f[0].join()}/${m.f[m.f.length - 1].join()}` : '';
  const hit = share ? topoCache.get(key) : undefined;
  if (hit) return hit;
  const nf = m.f.length, start = new Int32Array(nf + 1);
  m.f.forEach((f, i) => { start[i + 1] = start[i] + f.length; });
  const n = start[nf], idx = new Int32Array(n), twin = new Int32Array(n).fill(-1), eid = new Int32Array(n).fill(-1);
  const seen = new Map<number, number>();
  const nv = m.v.length;
  let ne = 0;
  const face = new Int32Array(n);
  for (let i = 0; i < nf; i++) for (let j = 0; j < m.f[i].length; j++) { idx[start[i] + j] = m.f[i][j]; face[start[i] + j] = i; }
  for (let i = 0; i < nf; i++) for (let c = start[i]; c < start[i + 1]; c++) {
    const a = idx[c], b = idx[c + 1 < start[i + 1] ? c + 1 : start[i]];
    const o = seen.get(b * nv + a);
    if (o !== undefined && twin[o] < 0) { twin[c] = face[o]; twin[o] = i; eid[c] = eid[o]; }
    else { eid[c] = ne++; seen.set(a * nv + b, c); }
  }
  const t = {nf, ne, start, idx, twin, eid};
  if (share) topoCache.set(key, t);
  return t;
};
const build = (m: Mesh, share: boolean): Prep => {
  const topo = topoOf(m, share), nv = m.v.length;
  const v = new Float64Array(nv * 3);
  let cx = 0, cy = 0, cz = 0;
  for (let i = 0; i < nv; i++) { const p = m.v[i]; v[i * 3] = p[0]; v[i * 3 + 1] = p[1]; v[i * 3 + 2] = p[2]; cx += p[0]; cy += p[1]; cz += p[2]; }
  cx /= nv; cy /= nv; cz /= nv;
  let r2 = 0;
  for (let i = 0; i < nv; i++) r2 = Math.max(r2, (v[i * 3] - cx) ** 2 + (v[i * 3 + 1] - cy) ** 2 + (v[i * 3 + 2] - cz) ** 2);
  const fn = new Float64Array(topo.nf * 3), vn = m.smooth ? new Float64Array(nv * 3) : null;
  for (let i = 0; i < topo.nf; i++) {
    let x = 0, y = 0, z = 0;
    const s = topo.start[i], e = topo.start[i + 1];
    for (let c = s; c < e; c++) {
      const a = topo.idx[c] * 3, b = topo.idx[c + 1 < e ? c + 1 : s] * 3;
      x += v[a + 1] * v[b + 2] - v[a + 2] * v[b + 1];
      y += v[a + 2] * v[b] - v[a] * v[b + 2];
      z += v[a] * v[b + 1] - v[a + 1] * v[b];
    }
    if (vn) for (let c = s; c < e; c++) { const a = topo.idx[c] * 3; vn[a] += x; vn[a + 1] += y; vn[a + 2] += z; }
    const L = Math.hypot(x, y, z) || 1;
    fn[i * 3] = x / L; fn[i * 3 + 1] = y / L; fn[i * 3 + 2] = z / L;
  }
  if (vn) for (let i = 0; i < nv; i++) { const L = Math.hypot(vn[i * 3], vn[i * 3 + 1], vn[i * 3 + 2]); if (L > 1e-9) { vn[i * 3] /= L; vn[i * 3 + 1] /= L; vn[i * 3 + 2] /= L; } else vn[i * 3 + 1] = -1; }
  return {topo, nv, v, fn, vn, sheet: !!m.sheet, c: [cx, cy, cz], r: Math.sqrt(r2)};
};
const prepCache = new WeakMap<Mesh, Prep>();
const prepOf = (m: Mesh, share: boolean): Prep => {
  let p = prepCache.get(m);
  if (!p) { p = build(m, share); prepCache.set(m, p); }
  return p;
};

// ------------------------------------------------------------------ outline of a set of faces, by index
let PX = new Float64Array(4096), PY = new Float64Array(4096), VAL = new Float64Array(4096), ON = new Uint8Array(4096);
let head = new Int32Array(16384).fill(-1);
const grow = (nv: number, nf: number, ids: number) => {
  if (PX.length < nv) { PX = new Float64Array(nv * 2); PY = new Float64Array(nv * 2); VAL = new Float64Array(nv * 2); }
  if (ON.length < nf) ON = new Uint8Array(nf * 2);
  if (head.length < ids) head = new Int32Array(ids * 2).fill(-1);
};
// directed boundary edges of the current region
let eN = 0;
const eA: number[] = [], eB: number[] = [], eX: number[] = [], eY: number[] = [], eNext: number[] = [];
const edge = (a: number, b: number, x: number, y: number) => {
  if (a === b) return;
  eA[eN] = a; eB[eN] = b; eX[eN] = x; eY[eN] = y; eNext[eN] = head[a]; head[a] = eN++;
};
let P10 = 100;
const num = (v: number) => Math.round(v * P10) / P10;
/** chain the collected edges into loops and write them as one path; `eps` = points closer than this are merged */
const flush = (eps: number, minArea: number): string => {
  let d = '';
  const e2 = eps * eps;
  for (let i = 0; i < eN; i++) {
    const a0 = eA[i];
    while (head[a0] >= 0) {
      let e = head[a0];
      head[a0] = eNext[e];
      let s = '', n = 0, lx = 0, ly = 0, area = 0, px = 0, py = 0, fx = 0, fy = 0, first = true;
      for (;;) {
        const x = eX[e], y = eY[e];
        if (first) { fx = px = x; fy = py = y; first = false; } else { area += px * y - x * py; px = x; py = y; }
        if (!n || (x - lx) * (x - lx) + (y - ly) * (y - ly) >= e2) { s += (n ? 'L' : 'M') + num(x) + ' ' + num(y); lx = x; ly = y; n++; }
        const b = eB[e];
        if (b === a0) break;
        const nx = head[b];
        if (nx < 0) break;
        head[b] = eNext[nx];
        e = nx;
      }
      area += px * fy - fx * py;
      if (n > 2 && Math.abs(area) >= minArea) d += s + 'Z';
    }
  }
  eN = 0;
  return d;
};

// one polygon being clipped: vertex id, position, value, and for the edge that leaves it: the face on the other side (−2 = contour) and edge id
type Buf = {n: number; id: number[]; x: number[]; y: number[]; w: number[]; t: number[]; e: number[]};
const buf = (): Buf => ({n: 0, id: [], x: [], y: [], w: [], t: [], e: []});
const B0 = buf(), B1 = buf(), B2 = buf();
const put = (b: Buf, id: number, x: number, y: number, w: number, t: number, e: number) => { const n = b.n++; b.id[n] = id; b.x[n] = x; b.y[n] = y; b.w[n] = w; b.t[n] = t; b.e[n] = e; };
const clip = (src: Buf, out: Buf, lev: number, above: boolean, base: number) => {
  out.n = 0;
  for (let i = 0; i < src.n; i++) {
    const j = i + 1 < src.n ? i + 1 : 0;
    const wa = src.w[i], wb = src.w[j];
    const oa = above ? wa >= lev : wa <= lev, ob = above ? wb >= lev : wb <= lev;
    const cross = oa !== ob && wa !== lev && wb !== lev;
    if (oa) put(out, src.id[i], src.x[i], src.y[i], wa, !ob && !cross ? -2 : src.t[i], !ob && !cross ? -1 : src.e[i]);
    if (cross) {
      const k = (lev - wa) / (wb - wa);
      put(out, base + src.e[i] * 2, src.x[i] + (src.x[j] - src.x[i]) * k, src.y[i] + (src.y[j] - src.y[i]) * k, lev, oa ? -2 : src.t[i], oa ? -1 : src.e[i]);
    }
  }
};

// ------------------------------------------------------------------ drawing
/** 'r' = rim light: surfaces turned to the low sun and seen edge-on */
type FTone = Omit<Tone, 'k'> & {k: Tone['k'] | 'r'};
export type FastOptions = {
  /** bike cm (posed, before lean) → camera metres [right, DOWN, depth] */
  toCam: M34;
  /** camera focal, px, and the frame's optical centre */
  focal: number;
  cx: number;
  cy: number;
  /** the world's "down" as a unit vector in camera axes */
  down: P3;
  axis: SteerAxis;
  steer: number;
  bob?: number;
  spinFront: number;
  spinRear: number;
  /** 0..1: how far spokes and tread have blurred at this speed */
  blur?: number;
  uid: string;
  /** colour change for every fill and stroke (sunset) */
  grade?: (c: string) => string;
  /** direction TO the low sun as a unit vector in camera axes; adds a warm rim */
  rim?: {dir: P3; fill: string; o: number};
  /** extra sort push per part id prefix, cm toward the viewer */
  bias?: (id: string) => number;
  /** SVG to add after a part (stickers); `X` puts a bike point on screen */
  after?: (id: string, X: (p: P3) => [number, number], k: number, facing: (n: P3, at: P3) => boolean) => string;
};
export type FastPart = Part & {/** built afresh each frame: share its topology by shape */ live?: boolean};
export type FastResult = {svg: string; /** px per cm at the middle of the bike */ k: number; ox: number; oy: number; point: (p: P3) => [number, number]};
const WHEEL = /-(tyre|rim-?1|sp-?1|hub-?1|disc|carrier)$/;

export const drawFast = (parts: FastPart[], mid: P3, o: FastOptions): FastResult => {
  const m0 = apply(o.toCam, mid);
  const k = o.focal / m0[2] / 100; // px per cm
  const F = o.focal / k;
  const ox = o.cx + (o.focal * m0[0]) / m0[2], oy = o.cy + (o.focal * m0[1]) / m0[2];
  const X0 = m0[0] / m0[2], Y0 = m0[1] / m0[2];
  P10 = k >= 12 ? 1000 : k >= 1 ? 100 : 10;
  const px = 1 / k; // one pixel in cm
  const grade = o.grade ?? ((c: string) => c);
  const steerM = o.steer ? rotAbout(o.axis, o.steer) : ID;
  const bobM = o.bob ? shift(0, o.bob, 0) : ID;
  const eps = 0.45 * px, minArea = 0.6 * px * px;
  const mats = new Map<string, M34>();
  const matOf = (p: FastPart): M34 => {
    const w = p.unsprung && p.at && WHEEL.test(p.id);
    const spin = w ? (p.steer ? o.spinFront : o.spinRear) % 360 : 0;
    const key = `${p.steer ? 1 : 0}${p.unsprung ? 1 : 0}${spin ? p.at?.[1] : ''}`;
    let m = mats.get(key);
    if (!m) {
      m = o.toCam;
      if (!p.unsprung && o.bob) m = mul(m, bobM);
      if (p.steer && o.steer) m = mul(m, steerM);
      if (spin && p.at) m = mul(m, roll(p.at, spin));
      mats.set(key, m);
    }
    return m;
  };
  const items: {p: FastPart; q: Prep | null; m: M34; key: number}[] = [];
  for (const p of parts) {
    const q = p.mesh ? prepOf(p.mesh, !!p.live) : null;
    if (q && q.r < 0.7 * px) continue;
    const m = matOf(p);
    const c = p.at ?? q?.c ?? p.marks?.[0]?.pts[0];
    if (!c) continue;
    const w = apply(m, c);
    if (w[2] < 0.3) continue;
    if (p.faceN) {
      const n = p.faceN;
      if ((m[0] * n[0] + m[1] * n[1] + m[2] * n[2]) * -w[0] + (m[4] * n[0] + m[5] * n[1] + m[6] * n[2]) * -w[1] + (m[8] * n[0] + m[9] * n[1] + m[10] * n[2]) * -w[2] <= 0) continue;
    }
    items.push({p, q, m, key: Math.hypot(w[0], w[1], w[2]) * 100 - (p.bias ?? 0) - (o.bias ? o.bias(p.id) : 0)});
  }
  items.sort((a, b) => b.key - a.key);
  // a low sun behind the rider never reaches a face we can see head-on: lift it, so tops and edges catch it
  const rr = o.rim ? (() => { const [a, b, c] = o.rim.dir, u = [a, b - 0.75, c * 0.7], L = Math.hypot(...u); return u.map((v) => v / L); })() : null;
  // toCam scales cm → m: rows have length 0.01
  const out: string[] = [];
  const S = 100; // undo that scale for directions
  for (const {p, q, m} of items) {
    const X = (x: number, y: number, z: number): [number, number] => {
      const d = Math.max(0.05, m[8] * x + m[9] * y + m[10] * z + m[11]);
      return [((m[0] * x + m[1] * y + m[2] * z + m[3]) / d - X0) * F, ((m[4] * x + m[5] * y + m[6] * z + m[7]) / d - Y0) * F];
    };
    // eye in the part's own axes: −Rᵀt / scale²
    const ex = -(m[0] * m[3] + m[4] * m[7] + m[8] * m[11]) * S * S, ey = -(m[1] * m[3] + m[5] * m[7] + m[9] * m[11]) * S * S, ez = -(m[2] * m[3] + m[6] * m[7] + m[10] * m[11]) * S * S;
    let s = '';
    let cid = '';
    if (p.through) {
      const v = p.through.map((a) => X(a[0], a[1], a[2]));
      cid = `${o.uid}-${p.id}`;
      s += `<clipPath id="${cid}"><path d="${polyD(v, false, false)}"/></clipPath>`;
    }
    if (q && p.mat) {
      const {topo, v, fn, vn, nv} = q;
      const {nf, start, idx, twin, eid, ne} = topo;
      grow(nv, nf, nv + ne * 2 + 4);
      for (let i = 0, j = 0; i < nv; i++, j += 3) {
        const x = v[j], y = v[j + 1], z = v[j + 2];
        const d = Math.max(0.05, m[8] * x + m[9] * y + m[10] * z + m[11]);
        PX[i] = ((m[0] * x + m[1] * y + m[2] * z + m[3]) / d - X0) * F;
        PY[i] = ((m[4] * x + m[5] * y + m[6] * z + m[7]) / d - Y0) * F;
      }
      // 1 = drawn as wound, 2 = a sheet seen from its back
      for (let i = 0; i < nf; i++) {
        const a = idx[start[i]] * 3;
        const f = fn[i * 3] * (ex - v[a]) + fn[i * 3 + 1] * (ey - v[a + 1]) + fn[i * 3 + 2] * (ez - v[a + 2]);
        ON[i] = f > 0 ? 1 : q.sheet ? 2 : 0;
      }
      for (let i = 0; i < nf; i++) if (ON[i]) for (let c = start[i], e = start[i + 1]; c < e; c++) {
        if (twin[c] >= 0 && ON[twin[c]] === ON[i]) continue;
        const a = idx[c], b = idx[c + 1 < e ? c + 1 : start[i]];
        if (ON[i] === 1) edge(a, b, PX[a], PY[a]); else edge(b, a, PX[b], PY[b]);
      }
      const base = flush(eps, minArea);
      if (base) {
        const e = p.edge ?? 0.5;
        const ink = e && e * k > 0.12;
        s += `<path d="${base}" fill="${grade(p.mat.fill)}"${ink ? ` stroke="${INK}" stroke-width="${num(e * 2)}" paint-order="stroke"` : ''}/>`;
        // light and half-way directions hang on the camera, as in the Model: right .55, up .78, toward the viewer .42
        let Lx = S * (0.55 * m[0] - 0.78 * m[4] - 0.42 * m[8]), Ly = S * (0.55 * m[1] - 0.78 * m[5] - 0.42 * m[9]), Lz = S * (0.55 * m[2] - 0.78 * m[6] - 0.42 * m[10]);
        const LL = Math.hypot(Lx, Ly, Lz); Lx /= LL; Ly /= LL; Lz /= LL;
        let Hx = Lx - S * m[8], Hy = Ly - S * m[9], Hz = Lz - S * m[10];
        const HL = Math.hypot(Hx, Hy, Hz) || 1; Hx /= HL; Hy /= HL; Hz /= HL;
        // true "down" in part axes
        const g = o.down, Dx = S * (m[0] * g[0] + m[4] * g[1] + m[8] * g[2]), Dy = S * (m[1] * g[0] + m[5] * g[1] + m[9] * g[2]), Dz = S * (m[2] * g[0] + m[6] * g[1] + m[10] * g[2]);
        const Rx = rr ? S * (m[0] * rr[0] + m[4] * rr[1] + m[8] * rr[2]) : 0, Ry = rr ? S * (m[1] * rr[0] + m[5] * rr[1] + m[9] * rr[2]) : 0, Rz = rr ? S * (m[2] * rr[0] + m[6] * rr[1] + m[10] * rr[2]) : 0;
        const small = q.r * k < 5;
        const val = (nx: number, ny: number, nz: number, ax: number, ay: number, az: number, kind: FTone['k']): number => {
          let vx = ex - ax, vy = ey - ay, vz = ez - az;
          const L = Math.hypot(vx, vy, vz) || 1; vx /= L; vy /= L; vz /= L;
          if (q.sheet && nx * vx + ny * vy + nz * vz < 0) { nx = -nx; ny = -ny; nz = -nz; }
          if (kind === 'd') return 0.22 + 0.78 * Math.max(0, nx * Lx + ny * Ly + nz * Lz);
          if (kind === 'h') return Math.pow(Math.max(0, nx * Hx + ny * Hy + nz * Hz), 6);
          const nv0 = Math.max(0, nx * vx + ny * vy + nz * vz);
          if (kind === 'r') return Math.max(0, nx * Rx + ny * Ry + nz * Rz) * (1 - nv0);
          return -(2 * nv0 * (nx * Dx + ny * Dy + nz * Dz) - (vx * Dx + vy * Dy + vz * Dz));
        };
        const tones: FTone[] = small ? p.mat.tones.slice(0, 1) : o.rim && q.r > 3 ? [...p.mat.tones, {k: 'r', lo: 0.36, fill: o.rim.fill, o: o.rim.o}] : p.mat.tones;
        let last = '';
        for (const t of tones) {
          if (t.k === 'h' && q.r * k < 14) continue;
          if (vn) {
            if (last !== t.k) { for (let i = 0, j = 0; i < nv; i++, j += 3) VAL[i] = val(vn[j], vn[j + 1], vn[j + 2], v[j], v[j + 1], v[j + 2], t.k); last = t.k; }
            const lo = t.lo, hi = t.hi ?? Infinity;
            for (let i = 0; i < nf; i++) {
              const on = ON[i];
              if (!on) continue;
              const c0 = start[i], c1 = start[i + 1];
              let all = true, none = true;
              for (let c = c0; c < c1; c++) { const w = VAL[idx[c]]; if (w >= lo && w <= hi) none = false; else all = false; }
              if (all) {
                for (let c = c0; c < c1; c++) {
                  if (twin[c] >= 0 && ON[twin[c]] === on) continue;
                  const a = idx[c], b = idx[c + 1 < c1 ? c + 1 : c0];
                  if (on === 1) edge(a, b, PX[a], PY[a]); else edge(b, a, PX[b], PY[b]);
                }
                continue;
              }
              if (none && hi === Infinity) continue;
              B0.n = 0;
              if (on === 1) for (let c = c0; c < c1; c++) { const a = idx[c]; put(B0, a, PX[a], PY[a], VAL[a], twin[c], eid[c]); }
              else for (let c = c1 - 1; c >= c0; c--) { const a = idx[c], pr = c > c0 ? c - 1 : c1 - 1; put(B0, a, PX[a], PY[a], VAL[a], twin[pr], eid[pr]); }
              clip(B0, B1, lo, true, nv);
              let r = B1;
              if (hi !== Infinity) { clip(B1, B2, hi, false, nv + 1); r = B2; }
              if (r.n < 3) continue;
              for (let c = 0; c < r.n; c++) {
                const tw = r.t[c];
                if (tw >= 0 && ON[tw] === on) continue;
                edge(r.id[c], r.id[c + 1 < r.n ? c + 1 : 0], r.x[c], r.y[c]);
              }
            }
          } else {
            // flat plates: a face is in or out as a whole. Bit 4 marks the chosen ones
            for (let i = 0; i < nf; i++) if (ON[i] & 3) {
              const a = idx[start[i]] * 3;
              const w = val(fn[i * 3], fn[i * 3 + 1], fn[i * 3 + 2], v[a], v[a + 1], v[a + 2], t.k);
              ON[i] = (ON[i] & 3) | (w >= t.lo && (t.hi === undefined || w <= t.hi) ? 4 : 0);
            }
            for (let i = 0; i < nf; i++) if (ON[i] & 4) for (let c = start[i], c1 = start[i + 1]; c < c1; c++) {
              if (twin[c] >= 0 && ON[twin[c]] === ON[i]) continue;
              const a = idx[c], b = idx[c + 1 < c1 ? c + 1 : start[i]];
              if ((ON[i] & 3) === 1) edge(a, b, PX[a], PY[a]); else edge(b, a, PX[b], PY[b]);
            }
          }
          const d = flush(eps, minArea);
          if (d) s += `<path d="${d}" fill="${grade(t.fill)}"${t.o !== undefined ? ` opacity="${t.o}"` : ''}/>`;
        }
        if (p.mat.o !== undefined) s = `<g opacity="${p.mat.o}">${s}</g>`;
      }
    }
    const wheel = o.blur && p.unsprung && WHEEL.test(p.id) ? p.id : '';
    if (wheel.includes('-sp')) s = `<g opacity="${num(1 - 0.5 * (o.blur ?? 0))}">${s}</g>`;
    const thin = wheel && /-(tyre|hub-?1)$/.test(wheel) ? 1 - 0.6 * (o.blur ?? 0) : 1;
    if (p.marks) for (const mk of p.marks) s += markD(thin < 1 && mk.open ? {...mk, o: (mk.o ?? 1) * thin} : mk, X, ex, ey, ez, k, grade);
    if (o.after) s += o.after(p.id, (a) => X(a[0], a[1], a[2]), k, (n, a) => n[0] * (ex - a[0]) + n[1] * (ey - a[1]) + n[2] * (ez - a[2]) > 0);
    if (s) out.push(cid ? `<g clip-path="url(#${cid})">${s}</g>` : s);
  }
  return {
    svg: out.join(''), k, ox, oy,
    point: (a) => { const w = apply(o.toCam, a); return [(w[0] / w[2] - X0) * F, (w[1] / w[2] - Y0) * F]; },
  };
};

const polyD = (q: [number, number][], open: boolean, round: boolean): string => {
  const n = q.length;
  let d = `M${num(q[0][0])} ${num(q[0][1])}`;
  if (!round) { for (let i = 1; i < n; i++) d += `L${num(q[i][0])} ${num(q[i][1])}`; return open ? d : d + 'Z'; }
  const g = (i: number) => (open ? q[Math.max(0, Math.min(n - 1, i))] : q[((i % n) + n) % n]);
  for (let i = 0; i < (open ? n - 1 : n); i++) {
    const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2);
    d += `C${num(b[0] + (c[0] - a[0]) / 6)} ${num(b[1] + (c[1] - a[1]) / 6)} ${num(c[0] - (e[0] - b[0]) / 6)} ${num(c[1] - (e[1] - b[1]) / 6)} ${num(c[0])} ${num(c[1])}`;
  }
  return d + (open ? '' : 'Z');
};
const markD = (m: Mark, X: (x: number, y: number, z: number) => [number, number], ex: number, ey: number, ez: number, k: number, grade: (c: string) => string): string => {
  const w = m.w ?? 0.5, p0 = m.pts[0];
  const line = m.c !== undefined || !m.fill;
  // a pen line thinner than about a third of a pixel adds nothing but nodes
  if (!m.fill && w * k < 0.36) return '';
  if (m.n && m.n[0] * (ex - p0[0]) + m.n[1] * (ey - p0[1]) + m.n[2] * (ez - p0[2]) <= 0) return '';
  const v = m.pts.map((p) => X(p[0], p[1], p[2]));
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const [x, y] of v) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const size = Math.max(x1 - x0, y1 - y0) * k;
  if (size < (m.fill ? 0.8 : 1.6)) return '';
  return `<path d="${polyD(v, !!m.open, !!m.round && size > 5)}" fill="${m.fill ? grade(m.fill) : 'none'}"${line && w * k >= 0.2 ? ` stroke="${m.c ? grade(m.c) : INK}" stroke-width="${num(w)}"` : ''}${m.dash ? ` stroke-dasharray="${m.dash}"` : ''}${m.o !== undefined ? ` opacity="${num(m.o)}"` : ''}/>`;
};
