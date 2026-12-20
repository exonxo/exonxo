import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS, FONTS} from '../../brand/tokens';
import {hash, noise1} from '../../lib/anim';
import {Cloud, H, HalftoneFade, INK, Steam, Tree, VGrad, W, rnd, useSvgId, wrap} from './common';

/**
 * Classic Indian roadside dhaba, morning. Tin roof shack with hand-painted sign
 * "JUGNU DA DHABA · PURE VEG" (fictional), chai counter with a big kettle + steam, tandoor glow,
 * charpais, plastic chairs, hanging bananas + chips strips, gravel parking (children slot at
 * groundY, pxPerCm), the highway behind on the left with a passing truck.
 *
 * `foreground` adds a close-up table edge in front of everything: steel plate of aloo parathas +
 * butter cube + achaar, and two glasses of cutting chai with steam (tea-clink punchline;
 * set `clinkAt` to the frame where the glasses should touch).
 */
export const DHABA = {
  groundY: 1560,
  pxPerCm: 3.2,
  /** y of the shack floor line (things standing at the shack are ~0.75x scale) */
  backGroundY: 1252,
  backPxPerCm: 2.4,
  /** suggested x positions (px) for parked bikes' rear-axle ground points, left to right */
  parkingX: [60, 420, 780],
} as const;

const C = {
  skyTop: '#DEDAD2', skyBot: '#F4F0E8', cloud: '#F8F5EF', cloudShade: '#DCD6CB',
  tree: '#A3A68F', treeShade: '#787C69', trunk: '#6E665B',
  wall: '#EAE2D3', wallShade: '#CFC5B3', dado: '#C2694A', dadoShade: '#99503A',
  tin: '#A9A39A', tinDark: '#7D776E', rust: '#B0683F', post: '#7A5A3F', postShade: '#5A412C',
  signBg: '#F2BE34', signRed: '#E2321F', signGreen: '#2F8A45',
  steel: '#D5D8DB', steelDark: '#8F959B', alu: '#C9CBCC',
  clay: '#B8653D', clayDark: '#8A4529', glow: '#FF8A2A',
  gravel: '#CFC6B5', gravelDark: '#B4A994', gravelLight: '#E3DCCE',
  wood: '#9A6E47', woodDark: '#6E4B2E', rope: '#E3D3AE',
  chai: '#C58B54', paratha: '#D9A355', parathaDark: '#A8682D', butter: '#F7E39A', achaar: '#D2551E',
  tableTop: '#8C6A4D', tableDark: '#5E452F',
  road: '#4A4A4D', field: '#CEC6B2',
};

/* ---------------------------------------------------------------- small props */

const Kettle: React.FC<{x: number; y: number; frame: number}> = ({x, y, frame}) => (
  <g transform={`translate(${x} ${y})`}>
    {/* gas bhatti */}
    <rect x={-80} y={-34} width={160} height={34} fill="#2A2A2C" stroke={INK} strokeWidth={4} />
    <rect x={-70} y={-48} width={140} height={14} fill="#444" stroke={INK} strokeWidth={3} />
    {Array.from({length: 7}).map((_, i) => (
      <path key={i} d={`M ${-48 + i * 16} -48 q 3 ${-10 - 4 * noise1(frame / 3 + i, i)} 0 -16`} stroke={COLORS.broBlueLight} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.9} />
    ))}
    {/* big aluminium kettle */}
    <path d="M -76 -56 C -96 -110 -82 -176 -40 -186 L 40 -186 C 82 -176 96 -110 76 -56 Z" fill={C.alu} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -76 -56 C -96 -110 -82 -176 -40 -186 L -18 -186 C -54 -160 -62 -100 -44 -56 Z" fill={C.steelDark} />
    <path d="M -76 -56 C -96 -110 -82 -176 -40 -186 L -18 -186 C -54 -160 -62 -100 -44 -56 Z" fill="url(#ht-ink-lg)" />
    <path d="M 52 -170 C 70 -140 74 -100 62 -70" stroke="#FFFFFF" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.8} />
    {/* spout */}
    <path d="M 78 -100 L 132 -150 L 142 -142 L 86 -76 Z" fill={C.alu} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {/* lid + knob + handle */}
    <ellipse cx={0} cy={-188} rx={44} ry={10} fill={C.steel} stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={-202} r={8} fill={INK} />
    <path d="M -54 -182 C -60 -250 60 -250 54 -182" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
    <path d="M -54 -182 C -60 -250 60 -250 54 -182" stroke={C.steelDark} strokeWidth={3} fill="none" strokeLinecap="round" />
    {/* soot */}
    <rect x={-74} y={-80} width={150} height={24} fill="url(#ht-ink-lg)" />
  </g>
);

const SteelJug: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -24 0 L -28 -70 Q -30 -86 -18 -90 L 20 -90 L 34 -98 L 30 -84 Q 30 -76 28 -70 L 24 0 Z" fill={C.steel} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -24 0 L -28 -70 Q -30 -86 -18 -90 L -8 -90 L -10 0 Z" fill={C.steelDark} opacity={0.7} />
    <line x1={14} y1={-80} x2={12} y2={-10} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={0.85} />
    <path d="M 26 -70 Q 48 -56 26 -24" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
  </g>
);

const GlassJar: React.FC<{x: number; y: number; fill: string}> = ({x, y, fill}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-26} y={-78} width={52} height={78} rx={12} fill="#E6EDEE" stroke={INK} strokeWidth={4} />
    <rect x={-20} y={-60} width={40} height={54} rx={8} fill={fill} />
    {Array.from({length: 3}).map((_, i) => (
      <line key={i} x1={-18} x2={18} y1={-48 + i * 14} y2={-48 + i * 14} stroke={INK} strokeWidth={2} opacity={0.35} />
    ))}
    <rect x={-22} y={-92} width={44} height={16} rx={4} fill={COLORS.red} stroke={INK} strokeWidth={4} />
    <line x1={14} y1={-70} x2={14} y2={-12} stroke="#FFFFFF" strokeWidth={4} opacity={0.8} />
  </g>
);

const SmallGlass: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -14 -44 L 14 -44 L 11 0 L -11 0 Z" fill="#EEF3F3" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d="M -13 -30 L 13 -30 L 11 0 L -11 0 Z" fill={C.chai} />
  </g>
);

const Banana: React.FC<{x: number; y: number; frame: number; seed: number}> = ({x, y, frame, seed}) => {
  const sw = Math.sin(frame * 0.07 + seed) * 2.5;
  return (
    <g transform={`translate(${x} ${y}) rotate(${sw})`}>
      <line x1={0} y1={-30} x2={0} y2={0} stroke={INK} strokeWidth={4} />
      <path d="M -6 0 L 6 0 L 4 160 L -4 160 Z" fill="#6B5A3A" stroke={INK} strokeWidth={3} />
      {Array.from({length: 5}).map((_, r) =>
        [-1, 1].map((side) => (
          <path key={`${r}${side}`}
            d={`M ${side * 4} ${20 + r * 28} q ${side * 40} ${-6} ${side * 52} ${30} q ${side * -14} ${-16} ${side * -52} ${-14} Z`}
            fill={r < 2 ? '#D9C24A' : '#B7BE4E'} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        )),
      )}
    </g>
  );
};

const ChipsStrip: React.FC<{x: number; y: number; frame: number; seed: number; n?: number}> = ({x, y, frame, seed, n = 5}) => {
  const cols = [COLORS.red, COLORS.hiVis, COLORS.broBlue, '#2F8A45', COLORS.red];
  const sw = Math.sin(frame * 0.09 + seed * 1.7) * 3;
  return (
    <g transform={`translate(${x} ${y}) rotate(${sw})`}>
      <line x1={0} y1={-20} x2={0} y2={n * 44} stroke={INK} strokeWidth={3} />
      {Array.from({length: n}).map((_, i) => {
        const c = cols[(i + seed) % cols.length];
        return (
          <g key={i} transform={`translate(0 ${i * 44}) rotate(${hash(seed * 9 + i) * 6})`}>
            <path d="M -22 0 L 22 0 L 20 40 L -20 40 Z" fill={c} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
            <ellipse cx={0} cy={20} rx={10} ry={8} fill="#FFF3C9" opacity={0.9} />
            <path d="M -22 0 L 22 0" stroke={INK} strokeWidth={5} strokeDasharray="3 3" />
          </g>
        );
      })}
    </g>
  );
};

/** Rope cot (charpai), slight top-down angle. Ground centre at (0,0). */
const Charpai: React.FC<{x: number; y: number; w: number; s: number}> = ({x, y, w, s}) => {
  const d = 70 * s; // depth of top surface on screen
  const leg = 110 * s;
  const lw = 4;
  const top = -leg;
  const ropes: React.ReactNode[] = [];
  for (let i = 1; i < 14; i++) {
    const t = i / 14;
    ropes.push(<line key={`a${i}`} x1={-w / 2 + w * t} y1={top - d} x2={-w / 2 + w * t - 30 * s} y2={top} stroke={INK} strokeWidth={1.6} opacity={0.5} />);
    ropes.push(<line key={`b${i}`} x1={-w / 2 + w * t - 30 * s} y1={top - d} x2={-w / 2 + w * t} y2={top} stroke={INK} strokeWidth={1.6} opacity={0.5} />);
  }
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={-20} cy={4} rx={w * 0.55} ry={14} fill="rgba(13,13,13,0.2)" />
      {[-w / 2 + 10, w / 2 - 10].map((lx) => (
        <path key={lx} d={`M ${lx - 9} ${top} L ${lx - 6} 0 L ${lx + 6} 0 L ${lx + 9} ${top} Z`} fill={C.wood} stroke={INK} strokeWidth={lw} />
      ))}
      {[-w / 2 + 26, w / 2 - 26].map((lx) => (
        <path key={lx} d={`M ${lx - 7} ${top - d} L ${lx - 5} ${-d * 0.6} L ${lx + 5} ${-d * 0.6} L ${lx + 7} ${top - d} Z`} fill={C.woodDark} stroke={INK} strokeWidth={lw} />
      ))}
      <path d={`M ${-w / 2 + 16} ${top - d} L ${w / 2 - 16} ${top - d} L ${w / 2} ${top} L ${-w / 2} ${top} Z`} fill={C.rope} stroke={INK} strokeWidth={lw} strokeLinejoin="round" />
      {ropes}
      <rect x={-w / 2} y={top} width={w} height={16 * s + 6} fill={C.wood} stroke={INK} strokeWidth={lw} />
      <rect x={-w / 2} y={top} width={w} height={16 * s + 6} fill="url(#ht-ink-lg)" opacity={0.6} />
    </g>
  );
};

/** Monobloc plastic chair, front-ish view. Ground centre (0,0). */
const PlasticChair: React.FC<{x: number; y: number; s: number; color: string; flip?: boolean}> = ({x, y, s, color, flip}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d="M -46 -100 L -52 0 M 46 -100 L 52 0 M -40 -96 L -30 -6 M 40 -96 L 30 -6" stroke={INK} strokeWidth={13} strokeLinecap="round" />
    <path d="M -46 -100 L -52 0 M 46 -100 L 52 0 M -40 -96 L -30 -6 M 40 -96 L 30 -6" stroke={color} strokeWidth={7} strokeLinecap="round" />
    <path d="M -56 -96 L 56 -96 L 50 -122 L -50 -122 Z" fill={color} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -50 -122 L -46 -210 Q 0 -228 46 -210 L 50 -122 Z" fill={color} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    {[-24, 0, 24].map((sx) => (
      <rect key={sx} x={sx - 7} y={-196} width={14} height={50} rx={6} fill="rgba(0,0,0,0.25)" />
    ))}
    <path d="M -50 -122 L -46 -210 L -30 -214 L -36 -122 Z" fill="url(#ht-ink-lg)" />
  </g>
);

const Matka: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -46 0 L -40 -70 L 40 -70 L 46 0 M -30 0 L -26 -60 M 30 0 L 26 -60" stroke={INK} strokeWidth={6} fill="none" />
    <path d="M -24 -70 C -70 -80 -66 -160 -20 -168 L 20 -168 C 66 -160 70 -80 24 -70 Z" fill={C.clay} stroke={INK} strokeWidth={4.5} />
    <path d="M -24 -70 C -70 -80 -66 -160 -20 -168 L -8 -168 C -40 -150 -42 -90 -10 -70 Z" fill={C.clayDark} />
    <rect x={-18} y={-182} width={36} height={14} rx={3} fill={C.clay} stroke={INK} strokeWidth={4} />
    <path d="M 30 -150 Q 44 -120 34 -92" stroke="#FFFFFF" strokeWidth={5} fill="none" opacity={0.5} strokeLinecap="round" />
    <rect x={-50} y={-30} width={100} height={8} fill={C.wood} stroke={INK} strokeWidth={3} />
  </g>
);

/** Half-buried white/red painted tyre (parking edge marker). */
const PaintedTyre: React.FC<{x: number; y: number; r: number; red?: boolean}> = ({x, y, r, red}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M ${-r} 0 A ${r} ${r * 0.9} 0 0 1 ${r} 0 Z`} fill={red ? COLORS.red : '#F2EFE8'} stroke={INK} strokeWidth={5} />
    <path d={`M ${-r * 0.5} 0 A ${r * 0.5} ${r * 0.45} 0 0 1 ${r * 0.5} 0 Z`} fill={INK} opacity={0.85} />
    <path d={`M ${-r} 0 A ${r} ${r * 0.9} 0 0 1 ${-r * 0.3} ${-r * 0.86} L ${-r * 0.2} ${-r * 0.5} A ${r * 0.5} ${r * 0.45} 0 0 0 ${-r * 0.5} 0 Z`} fill="url(#ht-ink-lg)" />
  </g>
);

/** Distant goods truck (side), facing left, base centre (0,0). */
const DistantTruck: React.FC = () => (
  <g>
    <rect x={-10} y={-74} width={170} height={66} fill={COLORS.hiVis} stroke={INK} strokeWidth={3.5} />
    <rect x={-10} y={-74} width={170} height={10} fill={COLORS.red} />
    <rect x={-10} y={-18} width={170} height={8} fill={COLORS.broBlue} />
    <path d="M -10 -8 L -10 -64 L -48 -64 L -64 -38 L -64 -8 Z" fill={COLORS.red} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
    <path d="M -24 -58 L -44 -58 L -56 -40 L -24 -40 Z" fill="#2A3138" />
    {[-40, 100, 130].map((x) => (
      <circle key={x} cx={x} cy={-6} r={11} fill={INK} />
    ))}
  </g>
);

/* ---------------------------------------------------------------- foreground close-up */

const Paratha: React.FC<{cx: number; cy: number; rx: number; ry: number; seed: number}> = ({cx, cy, rx, ry, seed}) => (
  <g>
    <ellipse cx={cx} cy={cy + 8} rx={rx} ry={ry} fill={C.parathaDark} stroke={INK} strokeWidth={5} />
    <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={C.paratha} stroke={INK} strokeWidth={5} />
    {Array.from({length: 14}).map((_, i) => {
      const a = hash(seed + i) * Math.PI;
      const d = Math.abs(hash(seed + i * 3));
      return <ellipse key={i} cx={cx + Math.cos(a * 2) * rx * 0.7 * d} cy={cy + Math.sin(a * 2) * ry * 0.7 * d} rx={10 + 8 * Math.abs(hash(seed + i * 5))} ry={5 + 3 * Math.abs(hash(seed + i * 7))} fill={C.parathaDark} opacity={0.85} />;
    })}
    <ellipse cx={cx} cy={cy} rx={rx * 0.62} ry={ry * 0.6} fill="none" stroke={C.parathaDark} strokeWidth={3} strokeDasharray="30 18" opacity={0.7} />
    <ellipse cx={cx + rx * 0.25} cy={cy - ry * 0.35} rx={rx * 0.35} ry={ry * 0.2} fill="#FFFFFF" opacity={0.25} />
  </g>
);

const ChaiGlass: React.FC<{x: number; y: number; tilt: number; frame: number; seed: number}> = ({x, y, tilt, frame, seed}) => {
  const w = 96;
  const h = 170;
  return (
    <g>
      <ellipse cx={x - 22} cy={y + 4} rx={68} ry={14} fill="rgba(13,13,13,0.3)" />
      <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
        <path d={`M ${-w / 2} ${-h} L ${w / 2} ${-h} L ${w / 2 - 14} 0 L ${-w / 2 + 14} 0 Z`} fill="#EEF4F4" opacity={0.9} />
        {/* chai */}
        <path d={`M ${-w / 2 + 6} ${-h + 34} L ${w / 2 - 6} ${-h + 34} L ${w / 2 - 15} -6 L ${-w / 2 + 15} -6 Z`} fill={C.chai} />
        <path d={`M ${-w / 2 + 6} ${-h + 34} L ${-w / 2 + 34} ${-h + 34} L ${-w / 2 + 38} -6 L ${-w / 2 + 15} -6 Z`} fill="url(#ht-ink-lg)" />
        <ellipse cx={0} cy={-h + 34} rx={w / 2 - 6} ry={9} fill="#D8A776" stroke={INK} strokeWidth={2.5} />
        {/* fluted glass ridges */}
        {Array.from({length: 6}).map((_, i) => {
          const t = (i + 0.5) / 6;
          const xt = -w / 2 + w * t;
          const xb = -w / 2 + 14 + (w - 28) * t;
          return <line key={i} x1={xt} y1={-h + 4} x2={xb} y2={-4} stroke="#FFFFFF" strokeWidth={3} opacity={0.35} />;
        })}
        <line x1={w / 2 - 16} y1={-h + 14} x2={w / 2 - 26} y2={-14} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.85} />
        <path d={`M ${-w / 2} ${-h} L ${w / 2} ${-h} L ${w / 2 - 14} 0 L ${-w / 2 + 14} 0 Z`} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <ellipse cx={0} cy={-h} rx={w / 2} ry={10} fill="none" stroke={INK} strokeWidth={4} />
        <rect x={-w / 2 + 14} y={-12} width={w - 28} height={12} fill="#DCE6E6" stroke={INK} strokeWidth={4} />
      </g>
      <Steam x={x} y={y - h - 6} frame={frame} h={200} w={26} n={3} seed={seed} sw={10} outline="#5E452F" />
    </g>
  );
};

const TableCloseup: React.FC<{frame: number; clinkAt?: number}> = ({frame, clinkAt}) => {
  // clink: glasses slide in from apart, touch at clinkAt, tiny recoil
  let gap = 0;
  let tilt = 0;
  if (clinkAt !== undefined) {
    const t = frame - clinkAt;
    if (t < 0) gap = Math.min(1, -t / 14) * 70;
    else gap = Math.min(18, t * 6) * Math.exp(-Math.max(0, t - 3) / 6);
    tilt = t < 0 ? Math.max(0, 1 + t / 14) * 7 : 7 * Math.exp(-t / 5);
  }
  const g1x = 660 - gap;
  const g2x = 780 + gap;
  const showTink = clinkAt !== undefined && frame >= clinkAt && frame < clinkAt + 9;
  return (
    <g>
      {/* table top (laminate/wood) */}
      <path d="M -20 1200 L 1100 1200 L 1100 1920 L -20 1920 Z" fill={C.tableTop} stroke={INK} strokeWidth={6} />
      {Array.from({length: 9}).map((_, i) => (
        <path key={i} d={`M -20 ${1236 + i * 76} Q 540 ${1228 + i * 76 + (i % 2 ? 10 : -8)} 1100 ${1238 + i * 76}`} stroke={C.tableDark} strokeWidth={3} fill="none" opacity={0.55} />
      ))}
      <rect x={-20} y={1200} width={1120} height={20} fill="#FFFFFF" opacity={0.12} />
      <HalftoneFade id="dhaba-table-ht" x={-20} y={1210} w={1120} h={710} from={0} to={0.9} />
      <g transform="translate(-60 -432) scale(1.2)">
      {/* steel thali */}
      <ellipse cx={330} cy={1640} rx={330} ry={128} fill="rgba(13,13,13,0.35)" />
      <ellipse cx={320} cy={1610} rx={330} ry={126} fill={C.steel} stroke={INK} strokeWidth={6} />
      <ellipse cx={320} cy={1612} rx={286} ry={100} fill="#C3C7CB" stroke={INK} strokeWidth={3} />
      <path d="M 90 1560 Q 320 1490 560 1560" stroke="#FFFFFF" strokeWidth={8} fill="none" opacity={0.7} strokeLinecap="round" />
      {/* parathas (stacked) */}
      <Paratha cx={300} cy={1622} rx={210} ry={72} seed={3} />
      <Paratha cx={278} cy={1596} rx={196} ry={66} seed={11} />
      {/* butter cube, melting */}
      <g transform="translate(300 1590)">
        <path d="M -60 -6 Q -30 18 10 10 Q 50 18 64 -2 Q 40 -16 0 -14 Q -40 -18 -60 -6 Z" fill="#F7E7A8" opacity={0.95} />
        <path d="M -34 -14 L 10 -30 L 46 -16 L 46 26 L 2 40 L -34 26 Z" fill={C.butter} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M -34 -14 L 2 0 L 46 -16 M 2 0 L 2 40" stroke={INK} strokeWidth={4} fill="none" />
        <path d="M -34 -14 L 2 0 L 2 40 L -34 26 Z" fill="#E8CF72" />
        <path d="M -34 -14 L 2 0 L 2 40 L -34 26 Z" fill="url(#ht-ink-lg)" opacity={0.5} />
        <path d="M -34 -14 L 10 -30 L 46 -16 L 2 0 Z" fill="#FFF6CF" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      </g>
      {/* achaar katori */}
      <g transform="translate(540 1650)">
        <ellipse cx={-6} cy={10} rx={78} ry={22} fill="rgba(13,13,13,0.3)" />
        <path d="M -70 -20 Q -60 30 0 32 Q 60 30 70 -20 Z" fill={C.steel} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M -70 -20 Q -60 30 0 32 Q -40 20 -48 -20 Z" fill={C.steelDark} opacity={0.6} />
        <ellipse cx={0} cy={-20} rx={70} ry={20} fill={C.steel} stroke={INK} strokeWidth={5} />
        <ellipse cx={0} cy={-20} rx={58} ry={14} fill="#B0461A" />
        {[[-30, -22], [-6, -26], [20, -20], [-14, -14], [34, -24], [8, -14]].map(([x, y], i) => (
          <path key={i} d={`M ${x - 12} ${y} q 8 -10 22 -2 q -2 10 -12 10 Z`} fill={C.achaar} stroke={INK} strokeWidth={2.5} />
        ))}
        <ellipse cx={20} cy={-26} rx={14} ry={4} fill="#FFFFFF" opacity={0.5} />
      </g>
      {/* chai glasses */}
      <ChaiGlass x={g1x} y={1640} tilt={tilt} frame={frame} seed={1} />
      <ChaiGlass x={g2x} y={1660} tilt={-tilt} frame={frame} seed={4} />
      {showTink && (
        <g transform={`translate(720 1430)`} opacity={1 - (frame - (clinkAt ?? 0)) / 9}>
          {[-60, -30, 0, 30, 60].map((a) => (
            <line key={a} x1={Math.sin((a * Math.PI) / 180) * 30} y1={-Math.cos((a * Math.PI) / 180) * 30} x2={Math.sin((a * Math.PI) / 180) * 70} y2={-Math.cos((a * Math.PI) / 180) * 70} stroke={INK} strokeWidth={7} strokeLinecap="round" />
          ))}
        </g>
      )}
      </g>
    </g>
  );
};

/* ---------------------------------------------------------------- main */

export const Dhaba: React.FC<{
  frame: number; variant?: 'reality' | 'regroup'; children?: React.ReactNode; foreground?: boolean;
  /** frame at which the two chai glasses clink (foreground only) */
  clinkAt?: number;
}> = ({frame, variant = 'reality', children, foreground = false, clinkAt}) => {
  const id = useSvgId('dh');
  const regroup = variant === 'regroup';
  const gY = DHABA.backGroundY;
  const eave = 700;
  const truckX = wrap(-frame * 9 + 420, 1500) - 300;
  const glow = 0.75 + 0.25 * noise1(frame / 4, 3);

  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <VGrad id={`${id}-sky`} stops={regroup ? [[0, '#E4E3DE'], [1, '#F7F5F0']] : [[0, C.skyTop], [1, C.skyBot]]} />
          <radialGradient id={`${id}-glow`} cx={0.5} cy={0.5} r={0.5}>
            <stop offset={0} stopColor={C.glow} stopOpacity={0.85} />
            <stop offset={0.5} stopColor={C.glow} stopOpacity={0.35} />
            <stop offset={1} stopColor={C.glow} stopOpacity={0} />
          </radialGradient>
          <VGrad id={`${id}-under`} stops={[[0, '#000', 0.55], [1, '#000', 0.05]]} />
          <VGrad id={`${id}-gravel`} stops={[[0, C.gravelDark], [0.25, C.gravel], [1, C.gravelLight]]} />
          <pattern id={`${id}-pebbles`} width={90} height={60} patternUnits="userSpaceOnUse">
            <ellipse cx={12} cy={10} rx={6} ry={3.5} fill={INK} opacity={0.28} />
            <ellipse cx={52} cy={22} rx={4} ry={2.5} fill={INK} opacity={0.22} />
            <ellipse cx={74} cy={46} rx={7} ry={4} fill="#FFFFFF" opacity={0.4} />
            <ellipse cx={30} cy={44} rx={3} ry={2} fill={INK} opacity={0.25} />
            <ellipse cx={82} cy={8} rx={3} ry={2} fill="#FFFFFF" opacity={0.5} />
          </pattern>
        </defs>

        {/* SKY + clouds */}
        <rect width={W} height={H} fill={`url(#${id}-sky)`} />
        <HalftoneFade id={`${id}-skyht`} x={0} y={0} w={W} h={700} from={0.28} to={0} />
        <Cloud x={wrap(170 - frame * 0.3, 1400) - 160} y={300} w={300} seed={5} fill={C.cloud} shade={C.cloudShade} />
        <Cloud x={wrap(820 - frame * 0.22, 1400) - 160} y={200} w={220} seed={9} fill={C.cloud} shade={C.cloudShade} />

        {/* distant highway on the left, behind */}
        <rect x={0} y={1060} width={W} height={200} fill={C.field} />
        <Tree kind="neem" x={60} y={1062} size={300} seed={31} fill={C.tree} shade={C.treeShade} trunk={C.trunk} lw={3} />
        <Tree kind="eucalyptus" x={200} y={1062} size={380} seed={7} fill={C.tree} shade={C.treeShade} trunk={C.trunk} lw={3} />
        <path d="M 0 1100 L 1080 1100 L 1080 1150 L 0 1150 Z" fill={C.road} stroke={INK} strokeWidth={3} />
        <path d="M 0 1124 L 1080 1124" stroke="#EDEAE3" strokeWidth={4} strokeDasharray="40 50" strokeDashoffset={frame * 2} />
        <g transform={`translate(${truckX.toFixed(1)} 1148)`}>
          <DistantTruck />
        </g>
        <rect x={0} y={1150} width={W} height={110} fill={C.field} />
        <line x1={0} y1={1150} x2={W} y2={1150} stroke={INK} strokeWidth={3} />

        {/* big neem shading the dhaba */}
        <Tree kind="banyan" x={990} y={760} size={620} seed={57} fill={C.tree} shade={C.treeShade} trunk={C.trunk} lw={5} />

        {/* ---------- SHACK ---------- */}
        {/* back wall */}
        <rect x={270} y={eave} width={W - 270} height={gY - eave} fill={C.wall} stroke={INK} strokeWidth={5} />
        <rect x={270} y={gY - 170} width={W - 270} height={170} fill={C.dado} stroke={INK} strokeWidth={4} />
        <rect x={270} y={gY - 170} width={W - 270} height={14} fill={C.dadoShade} />
        {/* kitchen doorway w/ curtain */}
        <rect x={880} y={860} width={170} height={gY - 860} fill="#2A2522" stroke={INK} strokeWidth={5} />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M ${886 + i * 42} 866 q 10 ${120 + 20 * Math.sin(frame * 0.05 + i)} 0 ${200}`} stroke="#6E8D88" strokeWidth={40} fill="none" opacity={0.8} />
        ))}
        {/* menu board (regroup: REGROUP POINT chalkboard) */}
        {!regroup ? (
          <g transform="translate(640 800)">
            <rect x={0} y={0} width={210} height={240} fill="#2B302C" stroke={INK} strokeWidth={6} />
            <rect x={8} y={8} width={194} height={224} fill="none" stroke={C.wood} strokeWidth={8} />
            <text x={105} y={50} textAnchor="middle" fontFamily={FONTS.body} fontWeight={900} fontSize={30} fill="#F2EFE6">MENU</text>
            {[
              ['ALOO PARATHA', '60'],
              ['PANEER PARATHA', '90'],
              ['MAGGI', '50'],
              ['CHAI', '15'],
            ].map(([a, b], i) => (
              <g key={a}>
                <text x={20} y={92 + i * 38} fontFamily={FONTS.body} fontWeight={800} fontSize={15} fill="#E9E5DA">{a}</text>
                <text x={192} y={92 + i * 38} textAnchor="end" fontFamily={FONTS.body} fontWeight={900} fontSize={18} fill={C.signBg}>₹{b}</text>
              </g>
            ))}
          </g>
        ) : (
          <g transform="translate(600 770)">
            <rect x={6} y={8} width={270} height={250} fill="#000" opacity={0.3} />
            <rect x={0} y={0} width={270} height={250} rx={6} fill="#2B302C" stroke={C.wood} strokeWidth={12} />
            <rect x={0} y={0} width={270} height={250} rx={6} fill="none" stroke={INK} strokeWidth={4} />
            <text x={135} y={78} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={40} fill="#F2EFE6">REGROUP</text>
            <text x={135} y={128} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={40} fill="#F2EFE6">POINT</text>
            <path d="M 30 150 L 240 150" stroke="#F2EFE6" strokeWidth={3} opacity={0.5} strokeDasharray="8 8" />
            <text x={135} y={196} textAnchor="middle" fontFamily={FONTS.mono} fontWeight={700} fontSize={28} fill={C.signBg}>KM 42</text>
            <path d="M 200 214 q 20 -40 40 -10" stroke="#F2EFE6" strokeWidth={4} fill="none" strokeLinecap="round" />
            <path d="M 236 196 l 6 10 l -12 2" stroke="#F2EFE6" strokeWidth={4} fill="none" strokeLinecap="round" />
          </g>
        )}
        {/* tandoor */}
        <g transform={`translate(960 ${gY})`}>
          <circle cx={0} cy={-180} r={170} fill={`url(#${id}-glow)`} opacity={glow} />
          <path d="M -84 0 L -70 -170 Q 0 -190 70 -170 L 84 0 Z" fill={C.clay} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M -84 0 L -70 -170 Q -50 -176 -36 -178 L -48 0 Z" fill={C.clayDark} />
          <path d="M -84 0 L -70 -170 Q -50 -176 -36 -178 L -48 0 Z" fill="url(#ht-ink-lg)" />
          <ellipse cx={0} cy={-172} rx={70} ry={16} fill="#3A1A0A" stroke={INK} strokeWidth={4} />
          <ellipse cx={0} cy={-170} rx={50} ry={9} fill={C.glow} opacity={glow} />
          {[-28, 0, 26].map((x, i) => (
            <path key={i} d={`M ${x} -196 q ${8 * Math.sin(frame * 0.2 + i)} -20 0 -40 q ${-8 * Math.sin(frame * 0.2 + i)} -20 0 -40`} stroke="#FFFFFF" strokeWidth={3} fill="none" opacity={0.35} />
          ))}
          <rect x={-84} y={-70} width={168} height={12} fill={C.clayDark} />
        </g>
        {/* matka on stand */}
        <Matka x={790} y={gY} />
        {/* posts */}
        {[262, 580, 1050].map((x) => (
          <g key={x}>
            <rect x={x - 14} y={eave - 20} width={28} height={gY - eave + 22} fill={C.post} stroke={INK} strokeWidth={5} />
            <rect x={x - 14} y={eave - 20} width={11} height={gY - eave + 22} fill={C.postShade} />
          </g>
        ))}
        {/* under-roof shadow */}
        <rect x={270} y={eave} width={W - 270} height={260} fill={`url(#${id}-under)`} />
        <HalftoneFade id={`${id}-underht`} x={270} y={eave} w={W - 270} h={280} from={0.9} to={0} />

        {/* chai counter */}
        <g>
          <rect x={250} y={1060} width={330} height={gY - 1060} fill="#F1ECE2" stroke={INK} strokeWidth={5} />
          {Array.from({length: 6}).map((_, i) => (
            <line key={i} x1={250 + i * 55} y1={1078} x2={250 + i * 55} y2={gY} stroke={INK} strokeWidth={2} opacity={0.25} />
          ))}
          <rect x={250} y={1120} width={330} height={56} fill={C.signRed} stroke={INK} strokeWidth={4} />
          <text x={415} y={1162} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={34} fill="#FFF3D6">SPECIAL CHAI</text>
          <rect x={250} y={1060} width={60} height={gY - 1060} fill="url(#ht-ink-lg)" />
          <rect x={236} y={1046} width={358} height={22} fill={C.steel} stroke={INK} strokeWidth={5} />
          <GlassJar x={290} y={1046} fill="#D9A45A" />
          <GlassJar x={348} y={1046} fill="#E8D7A8" />
          <Kettle x={450} y={1046} frame={frame} />
          <SteelJug x={548} y={1046} s={0.9} />
          {[0, 1, 2].map((i) => (
            <SmallGlass key={i} x={520 + i * 22} y={1046} s={0.8} />
          ))}
          <Steam x={450} y={830} frame={frame} h={260} w={34} n={4} sw={12} opacity={0.95} outline="#8A8378" />
          <Steam x={590} y={870} frame={frame + 11} h={140} w={20} n={2} sw={8} seed={2} outline="#8A8378" />
        </g>

        {/* roof: corrugated tin front edge + sign */}
        <g>
          <path d={`M 230 ${eave - 40} L ${W + 20} ${eave - 40} L ${W + 20} ${eave + 6} L 230 ${eave + 6} Z`} fill={C.tin} stroke={INK} strokeWidth={5} />
          {Array.from({length: 30}).map((_, i) => (
            <path key={i} d={`M ${236 + i * 30} ${eave - 40} q 15 22 0 46`} stroke={C.tinDark} strokeWidth={5} fill="none" />
          ))}
          {Array.from({length: 7}).map((_, i) => (
            <rect key={i} x={300 + i * 120 + hash(i) * 30} y={eave - 30} width={50 + rnd(i) * 40} height={30} fill={C.rust} opacity={0.55} />
          ))}
          <rect x={230} y={eave + 6} width={W - 210} height={16} fill="#000" opacity={0.35} />
          {/* sign supports */}
          {[340, 660, 980].map((x) => (
            <rect key={x} x={x - 8} y={460} width={16} height={eave - 480} fill={C.postShade} stroke={INK} strokeWidth={4} />
          ))}
          {/* hand-painted sign */}
          <g transform="translate(250 430)">
            <rect x={6} y={8} width={820} height={226} fill="#000" opacity={0.25} />
            <rect x={0} y={0} width={820} height={226} fill={C.signBg} stroke={INK} strokeWidth={7} />
            <rect x={12} y={12} width={796} height={202} fill="none" stroke={C.signRed} strokeWidth={6} />
            <rect x={0} y={0} width={820} height={226} fill="url(#ht-ink-lg)" opacity={0.25} />
            {/* text w/ painted drop shadow */}
            <text x={414} y={130} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={104}
              textLength={740} lengthAdjust="spacingAndGlyphs" fill={INK}>JUGNU DA DHABA</text>
            <text x={408} y={124} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={104}
              textLength={740} lengthAdjust="spacingAndGlyphs" fill={C.signRed} stroke={INK} strokeWidth={3}>JUGNU DA DHABA</text>
            {/* PURE VEG + veg mark */}
            <g transform="translate(250 150)">
              <rect x={0} y={0} width={320} height={56} rx={6} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
              <rect x={12} y={10} width={36} height={36} fill="#FFFFFF" stroke={C.signGreen} strokeWidth={5} />
              <circle cx={30} cy={28} r={10} fill={C.signGreen} />
              <text x={186} y={42} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={34} fill={C.signGreen}>PURE VEG</text>
            </g>
            <text x={42} y={192} fontFamily={FONTS.body} fontWeight={900} fontSize={22} fill={INK}>24 HRS</text>
            <text x={778} y={192} textAnchor="end" fontFamily={FONTS.body} fontWeight={900} fontSize={22} fill={INK}>FAMILY CABIN</text>
          </g>
        </g>

        {/* hangings: bananas + chips strips from the eave */}
        <Banana x={306} y={eave + 30} frame={frame} seed={1} />
        {!regroup && <ChipsStrip x={598} y={eave + 30} frame={frame} seed={2} n={3} />}
        <ChipsStrip x={regroup ? 560 : 872} y={eave + 30} frame={frame} seed={3} n={2} />

        {/* ---------- YARD ---------- */}
        <path d={`M 0 ${gY} L ${W} ${gY} L ${W} ${H} L 0 ${H} Z`} fill={`url(#${id}-gravel)`} />
        <rect x={0} y={gY} width={W} height={H - gY} fill={`url(#${id}-pebbles)`} />
        <line x1={0} y1={gY} x2={W} y2={gY} stroke={INK} strokeWidth={5} />
        <HalftoneFade id={`${id}-yardht`} x={0} y={gY} w={W} h={160} from={0.7} to={0} />
        {/* tyre tracks */}
        {[0, 1].map((i) => (
          <path key={i} d={`M -40 ${1700 + i * 60} C 300 ${1620 + i * 50} 700 ${1520 + i * 40} 1120 ${1470 + i * 34}`} stroke={C.gravelDark} strokeWidth={30} fill="none" opacity={0.5} />
        ))}

        {/* furniture at the shack front */}
        {!regroup && <PlasticChair x={140} y={1320} s={0.95} color={COLORS.red} />}
        <PlasticChair x={regroup ? 150 : 650} y={1300} s={0.85} color={regroup ? COLORS.red : '#EDEBE6'} flip />
        <Charpai x={regroup ? 880 : 860} y={1330} w={400} s={1} />
        {!regroup && <SteelJug x={760} y={1222} s={0.8} />}
        {!regroup && <SmallGlass x={800} y={1222} s={0.9} />}

        {regroup && (
          <g>
            {/* lime-painted parking stones + REGROUP chalkboard */}
            {Array.from({length: 8}).map((_, i) => (
              <g key={i} transform={`translate(${40 + i * 150} 1400)`}>
                <ellipse cx={0} cy={0} rx={34} ry={14} fill="#F7F5EF" stroke={INK} strokeWidth={4} />
                <ellipse cx={-8} cy={2} rx={16} ry={7} fill="url(#ht-ink-lg)" />
              </g>
            ))}
            <path d="M -20 1470 L 1100 1470" stroke="#F7F5EF" strokeWidth={10} strokeDasharray="60 40" opacity={0.9} />
            {/* blue P parking sign */}
            <g transform="translate(120 1330)">
              <rect x={-8} y={-430} width={16} height={430} fill={C.steelDark} stroke={INK} strokeWidth={4} />
              <rect x={-70} y={-560} width={140} height={140} rx={12} fill={COLORS.broBlue} stroke={INK} strokeWidth={6} />
              <rect x={-60} y={-550} width={120} height={120} rx={8} fill="none" stroke="#FFFFFF" strokeWidth={4} />
              <text x={0} y={-450} textAnchor="middle" fontFamily={FONTS.body} fontWeight={900} fontSize={100} fill="#FFFFFF">P</text>
            </g>
          </g>
        )}

        {/* parking edge: painted tyres */}
        <PaintedTyre x={30} y={1900} r={90} red />
        <PaintedTyre x={1050} y={1900} r={90} />

        {/* ---------- children (parked bikes / characters) ---------- */}
        {children}

        {foreground && (
          <g>
            <rect width={W} height={H} fill="#F4EFE6" opacity={0.35} />
            <TableCloseup frame={frame} clinkAt={clinkAt} />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
