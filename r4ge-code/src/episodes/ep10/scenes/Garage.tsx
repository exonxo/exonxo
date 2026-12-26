import React from 'react';
import type {ArmPose} from '../../../components/characters/RiderFront';
import {T} from '../../../components/edu4/kit';
import {popK} from '../../../components/hud/ep03/common';
import {HOLD} from '../../../components/props/ep09';
import {EASE, ramp} from '../../../lib/anim';
import {GARAGE, GarageSet} from '../kit/GarageSet';
import {ChainSlack, SLACK_BRACKET, TeethAndShock} from '../kit/garage/chassis';
import {BarSweep, BothBrakes, ClutchPull, ThrottleSnap} from '../kit/garage/controls';
import {LightsFront, LightsRear} from '../kit/garage/lights';
import {BigHunter, Ghosts, SpannerBadge, hunterPoint} from '../kit/garage/lineup';
import {FluidLevels, LeakCheck} from '../kit/garage/oil';
import {SideStand} from '../kit/garage/stands';
import {GAUGE_DISPLAY, GaugeOnValve, TreadCheck, VALVE_TIP} from '../kit/garage/tyres';
import {Board, Callout, Chip, GOOD, Header, INK, Letters, PANEL, Panel, RED, Ring, SPOT, TickList, type TileState} from '../kit/garage/ui';
import {FrameSvg, Parked, Stander, bt, useSF, w} from './common';

/**
 * Scene 2, the garage: T-CLOCS (1376 frames).
 *   0     the Classic rider takes the cloth out of Newbie's polishing hand: "looking clean and being ready are two different things"
 *   158   the board: the Hunter with three grey outlines of other kinds of bike, and the six letters over all of them
 *   250   the letters go to the left edge; a panel opens out of the Hunter's front wheel
 *   264   T, C, L, O, C, S: one or two close-ups per letter in the panel, three tick items under it, the bike's small map in the header
 *   1172  the panel closes into the Hunter; six green ticks; one goes red (a loose bolt) and is put right
 *   1259  the garage again: the cloth goes back, Newbie nods
 * Every reveal hangs on a spoken word (w) or a beat (bt); nothing here is a bare frame number except small offsets.
 */
const G = 'garage' as const;
const wd = (id: string, p: string, a = 0) => w(G, id, p, a);
const B = {
  pol: bt(G, 'polish'), p04: bt(G, 'p04_clean'), c01: bt(G, 'c01_tclocs'), let: bt(G, 'letters'),
  T: bt(G, 'c02_tyres'), dT: bt(G, 'doneT'), C: bt(G, 'c03_controls'), dC: bt(G, 'doneC'), L: bt(G, 'c04_lights'), dL: bt(G, 'doneL'),
  O: bt(G, 'c05_oil'), dO: bt(G, 'doneO'), H: bt(G, 'c06_chassis'), dH: bt(G, 'doneH'), S: bt(G, 'c07_stands'), dS: bt(G, 'doneS'),
  c08: bt(G, 'c08_defect'), tk: bt(G, 'ticks'), p05: bt(G, 'p05_patience'), hb: bt(G, 'handback'),
};

/* ---- the opening and the ending in the garage */
const TAKE = B.p04.from - 5; // the cloth changes hands just before he speaks
const GIVE = B.hb.from + 4; // and goes back
/* ---- the board */
const SLOTS = wd('c01_tclocs', 'SAME'), STAMP = wd('c01_tclocs', 'T-CLOCS');
const stampAt = (i: number) => STAMP + Math.round(i * 3.6);
const OPEN = B.let.from + 1, CLOSE = B.c08.from - 9; // the panel closes in the last nine frames before "found a defect?"
const BAD = 4, DEFECT = wd('c08_defect', 'DEFECT'), FIX = wd('c08_defect', 'FIX'), FIXED = FIX + 9;
/* ---- T */
const T_SEAT = wd('c02_tyres', 'PRESSURE'), T_LOOK = wd('c02_tyres', 'LOOK') - 3;
const T1 = {from: B.T.from, seat: T_SEAT, cold: wd('c02_tyres', 'COLD'), away: T_LOOK - 24, glint: T_LOOK - 20};
const T2 = {from: T_LOOK, bar: T_LOOK + 3, cut: wd('c02_tyres', 'CUTS'), crack: wd('c02_tyres', 'CRACKS'), bulge: wd('c02_tyres', 'BULGES')};
/* ---- C */
const C_THR = wd('c03_controls', 'THROTTLE'), C_SNAP = wd('c03_controls', 'SNAPS'), C_CLU = wd('c03_controls', 'CLUTCH'), C_SMO = wd('c03_controls', 'SMOOTH'), C_AND = wd('c03_controls', 'AND'), C_BOTH = wd('c03_controls', 'BOTH'), C_RESP = wd('c03_controls', 'RESPOND');
const C0 = {from: B.C.from, horn: B.C.from + 22};
const C1 = {from: C_THR - 4, twist: C_THR, go: C_SNAP + 1};
const C2 = {from: C_CLU - 7, pull: C_CLU, out: C_SMO - 2};
const C3 = {from: C_AND - 8, lever: C_BOTH - 4, pedal: C_RESP - 9};
/* ---- L */
const L_TAIL = wd('c04_lights', 'TAIL') - 3;
const L1 = {from: B.L.from, head: wd('c04_lights', 'HEADLIGHT'), ind: wd('c04_lights', 'INDICATORS')};
const L2 = {from: L_TAIL, tail: L_TAIL + 4, lever: wd('c04_lights', 'BRAKE') + 6, pedal: wd('c04_lights', 'EACH') - 1, mirrors: B.dL.from - 3};
/* ---- O */
const O_LOOK = wd('c05_oil', 'LOOK') - 4;
const O1 = {from: B.O.from, brake: wd('c05_oil', 'BRAKE'), way: wd('c05_oil', 'THE'), manual: wd('c05_oil', 'MANUAL')};
const O2 = {from: O_LOOK, leak: wd('c05_oil', 'LEAKS') - 4};
/* ---- C (chassis) */
const H_SPR = wd('c06_chassis', 'SPROCKETS') - 3;
const H1 = {from: B.H.from, touch: wd('c06_chassis', 'TENSIONED') - 4, lift: wd('c06_chassis', 'TENSIONED'), lube: wd('c06_chassis', 'LUBRICATED') + 2};
const H2 = {from: H_SPR, press: wd('c06_chassis', 'SUSPENSION'), bolts: B.dH.from};
/* ---- S */
const S1 = {from: B.S.from, nudge: wd('c07_stands', 'HOLD') - 4, firm: wd('c07_stands', 'FIRM') - 2, kick: wd('c07_stands', 'SPRING'), lamp: wd('c07_stands', 'BACK') + 2};

/** the three tick items of each letter, with the frame each is ticked */
const ITEMS = [
  [{t: 'PRESSURE', at: T_SEAT + 34}, {t: 'WHEELS', at: T_LOOK - 8}, {t: 'TREAD AND SIDEWALLS', at: T2.bulge + 10}],
  [{t: 'STEERING, HORN', at: C0.horn + 5}, {t: 'THROTTLE', at: C1.go + 10}, {t: 'CLUTCH, BRAKES', at: C3.pedal + 10}],
  [{t: 'ALL LIGHTS', at: L2.tail + 10}, {t: 'BRAKE LIGHT, BOTH BRAKES', at: L2.pedal + 12}, {t: 'MIRRORS, BATTERY, WIRING', at: L2.mirrors + 6}],
  [{t: 'ENGINE OIL', at: O1.from + 18}, {t: 'BRAKE FLUID', at: O1.brake + 16}, {t: 'NO LEAKS', at: O2.leak + 12}],
  [{t: 'CHAIN, SPROCKETS', at: H2.from + 16}, {t: 'SUSPENSION', at: H2.press + 16}, {t: 'MOUNTS, BOLTS', at: H2.bolts + 6}],
  [{t: 'HOLDS FIRM', at: S1.firm + 6}, {t: 'SPRING', at: S1.kick + 9}, {t: 'SWITCH', at: S1.lamp + 5}],
] as const;
/** each letter: when it starts, and when its tile turns green (in its "done" beat, and never before its last item is ticked) */
const LET = [[B.T, B.dT], [B.C, B.dC], [B.L, B.dL], [B.O, B.dO], [B.H, B.dH], [B.S, B.dS]].map(([b, d], i) => ({from: b.from, done: Math.max(d.from, ITEMS[i][2].at + 5)}));

/** Sound cues, local frames. */
export const CUES_GARAGE: {at: number; kind: string}[] = [
  {at: 3, kind: 'cloth'}, {at: 13, kind: 'cloth'}, {at: TAKE, kind: 'cloth'},
  ...[0, 1, 2, 3, 4, 5].map((i) => ({at: stampAt(i), kind: 'click'})),
  {at: OPEN + 2, kind: 'whoosh'},
  {at: T1.seat, kind: 'gauge'},
  {at: C0.horn, kind: 'horn'}, {at: C1.go + 6, kind: 'snap'}, {at: C2.pull, kind: 'lever'}, {at: C3.lever, kind: 'lever'}, {at: C3.pedal, kind: 'click'},
  {at: L1.head, kind: 'click'}, {at: L1.ind - 1, kind: 'click'}, {at: L1.ind + 11, kind: 'click'}, {at: L2.lever, kind: 'lever'}, {at: L2.pedal, kind: 'click'},
  {at: O2.from + 12, kind: 'drip'}, {at: O2.from + 30, kind: 'drip'},
  {at: H1.lift, kind: 'chain'}, {at: H1.lift + 16, kind: 'chain'}, {at: H2.press, kind: 'squeak'},
  {at: S1.kick, kind: 'boot'}, {at: S1.kick + 7, kind: 'spring'}, {at: S1.lamp, kind: 'click'},
  ...ITEMS.flatMap((row) => row.map((it) => ({at: it.at, kind: 'tick'}))),
  ...LET.map((l) => ({at: l.done, kind: 'done'})),
  {at: CLOSE + 1, kind: 'whoosh'},
  {at: DEFECT, kind: 'alert'}, {at: FIX, kind: 'spanner'}, {at: FIXED, kind: 'done'},
  {at: GIVE, kind: 'cloth'},
].sort((a, b) => a.at - b.at);

/* ================================================================== the garage, wide */
type Key = readonly [number, ArmPose, number?, number?];
/** arm poses over time: [frame, pose, frames it takes (10), how far (1)] */
const seq = (f: number, first: ArmPose, keys: readonly Key[]) => {
  let from: ArmPose = first, to: ArmPose = first, k = 1;
  for (const [at, p, dur = 10, amp = 1] of keys) {
    if (f <= at) continue;
    const u = ramp(f, at, at + dur, EASE.inOut);
    if (p === to) k = k + (amp - k) * u;
    else if (p === from) k = k + (1 - amp - k) * u;
    else { if (k > 0.5) from = to; to = p; k = amp * u; }
  }
  return {pose: to, from, k};
};
const tl = (f: number, keys: readonly (readonly [number, number])[]) => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) return keys[i - 1][1] + (keys[i][1] - keys[i - 1][1]) * ramp(f, keys[i - 1][0], keys[i][0], EASE.inOut);
  return keys[keys.length - 1][1];
};
const K = GARAGE.pxPerCm;
const BIKE_X = 230, RY = GARAGE.floorY - 16; // the riders stand on the far side of the bike
const NX = 396, PX = 802;
const TANK: readonly [number, number] = [578, 784]; // top of the tank, where he polishes
const SHOW: readonly [number, number] = [600, 682]; // where the Classic rider holds the cloth up, between them
const PASS: readonly [number, number] = [620, 646]; // just over Newbie's open palm, where it goes back
const cm = (p: readonly [number, number], ox: number): [number, number] => [(p[0] - ox) / K, (p[1] - RY) / K];
const mixP = (a: readonly [number, number], b: readonly [number, number], k: number): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const Wide: React.FC<{f: number}> = ({f}) => {
  const end = f >= B.p05.from;
  const P4 = (p: string) => wd('p04_clean', p), P5 = (p: string) => wd('p05_patience', p);
  /* Newbie: polishing; the cloth is taken; he asks, looks at his bike, and takes the point */
  const ph = Math.min(f, TAKE - 3) * 0.33;
  const nb = end ? seq(f, 'idle', [[P5('PATIENCE') - 4, 'offer', 12]]) : seq(f, 'wipe', [[TAKE - 3, 'shrug', 10, 0.75], [P4('AND') - 2, 'idle', 12], [P4('ARE') - 4, 'scolded', 12, 0.8]]);
  const nTurn = end ? tl(f, [[B.p05.from, 0.5], [P5('BIKE') - 2, 0.5], [P5('BIKE') + 8, 0.1], [P5('DECIDES') - 4, 0.1], [P5('DECIDES') + 6, 0.5]]) : tl(f, [[TAKE - 2, 0], [TAKE + 8, 0.55], [P4('BEING') - 2, 0.55], [P4('BEING') + 8, 0.12], [P4('ARE') - 6, 0.12], [P4('ARE') + 4, 0.5]]);
  const nod = end && f > GIVE + 3 && f < GIVE + 21 ? 0.3 * Math.abs(Math.sin(((f - GIVE - 3) / 9) * Math.PI)) : 0;
  const nPitch = end ? tl(f, [[P5('BIKE') - 2, 0], [P5('BIKE') + 8, 0.3], [P5('DECIDES') - 4, 0.3], [P5('DECIDES') + 6, 0]]) + nod : tl(f, [[TAKE - 2, 0], [TAKE + 8, -0.12], [P4('BEING') - 2, -0.12], [P4('BEING') + 8, 0.3], [P4('ARE') - 6, 0.3], [P4('ARE') + 4, 0]]);
  const nEmote = end ? (f >= GIVE + 2 ? {kind: 'sparkle' as const, at: GIVE + 2, dur: 20} : {kind: 'sweat' as const, at: P5('DECIDES'), dur: 36}) : f < P4('ARE') ? {kind: 'question' as const, at: TAKE + 4, dur: 34} : {kind: 'sweat' as const, at: P4('TWO'), dur: 34};
  const tank = cm([TANK[0] + 15 * Math.cos(ph), TANK[1] + 4 * Math.sin(ph)], NX);
  const nReach = end ? undefined : {b: {to: tank, k: 1 - ramp(f, TAKE + 1, TAKE + 12, EASE.inOut), hand: 'flat' as const, habs: -62}};
  /* the Classic rider: arms crossed, reaches in, lifts the cloth away and holds it up; at the end he puts it back in Newbie's palm */
  const pl = end ? seq(f, 'offer', [[GIVE + 6, 'crossed', 12]]) : seq(f, 'crossed', [[TAKE - 16, 'offer', 12]]);
  const shake = !end && f > P4('TWO') - 2 && f < P4('THINGS') + 14 ? 0.2 * Math.sin(((f - P4('TWO') + 2) / 11) * Math.PI * 2) : 0;
  const pTurn = end ? tl(f, [[B.p05.from, -0.5], [P5('BIKE') - 4, -0.5], [P5('BIKE') + 6, -0.15], [P5('BEFORE') + 6, -0.15], [P5('IT') + 4, -0.5]]) : tl(f, [[0, -0.5], [P4('BEING') - 4, -0.5], [P4('BEING') + 6, -0.12], [P4('ARE') - 6, -0.12], [P4('ARE') + 4, -0.5]]) + shake;
  const pPitch = end ? tl(f, [[P5('BIKE') - 4, 0.05], [P5('BIKE') + 6, 0.32], [P5('BEFORE') + 6, 0.32], [P5('IT') + 4, 0.05], [GIVE + 8, 0.05], [GIVE + 13, 0.3], [GIVE + 19, 0.05]]) : tl(f, [[0, 0.1], [P4('BEING') - 4, 0.05], [P4('BEING') + 6, 0.32], [P4('ARE') - 6, 0.32], [P4('ARE') + 4, 0.05]]);
  // his hand: to Newbie's hand on the tank, up and away with the cloth; a small lift on "clean", a dip toward the bike on "ready"
  const lift = end ? 0 : -18 * ramp(f, P4('LOOKING'), P4('CLEAN'), EASE.inOut) * (1 - ramp(f, P4('AND') - 2, P4('BEING'), EASE.inOut)) + 26 * ramp(f, P4('BEING'), P4('READY'), EASE.inOut) * (1 - ramp(f, P4('ARE') - 4, P4('ARE') + 8, EASE.inOut));
  const hand = end ? mixP(SHOW, PASS, ramp(f, P5('PATIENCE') - 2, GIVE - 2, EASE.inOut)) : mixP([TANK[0] + 24, TANK[1] - 18], [SHOW[0], SHOW[1] + lift], ramp(f, TAKE + 1, TAKE + 13, EASE.inOut));
  const pk = end ? 1 - ramp(f, GIVE + 2, GIVE + 12, EASE.inOut) : ramp(f, TAKE - 12, TAKE, EASE.inOut);
  const hasCloth = end ? f < GIVE : f >= TAKE;
  return (
    <GarageSet f={f}>
      <FrameSvg>
        <Stander who="HUNTER" f={f} x={NX} y={RY} s={K} a={{pose: nb.pose, from: nb.from, k: nb.k, turn: nTurn, pitch: nPitch, emote: nEmote, tic: false}}
          more={{reach: nReach, energy: !end && f < TAKE - 3 ? 1 : 0, propAt: 0.25, hold: end && f >= GIVE ? {main: HOLD.cloth()} : undefined}} />
        <Stander who="PLAN" f={f} x={PX} y={RY} s={K} a={{pose: pl.pose, from: pl.from, k: pl.k, turn: pTurn, pitch: pPitch, tic: false}}
          more={{poseFlip: true, hold: hasCloth ? {main: HOLD.clothHanging(f)} : undefined, reach: {a: {to: cm(hand, PX), k: pk}}, energy: 0, propAt: 0.5}} />
        <Parked who="HUNTER" f={f} x={BIKE_X} y={GARAGE.floorY} s={K} />
      </FrameSvg>
    </GarageSet>
  );
};

/* ================================================================== the board */
const Check: React.FC<{f: number}> = ({f}) => {
  const inK = ramp(f, OPEN, OPEN + 12, EASE.inOut), outK = ramp(f, CLOSE, CLOSE + 9, EASE.inOut);
  const col = inK * (1 - outK); // 0 = letters in a row over the bikes, 1 = in the column
  const checking = f >= B.T.from && f < CLOSE;
  const cur = LET.reduce((n, l, i) => (f >= l.from ? i : n), 0);
  const bad = f >= DEFECT && f < FIXED;
  const state = (i: number): TileState => {
    if (f < B.T.from) return f >= stampAt(i) ? 'idle' : 'slot';
    if (i === BAD && bad) return 'bad';
    return f >= LET[i].done ? 'done' : i === cur ? 'now' : 'idle';
  };
  let shot: React.ReactNode = null, extra: React.ReactNode = null, head: React.ReactNode = null;
  const fs = Math.max(f, B.T.from); // the first close-up is already there while the panel opens
  const closing = f >= CLOSE;
  const hd = (i: number, spots: React.ComponentProps<typeof Header>['spots']) => <Header f={f} i={i} at={LET[i].from} spots={spots} map={checking} out={i === 5 ? CLOSE - 2 : undefined} />;
  if (cur === 0) {
    shot = fs < T_LOOK ? <GaugeOnValve f={fs} t={T1} /> : <TreadCheck f={f} t={T2} />;
    // the label points at the gauge's display, and at the valve once the gauge is off it
    const offK = ramp(f, T1.away, T1.away + 12, EASE.inOut);
    const tTo: [number, number] = [PANEL.x + GAUGE_DISPLAY[0] + 44 + (VALVE_TIP[0] - GAUGE_DISPLAY[0] - 44) * offK, PANEL.y + GAUGE_DISPLAY[1] + 4 + (VALVE_TIP[1] - GAUGE_DISPLAY[1] - 4) * offK];
    extra = f >= B.T.from && f < T_LOOK ? <Callout f={f} at={T_SEAT + 8} x={PANEL.x + 600} y={PANEL.y + 336} t="SEE YOUR MANUAL" to={tTo} rc="t-manual" /> : null;
    head = hd(0, [[B.T.from, 'frontWheel']]);
  } else if (cur === 1) {
    shot = f < C1.from ? <BarSweep f={f} t={C0} /> : f < C2.from ? <ThrottleSnap f={f} t={C1} /> : f < C3.from ? <ClutchPull f={f} t={C2} /> : <BothBrakes f={f} t={C3} />;
    extra = <Chip f={f} at={C3.from + 2} lines={['FEELS WRONG?', 'SERVICE FIRST.']} kind="bad" rc="c-note" />;
    head = hd(1, [[B.C.from, 'bar'], [C3.pedal - 4, 'pedal']]);
  } else if (cur === 2) {
    shot = f < L2.from ? <LightsFront f={f} t={L1} /> : <LightsRear f={f} t={L2} />;
    head = hd(2, [[B.L.from, 'lampFront'], [L2.from, 'lampRear']]);
  } else if (cur === 3) {
    shot = f < O2.from ? <FluidLevels f={f} t={O1} /> : <LeakCheck f={f} t={O2} />;
    extra = <Chip f={f} at={B.O.from + 3} lines={['LIQUID-COOLED?', 'CHECK COOLANT TOO.']} kind="note" rc="o-note" />;
    head = hd(3, [[B.O.from, 'engine'], [O1.brake - 2, 'brakeRes'], [O2.from, 'under']]);
  } else if (cur === 4) {
    shot = f < H2.from ? <ChainSlack f={f} t={H1} /> : <TeethAndShock f={f} t={H2} />;
    // the brief: never a finger near a moving chain. This one is still, and the picture says so (added by the lead)
    extra = f < H2.from ? <g><Callout f={f} at={B.H.from + 4} x={PANEL.x + 150} y={PANEL.y + 54} t="ENGINE OFF" bg="#C8281E" rc="h-off" /><Callout f={f} at={H1.lift + 3} x={PANEL.x + 590} y={PANEL.y + 560} t="SEE YOUR MANUAL" to={[PANEL.x + SLACK_BRACKET[0] + 26, PANEL.y + SLACK_BRACKET[1] + 30]} rc="h-manual" /></g> : null;
    head = hd(4, [[B.H.from, 'chain'], [H2.from, 'sprocket'], [H2.press - 4, 'shock']]);
  } else {
    shot = <SideStand f={f} t={S1} />;
    head = hd(5, [[B.S.from, 'stand']]);
  }
  const grow = closing ? 1 - ramp(f, CLOSE, CLOSE + 8, EASE.inOut) : ramp(f, OPEN + 2, B.T.from, EASE.inOut);
  const hk = closing ? 1 - outK : inK; // the Hunter: 0 = large, 1 = the map in the header
  const origin = hunterPoint(hk, closing ? SPOT.stand : SPOT.frontWheel);
  const after = f >= B.c08.from;
  const axle = hunterPoint(0, [0, -31]);
  return (
    <Board>
      <FrameSvg>
        {f < B.T.from ? <Ghosts f={f} at={B.c01.from + 2} out={B.let.from - 1} /> : after ? <Ghosts f={f} at={B.c08.from + 2} out={B.tk.from - 6} /> : null}
        {!checking ? <BigHunter k={hk} /> : null}
        {f >= B.T.from - 1 ? head : null}
        <Letters f={f} col={col} state={state} popAt={(i) => SLOTS + i * 2} letterAt={stampAt} tickAt={(i) => (i === BAD && f >= FIXED ? FIXED : LET[i].done)} nowAt={(i) => LET[i].from} />
        {f >= OPEN + 2 && f < B.c08.from ? <Panel grow={grow} from={origin}>{shot}</Panel> : null}
        {checking ? extra : null}
        {f >= B.T.from && f < B.c08.from ? <g opacity={closing ? 1 - ramp(f, CLOSE, CLOSE + 4) : 1}><TickList f={f} id={`i${cur}`} from={LET[cur].from} items={ITEMS[cur]} /></g> : null}
        {after ? (
          <g>
            <T x={540} y={478} t="THIS DOES NOT REPLACE SERVICING." size={38} face="label" fill={INK} rc="c08-service" k={ramp(f, B.c08.from + 2, B.c08.from + 8, EASE.out)} rise={10} />
            {/* one of the six is not right: a loose bolt at the rear axle. It is put right before the ride. */}
            <Ring f={f} at={DEFECT} out={FIXED - 2} x={axle[0]} y={axle[1]} r={62} color={RED} />
            <Ring f={f} at={FIXED} x={axle[0]} y={axle[1]} r={62} color={GOOD} />
            <SpannerBadge k={popK(f, FIX, 8)} x={axle[0] - 96} y={axle[1] - 86} />
          </g>
        ) : null}
      </FrameSvg>
    </Board>
  );
};

export const GarageScene: React.FC = () => {
  const f = useSF();
  return f < B.c01.from || f >= B.p05.from ? <Wide f={f} /> : <Check f={f} />;
};
