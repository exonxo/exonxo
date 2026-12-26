import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {RiderFront} from '../../../components/characters';
import {priyaAmused, priyaListening} from '../../../components/characters/v3/Ep09PriyaActing';
import {C4, Pill, pk} from '../../../components/edu4/kit';
import {KolkataMeetPoint, MEETPOINT} from '../../../components/env/KolkataMeetPoint';
import {BIKE, MotoRider, Motorcycle} from '../../../components/moto';
import type {Hold} from '../../../components/characters/ep09/hold';
import {CameraSide, HOLD, Tripod} from '../../../components/props/ep09';
import {EASE, ramp} from '../../../lib/anim';
import {BIKE9, LOOK9, ORDER, type Who9} from '../cast';
import {ProfileCard} from '../ui';
import {TitleCard} from './Chat';
import {Focus, FrameSvg, Parked, Place, Stander, bt, mix, useSF, w, type Act} from './common';

/**
 * Ep09 scenes 1b to 3 at the Kolkata meetup point: 5:30 AM, the arrival, the "special connection".
 *
 * One world for all three. The six bikes stand in one angled line at the far kerb, facing right, leader first
 * (index = riding order: Captain, Priya, R15 rider, Creator, Latif, Classic). The riders stand on the near side of
 * the road. The camera is `Focus` on that world; the detail shots are the same world seen through a wide strip.
 */
type RF = React.ComponentProps<typeof RiderFront>;
type Pt = {x: number; y: number};
type Person = Pt & {who: Who9; a?: Act; more?: Partial<RF>; ph?: number; /** squash and stretch of the whole figure about its ground point */ xf?: {sx: number; sy: number; rot: number}};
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
    const st = <Stander who={p.who} f={f + ph} x={p.x} y={p.y} s={sc(p.y)} a={a} more={p.more} />;
    all.push({y: p.y, key: `p-${p.who}`, node: p.xf ? <g transform={`translate(${p.x} ${p.y}) rotate(${p.xf.rot.toFixed(2)}) scale(${p.xf.sx.toFixed(4)} ${p.xf.sy.toFixed(4)}) translate(${-p.x} ${-p.y})`}>{st}</g> : st});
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
/** where Latif stands (the same mark in the arrival scene) */
const H_LATIF: Pt = {x: 335, y: 1502};
const MB = (b: string) => bt('meet', b);
/** local frames the riders stop: the Captain, the Classic rider, the R15 rider, the Creator */
export const ARRIVE_AT = [MB('cap').from + 20, MB('cap').from + 24, MB('others').from + 13, MB('others').from + 25];
/** local frame three helmets snap towards the engine */
export const SNAP_AT = MB('engine').from + 3;
/** local frames the milkman's moped enters and leaves the frame */
export const MOPED_AT = [MB('milk').from + 2, MB('milk').from + 34];
/** the near edge of the road, in front of everybody; the shot is framed so that he passes under the caption band */
const MILK_Y = 1585;
/** the milkman: a small moped, two cans, a man in a cap with a scarf wound round his face. Side view, centimetres, rear axle on the ground at 0,0 */
const Milkman: React.FC<{f: number}> = ({f}) => {
  const bob = Math.sin(f * 0.9) * 0.7, sw = Math.sin(f * 0.45) * 4, spin = f * 31;
  const wheel = (x: number) => (
    <g transform={`translate(${x} -19)`}>
      <circle r={19} fill="#1B1B1D" stroke={INK} strokeWidth={2.4} />
      <circle r={11.5} fill="#8E9499" stroke={INK} strokeWidth={1.6} />
      <g transform={`rotate(${spin})`} stroke={INK} strokeWidth={1.3}><path d="M -11 0 L 11 0 M 0 -11 L 0 11 M -8 -8 L 8 8 M -8 8 L 8 -8" /></g>
      <circle r={3.4} fill="#3A3D40" stroke={INK} strokeWidth={1.2} />
    </g>
  );
  const can = (x: number, r: number) => (
    <g transform={`translate(${x} -50) rotate(${r}) scale(0.78)`} stroke={INK} strokeWidth={2.4} strokeLinejoin="round">
      <path d="M -11 6 L -11 36 Q -11 41 -6 41 L 6 41 Q 11 41 11 36 L 11 6 Q 11 0 5 -2 L 5 -8 L -5 -8 L -5 -2 Q -11 0 -11 6 Z" fill="#C9CED2" />
      <path d="M -7 -11 L 7 -11 L 6 -8 L -6 -8 Z" fill="#9DA4A9" />
      <path d="M -11 14 L 11 14 M -11 30 L 11 30" fill="none" strokeWidth={1.3} opacity={0.6} />
      <path d="M -7 4 L -7 34" fill="none" stroke="#FFFFFF" strokeWidth={2.4} opacity={0.5} />
    </g>
  );
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx={52} cy={0.5} rx={78} ry={4} fill="#0D0D0D" opacity={0.22} />
      {wheel(0)}{wheel(104)}
      <g transform={`translate(0 ${bob.toFixed(2)})`} stroke={INK} strokeWidth={2.4}>
        {/* frame, engine, tank, seat, bars */}
        <path d="M 0 -19 L 34 -24 L 60 -22 L 88 -62 L 104 -19" fill="none" strokeWidth={5} />
        <path d="M 30 -34 L 58 -34 L 62 -18 L 28 -16 Z" fill="#4B4F54" />
        <path d="M -8 -40 Q -12 -30 0 -30 L 30 -30 L 34 -44 L 2 -46 Q -6 -46 -8 -40 Z" fill="#2F6F8F" />
        <path d="M 56 -44 L 84 -58 L 90 -46 L 66 -32 Z" fill="#2F6F8F" />
        <path d="M 4 -47 L 52 -47 Q 58 -47 56 -53 L 8 -55 Q 2 -55 4 -47 Z" fill="#2B2B2D" />
        <path d="M 86 -64 L 92 -86 M 84 -88 L 100 -84" fill="none" strokeWidth={3.6} />
        <circle cx={97} cy={-72} r={5.4} fill="#F2E9C8" />
        <path d="M -14 -48 L 6 -48" fill="none" strokeWidth={3} />
        {/* the rider: far leg, body, near leg, arm, head */}
        <path d="M 30 -56 L 54 -42 L 52 -20 L 60 -18" fill="none" stroke={INK} strokeWidth={11} />
        <path d="M 30 -56 L 54 -42 L 52 -20 L 60 -18" fill="none" stroke="#5B5145" strokeWidth={7} />
        <path d="M 14 -54 Q 10 -84 26 -100 L 44 -98 Q 50 -76 44 -52 Z" fill="#E8E0CC" />
        <path d="M 38 -92 L 66 -80 L 90 -86" fill="none" stroke={INK} strokeWidth={10} />
        <path d="M 38 -92 L 66 -80 L 90 -86" fill="none" stroke="#E8E0CC" strokeWidth={6} />
        <circle cx={91} cy={-86} r={4.4} fill="#7A5A44" />
        <g transform="translate(36 -112)">
          <path d="M -12 2 Q -13 -14 2 -14 Q 14 -13 13 2 Q 12 13 0 13 Q -11 12 -12 2 Z" fill="#B5533C" />
          <path d="M -12 0 Q 0 4 13 -1 M -11 6 Q 0 10 12 5" fill="none" strokeWidth={1.3} opacity={0.6} />
          <path d={`M -10 8 Q -22 ${14 + sw} -30 ${10 + sw} L -28 ${18 + sw} Q -18 22 -6 12 Z`} fill="#B5533C" />
          <path d="M -13 -6 Q -12 -19 2 -19 Q 14 -18 15 -8 L 25 -6 L 24 -3 L -13 -4 Z" fill="#3B4A3F" />
        </g>
        {can(-4, sw * 0.8)}{can(17, -sw * 0.6)}
      </g>
    </g>
  );
};
/** a rider rolling in to his slot: eases to a stop, a boot goes down, the helmet can look round */
const rollIn = (f: number, who: Who9, a: number, stop: number, x0: number, gaze: number): Item => {
  const sl = SLOT(who), u = ramp(f, a, stop), k = EASE.out(u), st = ramp(f, stop - 3, stop + 5);
  return {y: sl.y, key: `r-${who}`, node: (
    <Place x={mix(x0, sl.x, k)} y={sl.y} s={sc(sl.y)}>
      <MotoRider {...BIKE9[who]} look={LOOK9[who]} frame={f} speed={14 * (1 - k) * (u < 1 ? 1 : 0)} headlight lean={u < 1 ? 1.6 * Math.sin(u * Math.PI) * u : 0} brakeLight={u > 0.5 && f < stop + 12}
        act={{stop: st, idle: st, gaze: [gaze, 0]}} />
    </Place>
  )};
};
export const MeetScene: React.FC = () => {
  const f = useSF();
  const FI = MB('first'), CA = MB('cap'), C3 = MB('c03_before'), P1 = MB('p01_ontime'), OT = MB('others'), WA = MB('wait'), EN = MB('engine'), R11 = MB('r11_her'), MI = MB('milk'), P13 = MB('p13_milkman'), SG = MB('sag');
  const BEFORE = w('meet', 'c03_before', 'BEFORE'), TAKES = w('meet', 'p01_ontime', 'TAKES'), GET = w('meet', 'p01_ontime', 'GET'), HERE = w('meet', 'p01_ontime', 'HERE');
  const [A_CAP, A_PLAN, A_R15, A_KIT] = ARRIVE_AT, SN = SNAP_AT, [M0, M1] = MOPED_AT, END = SG.from + SG.len;
  const cardOut = 1 - ramp(f, 68, 74);
  const card = (
    <FrameSvg>
      <Pill x={540} y={330} t="5:30 AM" size={96} face="head" bg={C4.ink} k={pk(f, 3, 6) * cardOut} rc="m9-t" />
      <Pill x={540} y={452} t="REPORTING TIME: 6:00 AM" size={40} face="head" bg={C4.red} k={pk(f, 9, 6) * cardOut} rc="m9-r" />
    </FrameSvg>
  );
  /* ---- what the three do with an engine that is not hers: snap, follow the moped across, droop, sag ---- */
  const follow = (lag: number): [number, number, number?][] => [[SN, -0.95, 2], [M0 + 5 + lag, 0.9, 22], [M1 + 2 + lag, 0.25, 10], [END - 7 + lag, -0.2, 7]];
  const droop = (lag: number) => tr(f, [[0, 0], [M1 + lag, 0.55, 12], [END - 7 + lag, 0.2, 7]]);
  const body = (amp: number, lag: number) => {
    const t = f - SN - lag, up = t < 0 ? 0 : amp * Math.min(1, t / 3) * (1 + 0.5 * Math.exp(-t / 4) * Math.cos(t)), sag = ramp(f, M1 + lag, M1 + 16 + lag, EASE.inOut);
    const sy = mix(1 + up, 0.955 + 0.01 * Math.sin(f / 9 + lag), sag);
    return f < SN - 1 ? undefined : {sx: 1 + (1 - sy) * 0.5, sy, rot: mix(-up * 22, 2.5, sag)};
  };
  const bang = (lag: number): Act['emote'] => (f >= SN && f < SN + 26 ? {kind: 'exclaim', at: SN + 1 + lag, dur: 18} : undefined);

  // Latif: first there, and proud of it. His watch, the road, his watch; he pretends not to hear the Classic rider; then he waits like the other two
  const H2: Pt = {x: H_LATIF.x + 46, y: H_LATIF.y};
  const pace = f < WA.from + 30 ? steps(f, WA.from + 20, WA.from + 28, H_LATIF, H2) : steps(f, WA.from + 31, WA.from + 40, H2, H_LATIF);
  const latif = mk('LATIF', pace.p, arms(f, [
    {t: 0, pose: 'watch'}, {t: FI.from + 3, pose: 'handsOnHips', at: 0.03, d: 10}, {t: FI.from + 20, pose: 'watch', at: 0.97, d: 9}, {t: A_CAP - 4, pose: 'idle', at: 0.03, d: 11},
    {t: TAKES - 4, pose: 'straighten', d: 10}, {t: HERE + 6, pose: 'idle', d: 12}, {t: WA.from + 3, pose: 'watch', at: 0.97, d: 9}, {t: WA.from + 17, pose: 'idle', at: 0.03, d: 9},
    {t: WA.from + 41, pose: 'watch', at: 0.97, d: 8}, {t: SN, pose: 'idle', at: 0.03, d: 8}, {t: P13.from + 22, pose: 'watch', at: 0.97, d: 12},
  ]), {
    turn: tr(f, [[0, 0], [FI.from + 5, -0.85, 8], [FI.from + 19, 0, 8], [CA.from + 6, -0.85], [C3.from - 6, -0.6], [TAKES - 2, 0.75, 9], [WA.from, 0], [WA.from + 11, -0.85, 6], [WA.from + 17, 0.4, 6],
      [WA.from + 30, -0.85, 6], [WA.from + 40, 0, 6], ...follow(5)]),
    pitch: tr(f, [[0, 0], [TAKES - 2, -0.3, 9], [WA.from, 0]]) + droop(5), tilt: tr(f, [[0, 0], [TAKES - 2, 4, 9], [WA.from, 0]]), emote: bang(4),
  }, {sway: pace.sway});
  latif.xf = body(0.035, 4);
  // the Captain: "Latif? Before me?" The clipboard sinks a little; then he reads it
  const captain = mk('CAPTAIN', MARK.CAPTAIN, arms(f, [
    {t: 0, pose: 'clipboard'}, {t: BEFORE - 5, pose: 'idle', at: 0.99, kf: 0.3 * ramp(f, BEFORE - 5, BEFORE + 5, EASE.inOut) * (1 - ramp(f, P1.from + 8, P1.from + 20, EASE.inOut))}, {t: P1.from + 20, pose: 'clipboard', from: 'clipboard', d: 1},
  ]), {turn: tr(f, [[0, 0.8], [P1.from + 10, 0.55, 10], [OT.from, -0.7], [WA.from, 0, 10], [M0 + 8, 0.5, 20], [M1, 0, 10]]), pitch: tr(f, [[0, 0], [WA.from, 0.45, 10], [M0, 0, 6], [M1, 0.45, 10]]), tilt: tr(f, [[0, 0], [BEFORE - 3, 5], [P1.from + 10, 0]])});
  // the Classic rider: arms crossed, watching them. "That's the milkman."
  const plan = mk('PLAN', MARK.PLAN, arms(f, [{t: 0, pose: 'crossed'}]),
    {turn: tr(f, [[0, 0.8], [OT.from, -0.7], [WA.from, 0.8, 10], [M0 + 8, 0.3, 14], [P13.from - 2, 0.75, 8]]), tilt: tr(f, [[0, 0], [P1.from + 2, 4], [OT.from, 0], [P13.from - 2, -3], [END - 8, 0]]), pitch: tr(f, [[0, 0], [P13.from + 12, 0.15, 6], [P13.from + 22, 0, 6]])});
  // the R15 rider: polishes his tank harder and harder, checks himself in the mirror, chest out; the cloth goes into his pocket for "That's her!"
  const hard = mix(0.8, 1.7, ramp(f, WA.from, EN.from));
  const chaprii = mk('CHAPRII', POLISH, arms(f, [
    {t: 0, pose: 'wipe', flip: true, e: hard}, {t: SN + 4, pose: 'pocket', flip: true, at: 0.86, d: 9, e: 0}, {t: R11.from - 3, pose: 'straighten', flip: true, d: 8},
    {t: M0 + 2, pose: 'idle', flip: true, d: 10}, {t: P13.from + 4, pose: 'pocket', flip: true, d: 9}, {t: P13.from + 16, pose: 'wipe', flip: true, at: 0.14, d: 11, e: 0},
  ]), {
    turn: tr(f, [[0, 0], [WA.from + 5, -0.85, 6], [WA.from + 12, 0, 6], [WA.from + 22, 0.7, 7], [WA.from + 33, -0.85, 6], [WA.from + 40, 0, 6], ...follow(0)]),
    pitch: tr(f, [[0, 0], [WA.from + 22, -0.3, 7], [WA.from + 33, 0]]) + droop(0), tilt: tr(f, [[0, 0], [WA.from + 22, 5, 7], [WA.from + 33, 0]]), emote: bang(0),
  }, {shrug: f >= WA.from + 24 && f < WA.from + 33 ? 0.35 * Math.sin(((f - WA.from - 36) / 14) * Math.PI) : 0});
  chaprii.xf = body(0.05, 0);
  // the Creator: sets his tripod, and sets it again
  const fuss = 0.5 + 0.9 * ramp(f, WA.from, EN.from);
  const creator = mk('CREATOR', MARK.CREATOR, arms(f, [
    {t: 0, pose: 'inspectBike', flip: true, e: fuss}, {t: SN + 1, pose: 'idle', flip: true, d: 8}, {t: P13.from + 10, pose: 'inspectBike', flip: true, d: 13, e: 0.2},
  ]), {
    turn: tr(f, [[0, 0], [WA.from + 15, -0.85, 6], [WA.from + 21, 0, 6], [WA.from + 37, -0.85, 6], [WA.from + 44, 0, 6], ...follow(2)]), pitch: droop(2), emote: bang(2),
  });
  creator.xf = body(0.04, 2);

  /* ---- who is on his bike and who is on his feet ---- */
  const up2 = f >= C3.from, up4 = f >= WA.from;
  const parked: Who9[] = ['LATIF', ...(up2 ? ['CAPTAIN', 'PLAN'] as Who9[] : []), ...(up4 ? ['CHAPRII', 'CREATOR'] as Who9[] : [])];
  const people: Person[] = [latif, ...(up2 ? [captain, plan] : []), ...(up4 ? [chaprii, creator] : [])];
  const items: Item[] = [];
  if (!up2 && f >= CA.from) {
    // both helmets come round to the man who is already there, and again: a double take
    const dt = (s0: number) => tr(f, [[0, 0], [s0 + 1, 1, 3], [s0 + 6, 0.2, 3], [s0 + 9, 1, 3]]);
    items.push(rollIn(f, 'CAPTAIN', CA.from + 1, A_CAP, -520, -dt(A_CAP)), rollIn(f, 'PLAN', CA.from + 5, A_PLAN, -420, dt(A_PLAN) * 0.6));
  }
  if (!up4 && f >= OT.from) {
    // each of them looks round for her at once
    const look = (s0: number) => tr(f, [[0, 0], [s0 + 1, -1, 4], [s0 + 6, 1, 4], [s0 + 11, -0.6, 4]]);
    items.push(rollIn(f, 'CHAPRII', OT.from + 1, A_R15, -520, look(A_R15)), rollIn(f, 'CREATOR', OT.from + 9, A_KIT, -460, look(A_KIT)));
  }
  if (f >= M0 - 2 && f <= M1 + 2) {
    const x = mix(-330, 1330, (f - M0) / (M1 - M0));
    items.push({y: MILK_Y, key: 'milk', node: <Place x={x} y={MILK_Y} s={sc(MILK_Y) * 0.85}><Milkman f={f} /></Place>});
  }
  const world = (who: Person[] = people) => <World f={f} light={0.1} bikes={parked} tripod={up4} people={who} items={items} />;
  const WIDE = {px: 540, py: 1250, cy: 1230};
  let shot: React.ReactNode;
  if (f < FI.from) shot = <Focus s={mix(1.0, 1.04, ramp(f, 0, FI.from))} {...WIDE}>{world()}</Focus>; // one man, one bike, an empty road
  else if (f < CA.from) shot = <Focus s={mix(1.66, 1.76, ramp(f, FI.from, CA.from))} px={350} py={1240} cy={1010}>{world()}</Focus>;
  else if (f < C3.from) shot = <Focus s={mix(1.04, 1.0, ramp(f, CA.from, C3.from))} {...WIDE}>{world()}</Focus>; // two bikes roll in
  else if (f < P1.from) shot = <Focus s={mix(1.7, 1.78, ramp(f, C3.from, P1.from))} px={215} py={1215} cy={1000}>{world()}</Focus>;
  else if (f < GET - 3) shot = <Focus s={mix(1.95, 2.05, ramp(f, P1.from, GET))} px={275} py={1190} cy={985}>{world(only(people, ['CAPTAIN']))}</Focus>;
  else if (f < OT.from) shot = <Focus s={mix(2.3, 2.4, ramp(f, GET, OT.from))} px={350} py={1175} cy={980}>{world(only(people, ['CAPTAIN', 'PLAN']))}</Focus>; // he has not heard a thing
  else if (f < WA.from) shot = <Focus s={mix(1.0, 1.04, ramp(f, OT.from, WA.from))} {...WIDE}>{world()}</Focus>; // the other two
  else if (f < EN.from) shot = <Focus s={mix(1.5, 1.6, ramp(f, WA.from, EN.from))} px={440} py={1190} cy={990}>{world(only(people, ['CAPTAIN']))}</Focus>; // the wait
  else if (f < MI.from) shot = <Focus s={mix(1.8, 1.9, ramp(f, EN.from, MI.from))} px={486} py={1165} cy={980}>{world(only(people, ['CAPTAIN', 'PLAN']))}</Focus>; // an engine
  else if (f < P13.from) shot = <Focus s={1.0} px={540} py={1250} cy={1510}>{world()}</Focus>; // the milkman
  else shot = <Focus s={mix(1.55, 1.62, ramp(f, P13.from, END))} px={440} py={1185} cy={990}>{world(only(people, ['CAPTAIN']))}</Focus>;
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
/** the lovestruck take of the three: the snap, and the beats their hearts thump on */
export const TAKE_AT = bt('arrival', 'park').from - 2;
export const HEARTBEATS_AT = [10, 21, 32].map((d) => TAKE_AT + d);
/** how each of the three takes it: stretch, lean towards her (deg), follow-through lag (frames), melt (lean deg, frames) */
const TAKE: Partial<Record<Who9, {st: number; lean: number; lag: number; melt: number; slow: number; tilt: number}>> = {
  CHAPRII: {st: 0.15, lean: 5.5, lag: 0, melt: 8, slow: 30, tilt: 3},
  CREATOR: {st: 0.1, lean: 4.5, lag: 3, melt: 9, slow: 34, tilt: 11},
  LATIF: {st: 0.075, lean: 3.5, lag: 6, melt: 11, slow: 46, tilt: 5},
};
/** the take as body squash/stretch + an open chin bar. `back` = the frame they pull themselves together */
const takeOf = (f: number, who: Who9, back: number) => {
  const c = TAKE[who]!, t = f - TAKE_AT, tl = Math.max(0, t - c.lag);
  if (t < -4 || f > back + 12 + c.lag) return {xf: undefined, jaw: 0, tilt: 0, sag: 0};
  const sq = t < 0 ? Math.sin(((t + 4) / 4) * Math.PI * 0.5) : 0; // 4 frames down
  const snap = Math.max(0, Math.min(1, t / 3)), ring = 1 + 0.45 * Math.exp(-tl / 4) * Math.cos(tl * 0.95);
  const m = ramp(f, TAKE_AT + 14 + c.lag * 2, TAKE_AT + 14 + c.lag * 2 + c.slow, EASE.inOut), r = ramp(f, back, back + 10 + c.lag, EASE.inOut);
  const sigh = 0.012 * Math.sin(f / 9 + c.lag);
  const sy = mix(mix(t < 0 ? 1 - 0.1 * sq : 1 + c.st * snap * ring, 0.95 + sigh, m), 1, r);
  const rot = mix(mix(t < 0 ? -1.6 * sq : c.lean * snap * ring, c.melt + sigh * 60, m), 0, r);
  return {xf: {sx: 1 + (1 - sy) * 0.55, sy, rot}, jaw: t < 0 ? 0 : mix(mix(snap, 0.4, m), 0, r), tilt: c.tilt * snap * (1 - r), sag: m * (1 - r)};
};
/** a heart that thumps out of a chest on the beats */
const ChestHeart: React.FC<{f: number; p: Person; lag: number}> = ({f, p, lag}) => {
  const b0 = HEARTBEATS_AT[0] + lag, end = HEARTBEATS_AT[HEARTBEATS_AT.length - 1] + lag + 12;
  if (f < b0 || f >= end || !p.xf) return null;
  const pulse = HEARTBEATS_AT.reduce((a, b) => (f >= b + lag ? Math.max(a, Math.exp(-(f - b - lag) / 3.2)) : a), 0);
  const k = (0.42 + 0.5 * pulse) * Math.min(1, (f - b0 + 1) / 2) * (1 - ramp(f, end - 6, end));
  const h = 102 * sc(p.y), a = (p.xf.rot * Math.PI) / 180;
  return (
    <g transform={`translate(${(p.x + h * Math.sin(a) + 6 + 26 * pulse).toFixed(1)} ${(p.y - h * p.xf.sy * Math.cos(a)).toFixed(1)}) scale(${k.toFixed(3)}) rotate(-8)`}>
      <path d="M 0 22 C -38 -6 -28 -32 -11 -32 C -4 -32 0 -26 0 -20 C 0 -26 4 -32 11 -32 C 28 -32 38 -6 0 22 Z" fill="#FF4F86" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -17 -22 C -22 -18 -22 -11 -19 -6" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
    </g>
  );
};
export const ArrivalScene: React.FC = () => {
  const f = useSF();
  const DE = bt('arrival', 'details'), PA = bt('arrival', 'park'), Y1 = bt('arrival', 'y01_morning'), SN = bt('arrival', 'snap'), K1 = bt('arrival', 'k01_million');
  const R4 = bt('arrival', 'r04_million'), P8 = bt('arrival', 'p08_unread'), PR = bt('arrival', 'preen'), P2 = bt('arrival', 'p02_auditions'), ST = bt('arrival', 'stare'), TI = bt('arrival', 'title');
  const L = 0.2;
  if (f >= TI.from) return <TitleCard f={f - TI.from} />;
  const SNAP = SN.from - 8; // the cut to the men comes on the end of her line, so the shot lasts over a second
  const CARD_END = K1.from + 40, BOAST = R4.from - 4, ROAST = P8.from - 4;
  const G = w('arrival', 'y01_morning', 'GOOD'), M1 = w('arrival', 'k01_million', 'ONE'), F1 = w('arrival', 'k01_million', 'FOLLOWERS'), FO = w('arrival', 'r04_million', 'FOLLOWERS');
  const FALL = w('arrival', 'p08_unread', "DON'T"), CO = w('arrival', 'p08_unread', 'COUNT'), N = w('arrival', 'p02_auditions', 'NOT');
  const CUT2 = w('arrival', 'p02_auditions', 'FOR') + 2, STARE = ST.from - 20;
  const FOLLOW = DE.from + 60; // the frames their helmets follow her along the road
  const TK = TAKE_AT, TAKE_CUT = FOLLOW;
  const tk = {CHAPRII: takeOf(f, 'CHAPRII', SNAP), CREATOR: takeOf(f, 'CREATOR', SNAP), LATIF: takeOf(f, 'LATIF', SNAP)};
  const WHISPER = K1.from + 22;

  /* ---- the six, one continuous performance each; the shots below only choose who is in frame ---- */
  const still = ramp(f, 6, 13);
  const laughBounce = (t0: number) => (f > t0 && f < t0 + 22 ? 0.22 * Math.abs(Math.sin((f - t0) / 2.3)) * (1 - ramp(f, t0 + 10, t0 + 22)) : 0);
  // the Captain: his clipboard never leaves his hands
  const captain = mk('CAPTAIN', MARK.CAPTAIN, arms(f, [{t: 0, pose: 'clipboard'}]),
    {turn: tr(f, [[0, 0], [4, -0.85], [FOLLOW - 4, 0.8, 22], [P8.from + 14, 0.5], [P2.from - 2, 0.6], [STARE, 0.2]]), pitch: tr(f, [[0, 0.3], [6, 0], [P8.from + 14, 0.3], [P2.from - 2, 0], [STARE, 0.4]])});
  // the Classic rider: arms crossed; two palms down on "Relax", and back
  const plan = mk('PLAN', MARK.PLAN, arms(f, [{t: 0, pose: 'crossed'}, {t: P2.from - 4, pose: 'calmDown', d: 10, e: 0.3}, {t: P2.from + 26, pose: 'crossed', d: 12}]),
    {turn: tr(f, [[0, 0.55], [6, -0.85, 9], [FOLLOW - 4, 0.5, 22], [TK + 9, 0.95, 8], [TK + 22, 0.7, 6], [TK + 28, 0.95, 6], [Y1.from + 10, 0.5], [P8.from - 2, 0.3], [P2.from - 4, 0.75], [STARE + 6, 0]]),
      tilt: tr(f, [[0, 0], [TK + 9, -5], [Y1.from + 10, 0], [P8.from, 3], [STARE + 6, 3]]),
      emote: f >= STARE + 10 ? {kind: 'dots', at: STARE + 10, dur: 16} : f >= TK && f < Y1.from ? {kind: 'dots', at: TK + 14, dur: 22} : undefined});
  // Latif: checking his watch; the arm comes down when she says good morning; he laughs at the R15 rider, tugs his jacket, checks himself in a mirror
  const latif = mk('LATIF', H_LATIF, arms(f, [
    {t: 0, pose: 'watch'}, {t: TK + 6, pose: 'idle', at: 0.97, d: 13}, {t: CO + 12, pose: 'laugh', flip: true, d: 10}, {t: PR.from + 12, pose: 'straighten', flip: true, d: 9},
    {t: PR.from + 26, pose: 'inspectBike', flip: true, d: 10, e: 0.4}, {t: N + 2, pose: 'idle', flip: true, d: 10},
  ]), {
    turn: tr(f, [[0, 0], [6, -0.85], [FOLLOW - 4, 0.8, 22], [TK, 1, 3], [WHISPER, 0.7], [R4.from + 2, 0.9], [PR.from + 12, 0.3], [PR.from + 26, 0], [CUT2 + 9, -0.6]]),
    pitch: tr(f, [[0, 0.5], [6, 0], [TK, -0.25, 3], [SNAP, 0]]), tilt: tr(f, [[0, 0], [WHISPER, 5], [F1, 0], [R4.from + 2, 6], [PR.from, 0]]) + tk.LATIF.tilt,
    emote: f < 40 ? {kind: 'exclaim', at: 8, dur: 18} : f < BOAST ? {kind: 'exclaim', at: M1 + 10, dur: 22} : undefined,
  }, {shrug: laughBounce(CO + 15), jaw: tk.LATIF.jaw});
  // the Creator: at his tripod; straightens up, a hand to his pocket, out with the phone; the phone goes back in the pocket before he tugs his jacket
  const creator = mk('CREATOR', MARK.CREATOR, arms(f, [
    {t: 0, pose: 'inspectBike', flip: true, e: 1 - still}, {t: TK + 3, pose: 'idle', flip: true, d: 10}, {t: SNAP + 10, pose: 'pocket', d: 9}, {t: SNAP + 20, pose: 'phone', at: 0.14, d: 11, e: 0.5},
    {t: PR.from, pose: 'pocket', at: 0.86, d: 9}, {t: PR.from + 10, pose: 'straighten', d: 9}, {t: N + 2, pose: 'idle', d: 10},
  ]), {
    turn: tr(f, [[0, 0], [9, -0.85], [FOLLOW - 4, 0.8, 22], [TK, 1, 3], [SNAP + 20, 0.1], [WHISPER, 0.75], [F1 + 14, 0.2], [R4.from + 2, 0.8], [PR.from, 0.3], [CUT2 + 6, -0.6]]),
    pitch: tr(f, [[0, 0], [9, -0.3], [SNAP + 1, 0], [WHISPER, -0.5], [F1 + 14, 0], [R4.from + 2, -0.5], [PR.from, 0]]), tilt: tr(f, [[0, 0], [WHISPER, 9], [F1 + 14, 0]]) + tk.CREATOR.tilt,
    emote: f >= FO && f < ROAST + 20 ? {kind: 'question', at: FO + 4, dur: 22} : undefined,
  }, {shrug: laughBounce(CO + 11), jaw: tk.CREATOR.jaw});
  // the R15 rider: polishing his own bike; the cloth goes into his pocket when she says good morning
  const chaprii = mk('CHAPRII', POLISH, arms(f, [
    {t: 0, pose: 'wipe', flip: true, e: 1 - still}, {t: TK, pose: 'slump', flip: true, at: 0.99, e: 0, kf: 0.62 * ramp(f, TK + 1, TK + 10, EASE.inOut) * (1 - ramp(f, SNAP, SNAP + 9, EASE.inOut))},
    {t: SNAP + 10, pose: 'pocket', from: 'wipe', flip: true, at: 0.86, d: 11, e: 0}, {t: SNAP + 22, pose: 'idle', flip: true, d: 9},
    {t: R4.from - 4, pose: 'handsOnHips', flip: true, d: 10}, {t: CO + 4, pose: 'slump', flip: true, d: 12, e: 0.4}, {t: PR.from, pose: 'straighten', flip: true, d: 10}, {t: N + 2, pose: 'idle', flip: true, d: 10},
  ]), {
    turn: tr(f, [[0, 0], [12, -0.85], [FOLLOW - 4, 0.8, 22], [TK, 1, 3], [WHISPER, -0.5], [F1, 0.9], [R4.from - 2, -0.35], [CO + 3, 0], [PR.from, 0.35], [CUT2 + 3, -0.6]]),
    pitch: tr(f, [[0, 0], [TK, -0.3, 3], [SNAP, 0], [R4.from - 2, -0.25], [CO + 3, 0.45], [PR.from, 0]]), tilt: tr(f, [[0, 0], [R4.from - 2, -4], [CO + 3, 0]]) + tk.CHAPRII.tilt,
    mood: f >= R4.from && f < CO + 3 ? 'proud' : undefined,
    emote: f < 60 ? {kind: 'exclaim', at: 16, dur: 16} : f < CARD_END ? {kind: 'exclaim', at: SNAP + 5, dur: 18} : f < BOAST ? {kind: 'exclaim', at: M1 + 6, dur: 26} : f < FALL ? {kind: 'sparkle', at: FO, dur: 22} : f < P2.from ? {kind: 'sweat', at: CO + 8, dur: 24} : {kind: 'sweat', at: N + 6, dur: 24},
  }, {jaw: tk.CHAPRII.jaw, shrug: f >= FO - 2 && f < FO + 8 ? 0.3 * Math.sin(((f - FO + 2) / 10) * Math.PI) : 0}); // the chest comes up on "followers"
  // she steps round the nose of her bike, a hand up for "Hey, guys!", and down again
  const hw = steps(f, FOLLOW + 2, FOLLOW + 26, STEP, MARK.PRIYA);
  const priya = mk('PRIYA', hw.p, arms(f, [{t: 0, pose: 'idle'}, {t: Y1.from - 4, pose: 'wave', d: 10}, {t: G - 6, pose: 'idle', d: 11}]),
    {turn: tr(f, [[FOLLOW, 0], [FOLLOW + 22, -0.2], [Y1.from - 2, priyaListening(-1).headTurn]]), tilt: tr(f, [[0, 0], [Y1.from - 2, 3], [G - 4, 0]])}, {sway: hw.sway});
  latif.xf = tk.LATIF.xf; creator.xf = tk.CREATOR.xf; chaprii.xf = tk.CHAPRII.xf;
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
    if (l < 60) return <Detail f={f} l={l - 30} n={30} p={[80, -140]} s={4.4} x0={200} x1={470} speed={7} bikes={MEN} />;
  }
  if (f < Y1.from) {
    // three helmets follow her in; then the take: three men squash, snap up and lean her way, chin bars open; a heart thumps out of each chest; then they melt.
    // The Classic rider looks at the three of them. She is not in the shot and does not notice.
    const three: [Person, number][] = [[chaprii, 0], [creator, 2], [latif, 4]];
    const top = (
      <g>
        {three.map(([p, lag]) => <ChestHeart key={p.who} f={f} p={p} lag={lag} />)}
        {three.flatMap(([p, lag], i) => HEARTBEATS_AT.map((b, j) => <Heart key={`${p.who}${j}`} f={f} at={b + 3 + lag} x={head(p).x + 34 + ((i + j) % 2) * 26} y={head(p).y + 6} s={0.42} dur={24} />))}
      </g>
    );
    return <Focus s={mix(1.62, 1.72, ramp(f, TAKE_CUT, Y1.from))} px={486} py={1178} cy={985}><World f={f} light={L} tripod her="parked" people={only(men, ['CAPTAIN'])} top={top} /></Focus>;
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
    // "I also have followers." Chest out; the other two look at him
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
