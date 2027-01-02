import React from 'react';
import {AbsoluteFill} from 'remotion';
import {HUNTER} from '../../../../components/characters/looks';
import {MotoTopDown} from '../../../../components/moto';
import {BIKE} from '../../../../components/moto/geometry';
import {INK} from '../../../../components/moto/ink';
import {rnd} from '../../../../components/env/common';
import {LUG, LUG_CM} from '../luggage';

/**
 * HIGH VIEW (Ep10): straight down on one carriageway of a divided highway (two lanes our way, the median on the right;
 * left-hand traffic, everybody travels UP the frame), a goods truck with its blind zones, and Newbie from above.
 * Everything is in cm: x across the road (0 = the line between the two lanes, − = the left lane), y along it (+ = back).
 */
const S = {stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
export const TOP = {lane: 350, left: -175, right: 175} as const;

/** The road itself. `scroll` = cm the camera has travelled; `k` = px per cm; (cx, cy) = screen point of world (0, 0). */
export const TopRoad: React.FC<{scroll: number; k: number; cx?: number; cy: number; children?: React.ReactNode}> = ({scroll, k, cx = 540, cy, children}) => {
  const y0 = -cy / k - 100, y1 = (1920 - cy) / k + 100; // visible world y
  const rep = (period: number, phase = 0) => {
    const out: {i: number; y: number}[] = [];
    const first = Math.floor((y0 - scroll - phase) / period);
    for (let i = first; i * period + phase + scroll < y1; i++) out.push({i, y: i * period + phase + scroll});
    return out;
  };
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%">
        <defs>
          <pattern id="ep10-blind-hatch" width={26} height={26} patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width={9} height={26} fill="#FF3B2A" opacity={0.34} /></pattern>
        </defs>
        <g transform={`translate(${cx} ${cy}) scale(${k})`}>
          {/* fields and verge on the left, median and the other carriageway on the right */}
          <rect x={-1100} y={y0} width={2400} height={y1 - y0} fill="#6C9E4C" />
          {rep(900, 200).map(({i, y}) => <rect key={i} x={-1100} y={y} width={560} height={860} fill={['#7FAE52', '#5E9440', '#93BC5C', '#6A9E44'][((i % 4) + 4) % 4]} />)}
          {rep(900, 200).map(({i, y}) => <rect key={i} x={-1100} y={y - 8} width={560} height={16} fill="#B7A77C" opacity={0.7} />)}
          <rect x={-560} y={y0} width={110} height={y1 - y0} fill="#7BA956" />
          <rect x={-470} y={y0} width={50} height={y1 - y0} fill="#B39A76" />
          <rect x={-420} y={y0} width={840} height={y1 - y0} fill="#3A3D43" />
          <rect x={-420} y={y0} width={70} height={y1 - y0} fill="#44474E" />
          {[-140, -212, 140, 212].map((x) => <rect key={x} x={x - 18} y={y0} width={36} height={y1 - y0} fill="#FFFFFF" opacity={0.018} />)}
          <rect x={-357} y={y0} width={14} height={y1 - y0} fill="#F2F2F0" />
          <rect x={343} y={y0} width={14} height={y1 - y0} fill="#E6B620" />
          {rep(900).map(({i, y}) => <rect key={i} x={-7} y={y} width={14} height={300} fill="#F2F2F0" />)}
          {/* median: kerb, grass, oleander */}
          <rect x={420} y={y0} width={330} height={y1 - y0} fill="#4E7F3A" />
          {rep(200).map(({i, y}) => <rect key={i} x={420} y={y} width={26} height={100} fill={i % 2 ? '#1F2226' : '#ECEDEB'} />)}
          {rep(200).map(({i, y}) => <rect key={i} x={724} y={y} width={26} height={100} fill={i % 2 ? '#ECEDEB' : '#1F2226'} />)}
          {rep(330, 60).map(({i, y}) => (
            <g key={i} transform={`translate(${585 + (rnd(i * 3.1) - 0.5) * 90} ${y})`}>
              <ellipse cx={14} cy={18} rx={88} ry={80} fill="#0B0D10" opacity={0.16} />
              <circle r={78} fill="#3F7A3A" /><circle cx={-20} cy={-22} r={50} fill="#5C9A48" />
              {[0, 1, 2, 3, 4].map((j) => <circle key={j} cx={(rnd(i * 7 + j) - 0.5) * 110} cy={(rnd(i * 11 + j) - 0.5) * 110} r={9} fill={j % 2 ? '#F27A9A' : '#FFF4F6'} />)}
            </g>
          ))}
          <rect x={750} y={y0} width={500} height={y1 - y0} fill="#3A3D43" /><rect x={807} y={y0} width={14} height={y1 - y0} fill="#E6B620" />
          {/* trees on the left verge */}
          {rep(1250, 500).map(({i, y}) => (
            <g key={i} transform={`translate(${-700 - rnd(i * 5.7) * 260} ${y})`}>
              <ellipse cx={46} cy={54} rx={170} ry={150} fill="#0B0D10" opacity={0.18} />
              <circle r={160} fill="#3B7436" /><circle cx={-36} cy={-44} r={112} fill="#4E8A3E" /><circle cx={-64} cy={-70} r={56} fill="#6FA552" />
            </g>
          ))}
          {children}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** A goods truck from above, 950 long and 250 wide. Origin = the middle of its nose; it points up (−y). */
export const TRUCK = {len: 950, w: 250, cab: 215} as const;
export const TruckTop: React.FC<{brake?: boolean}> = ({brake}) => (
  <g>
    <rect x={-125 + 34} y={26} width={250} height={950} rx={16} fill="#0B0D10" opacity={0.26} />
    {/* mirrors on their arms */}
    {[-1, 1].map((s) => <g key={s}><path d={`M ${s * 120} 52 L ${s * 158} 44`} stroke={INK} strokeWidth={9} strokeLinecap="round" /><rect x={s < 0 ? -176 : 150} y={30} width={26} height={30} rx={5} fill="#22262B" {...S} strokeWidth={2.4} /></g>)}
    {/* cab */}
    <path d="M -110 0 L 110 0 Q 125 2 125 18 L 125 215 L -125 215 L -125 18 Q -125 2 -110 0 Z" fill="#E08A2A" {...S} />
    <path d="M -112 26 L 112 26 L 104 70 L -104 70 Z" fill="#24384C" {...S} strokeWidth={2.4} />
    <path d="M -100 34 L -30 34 L -44 62 L -96 62 Z" fill="#FFFFFF" opacity={0.14} />
    <rect x={-106} y={82} width={212} height={120} rx={12} fill="#EBA246" {...S} strokeWidth={2.4} />
    <rect x={-70} y={4} width={140} height={14} rx={5} fill="#B86A1C" />
    {/* load bed with a tarpaulin and ropes */}
    <rect x={-125} y={232} width={250} height={718} rx={8} fill="#C9A341" {...S} />
    <rect x={-109} y={246} width={218} height={690} rx={10} fill="#4D7A66" {...S} strokeWidth={2.4} />
    <rect x={-109} y={246} width={86} height={690} rx={10} fill="#FFFFFF" opacity={0.07} />
    {[330, 460, 590, 720, 850].map((y) => <path key={y} d={`M -109 ${y} Q 0 ${y + 16} 109 ${y}`} fill="none" stroke="#2E4E40" strokeWidth={5} />)}
    <path d="M 0 250 L 0 934" stroke="#2E4E40" strokeWidth={3} opacity={0.6} />
    {[-1, 1].map((s) => <rect key={s} x={s < 0 ? -122 : 96} y={940} width={26} height={12} rx={3} fill={brake ? '#FF4A38' : '#B3261E'} {...S} strokeWidth={2} />)}
  </g>
);

/**
 * The truck's blind zones as flat shapes on the road, in the truck's own space (nose at 0 0): ahead of the cab, along
 * both sides and behind the tail. Shapes only: nothing here says what a mirror shows.
 */
export const BLIND = {front: 260, side: 300, rear: 420} as const;
export const BlindZones: React.FC<{k?: number}> = ({k = 1}) => {
  const hatch = 'url(#ep10-blind-hatch)';
  const {len} = TRUCK;
  const zones = [
    `M -125 0 L 125 0 L 215 ${-BLIND.front} L -215 ${-BLIND.front} Z`,
    `M 125 120 L ${125 + BLIND.side} 330 L ${125 + BLIND.side} ${len - 40} L 125 ${len} Z`,
    `M -125 60 L ${-125 - BLIND.side} 300 L ${-125 - BLIND.side} ${len - 40} L -125 ${len} Z`,
    `M -125 ${len} L 125 ${len} L 235 ${len + BLIND.rear} L -235 ${len + BLIND.rear} Z`,
  ];
  return (
    <g opacity={k}>
      {zones.map((d, i) => <g key={i}><path d={d} fill="#FF3B2A" opacity={0.2} /><path d={d} fill={hatch} /><path d={d} fill="none" stroke="#FF3B2A" strokeWidth={6} strokeDasharray="26 16" strokeLinejoin="round" /></g>)}
    </g>
  );
};

/** The luggage from above, in MotoTopDown's space (bike centre at 0 0, pointing up): the same bags, sizes and colours. */
export const TopLuggage: React.FC = () => {
  const spec = BIKE.hunter350, mid = (spec.rearX + spec.frontX) / 2;
  const Y = (x: number) => -(x - mid);
  const T = LUG_CM.tail, B = LUG_CM.bag, s = {stroke: INK, strokeWidth: 0.95, strokeLinejoin: 'round' as const};
  return (
    <g>
      {[-1, 1].map((d) => (
        <g key={d}>
          <rect x={d < 0 ? -14.5 - B.thick : 14.5} y={Y(B.x1)} width={B.thick} height={B.x1 - B.x0} rx={3.4} fill={LUG.flap} {...s} />
          <rect x={d < 0 ? -14.5 - B.thick + 1.6 : 14.5 + 1.6} y={Y(B.x1) + (B.x1 - B.x0) / 2 - 1.6} width={B.thick - 3.2} height={3.2} fill={LUG.strap} />
          <path d={`M ${d * 14.5} ${Y(-5)} L ${d * 9} ${Y(-5)} M ${d * 14.5} ${Y(7)} L ${d * 9} ${Y(7)}`} stroke={LUG.strap} strokeWidth={3.2} />
        </g>
      ))}
      <rect x={-T.width / 2} y={Y(T.x1)} width={T.width} height={T.x1 - T.x0} rx={4.4} fill={LUG.body} {...s} />
      <rect x={-T.width / 2 + 2.4} y={Y(T.x1) + 2.4} width={T.width - 4.8} height={T.x1 - T.x0 - 4.8} rx={3} fill="none" stroke={LUG.flap} strokeWidth={0.8} />
      {[-8.4, 10.6].map((x) => <rect key={x} x={-T.width / 2 - 0.6} y={Y(x) - 3.4} width={T.width + 1.2} height={3.2} fill={LUG.strap} />)}
      <rect x={-5} y={Y(1) - 1} width={10} height={2} rx={1} fill={LUG.strap} />
      <rect x={-T.width / 2 + 4} y={Y(T.x0) - 2.6} width={T.width - 8} height={1.6} fill={LUG.band} />
      <path d={`M ${T.width / 2 - 4} ${Y(T.x1) + 3} l 3 0 l -1.5 3 z`} fill={LUG.tab} />
    </g>
  );
};

/** Newbie and the loaded Hunter from above (bike centre at 0 0, pointing up). */
export const NewbieTop: React.FC<{f: number; brake?: boolean; indicator?: 'left' | 'right' | null; headYaw?: number}> = ({f, brake, indicator = null, headYaw = 0}) => (
  <g>
    <MotoTopDown variant="hunter350" look={HUNTER} frame={f} brakeLight={brake} indicator={indicator} headYaw={headYaw} />
    <TopLuggage />
  </g>
);
