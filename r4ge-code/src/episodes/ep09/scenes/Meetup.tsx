import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {RiderFront} from '../../../components/characters';
import {priyaAmused, priyaListening, priyaNoticed} from '../../../components/characters/v3/Ep09PriyaActing';
import {C4, Pill, pk} from '../../../components/edu4/kit';
import {KolkataMeetPoint, MEETPOINT} from '../../../components/env/KolkataMeetPoint';
import {BIKE, MotoRider, Motorcycle} from '../../../components/moto';
import type {BikePose} from '../../../components/moto/geometry';
import type {Hold} from '../../../components/characters/ep09/hold';
import {CameraSide, CleaningCloth, HOLD, Tripod} from '../../../components/props/ep09';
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
const MARK: Record<Who9, Pt> = {CAPTAIN: {x: 92, y: 1468}, PLAN: {x: 200, y: 1520}, LATIF: {x: 345, y: 1466}, CREATOR: {x: 480, y: 1474}, CHAPRII: {x: 640, y: 1446}, PRIYA: {x: 958, y: 1480}};
const TRIPOD: Pt = {x: 405, y: 1498};
/** the R15 rider polishing the tank of his own bike before she comes */
const POLISH: Pt = {x: 600, y: 1424};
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
  /** the same for the R15 rider's own bike (the connection scene: clear of the man standing at her tank) */
  shift2?: number;
  items?: Item[];
  /** drawn over everything, in set pixels (emotion marks) */
  top?: React.ReactNode;
};
const MEN: Who9[] = ['CAPTAIN', 'CHAPRII', 'CREATOR', 'LATIF', 'PLAN'];
const WATCH: Who9[] = ['CAPTAIN', 'PLAN'];
const THREE: Who9[] = ['CHAPRII', 'CREATOR', 'LATIF'];
const World: React.FC<WorldProps> = ({f, light = 0.15, bikes = MEN, her = null, people = [], tripod, shift = 0, shift2 = 0, items = [], top}) => {
  const all: Item[] = [...items];
  for (const b of bikes) {
    const i = ORDER.indexOf(b), s = LINE[i], x = s.x + (i >= 3 ? shift : i === 2 ? shift2 : 0);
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


/* ---------- acting tracks: every arm change is a keyed, eased blend that starts from where the arm was ---------- */
type AP = RF['pose'];
/** one arm key: from frame `t` the arms go to `pose` over `d` frames. `at` = RiderFront propAt, `kf` = a caller-eased amount instead of the timed blend */
type K = {t: number; pose: AP; d?: number; at?: number; flip?: boolean; hold?: Hold; e?: number; from?: AP; kf?: number};
const arms = (f: number, keys: K[]): {a: Act; more: Partial<RF>} => {
  let i = 0;
  while (i + 1 < keys.length && f >= keys[i + 1].t) i++;
  const c = keys[i], d = c.d ?? 10, from = c.from ?? (i ? keys[i - 1].pose : undefined);
  const u = i === 0 ? 1 : Math.max(0, Math.min(1, (f - c.t) / d));
  const k = c.kf ?? EASE.inOut(u);
  // a small anticipation in the shoulders as the move starts, and a settle after it lands
  const s = f - c.t - d;
  const antic = i > 0 && c.kf === undefined && u < 0.3 ? -0.1 * Math.sin((u / 0.3) * Math.PI) : 0;
  const settle = i > 0 && c.kf === undefined && s >= 0 && s < 8 ? 0.12 * Math.sin((s / 8) * Math.PI) * (1 - s / 8) : 0;
  return {a: {pose: c.pose, from, k, tic: false}, more: {propAt: c.at, poseFlip: c.flip, hold: c.hold, energy: c.e, shrug: antic + settle}};
};
/** a value track: at each key [t, v, d] the value eases to v over d frames (default 8) */
const tr = (f: number, keys: [number, number, number?][]): number => {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) v = mix(v, keys[i][1], ramp(f, keys[i][0], keys[i][0] + (keys[i][2] ?? 8), EASE.inOut));
  return v;
};
const mk = (who: Who9, p: Pt, ar: {a: Act; more: Partial<RF>}, h: Partial<Act> = {}, more: Partial<RF> = {}): Person =>
  ({who, ...p, a: {...ar.a, ...h}, more: {...ar.more, ...more, shrug: (ar.more.shrug ?? 0) + (more.shrug ?? 0)}});
/** walking between two marks in steps: the body moves one step at a time, bobs, and the weight goes from hip to hip */
const steps = (f: number, a: number, b: number, p: Pt, q: Pt): {p: Pt; sway?: RF['sway']} => {
  if (f <= a) return {p};
  if (f >= b) return {p: q};
  const n = Math.max(2, Math.round((b - a) / 7)), ph = ((f - a) / (b - a)) * n, i = Math.min(n - 1, Math.floor(ph)), u = ph - i;
  const k = (i + EASE.inOut(u)) / n, lift = Math.sin(u * Math.PI), side = i % 2 ? 1 : -1, env = Math.min(1, (f - a) / 3, (b - f) / 3);
  return {p: {x: mix(p.x, q.x, k), y: mix(p.y, q.y, k) - lift * 4}, sway: {hip: side * 2.8 * lift * env, lean: side * 1.8 * lift * env, crouch: 1.4 * (1 - lift) * env}};
};
const only = (people: Person[], drop: Who9[] = []) => people.filter((p) => !drop.includes(p.who));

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
  // the sleeper: breathing; a flinch (the anticipation), then up in ten frames past upright, and a settle. His gloves never leave the grips
  const l = f - WK.from;
  const u = Math.max(0, Math.min(1, (l - 2) / 10)), back = 1 + 2.4 * Math.pow(u - 1, 3) + 1.4 * Math.pow(u - 1, 2);
  const up = l < 0 ? 0 : l < 2 ? -0.05 * (l / 2) : mix(-0.05, 1, back);
  const upC = Math.max(0, Math.min(1, up));
  const breath = Math.sin(f / 9) * (1 - upC);
  const down: BikePose = {...DOWN, shoulder: [DOWN.shoulder[0], DOWN.shoulder[1] - breath * 1.2], head: [DOWN.head[0], DOWN.head[1] - breath * 0.8]};
  const yaw = tr(l, [[0, 0], [12, -1, 6], [20, 1, 7]]);
  const TIME = w('meet', 'p01_ontime', 'TIME'), ON = w('meet', 'p01_ontime', 'ON'), THIS = w('meet', 'p01_ontime', 'THIS'), LAST = w('meet', 'p01b_night', 'LAST'), NIGHT = w('meet', 'p01b_night', 'NIGHT');
  const twitch = f >= TIME + 6 && f < TIME + 16 ? Math.sin(((f - TIME - 6) / 10) * Math.PI) : 0; // he almost hears it
  const sleeper: Item = {y: NAP.y, key: 'nap', node: (
    <Place x={NAP.x} y={NAP.y} s={sc(NAP.y)}>
      <MotoRider {...BIKE9.LATIF} look={LOOK9.LATIF} frame={f} speed={0} headlight={false} pose={poseMix(down, UP, up)} headTilt={mix(58 - twitch * 8, -6 - 8 * Math.abs(yaw), upC)}
        act={{idle: upC, gaze: [yaw, 0], stop: 1}}
        emote={l < 0 ? {kind: 'zzz', at: 0, dur: WK.from, side: 1} : l < 14 ? {kind: 'exclaim', at: WK.from + 3, dur: 11} : {kind: 'question', at: WK.from + 14, dur: 30}} />
    </Place>
  )};
  // the Classic rider at the nose of the bike: an open point at the sleeper, his watch, then a shrug to the others
  const plan = arms(f, [
    {t: 0, pose: 'crossed', flip: true}, {t: THIS - 4, pose: 'point', flip: true, d: 10}, {t: ON - 4, pose: 'watchTap', flip: true, d: 10, at: 0.04},
    {t: P1B.from - 5, pose: 'shrug', flip: true, d: 10, at: 0.96}, {t: NIGHT + 6, pose: 'crossed', flip: true, d: 12},
  ]);
  const fp = ramp(f, LAST + 4, LAST + 14, EASE.inOut);
  const shake = f > LAST + 12 ? 0.28 * Math.sin((f - LAST - 12) / 2.4) * (1 - ramp(f, LAST + 12, LAST + 34)) : 0;
  const people: Person[] = [
    mk('PLAN', {x: 905, y: 1512}, plan, {turn: tr(f, [[0, -0.75], [P1B.from - 4, -0.15, 10]]), pitch: tr(f, [[0, 0], [THIS - 3, 0.25], [P1B.from - 4, 0, 10]]), tilt: tr(f, [[0, 0], [P1B.from - 4, 4, 10]])}),
    // the Captain keeps his clipboard: the helmet drops and shakes, slowly
    mk('CAPTAIN', {x: 78, y: 1478}, arms(f, [{t: 0, pose: 'clipboard'}]), {turn: 0.5 * (1 - fp) + shake, pitch: mix(0.2, 0.8, fp)}),
    // the Creator has been filming him the whole time
    mk('CREATOR', {x: 168, y: 1538}, arms(f, [{t: 0, pose: 'phone', e: 0.4}]), {turn: 0.5, pitch: 0.1}),
    mk('CHAPRII', {x: 1012, y: 1462}, arms(f, [{t: 0, pose: 'idle'}, {t: LAST + 2, pose: 'laugh', d: 10}]), {turn: -0.7}),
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
  const SNAP = SN.from - 8; // the cut to the men comes on the end of her line, so the shot lasts over a second
  const CARD_END = K1.from + 40, BOAST = R4.from - 4, ROAST = P8.from - 4;
  const G = w('arrival', 'y01_morning', 'GOOD'), M1 = w('arrival', 'k01_million', 'ONE'), F1 = w('arrival', 'k01_million', 'FOLLOWERS'), MI = w('arrival', 'r04_million', 'MILLION');
  const FALL = w('arrival', 'p08_unread', "DON'T"), CO = w('arrival', 'p08_unread', 'COUNT'), N = w('arrival', 'p02_auditions', 'NOT');
  const CUT2 = w('arrival', 'p02_auditions', 'FOR') + 2, STARE = ST.from - 10;
  const FOLLOW = DE.from + 94; // the frames their helmets follow her along the road
  const WHISPER = K1.from + 22;

  /* ---- the six, one continuous performance each; the shots below only choose who is in frame ---- */
  const still = ramp(f, 6, 13);
  const laughBounce = (t0: number) => (f > t0 && f < t0 + 22 ? 0.22 * Math.abs(Math.sin((f - t0) / 2.3)) * (1 - ramp(f, t0 + 10, t0 + 22)) : 0);
  // the Captain: his clipboard never leaves his hands
  const captain = mk('CAPTAIN', MARK.CAPTAIN, arms(f, [{t: 0, pose: 'clipboard'}]),
    {turn: tr(f, [[0, 0], [4, -0.85], [FOLLOW, 0.8, 34], [P8.from + 14, 0.5], [P2.from - 2, 0.6], [STARE, 0.2]]), pitch: tr(f, [[0, 0.3], [6, 0], [P8.from + 14, 0.3], [P2.from - 2, 0], [STARE, 0.4]])});
  // the Classic rider: arms crossed; two palms down on "Relax", and back
  const plan = mk('PLAN', MARK.PLAN, arms(f, [{t: 0, pose: 'crossed'}, {t: P2.from - 4, pose: 'calmDown', d: 10, e: 0.3}, {t: P2.from + 26, pose: 'crossed', d: 12}]),
    {turn: tr(f, [[0, 0.55], [6, -0.85, 9], [FOLLOW, 0.5, 34], [P8.from - 2, 0.3], [P2.from - 4, 0.75], [STARE + 6, 0]]), tilt: tr(f, [[0, 0], [P8.from, 3], [STARE + 6, 3]]),
      emote: f >= STARE + 14 ? {kind: 'dots', at: STARE + 14, dur: 16} : undefined});
  // Latif: checking his watch; the arm comes down when she says good morning; he laughs at the R15 rider, tugs his jacket, checks himself in a mirror
  const H_LATIF: Pt = {x: 335, y: 1502};
  const latif = mk('LATIF', H_LATIF, arms(f, [
    {t: 0, pose: 'watch'}, {t: SNAP + 4, pose: 'idle', at: 0.97, d: 10}, {t: CO + 5, pose: 'laugh', flip: true, d: 10}, {t: PR.from + 12, pose: 'straighten', flip: true, d: 9},
    {t: PR.from + 26, pose: 'inspectBike', flip: true, d: 10, e: 0.4}, {t: N + 2, pose: 'idle', flip: true, d: 10},
  ]), {
    turn: tr(f, [[0, 0], [6, -0.85], [FOLLOW, 0.8, 34], [WHISPER, 0.7], [R4.from + 2, 0.9], [PR.from + 12, 0.3], [PR.from + 26, 0], [CUT2 + 9, -0.6]]),
    pitch: tr(f, [[0, 0.5], [6, 0]]), tilt: tr(f, [[0, 0], [WHISPER, 5], [F1, 0], [R4.from + 2, 6], [PR.from, 0]]),
    emote: f < 40 ? {kind: 'exclaim', at: 8, dur: 18} : f < BOAST ? {kind: 'exclaim', at: M1 + 10, dur: 22} : undefined,
  }, {shrug: laughBounce(CO + 8)});
  // the Creator: at his tripod; straightens up, a hand to his pocket, out with the phone; the phone goes back in the pocket before he tugs his jacket
  const creator = mk('CREATOR', MARK.CREATOR, arms(f, [
    {t: 0, pose: 'inspectBike', flip: true, e: 1 - still}, {t: SNAP + 1, pose: 'idle', flip: true, d: 9}, {t: SNAP + 10, pose: 'pocket', d: 9}, {t: SNAP + 20, pose: 'phone', at: 0.14, d: 11, e: 0.5},
    {t: PR.from, pose: 'pocket', at: 0.86, d: 9}, {t: PR.from + 10, pose: 'straighten', d: 9}, {t: N + 2, pose: 'idle', d: 10},
  ]), {
    turn: tr(f, [[0, 0], [9, -0.85], [FOLLOW, 0.8, 34], [SNAP + 20, 0.1], [WHISPER, 0.75], [F1 + 14, 0.2], [R4.from + 2, 0.8], [PR.from, 0.3], [CUT2 + 6, -0.6]]),
    pitch: tr(f, [[0, 0], [9, -0.3], [SNAP + 1, 0], [WHISPER, -0.5], [F1 + 14, 0], [R4.from + 2, -0.5], [PR.from, 0]]), tilt: tr(f, [[0, 0], [WHISPER, 9], [F1 + 14, 0]]),
    emote: f >= MI && f < ROAST + 20 ? {kind: 'question', at: MI + 4, dur: 22} : undefined,
  }, {shrug: laughBounce(CO + 4)});
  // the R15 rider: polishing his own bike; the cloth goes into his pocket when she says good morning
  const chaprii = mk('CHAPRII', POLISH, arms(f, [
    {t: 0, pose: 'wipe', flip: true, e: 1 - still}, {t: SNAP + 3, pose: 'pocket', flip: true, at: 0.86, d: 11}, {t: SNAP + 15, pose: 'idle', flip: true, d: 9},
    {t: R4.from - 4, pose: 'handsOnHips', flip: true, d: 10}, {t: CO - 5, pose: 'slump', flip: true, d: 11, e: 0.4}, {t: PR.from, pose: 'straighten', flip: true, d: 10}, {t: N + 2, pose: 'idle', flip: true, d: 10},
  ]), {
    turn: tr(f, [[0, 0], [12, -0.85], [FOLLOW, 0.8, 34], [WHISPER, -0.5], [F1, 0.9], [R4.from - 2, -0.35], [CO - 4, 0], [PR.from, 0.35], [CUT2 + 3, -0.6]]),
    pitch: tr(f, [[0, 0], [R4.from - 2, -0.25], [CO - 4, 0.45], [PR.from, 0]]), tilt: tr(f, [[0, 0], [R4.from - 2, -4], [CO - 4, 0]]),
    mood: f >= R4.from && f < CO - 4 ? 'proud' : undefined,
    emote: f < 60 ? {kind: 'exclaim', at: 16, dur: 16} : f < CARD_END ? {kind: 'exclaim', at: SNAP + 5, dur: 18} : f < BOAST ? {kind: 'exclaim', at: M1 + 6, dur: 26} : f < FALL ? {kind: 'sparkle', at: MI, dur: 22} : f < P2.from ? {kind: 'sweat', at: CO + 3, dur: 24} : {kind: 'sweat', at: N + 6, dur: 24},
  });
  // she steps round the nose of her bike, a hand up for "Hey, guys!", and down again
  const hw = steps(f, PA.from + 2, PA.from + 30, STEP, MARK.PRIYA);
  const priya = mk('PRIYA', hw.p, arms(f, [{t: 0, pose: 'idle'}, {t: Y1.from - 4, pose: 'wave', d: 10}, {t: G - 6, pose: 'idle', d: 11}]),
    {turn: tr(f, [[PA.from, 0], [PA.from + 24, -0.2], [Y1.from - 2, priyaListening(-1).headTurn]]), tilt: tr(f, [[0, 0], [Y1.from - 2, 3], [G - 4, 0]])}, {sway: hw.sway});
  const men = [captain, plan, latif, creator, chaprii];
  const all = [...men, priya];

  if (f < DE.from) {
    // an engine nobody knows: five helmets come round, one by one
    return <Focus s={mix(1.5, 1.58, ramp(f, 0, DE.from))} px={480} py={1185} cy={990}><World f={f} light={L} tripod people={only(men, ['CAPTAIN'])} /></Focus>;
  }
  if (f < PA.from) {
    const l = f - DE.from;
    // the pink front wheel, the slash on the fairing, the helmet
    if (l < 30) return <Detail f={f} l={l} n={30} p={[132.5, -31]} s={3.5} x0={-110} x1={330} speed={9} />;
    if (l < 60) return <Detail f={f} l={l - 30} n={30} p={[122, -60]} s={3.5} x0={0} x1={380} speed={8} />;
    if (l < 94) return <Detail f={f} l={l - 60} n={34} p={[80, -140]} s={4.4} x0={200} x1={500} speed={7} bikes={MEN} />;
    // the men, stopped in the middle of whatever they were doing; five helmets follow her along the road
    return <Strip><Focus s={mix(1.3, 1.36, (l - 94) / 36)} px={430} py={1210} cy={960}><World f={f} light={L} tripod people={men} /></Focus></Strip>;
  }
  if (f < Y1.from) {
    // wide: her bike in the gap, she steps round its nose
    return <Focus s={mix(1.0, 1.05, ramp(f, PA.from, Y1.from))} px={540} py={1250} cy={1230}><World f={f} light={L} tripod her="parked" people={all} /></Focus>;
  }
  if (f < SNAP) {
    // "Hey, guys! Good morning."
    return <Focus s={mix(1.85, 1.95, ramp(f, Y1.from, SNAP))} px={880} py={1180} cy={970}><World f={f} light={L} tripod her="parked" people={all} /></Focus>;
  }
  if (f < PROFILE_AT) {
    // the three of them: a cloth into a pocket, a watch arm down, a phone out of a pocket
    return <Focus s={mix(1.6, 1.68, ramp(f, SNAP, PROFILE_AT))} px={480} py={1185} cy={990}><World f={f} light={L} tripod her="parked" people={only(men, WATCH)} /></Focus>;
  }
  if (f < CARD_END) return <ProfileCard f={f - PROFILE_AT} />;
  if (f < BOAST) {
    // the whisper over the phone: one million
    return <Focus s={mix(1.72, 1.82, ramp(f, CARD_END, BOAST))} px={480} py={1165} cy={970}><World f={f} light={L} tripod her="parked" people={only(men, WATCH)} /></Focus>;
  }
  if (f < ROAST) {
    // "I also have one million." Chest out; the other two look at him
    return <Focus s={mix(1.86, 1.98, ramp(f, BOAST, ROAST))} px={520} py={1150} cy={965}><World f={f} light={L} tripod her="parked" people={only(men, WATCH)} /></Focus>;
  }
  if (f < FALL) {
    // the Classic rider does not even turn his head
    return <Focus s={mix(2.0, 2.1, ramp(f, ROAST, FALL))} px={150} py={1150} cy={970}><World f={f} light={L} tripod her="parked" people={only(men, THREE)} /></Focus>;
  }
  if (f < P2.from) {
    // "... don't count." He goes down like his front tyre; then all three pull their jackets straight
    return <Focus s={mix(1.5, 1.42, ramp(f, PR.from - 4, PR.from + 6, EASE.inOut))} px={480} py={1185} cy={990}><World f={f} light={L} tripod her="parked" people={only(men, WATCH)} /></Focus>;
  }
  if (f < CUT2) {
    // the Classic rider has seen enough
    return <Focus s={mix(2.0, 2.1, ramp(f, P2.from, CUT2))} px={150} py={1150} cy={970}><World f={f} light={L} tripod her="parked" people={only(men, THREE)} /></Focus>;
  }
  if (f < STARE) {
    // "... breakfast, not auditions": three men caught at it
    return <Focus s={mix(1.5, 1.58, ramp(f, CUT2, STARE))} px={480} py={1185} cy={990}><World f={f} light={L} tripod her="parked" people={only(men, WATCH)} /></Focus>;
  }
  // the stare: he turns to the camera and holds it
  return <Focus s={mix(2.5, 2.62, ramp(f, STARE, ST.end))} px={190} py={1090} cy={930}><World f={f} light={L} tripod her="parked" people={only(men, THREE)} /></Focus>;
};

/* ================================================================== 3. The special connection ================================================================== */
/** the others, out of the way: the Captain and the Classic rider watch, Latif and the Creator hover */
const C_MARK: Record<Who9, Pt> = {...MARK, LATIF: {x: 345, y: 1466}, CREATOR: {x: 485, y: 1474}, CHAPRII: {x: 425, y: 1462}};
const SHIFT = -110;
/** his own bike in the connection scene: further left, so its front wheel is clear of him when he stands at her tank */
const SHIFT2 = -160;
/** where he stands to wipe the tank of HER bike: clear of his own front wheel, about a metre from her */
const HER_TANK: Pt = {x: 600, y: 1424};
/** where the cloth lies on her tank once his hand is off it */
const CLOTH_AT: Pt = {x: 700, y: 1178};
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
  const s0 = SLOT('CHAPRII'), s2 = {x: s0.x + SHIFT2, y: s0.y}, k2 = sc(s2.y);
  const soft: Item[] = [{y: s2.y + 1, key: 'soft', node: <Place x={s2.x} y={s2.y} s={k2}><SoftTyre /></Place>}];
  const TOO = w('connection', 'r01_coincidence', 'TOO'), CR = w('connection', 'r01_coincidence', 'CRAZY'), RI = w('connection', 'r01_coincidence', 'RIGHT'), CO = w('connection', 'y02_common', 'COMMON');
  const PRE = w('connection', 'y09_pressure', 'PRESSURE'), FU = w('connection', 'r05_full', 'FULL'), LOW = w('connection', 'y10_low', 'LOW'), HERE = w('connection', 'y10_low', 'HERE'), INS = w('connection', 'r10_inside', 'INSIDE');
  const CUT1 = R1.end + 2, CUT2 = CL.from - 2, CUT3 = Y9.from - 6, CUT4 = R5.from - 10, CUT5 = Y10.from - 4, SEE = w('connection', 'y10_low', 'I') - 4, CHAIN_CUT = P3.from - 2;

  /* ---- the R15 rider: one continuous performance ---- */
  const frozen = ramp(f, Y9.from + 2, Y9.from + 10, EASE.inOut); // her question stops the cloth dead
  const um = ramp(f, R5.from - 4, R5.from + 6, EASE.inOut), full = ramp(f, FU - 4, FU + 5, EASE.inOut), unsh = 1 - ramp(f, Y10.from - 2, Y10.from + 9, EASE.inOut);
  const sag = ramp(f, LOW + 1, LOW + 12, EASE.inOut);
  const proud = ramp(f, R10.from - 2, R10.from + 8) * (1 - frozen);
  const hw = steps(f, CL.from + 13, CL.from + 27, C_MARK.CHAPRII, HER_TANK);
  const he = mk('CHAPRII', hw.p, arms(f, [
    {t: 0, pose: 'idle'}, {t: R1.from - 4, pose: 'point', d: 10}, {t: CR - 4, pose: 'shrug', d: 10}, {t: RI - 5, pose: 'thumbsUp', d: 10}, {t: CO + 2, pose: 'idle', d: 16},
    // a hand into his pocket, out with the cloth, three steps, the cloth down on her tank
    {t: CL.from - 2, pose: 'pocket', d: 9}, {t: CL.from + 8, pose: 'offer', at: 0.14, d: 9, hold: {main: HOLD.cloth()}, e: 0}, {t: CL.from + 25, pose: 'wipe', at: 0.03, d: 10, e: 1.3 * (1 - frozen)},
    // the cloth stays where it is: half a shrug with the rest of him, then he goes down
    {t: R5.from - 4, pose: 'shrug', from: 'wipe', kf: (0.26 * um + 0.2 * full) * unsh, at: 0.99, e: 0}, {t: LOW + 1, pose: 'slump', from: 'wipe', kf: 0.42 * sag, at: 0.99, e: 0},
  ]), {
    turn: tr(f, [[0, 0.3], [R1.from - 4, 0.75], [CL.from - 2, 0.3], [CL.from + 10, 0.7], [CL.from + 25, 0.3], [R10.from - 2, 0.8], [R10.from + 30, 0.45], [Y9.from + 2, 0.85], [R5.from - 3, 0.45], [FU - 3, 0.8], [Y10.from + 6, -0.5], [LOW + 1, -0.3, 11]]),
    pitch: tr(f, [[0, 0], [CL.from - 2, 0.3], [CL.from + 10, 0], [R10.from - 2, -0.25], [Y9.from + 2, 0], [Y10.from + 6, 0.3], [LOW + 1, 0.85, 11]]),
    tilt: tr(f, [[0, 0], [TOO, 5], [CO + 2, 0], [R10.from - 2, -5], [Y9.from + 2, 0], [PRE + 4, -5], [R5.from - 3, 0], [FU - 3, 6], [Y10.from, 0]]),
    mood: f >= CR - 2 && f < CO + 10 ? 'happy' : f >= R10.from && f < Y9.from ? 'proud' : f >= LOW ? 'worried' : undefined,
    emote: f < CL.from - 4 ? {kind: 'sparkle', at: RI, dur: 26} : f < R10.from ? {kind: 'idea', at: CL.from - 3, dur: 16} : f < Y9.from ? {kind: 'sparkle', at: INS + 2, dur: 22}
      : f < CUT4 ? {kind: 'question', at: PRE + 5, dur: 26} : f < FU ? {kind: 'dots', at: R5.from - 9, dur: FU - R5.from + 8} : f < LOW ? {kind: 'sweat', at: FU + 2, dur: 24} : {kind: 'sweat', at: LOW + 6, dur: 40},
  }, {sway: hw.sway, shrug: -0.5 * sag});

  /* ---- Priya ---- */
  const sh = ramp(f, CO - 6, CO + 3, EASE.inOut) * (1 - ramp(f, Y2.end - 8, Y2.end + 4, EASE.inOut));
  const am = f < R10.from ? priyaAmused(f, CO, -1, 30) : f < Y9.from ? priyaAmused(f, INS + 4, -1, 24) : priyaAmused(f, HERE + 4, -1, 30);
  const nod = f >= Y2.from && f < Y2.from + 14 ? 0.12 * Math.sin(((f - Y2.from) / 14) * Math.PI) : 0;
  const she = mk('PRIYA', MARK.PRIYA, arms(f, [
    {t: 0, pose: 'idle'}, {t: CO - 6, pose: 'shrug', from: 'idle', kf: 0.55 * sh},
    // a polite hand against the cloth, then her arms fold; she unfolds one to point, and both hands go to her hips
    {t: CL.from + 12, pose: 'calmDown', from: 'idle', flip: true, d: 10, e: 0.5}, {t: R10.from + 4, pose: 'crossed', flip: true, d: 13}, {t: Y10.from - 4, pose: 'pointDown', flip: true, d: 11}, {t: HERE - 6, pose: 'handsOnHips', flip: true, d: 13},
  ]), {
    turn: tr(f, [[0, 0], [4, priyaListening(-1).headTurn], [CUT1, -0.95, 6], [Y2.from + 12, -0.5, 10], [Y9.from - 4, -0.95], [PRE - 8, -0.5], [Y10.from - 2, -0.75], [HERE - 6, -0.5, 10]]) + am.headTurn * 0.4,
    tilt: am.headTilt + (f >= PRE && f < R5.from ? 4 * ramp(f, PRE, PRE + 6) * (1 - ramp(f, R5.from - 8, R5.from)) : 0),
    pitch: nod + tr(f, [[0, 0], [Y9.from - 4, 0.35], [PRE - 8, 0], [Y10.from - 2, 0.25], [HERE - 6, 0, 10]]),
  });
  const pair = [he, she];
  const hp = head(HER_TANK, 150);
  const hearts = <><Heart f={f} at={HEARTS_AT[0]} x={hp.x - 34} y={hp.y} s={1.0} dur={34} /><Heart f={f} at={HEARTS_AT[1]} x={hp.x - 60} y={hp.y + 14} s={0.8} dur={30} /><Heart f={f} at={HEARTS_AT[2]} x={hp.x - 20} y={hp.y - 6} s={0.9} dur={26} /></>;
  const W = (people: Person[], top?: React.ReactNode) => <World f={f} light={L} her="parked" shift={SHIFT} shift2={SHIFT2} people={people} items={soft} top={top} />;
  const two = (s: number, top?: React.ReactNode) => <Focus s={s} px={655} py={1180} cy={975}>{W(pair, top)}</Focus>;
  const close = (a: number, b: number, top?: React.ReactNode, px = 860) => <Focus s={mix(1.95, 2.08, ramp(f, a, b))} px={px} py={1175} cy={970}>{W(pair, top)}</Focus>;

  // two R15s side by side, and a man who believes in signs
  if (f < CUT1) return two(mix(1.4, 1.5, ramp(f, 0, CUT1, EASE.out)));
  // one look at her bike, one at his. "Yeah. It's a pretty common bike."
  if (f < CUT2) return close(CUT1, CUT2);
  // a hand to his pocket, the cloth, three steps to her bike
  if (f < R10.from) return two(mix(1.42, 1.5, ramp(f, CUT2, R10.from)), hearts);
  // "Let me. I know this bike inside out." Chest out, still wiping; she folds her arms
  if (f < CUT3) return close(R10.from, CUT3, hearts, 770);
  // so she tests him. One look down at his front wheel, then at him: "What's your tyre pressure?"
  if (f < CUT4) return two(mix(1.5, 1.58, ramp(f, CUT3, CUT4)));
  // "Umm... full?" The cloth has not moved
  if (f < CUT5) return <Focus s={mix(2.2, 2.34, ramp(f, CUT4, CUT5))} px={HER_TANK.x + 30} py={1110} cy={950}>{W(pair)}</Focus>;
  // she points; he looks at his own wheel and goes down with it
  if (f < SEE) return two(mix(1.42, 1.52, ramp(f, CUT5, SEE)));
  // "I can see it from here."
  if (f < TY.from) return close(SEE, TY.from, undefined, 770);
  if (f < CHAIN_CUT) {
    // the evidence: his front tyre, flat on the road
    const m = f - TY.from;
    return (
      <Strip>
        <Focus s={mix(4.4, 4.9, m / (CHAIN_CUT - TY.from))} px={s2.x + FX * k2} py={s2.y - 22 * k2} cy={960}>
          <World f={f} light={L} bikes={['CHAPRII']} shift2={SHIFT2} items={[{y: s2.y + 1, key: 'soft', node: <Place x={s2.x} y={s2.y} s={k2}><SoftTyre k={1 + 0.5 * pk(m, 2, 8)} /></Place>}]} />
        </Focus>
      </Strip>
    );
  }
  if (f < GL.from) {
    // "He doesn't even clean his own chain." Nobody here moves a hand
    const OWN = w('connection', 'p03_chain', 'HIS');
    const toCap = ramp(f, OWN, OWN + 10, EASE.inOut);
    const watchers = [
      mk('CAPTAIN', MARK.CAPTAIN, arms(f, [{t: 0, pose: 'clipboard'}]), {pitch: 0.4 * (1 - toCap), turn: 0.7 * toCap}),
      mk('PLAN', MARK.PLAN, arms(f, [{t: 0, pose: 'crossed'}]), {turn: mix(0.75, -0.5, toCap), tilt: 3}),
      mk('LATIF', C_MARK.LATIF, arms(f, [{t: 0, pose: 'idle'}]), {turn: 0.8}),
      mk('CREATOR', C_MARK.CREATOR, arms(f, [{t: 0, pose: 'tripodCarry'}]), {turn: 0.6}),
    ];
    return <Focus s={mix(2.0, 2.1, ramp(f, CHAIN_CUT, GL.from))} px={150} py={1150} cy={970}><World f={f} light={L} her="parked" shift2={SHIFT2} people={watchers} /></Focus>;
  }
  // the evidence: his own chain
  const g = f - GL.from;
  return (
    <Strip>
      <Focus s={mix(4.6, 5.0, g / GL.len)} px={s2.x + 24 * k2} py={s2.y - 34 * k2} cy={960}>
        <World f={f} light={L} bikes={['CHAPRII']} shift2={SHIFT2} items={[...soft, {y: s2.y + 1, key: 'dirt', node: <Place x={s2.x} y={s2.y} s={k2}><DirtyChain /></Place>}]} />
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
  const SAFE = w('expert', 'y03_formation', 'SAFE'), NOC = w('expert', 'y03_formation', 'NO'), RIG = w('expert', 'y03_formation', 'RIGHT');
  const ILL = w('expert', 'r02_teach', "I'LL"), FO = w('expert', 'r02_teach', 'FORMATION'), EX = w('expert', 'r03_exactly', 'EXACTLY'), SAY = w('expert', 'r03_exactly', 'SAY');
  const TURN = R2.end; // she turns to him on the last word of his offer
  const CUT0 = R2.from + 12, CUTW = w('expert', 'y03_formation', 'AND') - 2, CUTR = RIG + 14, CUTC = CH.from - 4, WIDE = C1.from + 30;
  const droop = ramp(f, SAFE, RIG);
  // from the Captain's first word they all turn to him, one after the other, and stand like schoolboys
  const toCap = (d: number): [number, number, number] => [C1.from + 4 + d, -0.85, 8];
  const chat = (ph: number) => (f >= CUTC && f < C1.from + 4 ? 4 * Math.sin((f - CUTC) / 3 + ph) * (1 - ramp(f, C1.from - 2, C1.from + 4)) : 0);

  // the Captain: clipboard in both hands; on "Guys" one hand lets go and comes up open, the board stays against his chest; then both hands again
  const captain = mk('CAPTAIN', E_MARK.CAPTAIN, arms(f, [{t: -99, pose: 'clipboard'}, {t: C1.from - 4, pose: 'boardCall', d: 10}, {t: AT.from, pose: 'clipboard', d: 11}]),
    {turn: tr(f, [[0, 0], [8, 0.6, 10], [C1.from - 4, 0.45]]), pitch: tr(f, [[0, 0.1], [C1.from - 4, 0]])});
  const plan = mk('PLAN', E_MARK.PLAN, arms(f, [{t: -99, pose: 'crossed'}]), {turn: tr(f, [[0, 0.2], [6, 0.75, 10], [CUTW, 0.85], [C1.from + 4, 0.2], [AT.from, -0.6, 10]])});
  // the R15 rider: his hand comes off the cloth (it stays on her tank), palms down for "Don't worry", hands on hips, and so on down to the schoolboy
  const hw = steps(f, 2, 20, HER_TANK, E_MARK.CHAPRII);
  const chaprii = mk('CHAPRII', hw.p, arms(f, [
    {t: -99, pose: 'wipe', e: 0}, {t: 0, pose: 'idle', at: 0.02, d: 10}, {t: R2.from - 4, pose: 'calmDown', d: 10, e: 0.4}, {t: ILL - 4, pose: 'handsOnHips', d: 10}, {t: SAFE + 4, pose: 'idle', d: 18},
    {t: R3.from - 3, pose: 'shrug', d: 11}, {t: EX - 5, pose: 'thumbsUp', d: 11}, {t: CUTC - 2, pose: 'point', d: 10}, {t: C1.from + 30, pose: 'scolded', d: 10, e: 0.5},
  ]), {
    turn: tr(f, [[0, 0.8], [R3.from - 3, 0.6], [EX - 5, 0.7], toCap(0)]), pitch: 0.3 * droop * (1 - ramp(f, EX - 5, EX + 5)), tilt: tr(f, [[0, 0], [FO, 5], [SAFE, 0], [SAY, 5], [CUTC, 0]]) + chat(0),
    mood: f >= ILL && f < SAFE ? 'proud' : f >= SAFE && f < EX ? 'worried' : undefined,
    emote: f < SAFE ? {kind: 'sparkle', at: FO + 2, dur: 22} : f < CUTR ? {kind: 'sweat', at: NOC + 6, dur: 30} : {kind: 'sweat', at: CUTR + 1, dur: R3.from - CUTR + 8},
  }, {sway: hw.sway});
  const lw = steps(f, 6, 24, C_MARK.LATIF, E_MARK.LATIF);
  const latif = mk('LATIF', lw.p, arms(f, [{t: -99, pose: 'idle'}, {t: NOC, pose: 'scolded', d: 16, e: 0}, {t: CUTC, pose: 'shrug', d: 10}, {t: C1.from + 34, pose: 'scolded', d: 10, e: 0.5}]),
    {turn: tr(f, [[0, 0.8], [NOC, 0.6, 16], [CUTC, 0.8], toCap(3)]), tilt: chat(2)}, {sway: lw.sway});
  const cw = steps(f, 3, 21, C_MARK.CREATOR, E_MARK.CREATOR);
  const creator = mk('CREATOR', cw.p, arms(f, [{t: -99, pose: 'tripodCarry'}]),
    {turn: tr(f, [[0, 0.75], [NOC + 10, 0.2, 12], [CUTC, 0.8], toCap(6)]), pitch: 0.25 * droop * (1 - ramp(f, CUTC, CUTC + 6)) + 0.3 * ramp(f, C1.from + 38, C1.from + 48), tilt: chat(4)}, {sway: cw.sway});
  // Priya: hands off her hips, one finger up for the first rule, two flat palms for the gap, hands on hips for "no chasing"
  const n = priyaNoticed(f, TURN, -1), am = priyaAmused(f, RIG - 4, -1, 60), li = priyaListening(-1);
  const priya = mk('PRIYA', MARK.PRIYA, arms(f, [
    {t: -99, pose: 'handsOnHips'}, {t: 2, pose: 'idle', d: 11}, {t: Y3.from - 4, pose: 'scold', d: 10, e: 0}, {t: SAFE - 5, pose: 'calmDown', d: 11, e: 0.4}, {t: NOC - 6, pose: 'handsOnHips', d: 11}, {t: C1.from + 6, pose: 'idle', d: 11},
  ]), {
    turn: tr(f, [[0, -0.5], [14, li.headTurn, 10], [TURN, n.headTurn, 1], [NOC - 6, -0.42], [RIG - 6, -0.42 + am.headTurn * 0.4, 1], [CUTC, li.headTurn], [C1.from + 4, -0.5]]) + (f >= NOC && f < NOC + 30 ? 0.2 * Math.sin((f - NOC) / 7) * (1 - ramp(f, NOC + 24, NOC + 30)) : 0),
    tilt: f < TURN ? 0 : f < NOC - 6 ? n.headTilt : f < RIG - 6 ? -1.6 : f < CUTC ? am.headTilt : 0,
    pitch: f < TURN ? 0 : f < NOC - 6 ? n.headPitch : f < RIG - 6 ? 0 : f < CUTC ? am.headPitch : 0,
  });
  const watchers = [captain, plan], trio = [creator, latif, chaprii], all = [...watchers, ...trio, priya];
  // the cloth he left on her tank (the ending has him lift it off)
  const cloth: Item[] = [{y: HER_TANK.y - 1, key: 'cloth', node: <Place x={CLOTH_AT.x} y={CLOTH_AT.y} s={sc(HER_TANK.y) * 1.5}><CleaningCloth state="wiping" /></Place>}];
  const W = (people: Person[], top?: React.ReactNode) => <World f={f} light={L} her="parked" people={people} items={cloth} top={top} />;

  // the Captain starts the briefing; three of his five walk off towards her, and one is already talking
  if (f < CUT0) return <Focus s={mix(1.0, 1.06, ramp(f, 0, CUT0))} px={540} py={1250} cy={1230}>{W(all)}</Focus>;
  // "Don't worry. I'll teach you how we ride in formation."
  if (f < TURN) return <Focus s={mix(1.66, 1.78, ramp(f, CUT0, TURN))} px={610} py={1165} cy={970}>{W(all)}</Focus>;
  // she turns to him and says it: all of it, in order
  if (f < CUTW) return <Focus s={mix(1.8, 1.95, ramp(f, TURN, CUTW))} px={850} py={1170} cy={970}>{W(all)}</Focus>;
  // the three of them, getting smaller
  if (f < CUTR) return <Focus s={mix(1.3, 1.4, ramp(f, CUTW, CUTR))} px={670} py={1190} cy={1010}>{W(all)}</Focus>;
  // the push on him, the lie
  if (f < CUTC) return <Focus s={mix(2.15, 2.5, ramp(f, CUTR, CUTC))} px={E_MARK.CHAPRII.x - 10} py={1120} cy={950}>{W(all)}</Focus>;
  if (f < C1.from) {
    // all three at once
    const hp = (who: Who9) => head(E_MARK[who], 182);
    const marks = CHAOS_AT.map((tt, i) => { const who = (['CHAPRII', 'LATIF', 'CREATOR'] as Who9[])[i % 3], p = hp(who); return <Talk key={i} f={f} at={tt} x={p.x} y={p.y - (i % 2) * 22} side={i % 2 ? -1 : 1} s={1.05} dur={12} />; });
    return <Focus s={mix(1.42, 1.5, ramp(f, CUTC, C1.from))} px={600} py={1185} cy={1000}>{W(all, marks)}</Focus>;
  }
  // one open hand, and one sentence
  if (f < WIDE) return <Focus s={mix(1.9, 2.0, ramp(f, C1.from, WIDE))} px={170} py={1160} cy={980}>{W(only(all, ['PRIYA']))}</Focus>;
  // everyone faces the Captain
  return <Focus s={mix(1.0, 1.06, ramp(f, WIDE, AT.end))} px={540} py={1250} cy={1230}>{W(all)}</Focus>;
};
