import React from 'react';
import {EASE, ramp} from '../../../../lib/anim';
import {BLACK_HI, BOOT, BOOT_HI, BOOT_SH, Backdrop, Bolt, CASE, D, Glint, INK, JEANS, RUBBER, STEEL, STEEL_HI, STEEL_SH, W, XY, arc, capsule, lerp, pol, pt} from './art';
import {GOOD, Ring} from './ui';

/**
 * S, stands (panel units). The side stand from the bike's LEFT, engine off.
 *   down, the foot planted and the bike's weight on it; the bike is nudged and the foot does not move;
 *   the bike is stood upright (the foot comes off the floor), a boot sweeps the stand back and its spring snaps it up against the stop;
 *   the cut-off switch at the pivot shows green once the stand is up.
 */
const FY = 604; // floor
const PV: XY = [318, 366]; // pivot, with the bike resting on the stand
const LEN = 252;
const DOWN = 109.5, UPA = 6; // leg angle on screen: down and a little forward; up, along the frame rail
const TAB: XY = [372, 318]; // spring anchor on the frame, relative to the same resting position

const Spring: React.FC<{a: XY; b: XY}> = ({a, b}) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, u: XY = [dx / l, dy / l], n: XY = [-u[1], u[0]];
  const hook = 18, coils = 9, body = l - hook * 2;
  const p = (d: number, s: number): XY => [a[0] + u[0] * d + n[0] * s, a[1] + u[1] * d + n[1] * s];
  const zig = Array.from({length: coils * 2 + 1}, (_, i) => pt(p(hook + (body * i) / (coils * 2), i % 2 ? 11 : -11))).join(' L ');
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={`M ${pt(a)} L ${pt(p(hook, 0))} M ${pt(p(l - hook, 0))} L ${pt(b)}`} stroke={INK} strokeWidth={11} /><path d={`M ${pt(a)} L ${pt(p(hook, 0))} M ${pt(p(l - hook, 0))} L ${pt(b)}`} stroke="#DDE1E5" strokeWidth={5} />
      <path d={`M ${zig}`} stroke={INK} strokeWidth={11} /><path d={`M ${zig}`} stroke="#DDE1E5" strokeWidth={5} />
    </g>
  );
};
/** the leg in its own units: pivot at 0,0, the leg along +x, the foot pad at its end */
const Leg: React.FC = () => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <path d={`M 0 -17 L ${LEN - 44} -12 Q ${LEN - 20} -12 ${LEN - 12} -2 L ${LEN - 12} 10 Q ${LEN - 30} 14 ${LEN - 44} 13 L 0 17 Z`} fill="#34373C" stroke={INK} strokeWidth={W} />
    <path d={`M 10 -9 L ${LEN - 46} -5`} stroke="#6A6F77" strokeWidth={5} /><path d={`M 10 12 L ${LEN - 46} 9`} stroke="#000000" strokeWidth={5} opacity={0.3} />
    {/* foot pad and the spur the boot catches */}
    <path d={`M ${LEN - 16} -32 L ${LEN + 4} -34 L ${LEN + 8} 34 L ${LEN - 12} 30 Z`} fill="#26282C" stroke={INK} strokeWidth={W} />
    <path d={`M ${LEN - 60} -12 L ${LEN - 44} -48 L ${LEN - 28} -44 L ${LEN - 34} -12 Z`} fill="#34373C" stroke={INK} strokeWidth={W} />
    <circle cx={0} cy={0} r={30} fill="#26282C" stroke={INK} strokeWidth={W} /><Bolt x={0} y={0} r={15} />
    <circle cx={70} cy={-2} r={8} fill={STEEL} stroke={INK} strokeWidth={D} />
  </g>
);
const Boot: React.FC = () => (
  <g strokeLinejoin="round" strokeLinecap="round">
    {/* his left boot, toe leading to the right: shaft and jeans away up to the left */}
    <path d="M -250 -330 L -150 -340 L -128 -150 L -236 -140 Z" fill={JEANS} stroke={INK} strokeWidth={W} />
    <path d="M -226 -170 L -122 -182 L -104 -70 Q -40 -64 -10 -40 Q 6 -22 0 0 L -214 0 Q -224 -80 -226 -170 Z" fill={BOOT} stroke={INK} strokeWidth={W} />
    <path d="M -104 -70 Q -40 -64 -10 -40 Q 6 -22 0 0 L -70 0 Q -50 -40 -104 -70 Z" fill={BOOT_SH} opacity={0.5} />
    <path d="M -214 -150 L -130 -160 M -210 -116 L -122 -128 M -206 -84 L -112 -94" stroke={BOOT_SH} strokeWidth={5} />
    {[-150, -118, -86].map((y, i) => <rect key={i} x={-150 + i * 4} y={y - 10} width={26} height={16} rx={3} fill={STEEL} stroke={INK} strokeWidth={2.4} />)}
    <path d="M -216 -160 L -212 -20" stroke={BOOT_HI} strokeWidth={5} opacity={0.7} />
    <path d="M -220 0 L 2 0 L 4 16 L -168 16 L -172 26 L -220 26 Z" fill="#1B1C1F" stroke={INK} strokeWidth={W} />
  </g>
);
export type StandTimes = {from: number; nudge: number; firm: number; kick: number; lamp: number};
export const SideStand: React.FC<{f: number; t: StandTimes}> = ({f, t}) => {
  // the bike is stood upright before the flick: everything on the frame rises a little and the foot leaves the floor
  const rise = 30 * ramp(f, t.kick - 16, t.kick - 6, EASE.inOut);
  const nud = f > t.nudge && f < t.nudge + 14 ? 5 * Math.sin(((f - t.nudge) / 14) * Math.PI * 2) * (1 - (f - t.nudge) / 14) : 0;
  // the boot pushes the leg the first part of the way; past the spring's centre it goes by itself, hits the stop and bounces once
  const push = ramp(f, t.kick, t.kick + 4, EASE.in), snap = ramp(f, t.kick + 4, t.kick + 7, EASE.in);
  const bounce = f > t.kick + 7 && f < t.kick + 15 ? 9 * Math.sin(((f - t.kick - 7) / 8) * Math.PI) * (1 - (f - t.kick - 7) / 8) : 0;
  const ang = lerp(lerp(DOWN, 74, push), UPA, snap) + bounce;
  const up = snap >= 1;
  const pv: XY = [PV[0], PV[1] - rise];
  const tab: XY = [TAB[0], TAB[1] - rise];
  const peg = pol(pv, 70, ang - 1.6);
  const foot = pol(pv, LEN, ang);
  // boot: in from the left along the floor to the spur, follows the leg a little, then away
  const bin = ramp(f, t.kick - 16, t.kick, EASE.out), bout = ramp(f, t.kick + 6, t.kick + 18, EASE.inOut);
  const bx = lerp(-60, pol(pv, LEN - 50, DOWN)[0] - 22, bin) + 62 * push - 330 * bout, by = FY - 16 + 8 * bout;
  const lit = ramp(f, t.lamp, t.lamp + 4);
  const sw: XY = [pv[0] - 44, pv[1] - 26];
  return (
    <g>
      <Backdrop floorY={FY} />
      <ellipse cx={420} cy={FY + 26} rx={420} ry={26} fill="#000000" opacity={0.16} />
      {/* rear tyre, standing on the floor */}
      <circle cx={1010} cy={FY - 274} r={274} fill={RUBBER} stroke={INK} strokeWidth={W + 1} /><path d={arc([1010, FY - 274], 250, 150, 230)} stroke="#34373C" strokeWidth={4} fill="none" />
      <g transform={`translate(0 ${(-rise + nud).toFixed(1)})`} strokeLinejoin="round" strokeLinecap="round">
        {/* swingarm and the chain's lower run going back to the wheel */}
        <path d="M 560 286 L 860 300 L 860 356 L 560 350 Z" fill="#3A3D43" stroke={INK} strokeWidth={W} /><path d="M 566 298 L 856 311" stroke="#6A6F77" strokeWidth={5} />
        <path d="M 540 372 L 860 420" stroke={INK} strokeWidth={22} /><path d="M 540 372 L 860 420" stroke="#9AA0A8" strokeWidth={13} strokeDasharray="3 12" />
        {/* engine, left side: cases, the round cover, the gear lever and the footpeg */}
        <path d="M 40 -20 L 640 -20 L 640 250 Q 636 330 560 336 L 150 336 Q 60 330 50 240 Z" fill={CASE} stroke={INK} strokeWidth={W} />
        <path d="M 62 0 L 62 236 Q 72 316 152 322" stroke={BLACK_HI} strokeWidth={5} fill="none" />
        <circle cx={400} cy={150} r={128} fill="#34373C" stroke={INK} strokeWidth={W} /><circle cx={400} cy={150} r={96} fill="#2B2D32" stroke={INK} strokeWidth={D + 1} />
        <path d={arc([400, 150], 114, 200, 320)} stroke="#6A6F77" strokeWidth={5} fill="none" /><path d={arc([400, 150], 84, 200, 320)} stroke="#4A4E55" strokeWidth={4} fill="none" />
        {[30, 102, 174, 246, 318].map((a) => { const p = pol([400, 150], 112, a); return <Bolt key={a} x={p[0]} y={p[1]} r={10} />; })}
        <circle cx={590} cy={262} r={52} fill="#26282C" stroke={INK} strokeWidth={W} /><Bolt x={590} y={262} r={15} />
        <path d={capsule([196, 262], [70, 286], 26, 20)} fill={STEEL} stroke={INK} strokeWidth={W} /><path d="M 190 256 L 78 278" stroke={STEEL_HI} strokeWidth={4} />
        <rect x={34} y={268} width={50} height={40} rx={12} fill="#1B1C1F" stroke={INK} strokeWidth={W} />
        <circle cx={196} cy={262} r={20} fill={STEEL_SH} stroke={INK} strokeWidth={W} />
        <rect x={452} y={300} width={104} height={40} rx={10} fill="#1B1C1F" stroke={INK} strokeWidth={W} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M ${468 + i * 24} 306 v 28`} stroke="#4A4E55" strokeWidth={5} />)}
        {/* frame rail under the engine, and the bracket that carries the stand */}
        <path d="M -20 352 L 840 352" stroke={INK} strokeWidth={44} /><path d="M -20 352 L 840 352" stroke="#26282C" strokeWidth={34} /><path d="M -20 341 L 840 341" stroke={BLACK_HI} strokeWidth={4} />
        <path d={`M ${PV[0] - 62} 360 L ${PV[0] + 78} 360 L ${PV[0] + 64} ${PV[1] + 34} L ${PV[0] - 40} ${PV[1] + 34} Z`} fill="#1D1E21" stroke={INK} strokeWidth={W} />
        <rect x={TAB[0] - 12} y={TAB[1] - 14} width={24} height={30} rx={5} fill={STEEL_SH} stroke={INK} strokeWidth={D + 1} />
        {/* the stop the leg comes up against */}
        <rect x={548} y={372} width={40} height={18} rx={5} fill="#1B1C1F" stroke={INK} strokeWidth={D + 1} />
      </g>
      {/* cut-off switch at the pivot, with its wire */}
      <g strokeLinejoin="round" strokeLinecap="round">
        <path d={`M ${sw[0] - 6} ${sw[1] - 8} Q ${sw[0] - 60} ${sw[1] - 30} ${sw[0] - 70} ${sw[1] - 110}`} stroke={INK} strokeWidth={13} fill="none" /><path d={`M ${sw[0] - 6} ${sw[1] - 8} Q ${sw[0] - 60} ${sw[1] - 30} ${sw[0] - 70} ${sw[1] - 110}`} stroke="#3A3D43" strokeWidth={6} fill="none" />
        <rect x={sw[0] - 30} y={sw[1] - 22} width={56} height={46} rx={9} fill="#26282C" stroke={INK} strokeWidth={W} />
        <circle cx={sw[0] - 2} cy={sw[1] + 1} r={12} fill={lit > 0.5 ? '#35D07F' : '#5A5F67'} stroke={INK} strokeWidth={D} />
        {lit > 0.01 ? <circle cx={sw[0] - 2} cy={sw[1] + 1} r={30} fill="#35D07F" opacity={0.35 * lit} /> : null}
      </g>
      <Spring a={tab} b={peg} />
      <g transform={`translate(${pv[0].toFixed(1)} ${pv[1].toFixed(1)}) rotate(${ang.toFixed(2)})`}><Leg /></g>
      {/* weight on the foot while it stands */}
      {!up && rise < 1 ? <ellipse cx={foot[0] - 4} cy={FY + 6} rx={54} ry={9} fill="#000000" opacity={0.3} /> : null}
      <g transform={`translate(${bx.toFixed(1)} ${by.toFixed(1)}) rotate(${(-8 * bin * (1 - bout)).toFixed(1)})`}><Boot /></g>
      <Ring f={f} at={t.firm} out={t.kick - 18} x={foot[0] - 6} y={FY - 8} r={78} ry={46} color={GOOD} />
      {/* it hits the stop */}
      {f >= t.kick + 7 && f < t.kick + 16 ? <g opacity={1 - (f - t.kick - 7) / 9} stroke={INK} strokeWidth={6} strokeLinecap="round">{[20, 55, 90].map((a) => <path key={a} d={`M ${pt(pol([foot[0] + 6, foot[1] + 4], 44 + (f - t.kick - 7) * 2, a))} L ${pt(pol([foot[0] + 6, foot[1] + 4], 62 + (f - t.kick - 7) * 3, a))}`} />)}</g> : null}
      <Glint f={f} at={t.lamp + 1} x={sw[0] - 2} y={sw[1] + 1} r={40} color="#EFFFF5" />
    </g>
  );
};
