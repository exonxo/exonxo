import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {ArmPose} from '../../../../components/characters';
import {pk} from '../../../../components/edu4/kit';
import {ScenicStop} from '../../../../components/env/ScenicStop';
import {EASE, ramp} from '../../../../lib/anim';
import {Focus, FrameSvg, Place, Stander, bt, mix, useSF, type Act} from '../../scenes/common';
import {LoadedHunter} from '../luggage';
import {PhoneCallout} from '../prep/RouteCard';
import {StallCall} from './call';
import {Stand} from './sceneRest';
import {HomeGlyph, LODGE, Lodge, MessageCard} from './sets';

/** The pose of a standing rider at frame f from a list of [frame, pose] keys: each change takes `len` frames. */
export const actAt = (f: number, keys: [number, ArmPose][], len = 9): Act => {
  let i = 0;
  while (i + 1 < keys.length && f >= keys[i + 1][0]) i++;
  return i === 0 ? {pose: keys[0][1]} : {pose: keys[i][1], from: keys[i - 1][1], k: ramp(f, keys[i][0], keys[i][0] + len, EASE.inOut)};
};
/** a short nod: 0..1..0 */
export const nodAt = (f: number, at: number, len = 12) => Math.sin(Math.PI * ramp(f, at, at + len, (x) => x));
/** a chain through the front wheel, for the night (bike cm) */
export const WheelLock: React.FC = () => (
  <g>
    <path d="M 150 -8 C 140 -30 150 -50 166 -52 C 184 -50 192 -28 180 -6" fill="none" stroke="#0D0D0D" strokeWidth={5.4} strokeLinecap="round" /><path d="M 150 -8 C 140 -30 150 -50 166 -52 C 184 -50 192 -28 180 -6" fill="none" stroke="#F2C21A" strokeWidth={3.2} strokeLinecap="round" strokeDasharray="5 2.2" />
    <rect x={158} y={-11} width={15} height={11} rx={2.4} fill="#F2C21A" stroke="#0D0D0D" strokeWidth={0.95} /><circle cx={165.5} cy={-5.5} r={1.6} fill="#0D0D0D" />
  </g>
);

const SC = 'night' as const;
export const NT = (() => {
  const h04 = bt(SC, 'h04_night'), p08 = bt(SC, 'p08_record'), grin = bt(SC, 'grin'), c17 = bt(SC, 'c17_stop');
  return {h04, p08, grin, card: 12, cardOut: h04.end + 2, inset: h04.end + 9, insetOut: grin.from, lodge: c17.from, msg: c17.from + 41, end: bt(SC, 'lodge').end};
})();

/** the planned stop by the river, late in the day: the Hunter on its stand, Newbie beside its front wheel with his phone */
const BK = {x: 380, y: 1400, s: 2.35}, NB = {x: 380 + 128 * 2.35, y: 1428, s: 2.42};
const Riverside: React.FC<{f: number}> = ({f}) => {
  const a = actAt(f, [[0, 'idle'], [2, 'pocket'], [10, 'phone'], [NT.grin.from + 3, 'pocket'], [NT.grin.from + 10, 'idle']], 8);
  const talk = f >= NT.h04.from && f < NT.h04.end ? Math.sin(f * 0.6) * 0.05 : 0;
  const nod = nodAt(f, NT.grin.from - 2, 12);
  // where the phone is on screen (the set is zoomed ZR about his feet)
  const ZR = 1.4, CYR = 1300;
  const px = 540 + (NB.x - 540) * ZR + 14, py = CYR - 136 * NB.s * ZR * 0.95;
  return (
    <AbsoluteFill>
      <Focus s={ZR} px={540} py={NB.y} cy={CYR}>
        <ScenicStop frame={f} />
        <FrameSvg>
          <Place x={BK.x} y={BK.y} s={BK.s}><Stand k={1} /><LoadedHunter look={null} frame={f} speed={0} /></Place>
          <Stander who="HUNTER" f={f} x={NB.x} y={NB.y} s={NB.s} a={{...a, pitch: (a.pose === 'phone' ? 0 : 0.1) + talk + nod * 0.3, mood: 'neutral'}} more={{propAt: f < 60 ? 0.12 : 0.88}} />
        </FrameSvg>
      </Focus>
      <FrameSvg>
        <PhoneCallout x={100} y={282} w={410} px={px} py={py} k={pk(f, NT.card, 9)} route={mix(0.2, 0.52, ramp(f, NT.card + 4, NT.card + 26))} fade={ramp(f, NT.cardOut, NT.cardOut + 6)} rc="night-route" />
      </FrameSvg>
      <StallCall f={f} x={72} k={pk(f, NT.inset, 9) * (1 - ramp(f, NT.insetOut - 2, NT.insetOut + 5))} dusk talk={f >= NT.p08.from && f < NT.p08.end} />
    </AbsoluteFill>
  );
};

/** the lodge: the Hunter locked in the yard, the gate shut, one message home */
const LB = {x: 262, y: LODGE.groundY, s: 2.75}, LN = {x: 900, y: LODGE.groundY + 30, s: 2.85};
const LodgeNight: React.FC<{f: number}> = ({f}) => {
  const t = f - NT.lodge;
  const a = actAt(f, [[NT.lodge, 'idle'], [NT.lodge + 14, 'pocket'], [NT.lodge + 23, 'phone']], 9);
  return (
    <AbsoluteFill>
      <Lodge frame={f} time="dusk">
        <Place x={LB.x} y={LB.y} s={LB.s}><Stand k={1} /><LoadedHunter look={null} frame={f} speed={0} /><WheelLock /></Place>
        <Stander who="HUNTER" f={f} x={LN.x} y={LN.y} s={LN.s} a={{...a, turn: mix(-0.5, 0, ramp(t, 8, 18)), mood: 'neutral'}} more={{propAt: 0.12}} />
      </Lodge>
      <FrameSvg>
        <MessageCard x={110} y={300} w={860} k={pk(f, NT.msg, 9)} who="FAMILY" icon={<HomeGlyph />} lines={['STOPPED FOR THE NIGHT.']} out px={LN.x} py={LN.y - 136 * LN.s * 0.95} rc="night-msg" />
      </FrameSvg>
    </AbsoluteFill>
  );
};

export const NightShots: React.FC = () => {
  const f = useSF();
  return <AbsoluteFill style={{background: '#1B2452'}}>{f < NT.lodge ? <Riverside f={f} /> : <LodgeNight f={f} />}</AbsoluteFill>;
};
