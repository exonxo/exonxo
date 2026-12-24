import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {RiderFront} from '../../../components/characters';
import {priyaAmused, priyaListening, priyaNoticed} from '../../../components/characters/v3/Ep09PriyaActing';
import {C4, Pill, pk} from '../../../components/edu4/kit';
import {KolkataMeetPoint, MEETPOINT} from '../../../components/env/KolkataMeetPoint';
import {BIKE, MotoRider, Motorcycle} from '../../../components/moto';
import type {BikePose} from '../../../components/moto/geometry';
import {CameraSide, HOLD, Tripod} from '../../../components/props/ep09';
import {EASE, ramp} from '../../../lib/anim';
import {BIKE9, LOOK9, ORDER, type Who9} from '../cast';
import {ProfileCard} from '../ui';
import {TitleCard} from './Chat';
import {Focus, FrameSvg, Parked, Place, Stander, bt, mix, useSF, w, type Act} from './common';

/**
 * Ep09 scenes 1b to 4 at the Kolkata meetup point: 5:30 AM, the arrival, the "special connection", the expert.
 *
 * One world for all four. The six bikes stand in one angled line at the far kerb, facing right, leader first
 * (index = riding order: Captain, Priya, R15 rider, Creator, Latif, Classic). The riders stand on the near side of
 * the road. The camera is `Focus` on that world; the detail shots are the same world seen through a wide strip.
 */
type RF = React.ComponentProps<typeof RiderFront>;
type Pt = {x: number; y: number};
type Person = Pt & {who: Who9; a?: Act; more?: Partial<RF>; ph?: number};
type Item = {y: number; key: string; node: React.ReactNode};
const sc = MEETPOINT.scaleAt;

/** parked slots (rear-axle ground point), far end first */
const LINE: Pt[] = [800, 570, 350, 235, 120, 5].map((x, i) => ({x, y: 1290 + i * 22}));
const SLOT = (who: Who9) => LINE[ORDER.indexOf(who)];
const PH: Record<Who9, number> = {CAPTAIN: 0, PRIYA: 11, CHAPRII: 5, CREATOR: 17, LATIF: 23, PLAN: 31};
/** where each of them stands (ground point between the boots) */
const MARK: Record<Who9, Pt> = {CAPTAIN: {x: 92, y: 1468}, PLAN: {x: 200, y: 1520}, LATIF: {x: 345, y: 1466}, CREATOR: {x: 505, y: 1474}, CHAPRII: {x: 640, y: 1446}, PRIYA: {x: 958, y: 1480}};
const TRIPOD: Pt = {x: 425, y: 1498};
/** the R15 rider polishing the nose of his own bike before she comes */
const POLISH: Pt = {x: 718, y: 1420};
/** top of a rider's helmet in set pixels */
const head = (p: Pt, h = 176): Pt => ({x: p.x, y: p.y - h * sc(p.y)});

/** her R15 on its side stand */
const HerBike: React.FC<{f: number; at?: Pt}> = ({f, at = LINE[1]}) => (
  <Place x={at.x} y={at.y} s={sc(at.y)}><Motorcycle {...BIKE9.PRIYA} frame={f} speed={0} headlight={false} stand /></Place>
);

type WorldProps = {
  f: number;
  light?: number;
  /** parked bikes to draw (default: the five that are there before she comes) */
  bikes?: Who9[];
  /** her bike: parked in its slot, or rolling at a point */
  her?: 'parked' | {x: number; y: number; speed: number; brake?: boolean} | null;
  people?: Person[];
  tripod?: boolean;
  /** shift the three nearest bikes sideways (a closer camera position shows more of the R15 rider's bike) */
  shift?: number;
  items?: Item[];
  /** drawn over everything, in set pixels (emotion marks) */
  top?: React.ReactNode;
};
const MEN: Who9[] = ['CAPTAIN', 'CHAPRII', 'CREATOR', 'LATIF', 'PLAN'];
const WATCH: Who9[] = ['CAPTAIN', 'PLAN'];
const THREE: Who9[] = ['CHAPRII', 'CREATOR', 'LATIF'];
const World: React.FC<WorldProps> = ({f, light = 0.15, bikes = MEN, her = null, people = [], tripod, shift = 0, items = [], top}) => {
  const all: Item[] = [...items];
  for (const b of bikes) {
    const i = ORDER.indexOf(b), s = LINE[i], x = s.x + (i >= 3 ? shift : 0);
    all.push({y: s.y, key: `b-${b}`, node: <Parked who={b} f={f} x={x} y={s.y} s={sc(s.y)} />});
  }
  if (her === 'parked') all.push({y: LINE[1].y, key: 'her', node: <HerBike f={f} />});
  else if (her) all.push({y: her.y, key: 'her', node: <Place x={her.x} y={her.y} s={sc(her.y)}><RidingHer f={f} speed={her.speed} brake={her.brake} /></Place>});
  if (tripod) all.push({y: TRIPOD.y, key: 'tripod', node: <Place x={TRIPOD.x} y={TRIPOD.y} s={sc(TRIPOD.y)}><Tripod state="open" shadow mount={<g transform="scale(-1 1)"><CameraSide lens="zoom" /></g>} /></Place>});
  for (const p of people) {
    const ph = p.ph ?? PH[p.who];
    const a = p.a?.emote ? {...p.a, emote: {...p.a.emote, at: p.a.emote.at + ph}} : p.a;
    all.push({y: p.y, key: `p-${p.who}`, node: <Stander who={p.who} f={f + ph} x={p.x} y={p.y} s={sc(p.y)} a={a} more={p.more} />});
  }
  all.sort((p, q) => p.y - q.y);
  return (
    <KolkataMeetPoint frame={f} light={light} noTaxi>
      {all.map((it) => <React.Fragment key={it.key}>{it.node}</React.Fragment>)}
      {top}
    </KolkataMeetPoint>
  );
};
const RidingHer: React.FC<{f: number; speed: number; brake?: boolean}> = ({f, speed, brake}) => <MotoRider {...BIKE9.PRIYA} look={LOOK9.PRIYA} frame={f} speed={speed} headlight brakeLight={brake} />;

/* ---------- small original marks (the stock emotes have no heart and no speech mark) ---------- */
const INK = '#161516';
/** a heart that pops beside a helmet and drifts up */
const Heart: React.FC<{f: number; at: number; x: number; y: number; s?: number; dur?: number}> = ({f, at, x, y, s = 1, dur = 44}) => {
  const t = f - at;
  if (t < 0 || t >= dur) return null;
  const k = Math.min(1, pk(t, 0, 5)) * (1 - ramp(t, dur - 8, dur));
  return (
    <g transform={`translate(${(x + Math.sin(t / 7) * 6).toFixed(1)} ${(y - t * 1.5).toFixed(1)}) scale(${(k * s * (1 + 0.08 * Math.sin(t * 0.7))).toFixed(3)}) rotate(-10)`} opacity={Math.min(1, k * 1.5)}>
      <path d="M 0 22 C -38 -6 -28 -32 -11 -32 C -4 -32 0 -26 0 -20 C 0 -26 4 -32 11 -32 C 28 -32 38 -6 0 22 Z" fill="#FF4F86" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M -17 -22 C -22 -18 -22 -11 -19 -6" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
    </g>
  );
};
/** a small speech mark: someone is talking, nobody is listening */
const Talk: React.FC<{f: number; at: number; x: number; y: number; side?: 1 | -1; dur?: number; s?: number}> = ({f, at, x, y, side = 1, dur = 15, s = 1}) => {
  const t = f - at;
  if (t < 0 || t >= dur) return null;
  const k = Math.min(1.1, pk(t, 0, 4)) * (1 - ramp(t, dur - 4, dur));
  return (
    <g transform={`translate(${x + side * 34} ${y - t * 0.6}) scale(${(k * s * side).toFixed(3)} ${(k * s).toFixed(3)}) rotate(-8)`}>
      <path d="M -34 -50 L 34 -50 Q 44 -50 44 -40 L 44 -14 Q 44 -4 34 -4 L -8 -4 L -26 12 L -22 -4 L -34 -4 Q -44 -4 -44 -14 L -44 -40 Q -44 -50 -34 -50 Z" fill="#F4F1EA" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M -28 -36 L 26 -36 M -28 -22 L 8 -22" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};

/** the wide strip the detail shots are seen through: a slow-motion look, nothing in the bars */
const Strip: React.FC<{children: React.ReactNode; bar?: number}> = ({children, bar = 400}) => (
  <AbsoluteFill style={{background: '#0D0D0D'}}>
    <AbsoluteFill style={{clipPath: `inset(${bar}px 0px ${bar}px 0px)`}}>{children}</AbsoluteFill>
  </AbsoluteFill>
);

/** walking between two marks: eased, with a small step bob */
const walk = (f: number, a: number, b: number, p: Pt, q: Pt): Pt => {
  const k = ramp(f, a, b, EASE.inOut);
  const bob = k > 0 && k < 1 ? Math.abs(Math.sin((f - a) * 0.45)) * 7 : 0;
  return {x: mix(p.x, q.x, k), y: mix(p.y, q.y, k) - bob};
};
const at = (who: Who9, a: Act, more?: Partial<RF>, p: Pt = MARK[who], ph?: number): Person => ({who, ...p, a, more, ph});

/* ---------- the men at their tasks: who does what before she arrives ---------- */
type Over = Partial<Record<Who9, {a?: Act; more?: Partial<RF>; p?: Pt; ph?: number}>>;
/** `look` −1..1 turns all five helmets; `still` 0..1 freezes the busy hands */
const crew = (f: number, o: Over = {}, opt: {look?: number; still?: number; planLook?: number; drop?: Who9[]} = {}): Person[] => {
  const lk = opt.look ?? 0, e = 1 - (opt.still ?? 0);
  const base: Record<Exclude<Who9, 'PRIYA'>, Person> = {
    CAPTAIN: at('CAPTAIN', {pose: 'clipboard', pitch: 0.3 * (1 - Math.abs(lk)), turn: lk, tic: false}),
    PLAN: at('PLAN', {pose: 'crossed', turn: opt.planLook ?? 0.55, tic: false}),
    LATIF: at('LATIF', {pose: 'watch', pitch: 0.5 * (1 - Math.abs(lk)), turn: lk, tic: false}, {energy: e}),
    CREATOR: at('CREATOR', {pose: 'inspectBike', turn: -lk, pitch: -0.5 * Math.abs(lk), tic: false}, {poseFlip: true, energy: e}),
    CHAPRII: at('CHAPRII', {pose: 'wipe', turn: -lk, pitch: -0.4 * Math.abs(lk), tic: false}, {poseFlip: true, energy: e, hold: {off: HOLD.spray()}}, POLISH),
  };
  return (Object.keys(base) as (keyof typeof base)[]).filter((k) => !opt.drop?.includes(k)).map((k) => {
    const b = base[k], v = o[k];
    return v ? {...b, ...(v.p ?? {}), a: {...b.a, ...v.a}, more: v.more === undefined ? b.more : v.more, ph: v.ph ?? b.ph} : b;
  });
};

/* ================================================================== 1b. 5:30 AM ================================================================== */
/** Latif's bike for this scene: out in front of the line, with him asleep on it */
const NAP: Pt = {x: 330, y: 1476};
const UP: BikePose = {...BIKE.cb350rs.pose, knee: [66, -55], foot: [50, -3]};
const DOWN: BikePose = {hip: [41, -89], shoulder: [84, -114], head: [90, -150], elbow: [80, -84], hand: [95, -107], knee: [66, -55], foot: [50, -3]};
const v2 = (a: [number, number], b: [number, number], k: number): [number, number] => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
const poseMix = (a: BikePose, b: BikePose, k: number): BikePose => ({hip: v2(a.hip, b.hip, k), shoulder: v2(a.shoulder, b.shoulder, k), head: v2(a.head, b.head, k), elbow: v2(a.elbow, b.elbow, k), hand: v2(a.hand, b.hand, k), knee: v2(a.knee, b.knee, k), foot: v2(a.foot, b.foot, k)});
/** local frame he jerks awake (for the sound map) */
export const WAKE_AT = bt('meet', 'wake').from;
export const MeetScene: React.FC = () => {
  const f = useSF();
  const AS = bt('meet', 'asleep'), P1 = bt('meet', 'p01_ontime'), P1B = bt('meet', 'p01b_night'), WK = bt('meet', 'wake');
  const cardOut = 1 - ramp(f, 68, 74);
  const card = (
    <FrameSvg>
      <Pill x={540} y={330} t="5:30 AM" size={96} face="head" bg={C4.ink} k={pk(f, 3, 6) * cardOut} rc="m9-t" />
      <Pill x={540} y={452} t="REPORTING TIME: 6:00 AM" size={40} face="head" bg={C4.red} k={pk(f, 9, 6) * cardOut} rc="m9-r" />
    </FrameSvg>
  );
  // the sleeper: breathing, then bolt upright, then left, right: where is she?
  const l = f - WK.from;
  const up = l < 0 ? 0 : Math.min(1.12, pk(l, 0, 7));
  const breath = Math.sin(f / 9) * (1 - Math.min(1, up));
  const down: BikePose = {...DOWN, shoulder: [DOWN.shoulder[0], DOWN.shoulder[1] - breath * 1.2], head: [DOWN.head[0], DOWN.head[1] - breath * 0.8]};
  const yaw = l < 9 ? 0 : l < 19 ? -ramp(l, 9, 13, EASE.out) : mix(-1, 1, ramp(l, 19, 24, EASE.inOut));
  const TIME = w('meet', 'p01_ontime', 'TIME'), THIS = w('meet', 'p01_ontime', 'THIS'), LAST = w('meet', 'p01b_night', 'LAST');
  const twitch = f >= TIME + 6 && f < TIME + 14 ? Math.sin(((f - TIME - 6) / 8) * Math.PI) : 0; // he almost hears it
  const sleeper: Item = {y: NAP.y, key: 'nap', node: (
    <Place x={NAP.x} y={NAP.y} s={sc(NAP.y)}>
      <MotoRider {...BIKE9.LATIF} look={LOOK9.LATIF} frame={f} speed={0} headlight={false} pose={poseMix(down, UP, up)} headTilt={mix(58 - twitch * 8, -6 - 8 * Math.abs(yaw), Math.min(1, up))}
        act={{idle: Math.min(1, up), gaze: [yaw, 0], stop: 1}}
        emote={l < 0 ? {kind: 'zzz', at: 0, dur: WK.from, side: 1} : l < 14 ? {kind: 'exclaim', at: WK.from + 1, dur: 13} : {kind: 'question', at: WK.from + 14, dur: 30}} />
    </Place>
  )};
  // the Classic rider stands at the nose of the bike; the Captain and the Creator on the other side; the R15 rider polishes
  const say = ramp(f, THIS - 3, THIS + 4), tap = ramp(f, TIME - 12, TIME - 4), told = ramp(f, P1B.from - 4, P1B.from + 6, EASE.inOut), fp = ramp(f, LAST + 6, LAST + 14);
  const plan: Act = f < TIME - 12 ? {pose: 'point', from: 'crossed', k: say, turn: -0.75, pitch: 0.25 * say, tic: false}
    : f < P1B.from - 4 ? {pose: 'watchTap', from: 'point', k: tap, turn: -0.6, pitch: 0.2, tic: false}
    : {pose: 'shrug', from: 'watchTap', k: told * (1 - 0.5 * ramp(f, LAST + 14, LAST + 22)), turn: mix(-0.6, -0.1, told), tilt: 4 * told, tic: false};
  const people: Person[] = [
    {who: 'PLAN', x: 905, y: 1512, a: plan, more: {poseFlip: f < P1B.from - 4}},
    {who: 'CAPTAIN', x: 78, y: 1478, a: {pose: 'facepalm', from: 'clipboard', k: fp, turn: 0.5 * (1 - fp), pitch: 0.2, tic: false}},
    {who: 'CREATOR', x: 168, y: 1538, a: {pose: 'phone', turn: 0.5, pitch: 0.1, tic: false}},
    {who: 'CHAPRII', x: 1012, y: 1462, a: {pose: 'laugh', from: 'idle', k: ramp(f, LAST + 4, LAST + 12), turn: -0.7, tic: false}},
  ];
  const world = <World f={f} light={0.1} bikes={['CAPTAIN', 'CHAPRII', 'CREATOR', 'PLAN']} people={people} items={[sleeper]} />;
  const cx = NAP.x + 78 * sc(NAP.y), cyy = NAP.y - 105 * sc(NAP.y);
  let shot: React.ReactNode;
  if (f < AS.from) shot = <Focus s={mix(1.0, 1.05, ramp(f, 0, AS.from))} px={540} py={1250} cy={1230}>{world}</Focus>;
  else if (f < P1.from) shot = <Focus s={mix(1.75, 1.9, ramp(f, AS.from, P1.from))} px={cx} py={cyy} cy={1000}>{world}</Focus>;
  else if (f < P1B.from - 4) shot = <Focus s={mix(1.3, 1.4, ramp(f, P1.from, P1B.from))} px={640} py={1235} cy={1020}>{world}</Focus>;
  else if (f < WK.from) shot = <Focus s={mix(1.0, 1.06, ramp(f, P1B.from - 4, WK.from))} px={540} py={1250} cy={1230}>{world}</Focus>;
  else shot = <Focus s={mix(1.7, 1.62, ramp(f, WK.from, WK.from + 8, EASE.out))} px={cx - 20} py={cyy - 30} cy={1000}>{world}</Focus>;
  return <AbsoluteFill>{shot}{f < 76 ? card : null}</AbsoluteFill>;
};

/* ================================================================== 2. The arrival ================================================================== */
const RIDE_Y = 1424;
/** one tracking detail of her bike as it rolls in: `p` = the point of the bike (cm) the camera holds */
const FLECKS: Item[] = [{y: RIDE_Y - 2, key: 'flecks', node: (
  <g>
    {Array.from({length: 26}, (_, i) => <rect key={i} x={-60 + i * 47 + ((i * 37) % 23)} y={RIDE_Y - 26 + ((i * 53) % 44)} width={10 + ((i * 7) % 9)} height={2.2} rx={1} fill={i % 3 ? '#5B5E66' : '#2B2D32'} opacity={0.55} />)}
  </g>
)}];
const Detail: React.FC<{f: number; l: number; n: number; p: [number, number]; s: number; x0: number; x1: number; speed: number; bikes?: Who9[]}> = ({f, l, n, p, s, x0, x1, speed, bikes = []}) => {
  const x = mix(x0, x1, l / n), k = sc(RIDE_Y);
  return (
    <Strip>
      <Focus s={s + 0.12 * (l / n)} px={x + p[0] * k} py={RIDE_Y + p[1] * k} cy={960}>
        <World f={f} light={0.2} bikes={bikes} items={FLECKS} her={{x, y: RIDE_Y, speed}} />
      </Focus>
    </Strip>
  );
};
/** where she stands beside the front wheel just after she has parked */
const STEP: Pt = {x: 905, y: 1352};
/** local frame the profile card comes up (the Creator's phone is out 12 frames into the beat) */
export const PROFILE_AT = bt('arrival', 'phone').from + 12;
export const TITLE_AT = bt('arrival', 'title').from;
export const ArrivalScene: React.FC = () => {
  const f = useSF();
  const DE = bt('arrival', 'details'), PA = bt('arrival', 'park'), Y1 = bt('arrival', 'y01_morning'), SN = bt('arrival', 'snap'), K1 = bt('arrival', 'k01_million');
  const R4 = bt('arrival', 'r04_million'), P8 = bt('arrival', 'p08_unread'), PR = bt('arrival', 'preen'), P2 = bt('arrival', 'p02_auditions'), ST = bt('arrival', 'stare'), TI = bt('arrival', 'title');
  const L = 0.2;
  if (f >= TI.from) return <TitleCard f={f - TI.from} />;
  if (f < DE.from) {
    // an engine nobody knows: five helmets come round, one by one
    const t = (d: number) => -0.85 * ramp(f, 4 + d, 11 + d, EASE.inOut);
    const still = ramp(f, 6, 13);
    const o: Over = {
      CAPTAIN: {a: {pose: 'clipboard', turn: t(0), pitch: 0.3 * (1 - still)}},
      PLAN: {a: {pose: 'crossed', turn: mix(0.55, -0.85, ramp(f, 6, 15, EASE.inOut))}},
      LATIF: {a: {pose: 'watch', turn: t(2), pitch: 0.5 * (1 - still), emote: {kind: 'exclaim', at: 8, dur: 18}}},
      CREATOR: {a: {pose: 'inspectBike', turn: -t(5), pitch: -0.4 * still}, more: {poseFlip: true, energy: 1 - still}},
      CHAPRII: {a: {pose: 'wipe', turn: -t(8), pitch: -0.4 * still, emote: {kind: 'exclaim', at: 16, dur: 16}}, more: {poseFlip: true, energy: 1 - still, hold: {off: HOLD.spray()}}},
    };
    return <Focus s={mix(1.5, 1.58, ramp(f, 0, DE.from))} px={560} py={1185} cy={990}><World f={f} light={L} tripod people={crew(f, o, {drop: ['CAPTAIN']})} /></Focus>;
  }
  if (f < PA.from) {
    const l = f - DE.from;
    // the pink front wheel, the slash on the fairing, the helmet
    if (l < 30) return <Detail f={f} l={l} n={30} p={[132.5, -31]} s={3.5} x0={-110} x1={330} speed={9} />;
    if (l < 60) return <Detail f={f} l={l - 30} n={30} p={[122, -60]} s={3.5} x0={0} x1={380} speed={8} />;
    if (l < 94) return <Detail f={f} l={l - 60} n={34} p={[80, -140]} s={4.4} x0={200} x1={500} speed={7} bikes={MEN} />;
    // the men, stopped in the middle of whatever they were doing; five helmets follow her along the road
    const k = (l - 94) / 36, lk = mix(-0.55, 0.75, EASE.inOut(k));
    return (
      <Strip>
        <Focus s={mix(1.3, 1.36, k)} px={430} py={1210} cy={960}>
          <World f={f} light={L} tripod people={crew(f, {PLAN: {a: {turn: 0.45}}, CHAPRII: {more: {poseFlip: true, energy: 0, hold: {off: HOLD.spray(l > 110 && l < 116 ? 0.9 : 0)}}}}, {look: lk, still: 1})} />
        </Focus>
      </Strip>
    );
  }
  // from here on she is parked: the men are where they were, and nobody remembers what he was doing
  const menFrozen = (lk: number, o: Over = {}) => crew(f, {CHAPRII: {p: MARK.CHAPRII, a: {pose: 'idle', turn: lk, pitch: 0}, more: {}}, ...o}, {look: lk, still: 1, planLook: 0.5});
  if (f < Y1.from) {
    // wide: her bike in the gap, she steps round its nose
    const p = walk(f, PA.from + 2, PA.from + 30, STEP, MARK.PRIYA);
    return (
      <Focus s={mix(1.0, 1.05, ramp(f, PA.from, Y1.from))} px={540} py={1250} cy={1230}>
        <World f={f} light={L} tripod her="parked" people={[...menFrozen(0.8), {who: 'PRIYA', ...p, a: {pose: 'idle', turn: -0.2 * ramp(f, PA.from + 24, PA.from + 34), tic: false}}]} />
      </Focus>
    );
  }
  const priya = (a: Act): Person => ({who: 'PRIYA', ...MARK.PRIYA, a: {tic: false, ...a}});
  const SNAP = SN.from - 8; // the cut to the men comes on the end of her line, so the shot lasts over a second
  if (f < SNAP) {
    // "Hey, guys! Good morning."
    const G = w('arrival', 'y01_morning', 'GOOD');
    const up = ramp(f, Y1.from - 2, Y1.from + 6) * (1 - ramp(f, G - 6, G + 4));
    const hd = priyaListening(-1);
    return (
      <Focus s={mix(1.85, 1.95, ramp(f, Y1.from, SNAP))} px={880} py={1180} cy={970}>
        <World f={f} light={L} tripod her="parked" people={[...menFrozen(0.8), priya({pose: 'wave', from: 'idle', k: up, turn: hd.headTurn, tilt: 3 * up})]} />
      </Focus>
    );
  }
  if (f < PROFILE_AT) {
    // three helmets snap back to her as one; the Creator's phone is out before anyone has breathed
    const l = f - SNAP;
    const sn = mix(-0.35, 0.9, ramp(l, 1, 5, EASE.out));
    const ph = ramp(l, 12, 20);
    const o: Over = {
      CHAPRII: {p: MARK.CHAPRII, a: {pose: 'idle', turn: sn, emote: {kind: 'exclaim', at: SNAP + 5, dur: 20}}, more: {}},
      LATIF: {a: {pose: 'watch', turn: sn, pitch: 0}},
      CREATOR: {a: {pose: 'phone', from: 'inspectBike', k: ph, turn: -sn * (1 - ph), pitch: 0.2 * ph}, more: {poseFlip: ph < 0.5, energy: 0}},
    };
    return <Focus s={mix(1.6, 1.68, ramp(f, SNAP, PROFILE_AT))} px={530} py={1185} cy={990}><World f={f} light={L} tripod her="parked" people={crew(f, o, {still: 1, look: 0.2, drop: WATCH})} /></Focus>;
  }
  const CARD_END = K1.from + 40;
  if (f < CARD_END) return <ProfileCard f={f - PROFILE_AT} />;
  /** the three in a huddle, from the card to the end of the preening */
  const huddle = (o: Over): Person[] => crew(f, {
    CHAPRII: {p: MARK.CHAPRII, more: {}}, LATIF: {p: {x: 385, y: 1500}, more: {}}, CREATOR: {more: {}}, ...o,
  }, {still: 1, planLook: 0.6, drop: WATCH});
  const BOAST = R4.from - 4;
  if (f < BOAST) {
    // the whisper: one million
    const M1 = w('arrival', 'k01_million', 'ONE'), F1 = w('arrival', 'k01_million', 'FOLLOWERS');
    const toHer = ramp(f, F1, F1 + 8, EASE.inOut);
    const o: Over = {
      CREATOR: {a: {pose: 'whisper', turn: 0}},
      CHAPRII: {a: {pose: 'idle', turn: mix(-0.5, 0.9, toHer), tilt: -5 * (1 - toHer), emote: {kind: 'exclaim', at: M1 + 6, dur: 26}}},
      LATIF: {a: {pose: 'idle', turn: mix(0.7, 0.9, toHer), tilt: 5 * (1 - toHer), emote: {kind: 'exclaim', at: M1 + 10, dur: 22}}},
    };
    return <Focus s={mix(1.72, 1.82, ramp(f, CARD_END, BOAST))} px={540} py={1165} cy={970}><World f={f} light={L} tripod her="parked" people={huddle(o)} /></Focus>;
  }
  const ROAST = P8.from - 4, FALL = w('arrival', 'p08_unread', "DON'T");
  if (f < ROAST) {
    // "I also have one million." Chest out; the other two look at him
    const MI = w('arrival', 'r04_million', 'MILLION');
    const puff = ramp(f, R4.from - 2, R4.from + 6), lookAt = ramp(f, R4.from + 2, R4.from + 10, EASE.inOut);
    const o: Over = {
      CHAPRII: {a: {pose: 'handsOnHips', from: 'idle', k: puff, turn: mix(0.9, -0.35, puff), tilt: -4 * puff, pitch: -0.25 * puff, mood: 'proud', emote: {kind: 'sparkle', at: MI, dur: 22}}},
      CREATOR: {a: {pose: 'phone', from: 'whisper', k: lookAt, turn: 0.8 * lookAt, emote: {kind: 'question', at: MI + 4, dur: 22}}},
      LATIF: {a: {pose: 'idle', turn: 0.9, tilt: 6 * lookAt}},
    };
    return <Focus s={mix(1.9, 2.02, ramp(f, BOAST, ROAST))} px={585} py={1150} cy={965}><World f={f} light={L} tripod her="parked" people={huddle(o)} /></Focus>;
  }
  if (f < FALL) {
    // the Classic rider does not even turn his head
    const o: Over = {PLAN: {a: {pose: 'crossed', turn: 0.3, tilt: 3}}, CAPTAIN: {a: {pose: 'clipboard', turn: 0.5 * ramp(f, P8.from + 14, P8.from + 22), pitch: 0.3}}, LATIF: {a: {pose: 'idle'}, more: {}, p: {x: 385, y: 1500}}};
    return <Focus s={mix(2.0, 2.1, ramp(f, ROAST, FALL))} px={150} py={1150} cy={970}><World f={f} light={L} tripod her="parked" people={crew(f, o, {still: 1, drop: THREE})} /></Focus>;
  }
  if (f < P2.from) {
    // "... don't count." He goes down like his front tyre; then all three pull their jackets straight
    const CO = w('arrival', 'p08_unread', 'COUNT');
    const sag = ramp(f, CO - 4, CO + 5), l = f - PR.from;
    const kr = ramp(l, 0, 8), kc = ramp(l, 6, 12), kl = ramp(l, 12, 18), mir = ramp(l, 26, 34, EASE.inOut);
    const o: Over = {
      CHAPRII: l < 0 ? {a: {pose: 'slump', from: 'handsOnHips', k: sag, turn: -0.35 * (1 - sag), pitch: 0.35 * sag, emote: {kind: 'sweat', at: CO + 3, dur: 24}}, more: {energy: 0.4}}
        : {a: {pose: 'straighten', from: 'slump', k: kr, turn: 0.35 * kr, pitch: 0.35 * (1 - kr)}, ph: -PR.from},
      CREATOR: l < 0 ? {a: {pose: 'laugh', from: 'phone', k: ramp(f, CO + 2, CO + 9), turn: 0.6}} : {a: {pose: 'straighten', from: 'laugh', k: kc, turn: 0.3 * kc}, ph: -(PR.from + 9)},
      LATIF: l < 0 ? {a: {pose: 'laugh', from: 'idle', k: ramp(f, CO + 5, CO + 12), turn: 0.7}}
        : {a: {pose: mir > 0 ? 'inspectBike' : 'straighten', from: mir > 0 ? 'straighten' : 'laugh', k: mir > 0 ? mir : kl, turn: mir > 0 ? 0 : 0.3}, more: {poseFlip: mir > 0, energy: 0.4}, ph: -(PR.from + 15)},
    };
    return <Focus s={mix(1.5, 1.42, ramp(f, PR.from - 4, PR.from + 6, EASE.inOut))} px={530} py={1185} cy={990}><World f={f} light={L} tripod her="parked" people={huddle(o)} /></Focus>;
  }
  const CUT2 = w('arrival', 'p02_auditions', 'FOR') + 2, STARE = ST.from - 10;
  if (f < CUT2) {
    // the Classic rider has seen enough
    const o: Over = {PLAN: {a: {pose: 'calmDown', from: 'crossed', k: ramp(f, P2.from - 2, P2.from + 6) * (1 - ramp(f, P2.from + 24, P2.from + 34)), turn: 0.75, tilt: 3}, more: {energy: 0.3}}, CAPTAIN: {a: {pose: 'clipboard', turn: 0.6, pitch: 0}}, LATIF: {a: {pose: 'inspectBike'}, more: {poseFlip: true, energy: 0.4}, p: {x: 385, y: 1500}}};
    return <Focus s={mix(2.0, 2.1, ramp(f, P2.from, CUT2))} px={150} py={1150} cy={970}><World f={f} light={L} tripod her="parked" people={crew(f, o, {still: 1, drop: THREE})} /></Focus>;
  }
  if (f < STARE) {
    // "... breakfast, not auditions": three men caught at it
    const N = w('arrival', 'p02_auditions', 'NOT');
    const drop = ramp(f, N + 2, N + 10);
    const o: Over = {
      CHAPRII: {a: {pose: 'idle', from: 'straighten', k: drop, turn: mix(0.35, -0.6, ramp(f, CUT2 + 3, CUT2 + 10)), emote: {kind: 'sweat', at: N + 6, dur: 24}}, ph: -PR.from},
      CREATOR: {a: {pose: 'idle', from: 'straighten', k: drop, turn: mix(0.3, -0.6, ramp(f, CUT2 + 6, CUT2 + 13))}, ph: -(PR.from + 9)},
      LATIF: {a: {pose: 'idle', from: 'inspectBike', k: drop, turn: -0.6 * ramp(f, CUT2 + 9, CUT2 + 16)}, more: {poseFlip: drop < 0.5, energy: 0}},
    };
    return <Focus s={mix(1.5, 1.58, ramp(f, CUT2, STARE))} px={530} py={1185} cy={990}><World f={f} light={L} tripod her="parked" people={huddle(o)} /></Focus>;
  }
  // the stare: he turns to the camera and holds it
  const cam = ramp(f, STARE + 6, STARE + 14, EASE.inOut);
  const o: Over = {PLAN: {a: {pose: 'crossed', turn: mix(0.75, 0, cam), tilt: 3 * cam, emote: {kind: 'dots', at: STARE + 14, dur: 16}}}, CAPTAIN: {a: {pose: 'clipboard', pitch: 0.4}}};
  return <Focus s={mix(2.5, 2.62, ramp(f, STARE, ST.end))} px={190} py={1090} cy={930}><World f={f} light={L} tripod her="parked" people={crew(f, o, {still: 1, drop: THREE})} /></Focus>;
};

/* ================================================================== 3. The special connection ================================================================== */
/** the others, out of the way: the Captain and the Classic rider watch, Latif and the Creator hover */
const C_MARK: Record<Who9, Pt> = {...MARK, LATIF: {x: 345, y: 1466}, CREATOR: {x: 485, y: 1474}, CHAPRII: {x: 425, y: 1462}};
const AT_BIKE: Pt = {x: 672, y: 1424};
const SHIFT = -110;
/** where he stands to wipe the tank of HER bike: clear of his own front wheel, about a metre from her */
const HER_TANK: Pt = {x: 735, y: 1424};
/** the grime on his own chain: dry, brown, never cleaned (drawn over his bike, bike centimetres) */
const DirtyChain: React.FC = () => (
  <g>
    <path d="M 2 -40 L 52 -45 M 2 -22 L 52 -31" stroke="#5A3A1E" strokeWidth={3.2} strokeDasharray="2.6 1.4" strokeLinecap="round" opacity={0.95} />
    <circle cx={0} cy={-31.4} r={10.4} fill="none" stroke="#6B4423" strokeWidth={2.6} strokeDasharray="2.4 1.6" />
    {([[8, -39, 3.4], [19, -43, 2.6], [30, -27, 3.8], [41, -30, 2.4], [14, -24, 2.8], [46, -44, 3], [-6, -24, 3.2], [24, -41, 2], [36, -45, 2.6]] as [number, number, number][]).map(([x, y, r], i) => (
      <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.7} fill={i % 2 ? '#7A5230' : '#4A2F18'} opacity={0.9} transform={`rotate(${i * 37} ${x} ${y})`} />
    ))}
    {([[12, -18], [27, -21], [38, -24], [5, -15]] as [number, number][]).map(([x, y], i) => <path key={i} d={`M ${x} ${y} q 0.8 3 0 5.5`} stroke="#3A2412" strokeWidth={1.3} strokeLinecap="round" fill="none" />)}
  </g>
);
/** his front tyre, soft: the carcass squashed flat on the road and bulging out at both sides (bike centimetres) */
const FX = BIKE.r15.wheelbase;
const SoftTyre: React.FC<{k?: number}> = ({k = 1}) => {
  const b = 25 + 4 * k;
  const d = `M ${FX - 24} -12 C ${FX - b} -9 ${FX - b - 5} -1 ${FX - b + 2} 0.5 L ${FX + b - 2} 0.5 C ${FX + b + 5} -1 ${FX + b} -9 ${FX + 24} -12`;
  return (
    <g>
      <ellipse cx={FX} cy={0.8} rx={b + 7} ry={2.4} fill="#0D0D0D" opacity={0.3} />
      <path d={`${d} Z`} fill="#222226" />
      <path d={d} fill="none" stroke={INK} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M ${FX - b + 1} -3.2 Q ${FX} -5.6 ${FX + b - 1} -3.2`} fill="none" stroke="#3C3C43" strokeWidth={1.1} strokeLinecap="round" />
      {[-15, -5, 5, 15].map((x) => <path key={x} d={`M ${FX + x} -8.5 l 0 4`} stroke="#3C3C43" strokeWidth={1} strokeLinecap="round" />)}
    </g>
  );
};
/** local frames for the sound map: the close shot of the soft tyre, and his three hearts */
export const TYRE_AT = bt('connection', 'tyre').from;
export const HEARTS_AT = [22, 46, 70].map((d) => bt('connection', 'cloth').from + d);
export const CHAIN_AT = bt('connection', 'glance').from;
export const ConnectionScene: React.FC = () => {
  const f = useSF();
  const R1 = bt('connection', 'r01_coincidence'), Y2 = bt('connection', 'y02_common'), CL = bt('connection', 'cloth'), R10 = bt('connection', 'r10_inside'), Y9 = bt('connection', 'y09_pressure'), R5 = bt('connection', 'r05_full'), Y10 = bt('connection', 'y10_low');
  const TY = bt('connection', 'tyre'), P3 = bt('connection', 'p03_chain'), GL = bt('connection', 'glance');
  const L = 0.3;
  const s2 = SLOT('CHAPRII'), k2 = sc(s2.y);
  const soft: Item[] = [{y: s2.y + 1, key: 'soft', node: <Place x={s2.x} y={s2.y} s={k2}><SoftTyre /></Place>}];
  const others = (o: Over = {}): Person[] => crew(f, {
    LATIF: {p: C_MARK.LATIF, a: {pose: 'idle', turn: 0.8, pitch: 0}, more: {}}, CREATOR: {p: C_MARK.CREATOR, a: {pose: 'tripodCarry', turn: 0.6, pitch: 0}, more: {}},
    CAPTAIN: {a: {pose: 'clipboard', pitch: 0.4}}, PLAN: {a: {pose: 'crossed', turn: 0.7}}, ...o,
  }, {drop: ['CHAPRII']});
  const priya = (a: Act, more?: Partial<RF>): Person => ({who: 'PRIYA', ...MARK.PRIYA, a: {tic: false, ...a}, more});
  const him = (a: Act, more?: Partial<RF>, p: Pt = C_MARK.CHAPRII, ph?: number): Person => ({who: 'CHAPRII', ...p, a: {tic: false, ...a}, more, ph});
  const two = (people: Person[], s: number, top?: React.ReactNode) => (
    <Focus s={s} px={655} py={1180} cy={975}><World f={f} light={L} her="parked" shift={SHIFT} people={people} items={soft} top={top} /></Focus>
  );
  const close = (people: Person[], a: number, b: number, top?: React.ReactNode, px = 860) => (
    <Focus s={mix(1.95, 2.08, ramp(f, a, b))} px={px} py={1175} cy={970}><World f={f} light={L} her="parked" shift={SHIFT} people={people} items={soft} top={top} /></Focus>
  );
  const CUT1 = R1.end + 2;
  if (f < CUT1) {
    // two R15s side by side, and a man who believes in signs
    const TOO = w('connection', 'r01_coincidence', 'TOO'), CR = w('connection', 'r01_coincidence', 'CRAZY'), RI = w('connection', 'r01_coincidence', 'RIGHT');
    const pt = ramp(f, R1.from - 4, R1.from + 4), sh = ramp(f, CR - 2, CR + 6), th = ramp(f, RI - 4, RI + 4);
    const a: Act = f < CR - 2 ? {pose: 'point', from: 'idle', k: pt, turn: mix(0.3, 0.75, pt), tilt: f >= TOO ? 5 : 0}
      : f < RI - 4 ? {pose: 'shrug', from: 'point', k: sh, turn: 0.7, mood: 'happy'}
      : {pose: 'thumbsUp', from: 'shrug', k: th, turn: 0.75, tilt: 6, mood: 'happy', emote: {kind: 'sparkle', at: RI, dur: 26}};
    const hd = priyaListening(-1);
    return two([him(a), priya({pose: 'idle', turn: hd.headTurn * ramp(f, 4, 12)})], mix(1.4, 1.5, ramp(f, 0, CUT1, EASE.out)));
  }
  const CUT2 = CL.from - 2;
  if (f < CUT2) {
    // one look at her bike, one at his. "Yeah. It's a pretty common bike."
    const turn = mix(-0.5, -0.95, ramp(f, CUT1, CUT1 + 6, EASE.inOut) * (1 - ramp(f, Y2.from + 12, Y2.from + 22, EASE.inOut)));
    const CO = w('connection', 'y02_common', 'COMMON');
    const sh = ramp(f, CO - 6, CO + 2) * (1 - ramp(f, Y2.end - 8, Y2.end + 4));
    const am = priyaAmused(f, CO, -1, 30);
    const nod = f >= Y2.from && f < Y2.from + 14 ? 0.12 * Math.sin(((f - Y2.from) / 14) * Math.PI) : 0;
    const dn = ramp(f, CO + 4, CO + 20, EASE.inOut); // the thumb comes down while she is still talking
    return close([him({pose: 'idle', from: 'thumbsUp', k: dn, turn: 0.75, tilt: 6 * (1 - dn), mood: dn > 0.5 ? undefined : 'happy'}), priya({pose: 'shrug', from: 'idle', k: 0.55 * sh, turn: turn + am.headTurn * 0.5, tilt: am.headTilt, pitch: nod})], CUT1, CUT2);
  }
  // from here to the end of the scene he is at HER bike with the cloth on its tank
  const PRE = w('connection', 'y09_pressure', 'PRESSURE'), FU = w('connection', 'r05_full', 'FULL'), LOW = w('connection', 'y10_low', 'LOW'), HERE = w('connection', 'y10_low', 'HERE');
  const INS = w('connection', 'r10_inside', 'INSIDE');
  const l = f - CL.from;
  const pos = walk(f, CL.from + 4, CL.from + 18, C_MARK.CHAPRII, HER_TANK);
  const frozen = ramp(f, Y9.from + 2, Y9.from + 8); // her question stops the cloth dead
  const um = ramp(f, R5.from - 2, R5.from + 6), full = ramp(f, FU - 3, FU + 4), lookW = ramp(f, Y10.from + 6, Y10.from + 14, EASE.inOut), sag = ramp(f, LOW + 2, LOW + 11);
  const proud = ramp(f, R10.from, R10.from + 8) * (1 - frozen);
  const hisAct: Act = l < 16 ? {pose: 'offer', from: 'idle', k: ramp(l, 0, 6), turn: 0.6, emote: {kind: 'idea', at: CL.from + 1, dur: 16}}
    : sag > 0 ? {pose: 'slump', from: 'wipe', k: 0.75 * sag, turn: -0.5, pitch: 0.25 + 0.5 * sag, tilt: -6 * sag, mood: 'worried', emote: {kind: 'sweat', at: LOW + 6, dur: 40}}
    : f >= Y10.from ? {pose: 'wipe', turn: mix(0.8, -0.5, lookW), pitch: 0.25 * lookW, emote: f < Y10.from + 14 ? {kind: 'sweat', at: FU + 2, dur: 24} : undefined}
    : f >= R5.from - 10 ? {pose: 'shrug', from: 'wipe', k: 0.25 * um + 0.3 * full, turn: mix(0.8, 0.45, um), tilt: 6 * full, pitch: -0.12 * full, emote: f < FU ? {kind: 'dots', at: R5.from - 9, dur: FU - R5.from + 8} : {kind: 'sweat', at: FU + 2, dur: 24}}
    : {pose: 'wipe', from: 'offer', k: ramp(l, 16, 23), turn: mix(0.25 + 0.5 * proud, 0.85, frozen), tilt: -5 * proud + (f >= PRE + 4 ? -5 : 0), pitch: -0.25 * proud, mood: proud > 0.5 ? 'proud' : undefined,
      emote: f >= PRE ? {kind: 'question', at: PRE + 5, dur: 26} : f >= INS ? {kind: 'sparkle', at: INS + 2, dur: 22} : undefined};
  const hisMore: Partial<RF> = l < 16 ? {hold: {main: HOLD.cloth()}} : {energy: 1.4 * (1 - frozen), hold: {off: HOLD.spray(l > 28 && l < 34 ? 0.8 : 0)}};
  const he = him(hisAct, hisMore, pos);
  const hp = head(HER_TANK, 150);
  const hearts = <><Heart f={f} at={HEARTS_AT[0]} x={hp.x - 34} y={hp.y} s={1.0} dur={34} /><Heart f={f} at={HEARTS_AT[1]} x={hp.x - 60} y={hp.y + 14} s={0.8} dur={30} /><Heart f={f} at={HEARTS_AT[2]} x={hp.x - 20} y={hp.y - 6} s={0.9} dur={26} /></>;
  if (f < R10.from) {
    // a cloth, from nowhere; three steps to her bike; she waves it off, he does not see it
    const no = ramp(l, 18, 25);
    return two([he, priya({pose: 'calmDown', from: 'idle', k: no, turn: -0.5}, {energy: 0.6})], mix(1.42, 1.5, ramp(f, CUT2, R10.from)), hearts);
  }
  const CUT3 = Y9.from - 6;
  if (f < CUT3) {
    // "Let me. I know this bike inside out." Chest out, still wiping; she folds her arms
    const fold = ramp(f, R10.from + 4, R10.from + 14);
    const am = priyaAmused(f, INS + 4, -1, 24);
    return close([he, priya({pose: 'crossed', from: 'calmDown', k: fold, turn: -0.5 + am.headTurn * 0.4, tilt: am.headTilt}, {energy: 0.3})], R10.from, CUT3, hearts, 830);
  }
  const CUT4 = R5.from - 10;
  if (f < CUT4) {
    // so she tests him. One look down at his front wheel, then at him: "What's your tyre pressure?"
    const lookDn = ramp(f, Y9.from - 4, Y9.from + 4, EASE.inOut) * (1 - ramp(f, PRE - 8, PRE, EASE.inOut));
    return two([he, priya({pose: 'crossed', turn: mix(-0.5, -0.95, lookDn), pitch: 0.35 * lookDn, tilt: f >= PRE ? 4 : 0}, {energy: 0.3})], mix(1.5, 1.58, ramp(f, CUT3, CUT4)));
  }
  const CUT5 = Y10.from - 4;
  if (f < CUT5) {
    // "Umm... full?" The cloth has not moved
    return (
      <Focus s={mix(2.2, 2.34, ramp(f, CUT4, CUT5))} px={HER_TANK.x + 10} py={1110} cy={950}>
        <World f={f} light={L} her="parked" shift={SHIFT} items={soft} people={[he, priya({pose: 'crossed'}, {energy: 0.3})]} />
      </Focus>
    );
  }
  const SEE = w('connection', 'y10_low', 'I') - 4;
  const pt = ramp(f, Y10.from - 2, Y10.from + 6);
  if (f < SEE) {
    // she points; he looks at his own wheel and goes down with it
    return two([he, priya({pose: 'pointDown', from: 'crossed', k: pt, turn: -0.7, pitch: 0.25}, {poseFlip: true, energy: 0})], mix(1.42, 1.52, ramp(f, CUT5, SEE)));
  }
  const TYRE = TY.from, CHAIN_CUT = P3.from - 2;
  if (f < TYRE) {
    // "I can see it from here."
    const am = priyaAmused(f, HERE + 4, -1, 30);
    const rest = ramp(f, HERE - 6, HERE + 4);
    return close([he, priya({pose: 'handsOnHips', from: 'pointDown', k: rest, turn: mix(-0.7, -0.5, rest) + am.headTurn * 0.4, tilt: am.headTilt, pitch: 0.25 * (1 - rest)}, {poseFlip: rest < 0.5, energy: 0})], SEE, TYRE, undefined, 830);
  }
  if (f < CHAIN_CUT) {
    // the evidence: his front tyre, flat on the road
    const m = f - TYRE;
    return (
      <Strip>
        <Focus s={mix(4.4, 4.9, m / (CHAIN_CUT - TYRE))} px={s2.x + FX * k2} py={s2.y - 22 * k2} cy={960}>
          <World f={f} light={L} bikes={['CHAPRII']} items={[{y: s2.y + 1, key: 'soft', node: <Place x={s2.x} y={s2.y} s={k2}><SoftTyre k={1 + 0.5 * pk(m, 2, 8)} /></Place>}]} />
        </Focus>
      </Strip>
    );
  }
  if (f < GL.from) {
    // "He doesn't even clean his own chain."
    const OWN = w('connection', 'p03_chain', 'HIS');
    const toCap = ramp(f, OWN, OWN + 10, EASE.inOut);
    const o: Over = {PLAN: {a: {pose: 'crossed', turn: mix(0.75, -0.5, toCap), tilt: 3}}, CAPTAIN: {a: {pose: 'clipboard', pitch: 0.4 * (1 - toCap), turn: 0.7 * toCap}}};
    return <Focus s={mix(2.0, 2.1, ramp(f, CHAIN_CUT, GL.from))} px={150} py={1150} cy={970}><World f={f} light={L} her="parked" people={others(o)} /></Focus>;
  }
  // the evidence: his own chain
  const g = f - GL.from;
  return (
    <Strip>
      <Focus s={mix(4.6, 5.0, g / GL.len)} px={s2.x + 24 * k2} py={s2.y - 34 * k2} cy={960}>
        <World f={f} light={L} bikes={['CAPTAIN', 'CHAPRII']} her="parked" items={[...soft, {y: s2.y + 1, key: 'dirt', node: <Place x={s2.x} y={s2.y} s={k2}><DirtyChain /></Place>}]} />
      </Focus>
    </Strip>
  );
};

/* ================================================================== 4. The self-proclaimed expert ================================================================== */
const E_MARK: Record<Who9, Pt> = {...MARK, CAPTAIN: {x: 102, y: 1530}, PLAN: {x: 286, y: 1470}, CHAPRII: {x: 660, y: 1500}, CREATOR: {x: 530, y: 1462}, LATIF: {x: 410, y: 1505}};
/** the frames the three talk over one another (speech marks): local to the scene, for the sound map */
export const CHAOS_AT = [-3, 1, 5, 9, 13, 17, 21, 25].map((d) => bt('expert', 'chaos').from + d);
/** local frame the Captain's open hand goes up */
export const HAND_AT = bt('expert', 'c01_briefing').from;
export const ExpertScene: React.FC = () => {
  const f = useSF();
  const R2 = bt('expert', 'r02_teach'), Y3 = bt('expert', 'y03_formation'), R3 = bt('expert', 'r03_exactly'), CH = bt('expert', 'chaos'), C1 = bt('expert', 'c01_briefing'), AT = bt('expert', 'attend');
  const L = 0.38;
  const priya = (a: Act, more?: Partial<RF>): Person => ({who: 'PRIYA', ...MARK.PRIYA, a: {tic: false, ...a}, more});
  const man = (who: Who9, a: Act, more?: Partial<RF>, p: Pt = E_MARK[who], ph?: number): Person => ({who, ...p, a: {tic: false, ...a}, more, ph});
  const watchers = (o: {plan?: Act; cap?: Act; capMore?: Partial<RF>} = {}): Person[] => [
    man('CAPTAIN', {pose: 'clipboard', pitch: 0.2, ...o.cap}, o.capMore), man('PLAN', {pose: 'crossed', turn: 0.7, ...o.plan}),
  ];
  // what she does with her hands while she explains it: one, a gap, no
  const SAFE = w('expert', 'y03_formation', 'SAFE'), NOC = w('expert', 'y03_formation', 'NO'), RIG = w('expert', 'y03_formation', 'RIGHT');
  const TURN = R2.end; // she turns to him on the last word of his offer
  const her = (): Person => {
    if (f < TURN) { const h = priyaListening(-1); return priya({pose: 'idle', turn: h.headTurn}); }
    const n = priyaNoticed(f, TURN, -1);
    const base = {turn: n.headTurn, tilt: n.headTilt, pitch: n.headPitch};
    if (f < Y3.from - 4) return priya({pose: 'idle', ...base});
    if (f < SAFE - 4) return priya({pose: 'scold', from: 'idle', k: ramp(f, Y3.from - 4, Y3.from + 4), ...base}, {energy: 0});
    if (f < NOC - 6) return priya({pose: 'calmDown', from: 'scold', k: ramp(f, SAFE - 4, SAFE + 5), ...base}, {energy: 0.5});
    if (f < RIG - 6) return priya({pose: 'handsOnHips', from: 'calmDown', k: ramp(f, NOC - 6, NOC + 4), turn: -0.42 + 0.2 * Math.sin((f - NOC) / 7) * (1 - ramp(f, NOC + 24, NOC + 30)), tilt: -1.6}, {energy: 0});
    const am = priyaAmused(f, RIG - 4, -1, 60);
    return priya({pose: 'handsOnHips', turn: -0.42 + am.headTurn * 0.4, tilt: am.headTilt, pitch: am.headPitch});
  };
  const trio = (o: Partial<Record<'CHAPRII' | 'CREATOR' | 'LATIF', {a: Act; more?: Partial<RF>; ph?: number; p?: Pt}>> = {}): Person[] => [
    man('CREATOR', {pose: 'tripodCarry', turn: 0.75, ...o.CREATOR?.a}, o.CREATOR?.more, o.CREATOR?.p, o.CREATOR?.ph),
    man('LATIF', {pose: 'idle', turn: 0.8, ...o.LATIF?.a}, o.LATIF?.more, o.LATIF?.p, o.LATIF?.ph),
    man('CHAPRII', {pose: 'idle', turn: 0.8, ...o.CHAPRII?.a}, o.CHAPRII?.more, o.CHAPRII?.p, o.CHAPRII?.ph),
  ];
  const ILL = w('expert', 'r02_teach', "I'LL"), FO = w('expert', 'r02_teach', 'FORMATION');
  const offer: Act = f < ILL - 3 ? {pose: 'calmDown', from: 'idle', k: ramp(f, R2.from - 2, R2.from + 6), turn: 0.7}
    : {pose: 'handsOnHips', from: 'calmDown', k: ramp(f, ILL - 3, ILL + 5), turn: 0.7, tilt: f >= FO ? 5 : 0, mood: 'proud', emote: {kind: 'sparkle', at: FO + 2, dur: 22}};
  const CUT0 = R2.from + 12;
  if (f < CUT0) {
    // the Captain starts the briefing; three of his five walk off towards her, and one is already talking
    const g = (who: 'CHAPRII' | 'CREATOR' | 'LATIF', d: number, from: Pt) => walk(f, d, 20 + d, from, E_MARK[who]);
    return (
      <Focus s={mix(1.0, 1.06, ramp(f, 0, CUT0))} px={540} py={1250} cy={1230}>
        <World f={f} light={L} her="parked" people={[
          ...watchers({cap: {pose: 'clipboard', pitch: 0.1, turn: mix(0, 0.6, ramp(f, 8, 18))}, plan: {turn: mix(0.2, 0.75, ramp(f, 6, 16))}}),
          ...trio({CHAPRII: {a: offer, p: g('CHAPRII', 0, AT_BIKE)}, CREATOR: {a: {}, p: g('CREATOR', 3, C_MARK.CREATOR)}, LATIF: {a: {}, p: g('LATIF', 6, C_MARK.LATIF)}}),
          priya({pose: 'watch', from: 'idle', k: 1 - ramp(f, 14, 24), turn: -0.2 * ramp(f, 14, 24), pitch: 0.2 * (1 - ramp(f, 14, 24))}),
        ]} />
      </Focus>
    );
  }
  if (f < TURN) {
    // "Don't worry. I'll teach you how we ride in formation."
    return (
      <Focus s={mix(1.66, 1.78, ramp(f, CUT0, TURN))} px={610} py={1165} cy={970}>
        <World f={f} light={L} her="parked" people={[...watchers(), ...trio({CHAPRII: {a: offer}}), her()]} />
      </Focus>
    );
  }
  const CUTW = w('expert', 'y03_formation', 'AND') - 2;
  const droop = ramp(f, SAFE, RIG);
  const hisFace: Act = {pose: 'idle', from: 'handsOnHips', k: ramp(f, SAFE + 4, SAFE + 24), turn: 0.8, pitch: 0.3 * droop, mood: 'worried'};
  if (f < CUTW) {
    // she turns to him and says it: all of it, in order
    return (
      <Focus s={mix(1.8, 1.95, ramp(f, TURN, CUTW))} px={850} py={1170} cy={970}>
        <World f={f} light={L} her="parked" people={[...watchers(), ...trio({CHAPRII: {a: hisFace}}), her()]} />
      </Focus>
    );
  }
  const CUTR = RIG + 14;
  if (f < CUTR) {
    // the three of them, getting smaller
    return (
      <Focus s={mix(1.3, 1.4, ramp(f, CUTW, CUTR))} px={670} py={1190} cy={1010}>
        <World f={f} light={L} her="parked" people={[...watchers({plan: {turn: 0.85}}), ...trio({
          CHAPRII: {a: {...hisFace, emote: {kind: 'sweat', at: NOC + 6, dur: 30}}}, CREATOR: {a: {pitch: 0.25 * droop, turn: mix(0.75, 0.2, ramp(f, NOC + 10, NOC + 22))}},
          LATIF: {a: {pose: 'scolded', from: 'idle', k: ramp(f, NOC, NOC + 16), turn: 0.6}, more: {energy: 0}},
        }), her()]} />
      </Focus>
    );
  }
  const CUTC = CH.from - 4;
  if (f < CUTC) {
    // the push on him, the lie
    const EX = w('expert', 'r03_exactly', 'EXACTLY'), SAY = w('expert', 'r03_exactly', 'SAY');
    const a: Act = f < R3.from ? {pose: 'idle', turn: 0.8, pitch: 0.3, emote: {kind: 'sweat', at: CUTR + 1, dur: R3.from - CUTR + 8}}
      : f < EX - 4 ? {pose: 'shrug', from: 'idle', k: 0.5 * ramp(f, R3.from, R3.from + 8), turn: 0.6, pitch: 0.1}
      : {pose: 'thumbsUp', from: 'shrug', k: mix(0.5, 1, ramp(f, EX - 4, EX + 6)), turn: 0.7, tilt: f >= SAY ? 5 : 0};
    return (
      <Focus s={mix(2.15, 2.5, ramp(f, CUTR, CUTC))} px={E_MARK.CHAPRII.x - 10} py={1120} cy={950}>
        <World f={f} light={L} her="parked" people={[...watchers(), ...trio({CHAPRII: {a}, LATIF: {a: {pose: 'scolded', turn: 0.4}, more: {energy: 0}}}), her()]} />
      </Focus>
    );
  }
  // from the Captain's first word they all turn to him, one after the other, and stand like schoolboys
  const t = (d: number) => mix(0.8, -0.85, ramp(f, C1.from + 4 + d, C1.from + 11 + d, EASE.inOut));
  const sorry = (d: number) => ramp(f, C1.from + 30 + d, C1.from + 38 + d);
  if (f < C1.from) {
    // all three at once
    const l = f - CUTC;
    const hp = (who: Who9) => head(E_MARK[who], 182);
    const marks = CHAOS_AT.map((tt, i) => { const who = (['CHAPRII', 'LATIF', 'CREATOR'] as Who9[])[i % 3], p = hp(who); return <Talk key={i} f={f} at={tt} x={p.x} y={p.y - (i % 2) * 22} side={i % 2 ? -1 : 1} s={1.05} dur={12} />; });
    return (
      <Focus s={mix(1.42, 1.5, ramp(f, CUTC, C1.from))} px={600} py={1185} cy={1000}>
        <World f={f} light={L} her="parked" top={marks} people={[...watchers(), ...trio({
          CHAPRII: {a: {pose: 'point', from: 'thumbsUp', k: ramp(l, 0, 6), turn: 0.7, tilt: 4 * Math.sin(l / 3)}},
          LATIF: {a: {pose: 'offer', from: 'scolded', k: ramp(l, 2, 8), tilt: 3 * Math.sin(l / 3 + 2)}, more: {hold: {main: HOLD.bottle()}}},
          CREATOR: {a: {pose: 'tripodCarry', turn: 0.8, tilt: 4 * Math.sin(l / 3 + 4)}},
        }), priya({pose: 'handsOnHips', turn: priyaListening(-1).headTurn})]} />
      </Focus>
    );
  }
  const WIDE = C1.from + 30;
  const up = ramp(f, C1.from - 1, C1.from + 6);
  if (f < WIDE) {
    // one open hand, and one sentence
    return (
      <Focus s={mix(1.9, 2.0, ramp(f, C1.from, WIDE))} px={170} py={1160} cy={980}>
        <World f={f} light={L} her="parked" people={[...watchers({cap: {pose: 'wave', from: 'clipboard', k: up, turn: 0.45, pitch: 0}, capMore: {energy: 0}, plan: {turn: mix(0.7, 0.2, ramp(f, C1.from + 4, C1.from + 12))}}), ...trio({CHAPRII: {a: {turn: t(0)}}, LATIF: {a: {turn: t(3)}}, CREATOR: {a: {turn: t(6)}}})]} />
      </Focus>
    );
  }
  // everyone faces the Captain
  const down = ramp(f, AT.from, AT.from + 10);
  return (
    <Focus s={mix(1.0, 1.06, ramp(f, WIDE, AT.end))} px={540} py={1250} cy={1230}>
      <World f={f} light={L} her="parked" people={[
        ...watchers({cap: {pose: 'handsOnHips', from: 'wave', k: down, turn: 0.45}, capMore: {energy: 0}, plan: {turn: mix(0.2, -0.6, ramp(f, AT.from, AT.from + 10))}}),
        ...trio({
          CHAPRII: {a: {pose: 'scolded', from: 'point', k: sorry(0), turn: t(0)}, more: {energy: 0.5}},
          LATIF: {a: {pose: 'scolded', from: 'offer', k: sorry(4), turn: t(3)}, more: {energy: 0.5, hold: {main: HOLD.bottle()}}},
          CREATOR: {a: {pose: 'tripodCarry', turn: t(6), pitch: 0.3 * sorry(8)}},
        }),
        priya({pose: 'idle', from: 'handsOnHips', k: ramp(f, C1.from + 6, C1.from + 16), turn: mix(-0.22, -0.5, ramp(f, C1.from + 4, C1.from + 12))}),
      ]} />
    </Focus>
  );
};
