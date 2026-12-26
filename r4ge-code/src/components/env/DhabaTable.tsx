import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS, FONTS} from '../../brand/tokens';
import {hash, noise1} from '../../lib/anim';
import {H, Palm, Steam, VGrad, W, mix, useSvgId} from './common';
import {SKIES, SkyGrad, SoftCloud2, Sun, f1} from './kit2';

/**
 * DHABA TABLE — the finale (Ep02 scene 7), front-on at the AAZAD HIND DHABA's porch seating.
 * Two layers so the cast sits BETWEEN them:
 *   <DhabaTableBack frame/>     sky, the lit rooftop name board, white fascia, string lights,
 *                               warm glass frontage + limestone pier with the menu, planters
 *   …six seated riders (front view) at DHABA_TABLE.seats…
 *   <DhabaTableFront frame/>    the long wooden table top drawn OVER the riders (far edge at
 *                               tableY): chai in glass tumblers + clay cups (bhaar), aloo
 *                               parathas with butter on steel plates, achaar, dahi, onion +
 *                               chillies, a steel water jug; steam; `food` 'full' | 'eaten'.
 *
 * Seated riders: front view, cm units, `pxPerCm`; their origin (between the feet) is floorY
 * (hidden behind the table). Bench top / hip line = seatY. Everything from the table's far
 * edge (tableY) down is covered by the table. Camera ≈ 160 cm high, table 75 cm.
 */
const PX = 2.9; // px/cm at the riders' plane
const TABLE_Y = 1240; // far edge of the table top
const CAM_H = 160;
const TABLE_H = 75;
const HORIZON = TABLE_Y - (CAM_H - TABLE_H) * PX; // 993.5
const NEAR_Y = 1620; // near edge of the table top

/** px/cm of something lying on the table top at screen y */
const tableScaleAt = (y: number) => (y - HORIZON) / (CAM_H - TABLE_H) * 1;
/** vertical squash of a circle lying on the table top at screen y */
const flatAt = (y: number) => Math.sin(Math.atan((y - HORIZON) / 900));

export const DHABA_TABLE = {
  horizonY: HORIZON,
  camH: CAM_H,
  /** px/cm at the seated riders' plane */
  pxPerCm: PX,
  /** far edge of the table top: draw riders above it, the table covers everything below */
  tableY: TABLE_Y,
  /** near edge of the table top (the table front/apron is below it) */
  nearEdgeY: NEAR_Y,
  /** seated riders: origin (between the feet, hidden) */
  floorY: HORIZON + CAM_H * PX, // ≈ 1457.5
  /** bench top = hip line of a seated rider */
  seatY: HORIZON + (CAM_H - 45) * PX, // ≈ 1327
  /** typical seated shoulder line and helmet top (≈178 cm rider) */
  shoulderY: HORIZON + (CAM_H - 105) * PX, // ≈ 1153
  helmetTopY: HORIZON + (CAM_H - 140) * PX, // ≈ 1051
  /** six seat centres, left to right (≈ 56 cm apart; shoulders may overlap slightly) */
  seatX: [128, 293, 458, 622, 787, 952],
  /** px/cm and circle squash for props lying on the table top at screen y */
  tableScaleAt,
  flatAt,
  /** each rider's own glass sits here (far row on the table) */
  glassY: TABLE_Y + 24,
} as const;

/* ------------------------------------------------------------------ backdrop */

const NameBoard: React.FC<{id: string; frame: number}> = ({id, frame}) => {
  const x0 = 110;
  const x1 = 970;
  const top = 360;
  const mid = 520;
  const bot = 578;
  const cx = (x0 + x1) / 2;
  const flick = 0.85 + 0.15 * noise1(frame / 9, 17);
  return (
    <g>
      {[200, 540, 880].map((x) => (
        <g key={x}>
          <rect x={x - 8} y={bot} width={16} height={74} fill="#3A4047" />
          <path d={`M ${x - 8} ${bot + 74} L ${x - 44} ${bot + 4}`} stroke="#4A5058" strokeWidth={6} />
        </g>
      ))}
      <rect x={x0 + 10} y={top + 12} width={x1 - x0} height={bot - top} fill="#0B2A55" opacity={0.14} filter={`url(#${id}-soft)`} />
      <rect x={x0} y={top} width={x1 - x0} height={mid - top} fill={`url(#${id}-board)`} />
      <rect x={x0} y={top} width={x1 - x0} height={6} fill="#A4373B" />
      <rect x={x0} y={mid} width={x1 - x0} height={bot - mid} fill="#20252B" />
      <rect x={x0} y={bot} width={x1 - x0} height={10} fill="#14181C" />
      <text x={cx} y={482} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={104}
        textLength={780} lengthAdjust="spacingAndGlyphs" fill="#FFB24A" opacity={0.75 * flick} filter={`url(#${id}-glow)`}>AAZAD HIND DHABA</text>
      <text x={cx} y={482} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={104}
        textLength={780} lengthAdjust="spacingAndGlyphs" fill="#FFF6E2">AAZAD HIND DHABA</text>
      <text x={cx} y={560} textAnchor="middle" fontFamily={FONTS.body} fontWeight={800} fontSize={28} letterSpacing={4}
        textLength={600} lengthAdjust="spacingAndGlyphs" fill="#F6C27A">FAMILY RESTAURANT · OPEN 24 HRS</text>
      {[x0 + 26, x1 - 70].map((x) => (
        <g key={x}>
          <rect x={x} y={542} width={44} height={5} fill="#F08A24" />
          <rect x={x} y={547} width={44} height={5} fill="#FFFFFF" />
          <rect x={x} y={552} width={44} height={5} fill="#2E8B4A" />
        </g>
      ))}
    </g>
  );
};

/** Warm glass bay with a cosy interior (px). */
const GlassBay: React.FC<{id: string; x: number; w: number; y0: number; y1: number; seed: number; frame: number}> = ({id, x, w, y0, y1, seed, frame}) => {
  const cid = `${id}-bay${seed}`;
  return (
    <g>
      <clipPath id={cid}>
        <rect x={x} y={y0} width={w} height={y1 - y0} />
      </clipPath>
      <g clipPath={`url(#${cid})`}>
        <rect x={x} y={y0} width={w} height={y1 - y0} fill={`url(#${id}-interior)`} />
        <rect x={x} y={y0} width={w} height={36} fill="#4B3E36" />
        {/* framed pictures + shelves inside */}
        {Array.from({length: Math.ceil(w / 140)}).map((_, i) => (
          <rect key={i} x={x + 30 + i * 140} y={y0 + 96} width={60} height={44} fill="#B98A5C" opacity={0.6} />
        ))}
        {/* pendant lamps */}
        {Array.from({length: Math.ceil(w / 100)}).map((_, i) => {
          const lx = x + 50 + i * 100;
          return (
            <g key={i}>
              <line x1={lx} y1={y0 + 36} x2={lx} y2={y0 + 70} stroke="#3A302A" strokeWidth={2} />
              <circle cx={lx} cy={y0 + 80} r={34} fill="#FFD58A" opacity={0.35} />
              <path d={`M ${lx - 13} ${y0 + 80} Q ${lx} ${y0 + 62} ${lx + 13} ${y0 + 80} Z`} fill="#3A302A" />
              <ellipse cx={lx} cy={y0 + 81} rx={8} ry={3} fill="#FFF1C9" />
            </g>
          );
        })}
        {/* far diners (soft silhouettes) */}
        {Array.from({length: Math.ceil(w / 150)}).map((_, i) => {
          const tx = x + 70 + i * 150 + hash(seed + i) * 14;
          const fl = y0 + 260;
          return (
            <g key={i} opacity={0.7}>
              {hash(seed * 3 + i) > -0.4 && (
                <g fill="#9C7660">
                  <circle cx={tx - 30} cy={fl - 92} r={12} />
                  <path d={`M ${tx - 46} ${fl - 40} Q ${tx - 48} ${fl - 80} ${tx - 30} ${fl - 80} Q ${tx - 12} ${fl - 80} ${tx - 14} ${fl - 40} Z`} />
                </g>
              )}
              <rect x={tx - 40} y={fl - 44} width={80} height={7} fill="#6B4A33" />
            </g>
          );
        })}
        <rect x={x} y={y0} width={w} height={y1 - y0} fill={`url(#${id}-reflect)`} />
        {[0.2, 0.62].map((t, i) => {
          const sx = x + w * t + (frame * 0.2) % 40;
          return <path key={i} d={`M ${sx} ${y0} L ${sx + 50} ${y0} L ${sx - 70} ${y1} L ${sx - 120} ${y1} Z`} fill="#FFFFFF" opacity={0.1} />;
        })}
      </g>
      <rect x={x} y={y0 + 54} width={w} height={5} fill="#4A525B" />
      {Array.from({length: Math.max(1, Math.round(w / 110)) + 1}).map((_, i, a) => (
        <rect key={i} x={x + (w / (a.length - 1)) * i - 3} y={y0} width={6} height={y1 - y0} fill="#4A525B" />
      ))}
    </g>
  );
};

/** Charcoal planter with a areca palm; ground centre (0,0), px scale s. */
const Planter: React.FC<{s: number; seed: number; frame: number}> = ({s, seed, frame}) => (
  <g transform={`scale(${s})`}>
    <path d="M -46 0 L -56 -96 L 56 -96 L 46 0 Z" fill="#2E3238" />
    <path d="M -46 0 L -56 -96 L -20 -96 L -18 0 Z" fill="#000" opacity={0.18} />
    <rect x={-58} y={-104} width={116} height={10} rx={3} fill="#3A3F46" />
    {Array.from({length: 9}).map((_, i) => {
      const a = -Math.PI / 2 + (i - 4) * 0.32 + Math.sin(frame * 0.04 + i) * 0.02;
      const L = 150 + hash(seed + i) * 40;
      return <path key={i} d={`M 0 -100 Q ${Math.cos(a) * L * 0.5} ${-100 + Math.sin(a) * L * 0.7} ${Math.cos(a) * L} ${-100 + Math.sin(a) * L * 0.75 + L * 0.3 * Math.abs(Math.cos(a))}`} stroke={i % 2 ? '#4E8A3E' : '#3F7A36'} strokeWidth={10} fill="none" strokeLinecap="round" />;
    })}
  </g>
);

export const DhabaTableBack: React.FC<{frame: number; children?: React.ReactNode}> = ({frame, children}) => {
  const id = useSvgId('dtb');
  const roof = 650; // fascia top
  const under = 742; // porch soffit
  const wallBot = 1320;
  const bulbs = Array.from({length: 18});
  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <SkyGrad id={`${id}-sky`} stops={SKIES.morning} y1={roof + 40} />
          <VGrad id={`${id}-board`} stops={[[0, '#94272D'], [1, '#5A1418']]} />
          <VGrad id={`${id}-fascia`} stops={[[0, '#FFFFFF'], [1, '#D8DDE2']]} />
          <VGrad id={`${id}-interior`} stops={[[0, '#F7E9D2'], [1, '#E6C99E']]} />
          <VGrad id={`${id}-reflect`} stops={[[0, '#CFE4F6', 0.4], [0.5, '#BFDDF5', 0.12], [1, '#BFDDF5', 0.05]]} />
          <VGrad id={`${id}-shadowDown`} stops={[[0, '#2A2018', 0.3], [1, '#2A2018', 0]]} />
          <VGrad id={`${id}-warmFloor`} stops={[[0, '#000', 0], [1, '#3A2410', 0.25]]} />
          <filter id={`${id}-glow`} x="-10%" y="-60%" width="120%" height="220%">
            <feGaussianBlur stdDeviation={7} />
          </filter>
          <filter id={`${id}-soft`} x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur stdDeviation={8} />
          </filter>
          <filter id={`${id}-blurC`} x="-50%" y="-150%" width="200%" height="400%">
            <feGaussianBlur stdDeviation={9} />
          </filter>
          <radialGradient id={`${id}-bulb`} cx={0.5} cy={0.5} r={0.5}>
            <stop offset={0} stopColor="#FFE2A0" stopOpacity={0.9} />
            <stop offset={1} stopColor="#FFC060" stopOpacity={0} />
          </radialGradient>
        </defs>

        {/* SKY + palms beyond the roof */}
        <rect width={W} height={roof + 20} fill={`url(#${id}-sky)`} />
        <Sun id={`${id}-sun`} x={960} y={170} r={52} glow={420} />
        <SoftCloud2 x={260 - frame * 0.15} y={260} w={260} seed={4} filter={`url(#${id}-blurC)`} opacity={0.8} />
        <Palm x={40} y={720} h={620} seed={52} fill="#4E8A3E" shade="#2F5E2E" trunk="#8A7A64" />
        <Palm x={1050} y={720} h={700} seed={31} fill="#4E8A3E" shade="#2F5E2E" trunk="#8A7A64" />

        {/* NAME BOARD on the roof */}
        <NameBoard id={id} frame={frame} />

        {/* fascia + porch soffit */}
        <rect x={-10} y={roof} width={W + 20} height={14} fill="#E3E7EB" />
        <rect x={-10} y={roof + 14} width={W + 20} height={under - roof - 34} fill={`url(#${id}-fascia)`} />
        <rect x={-10} y={under - 34} width={W + 20} height={5} fill="#F08A24" />
        <rect x={-10} y={under - 28} width={W + 20} height={5} fill="#2E8B4A" />
        <rect x={-10} y={under - 22} width={W + 20} height={22} fill="#8F99A4" />

        {/* WALL: glass bays + limestone pier with the menu */}
        <rect x={0} y={under} width={W} height={wallBot - under} fill="#E6E3DE" />
        <GlassBay id={id} x={0} w={400} y0={under} y1={wallBot} seed={1} frame={frame} />
        <GlassBay id={id} x={680} w={400} y0={under} y1={wallBot} seed={2} frame={frame} />
        {/* limestone pier */}
        {Array.from({length: 7}).map((_, i) => (
          <rect key={i} x={400} y={under + 70 + i * 80} width={280} height={2} fill="#CFCBC4" />
        ))}
        <rect x={400} y={under} width={10} height={wallBot - under} fill="#D2CEC7" />
        <rect x={400} y={under} width={280} height={80} fill={`url(#${id}-shadowDown)`} />
        {/* backlit menu */}
        <g transform="translate(430 780)">
          <rect x={0} y={0} width={220} height={196} rx={6} fill="#1D2228" />
          <rect x={8} y={8} width={204} height={180} rx={4} fill="#262C33" />
          <text x={110} y={42} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={24} fill="#FFF6E2">MENU</text>
          {[['ALOO PARATHA', '₹60'], ['PANEER PARATHA', '₹90'], ['MASALA CHAI', '₹20'], ['LASSI', '₹50']].map(([a, b], i) => (
            <g key={a}>
              <text x={22} y={78 + i * 30} fontFamily={FONTS.body} fontWeight={800} fontSize={15} fill="#E9E2D2">{a}</text>
              <text x={198} y={78 + i * 30} textAnchor="end" fontFamily={FONTS.mono} fontWeight={700} fontSize={15} fill="#F6C27A">{b}</text>
            </g>
          ))}
        </g>
        {/* string lights along the soffit */}
        <path d={`M -10 ${under + 6} ${Array.from({length: 6}).map((_, i) => `Q ${i * 190 + 85} ${under + 56} ${i * 190 + 180} ${under + 8}`).join(' ')}`} stroke="#2A2A2A" strokeWidth={2} fill="none" />
        {bulbs.map((_, i) => {
          const seg = Math.floor(i / 3);
          const t = ((i % 3) + 0.5) / 3;
          const bx = seg * 190 - 10 + t * 190;
          const by = under + 7 + 4 * t * (1 - t) * 24;
          const tw = 0.8 + 0.2 * noise1(frame / 7 + i, 5);
          return (
            <g key={i}>
              <circle cx={bx} cy={by + 10} r={26} fill={`url(#${id}-bulb)`} opacity={0.6 * tw} />
              <rect x={bx - 2.5} y={by} width={5} height={6} fill="#3A3A3A" />
              <ellipse cx={bx} cy={by + 11} rx={5} ry={7} fill="#FFE7B0" />
            </g>
          );
        })}
        {/* planters at the ends */}
        <g transform={`translate(30 1250)`}>
          <Planter s={1} seed={3} frame={frame} />
        </g>
        <g transform={`translate(1050 1250)`}>
          <Planter s={1} seed={7} frame={frame} />
        </g>
        {/* floor of the porch (hidden mostly) + a warm cast */}
        <rect x={0} y={wallBot} width={W} height={H - wallBot} fill="#C9C2B6" />
        <rect x={0} y={under} width={W} height={wallBot - under} fill={`url(#${id}-warmFloor)`} />
        {/* bench behind the table (only its ends peek out) */}
        <g>
          <rect x={-20} y={DHABA_TABLE.seatY} width={W + 40} height={9} fill="#8A5A36" />
          <rect x={-20} y={DHABA_TABLE.seatY + 9} width={W + 40} height={6} fill="#5E3B22" />
        </g>

        {children}
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ table top (front layer) */

/** Steel plate with stacked aloo parathas + a butter cube; centre (0,0), cm units, flat = squash. */
const ParathaPlate: React.FC<{flat: number; seed: number; eaten?: boolean}> = ({flat, seed, eaten}) => {
  const k = flat;
  return (
    <g>
      <ellipse cx={-3} cy={4 * k + 2} rx={15} ry={15 * k} fill="#000" opacity={0.25} />
      <ellipse cx={0} cy={0} rx={15} ry={15 * k} fill="#D8DCDF" />
      <ellipse cx={0} cy={0.6} rx={12.5} ry={12.5 * k} fill="#B9BEC3" />
      <path d={`M ${-12} ${-6 * k} Q 0 ${-13 * k} 12 ${-6 * k}`} stroke="#FFFFFF" strokeWidth={1.2} fill="none" opacity={0.7} />
      {!eaten ? (
        <g>
          {[0, 1].map((j) => (
            <g key={j} transform={`translate(${j ? -0.6 : 0.4} ${-j * 1.6})`}>
              <ellipse cx={0} cy={1} rx={10.5} ry={10.5 * k} fill="#A8682D" />
              <ellipse cx={0} cy={0} rx={10.5} ry={10.5 * k} fill="#D9A355" />
              {Array.from({length: 8}).map((_, i) => {
                const a = hash(seed + i + j * 9) * Math.PI;
                const d = Math.abs(hash(seed + i * 3 + j));
                return <ellipse key={i} cx={Math.cos(a * 2) * 7 * d} cy={Math.sin(a * 2) * 7 * d * k} rx={1.6} ry={0.9 * k + 0.3} fill="#A8682D" opacity={0.7} />;
              })}
            </g>
          ))}
          {/* butter cube, melting */}
          <g transform={`translate(1 ${-2.4 - 2 * k})`}>
            <ellipse cx={0} cy={1.4} rx={4.5} ry={2.6 * k + 0.6} fill="#F7E7A8" opacity={0.9} />
            <path d="M -2.6 -2 L 0.4 -3.2 L 3 -2 L 3 1 L 0 2.2 L -2.6 1 Z" fill="#F7E39A" />
            <path d="M -2.6 -2 L 0.4 -3.2 L 3 -2 L 0 -0.8 Z" fill="#FFF6CF" />
          </g>
        </g>
      ) : (
        <g>
          <path d={`M -6 ${2 * k} Q -2 ${-4 * k} 6 ${-1 * k} Q 4 ${4 * k} -6 ${2 * k} Z`} fill="#D9A355" />
          {Array.from({length: 6}).map((_, i) => (
            <circle key={i} cx={hash(seed + i) * 9} cy={hash(seed + i * 2) * 7 * k} r={0.5} fill="#A8682D" />
          ))}
        </g>
      )}
    </g>
  );
};

/** Glass tumbler of cutting chai, base centre (0,0), cm (≈7 × 9 cm). */
const ChaiGlass: React.FC<{empty?: boolean; k: number}> = ({empty, k}) => (
  <g>
    <ellipse cx={-1.5} cy={0.6} rx={4.8} ry={4.8 * k} fill="#000" opacity={0.25} />
    <path d="M -3.6 -9 L 3.6 -9 L 2.8 0 L -2.8 0 Z" fill="#EEF4F4" opacity={0.75} />
    {!empty && <path d="M -3.4 -6.8 L 3.4 -6.8 L 2.8 -0.4 L -2.8 -0.4 Z" fill="#C58B54" />}
    {!empty && <ellipse cx={0} cy={-6.8} rx={3.4} ry={3.4 * k} fill="#D8A776" />}
    {empty && <path d="M -2.8 -1.6 L 2.8 -1.6 L 2.8 -0.4 L -2.8 -0.4 Z" fill="#C58B54" opacity={0.6} />}
    {Array.from({length: 5}).map((_, i) => (
      <line key={i} x1={-3.6 + 1.5 * (i + 0.5)} y1={-8.8} x2={-2.8 + 1.15 * (i + 0.5)} y2={-0.3} stroke="#FFFFFF" strokeWidth={0.3} opacity={0.45} />
    ))}
    <line x1={2.6} y1={-8.4} x2={2} y2={-1} stroke="#FFFFFF" strokeWidth={0.8} opacity={0.8} strokeLinecap="round" />
    <ellipse cx={0} cy={-9} rx={3.6} ry={3.6 * k} fill="none" stroke="#FFFFFF" strokeWidth={0.4} opacity={0.8} />
  </g>
);

/** Clay cup (bhaar) of chai, base centre (0,0), cm (≈6.5 × 7 cm). */
const ClayCup: React.FC<{empty?: boolean; k: number}> = ({empty, k}) => (
  <g>
    <ellipse cx={-1.5} cy={0.6} rx={4.4} ry={4.4 * k} fill="#000" opacity={0.25} />
    <path d="M -3.4 -7 L 3.4 -7 L 2.2 0 L -2.2 0 Z" fill="#B5643C" />
    <path d="M -3.4 -7 L -1 -7 L -0.6 0 L -2.2 0 Z" fill="#000" opacity={0.12} />
    <path d="M 1.6 -6.6 L 1 -0.6" stroke="#E09A6E" strokeWidth={0.6} opacity={0.8} />
    <ellipse cx={0} cy={-7} rx={3.4} ry={3.4 * k} fill="#C97A4E" />
    <ellipse cx={0} cy={-7} rx={2.8} ry={2.8 * k} fill={empty ? '#7A3E22' : '#C58B54'} />
  </g>
);

/** Steel katori (bowl) with achaar / dahi / onion. */
const Katori: React.FC<{k: number; fill: 'achaar' | 'dahi' | 'onion'}> = ({k, fill}) => (
  <g>
    <ellipse cx={-1} cy={0.8} rx={6.4} ry={6.4 * k} fill="#000" opacity={0.25} />
    <path d={`M -6 ${-3 * k - 1} Q -5.5 2 0 2.4 Q 5.5 2 6 ${-3 * k - 1} Z`} fill="#C9CED3" />
    <ellipse cx={0} cy={-3 * k - 1} rx={6} ry={6 * k} fill="#DDE1E4" />
    <ellipse cx={0} cy={-3 * k - 0.8} rx={5} ry={5 * k} fill={fill === 'achaar' ? '#B0461A' : fill === 'dahi' ? '#F4F1E8' : '#E8C9D8'} />
    {fill === 'achaar' &&
      [[-2, -0.5], [1, -1.2], [2.4, 0.4], [-0.6, 1]].map(([x, y], i) => (
        <path key={i} d={`M ${x - 1.2} ${-3 * k - 0.8 + y * k} q 1 -1 2.2 -0.2 q -0.2 1 -1.2 1 Z`} fill="#D2551E" />
      ))}
    {fill === 'onion' &&
      [[-2, 0], [1.5, -0.8], [0.4, 1]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={-3 * k - 0.8 + y * k} rx={1.6} ry={1.6 * k} fill="none" stroke="#B57A9A" strokeWidth={0.4} />
      ))}
    {fill === 'onion' && <path d={`M 2 ${-3 * k - 2} q 3 -1 4 -3`} stroke="#3E8A3A" strokeWidth={0.9} fill="none" strokeLinecap="round" />}
  </g>
);

/** Steel water jug, base centre (0,0), cm. */
const Jug: React.FC<{k: number}> = ({k}) => (
  <g>
    <ellipse cx={-2} cy={0.8} rx={8} ry={8 * k} fill="#000" opacity={0.25} />
    <path d="M -6 0 Q -8 -10 -5 -18 L 5 -18 Q 8 -10 6 0 Z" fill="#C9CED3" />
    <path d="M -6 0 Q -8 -10 -5 -18 L -2 -18 Q -4 -10 -3 0 Z" fill="#8F969D" opacity={0.6} />
    <path d="M 3 -17 Q 4 -8 3 -1" stroke="#FFFFFF" strokeWidth={1} opacity={0.8} />
    <ellipse cx={0} cy={-18} rx={5.4} ry={5.4 * k} fill="#DDE1E4" />
    <path d="M 5.5 -14 Q 11 -12 6 -4" stroke="#AEB5BB" strokeWidth={1.4} fill="none" />
  </g>
);

export const DhabaTableFront: React.FC<{
  frame: number;
  /** 'full' (breakfast just served, steaming), 'eaten' (plates cleared, empty glasses) or 'none' (a bare table top: the scene lays its own things on it) */
  food?: 'full' | 'eaten' | 'none';
  /** steam on the chai (default true when full) */
  steam?: boolean;
}> = ({frame, food = 'full', steam}) => {
  const id = useSvgId('dtf');
  const eaten = food === 'eaten';
  const bare = food === 'none';
  const showSteam = steam ?? (!eaten && !bare);
  const T = DHABA_TABLE;
  // place a cm-unit prop lying on the table at (x, y)
  const at = (x: number, y: number, node: (k: number) => React.ReactNode, key: string) => {
    const s = tableScaleAt(y);
    const k = flatAt(y);
    return (
      <g key={key} transform={`translate(${f1(x)} ${f1(y)}) scale(${s.toFixed(3)})`}>
        {node(k)}
      </g>
    );
  };
  const far = T.glassY;
  const items: React.ReactNode[] = [];
  // far row: one glass / clay cup in front of each rider (+ a small plate for some)
  T.seatX.forEach((x, i) => {
    if (i % 3 !== 1) items.push(at(x + (i % 2 ? 36 : -38), far + 22, (k) => <ParathaPlate flat={k} seed={i * 7} eaten={eaten} />, `fp${i}`));
    items.push(at(x + (i % 2 ? -30 : 34), far + 6, (k) => (i % 2 ? <ClayCup k={k} empty={eaten} /> : <ChaiGlass k={k} empty={eaten} />), `fg${i}`));
  });
  // shared items in the middle (kept sparse: caption band)
  items.push(at(70, 1350, (k) => <Jug k={k} />, 'jug'));
  items.push(at(1010, 1360, (k) => <Katori k={k} fill="onion" />, 'onion'));
  // near row: the hero breakfast
  const near = 1540;
  items.push(at(230, near, (k) => <ParathaPlate flat={k} seed={3} eaten={eaten} />, 'np1'));
  items.push(at(540, near + 26, (k) => <ParathaPlate flat={k} seed={11} eaten={eaten} />, 'np2'));
  items.push(at(850, near, (k) => <ParathaPlate flat={k} seed={19} eaten={eaten} />, 'np3'));
  items.push(at(385, near - 34, (k) => <Katori k={k} fill="achaar" />, 'k1'));
  items.push(at(700, near - 34, (k) => <Katori k={k} fill="dahi" />, 'k2'));
  items.push(at(60, near + 40, (k) => <ChaiGlass k={k} empty={eaten} />, 'ng1'));
  items.push(at(1010, near + 30, (k) => <ClayCup k={k} empty={eaten} />, 'nc1'));
  items.push(at(392, near + 52, (k) => <ClayCup k={k} empty={eaten} />, 'nc2'));
  items.push(at(690, near + 50, (k) => <ChaiGlass k={k} empty={eaten} />, 'ng2'));

  if (bare) items.length = 0;
  const steamAt = (x: number, y: number, s: number, seed: number) => (
    <Steam key={`st${seed}`} x={x} y={y} frame={frame} h={20 * s} w={2.4 * s} n={2} seed={seed} sw={Math.max(5, s * 2.6)} opacity={0.38} />
  );
  const sN = tableScaleAt(near + 50);
  const sF = tableScaleAt(far + 6);

  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <linearGradient id={`${id}-top`} x1={0} y1={T.tableY} x2={0} y2={NEAR_Y} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor="#B07B52" />
            <stop offset={0.35} stopColor="#9A6A44" />
            <stop offset={1} stopColor="#7A5236" />
          </linearGradient>
          <VGrad id={`${id}-apron`} stops={[[0, '#5E3D27'], [1, '#3A2618']]} />
          <VGrad id={`${id}-under`} stops={[[0, '#2A1E16'], [1, '#4A3A2E']]} />
          <filter id={`${id}-soft`} x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur stdDeviation={6} />
          </filter>
          <filter id={`${id}-steam`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={2.2} />
          </filter>
        </defs>
        {/* table top */}
        <rect x={-10} y={T.tableY} width={W + 20} height={NEAR_Y - T.tableY} fill={`url(#${id}-top)`} />
        {/* plank joints (run along the table, spacing grows toward camera) */}
        {[0.12, 0.27, 0.45, 0.66, 0.88].map((t, i) => {
          const y = T.tableY + (NEAR_Y - T.tableY) * t;
          return <rect key={i} x={-10} y={y} width={W + 20} height={1.5 + t * 2} fill="#4F3322" opacity={0.45} />;
        })}
        {/* grain */}
        {Array.from({length: 18}).map((_, i) => {
          const y = T.tableY + 10 + ((i * 37) % (NEAR_Y - T.tableY - 20));
          const x = (hash(i * 3.3) * 0.5 + 0.5) * W;
          return <path key={`g${i}`} d={`M ${x - 140} ${y} Q ${x} ${y - 3} ${x + 160} ${y + 1}`} stroke="#5E3D27" strokeWidth={1.2} fill="none" opacity={0.25} />;
        })}
        {/* far edge: soft contact shadow under the riders' arms + edge highlight */}
        <rect x={-10} y={T.tableY} width={W + 20} height={10} fill="#2A1A10" opacity={0.35} filter={`url(#${id}-soft)`} />
        <rect x={-10} y={T.tableY} width={W + 20} height={3} fill="#D9A877" opacity={0.6} />
        {/* warm sheen */}
        <ellipse cx={620} cy={1330} rx={520} ry={44} fill="#FFE2B0" opacity={0.14} />

        {items}
        {showSteam && (
          <g filter={`url(#${id}-steam)`}>
            {T.seatX.map((x, i) => steamAt(x + (i % 2 ? -30 : 34), far + 6 - 9 * sF, sF, i + 1))}
            {[[60, near + 40], [1010, near + 30], [392, near + 52], [690, near + 50]].map(([x, y], i) => steamAt(x, y - 9 * tableScaleAt(y), tableScaleAt(y), 20 + i))}
          </g>
        )}

        {/* near edge + apron + legs + floor under the table */}
        <rect x={-10} y={NEAR_Y} width={W + 20} height={10} fill="#C08A5E" />
        <rect x={-10} y={NEAR_Y + 10} width={W + 20} height={46} fill={`url(#${id}-apron)`} />
        <rect x={-10} y={NEAR_Y + 56} width={W + 20} height={H - NEAR_Y - 56} fill={`url(#${id}-under)`} />
        {[60, 1020].map((x) => (
          <rect key={x} x={x - 18} y={NEAR_Y + 56} width={36} height={H - NEAR_Y} fill="#4A3020" />
        ))}
        <rect x={-10} y={NEAR_Y + 56} width={W + 20} height={14} fill="#000" opacity={0.3} />
        {/* subtle warm grade over the table */}
        <rect x={0} y={T.tableY} width={W} height={H - T.tableY} fill={COLORS.red} opacity={0.02} />
      </svg>
    </AbsoluteFill>
  );
};
