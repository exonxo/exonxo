import type {Cam, P3, V} from '../../signals/cam';
import {a3, cross3, dot3, l3, m3, n3, s3} from '../../signals/cam';

/**
 * Tiny 3D → flat-ink renderer for the bikes. A part is a mesh in the rear-rig world (cam.ts: cm, +x = rider's right,
 * +y = down, +z = forward, origin under the rear axle), shaded in 3–5 flat tones whose borders are true contour lines
 * of the light on the surface. Each tone comes out as ONE path, so a whole bike is a few hundred SVG nodes, and every
 * angle (front, three-quarter, rear) is the same object.
 */
export type Mesh = {v: P3[]; f: number[][]; /** averaged normals (curved part) or one flat tone per face */ smooth: boolean; /** thin sheet: both sides show */ sheet?: boolean};

// ------------------------------------------------------------------ builders
const fix = (m: Mesh): Mesh => {
  // make every closed mesh face outwards
  let vol = 0;
  for (const f of m.f) for (let i = 1; i < f.length - 1; i++) vol += dot3(m.v[f[0]], cross3(m.v[f[i]], m.v[f[i + 1]]));
  return vol < 0 ? {...m, f: m.f.map((f) => [...f].reverse())} : m;
};

/** rows of points → mesh. wrap = each row is a closed ring; caps close the two ends. */
export const gridMesh = (rows: P3[][], wrap = true, caps = true, sheet = false): Mesh => {
  const m = rows[0].length;
  const v = rows.flat();
  const f: number[][] = [];
  for (let i = 0; i < rows.length - 1; i++)
    for (let j = 0; j < (wrap ? m : m - 1); j++) {
      const k = (j + 1) % m;
      f.push([i * m + j, i * m + k, (i + 1) * m + k, (i + 1) * m + j]);
    }
  if (wrap && caps) {
    const cen = (r: P3[]): P3 => m3(r.reduce((a, p) => a3(a, p), [0, 0, 0] as P3), 1 / r.length);
    const a = v.length;
    v.push(cen(rows[0]), cen(rows[rows.length - 1]));
    const L = (rows.length - 1) * m;
    for (let j = 0; j < m; j++) {
      const k = (j + 1) % m;
      f.push([a, k, j], [a + 1, L + j, L + k]);
    }
  }
  const mesh: Mesh = {v, f, smooth: true, sheet};
  return sheet ? mesh : fix(mesh);
};

export type Sec = {z: number; /** top / bottom y */ t: number; b: number; w: number; /** squareness: 2 = ellipse, 4 = boxy */ n?: number; x?: number; /** 0..1 where the widest line sits between top and bottom */ mid?: number};
const cr = (a: number, b: number, c: number, d: number, t: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
export const interpSecs = (s: Sec[], sub: number): Required<Sec>[] => {
  const q = s.map((x) => ({n: 2.3, x: 0, mid: 0.5, ...x}));
  const out: Required<Sec>[] = [];
  for (let i = 0; i < q.length - 1; i++) {
    const [a, b, c, d] = [q[Math.max(0, i - 1)], q[i], q[i + 1], q[Math.min(q.length - 1, i + 2)]];
    for (let k = 0; k < sub; k++) {
      const t = k / sub;
      const g = (key: keyof Sec) => cr(a[key] as number, b[key] as number, c[key] as number, d[key] as number, t);
      out.push({z: b.z + (c.z - b.z) * t, t: g('t'), b: g('b'), w: Math.max(0.05, g('w')), n: g('n'), x: g('x'), mid: g('mid')});
    }
  }
  out.push(q[q.length - 1]);
  return out;
};
const spow = (v: number, e: number) => Math.sign(v) * Math.pow(Math.abs(v), e);
/** Body panels: superellipse cross-sections along z, smoothly interpolated. */
export const loft = (secs: Sec[], sub = 3, m = 28): Mesh =>
  gridMesh(
    interpSecs(secs, sub).map((s) => {
      const cy = s.t + (s.b - s.t) * s.mid;
      return Array.from({length: m}, (_, j) => {
        const a = (j / m) * Math.PI * 2;
        const sn = Math.sin(a);
        return [s.x + s.w * spow(Math.cos(a), 2 / s.n), cy + (sn < 0 ? cy - s.t : s.b - cy) * spow(sn, 2 / s.n), s.z] as P3;
      });
    }),
  );
/** half width of a loft at (z, y); 0 outside it */
export const loftX = (secs: Sec[], z: number, y: number): number => {
  const q = interpSecs(secs, 8);
  let s = q[0];
  for (const c of q) if (Math.abs(c.z - z) < Math.abs(s.z - z)) s = c;
  const cy = s.t + (s.b - s.t) * s.mid;
  const k = Math.abs((y - cy) / (y < cy ? cy - s.t : s.b - cy));
  return k >= 1 ? 0 : s.w * Math.pow(1 - Math.pow(k, s.n), 1 / s.n);
};
/** foremost z of a loft at (x, y) (its nose surface) */
export const loftZ = (secs: Sec[], x: number, y: number): number => {
  const q = interpSecs(secs, 14).sort((a, b) => b.z - a.z);
  for (const s of q) {
    const cy = s.t + (s.b - s.t) * s.mid;
    const ky = Math.abs((y - cy) / (y < cy ? cy - s.t : s.b - cy));
    if (Math.pow(Math.abs(x / s.w), s.n) + Math.pow(ky, s.n) <= 1) return s.z;
  }
  return q[q.length - 1].z;
};

const smoothPts = (p: P3[], sub: number): P3[] => {
  if (sub <= 1 || p.length < 3) return p;
  const out: P3[] = [];
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, d] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]];
    for (let k = 0; k < sub; k++) out.push([0, 1, 2].map((e) => cr(a[e], b[e], c[e], d[e], k / sub)) as P3);
  }
  out.push(p[p.length - 1]);
  return out;
};
/** Round pipe through points; r = radius, or one per point (only without smoothing). */
export const pipe3 = (pts: P3[], r: number | number[], sub = 4, m = 10): Mesh => {
  const p = smoothPts(pts, Array.isArray(r) ? 1 : sub);
  let up: P3 = [0, 1, 0];
  const rows = p.map((q, i) => {
    const d = n3(s3(p[Math.min(p.length - 1, i + 1)], p[Math.max(0, i - 1)]));
    if (Math.abs(dot3(d, up)) > 0.95) up = Math.abs(d[0]) < 0.8 ? [1, 0, 0] : [0, 0, 1];
    const u = n3(cross3(d, up));
    const w = cross3(d, u);
    up = m3(w, -1);
    const R = Array.isArray(r) ? r[i] : r;
    return Array.from({length: m}, (_, j) => {
      const a = (j / m) * Math.PI * 2;
      return a3(q, a3(m3(u, R * Math.cos(a)), m3(w, R * Math.sin(a))));
    });
  });
  return gridMesh(rows);
};
/** Solid of revolution: profile = [along axis, radius][]; closed = the profile is a loop (tyre, rim). */
export const lathe = (o: P3, axis: P3, prof: [number, number][], n = 32, closed = false, squash = 1): Mesh => {
  const d = n3(axis);
  const u = n3(cross3(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
  const w = cross3(d, u);
  const P = closed ? [...prof, prof[0]] : prof;
  return gridMesh(
    P.map(([a, r]) => Array.from({length: n}, (_, j) => {
      const t = (j / n) * Math.PI * 2;
      return a3(a3(o, m3(d, a)), a3(m3(u, r * Math.cos(t)), m3(w, r * squash * Math.sin(t))));
    })),
    true,
    !closed,
  );
};
/** Plate cut from a side-view outline [z, y][], between x0 and x1, with a chamfer on the outer (x1) face. */
export const prism = (poly: [number, number][], x0: number, x1: number, bevel = 0): Mesh => {
  const c = poly.reduce((a, p) => [a[0] + p[0] / poly.length, a[1] + p[1] / poly.length], [0, 0]);
  const n = poly.length;
  const inset = (k: number) => poly.map(([z, y]) => {
    const L = Math.hypot(z - c[0], y - c[1]) || 1;
    return [z - ((z - c[0]) / L) * k, y - ((y - c[1]) / L) * k];
  });
  const s = Math.sign(x1 - x0);
  const rings = bevel ? [poly.map(([z, y]) => [x0, y, z]), poly.map(([z, y]) => [x1 - s * bevel, y, z]), inset(bevel).map(([z, y]) => [x1, y, z])] : [poly.map(([z, y]) => [x0, y, z]), poly.map(([z, y]) => [x1, y, z])];
  const f: number[][] = [];
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < n; j++) f.push([i * n + j, i * n + ((j + 1) % n), (i + 1) * n + ((j + 1) % n), (i + 1) * n + j]);
  f.push(Array.from({length: n}, (_, j) => n - 1 - j), Array.from({length: n}, (_, j) => (rings.length - 1) * n + j));
  return fix({v: rings.flat() as P3[], f, smooth: false});
};
/** Box between two corners. */
export const box = (a: P3, b: P3): Mesh => prism([[a[2], a[1]], [b[2], a[1]], [b[2], b[1]], [a[2], b[1]]], a[0], b[0]);
export const merge = (ms: Mesh[]): Mesh => {
  const v: P3[] = [];
  const f: number[][] = [];
  for (const m of ms) {
    const o = v.length;
    v.push(...m.v);
    f.push(...m.f.map((q) => q.map((i) => i + o)));
  }
  return {v, f, smooth: ms[0].smooth, sheet: ms[0].sheet};
};
export const mapMesh = (m: Mesh, fn: (p: P3) => P3): Mesh => ({...m, v: m.v.map(fn)});
export const mirrorX = (m: Mesh): Mesh => ({...m, v: m.v.map((p) => [-p[0], p[1], p[2]] as P3), f: m.f.map((q) => [...q].reverse())});

// ------------------------------------------------------------------ camera
export type View = {cam: Cam; eye: P3; /** light, and half-way directions in world axes */ L: P3; H: P3};
/** recover the eye point of a rear-rig camera and hang the key light on it (always upper right, a little in front) */
export const viewOf = (cam: Cam): View => {
  const a = (cam.yaw * Math.PI) / 180, b = (cam.pitch * Math.PI) / 180;
  const R: P3 = [Math.cos(a), 0, -Math.sin(a)];
  const D: P3 = [-Math.sin(a) * Math.sin(b), Math.cos(b), -Math.cos(a) * Math.sin(b)];
  const F: P3 = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)];
  const q0: P3 = [0, 0, 0];
  const q1 = m3(F, 100);
  const scale = (q: P3) => { const u = cam.p(q), w = cam.p(a3(q, R)); return Math.hypot(w[0] - u[0], w[1] - u[1]); };
  const k0 = scale(q0), k1 = scale(q1);
  const z1 = cam.depth(q1), z0 = cam.depth(q0);
  const dist = (k1 * z1 - k0 * z0) / (k0 - k1);
  const p0 = cam.p(q0), p1 = cam.p(q1);
  const X = (p1[0] - p0[0]) / (k1 - k0), Y = (p1[1] - p0[1]) / (k1 - k0);
  const eye = a3(m3(F, -(dist + z0)), a3(m3(R, -X), m3(D, -Y)));
  const L = n3(a3(a3(m3(R, 0.55), m3(D, -0.78)), m3(F, -0.42)));
  return {cam, eye, L, H: n3(a3(L, m3(F, -1)))};
};

// ------------------------------------------------------------------ toning
/** d = diffuse 0..1, s = height of the mirrored view ray (−1 ground … 1 straight up), h = highlight 0..1 */
export type Tone = {k: 'd' | 's' | 'h'; lo: number; hi?: number; fill: string; o?: number};
type Pt = {id: string; x: number; y: number; val: number};
const lerpPt = (a: Pt, b: Pt, lev: number): Pt => {
  const [p, q] = a.id < b.id ? [a, b] : [b, a];
  const t = (lev - p.val) / (q.val - p.val);
  return {id: `${p.id}|${q.id}|${lev}`, x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, val: lev};
};
const clip = (poly: Pt[], lev: number, above: boolean): Pt[] => {
  const ok = (p: Pt) => (above ? p.val >= lev : p.val <= lev);
  const out: Pt[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    if (ok(a)) out.push(a);
    if (ok(a) !== ok(b) && a.val !== lev && b.val !== lev) out.push(lerpPt(a, b, lev));
  }
  return out;
};
/** union outline of polygons that share edges: opposite edges cancel, the rest chain into loops */
const outline = (polys: Pt[][]): string => {
  const E = new Map<string, [Pt, Pt]>();
  for (const p of polys)
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      if (a.id === b.id) continue;
      const back = `${b.id}>${a.id}`;
      if (E.has(back)) E.delete(back);
      else E.set(`${a.id}>${b.id}`, [a, b]);
    }
  const from = new Map<string, [Pt, Pt][]>();
  E.forEach((e) => { const l = from.get(e[0].id); if (l) l.push(e); else from.set(e[0].id, [e]); });
  let d = '';
  from.forEach((list, start) => {
    while (list.length) {
      let e = list.pop() as [Pt, Pt];
      const loop: Pt[] = [e[0]];
      while (e[1].id !== start) {
        const nx = from.get(e[1].id);
        if (!nx || !nx.length) break;
        e = nx.pop() as [Pt, Pt];
        loop.push(e[0]);
      }
      if (loop.length < 3) continue;
      let area = 0;
      for (let i = 0; i < loop.length; i++) { const a = loop[i], b = loop[(i + 1) % loop.length]; area += a.x * b.y - b.x * a.y; }
      if (Math.abs(area) < 0.02) continue;
      d += 'M' + loop.map((p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join('L') + 'Z';
    }
  });
  return d;
};

export type Painted = {base: string; tones: {d: string; fill: string; o?: number}[]};
export const paintMesh = (view: View, m: Mesh, tones: Tone[]): Painted => {
  const P: V[] = m.v.map(view.cam.p);
  const N: P3[] = m.v.map(() => [0, 0, 0]);
  const fn = m.f.map((f) => {
    // Newell normal: fine for any flat polygon
    let n: P3 = [0, 0, 0];
    for (let i = 0; i < f.length; i++) n = a3(n, cross3(m.v[f[i]], m.v[f[(i + 1) % f.length]]));
    if (m.smooth) for (const i of f) N[i] = a3(N[i], n);
    return n;
  });
  const val = (n0: P3, at: P3, k: Tone['k']): number => {
    let n = l3(n0) > 1e-9 ? n3(n0) : ([0, -1, 0] as P3);
    const v = n3(s3(view.eye, at));
    if (m.sheet && dot3(n, v) < 0) n = m3(n, -1);
    if (k === 'd') return 0.22 + 0.78 * Math.max(0, dot3(n, view.L));
    if (k === 'h') return Math.pow(Math.max(0, dot3(n, view.H)), 6);
    const nv = Math.max(0, dot3(n, v));
    return -(2 * nv * n[1] - v[1]);
  };
  const front: number[] = [];
  m.f.forEach((f, i) => {
    let a = 0;
    for (let j = 0; j < f.length; j++) { const p = P[f[j]], q = P[f[(j + 1) % f.length]]; a += p[0] * q[1] - q[0] * p[1]; }
    if (m.sheet ? Math.abs(a) > 1e-4 : dot3(fn[i], s3(view.eye, m.v[f[0]])) > 0) front.push(i);
  });
  const polyOf = (i: number, vals: number[] | null): Pt[] => {
    const q = m.f[i].map((j) => ({id: String(j), x: P[j][0], y: P[j][1], val: vals ? vals[j] : 0}));
    // sheets: give every face the same winding on screen so shared edges cancel
    return m.sheet && q.reduce((a, u, j) => { const w = q[(j + 1) % q.length]; return a + u.x * w.y - w.x * u.y; }, 0) < 0 ? q.reverse() : q;
  };
  const base = outline(front.map((i) => polyOf(i, null)));
  const cache: Partial<Record<Tone['k'], number[]>> = {};
  return {
    base,
    tones: tones.map((t) => {
      let polys: Pt[][];
      if (m.smooth) {
        const vals = (cache[t.k] ??= m.v.map((p, i) => val(N[i], p, t.k)));
        polys = front.map((i) => polyOf(i, vals)).map((p) => clip(p, t.lo, true)).map((p) => (t.hi === undefined ? p : clip(p, t.hi, false))).filter((p) => p.length > 2);
      } else {
        polys = front.filter((i) => { const x = val(fn[i], m.v[m.f[i][0]], t.k); return x >= t.lo && (t.hi === undefined || x <= t.hi); }).map((i) => polyOf(i, null));
      }
      return {d: polys.length ? outline(polys) : '', fill: t.fill, o: t.o};
    }).filter((t) => t.d),
  };
};
