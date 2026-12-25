import React from 'react';
import {EASE, ramp} from '../../../../lib/anim';
import {ARMOUR, ARMOUR_HI, Backdrop, BLACK_HI, Bolt, D, GLOVE, GLOVE_HI, GLOVE_SH, Glint, INK, RUBBER, RUBBER_HI, SEAM, STEEL, STEEL_HI, STEEL_SH, Sleeve, W, XY, arc, capsule, lerp, pol, pt, sector} from './art';
import {Badge, GOOD, GOOD_HI, RED, Ring} from './ui';

/**
 * T, tyres and wheels (panel units).
 *   GaugeOnValve  the front wheel from the bike's right: a hand brings a digital gauge in and presses it on the valve;
 *                 the display wakes and its bars settle. NO digits: the right pressure is in the rider's own manual.
 *   TreadCheck    left, a sound tyre seen tread-on, with one wear bar ringed and a cut through the groove that shows
 *                 what it is; right, the same tyre from the side with a cut, cracks and a bulge, each ringed in red.
 */
const C: XY = [120, 110]; // wheel centre
const RT = 560, RS = 520, RL = 412, RB = 372, RD = 287; // tyre, shoulder, rim lip, barrel, disc
const VA = 58; // the valve's place round the rim (deg)
const VB = pol(C, RB, VA); // its base on the barrel
const U: XY = [-Math.cos((VA * Math.PI) / 180), -Math.sin((VA * Math.PI) / 180)]; // along the stem, base to tip
const SEAT: XY = [VB[0] + U[0] * 46, VB[1] + U[1] * 46]; // where the gauge's mouth ends up
const PHI = -32; // the gauge's turn so that its nozzle runs down the stem

const Wheel: React.FC = () => (
  <g strokeLinejoin="round" strokeLinecap="round">
    {/* tyre: tread shoulder, sidewall with its moulded bands (no lettering) */}
    <circle cx={C[0]} cy={C[1]} r={RT} fill={RUBBER} stroke={INK} strokeWidth={W + 1} />
    <path d={sector(C, RS, RT - 3, -20, 120)} fill="#141517" />
    {Array.from({length: 46}, (_, i) => { const a = -18 + i * 3; return <path key={i} d={`M ${pt(pol(C, RS + 2, a))} L ${pt(pol(C, RT - 4, a + 1.6))}`} stroke="#060607" strokeWidth={5} />; })}
    <path d={arc(C, RS, -20, 120)} stroke="#34373C" strokeWidth={3} fill="none" />
    <path d={arc(C, RS - 26, -20, 120)} stroke={RUBBER_HI} strokeWidth={2.4} fill="none" opacity={0.8} />
    <path d={arc(C, RL + 24, -20, 120)} stroke={RUBBER_HI} strokeWidth={2.4} fill="none" opacity={0.8} />
    {Array.from({length: 30}, (_, i) => { const a = -14 + i * 4.4; return <path key={i} d={`M ${pt(pol(C, RL + 36, a))} L ${pt(pol(C, RL + 50, a))}`} stroke="#303338" strokeWidth={4} />; })}
    <path d={arc(C, RT - 22, 8, 62)} stroke="#5A5F67" strokeWidth={6} fill="none" opacity={0.75} />
    <path d={arc(C, RS - 52, 14, 50)} stroke="#4A4E55" strokeWidth={4} fill="none" opacity={0.7} />
    {/* rim: lip, well, inner barrel edge */}
    <circle cx={C[0]} cy={C[1]} r={RL} fill="#1C1D20" stroke={INK} strokeWidth={W} />
    <path d={arc(C, RL - 7, -10, 96)} stroke="#6A6F77" strokeWidth={4} fill="none" />
    <circle cx={C[0]} cy={C[1]} r={RB} fill="#DDD6C9" stroke={INK} strokeWidth={W} />
    <path d={arc(C, RB + 14, 0, 110)} stroke="#34373C" strokeWidth={3} fill="none" />
    {/* brake disc behind the spokes: drilled band on a black carrier */}
    <circle cx={C[0]} cy={C[1]} r={RD} fill="#B3B8BE" stroke={INK} strokeWidth={W} />
    <circle cx={C[0]} cy={C[1]} r={RD - 12} fill="none" stroke={STEEL_HI} strokeWidth={5} opacity={0.8} />
    <circle cx={C[0]} cy={C[1]} r={RD - 92} fill="#DDD6C9" stroke={INK} strokeWidth={D + 1} />
    {Array.from({length: 40}, (_, i) => { const a = i * 9; const r = RD - 28 - (i % 3) * 22; const p = pol(C, r, a); return <circle key={i} cx={p[0]} cy={p[1]} r={7} fill="#5E646B" stroke={INK} strokeWidth={1.6} />; })}
    {/* five pairs of slim spokes */}
    {[20, 92, 164, 236, 308].flatMap((a) => [a - 7, a + 7]).map((a) => (
      <g key={a}>
        <path d={`M ${pt(pol(C, 96, a - 6))} L ${pt(pol(C, RB + 4, a - 2.2))} L ${pt(pol(C, RB + 4, a + 2.2))} L ${pt(pol(C, 96, a + 6))} Z`} fill="#2B2D31" stroke={INK} strokeWidth={W - 1} />
        <path d={`M ${pt(pol(C, 110, a - 3.4))} L ${pt(pol(C, RB - 6, a - 1.2))}`} stroke={BLACK_HI} strokeWidth={4} />
      </g>
    ))}
    {/* hub, fork bottom and axle nut */}
    <circle cx={C[0]} cy={C[1]} r={112} fill="#25272B" stroke={INK} strokeWidth={W} />
    <path d={arc(C, 100, 190, 300)} stroke={BLACK_HI} strokeWidth={5} fill="none" />
    <path d={capsule([C[0] + 8, C[1] + 16], [C[0] - 150, C[1] - 330], 92, 84)} fill="#1E1F22" stroke={INK} strokeWidth={W} />
    <path d={`M ${C[0] - 22} ${C[1] - 6} L ${C[0] - 164} ${C[1] - 318}`} stroke="#5A5F67" strokeWidth={6} />
    <Bolt x={C[0]} y={C[1]} r={30} fill={STEEL} />
  </g>
);

/** the valve: rubber base, brass stem with its thread, the cap off */
const Valve: React.FC = () => {
  const tip: XY = [VB[0] + U[0] * 64, VB[1] + U[1] * 64];
  const n: XY = [-U[1], U[0]];
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d={capsule([VB[0] - U[0] * 6, VB[1] - U[1] * 6], [VB[0] + U[0] * 18, VB[1] + U[1] * 18], 40, 28)} fill="#17181A" stroke={INK} strokeWidth={D + 1} />
      <path d={`M ${VB[0] + U[0] * 14} ${VB[1] + U[1] * 14} L ${tip[0]} ${tip[1]}`} stroke={INK} strokeWidth={24} />
      <path d={`M ${VB[0] + U[0] * 14} ${VB[1] + U[1] * 14} L ${tip[0]} ${tip[1]}`} stroke="#C9A24A" strokeWidth={16} />
      {[26, 34, 42, 50, 58].map((l) => <path key={l} d={`M ${VB[0] + U[0] * l + n[0] * 8} ${VB[1] + U[1] * l + n[1] * 8} L ${VB[0] + U[0] * l - n[0] * 8} ${VB[1] + U[1] * l - n[1] * 8}`} stroke="#8A6A22" strokeWidth={2.6} />)}
      <path d={`M ${VB[0] + U[0] * 20 + n[0] * 4} ${VB[1] + U[1] * 20 + n[1] * 4} L ${tip[0] + n[0] * 4} ${tip[1] + n[1] * 4}`} stroke="#F1DC93" strokeWidth={3} />
    </g>
  );
};

/** the gauge in its own units: the nozzle's mouth at 0,0, the nozzle running up −y, the body out along +x. `lit` 0..1, `v` = reading 0..1 */
const Gauge: React.FC<{lit: number; v: number; f: number}> = ({lit, v, f}) => {
  const bars = 9;
  const on = Math.round(v * bars);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* nozzle and swivel head */}
      <path d="M -17 4 L -17 -52 L 17 -52 L 17 4 Z" fill={STEEL} stroke={INK} strokeWidth={W} />
      <path d="M -17 -12 H 17 M -17 -24 H 17" stroke={STEEL_SH} strokeWidth={3} /><path d="M -9 0 V -48" stroke={STEEL_HI} strokeWidth={4} />
      <rect x={-24} y={-4} width={48} height={14} rx={5} fill="#2A2C30" stroke={INK} strokeWidth={D} />
      {/* body: black with one amber grip band, a round button */}
      <path d="M -52 -84 C -52 -122 -24 -136 10 -134 L 290 -129 C 318 -127 330 -108 330 -84 C 330 -60 318 -41 290 -39 L 10 -34 C -24 -32 -52 -46 -52 -84 Z" fill="#26282C" stroke={INK} strokeWidth={W} />
      <path d="M -30 -112 C -10 -126 20 -126 60 -124 L 290 -120" stroke="#5A5F67" strokeWidth={5} fill="none" />
      <path d="M 10 -34 L 290 -39 C 310 -40 322 -50 327 -64 C 300 -56 180 -52 -30 -52 C -20 -40 -6 -35 10 -34 Z" fill="#000000" opacity={0.35} />
      <path d="M 196 -130 L 222 -129.6 L 222 -38.4 L 196 -38 Z" fill="#E0A21E" stroke={INK} strokeWidth={D} />
      <path d="M 204 -122 V -46 M 214 -122 V -46" stroke="#9A6A0E" strokeWidth={3} />
      <circle cx={-6} cy={-84} r={30} fill="#3A3D43" stroke={INK} strokeWidth={D + 1} /><circle cx={-6} cy={-84} r={13} fill={STEEL} stroke={INK} strokeWidth={D} />
      {/* display: grey glass that lights pale green; a row of bars and a hold dot. No figures. */}
      <rect x={36} y={-120} width={150} height={72} rx={10} fill={INK} />
      <rect x={42} y={-114} width={138} height={60} rx={6} fill={lit > 0.02 ? `rgb(${Math.round(lerp(92, 205, lit))},${Math.round(lerp(104, 232, lit))},${Math.round(lerp(92, 196, lit))})` : '#5C685C'} />
      {Array.from({length: bars}, (_, i) => {
        const h = 14 + i * 3.6;
        const o = lit < 0.5 ? 0.1 : i < on ? 1 : 0.14;
        return <rect key={i} x={50 + i * 12.4} y={-64 - h} width={8.4} height={h} rx={1.5} fill="#1B2A1B" opacity={o} />;
      })}
      <path d="M 49 -61 H 160" stroke="#1B2A1B" strokeWidth={2.6} opacity={lit < 0.5 ? 0.12 : 0.9} />
      <circle cx={169} cy={-103} r={5} fill="#1B2A1B" opacity={lit < 0.5 ? 0.1 : v > 0.2 && Math.floor(f / 5) % 2 === 0 ? 0.9 : 0.2} />
      <path d="M 46 -110 L 92 -110 L 68 -86 L 46 -86 Z" fill="#FFFFFF" opacity={0.14} />
    </g>
  );
};
/** the hand that holds the gauge by its far end (gauge units): fingers behind the body, thumb on its face, sleeve away along +x */
const GaugeHand: React.FC<{part: 'back' | 'front'}> = ({part}) =>
  part === 'back' ? (
    <g strokeLinejoin="round" strokeLinecap="round">
      <Sleeve a={[452, -84]} b={[900, -70]} wa={118} wb={150} />
      {/* gauntlet cuff with its strap, then the palm behind the gauge */}
      <path d="M 384 -150 L 452 -160 C 462 -110 462 -58 452 -8 L 384 -18 Z" fill={GLOVE} stroke={INK} strokeWidth={W} />
      <path d="M 414 -154 L 432 -157 L 432 -11 L 414 -14 Z" fill={GLOVE_SH} stroke={INK} strokeWidth={D} />
      <rect x={411} y={-100} width={24} height={30} rx={4} fill={STEEL} stroke={INK} strokeWidth={D} /><path d="M 417 -94 V -76" stroke="#FFFFFF" strokeWidth={3} />
      <path d="M 232 -140 C 232 -164 262 -170 300 -168 L 372 -160 C 394 -154 400 -120 398 -84 C 396 -44 388 -14 366 -10 L 280 -8 C 244 -8 232 -26 232 -52 Z" fill={GLOVE} stroke={INK} strokeWidth={W} />
    </g>
  ) : (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* four fingertips hooked over the top edge */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <path d={capsule([252 + i * 35, -150], [250 + i * 35, -108], 33, 29)} fill={GLOVE} stroke={INK} strokeWidth={W} />
          <path d={`M ${243 + i * 35} -148 L ${242 + i * 35} -114`} stroke={GLOVE_HI} strokeWidth={4} opacity={0.75} />
          <path d={`M ${242 + i * 35} -102 Q ${250 + i * 35} -96 ${259 + i * 35} -102`} stroke={SEAM} strokeWidth={2.6} fill="none" opacity={0.8} />
        </g>
      ))}
      <path d="M 236 -166 C 242 -182 270 -184 300 -182 L 372 -176 C 386 -172 390 -158 384 -148 C 340 -156 280 -158 238 -150 Z" fill={ARMOUR} stroke={INK} strokeWidth={D + 0.6} />
      <path d="M 250 -172 C 270 -176 290 -176 310 -174 M 326 -172 C 344 -172 362 -170 374 -166" stroke={ARMOUR_HI} strokeWidth={3} fill="none" />
      {/* thumb lying along the lower edge of the face */}
      <path d={capsule([392, -24], [296, -46], 46, 36)} fill={GLOVE} stroke={INK} strokeWidth={W} />
      <path d="M 386 -40 L 304 -58" stroke={GLOVE_HI} strokeWidth={4} opacity={0.75} />
      <path d="M 330 -60 L 324 -32" stroke={INK} strokeWidth={2.6} opacity={0.6} />
      <path d="M 384 -18 L 452 -8" stroke={GLOVE_SH} strokeWidth={6} opacity={0.5} />
    </g>
  );

export type GaugeTimes = {from: number; seat: number; cold: number; away: number; glint: number};
export const GaugeOnValve: React.FC<{f: number; t: GaugeTimes}> = ({f, t}) => {
  // the hand's way in: from outside the top right corner to just short of the valve, then a firm push onto it
  const a = ramp(f, t.from, t.seat - 5, EASE.inOut), push = ramp(f, t.seat - 5, t.seat, EASE.in), out = ramp(f, t.away, t.away + 14, EASE.in);
  const far: XY = [SEAT[0] + 300, SEAT[1] - 520], near: XY = [SEAT[0] + U[0] * 64, SEAT[1] + U[1] * 64];
  const sw = 40 * Math.sin(Math.PI * a); // a slight arc on the way in
  let g: XY = [lerp(far[0], near[0], a) + sw, lerp(far[1], near[1], a)];
  g = [lerp(g[0], SEAT[0], push), lerp(g[1], SEAT[1], push)];
  g = [lerp(g[0], far[0] - 60, out), lerp(g[1], far[1], out)];
  const kick = f >= t.seat && f < t.seat + 6 ? 3 * Math.sin(((f - t.seat) / 6) * Math.PI) : 0;
  const lit = ramp(f, t.seat + 1, t.seat + 5) * (1 - ramp(f, t.away + 2, t.away + 8));
  // the reading climbs, overshoots a little and settles
  const u = (f - t.seat - 4) / 26;
  const v = u <= 0 ? 0 : u >= 1 ? 0.67 : 0.67 * (1 - Math.exp(-5.5 * u) * Math.cos(9 * u));
  const rot = PHI + 14 * (1 - a) - 10 * out;
  const cold = ramp(f, t.cold, t.cold + 7, EASE.out);
  const sweep = (f - t.glint) / 14;
  return (
    <g>
      <Backdrop floorY={C[1] + RT - 4} shadow={[C[0] + 30, 360, 20]} />
      <Wheel />
      <Valve />
      {/* a highlight runs round the rim: the wheel itself is looked over */}
      {sweep > 0 && sweep < 1 ? <path d={arc(C, RL - 7, lerp(-6, 100, sweep), lerp(8, 118, sweep))} stroke="#FFFFFF" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.9} /> : null}
      <Glint f={f} at={t.glint + 8} x={pol(C, RL - 6, 74)[0]} y={pol(C, RL - 6, 74)[1]} r={34} />
      <g transform={`translate(${(g[0] + U[0] * -kick).toFixed(1)} ${(g[1] + U[1] * -kick).toFixed(1)}) rotate(${rot.toFixed(2)})`}>
        <GaugeHand part="back" />
        <Gauge lit={lit} v={v} f={f} />
        <GaugeHand part="front" />
      </g>
      {/* "cold": a thermometer reading low, beside the tread */}
      {cold > 0.01 ? (
        <g transform={`translate(676 560) scale(${cold.toFixed(3)})`} strokeLinecap="round">
          <circle r={50} fill="#FFFFFF" stroke={INK} strokeWidth={W} />
          <path d="M 0 -30 V 12" stroke={INK} strokeWidth={20} /><path d="M 0 -30 V 12" stroke="#E7EEF5" strokeWidth={11} />
          <circle cx={0} cy={18} r={17} fill="#2F7FD1" stroke={INK} strokeWidth={D + 1} /><path d="M 0 4 V 14" stroke="#2F7FD1" strokeWidth={9} />
          <path d="M 16 -26 H 26 M 16 -14 H 26 M 16 -2 H 26" stroke={INK} strokeWidth={D} />
        </g>
      ) : null}
    </g>
  );
};
/** where the gauge's display ends up, for the scene's label (panel units) */
export const GAUGE_DISPLAY: XY = [SEAT[0] + 0.848 * 111 + 0.53 * -84, SEAT[1] - 0.53 * 111 + 0.848 * -84];
/** the valve's cap end: what the label points at once the gauge is off (panel px) */
export const VALVE_TIP: XY = [SEAT[0] - 6, SEAT[1] + 4];

/* ------------------------------------------------------------------ tread and sidewalls */
const TX = 214, TW = 300; // the sound tyre, tread-on: its middle and width
const TreadOn: React.FC = () => {
  const x0 = TX - TW / 2, x1 = TX + TW / 2;
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <linearGradient id="gt-round" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#000" stopOpacity={0.6} /><stop offset="0.24" stopColor="#000" stopOpacity={0} /><stop offset="0.62" stopColor="#fff" stopOpacity={0.07} /><stop offset="0.8" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.55} /></linearGradient>
        <clipPath id="gt-clip"><rect x={x0} y={-20} width={TW} height={740} rx={60} /></clipPath>
      </defs>
      <rect x={x0} y={-20} width={TW} height={740} rx={60} fill="#232427" stroke={INK} strokeWidth={W + 1} />
      <g clipPath="url(#gt-clip)">
        {/* grooves: a straight one down the middle, slanted ones each side */}
        <path d={`M ${TX} -20 V 720`} stroke="#060607" strokeWidth={20} />
        {Array.from({length: 9}, (_, i) => {
          const y = -40 + i * 92;
          return (
            <g key={i} stroke="#060607" strokeWidth={18} fill="none">
              <path d={`M ${TX - 26} ${y} Q ${TX - 80} ${y + 26} ${x0 + 14} ${y + 92}`} /><path d={`M ${TX + 26} ${y + 46} Q ${TX + 80} ${y + 72} ${x1 - 14} ${y + 138}`} />
              <path d={`M ${TX - 30} ${y + 5} Q ${TX - 82} ${y + 31} ${x0 + 16} ${y + 97}`} stroke="#3A3D43" strokeWidth={2.6} /><path d={`M ${TX + 30} ${y + 51} Q ${TX + 82} ${y + 77} ${x1 - 16} ${y + 143}`} stroke="#3A3D43" strokeWidth={2.6} />
            </g>
          );
        })}
        {/* the wear bar: a low bridge across the middle groove */}
        <rect x={TX - 10} y={318} width={20} height={26} fill="#3E4147" stroke="#0A0A0B" strokeWidth={2} />
        <rect x={x0} y={-20} width={TW} height={740} fill="url(#gt-round)" />
      </g>
      {/* its marker on the shoulder: a small triangle, as on a real tyre */}
      <path d={`M ${x1 - 34} 318 L ${x1 - 12} 331 L ${x1 - 34} 344 Z`} fill="#8C9197" />
      <rect x={x0} y={-20} width={TW} height={740} rx={60} fill="none" stroke={INK} strokeWidth={W + 1} />
    </g>
  );
};
/** a cut through the tread: two blocks, the groove between them, the wear bar at its bottom, and how far the tread stands above it */
const GrooveCut: React.FC<{k: number}> = ({k}) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(326 548) scale(${k.toFixed(3)})`} strokeLinejoin="round" strokeLinecap="round">
      <circle r={132} fill="#F4F0E6" stroke={INK} strokeWidth={W + 1} />
      <clipPath id="gt-cut"><circle r={128} /></clipPath>
      <g clipPath="url(#gt-cut)">
        <path d="M -140 140 L -140 -40 L -46 -40 L -36 44 L 36 44 L 46 -40 L 140 -40 L 140 140 Z" fill="#2A2C30" stroke={INK} strokeWidth={W} />
        <path d="M -140 -40 L -46 -40 M 46 -40 L 140 -40" stroke="#5A5F67" strokeWidth={5} />
        {/* the bar */}
        <path d="M -37 44 L -34 20 L 34 20 L 37 44 Z" fill={GOOD_HI} stroke={INK} strokeWidth={D + 1} />
        {/* tread above the bar */}
        <path d="M -128 20 H 128" stroke={GOOD} strokeWidth={4} strokeDasharray="10 9" />
        <path d="M 0 12 V -34" stroke={GOOD} strokeWidth={7} /><path d="M -12 -22 L 0 -36 L 12 -22 M -12 0 L 0 14 L 12 0" stroke={GOOD} strokeWidth={7} fill="none" />
      </g>
    </g>
  );
};
const DC: XY = [1060, 350]; // centre of the damaged tyre, seen from its side
const Damaged: React.FC = () => {
  const band = (r0: number, r1: number, fill: string) => <path d={sector(DC, r0, r1, 120, 240)} fill={fill} />;
  const cut = pol(DC, 512, 206), crack = pol(DC, 486, 181), bulge = pol(DC, 476, 156);
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {band(410, 560, RUBBER)}
      {/* the bulge pushes the sidewall out */}
      <ellipse cx={bulge[0]} cy={bulge[1]} rx={54} ry={40} transform={`rotate(-24 ${bulge[0]} ${bulge[1]})`} fill="#2C2E33" stroke={INK} strokeWidth={D + 1} />
      <path d={arc([bulge[0] - 4, bulge[1] - 2], 30, 190, 300)} stroke="#6A6F77" strokeWidth={5} fill="none" />
      <path d={arc(DC, 560, 120, 240)} stroke={INK} strokeWidth={W + 1} fill="none" /><path d={arc(DC, 410, 120, 240)} stroke={INK} strokeWidth={W} fill="none" />
      <path d={arc(DC, 520, 120, 240)} stroke="#34373C" strokeWidth={3} fill="none" /><path d={arc(DC, 436, 120, 240)} stroke={RUBBER_HI} strokeWidth={2.4} fill="none" />
      {Array.from({length: 40}, (_, i) => { const a = 122 + i * 3; return <path key={i} d={`M ${pt(pol(DC, 524, a))} L ${pt(pol(DC, 556, a + 1.4))}`} stroke="#060607" strokeWidth={5} />; })}
      {band(300, 410, '#1C1D20')}
      <path d={arc(DC, 400, 120, 240)} stroke="#6A6F77" strokeWidth={4} fill="none" />
      {/* a cut across the shoulder: the pale cord shows inside */}
      <path d={`M ${cut[0] - 34} ${cut[1] - 26} L ${cut[0] - 6} ${cut[1] - 2} L ${cut[0] - 14} ${cut[1] + 8} L ${cut[0] + 30} ${cut[1] + 32}`} stroke={INK} strokeWidth={16} fill="none" />
      <path d={`M ${cut[0] - 34} ${cut[1] - 26} L ${cut[0] - 6} ${cut[1] - 2} L ${cut[0] - 14} ${cut[1] + 8} L ${cut[0] + 30} ${cut[1] + 32}`} stroke="#C9B79A" strokeWidth={6} fill="none" />
      {/* cracks: fine branching lines in the sidewall */}
      <g stroke="#8C9197" strokeWidth={3.4} fill="none">
        <path d={`M ${crack[0] - 30} ${crack[1] - 44} l 14 18 l -8 16 l 16 14 l -6 22 l 12 16`} /><path d={`M ${crack[0] - 2} ${crack[1] - 38} l 10 20 l -10 14 l 14 20 l -4 18`} />
        <path d={`M ${crack[0] + 22} ${crack[1] - 30} l 8 16 l -8 18 l 12 18`} /><path d={`M ${crack[0] - 16} ${crack[1] - 8} l -16 8 M ${crack[0] + 10} ${crack[1] + 4} l 14 -6`} />
      </g>
    </g>
  );
};
export type TreadTimes = {from: number; bar: number; cut: number; crack: number; bulge: number};
export const TreadCheck: React.FC<{f: number; t: TreadTimes}> = ({f, t}) => {
  const cut = pol(DC, 512, 206), crack = pol(DC, 486, 181), bulge = pol(DC, 476, 156);
  return (
    <g>
      <rect x={0} y={0} width={818} height={700} fill="#E6E0D4" />
      <rect x={468} y={0} width={350} height={700} fill="#EBD9D2" />
      <path d="M 468 0 V 700" stroke={INK} strokeWidth={W} />
      <TreadOn />
      <Damaged />
      {/* the wear bar, ringed; the cut through the groove opens beside it */}
      <path d={`M ${TX + 30} 352 L 268 440`} stroke="#FFFFFF" strokeWidth={10} opacity={ramp(f, t.bar + 4, t.bar + 10)} /><path d={`M ${TX + 30} 352 L 268 440`} stroke={GOOD} strokeWidth={5} opacity={ramp(f, t.bar + 4, t.bar + 10)} />
      <Ring f={f} at={t.bar} x={TX} y={331} r={44} color={GOOD} />
      <GrooveCut k={ramp(f, t.bar + 4, t.bar + 12, EASE.out)} />
      <Badge f={f} at={t.from + 2} x={62} y={62} kind="good" r={34} />
      <Badge f={f} at={t.from + 4} x={756} y={62} kind="bad" r={34} />
      <Ring f={f} at={t.cut} x={cut[0]} y={cut[1]} r={64} color={RED} />
      <Ring f={f} at={t.crack} x={crack[0]} y={crack[1]} r={66} color={RED} />
      <Ring f={f} at={t.bulge} x={bulge[0]} y={bulge[1]} r={72} color={RED} />
    </g>
  );
};
