import React, {useId} from 'react';
import {ARC_LEN, OFFSET, ROAD, roadPoint, toRoad} from '../motion';
import {H, W, horizonY, pathOf, project, projectPolygon, projectPolyline, ribbonPath, stripEdges} from './camera';
import type {RoadCam, WorldPoint} from './camera';

/**
 * The ONE road of Ep06 (motion.ts: straight, then a left-hand bend) seen through a pinhole camera: clear blue sky,
 * far hills, grass, a tree-lined two-lane tarmac road with solid edge lines and a dashed centre line, India = keep left.
 * A wood fills the INSIDE of the bend, so its exit stays hidden until you are part-way round ("blind bend").
 * No vehicles. Every object has a fixed, seeded place in the world: nothing shimmers between frames.
 *
 * Paint order: sky, hills, ground, road, `onRoad` (things lying flat on the tarmac: arrows, shadows), scenery from far
 * to near, with `children` slotted in at `splitDepth` metres from the camera (the rider), then any nearer scenery.
 */
export type RoadSceneProps = {
  cam: RoadCam;
  /** drawn on the tarmac, under all scenery */
  onRoad?: React.ReactNode;
  /** depth (m along the lens) of `children`; scenery nearer than this is drawn over them. Default: all scenery behind. */
  splitDepth?: number;
  children?: React.ReactNode;
};

// ------------------------------------------------------------------ fixed scenery
const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
type Item = {kind: 'tree' | 'bush' | 'post'; x: number; y: number; h: number; seed: number; tone: number};
const SHOULDER = 0.9;
const L_EDGE = OFFSET.leftEdge, R_EDGE = OFFSET.farEdge;
const BEND0 = ROAD.straight, BEND1 = ROAD.straight + ARC_LEN;

const SCENERY: Item[] = (() => {
  const out: Item[] = [];
  let n = 0;
  const put = (kind: Item['kind'], s: number, offset: number, h: number) => {
    const p = roadPoint(s, offset);
    out.push({kind, x: p.x, y: p.y, h, seed: ++n, tone: rnd(n * 3.1)});
  };
  // LEFT of the road (the rider's side). Straights: a loose avenue. Bend: handled below as a wood.
  for (let s = -60; s < 420; s += 6.5) {
    if (s > BEND0 - 14 && s < BEND1 + 10) continue;
    const k = Math.round(s * 10);
    put('tree', s + rnd(k) * 3, L_EDGE - 3.4 - rnd(k + 1) * 3.2, 7.5 + rnd(k + 2) * 3.5);
    if (rnd(k + 3) > 0.45) put('bush', s + 3 + rnd(k + 4) * 2, L_EDGE - 2.2 - rnd(k + 5) * 1.2, 1.2 + rnd(k + 6) * 0.9);
    if (rnd(k + 7) > 0.5) put('tree', s + rnd(k + 8) * 5, L_EDGE - 11 - rnd(k + 9) * 9, 8 + rnd(k + 10) * 4);
  }
  // the wood on the INSIDE of the bend: a hedge of tall bushes at the verge, then rows of trees to the middle
  for (let s = BEND0 - 14; s < BEND1 + 10; s += 2.1) {
    const k = Math.round(s * 10) + 5000;
    put('bush', s + rnd(k) * 0.8, L_EDGE - 3.7 - rnd(k + 1) * 0.7, 2.7 + rnd(k + 2) * 0.9);
  }
  [4.6, 7.8, 11.5, 15.5, 20, 25, 30.5].forEach((d, row) => {
    const r = ROAD.radius + L_EDGE - d;
    const gap = 4.2 + row * 0.5;
    const count = Math.max(2, Math.round(((ARC_LEN + 24) * (r / ROAD.radius)) / gap));
    for (let i = 0; i < count; i++) {
      const k = 9000 + row * 100 + i;
      const s = BEND0 - 14 + ((i + rnd(k) * 0.6) / count) * (ARC_LEN + 24);
      put('tree', s, L_EDGE - d - rnd(k + 1) * 1.6, 8 + rnd(k + 2) * 4);
    }
  });
  // RIGHT of the road (far side). Sparser on the outside of the bend so the sky shows and the bend reads.
  for (let s = -60; s < 420; s += 8.5) {
    const k = Math.round(s * 10) + 20000;
    const outside = s > BEND0 - 6 && s < BEND1 + 6;
    if (outside && rnd(k + 11) > 0.72) continue;
    put('tree', s + rnd(k) * 4, R_EDGE + (outside ? 6.5 : 3.6) + rnd(k + 1) * 4, 7 + rnd(k + 2) * 4);
    if (rnd(k + 3) > 0.4) put('bush', s + 4 + rnd(k + 4) * 3, R_EDGE + 2.4 + rnd(k + 5) * 1.6, 1.1 + rnd(k + 6) * 0.9);
    if (rnd(k + 7) > 0.35) put('tree', s + rnd(k + 8) * 6, R_EDGE + 16 + rnd(k + 9) * 16, 8 + rnd(k + 10) * 5);
  }
  // black-and-white marker posts round the outside of the bend
  for (let s = BEND0 - 6; s < BEND1 + 8; s += 6) put('post', s, R_EDGE + 1.1, 0.95);
  return out;
})();

// ------------------------------------------------------------------ colours
const hex = (c: string) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const mix = (a: string, b: string, t: number) => {
  const p = hex(a), q = hex(b);
  return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join(',')})`;
};
const HAZE = '#CFE6F5';
const LEAF = [['#3F8A3C', '#2C6A31', '#67A94A'], ['#4C9440', '#336F33', '#78B655'], ['#37803F', '#265F30', '#5A9E4A']];
const fog = (depth: number) => Math.max(0, Math.min(0.6, (depth - 30) / 260));

const Tree: React.FC<{it: Item; f: number}> = ({it, f}) => {
  const [base, shade, lit] = LEAF[it.seed % 3].map((c) => mix(c, HAZE, f));
  const h = it.h, r = h * 0.3, s = it.seed;
  const blobs: [number, number, number][] = [
    [0, -h + r * 1.05, r * 1.05],
    [-r * (0.75 + rnd(s) * 0.3), -h + r * 1.75, r * (0.85 + rnd(s + 1) * 0.2)],
    [r * (0.75 + rnd(s + 2) * 0.3), -h + r * 1.65, r * (0.85 + rnd(s + 3) * 0.2)],
    [(rnd(s + 4) - 0.5) * r * 0.6, -h + r * 2.25, r * 0.95],
  ];
  return (
    <g>
      <ellipse cx={0.3} cy={0} rx={r * 1.5} ry={r * 0.3} fill="#1E3A22" opacity={0.28} />
      <path d={`M${-h * 0.028} 0 L${-h * 0.02} ${-h * 0.62} L${h * 0.02} ${-h * 0.62} L${h * 0.03} 0 Z`} fill={mix('#5B4A3A', HAZE, f)} />
      <path d={`M0 0 L${h * 0.02} ${-h * 0.62} L${h * 0.03} 0 Z`} fill={mix('#3F342A', HAZE, f)} />
      {blobs.map(([x, y, q], i) => <circle key={`s${i}`} cx={x} cy={y + q * 0.1} r={q} fill={shade} />)}
      {blobs.map(([x, y, q], i) => <circle key={`b${i}`} cx={x + q * 0.05} cy={y - q * 0.06} r={q * 0.9} fill={base} />)}
      {blobs.slice(0, 3).map(([x, y, q], i) => <ellipse key={`l${i}`} cx={x + q * 0.3} cy={y - q * 0.4} rx={q * 0.48} ry={q * 0.36} fill={lit} opacity={0.75} />)}
    </g>
  );
};
const Bush: React.FC<{it: Item; f: number}> = ({it, f}) => {
  const [base, shade, lit] = [['#3B7F38', '#27592C', '#5E9E46'], ['#44883B', '#2C6230', '#6BA94C']][it.seed % 2].map((c) => mix(c, HAZE, f));
  const h = it.h, w = h * (0.8 + it.tone * 0.22), s = it.seed;
  // three leafy lobes on a low mound
  const lobes: [number, number, number][] = [
    [-w * 0.46, -h * (0.42 + rnd(s) * 0.08), h * 0.41],
    [w * 0.04, -h * 0.58, h * 0.42],
    [w * 0.48, -h * (0.4 + rnd(s + 1) * 0.1), h * 0.4],
  ];
  return (
    <g>
      <ellipse cx={0.15} cy={0} rx={w * 1.05} ry={h * 0.12} fill="#1E3A22" opacity={0.3} />
      <path d={`M${-w} 0 C${-w * 1.05} ${-h * 0.5} ${-w * 0.6} ${-h * 0.62} 0 ${-h * 0.6} C${w * 0.6} ${-h * 0.62} ${w * 1.05} ${-h * 0.5} ${w} 0 Z`} fill={shade} />
      {lobes.map(([x, y, r], i) => <circle key={`s${i}`} cx={x} cy={y} r={r} fill={shade} />)}
      {lobes.map(([x, y, r], i) => <circle key={`b${i}`} cx={x + r * 0.08} cy={y - r * 0.08} r={r * 0.86} fill={base} />)}
      <path d={`M${-w * 0.8} ${-h * 0.06} C${-w * 0.84} ${-h * 0.42} ${-w * 0.4} ${-h * 0.5} 0 ${-h * 0.5} C${w * 0.5} ${-h * 0.52} ${w * 0.9} ${-h * 0.4} ${w * 0.88} ${-h * 0.08} Z`} fill={base} />
      {lobes.map(([x, y, r], i) => <ellipse key={`l${i}`} cx={x + r * 0.28} cy={y - r * 0.36} rx={r * 0.44} ry={r * 0.3} fill={lit} opacity={0.7} />)}
    </g>
  );
};
const Post: React.FC<{it: Item; f: number}> = ({it, f}) => (
  <g>
    <rect x={-0.09} y={-it.h} width={0.18} height={it.h} fill={mix('#F1EFE8', HAZE, f)} />
    <rect x={-0.09} y={-it.h * 0.78} width={0.18} height={it.h * 0.3} fill={mix('#1E1E1E', HAZE, f)} />
    <rect x={0.03} y={-it.h} width={0.06} height={it.h} fill="#000" opacity={0.16} />
  </g>
);

const strip = (cam: RoadCam, s0: number, s1: number, a: number, b: number, step = 1) => {
  const left: WorldPoint[] = [], right: WorldPoint[] = [];
  for (let s = s0; s <= s1 + 1e-6; s += step) {
    left.push(roadPoint(s, a));
    right.push(roadPoint(s, b));
  }
  return pathOf(projectPolygon(cam, [...left, ...right.reverse()]));
};

export const RoadScene: React.FC<RoadSceneProps> = ({cam, onRoad, splitDepth = 0, children}) => {
  const id = 'rs' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const hy = horizonY(cam);
  const sCam = toRoad(cam.x, cam.y).s;
  const s0 = Math.floor(sCam - 30), s1 = s0 + 330;
  // far hills and clouds hang on compass bearings, so they slide correctly as the camera turns
  const bx = (bearing: number) => W / 2 - cam.focal * Math.tan(((bearing - cam.yaw) * Math.PI) / 180);
  const hill = (b: number, amp: number, ph: number) => (0.55 + 0.25 * Math.sin((b * Math.PI) / 180 * 3.1 + ph) + 0.2 * Math.sin((b * Math.PI) / 180 * 7.7 + ph * 2.3)) * amp * (cam.focal / 1500);
  const hills = (amp: number, ph: number) => {
    const pts: [number, number][] = [];
    const b0 = Math.ceil(cam.yaw + 40), b1 = Math.floor(cam.yaw - 40);
    for (let b = b0; b >= b1; b -= 1) pts.push([bx(b), hy - hill(b, amp, ph)]);
    return `M${pts[0][0].toFixed(1)} ${hy + 4} ${pts.map((p) => `L${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')} L${pts[pts.length - 1][0].toFixed(1)} ${hy + 4} Z`;
  };
  const clouds = [[38, 300, 1], [8, 380, 0.8], [-22, 250, 1.15], [-55, 340, 0.9], [-90, 280, 1.1], [70, 330, 1]].filter(([b]) => Math.abs(b - cam.yaw) < 50);

  // centre line: 3 m dashes every 9 m, fixed to the road
  const dashes: string[] = [];
  for (let s = Math.ceil(s0 / 9) * 9; s < s1; s += 9) {
    const pts = [0, 1, 2, 3].map((i) => roadPoint(s + i, OFFSET.centreLine));
    const d = ribbonPath(cam, pts, 0.14);
    if (d) dashes.push(d);
  }
  const items = SCENERY.map((it) => ({it, p: project(cam, it)}))
    .filter(({p}) => p.visible && p.depth > 1.2 && p.depth < 330 && Math.abs(p.x - W / 2) < W / 2 + p.scale * 9)
    .sort((a, b) => b.p.depth - a.p.depth);
  const draw = ({it, p}: (typeof items)[number]) => (
    <g key={it.seed} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${p.scale.toFixed(3)})`}>
      {it.kind === 'tree' ? <Tree it={it} f={fog(p.depth)} /> : it.kind === 'bush' ? <Bush it={it} f={fog(p.depth)} /> : <Post it={it} f={fog(p.depth)} />}
    </g>
  );
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2F86DA" /><stop offset="0.55" stopColor="#7FBDEB" /><stop offset="1" stopColor="#D5EBF8" /></linearGradient>
        <linearGradient id={`${id}-gr`} gradientUnits="userSpaceOnUse" x1="0" y1={hy} x2="0" y2={H}><stop offset="0" stopColor="#A9CB8C" /><stop offset="0.12" stopColor="#7FB262" /><stop offset="1" stopColor="#4E8F3F" /></linearGradient>
        <linearGradient id={`${id}-tar`} gradientUnits="userSpaceOnUse" x1="0" y1={hy} x2="0" y2={H}><stop offset="0" stopColor="#7C8088" /><stop offset="0.1" stopColor="#5B5F67" /><stop offset="0.45" stopColor="#43464D" /><stop offset="1" stopColor="#36383E" /></linearGradient>
        <linearGradient id={`${id}-dirt`} gradientUnits="userSpaceOnUse" x1="0" y1={hy} x2="0" y2={H}><stop offset="0" stopColor="#B9B193" /><stop offset="1" stopColor="#8F8568" /></linearGradient>
      </defs>
      <rect x={0} y={0} width={W} height={Math.max(0, hy + 6)} fill={`url(#${id}-sky)`} />
      {clouds.map(([b, y, k], i) => (
        <g key={i} transform={`translate(${bx(b).toFixed(1)} ${hy - y * (cam.focal / 1500)}) scale(${k * (cam.focal / 1500)})`} fill="#FFFFFF" opacity={0.9}>
          <ellipse cx={0} cy={0} rx={120} ry={26} /><ellipse cx={-50} cy={-18} rx={62} ry={30} /><ellipse cx={30} cy={-28} rx={74} ry={38} /><ellipse cx={95} cy={-8} rx={50} ry={22} />
        </g>
      ))}
      <path d={hills(46, 0.6)} fill="#A8C6DC" />
      <path d={hills(24, 2.1)} fill="#8FB79A" />
      <rect x={0} y={hy} width={W} height={Math.max(0, H - hy)} fill={`url(#${id}-gr)`} />
      {/* dirt shoulder, tarmac, markings */}
      <path d={strip(cam, s0, s1, L_EDGE - SHOULDER, R_EDGE + SHOULDER)} fill={`url(#${id}-dirt)`} />
      <path d={strip(cam, s0, s1, L_EDGE, R_EDGE)} fill={`url(#${id}-tar)`} />
      <path d={strip(cam, s0, s1, L_EDGE + 0.12, L_EDGE + 0.27)} fill="#F1EFE8" opacity={0.95} />
      <path d={strip(cam, s0, s1, R_EDGE - 0.27, R_EDGE - 0.12)} fill="#F1EFE8" opacity={0.95} />
      {dashes.map((d, i) => <path key={i} d={d} fill="#F1EFE8" />)}
      {onRoad}
      {items.filter(({p}) => p.depth >= splitDepth).map(draw)}
      {children}
      {items.filter(({p}) => p.depth < splitDepth).map(draw)}
    </svg>
  );
};

// ------------------------------------------------------------------ overlays that lie in the world
export type RoadArrowProps = {
  cam: RoadCam;
  /** world points along the path (e.g. from projectPath) */
  points: WorldPoint[];
  /** red = runs wide, green = stays in lane; or any colour */
  tone?: 'wide' | 'lane' | string;
  /** metres */
  width?: number;
  /** 0..1 how much of the path is drawn (for a wipe-on) */
  reveal?: number;
  opacity?: number;
};
const toneOf = (t: string) => (t === 'wide' ? '#FF3B2A' : t === 'lane' ? '#22B573' : t);
const lengthOf = (pts: WorldPoint[]) => pts.reduce((a, p, i) => (i ? a + Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) : 0), 0);
const trim = (pts: WorldPoint[], len: number): WorldPoint[] => {
  const out: WorldPoint[] = [pts[0]];
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    if (acc + d >= len) {
      const t = d ? (len - acc) / d : 0;
      out.push({x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * t, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * t});
      return out;
    }
    acc += d;
    out.push(pts[i]);
  }
  return out;
};
/** A flat arrow painted on the road along world points (the projected trajectory). Put it in RoadScene's `onRoad`. */
export const RoadArrow: React.FC<RoadArrowProps> = ({cam, points, tone = 'wide', width = 0.55, reveal = 1, opacity = 1}) => {
  const total = lengthOf(points);
  const head = Math.min(2.6, total * 0.4);
  const pts = trim(points, Math.max(0.01, total * Math.max(0, Math.min(1, reveal))));
  const len = lengthOf(pts);
  if (pts.length < 2 || len < 0.6) return null;
  const body = trim(pts, Math.max(0.3, len - head));
  const tip = pts[pts.length - 1], neck = body[body.length - 1];
  const L = Math.hypot(tip.x - neck.x, tip.y - neck.y) || 1;
  const nx = (tip.y - neck.y) / L, ny = -(tip.x - neck.x) / L;
  const hw = width * 1.35;
  const headPath = pathOf(projectPolygon(cam, [{x: neck.x - nx * hw, y: neck.y - ny * hw}, tip, {x: neck.x + nx * hw, y: neck.y + ny * hw}]));
  const c = toneOf(tone);
  const d = `${ribbonPath(cam, body, width)} ${headPath}`;
  return (
    <g opacity={opacity} strokeLinejoin="round">
      <path d={d} fill="#161516" opacity={0.3} transform="translate(0 5)" />
      <path d={d} fill={c} stroke={c} strokeWidth={5} />
      <path d={ribbonPath(cam, body, width * 0.28)} fill="#FFFFFF" opacity={0.3} />
    </g>
  );
};

export type EyeLineProps = {cam: RoadCam; from: WorldPoint; to: WorldPoint; color?: string; /** 0..1 */ reveal?: number; /** ring on the ground at the far end (default true) */ target?: boolean; opacity?: number};
/** Dotted line through the air from one world point to another (helmet -> where he is looking), with a ring where it lands. */
export const EyeLine: React.FC<EyeLineProps> = ({cam, from, to, color = '#FFFFFF', reveal = 1, target = true, opacity = 1}) => {
  const k = Math.max(0, Math.min(1, reveal));
  const end = {x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k, z: (from.z ?? 0) + ((to.z ?? 0) - (from.z ?? 0)) * k};
  const run = projectPolyline(cam, [from, end])[0];
  if (!run) return null;
  const ring = pathOf(projectPolygon(cam, Array.from({length: 28}, (_, i) => ({x: to.x + 0.75 * Math.cos((i / 28) * 2 * Math.PI), y: to.y + 0.75 * Math.sin((i / 28) * 2 * Math.PI), z: to.z ?? 0}))));
  const d = pathOf(run, false);
  return (
    <g opacity={opacity} fill="none" strokeLinecap="round">
      <path d={d} stroke="#161516" strokeWidth={11} strokeDasharray="0.1 22" opacity={0.55} />
      <path d={d} stroke={color} strokeWidth={7} strokeDasharray="0.1 22" />
      {target && k > 0.98 ? <><path d={ring} stroke="#161516" strokeWidth={8} opacity={0.5} /><path d={ring} stroke={color} strokeWidth={4.5} /></> : null}
    </g>
  );
};

/** Helpers for pinning your own overlays to the road. */
export const ROAD_OVERLAY = {
  /** screen position, px-per-metre and depth of a world point */
  project,
  /** SVG path of a flat ribbon along world points */
  ribbon: ribbonPath,
  /** screen polygon / polyline of world points, clipped behind the camera */
  polygon: projectPolygon,
  polyline: projectPolyline,
  path: pathOf,
  edges: stripEdges,
  red: '#FF3B2A',
  green: '#22B573',
  Arrow: RoadArrow,
  EyeLine,
} as const;
