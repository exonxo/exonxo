import React from 'react';
import {EASE, ramp} from '../../../../lib/anim';
import {BLACK_HI, Backdrop, Bolt, CASE, D, FLOOR, FLOOR_SH, INK, STEEL, STEEL_HI, STEEL_SH, W, XY, arc, capsule, lerp} from './art';
import {Badge, GOOD, RED, Ring} from './ui';

/**
 * O, oil and fluids (panel units). Bike upright, engine off. No figure anywhere: only a level between two marks.
 *   FluidLevels  left, the round oil window low on the right crankcase, the level settling between its two marks;
 *                right above, the front brake-fluid window on the master cylinder, the level over its lower mark;
 *                right below (on "the way your manual says"), the other way an engine can show its oil: a dipstick with the same two marks, and a manual
 *   LeakCheck    under the engine: left a dry floor; right a drop on the drain bolt, falling, and the stain it leaves
 */
const OC: XY = [226, 392]; // oil window
const OilWindow: React.FC<{f: number; from: number}> = ({f, from}) => {
  // the oil comes to rest: a slosh that dies away
  const u = Math.max(0, f - from), amp = 30 * Math.exp(-u / 9), tilt = amp * Math.cos(u / 2.1), lvl = OC[1] + 6 - 0.3 * amp * Math.sin(u / 2.1);
  const R = 112;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* crankcase: a cast cover with its seam, bolts and a raised boss round the window */}
      <path d="M -20 96 C 110 52 330 60 478 132 L 478 720 L -20 720 Z" fill={CASE} stroke={INK} strokeWidth={W} />
      <path d="M -10 112 C 110 70 326 78 470 146" stroke={BLACK_HI} strokeWidth={6} fill="none" />
      <path d="M -20 196 C 110 150 330 160 478 232" stroke={INK} strokeWidth={D} fill="none" opacity={0.7} />
      <path d="M -20 204 C 110 158 330 168 478 240" stroke={BLACK_HI} strokeWidth={3} fill="none" opacity={0.6} />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${30 + i * 92} ${44 - (i - 2) * (i - 2) * -6} L ${22 + i * 92} ${-20}`} stroke={INK} strokeWidth={34} />)}
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${30 + i * 92} ${44 - (i - 2) * (i - 2) * -6} L ${22 + i * 92} ${-20}`} stroke="#3A3D43" strokeWidth={24} />)}
      <Bolt x={52} y={168} r={17} /><Bolt x={420} y={202} r={17} /><Bolt x={48} y={640} r={17} /><Bolt x={430} y={632} r={17} />
      <circle cx={OC[0]} cy={OC[1]} r={170} fill="#34373C" stroke={INK} strokeWidth={W} />
      <path d={arc(OC, 158, 200, 330)} stroke="#5A5F67" strokeWidth={6} fill="none" />
      <path d={arc(OC, 158, 30, 150)} stroke="#000000" strokeWidth={8} fill="none" opacity={0.35} />
      {/* bezel and glass */}
      <circle cx={OC[0]} cy={OC[1]} r={R + 22} fill={STEEL} stroke={INK} strokeWidth={W} />
      <path d={arc(OC, R + 12, 200, 320)} stroke={STEEL_HI} strokeWidth={6} fill="none" /><path d={arc(OC, R + 12, 20, 140)} stroke={STEEL_SH} strokeWidth={6} fill="none" />
      <clipPath id="go-win"><circle cx={OC[0]} cy={OC[1]} r={R} /></clipPath>
      <circle cx={OC[0]} cy={OC[1]} r={R} fill="#20170C" />
      <g clipPath="url(#go-win)">
        <path d={`M ${OC[0] - 130} ${lvl - tilt} Q ${OC[0] - 60} ${lvl - tilt * 0.2 - amp * 0.3} ${OC[0]} ${lvl} Q ${OC[0] + 60} ${lvl + tilt * 0.2 + amp * 0.3} ${OC[0] + 130} ${lvl + tilt} L ${OC[0] + 130} ${OC[1] + 140} L ${OC[0] - 130} ${OC[1] + 140} Z`} fill="#D2951F" />
        <path d={`M ${OC[0] - 130} ${lvl - tilt + 26} Q ${OC[0]} ${lvl + 30} ${OC[0] + 130} ${lvl + tilt + 26} L ${OC[0] + 130} ${OC[1] + 140} L ${OC[0] - 130} ${OC[1] + 140} Z`} fill="#A86E12" opacity={0.7} />
        <path d={`M ${OC[0] - 130} ${lvl - tilt} Q ${OC[0] - 60} ${lvl - tilt * 0.2 - amp * 0.3} ${OC[0]} ${lvl} Q ${OC[0] + 60} ${lvl + tilt * 0.2 + amp * 0.3} ${OC[0] + 130} ${lvl + tilt}`} stroke="#F7D36B" strokeWidth={6} fill="none" />
        <path d={`M ${OC[0] - 96} ${OC[1] - 30} L ${OC[0] - 30} ${OC[1] - 96} L ${OC[0] + 8} ${OC[1] - 96} L ${OC[0] - 96} ${OC[1] + 8} Z`} fill="#FFFFFF" opacity={0.16} />
      </g>
      <circle cx={OC[0]} cy={OC[1]} r={R} fill="none" stroke={INK} strokeWidth={W} />
      {/* the two marks cast beside the glass */}
      {[-50, 56].map((dy) => (
        <g key={dy}>
          <path d={`M ${OC[0] + R + 34} ${OC[1] + dy} H ${OC[0] + R + 92}`} stroke={INK} strokeWidth={20} /><path d={`M ${OC[0] + R + 34} ${OC[1] + dy} H ${OC[0] + R + 92}`} stroke="#F4F0E6" strokeWidth={10} />
          <path d={`M ${OC[0] - R + 16} ${OC[1] + dy} H ${OC[0] + R - 16}`} stroke="#FFFFFF" strokeWidth={3} strokeDasharray="6 10" opacity={0.55} clipPath="url(#go-win)" />
        </g>
      ))}
    </g>
  );
};
const BC: XY = [640, 150]; // brake fluid window
const BrakeFluid: React.FC<{f: number; from: number}> = ({f, from}) => {
  const u = Math.max(0, f - from), amp = 10 * Math.exp(-u / 8), lvl = BC[1] - 10 - amp * Math.sin(u / 1.9);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <rect x={478} y={0} width={340} height={346} fill="#DDD6C8" />
      {/* handlebar, switch pod, lever going off to the right, hose */}
      <path d="M 470 286 H 830" stroke={INK} strokeWidth={56} /><path d="M 470 286 H 830" stroke="#26282C" strokeWidth={46} /><path d="M 470 272 H 830" stroke={BLACK_HI} strokeWidth={5} />
      <path d="M 590 250 Q 560 320 540 360" stroke={INK} strokeWidth={22} fill="none" /><path d="M 590 250 Q 560 320 540 360" stroke="#1D1E21" strokeWidth={13} fill="none" />
      <path d={capsule([690, 232], [840, 196], 34, 24)} fill={STEEL} stroke={INK} strokeWidth={W} /><path d="M 700 224 L 830 192" stroke={STEEL_HI} strokeWidth={4} />
      <rect x={566} y={206} width={150} height={104} rx={16} fill={CASE} stroke={INK} strokeWidth={W} />
      {/* the reservoir with its lid and two screws; the round window faces the rider */}
      <rect x={540} y={74} width={200} height={150} rx={18} fill="#303338" stroke={INK} strokeWidth={W} />
      <path d="M 552 92 H 728" stroke="#5A5F67" strokeWidth={5} />
      <rect x={530} y={50} width={220} height={36} rx={10} fill="#3F4349" stroke={INK} strokeWidth={W} />
      <Bolt x={556} y={68} r={10} /><Bolt x={724} y={68} r={10} />
      <circle cx={BC[0]} cy={BC[1]} r={56} fill={STEEL} stroke={INK} strokeWidth={W} />
      <clipPath id="go-bf"><circle cx={BC[0]} cy={BC[1]} r={43} /></clipPath>
      <circle cx={BC[0]} cy={BC[1]} r={43} fill="#3A3420" />
      <g clipPath="url(#go-bf)">
        <rect x={BC[0] - 50} y={lvl} width={100} height={110} fill="#E9D879" />
        <rect x={BC[0] - 50} y={lvl + 22} width={100} height={110} fill="#CDBB55" opacity={0.7} />
        <path d={`M ${BC[0] - 50} ${lvl} H ${BC[0] + 50}`} stroke="#FFF6C4" strokeWidth={5} />
        <path d={`M ${BC[0] - 36} ${BC[1] - 8} L ${BC[0] - 6} ${BC[1] - 38} L ${BC[0] + 8} ${BC[1] - 38} L ${BC[0] - 36} ${BC[1] + 6} Z`} fill="#FFFFFF" opacity={0.2} />
      </g>
      <circle cx={BC[0]} cy={BC[1]} r={43} fill="none" stroke={INK} strokeWidth={W} />
      {/* its lower mark */}
      <path d={`M ${BC[0] + 62} ${BC[1] + 22} H ${BC[0] + 92}`} stroke={INK} strokeWidth={16} /><path d={`M ${BC[0] + 62} ${BC[1] + 22} H ${BC[0] + 92}`} stroke="#F4F0E6" strokeWidth={8} />
      <path d={`M ${BC[0] - 40} ${BC[1] + 22} H ${BC[0] + 40}`} stroke="#3A3420" strokeWidth={3} strokeDasharray="5 8" opacity={0.7} clipPath="url(#go-bf)" />
    </g>
  );
};
/** the other way: a dipstick wiped and dipped, oil between its two marks; and the book that says which way is yours */
const Dipstick: React.FC<{k: number; book: number}> = ({k, book}) => {
  if (k <= 0.01) return null;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <g transform={`translate(${lerp(360, 0, k).toFixed(1)} 0)`}>
        <g transform="translate(790 392) rotate(152)">
          {/* knurled cap, collar, blade */}
          <rect x={-30} y={-46} width={104} height={92} rx={16} fill="#26282C" stroke={INK} strokeWidth={W} />
          {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${-12 + i * 17} -36 V 36`} stroke="#4A4E55" strokeWidth={5} />)}
          <rect x={72} y={-26} width={30} height={52} rx={6} fill={STEEL_SH} stroke={INK} strokeWidth={W} />
          <path d="M 100 -13 L 348 -11 Q 362 0 348 11 L 100 13 Z" fill={STEEL} stroke={INK} strokeWidth={W} />
          <path d="M 106 -6 L 340 -5" stroke={STEEL_HI} strokeWidth={4} />
          {/* oil on the blade, up to between the marks */}
          <path d="M 286 -10 L 348 -10 Q 360 0 348 10 L 286 10 Q 280 0 286 -10 Z" fill="#D2951F" stroke="#8A5A0C" strokeWidth={2} />
          <path d="M 256 -20 V 20 M 316 -20 V 20" stroke={INK} strokeWidth={10} /><path d="M 256 -20 V 20 M 316 -20 V 20" stroke="#F4F0E6" strokeWidth={4} />
        </g>
      </g>
      {book > 0.01 ? (
        <g transform={`translate(722 608) scale(${book.toFixed(3)})`}>
          <path d="M -70 -44 Q -34 -58 0 -40 Q 34 -58 70 -44 L 70 40 Q 34 26 0 44 Q -34 26 -70 40 Z" fill="#FFFFFF" stroke={INK} strokeWidth={W} />
          <path d="M 0 -40 V 44" stroke={INK} strokeWidth={D + 1} />
          <path d="M -54 -26 Q -30 -34 -14 -24 M -54 -8 Q -30 -16 -14 -6 M -54 10 Q -30 2 -14 12 M 14 -24 Q 30 -34 54 -26 M 14 -6 Q 30 -16 54 -8 M 14 12 Q 30 2 54 10" stroke="#8C9197" strokeWidth={4} fill="none" />
          <path d="M 26 -64 L 54 -64 L 54 -22 L 40 -34 L 26 -22 Z" fill={RED} stroke={INK} strokeWidth={D} />
        </g>
      ) : null}
    </g>
  );
};
export type FluidTimes = {from: number; brake: number; way: number; manual: number};
export const FluidLevels: React.FC<{f: number; t: FluidTimes}> = ({f, t}) => (
  <g>
    <Backdrop />
    <OilWindow f={f} from={t.from} />
    <BrakeFluid f={f} from={t.brake} />
    <rect x={478} y={350} width={340} height={350} fill="#E6E0D4" />
    <Dipstick k={1} book={ramp(f, t.way, t.way + 7, EASE.out)} />
    <path d="M 478 0 V 700 M 478 348 H 818" stroke={INK} strokeWidth={W + 1} />
    {/* between the marks: a green bracket */}
    {f >= t.from + 14 ? (
      <g opacity={ramp(f, t.from + 14, t.from + 19)} stroke="#FFFFFF" fill="none" strokeLinecap="round">
        <path d={`M ${OC[0] + 148} ${OC[1] - 50} V ${OC[1] + 56}`} strokeWidth={16} /><path d={`M ${OC[0] + 148} ${OC[1] - 50} V ${OC[1] + 56}`} stroke={GOOD} strokeWidth={8} />
      </g>
    ) : null}
    <Badge f={f} at={t.from + 16} x={OC[0] + 148} y={OC[1] + 150} kind="good" r={40} />
    <Badge f={f} at={t.brake + 14} x={770} y={296} kind="good" r={34} />
  </g>
);

export type LeakTimes = {from: number; leak: number};
const Sump: React.FC<{x: number; wet?: boolean}> = ({x, wet}) => (
  <g strokeLinejoin="round" strokeLinecap="round">
    {/* frame tube behind, the underside of the crankcase with its fins, the drain bolt */}
    <path d={`M ${x - 10} 60 L ${x + 420} 150`} stroke={INK} strokeWidth={44} /><path d={`M ${x - 10} 60 L ${x + 420} 150`} stroke="#1D1E21" strokeWidth={34} />
    <path d={`M ${x - 10} -10 L ${x + 420} -10 L ${x + 420} 170 C ${x + 360} 262 ${x + 60} 262 ${x - 10} 170 Z`} fill={CASE} stroke={INK} strokeWidth={W} />
    <path d={`M ${x + 20} 176 C ${x + 80} 236 ${x + 330} 236 ${x + 392} 176`} stroke="#000000" strokeWidth={10} fill="none" opacity={0.3} />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M ${x + 74 + i * 44} ${150 + Math.sin(((i + 0.5) / 7) * Math.PI) * 58} v -44`} stroke="#4A4E55" strokeWidth={8} />)}
    <path d={`M ${x + 6} 40 H ${x + 404}`} stroke={BLACK_HI} strokeWidth={5} opacity={0.7} />
    <rect x={x + 176} y={232} width={58} height={20} rx={4} fill={STEEL_SH} stroke={INK} strokeWidth={D + 1} />
    <path d={`M ${x + 184} 250 L ${x + 226} 250 L ${x + 220} 276 L ${x + 190} 276 Z`} fill={STEEL} stroke={INK} strokeWidth={W} /><path d={`M ${x + 196} 254 V 272`} stroke={STEEL_HI} strokeWidth={4} />
    {wet ? <path d={`M ${x + 150} 226 C ${x + 170} 250 ${x + 186} 262 ${x + 205} 282 C ${x + 224} 262 ${x + 240} 250 ${x + 262} 228 C ${x + 230} 246 ${x + 184} 246 ${x + 150} 226 Z`} fill="#6B4A12" opacity={0.85} /> : null}
  </g>
);
export const LeakCheck: React.FC<{f: number; t: LeakTimes}> = ({f, t}) => {
  const FY = 470;
  const ph = (((f - t.from) % 18) + 18) % 18, fall = ph < 6 ? 0 : (ph - 6) / 12, dy = 284 + 6 * Math.min(1, ph / 6) + fall * fall * (FY + 62 - 290), grow = ramp(f, t.from, t.from + 50);
  const X = 409;
  return (
    <g>
      <rect x={0} y={0} width={818} height={700} fill="#CFC8BA" />
      <rect x={X} y={0} width={409} height={700} fill="#D9C6BC" />
      <rect x={0} y={FY} width={818} height={240} fill={FLOOR} /><rect x={0} y={FY} width={818} height={12} fill={FLOOR_SH} opacity={0.6} />
      <path d={`M 0 ${FY + 150} H 818`} stroke={FLOOR_SH} strokeWidth={3} opacity={0.5} />
      {[0, X].map((x) => <ellipse key={x} cx={x + 205} cy={FY + 66} rx={190} ry={30} fill="#000000" opacity={0.22} />)}
      <Sump x={0} /><Sump x={X} wet />
      {/* the drop: it gathers on the bolt, lets go, and lands in its own stain */}
      <ellipse cx={X + 205} cy={FY + 66} rx={60 + 26 * grow} ry={13 + 5 * grow} fill="#33230C" stroke={INK} strokeWidth={D} />
      <ellipse cx={X + 196} cy={FY + 63} rx={34 + 16 * grow} ry={6 + 2 * grow} fill="#8A5F14" opacity={0.8} />
      <path d={`M ${X + 176} ${FY + 60} q 14 -6 30 -4`} stroke="#F7D36B" strokeWidth={3} fill="none" opacity={0.8} />
      <path d={`M ${X + 205} ${dy - 16} C ${X + 216} ${dy - 2} ${X + 217} ${dy + 12} ${X + 205} ${dy + 14} C ${X + 193} ${dy + 12} ${X + 194} ${dy - 2} ${X + 205} ${dy - 16} Z`} fill="#A86E12" stroke={INK} strokeWidth={D} />
      <path d="M 409 0 V 700" stroke={INK} strokeWidth={W + 1} />
      <Badge f={f} at={t.from + 4} x={62} y={62} kind="good" r={34} />
      <Badge f={f} at={t.from + 6} x={756} y={62} kind="bad" r={34} />
      <Ring f={f} at={t.leak} x={X + 205} y={FY + 66} r={118} ry={52} color={RED} />
    </g>
  );
};
