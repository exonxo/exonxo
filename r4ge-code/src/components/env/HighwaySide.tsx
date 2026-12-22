import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS, FONTS} from '../../brand/tokens';
import {hash, noise1} from '../../lib/anim';
import {Bamboo, Banana, BlobCanopy, Cloud, H, Palm, Tree, VGrad, W, Wisp, mix, rnd, tiles, treeBlobs, useSvgId, wrap} from './common';
import {VILLAGE, VillageBackLayer, VillageFarShoulder, VillageForeground, VillageRoadSurface, VillageStallLayer} from '../roadkit/village';
import {FogBanks, FogVeil, fogVeils} from '../roadkit/fog';
import {SpeedLimitSign} from '../roadkit/signs';
import {ExpresswaySign, SignRow} from './ExpresswaySign';

/**
 * Indian national highway (4-lane divided NH), side view. The camera sits on the MEDIAN side:
 * foreground = black/white median kerb + W-beam crash barrier + median shrubs; beyond the road =
 * paved shoulder with yellow-topped NH milestones (milestones are on the LEFT edge for LEFT-hand
 * traffic), coconut + toddy palms, mango/banyan trees, electricity poles, the dhaba service sign,
 * flooded paddies and ponds, bamboo and banana clumps, brick-kiln chimneys, pylons and soft
 * blue-green tree lines on a flat Bengal-plains horizon (NH16 feel, around Kolkata).
 * Riders travel to the RIGHT. `children` render between road surface and the foreground layers.
 *
 * v2.1 look: crisp modern Sunday morning, clear blue sky, depth by value (no outlines on far/mid
 * layers), fresh asphalt with crisp markings.
 *
 * laneY.near/far = y (px) of tyre contact for each lane. Draw the near lane at scale pxPerCm and the
 * far lane at pxPerCm * farScale (it is ~1.5 m further from camera).
 */
export const HIGHWAY = {
  groundY: 1395,
  laneY: {near: 1395, far: 1262},
  pxPerCm: 3.6,
  farScale: 0.9,
  /** y of road top (far edge) / bottom (near edge), px */
  roadTop: 1168,
  roadBottom: 1452,
  /** parallax factor of the lane surface (scroll * 1 = near lane) */
  laneFactor: {near: 1, far: 0.9},
} as const;

type Time = 'morning' | 'golden';
/** Road condition (roadkit, ep01 v2). 'highway' = the NH look above (default, unchanged). */
export type RoadCondition = 'highway' | 'village' | 'fog';
type Pal = {
  sky: [number, string][]; haze: string; sun: string; sunGlow: string; cloud: string; cloudShade: string; wisp: string;
  ridges: string[]; forest: string; forestShade: string; water: string;
  fields: string[]; hedge: string; pylon: string;
  foliage: string; foliageShade: string; foliageHi: string; farFoliage: string; farFoliageShade: string; trunk: string;
  verge: string; vergeDark: string; gravel: string;
  pole: string; poleShade: string; wire: string;
  asphaltFar: string; asphaltMid: string; asphalt: string; shoulder: string; line: string; yellowLine: string; stud: string;
  kerbDark: string; kerbLight: string; median: string; medianDark: string; bush: string; bushShade: string; flower: string;
  milestoneYellow: string; concrete: string; concreteShade: string; steelHi: string; steel: string; steelDark: string; post: string;
  edge: string; shadow: string; shadowSoft: string;
  sign: string; signDark: string;
};

const PAL: Record<Time, Pal> = {
  morning: {
    sky: [[0, '#2F6FD0'], [0.3, '#4384DC'], [0.55, '#5C9BE6'], [0.82, '#94C3EE'], [1, '#BFDDF5']],
    haze: '#C9E2F6', sun: '#FFFFFF', sunGlow: '#FFF7DF', cloud: '#FFFFFF', cloudShade: '#BFD3EA', wisp: '#FFFFFF',
    ridges: ['#9DBFD6', '#7FA9B8', '#5F8F7E'], forest: '#4F7F5E', forestShade: '#3D6A4E', water: '#9CC8EE',
    fields: ['#6FA052', '#5C9446', '#86B35A', '#A6B95C', '#4E8A3E', '#94A955', '#C2B676'], hedge: '#2F5E2E', pylon: '#7F97AE',
    foliage: '#4E8A3E', foliageShade: '#2F5E2E', foliageHi: '#7FB257', farFoliage: '#5D8F55', farFoliageShade: '#3F6E47', trunk: '#5A4A3C',
    verge: '#6A9C4A', vergeDark: '#4E8038', gravel: '#A79B88',
    pole: '#D9DBDA', poleShade: '#A9ADAE', wire: '#2E3440',
    asphaltFar: '#545A63', asphaltMid: '#3A3D44', asphalt: '#2C2E33', shoulder: '#3E4249', line: '#F2F2F0', yellowLine: '#E6B620', stud: '#FF5A3C',
    kerbDark: '#1F2226', kerbLight: '#ECEDEB', median: '#4E7F3A', medianDark: '#24452A', bush: '#3F7A3A', bushShade: '#24452A', flower: '#F27A9A',
    milestoneYellow: '#F0C232', concrete: '#F4F4F1', concreteShade: '#C9CCCC', steelHi: '#F1F4F6', steel: '#BCC3CA', steelDark: '#7E8790', post: '#5F676F',
    edge: 'rgba(25,32,40,0.55)', shadow: 'rgba(18,28,40,0.32)', shadowSoft: 'rgba(18,28,40,0.2)',
    sign: '#1E5BB8', signDark: '#123E86',
  },
  golden: {
    sky: [[0, '#2E5BB3'], [0.32, '#6F8FD0'], [0.58, '#E7B9A2'], [0.8, '#FFC98C'], [1, '#FFE2B0']],
    haze: '#FFDDB0', sun: '#FFFBEF', sunGlow: '#FFD48A', cloud: '#FFE6CC', cloudShade: '#E99A86', wisp: '#FFD9C0',
    ridges: ['#D9AFA6', '#AE8E92', '#7C7672'], forest: '#5D5E5E', forestShade: '#47494F', water: '#F6C9A0',
    fields: ['#8FA046', '#7C9440', '#A9AE50', '#C4B256', '#6E8A3C', '#B8A452', '#CDB070'], hedge: '#3B4A2A', pylon: '#9C8A98',
    foliage: '#4F7034', foliageShade: '#2A3D24', foliageHi: '#8C9A48', farFoliage: '#6B7A48', farFoliageShade: '#4A5538', trunk: '#3F3229',
    verge: '#86993F', vergeDark: '#5F7430', gravel: '#BFA184',
    pole: '#E6D3BD', poleShade: '#A48E80', wire: '#3A2E36',
    asphaltFar: '#6A5D5C', asphaltMid: '#3F3B3F', asphalt: '#2E2C31', shoulder: '#47403F', line: '#FFF4E4', yellowLine: '#F0B92A', stud: '#FF5A3C',
    kerbDark: '#231F22', kerbLight: '#F6E8D6', median: '#5E7832', medianDark: '#2E3A22', bush: '#4F6C33', bushShade: '#2A3820', flower: '#F58AA0',
    milestoneYellow: '#F4BE2E', concrete: '#FBEEDC', concreteShade: '#CDB49E', steelHi: '#FFF1DE', steel: '#D3C3B4', steelDark: '#8E7F78', post: '#5E5352',
    edge: 'rgba(40,24,24,0.55)', shadow: 'rgba(52,30,60,0.4)', shadowSoft: 'rgba(52,30,60,0.24)',
    sign: '#1E5BB8', signDark: '#123E86',
  },
};

const tok = (n: number, d = 1) => n.toFixed(d);

/** Distant village tree line on a flat horizon: low, rounded canopy bumps (no peaks). */
const treeLine = (o: {scroll: number; factor: number; baseY: number; amp: number; scale: number; seed: number}) => {
  const {scroll, factor, baseY, amp, scale, seed} = o;
  const pts: string[] = [];
  for (let x = -24; x <= W + 24; x += 4) {
    const wx = x + scroll * factor;
    // gaps between groves + rounded crowns
    const grove = 0.5 + 0.5 * noise1(wx / (scale * 2.6), seed + 2);
    const crown = Math.abs(Math.sin((wx / (scale * 0.22)) + noise1(wx / scale, seed) * 2.2));
    const h = amp * (0.25 + 0.55 * grove + 0.2 * Math.sqrt(crown) * grove);
    pts.push(`${x} ${(baseY - h).toFixed(1)}`);
  }
  return `M -24 ${baseY + 60} L ${pts.join(' L ')} L ${W + 24} ${baseY + 60} Z`;
};

/** NH kilometre stone, base centre at (0,0). ~0.75 m tall at far-shoulder scale. */
const Milestone: React.FC<{km: number; place: string; nh: string; p: Pal; gid: string}> = ({km, place, nh, p, gid}) => {
  const w = 150;
  const hBody = 160;
  const r = w / 2;
  const txt = '#1A1C20';
  return (
    <g>
      <ellipse cx={-34} cy={2} rx={100} ry={9} fill={p.shadowSoft} />
      {/* body */}
      <path d={`M ${-r} 0 L ${-r} ${-hBody} A ${r} ${r * 0.9} 0 0 1 ${r} ${-hBody} L ${r} 0 Z`} fill={`url(#${gid}-stone)`} stroke={p.edge} strokeWidth={2} strokeLinejoin="round" />
      {/* yellow dome */}
      <path d={`M ${-r} ${-hBody + 6} L ${-r} ${-hBody} A ${r} ${r * 0.9} 0 0 1 ${r} ${-hBody} L ${r} ${-hBody + 6} Z`} fill={p.milestoneYellow} stroke={p.edge} strokeWidth={2} strokeLinejoin="round" />
      <path d={`M ${-r} ${-hBody + 6} L ${-r} ${-hBody} A ${r} ${r * 0.9} 0 0 1 ${-r * 0.1} ${-hBody - r * 0.88} L ${-r * 0.1} ${-hBody + 6} Z`} fill="#000" opacity={0.08} />
      <rect x={-r} y={-8} width={w} height={8} fill="#000" opacity={0.1} />
      <text x={0} y={-hBody - 18} textAnchor="middle" fontFamily={FONTS.body} fontWeight={900} fontSize={30} fill={txt}>{nh}</text>
      <text x={0} y={-hBody + 46} textAnchor="middle" fontFamily={FONTS.body} fontWeight={900} fontSize={place.length > 5 ? 26 : 32} fill={txt} letterSpacing={0.5}>{place}</text>
      <text x={-6} y={-hBody + 104} textAnchor="middle" fontFamily={FONTS.body} fontWeight={900} fontSize={54} fill={txt}>{km}</text>
      <text x={0} y={-hBody + 140} textAnchor="middle" fontFamily={FONTS.body} fontWeight={800} fontSize={26} fill={txt}>km</text>
    </g>
  );
};

/** Concrete PSC electricity pole with crossarm + insulators; base at (0,0). */
const poleH = 420;
const Pole: React.FC<{p: Pal}> = ({p}) => (
  <g>
    <path d={`M -9 0 L -5 ${-poleH} L 5 ${-poleH} L 9 0 Z`} fill={p.pole} />
    <path d={`M -9 0 L -5 ${-poleH} L -1 ${-poleH} L -2 0 Z`} fill={p.poleShade} />
    <rect x={-58} y={-poleH + 26} width={116} height={8} fill={p.poleShade} />
    <rect x={-58} y={-poleH + 26} width={116} height={3} fill={p.pole} />
    <line x1={-30} y1={-poleH + 34} x2={0} y2={-poleH + 80} stroke={p.poleShade} strokeWidth={3} />
    <line x1={30} y1={-poleH + 34} x2={0} y2={-poleH + 80} stroke={p.poleShade} strokeWidth={3} />
    {[-50, 0, 50].map((x) => (
      <g key={x}>
        <rect x={x - 4} y={-poleH + (x === 0 ? 0 : 12)} width={8} height={x === 0 ? 26 : 14} rx={3} fill="#E9EEF0" />
        <rect x={x - 4} y={-poleH + (x === 0 ? 0 : 12)} width={3} height={x === 0 ? 26 : 14} rx={1.5} fill="#AEB8BE" />
      </g>
    ))}
  </g>
);

/** Lattice transmission tower (distant, hazy, no outline); base centre (0,0). */
const Pylon: React.FC<{h: number; c: string}> = ({h, c}) => {
  const w0 = h * 0.2;
  const w1 = h * 0.05;
  const sw = Math.max(1.2, h * 0.008);
  const lvls = 7;
  const xAt = (t: number) => w0 + (w1 - w0) * Math.min(1, t * 1.15);
  const lines: string[] = [];
  for (let i = 0; i < lvls; i++) {
    const t0 = i / lvls;
    const t1 = (i + 1) / lvls;
    const y0 = -t0 * h * 0.86;
    const y1 = -t1 * h * 0.86;
    lines.push(`M ${-xAt(t0)} ${y0} L ${xAt(t1)} ${y1} M ${xAt(t0)} ${y0} L ${-xAt(t1)} ${y1}`);
  }
  return (
    <g stroke={c} strokeWidth={sw} fill="none" strokeLinecap="round">
      <path d={`M ${-w0} 0 L ${-w1} ${-h * 0.86} L 0 ${-h} L ${w1} ${-h * 0.86} L ${w0} 0`} strokeWidth={sw * 1.6} />
      <path d={lines.join(' ')} opacity={0.75} />
      {[0.62, 0.78].map((t, i) => (
        <path key={i} d={`M ${-h * (0.22 - i * 0.05)} ${-t * h} L ${h * (0.22 - i * 0.05)} ${-t * h} M ${-h * (0.22 - i * 0.05)} ${-t * h} L ${-w1} ${-t * h - h * 0.05} M ${h * (0.22 - i * 0.05)} ${-t * h} L ${w1} ${-t * h - h * 0.05}`} strokeWidth={sw * 1.3} />
      ))}
    </g>
  );
};

/** Dhaba service sign (blue NH-style hoarding with a fuel + food stop), base centre (0,0). */
const DhabaSign: React.FC<{p: Pal; gid: string}> = ({p, gid}) => {
  const bw = 500;
  const bh = 232;
  const x0 = -bw / 2;
  const y0 = -560;
  const white = '#FFFFFF';
  return (
    <g>
      {/* galvanised posts */}
      {[-160, 160].map((x) => (
        <g key={x}>
          <rect x={x - 9} y={y0 + bh - 6} width={18} height={-y0 - bh + 6} fill={p.steel} />
          <rect x={x - 9} y={y0 + bh - 6} width={6} height={-y0 - bh + 6} fill={p.steelDark} />
          <rect x={x - 16} y={-10} width={32} height={10} fill={p.concreteShade} />
        </g>
      ))}
      {/* panel */}
      <rect x={x0 + 4} y={y0 + 8} width={bw} height={bh} rx={14} fill="#000" opacity={0.14} />
      <rect x={x0} y={y0} width={bw} height={bh} rx={14} fill={`url(#${gid}-sign)`} />
      <rect x={x0 + 7} y={y0 + 7} width={bw - 14} height={bh - 14} rx={9} fill="none" stroke={white} strokeWidth={4} />
      {/* name */}
      <text x={0} y={y0 + 58} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={31} fill={white} letterSpacing={0.5}>AAZAD HIND DHABA</text>
      <line x1={x0 + 26} y1={y0 + 76} x2={-x0 - 26} y2={y0 + 76} stroke={white} strokeWidth={2} opacity={0.55} />
      {/* pictograms: fork & knife, fuel pump */}
      <g transform={`translate(${x0 + 46} ${y0 + 126})`} fill={white}>
        <rect x={-15} y={-28} width={30} height={56} rx={6} fill="none" stroke={white} strokeWidth={0} />
        <path d="M -10 -24 L -10 -8 Q -10 -2 -5 0 L -5 24 L -1 24 L -1 0 Q 4 -2 4 -8 L 4 -24 L 1 -24 L 1 -10 L -1.5 -10 L -1.5 -24 L -4.5 -24 L -4.5 -10 L -7 -10 L -7 -24 Z" />
        <path d="M 12 -24 Q 20 -14 18 2 L 15 2 L 15 24 L 11 24 Z" />
      </g>
      <g transform={`translate(${x0 + 46} ${y0 + 186})`} fill={white}>
        <path d="M -12 -22 L 6 -22 Q 8 -22 8 -20 L 8 22 L -14 22 L -14 -20 Q -14 -22 -12 -22 Z" />
        <rect x={-10} y={-17} width={14} height={11} rx={2} fill={p.sign} />
        <path d="M 8 -12 L 14 -6 L 14 10 Q 14 14 17 14 Q 20 14 20 10 L 20 -8 L 16 -14" fill="none" stroke={white} strokeWidth={3} strokeLinecap="round" />
      </g>
      <text x={x0 + 86} y={y0 + 140} fontFamily={FONTS.body} fontWeight={900} fontSize={42} fill={white}>CHAI · PARATHA</text>
      <text x={x0 + 86} y={y0 + 198} fontFamily={FONTS.body} fontWeight={700} fontSize={25} fill={white} opacity={0.92}>FAMILY RESTAURANT · FUEL</text>
      {/* distance band */}
      <rect x={-x0 - 132} y={y0 + bh - 6} width={132} height={58} rx={8} fill={white} />
      <text x={-x0 - 120} y={y0 + bh + 34} fontFamily={FONTS.body} fontWeight={900} fontSize={34} fill={p.signDark}>2 KM</text>
      <path d={`M ${-x0 - 32} ${y0 + bh + 23} l 18 0 M ${-x0 - 22} ${y0 + bh + 13} l 10 10 l -10 10`} stroke={COLORS.red} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

/** Distant goods truck (hazy, no outline), base centre (0,0), facing right. */
const FarTruck: React.FC<{body: string; cab: string; tyre: string}> = ({body, cab, tyre}) => (
  <g>
    <rect x={-80} y={-60} width={110} height={52} rx={3} fill={body} />
    <rect x={-80} y={-60} width={110} height={10} fill="#000" opacity={0.08} />
    <path d="M 32 -8 L 32 -50 L 52 -50 L 64 -32 L 64 -8 Z" fill={cab} />
    <path d="M 50 -46 L 60 -32 L 50 -32 Z" fill="#DDEBF6" opacity={0.8} />
    {[-58, -36, 46].map((x) => (
      <circle key={x} cx={x} cy={-6} r={7} fill={tyre} />
    ))}
  </g>
);

export const HighwaySide: React.FC<{
  frame: number; scroll: number; time?: Time; children?: React.ReactNode;
  /** 0..1 strength of foreground motion blur/streaks (default 1) */
  speedBlur?: number;
  /** km number on the first milestone; following stones count down (default 42) */
  milestoneKm?: number;
  /** hide the foreground layers (barrier/shrubs) e.g. for a clean tight shot */
  hideForeground?: boolean;
  /** the roadside AAZAD HIND DHABA service sign (off where it would confuse the story) */
  dhabaSign?: boolean;
  /**
   * Road condition (default 'highway' = this NH set, unchanged).
   * 'village': narrow undivided Bengal village road (see roadkit VILLAGE for lane y's: our lane is
   * the FAR half). 'fog': the NH in reduced visibility (layered haze, see fogDensity).
   */
  condition?: RoadCondition;
  /** 0..1 haze density. Default 0.7 for condition 'fog', 0 otherwise (also usable on 'village'). */
  fogDensity?: number;
  /** speed-limit number: places an Indian speed-limit sign on the far (left-hand) shoulder */
  limitSign?: number;
  /** screen x (px) of the first limit sign at scroll 0 (default 520); it then scrolls with the shoulder */
  limitSignX?: number;
  /** repeat distance of the limit sign in shoulder px (default 0 = only one sign) */
  limitSignEvery?: number;
  /**
   * Ep02: green route/guide sign on the far (left-hand) shoulder. `true` = "KALYANI EXPRESSWAY"
   * (bilingual, destinations Kalyani / Barrackpore); a string replaces the English title.
   */
  routeSign?: boolean | string;
  /** screen x (px) of the route sign at scroll 0 (default 700); it scrolls with the shoulder */
  routeSignX?: number;
  /** repeat distance of the route sign in shoulder px (default 0 = only one sign) */
  routeSignEvery?: number;
  /** destination rows on the route sign */
  routeSignRows?: SignRow[];
  /** milestone legend (defaults: 'KOLKATA' / 'NH 16') */
  milestonePlace?: string;
  milestoneRoad?: string;
  /** hide the NH milestones */
  noMilestones?: boolean;
  /** no dashed lane line (it runs behind burned-in captions at y 1318-1334) */
  noLaneLine?: boolean;
}> = ({frame, scroll, time = 'morning', children, speedBlur = 1, milestoneKm = 42, hideForeground = false, dhabaSign = true,
  condition = 'highway', fogDensity, limitSign, limitSignX = 520, limitSignEvery = 0,
  routeSign, routeSignX = 700, routeSignEvery = 0, routeSignRows, milestonePlace = 'KOLKATA', milestoneRoad = 'NH 16', noMilestones = false, noLaneLine = false}) => {
  const p = PAL[time];
  const id = useSvgId('hw');
  const golden = time === 'golden';
  const village = condition === 'village';
  const fogD = Math.max(0, Math.min(1, fogDensity ?? (condition === 'fog' ? 0.7 : 0)));
  const fog = fogD > 0.001;
  const veil = fogVeils(fogD);
  const {roadTop, roadBottom} = village ? VILLAGE : HIGHWAY;
  const horizon = 1000;
  const vergeTop = roadTop - 70;

  // --- sky ---------------------------------------------------------------
  const sunX = golden ? 840 : 905;
  const sunY = golden ? 900 : 250;

  // --- layers ------------------------------------------------------------
  const treeLayer = tiles(scroll, 0.5, 640, 130);
  const midTreeLayer = tiles(scroll, 0.34, 300, 60);
  const poles = tiles(scroll, 0.6, 760, 300);
  const pylons = tiles(scroll, 0.14, 980, 200, 400);
  const boards = tiles(scroll, 0.52, 3100, 1700);
  const kilns = tiles(scroll, 0.03, 1500, 900, 200);
  const stones = tiles(scroll, 0.88, 2400, -760);
  const truckX = wrap(900 - scroll * 0.2 + frame * 1.2, 3400) - 600;

  // road scroll
  const dashPeriod = 1500;
  const dashLen = 620;
  const dashOff = wrap(scroll * 0.95, dashPeriod);

  // distant tree lines over the flat plains: far -> near (lighter + bluer with distance)
  const bands = [
    {factor: 0.025, baseY: horizon + 4, amp: 22, scale: 60, seed: 4},
    {factor: 0.05, baseY: horizon + 13, amp: 30, scale: 80, seed: 9},
    {factor: 0.085, baseY: horizon + 24, amp: 38, scale: 100, seed: 15},
  ];
  // field rows (far -> near) between the tree lines and the verge
  const rows = [
    {y0: horizon + 20, y1: horizon + 34, f: 0.12, per: 190, haze: 0.42},
    {y0: horizon + 34, y1: horizon + 50, f: 0.17, per: 240, haze: 0.3},
    {y0: horizon + 50, y1: horizon + 72, f: 0.23, per: 300, haze: 0.18},
    {y0: horizon + 72, y1: vergeTop + 4, f: 0.31, per: 380, haze: 0.06},
  ];

  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <linearGradient id={`${id}-sky`} x1={0} y1={0} x2={0} y2={horizon + 40} gradientUnits="userSpaceOnUse">
            {p.sky.map(([o, c], i) => (
              <stop key={i} offset={o} stopColor={c} />
            ))}
          </linearGradient>
          <linearGradient id={`${id}-road`} x1={0} y1={roadTop} x2={0} y2={roadBottom} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor={p.asphaltFar} />
            <stop offset={0.3} stopColor={p.asphaltMid} />
            <stop offset={1} stopColor={p.asphalt} />
          </linearGradient>
          <linearGradient id={`${id}-haze`} x1={0} y1={0} x2={0} y2={1}>
            <stop offset={0} stopColor={p.haze} stopOpacity={0} />
            <stop offset={1} stopColor={p.haze} stopOpacity={0.85} />
          </linearGradient>
          <radialGradient id={`${id}-sun`} cx={0.5} cy={0.5} r={0.5}>
            <stop offset={0} stopColor={p.sunGlow} stopOpacity={golden ? 0.95 : 0.75} />
            <stop offset={0.25} stopColor={p.sunGlow} stopOpacity={golden ? 0.55 : 0.32} />
            <stop offset={1} stopColor={p.sunGlow} stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`${id}-sunCore`} cx={0.5} cy={0.5} r={0.5}>
            <stop offset={0} stopColor={p.sun} stopOpacity={1} />
            <stop offset={0.55} stopColor={p.sun} stopOpacity={1} />
            <stop offset={1} stopColor={p.sun} stopOpacity={0} />
          </radialGradient>
          <VGrad id={`${id}-verge`} stops={[[0, p.verge], [1, p.vergeDark]]} />
          <VGrad id={`${id}-median`} stops={[[0, p.median], [1, p.medianDark]]} />
          <VGrad id={`${id}-rail`} stops={[[0, p.steelHi], [0.22, p.steel], [0.4, p.steelDark], [0.55, p.steel], [0.72, p.steelHi], [1, p.steelDark]]} />
          <VGrad id={`${id}-sign`} stops={[[0, mix(p.sign, '#FFFFFF', 0.08)], [1, p.signDark]]} />
          <linearGradient id={`${id}-stone`} x1={0} y1={0} x2={1} y2={0}>
            <stop offset={0} stopColor={p.concreteShade} />
            <stop offset={0.45} stopColor={p.concrete} />
            <stop offset={1} stopColor={p.concrete} />
          </linearGradient>
          <filter id={`${id}-fgblur`} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation={`${(2 + 14 * speedBlur).toFixed(1)} 0`} />
          </filter>
          <filter id={`${id}-soft`} x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur stdDeviation="7 4" />
          </filter>
          <filter id={`${id}-smoke`} x="-50%" y="-100%" width="200%" height="300%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
          <filter id={`${id}-haze1`} x="-5%" y="-20%" width="110%" height="140%">
            <feGaussianBlur stdDeviation="1.2" />
          </filter>
          <pattern id={`${id}-agg`} width={46} height={30} patternUnits="userSpaceOnUse" patternTransform={`translate(${-dashOff} 0)`}>
            <circle cx={6} cy={5} r={1.2} fill="#FFFFFF" opacity={0.06} />
            <circle cx={27} cy={14} r={1} fill="#FFFFFF" opacity={0.05} />
            <circle cx={38} cy={25} r={1.4} fill="#000000" opacity={0.1} />
            <circle cx={15} cy={22} r={1.1} fill="#000000" opacity={0.08} />
          </pattern>
        </defs>

        {/* SKY ------------------------------------------------------------ */}
        <rect width={W} height={H} fill={`url(#${id}-sky)`} />
        <circle cx={sunX} cy={sunY} r={golden ? 620 : 520} fill={`url(#${id}-sun)`} />
        <circle cx={sunX} cy={sunY} r={golden ? 96 : 62} fill={`url(#${id}-sunCore)`} />
        {/* high cirrus wisps */}
        {[
          {x: 180, y: 240, w: 520, s: 3, t: -5},
          {x: 620, y: 400, w: 420, s: 8, t: -3},
          {x: 1180, y: 300, w: 560, s: 13, t: -6},
        ].map((c) => (
          <Wisp key={c.s} x={wrap(c.x - scroll * 0.012 - frame * 0.18 + 400, 1900) - 400} y={c.y} w={c.w} seed={c.s} color={p.wisp} opacity={golden ? 0.55 : 0.42} tilt={c.t} />
        ))}
        {/* a few fair-weather cumulus sitting low over the ranges */}
        {[
          {x: 160, y: 600, w: 300, s: 5},
          {x: 860, y: 640, w: 230, s: 11},
          {x: 1450, y: 610, w: 260, s: 17},
        ].map((c) => (
          <Cloud key={c.s} x={wrap(c.x - scroll * 0.02 - frame * 0.25 + 300, 1700) - 300} y={c.y} w={c.w} seed={c.s} fill={p.cloud} shade={p.cloudShade} flat={0.8} opacity={0.92} />
        ))}

        {/* distant brick-kiln chimneys (hazy) */}
        {kilns.map(({k, x}) => {
          if (rnd(k * 4.7) < 0.4) return null;
          const hh = 110 + rnd(k * 1.9) * 40;
          const c = mix(golden ? '#9A5E4E' : '#9C6A5A', p.haze, 0.55);
          const sx = x + 6;
          return (
            <g key={k}>
              <path d={`M ${tok(x - 7)} ${horizon + 16} L ${tok(x - 3.5)} ${tok(horizon + 16 - hh)} L ${tok(x + 3.5)} ${tok(horizon + 16 - hh)} L ${tok(x + 7)} ${horizon + 16} Z`} fill={c} />
              <g filter={`url(#${id}-smoke)`} opacity={0.45}>
                {Array.from({length: 4}).map((_, j) => (
                  <ellipse key={j} cx={sx - 4 - j * 26 - wrap(frame * 0.4, 26)} cy={horizon + 16 - hh - 10 - j * 9} rx={12 + j * 9} ry={6 + j * 3} fill={mix('#C9CDD2', p.haze, 0.3)} />
                ))}
              </g>
            </g>
          );
        })}
        {/* TREE LINES: soft blue-green bands with palm crowns poking out ------ */}
        {bands.map((r, i) => {
          const col = p.ridges[i];
          return (
            <g key={i} filter={i < 2 ? `url(#${id}-haze1)` : undefined}>
              <path d={treeLine({...r, scroll})} fill={col} />
              <path d={treeLine({...r, scroll, baseY: r.baseY + r.amp * 0.12, amp: r.amp * 0.6, seed: r.seed + 40})} fill={mix(col, '#1E3A3A', 0.12)} opacity={0.6} />
              {tiles(scroll, r.factor, 70 + i * 30, i * 37, 200).map(({k, x}) => {
                if (rnd(k * 3.1 + i) < 0.55) return null;
                const hh = r.amp * (1.6 + rnd(k * 1.7 + i) * 0.7);
                return <Palm key={k} x={x} y={r.baseY - r.amp * 0.2} h={hh} seed={k * 7 + i} fill={col} shade={mix(col, '#1E3A3A', 0.12)} trunk={mix(col, '#1E3A3A', 0.06)} highlight={col} />;
              })}
              <rect x={0} y={r.baseY - r.amp * 0.5} width={W} height={r.amp * 0.5 + 8} fill={`url(#${id}-haze)`} opacity={0.55 - i * 0.12} />
            </g>
          );
        })}

        {/* distant transmission line */}
        {pylons.map(({k, x}) => {
          const hh = 150 + rnd(k * 2.3) * 20;
          const x2 = x + 980 * 1;
          const top = horizon + 40 - hh;
          return (
            <g key={k} opacity={0.75}>
              {[-0.2, 0.2].map((dx) => (
                <path key={dx} d={`M ${tok(x + dx * hh)} ${tok(top + hh * 0.38)} Q ${tok((x + x2) / 2 + dx * hh)} ${tok(top + hh * 0.38 + 46)} ${tok(x2 + dx * hh)} ${tok(top + hh * 0.38)}`} fill="none" stroke={p.pylon} strokeWidth={1.2} opacity={0.8} />
              ))}
              <g transform={`translate(${tok(x)} ${horizon + 40})`}>
                <Pylon h={hh} c={p.pylon} />
              </g>
            </g>
          );
        })}
        {fog && (
          <g>
            <FogVeil opacity={veil.far} time={time} />
            {/* the sun as a pale disc through the fog */}
            <circle cx={sunX} cy={sunY} r={golden ? 90 : 58} fill={golden ? '#FFF1DA' : '#F6F8F8'} opacity={0.75 - fogD * 0.35} />
          </g>
        )}
        {/* FIELDS: paddy patchwork, some plots flooded and mirroring the sky ---- */}
        {rows.map((r, ri) => (
          <g key={ri}>
            {tiles(scroll, r.f, r.per, ri * 97, 200).map(({k, x}) => {
              const seed = k * 3.7 + ri * 19;
              const cut = r.per * (0.5 + rnd(seed * 1.9) * 0.4);
              const hh = r.y1 - r.y0;
              const plot = (px: number, pw: number, sd: number) => {
                const t = rnd(sd);
                if (t < 0.3) {
                  // flooded paddy: sky reflection + rows of seedlings
                  const gap = 2 + ri * 1.3;
                  return (
                    <g key={sd}>
                      <rect x={px - 1} y={r.y0} width={pw + 2} height={hh} fill={mix(p.water, p.haze, r.haze)} />
                      <rect x={px - 1} y={r.y0 + hh * 0.55} width={pw + 2} height={hh * 0.45} fill={mix(p.water, '#FFFFFF', 0.25)} opacity={0.5} />
                      {Array.from({length: Math.max(1, Math.floor(hh / gap) - 1)}).map((_, j) => (
                        <rect key={j} x={px - 1} y={r.y0 + gap * (j + 0.7)} width={pw + 2} height={Math.max(0.8, gap * 0.32)} fill={mix(p.fields[0], p.haze, r.haze)} opacity={0.45} />
                      ))}
                    </g>
                  );
                }
                const c = p.fields[Math.floor(rnd(sd * 2.1) * p.fields.length)];
                return (
                  <g key={sd}>
                    <rect x={px - 1} y={r.y0} width={pw + 2} height={hh} fill={mix(c, p.haze, r.haze)} />
                    <rect x={px - 1} y={r.y0} width={pw + 2} height={Math.max(1, hh * 0.3)} fill={mix(c, '#FFFFFF', 0.12)} opacity={0.5} />
                  </g>
                );
              };
              return (
                <g key={k}>
                  {plot(x, cut, seed)}
                  {plot(x + cut, r.per - cut, seed + 0.5)}
                </g>
              );
            })}
            {/* bund line between rows */}
            <rect x={0} y={r.y0} width={W} height={1.5} fill={mix('#CFC29C', p.haze, r.haze)} opacity={0.7} />
            {/* clumps of village trees / bamboo along the bunds */}
            {tiles(scroll, r.f, 110 + ri * 40, ri * 41, 200).map(({k, x}) => {
              if (rnd(k * 5.1 + ri) < 0.6) return null;
              const sz = (5 + ri * 4) * (0.7 + rnd(k * 2.9 + ri) * 0.7);
              const c = mix(p.hedge, p.haze, r.haze * 1.2 + 0.08);
              return (
                <g key={`h${k}`}>
                  <ellipse cx={x} cy={r.y0 - sz * 0.35} rx={sz * 1.4} ry={sz * 0.7} fill={c} />
                  <ellipse cx={x + sz} cy={r.y0 - sz * 0.25} rx={sz * 0.9} ry={sz * 0.5} fill={c} />
                  <ellipse cx={x + sz * 0.4} cy={r.y0 - sz * 0.55} rx={sz * 0.6} ry={sz * 0.35} fill={mix(c, '#FFFFFF', 0.1)} />
                </g>
              );
            })}
          </g>
        ))}
        {/* village pond in the near paddies, mirroring the sky */}
        {tiles(scroll, rows[3].f, 1300, 500, 400).map(({k, x}) => {
          if (rnd(k * 6.3) < 0.35) return null;
          const pw = 220 + rnd(k * 2.2) * 140;
          const y0 = rows[3].y0 + 4;
          const y1 = rows[3].y1 - 4;
          return (
            <g key={`pond${k}`}>
              <path d={`M ${tok(x)} ${tok((y0 + y1) / 2)} Q ${tok(x + 10)} ${y0} ${tok(x + pw * 0.3)} ${y0} L ${tok(x + pw * 0.75)} ${y0} Q ${tok(x + pw)} ${y0} ${tok(x + pw)} ${tok((y0 + y1) / 2)} Q ${tok(x + pw)} ${y1} ${tok(x + pw * 0.7)} ${y1} L ${tok(x + pw * 0.25)} ${y1} Q ${tok(x)} ${y1} ${tok(x)} ${tok((y0 + y1) / 2)} Z`} fill={p.water} />
              <rect x={x + pw * 0.1} y={y0} width={pw * 0.8} height={3} fill={mix(p.hedge, '#000', 0.1)} opacity={0.45} />
              <rect x={x + pw * 0.2} y={y0 + (y1 - y0) * 0.55} width={pw * 0.5} height={2} fill="#FFFFFF" opacity={0.6} />
              <rect x={x + pw * 0.45} y={y0 + (y1 - y0) * 0.75} width={pw * 0.3} height={1.5} fill="#FFFFFF" opacity={0.45} />
            </g>
          );
        })}
        {/* service road + distant truck */}
        <rect x={0} y={horizon + 48} width={W} height={4} fill={mix('#B8BAB4', p.haze, 0.25)} />
        <g transform={`translate(${tok(truckX)} ${horizon + 51}) scale(0.6)`} opacity={0.9}>
          <FarTruck body={mix(golden ? '#D98B3A' : '#E07B39', p.haze, 0.3)} cab={mix('#3B6FB6', p.haze, 0.3)} tyre={mix('#202020', p.haze, 0.3)} />
        </g>

        {/* mid layer on the field edge: palms, bamboo, banana, mango (hazier, smaller) */}
        {midTreeLayer.map(({k, x}) => {
          const r = rnd(k * 2.17);
          if (r < 0.35) return null;
          const tx = x + hash(k * 2.7) * 60;
          const by = vergeTop + 4;
          const fl = p.farFoliage;
          const sh = p.farFoliageShade;
          const hi = mix(p.foliageHi, p.haze, 0.3);
          if (r < 0.6) return <Palm key={k} x={tx} y={by} h={220 + rnd(k * 3.3) * 90} seed={k * 5 + 1} fill={fl} shade={sh} trunk={mix('#8C7E6A', p.haze, 0.3)} highlight={hi} />;
          if (r < 0.72) return <Bamboo key={k} x={tx} y={by} s={170 + rnd(k) * 50} seed={k * 3 + 2} fill={fl} shade={sh} highlight={hi} />;
          if (r < 0.84) return <Banana key={k} x={tx} y={by} s={95 + rnd(k) * 30} seed={k * 9 + 4} fill={mix(fl, '#9CC860', 0.3)} shade={sh} />;
          return (
            <Tree key={k} kind="neem" x={tx} y={by} size={150 + rnd(k * 3.1) * 50} seed={k * 11 + 3}
              fill={fl} shade={sh} trunk={mix(p.trunk, p.haze, 0.3)} lw={0} highlight={hi} />
          );
        })}

        {fog && (
          <g>
            <FogVeil opacity={veil.mid} time={time} />
            <FogBanks frame={frame} scroll={scroll} factor={0.3} y={horizon + 40} h={110} density={fogD} time={time} seed={2} />
          </g>
        )}

        {/* FAR VERGE (grass) ------------------------------------------------ */}
        <rect x={0} y={vergeTop} width={W} height={roadTop - vergeTop} fill={`url(#${id}-verge)`} />
        {!village && <rect x={0} y={roadTop - 12} width={W} height={12} fill={p.gravel} />}
        {!village && <rect x={0} y={roadTop - 12} width={W} height={3} fill="#000" opacity={0.08} />}
        {village && <VillageFarShoulder scroll={scroll} roadTop={roadTop} />}
        {tiles(scroll, 0.86, 70, 0).map(({k, x}) => (
          <path key={k} d={`M ${tok(x)} ${roadTop - 14 - rnd(k) * 44} l 6 -${tok(8 + rnd(k * 3) * 12)} M ${tok(x + 6)} ${roadTop - 13 - rnd(k) * 44} l -3 -${tok(7 + rnd(k * 5) * 10)}`} stroke={p.vergeDark} strokeWidth={2.5} strokeLinecap="round" opacity={0.8} />
        ))}

        {village && <VillageBackLayer scroll={scroll} groundY={vergeTop + 26} p={p} />}

        {/* electricity poles + sagging wires */}
        {poles.map(({k, x}) => {
          const x2 = x + 760;
          const top = roadTop - 70 - poleH;
          return (
            <g key={k}>
              {[-50, 0, 50].map((dx) => (
                <path key={dx} d={`M ${tok(x + dx)} ${top + (dx === 0 ? 2 : 14)} Q ${tok((x + x2) / 2 + dx)} ${top + 70 + (dx === 0 ? 2 : 14)} ${tok(x2 + dx)} ${top + (dx === 0 ? 2 : 14)}`}
                  fill="none" stroke={p.wire} strokeWidth={1.6} opacity={0.5} />
              ))}
              <g transform={`translate(${tok(x)} ${roadTop - 70})`}>
                <Pole p={p} />
              </g>
            </g>
          );
        })}

        {/* roadside trees: coconut + toddy palms, mango/neem, banyan, banana clumps */}
        {treeLayer.map(({k, x}) => {
          const r = rnd(k * 1.37);
          if (r < 0.22) return null;
          const tx = x + hash(k * 5.1) * 120;
          const by = roadTop - 64 + rnd(k * 9) * 14;
          const kind = r < 0.5 ? 'coconut' : r < 0.6 ? 'toddy' : r < 0.82 ? 'neem' : 'banyan';
          const size = kind === 'banyan' ? 330 + rnd(k * 2.1) * 70 : kind === 'neem' ? 300 + rnd(k * 2.1) * 90 : 470 + rnd(k) * 110;
          const shW = kind === 'coconut' || kind === 'toddy' ? 0.18 : 0.3;
          return (
            <g key={k}>
              <ellipse cx={tx - size * (golden ? 0.45 : 0.12)} cy={by + 3} rx={size * (golden ? 0.5 : shW)} ry={8} fill={p.shadowSoft} />
              {kind === 'coconut' || kind === 'toddy' ? (
                <Palm x={tx} y={by} h={size} seed={k * 13 + 7} kind={kind} fill={p.foliage} shade={p.foliageShade} highlight={p.foliageHi} trunk={kind === 'coconut' ? '#8C7E6A' : '#4E4640'} />
              ) : (
                <Tree kind={kind} x={tx} y={by} size={size} seed={k * 13 + 7} fill={p.foliage} shade={p.foliageShade} highlight={p.foliageHi} trunk={p.trunk} lw={0} />
              )}
              {rnd(k * 7.7) > 0.45 && <Banana x={tx + 90 + rnd(k) * 60} y={by + 4} s={150 + rnd(k * 2) * 40} seed={k * 3 + 5} fill={mix(p.foliage, '#A6D36A', 0.35)} shade={p.foliageShade} />}
            </g>
          );
        })}

        {village && <VillageStallLayer frame={frame} scroll={scroll} groundY={roadTop - 12} p={p} />}

        {/* dhaba sign: stands on the verge in front of the tree line, always legible */}
        {dhabaSign && !village && boards.map(({k, x}) => (
          <g key={k} transform={`translate(${tok(x)} ${roadTop - 52})`}>
            <DhabaSign p={p} gid={id} />
          </g>
        ))}

        {/* milestones on the far (left-hand) shoulder */}
        {!village && !noMilestones && stones.map(({k, x}) => (
          <g key={k} transform={`translate(${tok(x)} ${roadTop - 8})`}>
            <Milestone km={Math.max(1, milestoneKm - k)} place={milestonePlace} nh={milestoneRoad} p={p} gid={id} />
          </g>
        ))}

        {/* Ep02: green route sign on the far (left-hand) shoulder */}
        {routeSign &&
          (routeSignEvery > 0 ? tiles(scroll, 0.88, routeSignEvery, routeSignX, 400) : [{k: 0, x: routeSignX - scroll * 0.88}])
            .filter(({x}) => x > -420 && x < W + 420)
            .map(({k, x}) => (
              <g key={`rs${k}`} transform={`translate(${tok(x)} ${roadTop - 10}) scale(1.35)`}>
                <ExpresswaySign title={typeof routeSign === 'string' ? routeSign : undefined} rows={routeSignRows} shadow={p.shadowSoft} />
              </g>
            ))}

        {/* speed-limit sign on the far (left-hand) shoulder: ~75 cm disc, lower edge ~2 m up */}
        {limitSign !== undefined &&
          (limitSignEvery > 0 ? tiles(scroll, 0.88, limitSignEvery, limitSignX, 300) : [{k: 0, x: limitSignX - scroll * 0.88}])
            .filter(({x}) => x > -260 && x < W + 260)
            .map(({k, x}) => (
              <g key={`ls${k}`} transform={`translate(${tok(x)} ${roadTop - 8})`}>
                <ellipse cx={-40} cy={2} rx={70} ry={7} fill={p.shadowSoft} />
                <g transform="translate(0 -605)">
                  <SpeedLimitSign limit={limitSign} size={190} post={510} />
                </g>
              </g>
            ))}

        {fog && <FogVeil opacity={veil.near} time={time} />}

        {/* ROAD ------------------------------------------------------------- */}
        {!village && <rect x={0} y={roadTop} width={W} height={roadBottom - roadTop} fill={`url(#${id}-road)`} />}
        {!village && <rect x={0} y={roadTop} width={W} height={roadBottom - roadTop} fill={`url(#${id}-agg)`} />}
        {/* paved shoulder band */}
        {!village && <rect x={0} y={roadTop} width={W} height={26} fill={p.shoulder} opacity={0.7} />}
        {village && <VillageRoadSurface scroll={scroll} gid={id} />}
        {/* soft tree shadows reaching onto the shoulder (key light upper right, slightly ahead) */}
        <g filter={`url(#${id}-soft)`}>
          {treeLayer.map(({k, x}) => {
            const r = rnd(k * 1.37);
            if (r < 0.3) return null;
            const tx = x + hash(k * 5.1) * 120;
            return <ellipse key={k} cx={tx - (golden ? 160 : 60)} cy={roadTop + 14} rx={golden ? 210 : 140} ry={14} fill={p.shadow} opacity={0.75} />;
          })}
        </g>
        {!village && (<>
        {/* polished wheel paths */}
        <rect x={0} y={1236} width={W} height={18} fill="#FFFFFF" opacity={0.025} />
        <rect x={0} y={1372} width={W} height={22} fill="#FFFFFF" opacity={0.025} />
        {/* far edge line (white, continuous) */}
        <rect x={0} y={roadTop + 28} width={W} height={9} fill={p.line} />
        {/* lane line dashes */}
        {noLaneLine ? null : Array.from({length: 3}).map((_, i) => {
          const x = i * dashPeriod - dashOff;
          return <path key={i} d={`M ${tok(x)} 1318 L ${tok(x + dashLen)} 1318 L ${tok(x + dashLen - 10)} 1334 L ${tok(x - 10)} 1334 Z`} fill={p.line} />;
        })}
        {/* road studs (cat's eyes) */}
        {noLaneLine ? null : Array.from({length: 8}).map((_, i) => {
          const x = i * 300 - wrap(scroll, 300);
          return (
            <g key={i}>
              <rect x={x} y={1443} width={22} height={6} rx={2} fill={p.stud} />
              <rect x={x + 3} y={1443} width={10} height={2} rx={1} fill="#FFFFFF" opacity={0.7} />
            </g>
          );
        })}
        {Array.from({length: 5}).map((_, i) => {
          const x = i * 375 - wrap(scroll * 0.95, 375);
          return <rect key={`w${i}`} x={x} y={1338} width={16} height={4} rx={1.5} fill="#F7F7F2" opacity={0.85} />;
        })}
        {/* median-side edge line (yellow) */}
        <rect x={0} y={1432} width={W} height={10} fill={p.yellowLine} />
        {/* crisp road top edge */}
        <rect x={0} y={roadTop} width={W} height={2} fill="#000" opacity={0.25} />
        </>)}

        {/* golden: long shadows of the poles across the road */}
        {golden &&
          poles.map(({k, x}) => (
            <path key={`sh${k}`} d={`M ${tok(x - 4)} ${roadTop} L ${tok(x - 420)} ${roadBottom} L ${tok(x - 400)} ${roadBottom} L ${tok(x + 10)} ${roadTop} Z`} fill={p.shadow} opacity={0.55} />
          ))}
        {!golden &&
          poles.map(({k, x}) => (
            <path key={`sh${k}`} d={`M ${tok(x - 4)} ${roadTop} L ${tok(x - 150)} ${roadTop + 120} L ${tok(x - 138)} ${roadTop + 120} L ${tok(x + 8)} ${roadTop} Z`} fill={p.shadow} opacity={0.35} />
          ))}

        {fog && <FogVeil opacity={veil.road} y0={roadTop - 40} y1={roadBottom} time={time} fade="down" />}
        {fog && <FogBanks frame={frame} scroll={scroll} factor={0.75} y={roadTop - 30} h={60} density={fogD} time={time} seed={7} opacity={0.4} />}

        {/* --- riders / bikes --- */}
        {children}

        {!hideForeground && village && <VillageForeground scroll={scroll} speedBlur={speedBlur} p={p} />}
        {!hideForeground && !village && (
          <g>
            {/* median kerb: black & white painted kerb stones */}
            {(() => {
              const per = 96;
              const off = wrap(scroll * 1.1, per * 2);
              return (
                <g>
                  <rect x={0} y={roadBottom} width={W} height={42} fill={p.kerbLight} />
                  {Array.from({length: Math.ceil(W / per) + 3}).map((_, i) => (
                    <rect key={i} x={i * per * 2 - off} y={roadBottom} width={per} height={42} fill={p.kerbDark} />
                  ))}
                  <rect x={0} y={roadBottom} width={W} height={9} fill="#FFFFFF" opacity={0.22} />
                  <rect x={0} y={roadBottom + 30} width={W} height={12} fill="#000" opacity={0.16} />
                </g>
              );
            })()}
            {/* median ground */}
            <rect x={0} y={roadBottom + 42} width={W} height={H - roadBottom - 42} fill={`url(#${id}-median)`} />
            {/* W-beam crash barrier */}
            {(() => {
              const per = 400;
              const off = wrap(scroll * 1.28, per);
              const y0 = 1540;
              const posts = Array.from({length: 5}).map((_, i) => i * per - off + 60);
              return (
                <g>
                  {posts.map((x, i) => (
                    <g key={i}>
                      <ellipse cx={x - 40} cy={1790} rx={70} ry={9} fill={p.shadow} />
                      <rect x={x - 16} y={y0 - 20} width={32} height={270} fill={p.post} />
                      <rect x={x - 16} y={y0 - 20} width={11} height={270} fill="#000" opacity={0.25} />
                      <rect x={x + 10} y={y0 - 20} width={4} height={270} fill="#FFFFFF" opacity={0.18} />
                    </g>
                  ))}
                  <g filter={speedBlur > 0.05 ? `url(#${id}-fgblur)` : undefined}>
                    <rect x={-20} y={y0 + 96} width={W + 40} height={14} fill="#000" opacity={0.18} />
                    <rect x={-20} y={y0} width={W + 40} height={96} fill={`url(#${id}-rail)`} />
                    <rect x={-20} y={y0} width={W + 40} height={2.5} fill={p.edge} />
                    <rect x={-20} y={y0 + 94} width={W + 40} height={2.5} fill={p.edge} />
                    {posts.map((x, i) => (
                      <g key={i}>
                        <circle cx={x - 8} cy={y0 + 48} r={3.5} fill={p.steelDark} />
                        <circle cx={x + 8} cy={y0 + 48} r={3.5} fill={p.steelDark} />
                        <rect x={x - 11} y={y0 - 36} width={22} height={32} rx={3} fill="#F4F5F2" />
                        <rect x={x - 7} y={y0 - 31} width={14} height={14} rx={2} fill={COLORS.red} />
                        <rect x={x - 7} y={y0 - 31} width={14} height={4} rx={1} fill="#FFFFFF" opacity={0.4} />
                      </g>
                    ))}
                  </g>
                </g>
              );
            })()}
            {/* median shrubs (oleander), heavy parallax + speed blur */}
            <g filter={speedBlur > 0.05 ? `url(#${id}-fgblur)` : undefined}>
              {tiles(scroll, 1.55, 330, 90).map(({k, x}) => {
                const s = 260 + rnd(k * 4.4) * 140;
                return (
                  <g key={k} transform={`translate(${tok(x + hash(k) * 60)} ${H + 30})`}>
                    <BlobCanopy blobs={treeBlobs('bush', s, k * 7 + 3)} fill={p.bush} shade={p.bushShade} lw={0} highlight={mix(p.bush, '#D8F0A0', 0.3)} />
                    {Array.from({length: 9}).map((_, j) => (
                      <circle key={j} cx={hash(k * 11 + j) * s * 0.38} cy={-s * 0.32 + hash(k * 3 + j) * s * 0.12} r={5 + rnd(k + j) * 3} fill={j % 3 === 0 ? '#FFF4F6' : p.flower} />
                    ))}
                  </g>
                );
              })}
              {/* grass blades */}
              {tiles(scroll, 1.75, 46, 0, 100).map(({k, x}) => {
                const h = 70 + rnd(k * 2.7) * 110;
                const lean = 20 + speedBlur * 40;
                return (
                  <path key={k} d={`M ${tok(x)} ${H} q ${tok(-lean * 0.3)} ${tok(-h * 0.5)} ${tok(-lean)} ${tok(-h)}`} fill="none" stroke={rnd(k) > 0.5 ? p.bushShade : mix(p.bush, '#C9E08A', 0.25)} strokeWidth={5} strokeLinecap="round" />
                );
              })}
            </g>
            {/* speed streaks */}
            {speedBlur > 0.05 &&
              Array.from({length: 7}).map((_, i) => {
                const y = 1500 + rnd(i * 5.1) * 380;
                const len = (180 + rnd(i * 3) * 260) * speedBlur;
                const x = wrap(-scroll * 2.1 + rnd(i * 7.7) * 2000, 1600) - 300;
                return <line key={i} x1={x} y1={y} x2={x + len} y2={y} stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" opacity={0.32} />;
              })}
          </g>
        )}
        {fog && <FogVeil opacity={veil.front} time={time} />}
      </svg>
    </AbsoluteFill>
  );
};
