import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {RiderFront} from '../../../components/characters';
import {priyaAmused, priyaListening, priyaNoticed} from '../../../components/characters/v3/Ep09PriyaActing';
import {C4, Pill, pk} from '../../../components/edu4/kit';
import {KolkataMeetPoint, MEETPOINT} from '../../../components/env/KolkataMeetPoint';
import {MotoRider, Motorcycle} from '../../../components/moto';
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
export const MeetScene: React.FC = () => {
  const f = useSF();
  const AR = bt('meet', 'arrive'), WA = bt('meet', 'watch'), P1 = bt('meet', 'p01_ontime'), AW = bt('meet', 'away');
  const cardOut = 1 - ramp(f, AR.from + 38, AR.from + 44);
  const card = (
    <FrameSvg>
      <Pill x={540} y={330} t="5:30 AM" size={96} face="head" bg={C4.ink} k={pk(f, 3, 6) * cardOut} rc="m9-t" />
      <Pill x={540} y={452} t="REPORTING TIME: 6:00 AM" size={40} face="head" bg={C4.red} k={pk(f, 9, 6) * cardOut} rc="m9-r" />
    </FrameSvg>
  );
  const CUT = P1.from + 48; // the pause before "GET YOU HERE": the wide of all five
  let shot: React.ReactNode;
  if (f < AR.from) {
    // the line of bikes at dawn: five of six, one gap
    shot = <Focus s={mix(1.3, 1.38, ramp(f, 0, AR.from))} px={540} py={1250} cy={1130}><World f={f} light={0.1} /></Focus>;
  } else if (f < WA.from) {
    // early for once: the R15 rider polishing, the Creator setting up a tripod
    shot = <Focus s={mix(1.62, 1.72, ramp(f, AR.from, WA.from))} px={610} py={1175} cy={970}><World f={f} light={0.1} tripod people={crew(f)} /></Focus>;
  } else if (f < CUT) {
    // the Classic rider: his watch, Latif, his watch again; then the line
    const l = f - WA.from;
    const toLatif = Math.max(ramp(l, 16, 22, EASE.inOut) * (1 - ramp(l, 36, 42, EASE.inOut)), ramp(l, 56, 64, EASE.inOut));
    const proud = ramp(l, 24, 34);
    const o: Over = {
      PLAN: {a: {pose: 'crossed', from: 'watch', k: toLatif, pitch: 0.1 * (1 - toLatif), turn: mix(-0.3, 0.8, toLatif), tilt: f >= w('meet', 'p01_ontime', 'ON') ? 4 : 0}},
      LATIF: {a: {pose: 'handsOnHips', from: 'watch', k: proud, pitch: 0.5 * (1 - proud), turn: f >= P1.from ? mix(0.2, -0.6, ramp(f, P1.from + 4, P1.from + 12)) : 0.2 * proud, mood: 'proud'}},
    };
    shot = <Focus s={mix(1.8, 1.92, ramp(f, WA.from, CUT))} px={215} py={1165} cy={970}><World f={f} light={0.1} tripod people={crew(f, o)} /></Focus>;
  } else {
    // all five, every one of them early; then nobody has heard anything
    const away = ramp(f, AW.from + 2, AW.from + 12, EASE.inOut);
    const o: Over = {
      PLAN: {a: {pose: 'crossed', turn: mix(0.8, 0.1, ramp(f, AW.from + 14, AW.from + 26, EASE.inOut)), tilt: 4 * (1 - away), emote: f >= AW.from + 16 ? {kind: 'dots', at: AW.from + 16, dur: 30} : undefined}},
      LATIF: {a: {pose: 'watch', from: 'handsOnHips', k: away, pitch: 0.5 * away, turn: mix(-0.6, 0.5, away)}},
      CREATOR: {a: {pose: 'checkScreen', from: 'inspectBike', k: away, turn: 0.3 * away}, more: {poseFlip: away < 0.5}},
      CAPTAIN: {a: {pose: 'clipboard', pitch: 0.3 + 0.25 * away}},
      CHAPRII: {more: {poseFlip: true, energy: 1 + 0.5 * away, hold: {off: HOLD.spray(away > 0.9 ? 0.5 + 0.5 * Math.sin(f) : 0)}}},
    };
    shot = <Focus s={mix(1.25, 1.3, ramp(f, CUT, AW.end))} px={430} py={1200} cy={1080}><World f={f} light={0.1} tripod people={crew(f, o)} /></Focus>;
  }
  return <AbsoluteFill>{shot}{f < AR.from + 46 ? card : null}</AbsoluteFill>;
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
export const PROFILE_AT = bt('arrival', 'phone').from;
export const TITLE_AT = bt('arrival', 'title').from;
export const ArrivalScene: React.FC = () => {
  const f = useSF();
  const DE = bt('arrival', 'details'), PA = bt('arrival', 'park'), Y1 = bt('arrival', 'y01_morning'), SN = bt('arrival', 'snap'), PH_ = bt('arrival', 'phone'), K1 = bt('arrival', 'k01_million');
  const PR = bt('arrival', 'preen'), CU = bt('arrival', 'cut'), P2 = bt('arrival', 'p02_auditions'), ST = bt('arrival', 'stare'), TI = bt('arrival', 'title');
  const L = 0.2;
  if (f >= TI.from) return <TitleCard f={f - TI.from} />;
  if (f < DE.from) {
    // an engine nobody knows: five helmets come round, one by one
    const t = (d: number) => -0.85 * ramp(f, 6 + d, 14 + d, EASE.inOut);
    const still = ramp(f, 8, 16);
    const o: Over = {
      CAPTAIN: {a: {pose: 'clipboard', turn: t(0), pitch: 0.3 * (1 - still)}},
      PLAN: {a: {pose: 'crossed', turn: mix(0.55, -0.85, ramp(f, 8, 18, EASE.inOut))}},
      LATIF: {a: {pose: 'watch', turn: t(3), pitch: 0.5 * (1 - still)}},
      CREATOR: {a: {pose: 'inspectBike', turn: -t(7), pitch: -0.4 * still}, more: {poseFlip: true, energy: 1 - still}},
      CHAPRII: {a: {pose: 'wipe', turn: -t(11), pitch: -0.4 * still, emote: {kind: 'exclaim', at: 22, dur: 18}}, more: {poseFlip: true, energy: 1 - still, hold: {off: HOLD.spray()}}},
    };
    return <Focus s={mix(1.5, 1.58, ramp(f, 0, DE.from))} px={560} py={1185} cy={990}><World f={f} light={L} tripod people={crew(f, o, {drop: ['CAPTAIN']})} /></Focus>;
  }
  if (f < PA.from) {
    const l = f - DE.from;
    // the pink front wheel, the slash on the fairing, the helmet
    if (l < 32) return <Detail f={f} l={l} n={32} p={[132.5, -31]} s={3.5} x0={-110} x1={330} speed={9} />;
    if (l < 64) return <Detail f={f} l={l - 32} n={32} p={[122, -60]} s={3.5} x0={0} x1={380} speed={8} />;
    if (l < 98) return <Detail f={f} l={l - 64} n={34} p={[80, -140]} s={4.4} x0={200} x1={500} speed={7} bikes={MEN} />;
    if (l < 130) {
      // the men, stopped in the middle of whatever they were doing; five helmets follow her along the road
      const k = (l - 98) / 32, lk = mix(-0.55, 0.75, EASE.inOut(k));
      return (
        <Strip>
          <Focus s={1.3} px={430} py={1210} cy={960}>
            <World f={f} light={L} tripod people={crew(f, {PLAN: {a: {turn: 0.45}}}, {look: lk, still: 1})} />
          </Focus>
        </Strip>
      );
    }
    // her boots on the road beside the pink wheel, side stand down
    const m = l - 130;
    return (
      <Strip>
        <Focus s={5.2 + 0.15 * (m / 32)} px={868} py={STEP.y - 15 * sc(STEP.y)} cy={960}>
          <World f={f} light={L} bikes={['CAPTAIN']} her="parked" people={[{who: 'PRIYA', ...STEP, a: {pose: 'idle', tic: false}}]} />
        </Focus>
      </Strip>
    );
  }
  // from here on she is parked: the men are where they were, and nobody remembers what he was doing
  const menFrozen = (lk: number, o: Over = {}) => crew(f, {CHAPRII: {p: MARK.CHAPRII, a: {pose: 'idle', turn: lk, pitch: 0}, more: {}}, ...o}, {look: lk, still: 1, planLook: 0.5});
  if (f < Y1.from) {
    // wide: her bike in the gap, she steps round its nose
    const p = walk(f, PA.from + 6, PA.from + 36, STEP, MARK.PRIYA);
    return (
      <Focus s={mix(1.0, 1.05, ramp(f, PA.from, Y1.from))} px={540} py={1250} cy={1230}>
        <World f={f} light={L} tripod her="parked" people={[...menFrozen(0.8), {who: 'PRIYA', ...p, a: {pose: 'idle', turn: -0.2 * ramp(f, PA.from + 30, PA.from + 40), tic: false}}]} />
      </Focus>
    );
  }
  const priya = (a: Act): Person => ({who: 'PRIYA', ...MARK.PRIYA, a: {tic: false, ...a}});
  const SNAP = SN.from - 8; // the cut to the men comes on the end of her line, so the shot lasts over a second
  if (f < SNAP) {
    // "Hey, guys! Good morning."
    const up = ramp(f, Y1.from - 2, Y1.from + 6) * (1 - ramp(f, w('arrival', 'y01_morning', 'GOOD') - 6, w('arrival', 'y01_morning', 'GOOD') + 4));
    const hd = priyaListening(-1);
    return (
      <Focus s={mix(1.85, 1.95, ramp(f, Y1.from, SNAP))} px={880} py={1180} cy={970}>
        <World f={f} light={L} tripod her="parked" people={[...menFrozen(0.8), priya({pose: 'wave', from: 'idle', k: up, turn: hd.headTurn, tilt: 3 * up})]} />
      </Focus>
    );
  }
  if (f < PH_.from) {
    // three helmets snap back to her as one; the Creator's phone is out before anyone has breathed
    const l = f - SN.from;
    const sn = mix(-0.35, 0.9, ramp(l, 1, 5, EASE.out));
    const ph = ramp(l, 10, 18);
    const o: Over = {
      CHAPRII: {p: MARK.CHAPRII, a: {pose: 'idle', turn: sn, emote: {kind: 'exclaim', at: SN.from + 5, dur: 20}}, more: {}},
      LATIF: {a: {pose: 'watch', turn: sn, pitch: 0}},
      CREATOR: {a: {pose: 'phone', from: 'inspectBike', k: ph, turn: -sn * (1 - ph), pitch: 0.2 * ph}, more: {poseFlip: ph < 0.5, energy: 0}},
    };
    return <Focus s={1.6} px={530} py={1185} cy={990}><World f={f} light={L} tripod her="parked" people={crew(f, o, {still: 1, look: 0.2, drop: WATCH})} /></Focus>;
  }
  const CARD_END = K1.from + 40;
  if (f < CARD_END) return <ProfileCard f={f - PH_.from} />;
  /** the three in a huddle, from the card to the end of the preening */
  const huddle = (o: Over): Person[] => crew(f, {
    CHAPRII: {p: MARK.CHAPRII, more: {}}, LATIF: {p: {x: 385, y: 1500}, more: {}}, CREATOR: {more: {}}, ...o,
  }, {still: 1, planLook: 0.6, drop: WATCH});
  if (f < PR.from) {
    // the whisper: one million
    const M1 = w('arrival', 'k01_million', 'ONE'), F1 = w('arrival', 'k01_million', 'FOLLOWERS');
    const toHer = ramp(f, F1, F1 + 8, EASE.inOut);
    const o: Over = {
      CREATOR: {a: {pose: 'whisper', turn: 0}},
      CHAPRII: {a: {pose: 'idle', turn: mix(-0.5, 0.9, toHer), tilt: -5 * (1 - toHer), emote: {kind: 'exclaim', at: M1 + 6, dur: 26}}},
      LATIF: {a: {pose: 'idle', turn: mix(0.7, 0.9, toHer), tilt: 5 * (1 - toHer)}},
    };
    return <Focus s={mix(1.72, 1.82, ramp(f, CARD_END, PR.from))} px={540} py={1165} cy={970}><World f={f} light={L} tripod her="parked" people={huddle(o)} /></Focus>;
  }
  if (f < CU.from) {
    // jackets pulled straight, one after the other; Latif checks himself in a mirror
    const l = f - PR.from;
    const kc = ramp(l, 8, 14), kl = ramp(l, 14, 20), mir = ramp(l, 38, 46, EASE.inOut);
    const o: Over = {
      CHAPRII: {a: {pose: 'straighten', turn: 0.35}, ph: -PR.from},
      CREATOR: {a: {pose: 'straighten', from: 'whisper', k: kc, turn: 0.3 * kc}, ph: -(PR.from + 9)},
      LATIF: {a: {pose: mir > 0 ? 'inspectBike' : 'straighten', from: mir > 0 ? 'straighten' : 'idle', k: mir > 0 ? mir : kl, turn: mir > 0 ? 0 : 0.3}, more: {poseFlip: mir > 0, energy: 0.4}, ph: -(PR.from + 15)},
    };
    return <Focus s={mix(1.42, 1.5, ramp(f, PR.from, CU.from))} px={530} py={1185} cy={990}><World f={f} light={L} tripod her="parked" people={huddle(o)} /></Focus>;
  }
  const CUT2 = w('arrival', 'p02_auditions', 'HERE') - 3;
  if (f < CUT2) {
    // the Classic rider has seen enough
    const o: Over = {PLAN: {a: {pose: 'crossed', turn: 0.75, tilt: f >= P2.from ? 3 : 0}}, CAPTAIN: {a: {pose: 'clipboard', turn: 0.6, pitch: 0}}, LATIF: {a: {pose: 'inspectBike'}, more: {poseFlip: true, energy: 0.4}, p: {x: 385, y: 1500}}};
    return <Focus s={mix(2.0, 2.1, ramp(f, CU.from, CUT2))} px={150} py={1150} cy={970}><World f={f} light={L} tripod her="parked" people={crew(f, o, {still: 1, drop: THREE})} /></Focus>;
  }
  if (f < ST.from) {
    // "... for breakfast, not auditions": three men caught at it
    const N = w('arrival', 'p02_auditions', 'NOT');
    const drop = ramp(f, N + 4, N + 14);
    const o: Over = {
      CHAPRII: {a: {pose: 'idle', from: 'straighten', k: drop, turn: mix(0.35, -0.6, ramp(f, CUT2 + 6, CUT2 + 14)), emote: {kind: 'sweat', at: N + 8, dur: 30}}, ph: -PR.from},
      CREATOR: {a: {pose: 'idle', from: 'straighten', k: drop, turn: mix(0.3, -0.6, ramp(f, CUT2 + 10, CUT2 + 18))}, ph: -(PR.from + 9)},
      LATIF: {a: {pose: 'idle', from: 'inspectBike', k: drop, turn: -0.6 * ramp(f, CUT2 + 14, CUT2 + 22)}, more: {poseFlip: drop < 0.5, energy: 0}},
    };
    return <Focus s={mix(1.5, 1.58, ramp(f, CUT2, ST.from))} px={530} py={1185} cy={990}><World f={f} light={L} tripod her="parked" people={huddle(o)} /></Focus>;
  }
  // the stare: he turns to the camera and holds it
  const cam = ramp(f, ST.from + 2, ST.from + 12, EASE.inOut);
  const o: Over = {PLAN: {a: {pose: 'crossed', turn: mix(0.75, 0, cam), tilt: 3 * cam, emote: {kind: 'dots', at: ST.from + 12, dur: 28}}}, CAPTAIN: {a: {pose: 'clipboard', pitch: 0.4}}};
  return <Focus s={mix(2.5, 2.62, ramp(f, ST.from, ST.end))} px={190} py={1090} cy={930}><World f={f} light={L} tripod her="parked" people={crew(f, o, {still: 1, drop: THREE})} /></Focus>;
};

/* ================================================================== 3. The special connection ================================================================== */
/** the others, out of the way: the Captain and the Classic rider watch, Latif and the Creator hover */
const C_MARK: Record<Who9, Pt> = {...MARK, LATIF: {x: 345, y: 1466}, CREATOR: {x: 485, y: 1474}, CHAPRII: {x: 425, y: 1462}};
const AT_BIKE: Pt = {x: 672, y: 1424};
const SHIFT = -110;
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
export const ConnectionScene: React.FC = () => {
  const f = useSF();
  const R1 = bt('connection', 'r01_coincidence'), LO = bt('connection', 'look'), Y2 = bt('connection', 'y02_common'), SI = bt('connection', 'silence'), CL = bt('connection', 'cloth'), P3 = bt('connection', 'p03_chain'), GL = bt('connection', 'glance');
  const L = 0.3;
  const others = (o: Over = {}): Person[] => crew(f, {
    CHAPRII: undefined as never, LATIF: {p: C_MARK.LATIF, a: {pose: 'idle', turn: 0.8, pitch: 0}, more: {}}, CREATOR: {p: C_MARK.CREATOR, a: {pose: 'tripodCarry', turn: 0.6, pitch: 0}, more: {}},
    CAPTAIN: {a: {pose: 'clipboard', pitch: 0.4}}, PLAN: {a: {pose: 'crossed', turn: 0.7}}, ...o,
  }).filter((p) => p.who !== 'CHAPRII');
  const priya = (a: Act, more?: Partial<RF>): Person => ({who: 'PRIYA', ...MARK.PRIYA, a: {tic: false, ...a}, more});
  const him = (a: Act, more?: Partial<RF>, p: Pt = C_MARK.CHAPRII, ph?: number): Person => ({who: 'CHAPRII', ...p, a: {tic: false, ...a}, more, ph});
  const two = (people: Person[], s: number, top?: React.ReactNode) => (
    <Focus s={s} px={655} py={1180} cy={975}><World f={f} light={L} her="parked" shift={SHIFT} people={people} top={top} /></Focus>
  );
  if (f < LO.from) {
    // two R15s side by side, and a man who believes in signs
    const TOO = w('connection', 'r01_coincidence', 'TOO'), CR = w('connection', 'r01_coincidence', 'CRAZY'), RI = w('connection', 'r01_coincidence', 'RIGHT');
    const pt = ramp(f, R1.from, R1.from + 8), sh = ramp(f, CR - 2, CR + 6), th = ramp(f, RI - 4, RI + 4);
    const a: Act = f < CR - 2 ? {pose: 'point', from: 'idle', k: pt, turn: mix(0.3, 0.75, pt), tilt: f >= TOO ? 5 : 0}
      : f < RI - 4 ? {pose: 'shrug', from: 'point', k: sh, turn: 0.7, mood: 'happy'}
      : {pose: 'thumbsUp', from: 'shrug', k: th, turn: 0.75, tilt: 6, mood: 'happy', emote: {kind: 'sparkle', at: RI, dur: 30}};
    const hd = priyaListening(-1);
    return two([him(a), priya({pose: 'idle', turn: hd.headTurn * ramp(f, 6, 16)})], mix(1.4, 1.5, ramp(f, 0, LO.from, EASE.out)));
  }
  if (f < SI.from) {
    // she looks at her bike, at his bike, at him. "Yeah. It's a pretty common bike."
    const l = f - LO.from;
    const turn = f < Y2.from ? mix(mix(-0.25, -0.55, ramp(l, 2, 10, EASE.inOut)), -0.95, ramp(l, 15, 24, EASE.inOut)) : mix(-0.95, -0.5, ramp(f, Y2.from - 4, Y2.from + 6, EASE.inOut));
    const CO = w('connection', 'y02_common', 'COMMON');
    const sh = ramp(f, CO - 6, CO + 2) * (1 - ramp(f, Y2.end - 8, Y2.end + 4));
    const am = priyaAmused(f, CO, -1, 30);
    const nod = f >= Y2.from && f < Y2.from + 14 ? 0.12 * Math.sin(((f - Y2.from) / 14) * Math.PI) : 0;
    return (
      <Focus s={mix(1.95, 2.08, ramp(f, LO.from, SI.from))} px={860} py={1175} cy={970}>
        <World f={f} light={L} her="parked" shift={SHIFT} people={[him({pose: 'thumbsUp', turn: 0.75, tilt: 6, mood: 'happy'}), priya({pose: 'shrug', from: 'idle', k: 0.55 * sh, turn: turn + am.headTurn * 0.5, tilt: am.headTilt, pitch: nod + (f < Y2.from ? 0.25 * ramp(l, 2, 10) : 0)})]} />
      </Focus>
    );
  }
  if (f < CL.from) {
    // nothing. The thumb comes down very slowly
    const dn = ramp(f, SI.from + 12, SI.from + 34, EASE.inOut);
    return (
      <Focus s={mix(2.2, 2.32, ramp(f, SI.from, CL.from))} px={C_MARK.CHAPRII.x + 20} py={1125} cy={950}>
        <World f={f} light={L} her="parked" shift={SHIFT} people={[him({pose: 'idle', from: 'thumbsUp', k: dn, turn: 0.75 * (1 - 0.6 * dn), tilt: 6 * (1 - dn), emote: {kind: 'dots', at: SI.from + 6, dur: 34}}), priya({pose: 'idle'})]} />
      </Focus>
    );
  }
  const CLOSE = CL.from + 52;
  if (f < P3.from) {
    // a cloth, from nowhere; her bike has never been this clean
    const l = f - CL.from;
    const p = walk(f, CL.from + 12, CL.from + 30, C_MARK.CHAPRII, AT_BIKE);
    const wi = ramp(l, 26, 34);
    const a: Act = l < 26 ? {pose: 'offer', from: 'idle', k: ramp(l, 0, 7), emote: {kind: 'idea', at: CL.from + 1, dur: 20}} : {pose: 'wipe', from: 'offer', k: wi};
    const more: Partial<RF> = l < 26 ? {hold: {main: HOLD.cloth()}} : {hold: {off: HOLD.spray(l > 40 && l < 46 ? 0.8 : 0)}};
    // she waves it off, politely, and goes back to her glove
    const no = ramp(l, 30, 38) * (1 - ramp(l, 54, 62)), gl = ramp(l, 58, 68);
    const am = priyaAmused(f, CL.from + 70, -1, 30);
    const pa: Act = gl > 0 ? {pose: 'watch', from: 'idle', k: gl, turn: am.headTurn, tilt: am.headTilt, pitch: -0.2 * (1 - gl)} : {pose: 'calmDown', from: 'idle', k: no, turn: -0.5};
    const hp = head(AT_BIKE, 150);
    const hearts = <><Heart f={f} at={CL.from + 40} x={hp.x - 30} y={hp.y} s={1.0} /><Heart f={f} at={CL.from + 62} x={hp.x + 40} y={hp.y + 10} s={0.8} /><Heart f={f} at={CL.from + 80} x={hp.x - 6} y={hp.y - 6} s={0.9} /></>;
    const people = [him(a, more, p), priya(pa, gl > 0 ? undefined : {energy: 0.6})];
    if (f < CLOSE) return two(people, mix(1.42, 1.48, ramp(f, CL.from, CLOSE)), hearts);
    return (
      <Focus s={mix(1.95, 2.08, ramp(f, CLOSE, P3.from))} px={805} py={1185} cy={970}>
        <World f={f} light={L} her="parked" shift={SHIFT} people={people} top={hearts} />
      </Focus>
    );
  }
  if (f < GL.from) {
    // "He doesn't even clean his own chain."
    const OWN = w('connection', 'p03_chain', 'HIS');
    const toCap = ramp(f, OWN, OWN + 10, EASE.inOut);
    const o: Over = {PLAN: {a: {pose: 'crossed', turn: mix(0.75, -0.5, toCap), tilt: 3}}, CAPTAIN: {a: {pose: 'clipboard', pitch: 0.4 * (1 - toCap), turn: 0.7 * toCap}}};
    return <Focus s={mix(2.0, 2.1, ramp(f, P3.from, GL.from))} px={150} py={1150} cy={970}><World f={f} light={L} her="parked" people={others(o)} /></Focus>;
  }
  // the evidence: his own chain
  const s2 = SLOT('CHAPRII'), k = sc(s2.y), l = f - GL.from;
  return (
    <Strip>
      <Focus s={mix(4.6, 5.0, l / GL.len)} px={s2.x + 24 * k} py={s2.y - 34 * k} cy={960}>
        <World f={f} light={L} bikes={['CAPTAIN', 'CHAPRII']} her="parked" items={[{y: s2.y + 1, key: 'dirt', node: <Place x={s2.x} y={s2.y} s={k}><DirtyChain /></Place>}]} />
      </Focus>
    </Strip>
  );
};

/* ================================================================== 4. The self-proclaimed expert ================================================================== */
const E_MARK: Record<Who9, Pt> = {...MARK, CAPTAIN: {x: 102, y: 1530}, PLAN: {x: 286, y: 1470}, CHAPRII: {x: 660, y: 1500}, CREATOR: {x: 530, y: 1462}, LATIF: {x: 410, y: 1505}};
/** the frames the three talk over one another (speech marks): local to the scene, for the sound map */
export const CHAOS_AT = [0, 5, 9, 14, 18, 23, 27, 32, 36].map((d) => bt('expert', 'chaos').from + d);
export const ExpertScene: React.FC = () => {
  const f = useSF();
  const GA = bt('expert', 'gather'), R2 = bt('expert', 'r02_teach'), TU = bt('expert', 'turn'), Y3 = bt('expert', 'y03_formation'), PAU = bt('expert', 'pause'), R3 = bt('expert', 'r03_exactly');
  const NO = bt('expert', 'nod'), CH = bt('expert', 'chaos'), C1 = bt('expert', 'c01_briefing'), AT = bt('expert', 'attend');
  const L = 0.38;
  const priya = (a: Act, more?: Partial<RF>): Person => ({who: 'PRIYA', ...MARK.PRIYA, a: {tic: false, ...a}, more});
  const man = (who: Who9, a: Act, more?: Partial<RF>, p: Pt = E_MARK[who], ph?: number): Person => ({who, ...p, a: {tic: false, ...a}, more, ph});
  const watchers = (o: {plan?: Act; cap?: Act; capMore?: Partial<RF>} = {}): Person[] => [
    man('CAPTAIN', {pose: 'clipboard', pitch: 0.2, ...o.cap}, o.capMore), man('PLAN', {pose: 'crossed', turn: 0.7, ...o.plan}),
  ];
  // what she does with her hands while she explains it: one, a gap, no
  const SAFE = w('expert', 'y03_formation', 'SAFE'), NOC = w('expert', 'y03_formation', 'NO'), RIG = w('expert', 'y03_formation', 'RIGHT');
  const her = (): Person => {
    if (f < TU.from) { const h = priyaListening(-1); return priya({pose: 'idle', turn: h.headTurn}); }
    const n = priyaNoticed(f, TU.from, -1);
    const base = {turn: n.headTurn, tilt: n.headTilt, pitch: n.headPitch};
    if (f < Y3.from - 4) return priya({pose: 'idle', ...base});
    if (f < SAFE - 4) return priya({pose: 'scold', from: 'idle', k: ramp(f, Y3.from - 4, Y3.from + 4), ...base}, {energy: 0});
    if (f < NOC - 6) return priya({pose: 'calmDown', from: 'scold', k: ramp(f, SAFE - 4, SAFE + 5), ...base}, {energy: 0.5});
    if (f < RIG - 6) return priya({pose: 'handsOnHips', from: 'calmDown', k: ramp(f, NOC - 6, NOC + 4), turn: -0.42 + 0.2 * Math.sin((f - NOC) / 7) * (1 - ramp(f, NOC + 24, NOC + 30)), tilt: -1.6}, {energy: 0});
    const am = priyaAmused(f, RIG - 4, -1, 60);
    return priya({pose: 'handsOnHips', turn: -0.42 + am.headTurn * 0.4, tilt: am.headTilt, pitch: am.headPitch});
  };
  if (f < R2.from) {
    // the Captain starts the briefing; three of his five walk off towards her
    const g = (who: 'CHAPRII' | 'CREATOR' | 'LATIF', d: number, from: Pt) => walk(f, 4 + d, 30 + d, from, E_MARK[who]);
    return (
      <Focus s={mix(1.0, 1.05, ramp(f, 0, R2.from))} px={540} py={1250} cy={1230}>
        <World f={f} light={L} her="parked" people={[
          ...watchers({cap: {pose: 'clipboard', pitch: 0.1, turn: mix(0, 0.6, ramp(f, 14, 26))}, plan: {turn: mix(0.2, 0.75, ramp(f, 10, 22))}}),
          man('CHAPRII', {pose: 'idle', turn: 0.8}, undefined, g('CHAPRII', 0, AT_BIKE)),
          man('CREATOR', {pose: 'tripodCarry', turn: 0.7}, undefined, g('CREATOR', 4, C_MARK.CREATOR)),
          man('LATIF', {pose: 'idle', turn: 0.8}, undefined, g('LATIF', 8, C_MARK.LATIF)),
          priya({pose: 'watch', from: 'idle', k: 1 - ramp(f, 22, 32), turn: -0.2 * ramp(f, 22, 32), pitch: 0.2 * (1 - ramp(f, 22, 32))}),
        ]} />
      </Focus>
    );
  }
  const trio = (o: Partial<Record<'CHAPRII' | 'CREATOR' | 'LATIF', {a: Act; more?: Partial<RF>; ph?: number}>> = {}): Person[] => [
    man('CREATOR', {pose: 'tripodCarry', turn: 0.75, ...o.CREATOR?.a}, o.CREATOR?.more, undefined, o.CREATOR?.ph),
    man('LATIF', {pose: 'idle', turn: 0.8, ...o.LATIF?.a}, o.LATIF?.more, undefined, o.LATIF?.ph),
    man('CHAPRII', {pose: 'idle', turn: 0.8, ...o.CHAPRII?.a}, o.CHAPRII?.more, undefined, o.CHAPRII?.ph),
  ];
  if (f < TU.from) {
    // "Don't worry. I'll teach you how we ride in formation."
    const ILL = w('expert', 'r02_teach', "I'LL"), FO = w('expert', 'r02_teach', 'FORMATION');
    const a: Act = f < ILL - 3 ? {pose: 'calmDown', from: 'idle', k: ramp(f, R2.from - 2, R2.from + 6), turn: 0.7}
      : {pose: 'handsOnHips', from: 'calmDown', k: ramp(f, ILL - 3, ILL + 5), turn: 0.7, tilt: f >= FO ? 5 : 0, mood: 'proud', emote: {kind: 'sparkle', at: FO + 4, dur: 26}};
    return (
      <Focus s={mix(1.66, 1.78, ramp(f, R2.from, TU.from))} px={610} py={1165} cy={970}>
        <World f={f} light={L} her="parked" people={[...watchers(), ...trio({CHAPRII: {a}}), her()]} />
      </Focus>
    );
  }
  const CUTW = w('expert', 'y03_formation', 'AND') - 2;
  const droop = ramp(f, SAFE, RIG);
  const hisFace: Act = {pose: 'idle', from: 'handsOnHips', k: ramp(f, SAFE + 10, SAFE + 40), turn: 0.8, pitch: 0.3 * droop, mood: 'worried'};
  if (f < CUTW) {
    // she turns to him and says it: all of it, in order
    return (
      <Focus s={mix(1.8, 1.95, ramp(f, TU.from, CUTW))} px={850} py={1170} cy={970}>
        <World f={f} light={L} her="parked" people={[...watchers(), ...trio({CHAPRII: {a: hisFace}}), her()]} />
      </Focus>
    );
  }
  if (f < PAU.from) {
    // the three of them, getting smaller
    return (
      <Focus s={mix(1.3, 1.36, ramp(f, CUTW, PAU.from))} px={670} py={1190} cy={1010}>
        <World f={f} light={L} her="parked" people={[...watchers({plan: {turn: 0.85}}), ...trio({CHAPRII: {a: hisFace}, CREATOR: {a: {pitch: 0.2 * droop}}, LATIF: {a: {pose: 'scolded', from: 'idle', k: ramp(f, NOC, NOC + 30), turn: 0.6}, more: {energy: 0}}}), her()]} />
      </Focus>
    );
  }
  if (f < NO.from) {
    // the pause, the slow push on him, the lie
    const EX = w('expert', 'r03_exactly', 'EXACTLY'), SAY = w('expert', 'r03_exactly', 'SAY');
    const a: Act = f < R3.from ? {pose: 'idle', turn: 0.8, pitch: 0.3, emote: {kind: 'sweat', at: PAU.from + 6, dur: 30}}
      : f < EX - 4 ? {pose: 'shrug', from: 'idle', k: 0.5 * ramp(f, R3.from, R3.from + 10), turn: 0.6, pitch: 0.1}
      : {pose: 'thumbsUp', from: 'shrug', k: mix(0.5, 1, ramp(f, EX - 4, EX + 6)), turn: 0.7, tilt: f >= SAY ? 5 : 0};
    return (
      <Focus s={mix(2.15, 2.5, ramp(f, PAU.from, NO.from))} px={E_MARK.CHAPRII.x - 10} py={1120} cy={950}>
        <World f={f} light={L} her="parked" people={[...watchers(), ...trio({CHAPRII: {a}, LATIF: {a: {pose: 'scolded', turn: 0.4}, more: {energy: 0}}}), her()]} />
      </Focus>
    );
  }
  if (f < CH.from) {
    // the Classic rider: one nod, to her
    const l = f - NO.from;
    const nod = l > 8 && l < 30 ? 0.4 * Math.max(0, Math.sin(((l - 8) / 22) * Math.PI * 2)) : 0;
    return (
      <Focus s={mix(2.0, 2.1, ramp(f, NO.from, CH.from))} px={200} py={1140} cy={955}>
        <World f={f} light={L} her="parked" people={[...watchers({plan: {turn: 0.85, pitch: nod}, cap: {pose: 'clipboard', pitch: 0.1, turn: 0.5}})]} />
      </Focus>
    );
  }
  if (f < C1.from) {
    // all three at once
    const l = f - CH.from;
    const hp = (who: Who9) => head(E_MARK[who], 182);
    const marks = CHAOS_AT.map((t, i) => { const who = (['CHAPRII', 'LATIF', 'CREATOR'] as Who9[])[i % 3], p = hp(who); return <Talk key={i} f={f} at={t} x={p.x} y={p.y - (i % 2) * 22} side={i % 2 ? -1 : 1} s={1.05} />; });
    return (
      <Focus s={mix(1.42, 1.5, ramp(f, CH.from, C1.from))} px={600} py={1185} cy={1000}>
        <World f={f} light={L} her="parked" top={marks} people={[...watchers(), ...trio({
          CHAPRII: {a: {pose: 'point', from: 'thumbsUp', k: ramp(l, 0, 6), turn: 0.7, tilt: 4 * Math.sin(l / 3)}},
          LATIF: {a: {pose: 'offer', from: 'scolded', k: ramp(l, 2, 9), tilt: 3 * Math.sin(l / 3 + 2)}, more: {hold: {main: HOLD.bottle()}}},
          CREATOR: {a: {pose: 'tripodCarry', turn: 0.8, tilt: 4 * Math.sin(l / 3 + 4)}},
        }), priya({pose: 'handsOnHips', ...(() => { const h = priyaListening(-1); return {turn: h.headTurn}; })()})]} />
      </Focus>
    );
  }
  const WIDE = C1.from + 44;
  const up = ramp(f, C1.from - 2, C1.from + 6);
  if (f < WIDE) {
    // one open hand, and one sentence
    return (
      <Focus s={mix(1.9, 2.0, ramp(f, C1.from, WIDE))} px={170} py={1160} cy={980}>
        <World f={f} light={L} her="parked" people={[...watchers({cap: {pose: 'wave', from: 'handsOnHips', k: up, turn: 0.45, pitch: 0}, capMore: {energy: 0}, plan: {turn: 0.7}}), ...trio()]} />
      </Focus>
    );
  }
  // everyone faces the Captain
  const t = (d: number) => mix(0.8, -0.85, ramp(f, WIDE + d, WIDE + d + 8, EASE.inOut));
  const sorry = (d: number) => ramp(f, WIDE + d + 4, WIDE + d + 14);
  const down = ramp(f, AT.from, AT.from + 10);
  return (
    <Focus s={mix(1.0, 1.05, ramp(f, WIDE, AT.end))} px={540} py={1250} cy={1230}>
      <World f={f} light={L} her="parked" people={[
        ...watchers({cap: {pose: 'handsOnHips', from: 'wave', k: down, turn: 0.45}, capMore: {energy: 0}, plan: {turn: mix(0.7, -0.6, ramp(f, AT.from, AT.from + 10))}}),
        ...trio({
          CHAPRII: {a: {pose: 'scolded', from: 'point', k: sorry(0), turn: t(0)}, more: {energy: 0.5}},
          LATIF: {a: {pose: 'scolded', from: 'offer', k: sorry(6), turn: t(4)}, more: {energy: 0.5, hold: {main: HOLD.bottle()}}},
          CREATOR: {a: {pose: 'tripodCarry', turn: t(8), pitch: 0.3 * sorry(8)}},
        }),
        priya({pose: 'idle', from: 'handsOnHips', k: ramp(f, WIDE + 2, WIDE + 12), turn: mix(-0.22, -0.5, ramp(f, WIDE, WIDE + 8))}),
      ]} />
    </Focus>
  );
};
