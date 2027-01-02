import React from 'react';
import {AbsoluteFill} from 'remotion';
import {hash} from '../../../lib/anim';
import {useSvgId} from '../common';
import {BambooClump, CoconutPalm, H, Neem, P3, Shrub, SideBackdrop, Tuft, W, f1, mix, rnd, scatter} from './kit3';
import {laneGround, TAR_EDGES} from './PracticeLane';
import {
  Cracks, GMap, GravelPaths, Pothole, R3, RockPaths, RockSpec, Rut, SkewTiles, TreeShadow, TuftPaths, Washboard, XY, blob, crackD, gravelD, lineD, polyD, rocksD,
  rutD, sideB, sideMap, tileSpec, tuftsD, visibleTiles, washboardD,
} from './rough';

/**
 * ROUGH ROAD SHOWCASE — a side-scrolling strip that runs through the surfaces a beginner meets,
 * in order of difficulty, for the "read the road" teaching beat:
 *
 *   broken tarmac → gravel → hard-packed dirt → ruts + washboard → loose rocks → soft sand
 *
 * Same camera as PracticeLane (riders travel RIGHT, the world slides left by `scroll` px, 1:1 on
 * the lane line laneY = 1300, 2.4 px/cm). Each zone is ROUGH_ROAD.zoneLength px long on the lane
 * line; ROUGH_ROAD.zones gives every zone's world x-range (screen x = worldX - scroll on laneY).
 *
 * `notYet` marks the LAST n zones (or everything from a zone id on) as "not yet" territory for a
 * beginner on a road bike: a flat cool shade falls over them and they get visibly more chaotic
 * (deeper ruts, bigger rocks). `notYetAmount` (0..1) animates that in.
 * Nothing here is a mud pit, a water crossing or a slope: it is all dry and flat.
 */
const HORIZON = 900;
const LANE_Y = 1300;
const PX = 2.4;
const VPX = W / 2;
const BACK_Y = 1150;
const ZL = 900; // px per zone on the lane line
const TP = 450; // world tile (two per zone)
const TPC = TP / PX;

export type RoadZoneId = 'tarmac' | 'gravel' | 'hardpack' | 'ruts' | 'rocks' | 'sand';
const ORDER: RoadZoneId[] = ['tarmac', 'gravel', 'hardpack', 'ruts', 'rocks', 'sand'];
const LABEL: Record<RoadZoneId, string> = {tarmac: 'BROKEN TARMAC', gravel: 'GRAVEL', hardpack: 'HARD-PACKED DIRT', ruts: 'RUTS + WASHBOARD', rocks: 'LOOSE ROCKS', sand: 'SOFT SAND'};
const ZONES = ORDER.map((id, index) => ({id, index, label: LABEL[id], x0: index * ZL, x1: (index + 1) * ZL, mid: (index + 0.5) * ZL}));

const depthK = (y: number) => (y - HORIZON) / (LANE_Y - HORIZON);
const toScreen = (worldX: number, scroll: number, y: number = LANE_Y) => {
  const k = depthK(y);
  return {x: VPX + (worldX - scroll - VPX) * k, y, s: PX * k};
};

export const ROUGH_ROAD = {
  horizonY: HORIZON,
  /** tyre-contact line (px) and px per cm on it */
  laneY: LANE_Y,
  pxPerCm: PX,
  scale: PX,
  /** px per zone on the lane line */
  zoneLength: ZL,
  /** zones in order of difficulty */
  order: ORDER,
  /** every zone's world x-range on the lane line: {id, index, label, x0, x1, mid} */
  zones: ZONES,
  /** total length of the six zones, px */
  length: ORDER.length * ZL,
  /** [x0, x1] of a zone (world px) */
  zoneX: (id: RoadZoneId): [number, number] => [ORDER.indexOf(id) * ZL, (ORDER.indexOf(id) + 1) * ZL],
  /** zone under a world x (the tarmac runs on before 0, the sand after the end) */
  zoneAt: (worldX: number): RoadZoneId => ORDER[Math.max(0, Math.min(ORDER.length - 1, Math.floor(worldX / ZL)))],
  /** scroll that puts a zone's point `at` (0..1 along it) at screen x (default: its middle at the frame centre) */
  scrollFor: (id: RoadZoneId, at = 0.5, screenX = VPX) => (ORDER.indexOf(id) + at) * ZL - screenX,
  /** world x (on the lane line) → screen {x, y, s} at ground row y (default laneY) */
  toScreen,
  depthK,
} as const;

const bOf = (y: number) => sideB(HORIZON, LANE_Y, y);
const B_FAR = bOf(BACK_Y + 2);
const B_NEAR = bOf(H + 40);
const TRK: [number, number] = [-150, 128]; // the track, cm across
const rowsB = (y0: number, y1: number) => (t: number) => bOf(y0 + t * (y1 - y0));
const yOfB = (b: number) => HORIZON + ((LANE_Y - HORIZON) * 500) / (500 - b);
const zoneOfTile = (n: number): RoadZoneId => ORDER[Math.max(0, Math.min(ORDER.length - 1, Math.floor((n * TP) / ZL)))];
const span = (a: number, b: number, step: number) => {
  const n = Math.max(1, Math.ceil((b - a) / step));
  return Array.from({length: n + 1}, (_, i) => a + ((b - a) * i) / n);
};
const trkFar = (a: number) => TRK[0] + 7 * Math.sin(a / 83 + 1) + 4 * Math.sin(a / 29);
const trkNear = (a: number) => TRK[1] + 7 * Math.sin(a / 71 + 2) + 4 * Math.sin(a / 23 + 1);
// the long ruts are functions of absolute a so they run on across tiles
const rutA = (a: number) => -6 + 9 * Math.sin(a / 130) + 4 * Math.sin(a / 47 + 1);
const rutB = (a: number) => -72 + 8 * Math.sin(a / 110 + 2) + 4 * Math.sin(a / 39);
const rutC = (a: number) => 58 + 12 * Math.sin(a / 150 + 4);

const buildTile = (n: number, G: GMap, part: 'base' | 'top'): React.ReactNode => {
  const zone = zoneOfTile(n);
  const a0 = n * TPC;
  const a1 = a0 + TPC;
  const sd = n * 9.37 + 3;
  const at = (t: number) => a0 + t * TPC;
  const s0 = G(a0, 0).s;
  // `base` = the opaque sheets, drawn for all tiles before any dressing (no cut-offs at tile seams)
  const base: React.ReactNode[] = [];
  const out: React.ReactNode[] = [];
  let cur = base;
  const band = (key: string, bA: (a: number) => number, bB: (a: number) => number, fill: string, opacity = 1, step = 15) => {
    const A = span(a0 - 0.15, a1 + 0.15, step).map((a) => G(a, bA(a)));
    const B = span(a0 - 0.15, a1 + 0.15, step).map((a) => G(a, bB(a)));
    cur.push(<path key={key} d={polyD([...A, ...B.reverse()])} fill={fill} opacity={opacity} />);
  };
  // dry, dusty verges either side of the track
  band('vf', () => B_FAR, (a) => trkFar(a) - 34 - 10 * Math.sin(a / 57), '#B9B77A', 0.5);
  band('vn', (a) => trkNear(a) + 44 + 12 * Math.sin(a / 61 + 1), () => B_NEAR, '#BDB67C', 0.42);
  // ragged start of a zone: tongues of this surface reach back over the previous one
  const SHEET: Record<RoadZoneId, string> = {tarmac: R3.tar, gravel: '#D6C9AF', hardpack: R3.hardLight, ruts: '#C29868', rocks: '#B8946A', sand: R3.sand};
  const zi = ORDER.indexOf(zone);
  const firstOfZone = zi > 1 && n === zi * 2 && n < ORDER.length * 2;
  if (firstOfZone) {
    for (let i = 0; i < 7; i++) {
      const b = TRK[0] + 14 + (i / 6) * (TRK[1] - TRK[0] - 28);
      out.push(<path key={`tg${i}`} d={polyD(blob(G, a0 - 6 - rnd(sd + i) * 26, b, 34 + rnd(sd * 2 + i) * 30, 21, sd + i, 14, 0.2))} fill={SHEET[zone]} opacity={zone === 'sand' ? 1 : 0.7} />);
    }
  }

  if (zone === 'tarmac') {
    base.push(<g key="lgb">{laneGround('paved', 1, a0, a1, G, false, 'base')}</g>);
    out.push(<g key="lg">{laneGround('paved', 1, a0, a1, G, false, 'top')}</g>);
    out.push(<Pothole key="ph2" G={G} a={at(0.3 + rnd(sd) * 0.4)} b={n % 2 ? 46 : -52} w={n % 2 ? 54 : 44} seed={sd + 2} ground="tar" />);
    const cr = [0, 1, 2, 3].map((i) => crackD(G, at(0.5 + hash(sd + i) * 0.3), 70 + hash(sd * 2 + i) * 30, 30 + i * 8, i * 1.6 + rnd(sd + i), sd + i * 2.3)).join(' ');
    out.push(<Cracks key="ag" d={cr} s={s0 * 0.5} />);
    if (Math.abs(a1 - ZL / PX) < 1) {
      // the tarmac gives way: a jagged broken end with the gravel showing through
      const endA = (b: number) => a1 - 4 - 9 * rnd(Math.round(b / 9) * 1.37) - (Math.abs(b + 40) < 46 ? 20 * (1 - Math.abs(b + 40) / 46) : 0) - (Math.abs(b - 90) < 30 ? 14 * (1 - Math.abs(b - 90) / 30) : 0);
      const edge = span(TAR_EDGES.farBase - 26, TAR_EDGES.nearBase + 26, 9).map((b) => ({b, p: G(endA(b), b)}));
      const cover = [...edge.map((e) => e.p), G(a1 + 1.2, TAR_EDGES.nearBase + 26), G(a1 + 1.2, TAR_EDGES.farBase - 26)];
      out.push(<path key="endc" d={polyD(cover)} fill="#D2C3A6" />);
      out.push(<path key="endl" d={lineD(edge.map((e) => ({x: e.p.x + 2.5, y: e.p.y + 1})))} fill="none" stroke={R3.tarEdge} strokeWidth={4.5} strokeLinejoin="round" opacity={0.9} />);
      out.push(<path key="endh" d={lineD(edge.map((e) => e.p))} fill="none" stroke={R3.tarBroken} strokeWidth={1.6} strokeLinejoin="round" />);
      out.push(<GravelPaths key="endg" d={gravelD(G, a1 - 34, a1 + 1, TAR_EDGES.farBase, TAR_EDGES.nearBase, 90, sd + 7, 0.8, 2.6)} fills={[R3.tarBroken, R3.tarShade, R3.tarEdge]} />);
    }
  } else if (zone === 'gravel' || zone === 'hardpack') {
    base.push(<g key="lgb">{laneGround(zone === 'gravel' ? 'gravel' : 'dirt', zone === 'gravel' ? 0.6 : 0.2, a0, a1, G, false, 'base')}</g>);
    out.push(<g key="lg">{laneGround(zone === 'gravel' ? 'gravel' : 'dirt', zone === 'gravel' ? 0.6 : 0.2, a0, a1, G, false, 'top')}</g>);
    if (zone === 'gravel' && n === 2) {
      // ragged start of the loose sheet on the verges (no ruler-straight seam beside the broken tarmac)
      for (let i = 0; i < 12; i++) {
        const near = i % 3 !== 0;
        const b = near ? TAR_EDGES.nearBase + 34 + rnd(sd + i * 1.3) * (B_NEAR - TAR_EDGES.nearBase - 40) : B_FAR + 6 + rnd(sd + i * 1.3) * (TAR_EDGES.farBase - B_FAR - 30);
        out.push(<path key={`vt${i}`} d={polyD(blob(G, a0 - 4 - rnd(sd * 2 + i) * 30, b, 40 + rnd(sd * 3 + i) * 50, near ? 26 : 12, sd + i, 14, 0.22))} fill="#D6C9AF" opacity={0.5} />);
      }
      // chunks of tarmac broken off the end of the road
      out.push(<GravelPaths key="ch" d={gravelD(G, a0, a0 + 60, TAR_EDGES.farBase, TAR_EDGES.nearBase, 60, sd, 1.2, 4.2)} fills={[R3.tarLight, R3.tarShade, R3.tarEdge]} />);
    }
  } else if (zone === 'ruts') {
    band('sheet', trkFar, trkNear, '#C29868', 0.55);
    cur = out;
    for (let i = 0; i < 3; i++) out.push(<path key={`t${i}`} d={polyD(blob(G, at(rnd(sd + i * 2.1)), -110 + rnd(sd * 1.7 + i) * 200, 70, 12, sd + i, 16, 0.2))} fill={i % 2 ? R3.hardLight : R3.hardShade} opacity={i % 2 ? 0.4 : 0.22} />);
    if (n % 2 === 0) out.push(<Washboard key="wb" d={washboardD(G, at(0.25), at(0.25) + 130, TRK[0] + 14, TRK[1] - 18, 14, sd)} opacity={0.75} />);
    out.push(<GravelPaths key="g" d={gravelD(G, a0, a1, 0, 0, 170, sd + 2, 0.7, 2.2, 0.5, {maxPx: 5, bAt: rowsB(yOfB(TRK[0]), yOfB(TRK[1]))})} />);
    out.push(<Rut key="r2" d={rutD(G, a0 - 1, a1 + 1, rutB, 17, 2, 12, false)} s={s0} />);
    out.push(<Rut key="r1" d={rutD(G, a0 - 1, a1 + 1, rutA, 21, 1, 12, false)} s={s0} />);
    if (n % 2) out.push(<Rut key="r3" d={rutD(G, at(0.1), at(0.9), rutC, 15, sd, 14)} s={s0} />);
  } else if (zone === 'rocks') {
    band('sheet', trkFar, trkNear, '#B8946A', 0.6);
    cur = out;
    for (let i = 0; i < 4; i++) out.push(<path key={`t${i}`} d={polyD(blob(G, at(rnd(sd + i * 2.1)), -110 + rnd(sd * 1.7 + i) * 200, 50 + rnd(sd + i) * 40, 14, sd + i, 16, 0.22))} fill={R3.hardShade} opacity={0.32} />);
    out.push(<GravelPaths key="g" d={gravelD(G, a0, a1, 0, 0, 420, sd + 2, 0.9, 3.4, 0.5, {maxPx: 7, bAt: rowsB(yOfB(TRK[0]), yOfB(TRK[1]))})} />);
  } else {
    // soft sand: a pale, rippled sheet with a wandering furrow where a tyre sank in
    band('sandsh', (a) => trkFar(a) - 3, (a) => trkFar(a) + 6, R3.sandShade, 0.9);
    band('sand', (a) => trkFar(a) + 3, trkNear, R3.sand);
    band('sandl', (a) => trkNear(a) - 7, trkNear, R3.sandLit, 0.9);
    cur = out;
    const rip: string[] = [];
    for (let i = 0; i < 11; i++) {
      const bb = TRK[0] + 16 + (i / 10) * (TRK[1] - TRK[0] - 30);
      const u0 = rnd(sd * 1.3 + i) * 0.4;
      rip.push(lineD(span(at(u0), at(Math.min(1, u0 + 0.35 + rnd(sd * 2.1 + i) * 0.4)), 9).map((a) => G(a, bb + 2.4 * Math.sin(a / 13 + i * 1.7)))));
    }
    out.push(<path key="rip" d={rip.join(' ')} fill="none" stroke={R3.sandShade} strokeWidth={Math.max(1, 0.8 * s0)} strokeLinecap="round" opacity={0.75} />);
    out.push(<path key="ripl" d={rip.join(' ')} fill="none" stroke={R3.sandLit} strokeWidth={Math.max(1, 0.7 * s0)} strokeLinecap="round" opacity={0.9} transform={`translate(0 ${f1(1.3 * s0)})`} />);
    const fur = (a: number) => -4 + 16 * Math.sin(a / 60) + 6 * Math.sin(a / 21 + 1);
    band('berm1', (a) => fur(a) - 22, (a) => fur(a) - 12, R3.sandLit, 0.95, 9);
    band('berm2', (a) => fur(a) + 12, (a) => fur(a) + 23, R3.sandLit, 0.95, 9);
    band('berm2s', (a) => fur(a) + 23, (a) => fur(a) + 27, R3.sandShade, 0.6, 9);
    out.push(<Rut key="fur" d={rutD(G, a0 - 1, a1 + 1, fur, 25, 5, 9, false)} s={s0} wall="#A98E5E" floor={R3.sandShade} lip={R3.sandLit} />);
    out.push(<GravelPaths key="g" d={gravelD(G, a0, a1, TRK[0], TRK[1], 26, sd + 2, 0.6, 1.4)} opacity={0.7} />);
  }
  return <g>{part === 'base' ? base : out}</g>;
};

/** extra disorder for "not yet" zones: deeper cross ruts, gouges, scattered debris */
const buildChaos = (n: number, G: GMap): React.ReactNode => {
  const zone = zoneOfTile(n);
  const a0 = n * TPC;
  const sd = n * 5.11 + 41;
  const s0 = G(a0, 0).s;
  const at = (t: number) => a0 + t * TPC;
  const sand = zone === 'sand';
  const out: React.ReactNode[] = [];
  for (let i = 0; i < 3; i++) {
    const c = at(0.15 + rnd(sd + i * 3.1) * 0.7);
    const b0 = TRK[0] + 30 + rnd(sd * 1.7 + i) * (TRK[1] - TRK[0] - 60);
    const sl = hash(sd * 2.3 + i) * 0.5;
    out.push(
      <Rut key={`r${i}`} d={rutD(G, c - 55, c + 55, (a) => b0 + (a - c) * sl, 19 + i * 3, sd + i, 11)} s={s0} wall={sand ? '#A98E5E' : R3.hardDeep} floor={sand ? R3.sandShade : R3.hardShade} lip={sand ? R3.sandLit : R3.hardLight} />,
    );
  }
  if (!sand) out.push(<Pothole key="ph" G={G} a={at(0.5)} b={n % 2 ? 40 : -44} w={56} seed={sd} />);
  out.push(<GravelPaths key="g" d={gravelD(G, a0, a0 + TPC, TRK[0], TRK[1], 120, sd + 2, 1.2, 4, 0.5, {maxPx: 8})} />);
  return <g>{out}</g>;
};

type Up = {a: number; b: number; r: number; seed: number; kind: 0 | 1 | 2 | 3};
const tileUprights = (n: number): Up[] => {
  const zone = zoneOfTile(n);
  const sd = n * 4.19 + 13;
  const out: Up[] = [];
  const nRocks = zone === 'rocks' ? 24 : zone === 'ruts' ? 5 : zone === 'sand' ? 2 : zone === 'gravel' ? 5 : 2;
  for (let i = 0; i < nRocks; i++) {
    const b = zone === 'rocks' ? TRK[0] + 8 + rnd(sd * 1.7 + i) * (TRK[1] - TRK[0] - 16) : rnd(sd + i) > 0.5 ? TRK[0] + 4 + rnd(sd * 1.7 + i) * 80 : 36 + rnd(sd * 1.7 + i) * 86;
    out.push({a: (n + rnd(sd * 2.3 + i * 1.1)) * TPC, b, r: zone === 'rocks' ? 3.5 + rnd(sd * 3.1 + i) ** 1.5 * 8 : 2.4 + rnd(sd * 3.1 + i) ** 2 * 3.5, seed: sd + i, kind: 0});
  }
  // chaos-only rocks (drawn with the notYet amount)
  for (let i = 0; i < 7; i++) out.push({a: (n + rnd(sd * 6.3 + i * 1.3)) * TPC, b: TRK[0] + 14 + rnd(sd * 7.7 + i) * (TRK[1] - TRK[0] - 28), r: 7 + rnd(sd * 8.1 + i) * 8, seed: sd * 3 + i, kind: 3});
  for (let i = 0; i < 6; i++) {
    const far = rnd(sd * 4.1 + i * 3.7) > 0.45;
    out.push({a: (n + rnd(sd * 5.3 + i * 1.9)) * TPC, b: far ? TRK[0] - 20 - rnd(sd + i) * 110 : TRK[1] + 24 + rnd(sd + i) * 150, r: 9 + rnd(sd * 6.7 + i) * 9, seed: sd * 2 + i, kind: rnd(sd * 7.9 + i) > 0.45 ? 2 : 1});
  }
  return out;
};

const buildBase = (n: number, G: GMap) => buildTile(n, G, 'base');
const buildTop = (n: number, G: GMap) => buildTile(n, G, 'top');

export const RoughRoadShowcase: React.FC<{
  frame: number;
  /** px travelled (world slides left) */
  scroll: number;
  /** "not yet" territory: the last n zones, or everything from this zone id on (default 0 = none) */
  notYet?: number | RoadZoneId;
  /** 0..1 strength of the "not yet" look (shade + chaos); default 1 */
  notYetAmount?: number;
  /** soft out-of-focus foreground grass at the very bottom (default true) */
  foreground?: boolean;
  children?: React.ReactNode;
}> = ({frame, scroll, notYet = 0, notYetAmount = 1, foreground = true, children}) => {
  const id = useSvgId('rr');
  const G = sideMap(HORIZON, LANE_Y, PX, VPX, scroll);
  const from = typeof notYet === 'number' ? ORDER.length - Math.max(0, Math.min(ORDER.length, notYet)) : ORDER.indexOf(notYet);
  const amt = from >= ORDER.length ? 0 : Math.max(0, Math.min(1, notYetAmount));
  const nyA = (from * ZL) / PX; // world cm where "not yet" starts
  const nyTile = (n: number) => n * TP >= from * ZL;

  const stones: RockSpec[] = [];
  const chaosRocks: RockSpec[] = [];
  const tufts: {x: number; y: number; h: number; seed: number}[][] = [[], []];
  const tiles = visibleTiles(scroll, TP, VPX, 0.62, 60);
  for (const n of tiles) {
    for (const u of tileSpec('rr-up', n, tileUprights)) {
      if (u.kind === 3 && !(amt > 0 && nyTile(n))) continue;
      const p = G(u.a, u.b);
      if (p.x < -80 || p.x > W + 80) continue;
      if (u.kind === 0) stones.push({x: p.x, y: p.y, r: u.r * p.s, seed: u.seed});
      else if (u.kind === 3) chaosRocks.push({x: p.x, y: p.y, r: u.r * p.s, seed: u.seed});
      else tufts[u.kind - 1].push({x: p.x, y: p.y, h: u.r * p.s, seed: u.seed});
    }
  }
  stones.sort((p, q) => p.y - q.y);
  chaosRocks.sort((p, q) => p.y - q.y);

  // the "not yet" shade: one flat cool shape from the boundary on, with a soft wandering leading edge (like the edge of a cloud shadow)
  let shade = '';
  if (amt > 0) {
    const lead: XY[] = span(B_FAR, B_NEAR, 6).map((b, i) => G(nyA + 5 * Math.sin(i * 0.9), b));
    const endA = (scroll + (W + 900) / 0.6) / PX;
    shade = polyD([...lead, G(endA, B_NEAR), G(endA, B_FAR)]);
  }
  const trees = scatter(scroll, 0.7, 330, 37, 400);

  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <linearGradient id={`${id}-ground`} x1={0} y1={BACK_Y} x2={0} y2={H} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor={mix(R3.hardLight, P3.haze, 0.22)} />
            <stop offset={0.3} stopColor={R3.hardLight} />
            <stop offset={1} stopColor={R3.hardpack} />
          </linearGradient>
          <linearGradient id={`${id}-air`} x1={0} y1={BACK_Y} x2={0} y2={H} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor="#EAF2F8" stopOpacity={0.3} />
            <stop offset={0.25} stopColor="#EAF2F8" stopOpacity={0} />
            <stop offset={0.62} stopColor={R3.cut} stopOpacity={0} />
            <stop offset={1} stopColor={R3.cut} stopOpacity={0.2} />
          </linearGradient>
          <linearGradient id={`${id}-bank`} x1={0} y1={1080} x2={0} y2={BACK_Y} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor="#8DB35A" />
            <stop offset={0.7} stopColor="#7FA650" />
            <stop offset={1} stopColor="#A9A66A" />
          </linearGradient>
          <filter id={`${id}-fg`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={6} />
          </filter>
        </defs>

        <SideBackdrop id={id} frame={frame} scroll={scroll} horizon={HORIZON} fieldsTo={1085} seed={4} />
        <rect x={-20} y={1080} width={W + 40} height={BACK_Y - 1076} fill={`url(#${id}-bank)`} />
        {trees.map(({k, x, r, r2}) => (r < 0.5 ? <TreeShadow key={`ts${k}`} x={x} y={1100} w={r < 0.36 && r >= 0.22 ? 150 : 230 + r2 * 60} h={18} seed={k} opacity={0.22} /> : null))}
        {trees.map(({k, x, r, r2}) =>
          r < 0.22 ? <Neem key={`n${k}`} x={x} y={1094} size={260 + r2 * 90} seed={k * 3} haze={0.12} /> :
          r < 0.36 ? <BambooClump key={`b${k}`} x={x} y={1098} s={170 + r2 * 60} seed={k * 5} haze={0.1} /> :
          r < 0.5 ? <CoconutPalm key={`p${k}`} x={x} y={1096} h={320 + r2 * 120} seed={k * 7} haze={0.1} /> : null,
        )}
        {scatter(scroll, 0.8, 190, 19, 300).map(({k, x, r, r2}) => (r < 0.6 ? <Shrub key={`s${k}`} x={x} y={1130 + r2 * 8} w={70 + r * 70} seed={k * 9} haze={0.04} flowers={r2 > 0.7} /> : null))}
        <rect x={-20} y={BACK_Y - 9} width={W + 40} height={11} fill={R3.hardShade} opacity={0.5} />
        {scatter(scroll, 0.9, 60, 91, 100).map(({k, x, r}) => (
          <Tuft key={`gt${k}`} x={x} y={BACK_Y - 2 + r * 4} h={10 + r * 10} seed={k} dry={r > 0.45} />
        ))}

        {/* GROUND */}
        <rect x={-20} y={BACK_Y} width={W + 40} height={H - BACK_Y} fill={`url(#${id}-ground)`} />
        <SkewTiles id="rr-b" scroll={scroll} period={TP} horizon={HORIZON} refY={LANE_Y} pxPerCm={PX} vpx={VPX} kMin={0.62} build={buildBase} />
        <SkewTiles id="rr" scroll={scroll} period={TP} horizon={HORIZON} refY={LANE_Y} pxPerCm={PX} vpx={VPX} kMin={0.62} build={buildTop} />
        {amt > 0 && (
          <g opacity={amt}>
            <SkewTiles id={`rr-chaos-${from}`} scroll={scroll} period={TP} horizon={HORIZON} refY={LANE_Y} pxPerCm={PX} vpx={VPX} kMin={0.62} build={(n, g) => (nyTile(n) ? buildChaos(n, g) : null)} />
          </g>
        )}
        <TuftPaths d={tuftsD(tufts[0])} />
        <TuftPaths d={tuftsD(tufts[1])} dry />
        <RockPaths d={rocksD(stones)} line={0.9} />
        {amt > 0 && (
          <g opacity={amt}>
            <RockPaths d={rocksD(chaosRocks)} line={1} tone="#958B7D" shade="#5F574C" />
          </g>
        )}
        {shade && <path d={shade} fill={R3.cut} opacity={0.3 * amt} />}
        <rect x={-20} y={BACK_Y} width={W + 40} height={H - BACK_Y} fill={`url(#${id}-air)`} />

        {children}

        {foreground && (
          <g filter={`url(#${id}-fg)`} opacity={0.95}>
            {scatter(scroll, 1.6, 150, 7, 300).map(({k, x, r}) =>
              r < 0.5 ? <Tuft key={k} x={x} y={H + 30} h={120 + r * 120} seed={k * 5 + 200} color="#5E8A3C" hi="#8DB65A" dry={r > 0.3} /> : null,
            )}
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
