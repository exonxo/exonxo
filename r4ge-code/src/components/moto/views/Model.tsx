import React from 'react';
import type {Cam, P3, V} from '../../signals/cam';
import {a3, cross3, dot3, m3, n3, s3} from '../../signals/cam';
import {INK} from '../ink';
import {Mesh, mapMesh, paintMesh, Tone, View, viewOf} from './mesh';

/** Flat-tone paint recipe. `edge` = contour weight (cm); 0.95 for big shapes, 0.5 for small ones (the two line weights). */
export type Mat = {fill: string; tones: Tone[]; o?: number};
export const gloss = (fill: string, lit: string, sky: string, spec = '#C6CDD6'): Mat => ({
  fill,
  tones: [
    {k: 'd', lo: 0.62, fill: lit, o: 0.75},
    {k: 's', lo: 0.12, hi: 0.52, fill: sky, o: 0.55}, // the horizon band every glossy tank shows
    {k: 's', lo: 0.16, hi: 0.3, fill: spec, o: 0.38},
    {k: 'h', lo: 0.93, fill: '#F3EFE6', o: 0.5},
  ],
});
export const matte = (fill: string, lit: string, hi?: string): Mat => ({fill, tones: [{k: 'd', lo: 0.55, fill: lit}, ...(hi ? [{k: 'd' as const, lo: 0.88, fill: hi}] : [])]});
export const metal = (dark: string, mid: string, hi: string): Mat => ({fill: dark, tones: [{k: 'd', lo: 0.42, fill: mid}, {k: 'd', lo: 0.82, fill: hi}, {k: 'h', lo: 0.9, fill: '#FFFFFF', o: 0.7}]});
/** one flat colour (lenses, plates, stickers) */
export const flat = (fill: string, o?: number): Mat => ({fill, tones: [], o});

export type Seg = 'front' | 'mid' | 'rear' | 'near';
/** Line or filled shape lying on the bike. `n` = the way it faces: hidden when that points away from the viewer. */
export type Mark = {pts: P3[]; n?: P3; fill?: string; c?: string; w?: number; o?: number; open?: boolean; dash?: string; round?: boolean};
export type Part = {
  id: string;
  mesh?: Mesh;
  mat?: Mat;
  edge?: number;
  marks?: Mark[];
  /** where it sits for back-to-front sorting; default = centre of the mesh */
  at?: P3;
  /** cm toward the viewer (+) or away (−) added to the sort */
  bias?: number;
  /** interleaving layer for the rear rig */
  seg: Seg;
  /** turns with the bars */
  steer?: boolean;
  /** does not ride the suspension (wheels, forks' lower half) */
  unsprung?: boolean;
  /** clip this part to a projected outline (what shows through a wheel opening) */
  through?: P3[];
  /** the whole part is hidden when this direction points away from the viewer */
  faceN?: P3;
  /** drawn in place of a mesh: lamps, glows, images */
  draw?: (v: View, tf: (p: P3) => P3) => React.ReactNode;
};

const pt = (v: V) => `${v[0].toFixed(2)} ${v[1].toFixed(2)}`;
const smoothD = (q: V[], open?: boolean): string => {
  const n = q.length;
  const g = (i: number) => (open ? q[Math.max(0, Math.min(n - 1, i))] : q[((i % n) + n) % n]);
  let d = `M${pt(q[0])}`;
  for (let i = 0; i < (open ? n - 1 : n); i++) {
    const [a, b, c, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    d += `C${pt([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${pt([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6])} ${pt(c)}`;
  }
  return d + (open ? '' : 'Z');
};

export type ModelPose = {
  /** cm, suspension: + = body down */
  bob?: number;
  /** deg, handlebar turn, + = rider's right */
  steer?: number;
  /** deg, whole bike rolled about the ground line, + = toward the rider's right */
  lean?: number;
};
export type SteerAxis = {o: P3; d: P3};

const rotAxis = (p: P3, ax: SteerAxis, deg: number): P3 => {
  const t = (deg * Math.PI) / 180, k = n3(ax.d), q = s3(p, ax.o);
  return a3(ax.o, a3(a3(m3(q, Math.cos(t)), m3(cross3(k, q), Math.sin(t))), m3(k, dot3(k, q) * (1 - Math.cos(t)))));
};

/** Draws parts far-to-near through a rear-rig camera. */
export const Model: React.FC<{cam: Cam; parts: Part[]; axis: SteerAxis; pose?: ModelPose; seg?: Seg; uid: string}> = ({cam, parts, axis, pose = {}, seg, uid}) => {
  const view = viewOf(cam);
  const {bob = 0, steer = 0, lean = 0} = pose;
  const c = Math.cos((lean * Math.PI) / 180), s = Math.sin((lean * Math.PI) / 180);
  const tfOf = (p: Part) => (q: P3): P3 => {
    let r = q;
    if (p.steer && steer) r = rotAxis(r, axis, steer);
    if (!p.unsprung && bob) r = [r[0], r[1] + bob, r[2]];
    return lean ? [r[0] * c - r[1] * s, r[0] * s + r[1] * c, r[2]] : r;
  };
  const items = parts
    .filter((p) => !seg || p.seg === seg)
    .filter((p) => { if (!p.faceN) return true; const tf = tfOf(p); return dot3(s3(tf(p.faceN), tf([0, 0, 0])), s3(view.eye, tf(p.at ?? [0, 0, 0]))) > 0; })
    .map((p) => {
      const tf = tfOf(p);
      const ctr: P3 = p.at ?? (p.mesh ? m3(p.mesh.v.reduce((a, q) => a3(a, q), [0, 0, 0] as P3), 1 / p.mesh.v.length) : p.marks?.[0].pts[0] ?? [0, 0, 0]);
      const w = tf(ctr);
      return {p, tf, key: Math.hypot(...s3(w, view.eye)) - (p.bias ?? 0)};
    })
    .sort((a, b) => b.key - a.key);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {items.map(({p, tf}) => {
        const painted = p.mesh && p.mat ? paintMesh(view, tf === undefined ? p.mesh : mapMesh(p.mesh, tf), p.mat.tones) : null;
        const e = p.edge ?? 0.5;
        const cid = p.through ? `${uid}-${p.id}` : undefined;
        const zero = tf([0, 0, 0]);
        return (
          <g key={p.id} clipPath={cid ? `url(#${cid})` : undefined}>
            {p.through ? <defs><clipPath id={cid}><path d={smoothD(p.through.map((q) => cam.p(tf(q))))} /></clipPath></defs> : null}
            {painted ? (
              <g opacity={p.mat?.o}>
                <path d={painted.base} fill={p.mat?.fill} stroke={e ? INK : 'none'} strokeWidth={e * 2} paintOrder="stroke" />
                {painted.tones.map((t, i) => <path key={i} d={t.d} fill={t.fill} opacity={t.o} />)}
              </g>
            ) : null}
            {p.marks?.map((m, i) => {
              const q = m.pts.map(tf);
              if (m.n && dot3(s3(tf(m.n), zero), s3(view.eye, q[0])) <= 0) return null;
              const v = q.map(cam.p);
              const d = m.round ? smoothD(v, m.open) : `M${v.map(pt).join('L')}${m.open ? '' : 'Z'}`;
              return <path key={i} d={d} fill={m.fill ?? 'none'} stroke={m.c ?? (m.fill ? 'none' : INK)} strokeWidth={m.w ?? 0.5} strokeDasharray={m.dash} opacity={m.o} />;
            })}
            {p.draw ? p.draw(view, tf) : null}
          </g>
        );
      })}
    </g>
  );
};

/** circle of points around `o` facing `n` */
export const ring3 = (o: P3, n: P3, r: number, k = 24, a0 = 0, a1 = 360): P3[] => {
  const d = n3(n);
  const u = n3(cross3(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
  const w = cross3(d, u);
  const full = a1 - a0 >= 360;
  return Array.from({length: k}, (_, i) => {
    const t = ((a0 + ((a1 - a0) * i) / (full ? k : k - 1)) * Math.PI) / 180;
    return a3(o, a3(m3(u, r * Math.cos(t)), m3(w, r * Math.sin(t))));
  });
};
export const mirrorPart = (p: Part, id: string): Part => ({
  ...p,
  id,
  mesh: p.mesh ? {...p.mesh, v: p.mesh.v.map((q) => [-q[0], q[1], q[2]] as P3), f: p.mesh.f.map((q) => [...q].reverse())} : undefined,
  at: p.at ? [-p.at[0], p.at[1], p.at[2]] : undefined,
  marks: p.marks?.map((m) => ({...m, pts: m.pts.map((q) => [-q[0], q[1], q[2]] as P3), n: m.n ? ([-m.n[0], m.n[1], m.n[2]] as P3) : undefined})),
  through: p.through?.map((q) => [-q[0], q[1], q[2]] as P3),
});
