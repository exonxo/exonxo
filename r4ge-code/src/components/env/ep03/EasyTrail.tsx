import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useSvgId} from '../common';
import {hash} from '../../../lib/anim';
import {
  Banyan, BambooClump, CoconutPalm, H, Neem, P3, Shrub, SideBackdrop, StubbleField, W, f1, mix, rnd, rowScatter, scatter,
} from './kit3';
import {
  Cracks, GMap, GravelPaths, Hazard, HazardKind, Pothole, R3, RockPaths, RockSpec, SkewTiles, TreeShadow, TuftPaths, Washboard, XY, blob, crackD, gravelD, lineD, polyD,
  rocksD, sideB, sideMap, tileSpec, tuftsD, visibleTiles, washboardD,
} from './rough';

/**
 * EASY TRAIL — side-scrolling view of the short, easy, dry trail for the final ride (Ep03 §8).
 * v3 ("more bad roads"): a rough-but-rideable village track: a gravel bed with two wheel ruts
 * (the bikes ride the near one), a dry grass crown between them in places, washboard ripples,
 * embedded stones and the odd small pothole / dip OFF the riding line, dusty shoulders, grassy
 * edges with tufts, flowering lantana, neem / palms / bamboo / a banyan beyond, open paddy
 * country to the horizon. The ground only undulates a little (±3 cm): no slopes, no mud, no water.
 * `hazards` lets a scene place a pothole / rock cluster / rut / loose gravel / washboard at a
 * world x so the rider can be steered around it (default: just to the camera side of the riding
 * line; `off` cm moves it across the trail, 0 = on the riding line).
 *
 * Riders travel RIGHT; the world slides left by `scroll` px. WORLD x = screen x + scroll on the
 * riding line. Wheels sit on EASY_TRAIL.trailY(worldX) — use bikeOn() to get the ground y and the
 * small pitch for a bike whose rear axle is at worldX.
 * Optional `bumps` add a small, smooth hump across the trail (for the "knees and elbows absorb it"
 * body-position beat); pass the same list to trailY/bikeOn.
 */
const HORIZON = 900;
const BASE_Y = 1300;
const PX = 2.4;
const FAR_EDGE = 1232;
const NEAR_EDGE = 1376;

export type TrailBump = {
  /** world x of the hump crest (px on the riding line) */
  x: number;
  /** crest height, cm (default 6) */
  h?: number;
  /** half-width, px (default 110) */
  w?: number;
};

export type TrailHazard = {
  /** world x of the hazard's centre (px on the riding line) */
  x: number;
  kind: HazardKind;
  /** size along the trail, cm (defaults per kind: pothole 60, rocks 90, rut 320, gravel 170, washboard 220) */
  w?: number;
  /** cm across the trail from the riding line, + = toward the camera. Default 36 (washboard: 0, spans the trail) */
  off?: number;
  seed?: number;
};

const undulate = (wx: number) => 4.2 * Math.sin(wx / 290) + 2.4 * Math.sin(wx / 113 + 1.7) + 1.2 * Math.sin(wx / 47 + 0.4);
const bumpAt = (wx: number, bumps: TrailBump[] = []) => {
  let d = 0;
  for (const b of bumps) {
    const w = b.w ?? 110;
    const t = (wx - b.x) / w;
    if (Math.abs(t) < 1) d += (b.h ?? 6) * PX * 0.5 * (1 + Math.cos(Math.PI * t));
  }
  return d;
};
/** screen y of the riding surface at world x */
const trailY = (worldX: number, bumps: TrailBump[] = []) => BASE_Y + undulate(worldX) - bumpAt(worldX, bumps);

export const EASY_TRAIL = {
  horizonY: HORIZON,
  /** mean tyre-contact line (px) */
  baseY: BASE_Y,
  /** px per cm on the riding line */
  pxPerCm: PX,
  scale: PX,
  /** dirt band edges (approx, px) */
  farEdgeY: FAR_EDGE,
  nearEdgeY: NEAR_EDGE,
  /** ground y (px) under world x on the riding line */
  trailY,
  /** pitch (deg, + = nose down) of a bike whose rear axle is at worldX, wheelbase in cm */
  bikeOn: (worldX: number, wheelbaseCm: number, bumps: TrailBump[] = []) => {
    const yr = trailY(worldX, bumps);
    const yf = trailY(worldX + wheelbaseCm * PX, bumps);
    return {y: yr, rot: (Math.atan2(yf - yr, wheelbaseCm * PX) * 180) / Math.PI};
  },
} as const;


/* ------------------------------------------------------------------ trail dressing (world tiles) */

const VPX = W / 2;
const TP = 960; // world tile on the riding line, px (= 400 cm)
const TPC = TP / PX;
const bOf = (y: number) => sideB(HORIZON, BASE_Y, y);
const yOfB = (b: number) => HORIZON + ((BASE_Y - HORIZON) * 500) / (500 - b);
const B_FAR = bOf(FAR_EDGE); // ≈ -102 cm
const B_NEAR = bOf(NEAR_EDGE); // ≈ +80 cm
const RUT_FAR = -58; // far wheel rut, cm across (the bikes ride the near one at 0)
const CROWN: [number, number] = [-46, -22];
const rowsB = (y0: number, y1: number) => (t: number) => bOf(y0 + t * (y1 - y0));

/** dusty shoulders either side of the trail (drawn under the trail) */
const buildShoulders = (n: number, G: GMap): React.ReactNode => {
  const a0 = n * TPC;
  const a1 = a0 + TPC;
  const sd = n * 6.37 + 11;
  const strip = (key: string, inner: number, outer: (a: number) => number, fill: string, op: number) => {
    const A: XY[] = [];
    const B: XY[] = [];
    for (let a = a0 - 1; a <= a1 + 1.5; a += 20) {
      A.push(G(a, inner));
      B.push(G(a, outer(a)));
    }
    return <path key={key} d={polyD([...A, ...B.reverse()])} fill={fill} opacity={op} />;
  };
  return (
    <g>
      {strip('f2', B_FAR + 8, (a) => B_FAR - 46 - 14 * Math.sin(a / 90 + 1) - 8 * Math.sin(a / 31), '#B9B77A', 0.55)}
      {strip('f1', B_FAR + 8, (a) => B_FAR - 26 - 9 * Math.sin(a / 70) - 5 * Math.sin(a / 23 + 2), '#CDB58A', 0.9)}
      {strip('n2', B_NEAR - 8, (a) => B_NEAR + 52 + 14 * Math.sin(a / 85 + 2) + 8 * Math.sin(a / 27), '#B9B77A', 0.55)}
      {strip('n1', B_NEAR - 8, (a) => B_NEAR + 30 + 9 * Math.sin(a / 64 + 1) + 5 * Math.sin(a / 21), '#CDB58A', 0.9)}
      <GravelPaths d={gravelD(G, a0, a1, B_FAR - 40, B_FAR + 4, 70, sd, 0.6, 1.8)} />
      <GravelPaths d={gravelD(G, a0, a1, B_NEAR - 4, B_NEAR + 44, 60, sd + 1, 0.6, 1.6, 0.5, {maxPx: 4.5})} />
    </g>
  );
};

/** flat dressing on the trail itself (drawn over the trail polygon) */
const buildTrail = (n: number, G: GMap): React.ReactNode => {
  const a0 = n * TPC;
  const a1 = a0 + TPC;
  const sd = n * 8.91 + 5;
  const at = (t: number) => a0 + t * TPC;
  const out: React.ReactNode[] = [];
  // tonal patches (packed vs loose)
  for (let i = 0; i < 4; i++) {
    const r = rnd(sd * 1.7 + i * 3.3);
    out.push(<path key={`t${i}`} d={polyD(blob(G, at(rnd(sd + i * 2.1)), -88 + r * 150, 60 + r * 90, 7 + rnd(sd * 2.3 + i) * 9, sd + i, 16, 0.2))} fill={i % 2 ? R3.hardLight : R3.hardShade} opacity={i % 2 ? 0.4 : 0.2} />);
  }
  // dry grass crown between the wheel ruts, in places
  for (let i = 0; i < 2; i++) {
    if (rnd(sd * 2.9 + i * 7.1) > 0.62) continue;
    const c0 = at(i * 0.5 + rnd(sd + i) * 0.12);
    const c1 = c0 + TPC * (0.22 + rnd(sd * 1.3 + i) * 0.2);
    const A: XY[] = [];
    const B: XY[] = [];
    for (let a = c0; a <= c1 + 0.1; a += (c1 - c0) / 12) {
      const tp = Math.max(0, Math.sin((Math.PI * (a - c0)) / (c1 - c0))) ** 0.6;
      const mid = (CROWN[0] + CROWN[1]) / 2 + 2 * Math.sin(a / 40);
      A.push(G(a, mid - 11 * tp - 2 * rnd(a)));
      B.push(G(a, mid + 10 * tp + 2 * rnd(a * 1.3)));
    }
    out.push(<path key={`cr${i}`} d={polyD([...A, ...B.reverse()])} fill="#A9A562" opacity={0.75} />);
  }
  // washboard ripples across the trail
  if (rnd(sd * 3.7) < 0.55) {
    const c = at(0.15 + rnd(sd * 5.9) * 0.6);
    out.push(<Washboard key="wb" d={washboardD(G, c - 70, c + 70, B_FAR + 10, B_NEAR - 16, 14, sd)} opacity={0.6} />);
  }
  // a small pothole / dip off the riding line (between the ruts or on the far side)
  if (rnd(sd * 4.3) < 0.5) {
    const far = rnd(sd * 6.7) > 0.5;
    out.push(<Pothole key="ph" G={G} a={at(0.1 + rnd(sd * 8.3) * 0.8)} b={far ? -80 + hash(sd) * 6 : -34 + hash(sd) * 5} w={30 + rnd(sd * 9.1) * 16} seed={sd} />);
  }
  // dry cracks in the packed clay
  out.push(<Cracks key="ck" d={crackD(G, at(rnd(sd * 1.9)), -70 + rnd(sd * 2.7) * 110, 40 + rnd(sd) * 40, rnd(sd * 3.1) * 6.3, sd)} s={1.1} color={R3.hardDeep} lit={R3.hardLight} opacity={0.5} />);
  // embedded flat stones (worn level with the surface)
  const flat: string[] = [];
  const flatSh: string[] = [];
  for (let i = 0; i < 7; i++) {
    const a = at(rnd(sd * 2.3 + i * 1.7));
    const b = B_FAR + 10 + rnd(sd * 3.9 + i * 2.9) * (B_NEAR - B_FAR - 26);
    const r = 3 + rnd(sd * 5.1 + i) * 5;
    flatSh.push(polyD(blob(G, a - 0.6, b + 1.3, r * 1.35, r * 0.75, sd + i, 9, 0.18)));
    flat.push(polyD(blob(G, a, b, r * 1.3, r * 0.7, sd + i, 9, 0.18)));
  }
  out.push(<path key="fs" d={flatSh.join(' ')} fill={R3.hardDeep} opacity={0.55} />);
  out.push(<path key="fl" d={flat.join(' ')} fill="#D9CDB6" />);
  // gravel bed: dense along the edges and the crown, sparse in the ruts
  out.push(<GravelPaths key="g0" d={gravelD(G, a0, a1, B_FAR + 2, RUT_FAR - 9, 130, sd + 2, 0.7, 2.2)} />);
  out.push(<GravelPaths key="g1" d={gravelD(G, a0, a1, CROWN[0] - 3, CROWN[1] + 8, 110, sd + 3, 0.7, 2.2)} />);
  out.push(<GravelPaths key="g2" d={gravelD(G, a0, a1, 0, 0, 190, sd + 4, 0.7, 2.2, 0.5, {maxPx: 5.5, bAt: rowsB(yOfB(13), yOfB(B_NEAR - 6))})} />);
  out.push(<GravelPaths key="g3" d={gravelD(G, a0, a1, -11, 11, 26, sd + 5, 0.5, 1.1)} opacity={0.8} />);
  return <g>{out}</g>;
};

type Up = {a: number; b: number; r: number; seed: number; kind: 0 | 1 | 2};
/** upright scatter per tile: stones on the trail (never on the riding line), tufts on the crown and shoulders */
const tileUprights = (n: number): Up[] => {
  const sd = n * 4.83 + 7;
  const out: Up[] = [];
  for (let i = 0; i < 7; i++) {
    const z = rnd(sd + i * 2.9);
    const b = z < 0.35 ? B_FAR + 6 + rnd(sd * 1.7 + i) * 26 : z < 0.6 ? CROWN[0] + rnd(sd * 1.7 + i) * (CROWN[1] - CROWN[0]) : 20 + rnd(sd * 1.7 + i) * (B_NEAR - 30);
    out.push({a: (n + rnd(sd * 2.3 + i * 1.1)) * TPC, b, r: 2.4 + rnd(sd * 3.1 + i) ** 2 * 4.2, seed: sd + i, kind: 0});
  }
  for (let i = 0; i < 12; i++) {
    const z = rnd(sd * 4.1 + i * 3.7);
    const b = z < 0.3 ? CROWN[0] + 4 + rnd(sd + i) * (CROWN[1] - CROWN[0] - 8) : z < 0.65 ? B_FAR - 4 - rnd(sd + i) * 40 : B_NEAR + 14 + rnd(sd + i) * 44;
    out.push({a: (n + rnd(sd * 5.3 + i * 1.9)) * TPC, b, r: (z < 0.3 ? 5 : 8) + rnd(sd * 6.7 + i) * 7, seed: sd * 2 + i, kind: rnd(sd * 7.9 + i) > (z < 0.3 ? 0.25 : 0.55) ? 2 : 1});
  }
  return out;
};

const HAZ_OFF = 36;

export const EasyTrail: React.FC<{
  frame: number;
  /** px travelled (world slides left) */
  scroll: number;
  bumps?: TrailBump[];
  /** hazards placed on the trail (world x), for "steer around it" beats */
  hazards?: TrailHazard[];
  /** soft out-of-focus foreground grass at the very bottom (default true) */
  foreground?: boolean;
  children?: React.ReactNode;
}> = ({frame, scroll, bumps = [], hazards = [], foreground = true, children}) => {
  const id = useSvgId('et');
  const dAt = (wx: number) => undulate(wx) - bumpAt(wx, bumps);
  const G = sideMap(HORIZON, BASE_Y, PX, VPX, scroll, dAt);
  // edges follow the undulation (a hump lifts the whole cross-section)
  const step = 10;
  const top: string[] = [];
  const bot: string[] = [];
  for (let x = -40; x <= W + 40; x += step) {
    const wx = x + scroll;
    const d = dAt(wx);
    const nf = 3 * Math.sin(wx / 37) + 2 * Math.sin(wx / 13 + 2);
    const nn = 3 * Math.sin(wx / 41 + 1) + 2.5 * Math.sin(wx / 17);
    top.push(`${x} ${f1(FAR_EDGE + d * 0.7 + nf)}`);
    bot.push(`${x} ${f1(NEAR_EDGE + d * 1.1 + nn)}`);
  }
  const trailPath = `M ${top.join(' L ')} L ${bot.slice().reverse().join(' L ')} Z`;
  const yOfEdge = (x: number, near: boolean) => {
    const wx = x + scroll;
    const d = dAt(wx);
    return near ? NEAR_EDGE + d * 1.1 : FAR_EDGE + d * 0.7;
  };

  // the two wheel ruts follow the undulation exactly (the bikes ride the near one)
  const rut = (b: number, hw: number, sd: number) => {
    const A: XY[] = [];
    const B: XY[] = [];
    const a0 = Math.floor((scroll - 420) / 48) * 20;
    const a1 = (scroll + W + 420) / PX;
    for (let a = a0; a <= a1; a += 20) {
      const wob = 1.6 * Math.sin(a / 37 + sd) + 1.2 * Math.sin(a / 13 + sd * 2);
      A.push(G(a, b - hw + wob));
      B.push(G(a, b + hw + wob * 0.6));
    }
    return {band: polyD([...A, ...B.slice().reverse()]), topL: lineD(A), botL: lineD(B)};
  };
  const ruts = [rut(RUT_FAR, 7.5, 1), rut(-0.5, 9.5, 2)];

  // upright scatter: stones + tufts, projected per frame and batched
  const stones: RockSpec[] = [];
  const tufts: {x: number; y: number; h: number; seed: number}[][] = [[], []];
  for (const n of visibleTiles(scroll, TP, VPX, 0.72, 60)) {
    for (const u of tileSpec('et-up', n, tileUprights)) {
      const p = G(u.a, u.b);
      if (p.x < -60 || p.x > W + 60) continue;
      if (u.kind === 0) stones.push({x: p.x, y: p.y, r: u.r * p.s, seed: u.seed});
      else tufts[u.kind - 1].push({x: p.x, y: p.y, h: u.r * p.s, seed: u.seed});
    }
  }
  // grassy edges (a well-defined path) + verge tufts, batched
  const edgeFar: {x: number; y: number; h: number; seed: number}[][] = [[], []];
  scatter(scroll, 1, 34, 81, 80).forEach(({k, x, r, r2}) => edgeFar[r2 > 0.62 ? 1 : 0].push({x, y: yOfEdge(x, false) + 3, h: 10 + r * 14, seed: k * 3}));
  rowScatter(scroll, HORIZON, BASE_Y, 3, 41, 1200, FAR_EDGE - 4, 70).forEach((g) => edgeFar[g.r2 > 0.6 ? 1 : 0].push({x: g.x, y: g.y, h: (16 + g.r * 14) * g.k, seed: Math.round(g.x * 3 + g.y)}));
  const edgeNear: {x: number; y: number; h: number; seed: number}[][] = [[], []];
  scatter(scroll, 1.04, 30, 91, 80).forEach(({k, x, r, r2}) => edgeNear[r2 > 0.7 ? 1 : 0].push({x, y: yOfEdge(x, true) + 4, h: 9 + r * 12, seed: k * 5 + 1}));
  rowScatter(scroll, HORIZON, BASE_Y, 3, 97, NEAR_EDGE + 24, 1500, 120).forEach((g) => edgeNear[g.r2 > 0.7 ? 1 : 0].push({x: g.x, y: g.y, h: (12 + g.r * 12) * g.k, seed: Math.round(g.x + g.y)}));
  rowScatter(scroll, HORIZON, BASE_Y, 2, 107, 1484, 1506, 46).forEach((g) => edgeNear[g.r2 > 0.6 ? 1 : 0].push({x: g.x, y: g.y + 6, h: (12 + g.r * 12) * g.k, seed: Math.round(g.x * 2 + g.y)}));

  const trees = scatter(scroll, 0.72, 380, 23, 460);

  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <linearGradient id={`${id}-dirt`} x1={0} y1={FAR_EDGE} x2={0} y2={NEAR_EDGE + 10} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor={mix(P3.soilLight, '#FFFFFF', 0.06)} />
            <stop offset={0.6} stopColor={P3.soilLight} />
            <stop offset={1} stopColor={P3.soil} />
          </linearGradient>
          <linearGradient id={`${id}-verge`} x1={0} y1={1120} x2={0} y2={H} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor="#93B860" />
            <stop offset={0.25} stopColor="#7AA64C" />
            <stop offset={1} stopColor="#5C8C3A" />
          </linearGradient>
          <linearGradient id={`${id}-stub`} x1={0} y1={1500} x2={0} y2={H} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor="#E2CF8A" stopOpacity={0.5} />
            <stop offset={1} stopColor="#9C8440" stopOpacity={0.35} />
          </linearGradient>
          <filter id={`${id}-soft`} x="-30%" y="-80%" width="160%" height="260%">
            <feGaussianBlur stdDeviation={6} />
          </filter>
          <filter id={`${id}-fg`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={7} />
          </filter>
        </defs>

        <SideBackdrop id={id} frame={frame} scroll={scroll} horizon={HORIZON} fieldsTo={1130} seed={7} />

        {/* the verge beyond + near the trail */}
        <rect x={-20} y={1120} width={W + 40} height={H - 1120} fill={`url(#${id}-verge)`} />
        {/* mowing / wind stripes in the grass (subtle value variation) */}
        {rowScatter(scroll, HORIZON, BASE_Y, 5, 3, 1130, 1215, 260).map((g) => (
          <ellipse key={g.key} cx={f1(g.x)} cy={f1(g.y)} rx={f1(90 * g.k)} ry={f1(5 * g.k)} fill={g.r2 > 0.5 ? '#A9CC70' : '#5E8E3C'} opacity={0.3} filter={`url(#${id}-soft)`} />
        ))}
        {/* trees + bushes just beyond the trail (0.75 – 0.85 parallax), with flat cut shadows */}
        {trees.map(({k, x, r, r2}) => (r < 0.52 ? <TreeShadow key={`ts${k}`} x={x} y={1154} w={r < 0.1 ? 420 : r < 0.24 ? 300 : r < 0.42 ? 190 : 210 + r2 * 40} h={r < 0.1 ? 34 : 24} seed={k} opacity={0.22} /> : null))}
        {trees.map(({k, x, r, r2}) =>
          r < 0.1 ? <Banyan key={`b${k}`} x={x} y={1150} size={380 + r2 * 120} seed={k * 3 + 1} haze={0.06} /> :
          r < 0.24 ? <Neem key={`n${k}`} x={x} y={1148} size={280 + r2 * 110} seed={k * 5} haze={0.05} /> :
          r < 0.42 ? <CoconutPalm key={`p${k}`} x={x} y={1152} h={420 + r2 * 160} seed={k * 7} haze={0.05} kind={r2 > 0.8 ? 'toddy' : 'coconut'} /> :
          r < 0.52 ? <BambooClump key={`c${k}`} x={x} y={1150} s={200 + r2 * 80} seed={k * 9} haze={0.05} /> : null,
        )}
        {scatter(scroll, 0.86, 170, 31, 300).map(({k, x, r, r2}) => (r < 0.7 ? <Shrub key={`s${k}`} x={x} y={1196 + r2 * 10} w={70 + r * 90} seed={k * 11} flowers={r2 > 0.45} /> : null))}

        {/* dusty shoulders, then THE TRAIL */}
        <SkewTiles id="et-sh" scroll={scroll} period={TP} horizon={HORIZON} refY={BASE_Y} pxPerCm={PX} vpx={VPX} kMin={0.7} build={buildShoulders} />
        <TuftPaths d={tuftsD(edgeFar[0])} />
        <TuftPaths d={tuftsD(edgeFar[1])} dry />
        <path d={trailPath} fill={`url(#${id}-dirt)`} />
        <SkewTiles id="et-tr" scroll={scroll} period={TP} horizon={HORIZON} refY={BASE_Y} pxPerCm={PX} vpx={VPX} kMin={0.8} build={buildTrail} />
        {/* wheel ruts: packed floor, shaded upper wall, lit lower lip */}
        {ruts.map((r, i) => (
          <g key={i}>
            <path d={r.band} fill={R3.hardShade} opacity={i ? 0.42 : 0.34} />
            <path d={r.topL} fill="none" stroke={R3.hardDeep} strokeWidth={i ? 2.6 : 2} opacity={0.55} />
            <path d={r.botL} fill="none" stroke="#EFD9B0" strokeWidth={i ? 2.4 : 1.8} opacity={0.9} />
          </g>
        ))}
        {/* humps (TrailBump): a clear mound at the riding line, its crest IS the riding surface */}
        {bumps.map((b, i) => {
          const w = b.w ?? 110;
          const x0 = b.x - scroll;
          if (x0 < -w * 3 || x0 > W + w * 3) return null;
          const hpx = (b.h ?? 6) * PX;
          const N = 18;
          const topPts: XY[] = [];
          const band: XY[] = [];
          const front: XY[] = [];
          for (let j = 0; j <= N; j++) {
            const t = -1 + (2 * j) / N;
            const wx = b.x + t * w * 1.04;
            const bell = Math.sqrt(Math.max(0, 1 - t * t));
            const y = trailY(wx, bumps);
            topPts.push({x: wx - scroll, y});
            band.push({x: wx - scroll - 1.5, y: y + (2 + hpx * 0.42) * bell});
            front.push({x: wx - scroll - 6, y: BASE_Y + undulate(wx) + (22 + hpx * 1.1) * bell});
          }
          const ac = b.x / PX;
          const wc = w / PX;
          // the ridge carries on across the trail behind the mound: shaded left flank, lit right flank
          const flank = (u0: number, u1: number) => polyD([G(ac + u0 * wc, B_FAR + 8), G(ac + u1 * wc, B_FAR + 8), G(ac + u1 * wc, -2), G(ac + u0 * wc, -2)]);
          const iS = Math.round(N * 0.34);
          const shade = [...topPts.slice(0, iS + 1), front[Math.round(N * 0.3)], ...front.slice(0, Math.round(N * 0.3)).reverse()];
          const yb = BASE_Y + undulate(b.x);
          const rocks: RockSpec[] = [0.62, 0.3, -0.18].map((t, j) => ({x: x0 + t * w, y: yb + 8 + j * 5 + hpx * 0.3, r: 5 + j * 1.5, seed: b.x * 0.01 + j}));
          return (
            <g key={i}>
              <path d={flank(-0.95, -0.1)} fill={R3.hardShade} opacity={0.5} />
              <path d={flank(0.0, 0.85)} fill="#F3DEB6" opacity={0.6} />
              {/* cast shadow to the left, then the mound: darker face toward the camera, lit crest band */}
              <path d={polyD(Array.from({length: 14}, (_, j) => ({x: x0 - w * 0.9 + w * 0.5 * Math.cos((j / 14) * Math.PI * 2), y: yb + 12 + 10 * Math.sin((j / 14) * Math.PI * 2)})))} fill={R3.cut} opacity={0.22} />
              <path d={polyD([...topPts, ...front.slice().reverse()])} fill="#BD9566" />
              <path d={polyD(shade)} fill="#96724A" />
              <path d={polyD([...topPts.slice(iS), ...band.slice(iS).reverse()])} fill="#F6E4BE" />
              <path d={lineD(front.slice(1, N))} fill="none" stroke={R3.hardDeep} strokeWidth={2.6} opacity={0.55} strokeLinecap="round" />
              <path d={lineD(topPts)} fill="none" stroke={R3.rockLine} strokeWidth={1.4} opacity={0.7} strokeLinecap="round" />
              <GravelPaths d={gravelD((u, v) => ({x: x0 + (u - 0.5) * w * 1.5, y: yb + 10 + v * (hpx * 0.8 + 14) - hpx * (1 - Math.abs(u - 0.5) * 2) * 0.4, s: PX}), 0, 1, 0, 1, 18, b.x * 0.01 + i, 0.8, 2)} />
              <RockPaths d={rocksD(rocks)} line={0.8} />
            </g>
          );
        })}
        {/* scene-placed hazards */}
        {hazards.map((h, i) => {
          const x = h.x - scroll;
          if (x < -700 || x > W + 700) return null;
          return <Hazard key={`hz${i}`} G={G} kind={h.kind} a={h.x / PX} b={h.off ?? (h.kind === 'washboard' ? -8 : HAZ_OFF)} w={h.w} seed={h.seed ?? h.x * 0.013 + i} />;
        })}
        <TuftPaths d={tuftsD(tufts[0])} />
        <TuftPaths d={tuftsD(tufts[1])} dry />
        <RockPaths d={rocksD(stones)} line={0.8} />

        {children}

        {/* near edge tufts drawn over wheels' lower shadow area (short, so they never hide the tyres) */}
        <TuftPaths d={tuftsD(edgeNear[0])} />
        <TuftPaths d={tuftsD(edgeNear[1])} dry />
        {rowScatter(scroll, HORIZON, BASE_Y, 2, 99, NEAR_EDGE + 30, 1480, 210).map((g) => (
          <circle key={g.key} cx={f1(g.x)} cy={f1(g.y)} r={f1(2.4 * g.k)} fill={g.r2 > 0.5 ? '#FFF4C2' : '#F2C94C'} opacity={0.9} />
        ))}
        {/* lower foreground: a low grassy bund, then harvested paddy (golden stubble) */}
        <rect x={-20} y={1500} width={W + 40} height={H - 1500} fill="#C9AE6C" />
        <rect x={-20} y={1500} width={W + 40} height={H - 1500} fill={`url(#${id}-stub)`} />
        <StubbleField scroll={scroll} horizon={HORIZON} refY={BASE_Y} y0={1528} y1={1935} rows={15} seed={5} />
        <path d={`M -20 1484 Q 540 1476 ${W + 20} 1486 L ${W + 20} 1512 Q 540 1520 -20 1510 Z`} fill="#6E9A44" />
        <path d={`M -20 1508 Q 540 1518 ${W + 20} 1508 L ${W + 20} 1516 Q 540 1526 -20 1516 Z`} fill={R3.cut} opacity={0.16} />
        {foreground && (
          <g filter={`url(#${id}-fg)`} opacity={0.95}>
            {scatter(scroll, 1.7, 140, 7, 300).map(({k, x, r}) =>
              r < 0.6 ? <TuftFg key={k} x={x} h={130 + r * 130} seed={k * 5 + 200} dry={r > 0.45} /> : null,
            )}
            {scatter(scroll, 1.5, 900, 3, 600).map(({k, x, r}) => (r < 0.5 ? <Shrub key={`fs${k}`} x={x} y={H + 60} w={300 + r * 160} seed={k} flowers /> : null))}
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};

const TuftFg: React.FC<{x: number; h: number; seed: number; dry: boolean}> = ({x, h, seed, dry}) => {
  const d = tuftsD([{x, y: H + 30, h, seed}]);
  return (
    <g>
      <path d={d.dark} fill={dry ? '#8F8A4A' : '#4E7E34'} />
      <path d={d.lit} fill="#86B256" />
    </g>
  );
};
