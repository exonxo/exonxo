import React from 'react';
import {FONTS} from '../../brand/tokens';
import {hash, noise1} from '../../lib/anim';
import {Bamboo, Banana, BlobCanopy, H, Steam, W, mix, rnd, tiles, treeBlobs, useSvgId, wrap} from '../env/common';

/**
 * Bengal village road for HighwaySide condition="village". Two-lane UNDIVIDED road (no median,
 * no NH signage), worn edges onto earth shoulders. Indian LEFT-hand traffic + riders travelling
 * RIGHT means our lane is the FAR half of the road; the near half (camera side) is the
 * oncoming lane. So in the village, place the group on VILLAGE.laneY.far/near (both are tyre
 * tracks inside our lane: left third / right third), NOT on HIGHWAY.laneY.near.
 */
export const VILLAGE = {
  roadTop: 1200,
  roadBottom: 1432,
  /** y of the centre line */
  centreY: 1316,
  /** tyre-contact y. far = left third of our lane (kerb side), near = right third of our lane
   *  (centre-line side), oncoming = the opposite lane (camera side) */
  laneY: {far: 1240, near: 1280, oncoming: 1394},
  /** px per cm for each track (matches HighwaySide's depth scale at the same y) */
  scale: {far: 3.18, near: 3.29, oncoming: 3.6},
  pxPerCm: 3.6,
} as const;

/** px per cm at a tyre-contact y on the village road (linear depth scale). */
export const villageScaleAt = (y: number) => 3.24 + ((y - 1262) * 0.36) / 133;

type VPal = {
  foliage: string; foliageShade: string; foliageHi: string; farFoliage: string; farFoliageShade: string;
  haze: string; shadow: string; shadowSoft: string; verge: string; vergeDark: string; water: string; line: string;
  bush: string; bushShade: string;
};

const tok = (n: number, d = 1) => n.toFixed(d);

const EARTH = {
  dirt: '#B08D62',
  dirtDark: '#94744E',
  dirtLight: '#C7A77B',
  mud: '#C99C6A',
  mudDark: '#A47B52',
  plinth: '#94704C',
  thatch: '#C9A35E',
  thatchLit: '#DABB7C',
  thatchShade: '#A4823F',
  thatchEave: '#86652F',
  tin: '#9DAAB5',
  tinLine: '#84919C',
  tinHi: '#D0D8DE',
  rust: '#A5694A',
  wood: '#5B4330',
  woodLight: '#8A6A48',
  dark: '#2A231D',
  bamboo: '#BFA66C',
};

/* ------------------------------------------------------------------------------------------ */
/* Roadside buildings (cm units, base centre at 0,0; wrap in translate + scale(pxPerCm))      */
/* ------------------------------------------------------------------------------------------ */

/** Mud-walled hut with a curved Bengal (bangla) thatch roof. */
const ThatchHut: React.FC<{seed: number; haze: number; hz: string}> = ({seed, haze, hz}) => {
  const c = (x: string) => mix(x, hz, haze);
  const wallC = rnd(seed) > 0.5 ? EARTH.mud : '#D3AE7E';
  const lines: React.ReactNode[] = [];
  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    const xr = -185 + t * 370;
    const xe = -315 + t * 630;
    lines.push(<path key={i} d={`M ${tok(xr)} ${tok(-372 + Math.abs(t - 0.5) * 22)} L ${tok(xe)} ${tok(-206 + Math.abs(t - 0.5) * 30)}`} stroke={c(i % 2 ? EARTH.thatchShade : EARTH.thatchLit)} strokeWidth={4} opacity={0.45} />);
  }
  return (
    <g>
      <ellipse cx={-30} cy={2} rx={330} ry={14} fill="#000" opacity={0.12} />
      <rect x={-275} y={-34} width={550} height={34} fill={c(EARTH.plinth)} />
      <rect x={-250} y={-215} width={500} height={185} fill={c(wallC)} />
      <rect x={-250} y={-86} width={500} height={56} fill={c(mix(wallC, EARTH.mudDark, 0.6))} />
      <rect x={-250} y={-215} width={500} height={34} fill="#000" opacity={0.16} />
      {/* door + window */}
      <rect x={40} y={-192} width={84} height={162} fill={c(EARTH.woodLight)} />
      <rect x={48} y={-184} width={34} height={154} fill={c(EARTH.dark)} />
      <rect x={82} y={-184} width={36} height={154} fill={c(EARTH.wood)} />
      <rect x={-175} y={-165} width={64} height={56} fill={c(EARTH.dark)} />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={-170 + i * 16} y={-165} width={4} height={56} fill={c(EARTH.bamboo)} />
      ))}
      {/* roof: curved eave + ridge, hip ends */}
      <path d="M -325 -196 Q 0 -252 325 -196 L 190 -362 Q 0 -398 -190 -362 Z" fill={c(EARTH.thatch)} />
      <path d="M -325 -196 L -190 -362 L -150 -214 Z" fill={c(EARTH.thatchShade)} />
      <path d="M 325 -196 L 190 -362 L 150 -214 Z" fill={c(EARTH.thatchLit)} />
      {lines}
      <path d="M -325 -196 Q 0 -252 325 -196" fill="none" stroke={c(EARTH.thatchEave)} strokeWidth={14} strokeLinecap="round" />
      <path d="M -190 -362 Q 0 -398 190 -362" fill="none" stroke={c(EARTH.thatchShade)} strokeWidth={9} strokeLinecap="round" />
    </g>
  );
};

/** Lime-washed brick house with a corrugated tin (CGI) lean-to roof. */
const TinHut: React.FC<{seed: number; haze: number; hz: string}> = ({seed, haze, hz}) => {
  const c = (x: string) => mix(x, hz, haze);
  const walls = ['#A9C4D1', '#E3BCA9', '#D9D0A6', '#B9D1B2'];
  const wall = walls[Math.floor(rnd(seed * 1.3) * walls.length)];
  const corr: React.ReactNode[] = [];
  for (let x = -268; x <= 268; x += 15) {
    corr.push(<line key={x} x1={x} y1={-226} x2={x * 0.93} y2={-298} stroke={c(EARTH.tinLine)} strokeWidth={3} />);
  }
  return (
    <g>
      <ellipse cx={-30} cy={2} rx={300} ry={13} fill="#000" opacity={0.12} />
      <rect x={-262} y={-26} width={524} height={26} fill={c('#B9B3A8')} />
      <rect x={-242} y={-228} width={484} height={204} fill={c(wall)} />
      <rect x={-242} y={-70} width={484} height={46} fill={c(mix(wall, '#7E7466', 0.35))} />
      <rect x={-242} y={-228} width={484} height={26} fill="#000" opacity={0.14} />
      {/* door + window */}
      <rect x={-70} y={-200} width={92} height={176} fill={c('#3E7A63')} />
      <rect x={-64} y={-194} width={80} height={170} fill="none" stroke={c('#2E5E4C')} strokeWidth={4} />
      <circle cx={8} cy={-110} r={4} fill={c('#D8D2B0')} />
      <rect x={90} y={-172} width={86} height={72} fill={c('#2E6A9E')} />
      <rect x={98} y={-164} width={70} height={56} fill={c('#262C31')} />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={106 + i * 16} y={-164} width={3} height={56} fill={c('#8E9AA3')} />
      ))}
      {/* tin roof */}
      <path d="M -280 -224 L 280 -224 L 258 -300 L -258 -300 Z" fill={c(EARTH.tin)} />
      {corr}
      <ellipse cx={-120 + rnd(seed) * 160} cy={-262} rx={70} ry={20} fill={c(EARTH.rust)} opacity={0.4} />
      <rect x={-280} y={-228} width={560} height={7} fill={c(EARTH.tinHi)} />
      {[-160, 30, 190].map((x, i) => (
        <rect key={i} x={x + hash(seed + i) * 30} y={-306} width={26} height={12} fill={c('#A4553F')} />
      ))}
    </g>
  );
};

/** Straw stack around a bamboo pole (Bengal "khor"). */
const Haystack: React.FC<{haze: number; hz: string}> = ({haze, hz}) => {
  const c = (x: string) => mix(x, hz, haze);
  return (
    <g>
      <ellipse cx={-20} cy={2} rx={120} ry={10} fill="#000" opacity={0.1} />
      <rect x={-4} y={-330} width={8} height={60} fill={c(EARTH.bamboo)} />
      <path d="M -110 0 Q -125 -150 -40 -250 Q 0 -290 40 -250 Q 125 -150 110 0 Z" fill={c(EARTH.thatch)} />
      <path d="M -110 0 Q -125 -150 -40 -250 Q -20 -270 -6 -276 Q -60 -150 -40 0 Z" fill={c(EARTH.thatchShade)} />
      <path d="M -100 -70 Q 0 -96 100 -70 M -90 -150 Q 0 -176 90 -150" fill="none" stroke={c(EARTH.thatchEave)} strokeWidth={5} opacity={0.5} />
    </g>
  );
};

/** Black roadster bicycle on its stand, facing right; base (rear tyre contact) at (0,0). */
export const Bicycle: React.FC<{color?: string; haze?: number; hz?: string}> = ({color = '#23272C', haze = 0, hz = '#FFFFFF'}) => {
  const c = (x: string) => mix(x, hz, haze);
  const R = 34;
  const rear: [number, number] = [0, -R];
  const front: [number, number] = [112, -R];
  const bb: [number, number] = [46, -30];
  const seat: [number, number] = [34, -86];
  const head: [number, number] = [97, -86];
  const headLo: [number, number] = [100, -72];
  const wheel = (p: [number, number], k: number) => (
    <g key={k}>
      <circle cx={p[0]} cy={p[1]} r={R} fill="none" stroke={c('#1A1C1F')} strokeWidth={4.5} />
      <circle cx={p[0]} cy={p[1]} r={R - 3.5} fill="none" stroke={c('#9AA2A8')} strokeWidth={1.4} />
      {Array.from({length: 12}).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <line key={i} x1={p[0]} y1={p[1]} x2={p[0] + Math.cos(a) * (R - 4)} y2={p[1] + Math.sin(a) * (R - 4)} stroke={c('#9AA2A8')} strokeWidth={0.6} opacity={0.7} />;
      })}
      <circle cx={p[0]} cy={p[1]} r={3} fill={c('#9AA2A8')} />
    </g>
  );
  const ln = (a: [number, number], b: [number, number], w = 3.6, col = color) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={c(col)} strokeWidth={w} strokeLinecap="round" />;
  return (
    <g>
      <ellipse cx={50} cy={1} rx={80} ry={4} fill="#000" opacity={0.18} />
      {wheel(rear, 0)}
      {wheel(front, 1)}
      {ln(bb, rear)}
      {ln(seat, rear, 3)}
      {ln(bb, seat)}
      {ln(seat, head)}
      {ln(bb, headLo)}
      {ln(headLo, front, 3.4)}
      {ln(headLo, head, 4.4)}
      {/* roadster bars sweep back */}
      <path d={`M ${head[0]} ${head[1]} L ${head[0] - 2} ${head[1] - 14} Q ${head[0] - 6} ${head[1] - 20} ${head[0] - 22} ${head[1] - 16}`} fill="none" stroke={c(color)} strokeWidth={3.2} strokeLinecap="round" />
      <rect x={head[0] - 30} y={head[1] - 19} width={10} height={5} rx={2} fill={c('#1A1C1F')} />
      {/* saddle + carrier + chain guard + stand */}
      <path d={`M ${seat[0] - 12} ${seat[1] - 6} Q ${seat[0]} ${seat[1] - 12} ${seat[0] + 12} ${seat[1] - 7} L ${seat[0] + 10} ${seat[1] - 2} L ${seat[0] - 10} ${seat[1] - 1} Z`} fill={c('#1A1C1F')} />
      <path d={`M -6 ${-R - 30} L 30 ${-R - 32} M 0 ${-R - 30} L 4 -${R} M 28 ${-R - 32} L 40 ${-R - 20}`} stroke={c('#3A3F45')} strokeWidth={2.4} fill="none" />
      <path d={`M ${bb[0] - 6} -24 L 2 ${-R + 4} L 2 ${-R - 4} L ${bb[0] + 4} -38 Z`} fill={c(color)} opacity={0.9} />
      <circle cx={bb[0]} cy={bb[1]} r={8} fill="none" stroke={c('#3A3F45')} strokeWidth={2} />
      {ln([bb[0] - 4, -28], [bb[0] - 14, 0], 2.4, '#3A3F45')}
    </g>
  );
};

/** Roadside tea stall: tin lean-to on bamboo posts, blue tarp, counter with kettle + clay cups. */
const TeaStall: React.FC<{frame: number; haze: number; hz: string}> = ({frame, haze, hz}) => {
  const c = (x: string) => mix(x, hz, haze);
  const corr: React.ReactNode[] = [];
  for (let x = -176; x <= 186; x += 14) corr.push(<line key={x} x1={x} y1={-252} x2={x - 6} y2={-284} stroke={c(EARTH.tinLine)} strokeWidth={2.4} />);
  const packets = ['#F2A93B', '#E5533D', '#3E9E5A', '#F2D03B', '#2F79C8'];
  return (
    <g>
      <ellipse cx={-10} cy={3} rx={260} ry={14} fill="#000" opacity={0.15} />
      {/* back wall + shelves (shaded interior) */}
      <rect x={-142} y={-250} width={284} height={160} fill={c('#5E4D3D')} />
      <rect x={-142} y={-250} width={284} height={36} fill="#000" opacity={0.25} />
      {[-196, -152].map((y) => (
        <rect key={y} x={-136} y={y} width={190} height={6} fill={c(EARTH.woodLight)} />
      ))}
      {Array.from({length: 7}).map((_, i) => {
        const x = -128 + i * 26;
        const row = i % 2;
        const y = row ? -152 : -196;
        return (
          <g key={i}>
            <rect x={x} y={y - 30} width={20} height={30} rx={3} fill={c('#D6E4E8')} opacity={0.9} />
            <rect x={x + 2} y={y - 18} width={16} height={16} fill={c(i % 3 ? '#D9A35A' : '#E0C487')} />
            <rect x={x} y={y - 34} width={20} height={6} rx={2} fill={c(i % 2 ? '#C9442E' : '#E8B83A')} />
          </g>
        );
      })}
      {/* hanging snack strips */}
      {[70, 102].map((x, j) => (
        <g key={x}>
          <line x1={x} y1={-252} x2={x} y2={-130} stroke={c('#3A3A3A')} strokeWidth={1.5} />
          {Array.from({length: 6}).map((_, i) => (
            <rect key={i} x={x - 9} y={-246 + i * 20} width={18} height={17} rx={2} fill={c(packets[(i + j * 2) % packets.length])} />
          ))}
        </g>
      ))}
      {/* posts */}
      {[-158, 168].map((x) => (
        <rect key={x} x={x - 5} y={-262} width={10} height={262} fill={c(EARTH.bamboo)} />
      ))}
      {/* counter */}
      <rect x={-150} y={-100} width={300} height={100} fill={c('#4E8C86')} />
      {[-75, -50, -25].map((y) => (
        <rect key={y} x={-150} y={y} width={300} height={2.5} fill="#000" opacity={0.14} />
      ))}
      <rect x={-156} y={-106} width={312} height={10} fill={c('#C9B38A')} />
      {/* kettle */}
      <g transform="translate(-92 -106)">
        <path d="M -24 0 L -20 -36 Q 0 -46 20 -36 L 24 0 Z" fill={c('#C9CED3')} />
        <path d="M -24 0 L -20 -36 Q -10 -41 -4 -42 L -8 0 Z" fill={c('#A9B0B6')} />
        <path d="M 22 -24 L 40 -40" stroke={c('#B9BFC4')} strokeWidth={5} strokeLinecap="round" />
        <path d="M -16 -38 Q 0 -66 16 -38" fill="none" stroke={c('#8E959B')} strokeWidth={3} />
        <circle cx={0} cy={-45} r={4} fill={c('#2A2A2A')} />
      </g>
      <Steam x={-52} y={-150} frame={frame} h={70} w={8} n={2} sw={4} opacity={0.5 * (1 - haze)} seed={3} />
      {/* clay cups (bhar) */}
      {Array.from({length: 5}).map((_, i) => (
        <path key={i} d={`M ${-30 + i * 15} -106 L ${-28 + i * 15} -122 L ${-18 + i * 15} -122 L ${-16 + i * 15} -106 Z`} fill={c(i % 2 ? '#B8643E' : '#A9583A')} />
      ))}
      {/* glass jars on the counter */}
      {[52, 82, 112].map((x, i) => (
        <g key={x}>
          <rect x={x - 12} y={-142} width={24} height={36} rx={4} fill={c('#D6E4E8')} opacity={0.85} />
          <rect x={x - 10} y={-128} width={20} height={20} fill={c(['#D9A35A', '#E2C27A', '#C77F3C'][i])} />
          <rect x={x - 12} y={-148} width={24} height={7} rx={2} fill={c(['#E0533D', '#2F79C8', '#E8B83A'][i])} />
        </g>
      ))}
      {/* tin roof + rolled blue tarpaulin */}
      <path d="M -184 -250 L 196 -250 L 184 -286 L -172 -286 Z" fill={c(EARTH.tin)} />
      {corr}
      <rect x={-188} y={-256} width={388} height={22} rx={11} fill={c('#2F6DB5')} />
      <rect x={-180} y={-252} width={372} height={6} rx={3} fill={c('#5B90D0')} />
      {/* hand-painted board */}
      <rect x={-8} y={-300} width={8} height={18} fill={c(EARTH.wood)} />
      <rect x={-64} y={-334} width={120} height={44} rx={4} fill={c('#F2C230')} />
      <text x={-4} y={-302} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={28} fill={c('#B81A1A')}>CHA</text>
      {/* clay oven */}
      <g transform="translate(-214 0)">
        <path d="M -40 0 Q -42 -52 0 -56 Q 42 -52 40 0 Z" fill={c('#9E6B47')} />
        <path d="M -14 0 Q -14 -22 0 -24 Q 14 -22 14 0 Z" fill={c('#2E2018')} />
        <path d="M -8 0 Q -6 -12 0 -16 Q 6 -12 8 0 Z" fill={c('#F08A3A')} />
        <path d="M -34 -56 Q 0 -78 34 -56 Z" fill={c('#3A3A3A')} />
      </g>
      {/* bench in front (closer to the road) */}
      <g transform="translate(0 10)">
        <rect x={10} y={-50} width={190} height={10} fill={c(EARTH.woodLight)} />
        <rect x={10} y={-50} width={190} height={3} fill="#FFFFFF" opacity={0.18} />
        {[22, 182].map((x) => (
          <rect key={x} x={x} y={-40} width={8} height={40} fill={c(EARTH.wood)} />
        ))}
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------------------------------ */
/* Layers used by HighwaySide                                                                  */
/* ------------------------------------------------------------------------------------------ */

/** Set-back houses, haystacks and bamboo on the far verge (drawn before the roadside trees). */
export const VillageBackLayer: React.FC<{scroll: number; groundY: number; p: VPal}> = ({scroll, groundY, p}) => {
  const k = 1.12; // px per cm at this depth
  return (
    <g>
      {tiles(scroll, 0.42, 780, 120, 700).map(({k: i, x}) => {
        const r = rnd(i * 2.71);
        const tx = x + hash(i * 3.3) * 70;
        const hz = 0.12;
        if (r < 0.12) return null; // open gap: the paddies show through
        if (r < 0.26) return <Bamboo key={i} x={tx} y={groundY + 6} s={300 + rnd(i) * 80} seed={i * 7 + 1} fill={p.farFoliage} shade={p.farFoliageShade} highlight={mix(p.foliageHi, p.haze, 0.3)} />;
        if (r < 0.36) return <Banana key={i} x={tx} y={groundY + 6} s={210 + rnd(i) * 40} seed={i * 5 + 2} fill={mix(p.farFoliage, '#9CC860', 0.3)} shade={p.farFoliageShade} />;
        return (
          <g key={i} transform={`translate(${tok(tx)} ${groundY}) scale(${k})`}>
            {r < 0.64 ? <ThatchHut seed={i} haze={hz} hz={p.haze} /> : r < 0.86 ? <TinHut seed={i} haze={hz} hz={p.haze} /> : <Haystack haze={hz} hz={p.haze} />}
          </g>
        );
      })}
    </g>
  );
};

/** The tea stall (+ bicycle) right on the far shoulder, between the roadside trees and the road. */
export const VillageStallLayer: React.FC<{frame: number; scroll: number; groundY: number; p: VPal}> = ({frame, scroll, groundY}) => {
  const k = 1.45;
  return (
    <g>
      {tiles(scroll, 0.66, 2300, 820, 800).map(({k: i, x}) => (
        <g key={i} transform={`translate(${tok(x)} ${groundY}) scale(${k})`}>
          <TeaStall frame={frame} haze={0} hz="#FFFFFF" />
          <g transform="translate(232 6)">
            <Bicycle />
          </g>
        </g>
      ))}
    </g>
  );
};

/** Earth shoulder on the far side (replaces the NH gravel strip). */
export const VillageFarShoulder: React.FC<{scroll: number; roadTop: number}> = ({scroll, roadTop}) => {
  const pts: string[] = [];
  for (let x = -20; x <= W + 20; x += 14) {
    const wx = x + scroll * 0.86;
    pts.push(`${x} ${tok(roadTop - 18 - 6 * (0.5 + 0.5 * noise1(wx / 40, 21)))}`);
  }
  return (
    <g>
      <path d={`M -20 ${roadTop + 6} L ${pts.join(' L ')} L ${W + 20} ${roadTop + 6} Z`} fill={EARTH.dirt} />
      {tiles(scroll, 0.86, 90, 10).map(({k, x}) => (
        <ellipse key={k} cx={x + rnd(k) * 40} cy={roadTop - 8 + rnd(k * 3) * 8} rx={6 + rnd(k * 2) * 10} ry={2} fill={rnd(k * 5) > 0.5 ? EARTH.dirtDark : EARTH.dirtLight} opacity={0.6} />
      ))}
    </g>
  );
};

/** Asphalt of the narrow village road: ragged edges, patches, crisp broken centre line. */
export const VillageRoadSurface: React.FC<{scroll: number; gid: string}> = ({scroll, gid}) => {
  const id = useSvgId('vr');
  const {roadTop, roadBottom, centreY} = VILLAGE;
  const top: string[] = [];
  const bot: string[] = [];
  for (let x = -20; x <= W + 20; x += 10) {
    const wt = x + scroll * 0.9;
    const wb = x + scroll * 1.0;
    const nt = noise1(wt / 26, 3) * 0.6 + noise1(wt / 9, 5) * 0.4;
    const nb = noise1(wb / 30, 7) * 0.6 + noise1(wb / 10, 9) * 0.4;
    top.push(`${x} ${tok(roadTop + 4 + nt * 6)}`);
    bot.unshift(`${x} ${tok(roadBottom - 6 + nb * 9)}`);
  }
  const road = `M ${top.join(' L ')} L ${bot.join(' L ')} Z`;
  const dashPer = 860;
  const dashLen = 300;
  const off = wrap(scroll * 0.95, dashPer);
  return (
    <g>
      <defs>
        <linearGradient id={id} x1={0} y1={roadTop} x2={0} y2={roadBottom} gradientUnits="userSpaceOnUse">
          <stop offset={0} stopColor="#5E6268" />
          <stop offset={0.35} stopColor="#474A50" />
          <stop offset={1} stopColor="#393B40" />
        </linearGradient>
      </defs>
      {/* near earth shoulder under the ragged edge */}
      <rect x={0} y={roadBottom - 20} width={W} height={60} fill={EARTH.dirt} />
      <path d={road} fill={`url(#${id})`} />
      <path d={road} fill={`url(#${gid}-agg)`} />
      {/* repair patches (darker, fresh) + worn lighter patches near the edges */}
      {tiles(scroll, 0.95, 640, 200).map(({k, x}) => {
        const w = 120 + rnd(k * 2.1) * 160;
        const y = roadTop + 30 + rnd(k * 3.7) * (roadBottom - roadTop - 80);
        const h = 18 + rnd(k * 1.3) * 22;
        const sk = 8 + rnd(k) * 10;
        return (
          <g key={k}>
            <path d={`M ${tok(x)} ${tok(y)} L ${tok(x + w)} ${tok(y - 2)} L ${tok(x + w - sk)} ${tok(y + h)} L ${tok(x - sk)} ${tok(y + h + 2)} Z`} fill="#2F3135" opacity={0.75} />
            {rnd(k * 6.1) > 0.45 && <path d={`M ${tok(x + 300)} ${roadBottom - 26} q 60 -10 130 -2 q 30 8 -10 18 q -70 6 -120 -16 Z`} fill="#6E6C66" opacity={0.55} />}
          </g>
        );
      })}
      {/* tyre-polished tracks */}
      <rect x={0} y={1250} width={W} height={14} fill="#FFFFFF" opacity={0.03} />
      <rect x={0} y={1384} width={W} height={16} fill="#FFFFFF" opacity={0.03} />
      {/* broken white centre line */}
      {Array.from({length: 3}).map((_, i) => {
        const x = i * dashPer - off;
        return <path key={i} d={`M ${tok(x)} ${centreY - 5} L ${tok(x + dashLen)} ${centreY - 5} L ${tok(x + dashLen - 8)} ${centreY + 6} L ${tok(x - 8)} ${centreY + 6} Z`} fill="#F2F2F0" />;
      })}
      {/* crisp far edge */}
      <path d={`M ${top.join(' L ')}`} fill="none" stroke="#000" strokeOpacity={0.22} strokeWidth={2} />
    </g>
  );
};

/** Camera-side verge: earth shoulder, short grass bank, then a village pond (pukur) mirroring the
 *  sky with water hyacinth along its edge; banana + grass in the extreme foreground. */
export const VillageForeground: React.FC<{scroll: number; speedBlur: number; p: VPal}> = ({scroll, speedBlur, p}) => {
  const id = useSvgId('vfg');
  const y0 = VILLAGE.roadBottom;
  const shoulder: string[] = [];
  for (let x = -20; x <= W + 20; x += 12) {
    const wx = x + scroll * 1.08;
    shoulder.push(`${x} ${tok(y0 + 36 + noise1(wx / 34, 13) * 8)}`);
  }
  const pondTop = 1556;
  const bank: string[] = [];
  for (let x = -20; x <= W + 20; x += 14) {
    const wx = x + scroll * 1.2;
    bank.push(`${x} ${tok(pondTop + noise1(wx / 70, 31) * 8 + noise1(wx / 18, 33) * 3)}`);
  }
  const blur = speedBlur > 0.05 ? `url(#${id}-blur)` : undefined;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-bank`} x1={0} y1={y0} x2={0} y2={pondTop + 20} gradientUnits="userSpaceOnUse">
          <stop offset={0} stopColor={p.verge} />
          <stop offset={1} stopColor={p.vergeDark} />
        </linearGradient>
        <linearGradient id={`${id}-pond`} x1={0} y1={pondTop} x2={0} y2={H} gradientUnits="userSpaceOnUse">
          {/* reflection of the sky: horizon colour near the bank, zenith blue toward the camera */}
          <stop offset={0} stopColor={mix(p.water, '#FFFFFF', 0.25)} />
          <stop offset={0.45} stopColor={p.water} />
          <stop offset={1} stopColor={mix(p.water, '#2F6FD0', 0.45)} />
        </linearGradient>
        <filter id={`${id}-blur`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation={`${(2 + 14 * speedBlur).toFixed(1)} 0`} />
        </filter>
      </defs>
      {/* grass bank */}
      <rect x={0} y={y0 + 20} width={W} height={pondTop - y0} fill={`url(#${id}-bank)`} />
      {/* earth shoulder with tyre ruts */}
      <path d={`M -20 ${y0 - 4} L ${W + 20} ${y0 - 4} L ${shoulder.slice().reverse().join(' L ')} Z`} fill={EARTH.dirt} />
      <rect x={0} y={y0 + 9} width={W} height={3} fill={EARTH.dirtDark} opacity={0.45} />
      <rect x={0} y={y0 + 21} width={W} height={2} fill={EARTH.dirtLight} opacity={0.6} />
      {tiles(scroll, 1.1, 54, 0).map(({k, x}) => (
        <path key={k} d={`M ${tok(x)} ${tok(y0 + 44 + rnd(k) * 40)} l 7 -${tok(10 + rnd(k * 3) * 14)} M ${tok(x + 8)} ${tok(y0 + 46 + rnd(k) * 40)} l -3 -${tok(9 + rnd(k * 5) * 12)}`} stroke={p.vergeDark} strokeWidth={3} strokeLinecap="round" />
      ))}
      {/* pond */}
      <path d={`M ${bank.join(' L ')} L ${W + 20} ${H} L -20 ${H} Z`} fill={`url(#${id}-pond)`} />
      <path d={`M ${bank.join(' L ')}`} fill="none" stroke={mix(p.vergeDark, '#1F3A22', 0.5)} strokeWidth={6} />
      {/* bank reflection band + ripples */}
      <rect x={0} y={pondTop + 4} width={W} height={16} fill={p.vergeDark} opacity={0.28} />
      {tiles(scroll, 1.35, 150, 30).map(({k, x}) => (
        <rect key={k} x={x} y={pondTop + 44 + rnd(k) * 150} width={50 + rnd(k * 2) * 90} height={3} rx={1.5} fill="#FFFFFF" opacity={0.45} />
      ))}
      {/* water hyacinth rafts along the bank */}
      {tiles(scroll, 1.25, 230, 80).map(({k, x}) => {
        if (rnd(k * 4.3) < 0.25) return null;
        const n = 5 + Math.floor(rnd(k) * 5);
        return (
          <g key={`h${k}`}>
            {Array.from({length: n}).map((_, j) => {
              const cx = x + j * 17 + hash(k + j) * 6;
              const cy = pondTop + 14 + rnd(k * 3 + j) * 20;
              return (
                <g key={j}>
                  <ellipse cx={cx} cy={cy + 4} rx={14} ry={4} fill="#1F3A22" opacity={0.25} />
                  <ellipse cx={cx} cy={cy} rx={12} ry={8} fill={j % 2 ? '#3F8A45' : '#55A250'} />
                </g>
              );
            })}
            {rnd(k * 7.7) > 0.4 && <circle cx={x + 34} cy={pondTop + 8} r={5} fill="#B79AE0" />}
          </g>
        );
      })}
      {/* extreme foreground (heavy parallax + speed blur): banana clumps and grass, sparse */}
      <g filter={blur}>
        {tiles(scroll, 1.6, 900, 250).map(({k, x}) => {
          if (rnd(k * 3.9) < 0.6) return null;
          return <Banana key={k} x={x + hash(k) * 120} y={H + 90} s={560 + rnd(k * 2) * 140} seed={k * 5 + 9} fill={mix(p.foliage, '#A6D36A', 0.3)} shade={p.foliageShade} />;
        })}
        {tiles(scroll, 1.75, 46, 0, 100).map(({k, x}) => {
          if (rnd(k * 1.9) < 0.35) return null;
          const h = 60 + rnd(k * 2.7) * 110;
          const lean = 20 + speedBlur * 40;
          return <path key={`b${k}`} d={`M ${tok(x)} ${H} q ${tok(-lean * 0.3)} ${tok(-h * 0.5)} ${tok(-lean)} ${tok(-h)}`} fill="none" stroke={rnd(k) > 0.5 ? p.bushShade : mix(p.bush, '#C9E08A', 0.25)} strokeWidth={5} strokeLinecap="round" />;
        })}
      </g>
      {speedBlur > 0.05 &&
        Array.from({length: 5}).map((_, i) => {
          const y = 1600 + rnd(i * 5.1) * 280;
          const len = (180 + rnd(i * 3) * 260) * speedBlur;
          const x = wrap(-scroll * 2.1 + rnd(i * 7.7) * 2000, 1600) - 300;
          return <line key={i} x1={x} y1={y} x2={x + len} y2={y} stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" opacity={0.28} />;
        })}
    </g>
  );
};
