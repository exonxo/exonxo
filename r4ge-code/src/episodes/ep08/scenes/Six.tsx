import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C4, Pill, pk} from '../../../components/edu4/kit';
import {KolkataMeetPoint, MEETPOINT} from '../../../components/env/KolkataMeetPoint';
import {SeriesOutro} from '../../../components/hud/series';
import {BIKE, MotoRider} from '../../../components/moto';
import type {BikePose} from '../../../components/moto/geometry';
import {EASE, ramp} from '../../../lib/anim';
import {Stamp} from './Chat';
import {BIKE8, Focus, FrameSvg, LOOK8, Parked, Place, Stander, bt, mix, useSF, type Act, type Who8} from './common';

/* ---------- 9. Sunday again: five confirmed, five arrived, and a sixth engine ---------- */
/** left to right; the place on the left stays empty until the white Scrambler's rider takes it */
const ORDER6: Who8[] = ['CANCELLER', 'HUNTER', 'CREATOR', 'LATIF', 'CAPTAIN', 'PLAN'];
const X6: Record<string, number> = {CANCELLER: 127, HUNTER: 292, CREATOR: 457, LATIF: 622, CAPTAIN: 787, PLAN: 952};
const y6 = (who: Who8) => 1520 + (ORDER6.indexOf(who) % 2) * 24;
const TALL: Partial<Record<Who8, number>> = {CANCELLER: 1.1, CAPTAIN: 0.95};
/** parked bikes this Sunday, back row first: the front left place is free */
const PARK: [Who8, number, number][] = [['CREATOR', 600, 1268], ['LATIF', -40, 1340], ['CAPTAIN', 380, 1340], ['PLAN', 800, 1340], ['HUNTER', 590, 1462]];
const SLOT = {x: -10, y: 1474};
type Acts = Partial<Record<Who8, Act>>;
const M = bt('six', 'morning'), CO = bt('six', 'count'), C10 = bt('six', 'c10_five'), EN = bt('six', 'engine'), RO = bt('six', 'roll'), GR = bt('six', 'greet'), S4 = bt('six', 's04_started'), PA = bt('six', 'pause'), P8 = bt('six', 'p08_now'),
  HO = bt('six', 'hold'), C11 = bt('six', 'c11_fallin'), FL = bt('six', 'flip'), C12 = bt('six', 'c12_close'), EN2 = bt('six', 'end');
/** sound map: the Scrambler is heard from here, stops rolling at ROLL_STOP, and its engine is switched off at ROLL_OFF (scene-local frames) */
export const SIX = {engine: EN.from, roll: RO.from, stop: RO.from + 50, boot: RO.from + 52, off: RO.from + 66, stamp: CO.from + 4, flipAt: FL.from + 6 + 5 * 11, ticks: [0, 1, 2, 3, 4, 5].map((i) => FL.from + 6 + i * 11)};

/** the rider's leg comes off the peg and the boot goes flat on the road (cm, rear-axle origin) */
const SEAT: BikePose = BIKE.scrambler400x.pose;
const BOOT_DOWN: BikePose = {...SEAT, knee: [57, -51], foot: [61, -3.5]};
const v2 = (a: [number, number], b: [number, number], k: number): [number, number] => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
const poseMix = (a: BikePose, b: BikePose, k: number): BikePose => ({hip: v2(a.hip, b.hip, k), shoulder: v2(a.shoulder, b.shoulder, k), head: v2(a.head, b.head, k), elbow: v2(a.elbow, b.elbow, k), hand: v2(a.hand, b.hand, k), knee: v2(a.knee, b.knee, k), foot: v2(a.foot, b.foot, k)});

const Crew6: React.FC<{f: number; who: Who8[]; acts?: Acts; scrambler?: 'parked' | React.ReactNode; children?: React.ReactNode}> = ({f, who, acts = {}, scrambler, children}) => (
  <KolkataMeetPoint frame={f} light={0.35} noTaxi>
    {PARK.map(([b, x, y]) => <Parked key={b} who={b} f={f} x={x} y={y} s={MEETPOINT.scaleAt(y)} />)}
    {scrambler === 'parked' ? <Parked who="CANCELLER" f={f} x={SLOT.x} y={SLOT.y} s={MEETPOINT.scaleAt(SLOT.y)} /> : scrambler}
    {ORDER6.filter((p) => who.includes(p)).map((p, i) => <Stander key={p} who={p} f={f + i * 7} x={X6[p]} y={y6(p)} s={MEETPOINT.scaleAt(y6(p))} a={acts[p]} />)}
    {children}
  </KolkataMeetPoint>
);
const FIVE: Who8[] = ['HUNTER', 'CREATOR', 'LATIF', 'CAPTAIN', 'PLAN'];
/** a small number over each helmet, right to left: the count ends on the one who did not confirm */
const COUNT_ORDER: Who8[] = ['PLAN', 'CAPTAIN', 'LATIF', 'CREATOR', 'HUNTER', 'CANCELLER'];
const Lineup: React.FC<{f: number; l: number; pulse?: number}> = ({f, l, pulse = 0}) => (
  <Crew6 f={f} who={ORDER6} scrambler="parked" acts={{CANCELLER: {pose: 'handsOnHips', tic: false}, HUNTER: {pose: 'idle', tic: false}, CREATOR: {pose: 'crossed', tic: false}, LATIF: {pose: 'idle', tic: false}, CAPTAIN: {pose: 'handsOnHips', tic: false}, PLAN: {pose: 'crossed', tic: false}}}>
    {COUNT_ORDER.map((who, i) => {
      const s = MEETPOINT.scaleAt(y6(who));
      const k = pk(l, 6 + i * 11, 5) * (1 + 0.18 * pulse);
      return <Pill key={who} x={X6[who]} y={y6(who) - 196 * (TALL[who] ?? 1) * s - 42} t={String(i + 1)} size={54} face="head" bg={i === 5 ? C4.red : C4.ink} k={k} rc={`six-n${i}`} />;
    })}
  </Crew6>
);
/** the last picture without the count, as the outro's backdrop */
export const SixStill: React.FC = () => <Focus s={1.04} px={540} py={1300} cy={1300}><Lineup f={0} l={-100} /></Focus>;

export const Six: React.FC = () => {
  const f = useSF();
  if (f < RO.from) {
    // wide: five in a row, on time, counted; then a sixth engine somewhere to the left
    const heard = f - EN.from;
    const look = (i: number) => -0.9 * ramp(heard, 4 + i * 3, 14 + i * 3, EASE.inOut);
    const proud = ramp(f, C10.from - 6, C10.from + 2, EASE.inOut) * (1 - ramp(heard, 6, 14, EASE.inOut));
    return (
      <AbsoluteFill>
        <Focus s={mix(1.05, 1.1, ramp(f, 0, RO.from, EASE.out))} px={622} py={1300} cy={1240}>
          <Crew6 f={f} who={FIVE} acts={{
            HUNTER: {pose: 'idle', turn: look(0), tic: false, emote: heard >= 8 ? {kind: 'question', at: EN.from + 8 + 18, dur: 30} : undefined}, CREATOR: {pose: 'crossed', turn: look(1), tic: false}, LATIF: {pose: 'idle', turn: look(2), tic: false},
            CAPTAIN: {pose: 'handsOnHips', turn: mix(0.5 * proud, -0.9, ramp(heard, 13, 23, EASE.inOut)), tilt: 3 * proud, tic: false}, PLAN: {pose: 'crossed', turn: mix(-0.6 * proud, -0.9, ramp(heard, 16, 26, EASE.inOut)), tic: false},
          }} />
        </Focus>
        <FrameSvg>
          <Pill x={540} y={336} t="SUNDAY, 6:00 AM" size={66} face="head" bg={C4.ink} k={pk(f, 3, 6) * (1 - ramp(f, CO.from - 4, CO.from))} rc="six-t" />
          <Stamp a="5 CONFIRMED" b="5 ARRIVED" k={pk(f, SIX.stamp, 5)} y={410} />
        </FrameSvg>
      </AbsoluteFill>
    );
  }
  if (f < GR.from) {
    // the white Scrambler rolls in from the left, brakes, stops in the free place; a boot goes down; the engine is switched off
    const l = f - RO.from;
    const k = ramp(l, 0, 50, EASE.out);
    const down = ramp(l, 44, 58, EASE.inOut);
    const dive = 1.6 * Math.sin(Math.PI * ramp(l, 30, 54)) ;
    const up = ramp(l, 60, 72, EASE.inOut);
    const sc = MEETPOINT.scaleAt(SLOT.y);
    const bike = (
      <Place x={mix(-900, SLOT.x, k)} y={SLOT.y} s={sc}>
        <MotoRider {...BIKE8.CANCELLER} look={LOOK8.CANCELLER} frame={f} speed={l < 50 ? 16 * (1 - k) : 0} brakeLight={k > 0.3 && l < 62} headlight={l < 66} lean={dive} pose={poseMix(SEAT, BOOT_DOWN, down)} headTilt={-7 * up} act={{stop: down, gaze: [0.5 * up, 0]}} />
      </Place>
    );
    return (
      <Focus s={mix(1.42, 1.5, ramp(l, 0, RO.len, EASE.out))} px={300} py={1320} cy={1040}>
        <Crew6 f={f} who={FIVE} scrambler={bike} acts={{HUNTER: {pose: 'idle', turn: -0.9, tic: false}, CREATOR: {pose: 'crossed', turn: -0.9, tic: false}, LATIF: {pose: 'idle', turn: -0.9, tic: false}, CAPTAIN: {pose: 'handsOnHips', turn: -0.9, tic: false}, PLAN: {pose: 'crossed', turn: -0.9, tic: false}}} />
      </Focus>
    );
  }
  const CUT = PA.from + 10; // his grin holds a moment into the silence
  if (f < CUT) {
    // off the bike, delighted with himself: a wave, then both palms out
    const ST = S4.from + 8;
    const open = ramp(f, ST, ST + 9, EASE.inOut);
    return (
      <Focus s={mix(1.86, 1.96, ramp(f, GR.from, CUT, EASE.out))} px={215} py={1170} cy={900}>
        <Crew6 f={f} who={ORDER6} scrambler="parked" acts={{CANCELLER: {pose: 'shrug', from: 'wave', k: open, turn: 0.5 * (1 - open), tilt: 4 * open, mood: 'happy', tic: false}, HUNTER: {pose: 'idle', turn: -0.85, tic: false}, CREATOR: {pose: 'crossed', turn: -0.85, tic: false}, LATIF: {turn: -0.85, tic: false}, CAPTAIN: {pose: 'handsOnHips', turn: -0.85, tic: false}, PLAN: {pose: 'crossed', turn: -0.85, tic: false}}} />
      </Focus>
    );
  }
  if (f < C11.from) {
    // the Classic rider: a long look to the left, then at you
    const toCam = ramp(f, P8.from - 12, P8.from - 2, EASE.inOut);
    return (
      <Focus s={mix(2.2, 2.42, ramp(f, CUT, C11.from, EASE.out))} px={X6.PLAN - 44} py={1150} cy={900}>
        <Crew6 f={f} who={ORDER6} scrambler="parked" acts={{CANCELLER: {pose: 'shrug', tic: false}, LATIF: {turn: -0.85, tic: false}, CAPTAIN: {pose: 'handsOnHips', turn: -0.85, tic: false},
          PLAN: {pose: 'crossed', turn: mix(-0.85, 0, toCam), tilt: 3 * toCam, tic: false, emote: f >= P8.end - 4 ? {kind: 'dots', at: P8.end - 4 + 18, dur: 30} : undefined}}} />
      </Focus>
    );
  }
  if (f < FL.from) {
    // the Captain lets him in: an open hand towards the line, not a fist
    const FALL = C11.from + 21, ON = C11.from + 45;
    const arm = ramp(f, FALL - 4, FALL + 6, EASE.inOut) * (1 - ramp(f, ON + 4, ON + 16, EASE.inOut));
    return (
      <Focus s={mix(2.0, 2.1, ramp(f, C11.from, FL.from, EASE.out))} px={X6.CAPTAIN - 30} py={1150} cy={900}>
        <Crew6 f={f} who={ORDER6} scrambler="parked" acts={{CANCELLER: {pose: 'idle', tic: false}, LATIF: {turn: -0.5, tic: false},
          CAPTAIN: {pose: 'point', from: 'handsOnHips', k: arm, turn: mix(-0.8, -0.3, ramp(f, ON, ON + 10, EASE.inOut)), tic: false}, PLAN: {pose: 'crossed', turn: -0.6, pitch: 0.3 * Math.sin(Math.PI * ramp(f, ON + 8, ON + 28)), tic: false}}} />
      </Focus>
    );
  }
  // six helmets counted one by one in a slow pan from the right; the stamp follows the count; then the whole row for the closing line
  const l = f - FL.from;
  const six = f >= SIX.flipAt;
  const HEL = C12.from + 82;
  const pulse = ramp(f, HEL, HEL + 4) * (1 - ramp(f, HEL + 5, HEL + 14));
  const pan = ramp(l, 6, 6 + 5 * 11, (t) => t);
  const out = ramp(f, C12.from - 6, C12.from + 46, EASE.inOut);
  return (
    <AbsoluteFill>
      <Focus s={mix(1.55, 1.04, out)} px={mix(mix(X6.PLAN, X6.CANCELLER, pan), 540, out)} py={mix(1180, 1300, out)} cy={mix(1130, 1300, out)}><Lineup f={f} l={l} pulse={pulse} /></Focus>
      <FrameSvg><Stamp a="5 CONFIRMED" b={six ? '6 ARRIVED' : '5 ARRIVED'} k={six ? pk(f, SIX.flipAt, 5) : 1} y={410} /></FrameSvg>
    </AbsoluteFill>
  );
};

/* ---------- 10. the series outro, with the closing line ---------- */
export const Outro: React.FC = () => <SeriesOutro f={useSF()} lines={["WE DON'T COUNT", 'CONFIRMATIONS.', 'WE COUNT HELMETS.']} backdrop={<SixStill />} />;
