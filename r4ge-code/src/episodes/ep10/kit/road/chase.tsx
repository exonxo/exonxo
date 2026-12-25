import React from 'react';
import {AbsoluteFill} from 'remotion';
import {hash} from '../../../../lib/anim';
import {H, Palm, Tree, W, mix, ridgePath, rnd, useSvgId} from '../../../../components/env/common';
import {PlainsHorizon, SKIES, SkyGrad, SoftCloud2, Streak2, Sun, f1} from '../../../../components/env/kit2';

/**
 * CHASE ROAD (Ep10): the view from behind Newbie along a straight TWO-LANE UNDIVIDED highway on the Bengal plains
 * (one lane each way, broken centre line, left-hand traffic). One-point perspective, drawn like `ExpresswayChase`.
 *
 * World: X in cm across the road (0 = the centre line, − = our side, + = the oncoming lane), Z in cm ahead of the
 * camera. Our lane's centre is X = −175, the oncoming lane's +175. `chaseProject(cam, X, Z)` gives the screen point
 * of a ground point and the px-per-cm scale there; `actors` are drawn at their ground points, sorted with the trees.
 */
export type ChaseCam = {
  /** focal length in px (2400 = wide, close behind him; 5000 = long lens, far behind him) */
  F: number;
  /** camera height above the road, cm */
  H: number;
  /** vanishing point on screen */
  vpx: number;
  vpy: number;
  /** camera's place across the road, cm */
  cx: number;
};
export const chaseProject = (c: ChaseCam, X: number, Z: number) => {
  const z = Math.max(Z, 1);
  return {x: c.vpx + (c.F * (X - c.cx)) / z, y: c.vpy + (c.F * c.H) / z, s: c.F / z};
};
export const LANE = 350;
export const OUR = -LANE / 2;
export const ONCOMING = LANE / 2;

/** A thing standing on the ground at (X, Z): `node` is drawn in cm, origin at its ground point, up = −y. */
export type Actor = {key: string; X: number; Z: number; node: React.ReactNode};

const EDGE = LANE - 14; // white edge lines
const PAVED = LANE + 55; // edge of the asphalt
const VERGE = LANE + 190; // earth and grass verge
const NEAR = 90;
const FAR = 70000;

type Pal = {field: string; fieldFar: string; fieldNear: string; verge: string; earth: string; asphalt: string; asphaltFar: string; line: string; haze: string; tree: string; treeShade: string; trunk: string; water: string; bund: string};
const PALS: Record<'plains' | 'north', Pal> = {
  plains: {field: '#6FA052', fieldFar: '#A9C48A', fieldNear: '#4E8A3E', verge: '#6A9C4A', earth: '#B39A76', asphalt: '#2E3035', asphaltFar: '#666C74', line: '#F2F2F0', haze: '#C9E2F6', tree: '#4E8A3E', treeShade: '#2F5E2E', trunk: '#8C7E6A', water: '#9CC8EE', bund: '#D9CFA0'},
  north: {field: '#4F9048', fieldFar: '#9DC08C', fieldNear: '#3A7A3A', verge: '#5C9648', earth: '#A99273', asphalt: '#2E3035', asphaltFar: '#666C74', line: '#F2F2F0', haze: '#CFE4F2', tree: '#3F7F3C', treeShade: '#265428', trunk: '#7A6C5A', water: '#9CC8EE', bund: '#7FB060'},
};

export const ChaseRoad: React.FC<{
  frame: number;
  cam: ChaseCam;
  /** cm travelled along the road by the camera */
  dist: number;
  /** 'north' = the green country below the hills (tea rows, sal trees, blue ridges ahead) */
  look?: 'plains' | 'north';
  actors?: Actor[];
  /** drawn on the road surface, over the markings and under everything that stands (brackets, crosses) */
  ground?: React.ReactNode;
  /** a stretch of the road (in `dist` units, cm) where the verges are left bare for a village: no bushes, no trees near the road */
  clear?: [number, number];
  /** drawn over everything, in frame px */
  children?: React.ReactNode;
}> = ({frame, cam, dist, look = 'plains', actors = [], ground, clear, children}) => {
  const id = useSvgId('cr');
  const p = PALS[look];
  const north = look === 'north';
  const P = (X: number, Z: number) => chaseProject(cam, X, Z);
  const quad = (xa: number, xb: number, z0: number, z1: number) => {
    const a = P(xa, z0), b = P(xb, z0), c = P(xb, z1), d = P(xa, z1);
    return `M ${f1(a.x)} ${f1(a.y)} L ${f1(b.x)} ${f1(b.y)} L ${f1(c.x)} ${f1(c.y)} L ${f1(d.x)} ${f1(d.y)} Z`;
  };
  const strip = (xa: number, xb: number) => quad(xa, xb, FAR, NEAR);
  /** repeating things along the road: world places k × period + phase */
  const items = (period: number, phase: number, zMin = NEAR + 20, zMax = 36000) => {
    const out: {k: number; z: number}[] = [];
    const k0 = Math.ceil((dist + zMin - phase) / period), k1 = Math.floor((dist + zMax - phase) / period);
    for (let k = k1; k >= k0; k--) out.push({k, z: k * period + phase - dist});
    return out;
  };
  const vpy = cam.vpy;
  const bare = (z: number) => !!clear && dist + z > clear[0] && dist + z < clear[1];

  type Obj = {z: number; node: React.ReactNode};
  const objs: Obj[] = [];
  const put = (key: string, X: number, z: number, node: React.ReactNode, margin = 500) => {
    const q = P(X, z);
    if (q.x < -margin || q.x > W + margin) return;
    objs.push({z, node: <g key={key} transform={`translate(${f1(q.x)} ${f1(q.y)}) scale(${q.s.toFixed(4)})`}>{node}</g>});
  };
  // trees and palms on both verges, set back from the road
  for (const side of [-1, 1]) {
    items(north ? 1900 : 2500, side < 0 ? 400 : 1500).forEach(({k, z}) => {
      const X = side * (VERGE + 260 + rnd(k * 3.3 + side) * 1700);
      if (bare(z) && Math.abs(X) < 1700) return;
      const r = rnd(k * 1.7 + side * 5);
      const node = north
        ? r < 0.7 ? <Tree kind={r < 0.35 ? 'eucalyptus' : 'neem'} x={0} y={0} size={r < 0.35 ? 1300 : 950} seed={k * 5 + side} fill={p.tree} shade={p.treeShade} trunk="#5A4A3C" lw={0} /> : <Palm x={0} y={0} h={1100} seed={k * 7 + side} fill={p.tree} shade={p.treeShade} trunk={p.trunk} />
        : r < 0.45 ? <Palm x={0} y={0} h={1300 * (0.8 + rnd(k) * 0.35)} seed={k * 7 + side} fill={p.tree} shade={p.treeShade} trunk={p.trunk} highlight={mix(p.tree, '#FFF6D8', 0.25)} />
        : r < 0.8 ? <Tree kind={r < 0.62 ? 'neem' : 'banyan'} x={0} y={0} size={900 + rnd(k * 2) * 200} seed={k * 5 + side} fill={p.tree} shade={p.treeShade} trunk="#5A4A3C" lw={0} />
        : <Palm x={0} y={0} h={1150} seed={k * 11 + side} kind="toddy" fill={p.tree} shade={p.treeShade} trunk="#4E4640" />;
      put(`t${side}${k}`, X, z, node, 900);
    });
  }
  // electricity poles on our verge
  items(4200, 1300).forEach(({k, z}) => bare(z) ? null : put(`p${k}`, -(VERGE + 60), z, (
    <g>
      <path d="M -9 0 L -5 -900 L 5 -900 L 9 0 Z" fill="#D9DBDA" /><path d="M -9 0 L -5 -900 L -1 -900 L -2 0 Z" fill="#A9ADAE" />
      <rect x={-70} y={-860} width={140} height={10} fill="#A9ADAE" />
    </g>
  )));
  // low bushes on the verge edges
  for (const side of [-1, 1]) {
    items(760, side < 0 ? 0 : 380, NEAR + 20, 22000).forEach(({k, z}) => {
      if (rnd(k * 2.9 + side) < 0.45 || bare(z)) return;
      const bw = 150 + rnd(k + side) * 90, bh = 90 + rnd(k * 2 + side) * 60;
      put(`b${side}${k}`, side * (VERGE - 20 + rnd(k * 4.1) * 120), z, (
        <g><ellipse cx={0} cy={-bh * 0.45} rx={bw * 0.55} ry={bh * 0.5} fill={p.treeShade} /><ellipse cx={bw * 0.1} cy={-bh * 0.58} rx={bw * 0.4} ry={bh * 0.36} fill={mix(p.tree, '#9CC860', 0.3)} /></g>
      ));
    });
  }
  actors.forEach((a) => { if (a.Z > NEAR * 0.6) { const q = P(a.X, a.Z); objs.push({z: a.Z, node: <g key={a.key} transform={`translate(${f1(q.x)} ${f1(q.y)}) scale(${q.s.toFixed(4)})`}>{a.node}</g>}); } });
  objs.sort((a, b) => b.z - a.z);

  // centre line: 3 m dashes, 6 m gaps
  const dashes = items(900, 0, NEAR, 40000).map(({k, z}) => <path key={k} d={quad(-7, 7, z + 300, Math.max(NEAR, z))} fill={p.line} />);
  const bunds = items(1700, 300, NEAR, 34000).map(({k, z}) => {
    const q = P(0, z);
    return <rect key={k} x={-10} y={q.y} width={W + 20} height={Math.max(0.8, q.s * (north ? 60 : 14))} fill={mix(p.bund, p.haze, Math.max(0, 1 - q.s * 3))} opacity={north ? 0.5 : 0.55} />;
  });
  const ponds = north ? [] : [-1, 1].flatMap((side) => items(5600, side < 0 ? 2100 : 800, NEAR + 200, 34000).map(({k, z}) => {
    if (rnd(k * 5.3 + side) < 0.4) return null;
    const xa = side * (VERGE + 420 + rnd(k + side) * 500), xb = xa + side * (900 + rnd(k * 2) * 1200);
    return <path key={`${side}${k}`} d={quad(Math.min(xa, xb), Math.max(xa, xb), z + 1500, z)} fill={p.water} opacity={0.85} />;
  }));

  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <SkyGrad id={`${id}-sky`} stops={SKIES.morning} y1={vpy + 20} />
          <linearGradient id={`${id}-road`} x1={0} y1={vpy} x2={0} y2={H} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor={p.asphaltFar} /><stop offset={0.1} stopColor={mix(p.asphaltFar, p.asphalt, 0.7)} /><stop offset={1} stopColor={p.asphalt} />
          </linearGradient>
          <linearGradient id={`${id}-field`} x1={0} y1={vpy} x2={0} y2={H} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor={p.fieldFar} /><stop offset={0.14} stopColor={p.field} /><stop offset={1} stopColor={p.fieldNear} />
          </linearGradient>
          <filter id={`${id}-blurC`} x="-50%" y="-150%" width="200%" height="400%"><feGaussianBlur stdDeviation={9} /></filter>
          <filter id={`${id}-blurS`} x="-30%" y="-600%" width="160%" height="1300%"><feGaussianBlur stdDeviation="22 6" /></filter>
        </defs>
        <rect x={-20} width={W + 40} height={vpy + 40} fill={`url(#${id}-sky)`} />
        <Sun id={`${id}-sun`} x={900} y={Math.max(150, vpy - 420)} r={54} glow={460} glowColor="#FFF7DF" glowOpacity={0.7} />
        <Streak2 x={240 - frame * 0.1} y={vpy - 380} w={520} filter={`url(#${id}-blurS)`} opacity={0.4} />
        <SoftCloud2 x={210 - frame * 0.12} y={vpy - 150} w={300} seed={5} filter={`url(#${id}-blurC)`} opacity={0.85} />
        <SoftCloud2 x={830 - frame * 0.1} y={vpy - 110} w={220} seed={9} filter={`url(#${id}-blurC)`} opacity={0.75} />
        {north && (
          <g>
            <path d={ridgePath({scroll: 0, factor: 0, baseY: vpy - 20, amp: 430, scale: 620, seed: 3, bottom: vpy + 30})} fill="#A8C3DD" />
            <path d={ridgePath({scroll: 0, factor: 0, baseY: vpy - 6, amp: 300, scale: 460, seed: 8, bottom: vpy + 30})} fill="#86A9C4" />
            <path d={ridgePath({scroll: 0, factor: 0, baseY: vpy + 6, amp: 180, scale: 340, seed: 14, bottom: vpy + 30})} fill="#6C97A0" />
            <rect x={0} y={vpy - 60} width={W} height={80} fill={p.haze} opacity={0.3} />
          </g>
        )}
        <PlainsHorizon horizon={vpy} haze={p.haze} colors={north ? ['#7FA596', '#6A967C', '#4F8660'] : undefined} palms={north ? 0.15 : 0.45} />
        <rect x={-20} y={vpy} width={W + 40} height={H - vpy} fill={`url(#${id}-field)`} />
        {bunds}
        {ponds}
        <path d={strip(-VERGE, -PAVED)} fill={p.verge} /><path d={strip(PAVED, VERGE)} fill={p.verge} />
        <path d={strip(-PAVED - 46, -PAVED)} fill={p.earth} /><path d={strip(PAVED, PAVED + 46)} fill={p.earth} />
        <path d={strip(-PAVED, PAVED)} fill={`url(#${id}-road)`} />
        <path d={strip(OUR - 50, OUR - 12)} fill="#FFFFFF" opacity={0.018} /><path d={strip(OUR + 30, OUR + 68)} fill="#FFFFFF" opacity={0.018} />
        <path d={strip(-EDGE - 7, -EDGE + 7)} fill={p.line} /><path d={strip(EDGE - 7, EDGE + 7)} fill={p.line} />
        {dashes}
        <ellipse cx={cam.vpx + 40} cy={vpy + 34} rx={240} ry={34} fill="#FFFFFF" opacity={0.07} />
        {ground}
        {objs.map((o) => o.node)}
        <rect x={-20} y={vpy - 16} width={W + 40} height={70} fill={p.haze} opacity={0.22} />
        {children}
      </svg>
    </AbsoluteFill>
  );
};

/** A flat shape on the road between two depths (for brackets and marks): the path of the quad [xa, xb] × [z0, z1]. */
export const roadQuad = (cam: ChaseCam, xa: number, xb: number, z0: number, z1: number) => {
  const a = chaseProject(cam, xa, z0), b = chaseProject(cam, xb, z0), c = chaseProject(cam, xb, z1), d = chaseProject(cam, xa, z1);
  return `M ${f1(a.x)} ${f1(a.y)} L ${f1(b.x)} ${f1(b.y)} L ${f1(c.x)} ${f1(c.y)} L ${f1(d.x)} ${f1(d.y)} Z`;
};
export const chaseHash = hash;
