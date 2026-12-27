import React from 'react';
import {AbsoluteFill} from 'remotion';
import {priyaAmused} from '../../../components/characters/v3/Ep09PriyaActing';
import {KolkataMeetPoint, MEETPOINT} from '../../../components/env/KolkataMeetPoint';
import {VIEWPOINT, Viewpoint, ViewpointShadow} from '../../../components/env/Viewpoint';
import {RiderFront, RiderSide} from '../../../components/characters';
import {BIKE, Motorcycle, MotoRider, type BikePose} from '../../../components/moto';
import {CameraBackpack, CameraSide, Reflector, Tripod} from '../../../components/props/ep09';
import {EASE, ramp} from '../../../lib/anim';
import {Flash} from '../../ep07/scenes/common';
import {BIKE9, LOOK9, type Who9} from '../cast';
import {T} from '../../../components/edu4/kit';
import {Focus, FrameSvg, Parked, Place, Stander, bt, mix, useSF, w, type Act} from './common';

/**
 * 5 (start and end) and 6, second draft. The ride starts with the R15 rider's "stay behind me"; at the viewpoint he
 * rolls in last. Then the photo: the Creator asks for one quick shot, Priya hands him the reflector, sends him out of her
 * picture and photographs her bike herself. He is left holding the reflector. Everything at the viewpoint is staged in
 * the set's own pixel space (see VIEWPOINT) and drawn back to front by ground y.
 */
/* The reflector is only ever in three places: clipped to the tripod, in her fist, between his two hands. These numbers
 * (set pixels and rider centimetres) make the three meet, measured on stills: change one and re-measure. */
const HANG = {x: 589, y: 1213};   // centre of the disc while it hangs on the tripod = where her fist finds its rim
const TAKE_X = 585;                // his ground x when her held disc sits exactly between his hands
const CARRY_DY = -6.5;              // the disc above the line of his wrists, cm
const V = VIEWPOINT;
const LIGHT = 0.6;
type Slot = {x: number; y: number; s: number};
const at = (x: number, y: number): Slot => ({x, y, s: V.scaleAt(y)});

/** Where each bike stands for the whole stop. They come in from the left, so the leader goes furthest along the rail. */
export const SHOOT_BIKES: Record<Who9, Slot> = {
  PRIYA: V.hero.bike, CAPTAIN: V.shootSlots[1], PLAN: V.shootSlots[0],
  CHAPRII: V.shootSlots[4], CREATOR: V.shootSlots[3], LATIF: V.shootSlots[2],
};
/** Standing places (origin between the feet). */
const SPOT = {
  priya: at(700, 1344),                       // beside her bike, on the same line as the man who asks
  cap: at(845, 1336), plan: at(1010, 1372),   // the two who wait, by the Captain's bike
  r15: at(150, 1450), latif: at(84, 1404),    // by their own bikes at the near edge
  ask: at(470, 1346),                         // where the Creator asks
  take: at(TAKE_X, 1346),                     // one step from her reach: where he takes the reflector
  out: at(270, 1346),                         // where "Left." ends: out of her picture
  join: at(712, 1296),                        // where she ends up, near the two who wait
};
/* ---------- staging: a list of things with a ground line, painted far to near ---------- */
type Item = {y: number; el: React.ReactNode};
const bike = (who: Who9, f: number, sl: Slot = SHOOT_BIKES[who]): Item => ({
  y: sl.y,
  el: <g key={`b-${who}`}><ViewpointShadow x={sl.x + 68 * sl.s} y={sl.y} s={sl.s} w={196} h={96} light={LIGHT} /><Parked who={who} f={f} x={sl.x} y={sl.y} s={sl.s} /></g>,
});
type More = React.ComponentProps<typeof Stander>['more'];
const man = (who: Who9, sl: Slot, f: number, a: Act = {}, more?: More, lift = 0): Item => ({
  y: sl.y,
  el: <g key={`m-${who}`}><ViewpointShadow x={sl.x} y={sl.y} s={sl.s} w={46} h={172} light={LIGHT} /><Stander who={who} f={f} x={sl.x} y={sl.y - lift} s={sl.s} a={a} more={more} /></g>,
});
const prop = (key: string, sl: Slot, h: number, wd: number, node: React.ReactNode, flip = false): Item => ({
  y: sl.y,
  el: <g key={key}><ViewpointShadow x={sl.x} y={sl.y} s={sl.s} w={wd} h={h} light={LIGHT} opacity={0.8} /><Place x={sl.x} y={sl.y} s={sl.s} flip={flip}>{node}</Place></g>,
});
const Stage: React.FC<{f: number; items: Item[]; bikes?: boolean}> = ({f, items, bikes = true}) => {
  const all = [...(bikes ? (Object.keys(SHOOT_BIKES) as Who9[]).map((b) => bike(b, f)) : []), ...items].sort((a, b) => a.y - b.y);
  return <Viewpoint frame={f} light={LIGHT} noMilestone>{all.map((i) => i.el)}</Viewpoint>;
};

/* ---------- arm acting: one pose blend at a time, eased, never a pop ---------- */
type Pose = NonNullable<Act['pose']>;
type Key = {at: number; pose: Pose; dur?: number};
/**
 * The arms at frame f for a list of keys in frame order. Each key blends from the pose before it over `dur` frames
 * (never under 8), slow out and slow in; a key must not start before the one before it has landed. `settle` is a small
 * dip of the shoulders as a move starts and a lift as it lands (pass it to `shrug`).
 */
const arms = (f: number, keys: Key[]): {pose: Pose; from?: Pose; k?: number; settle: number} => {
  let i = 0;
  while (i + 1 < keys.length && f >= keys[i + 1].at) i++;
  if (i === 0) return {pose: keys[0].pose, settle: 0};
  const p = (f - keys[i].at) / (keys[i].dur ?? 10);
  const settle = p < 0.3 ? -0.1 * Math.sin((p / 0.3) * Math.PI) : p >= 1 && p < 1.6 ? 0.08 * Math.sin(((p - 1) / 0.6) * Math.PI) : 0;
  return {pose: keys[i].pose, from: keys[i - 1].pose, k: EASE.inOut(Math.min(1, Math.max(0, p))), settle};
};
const io = (f: number, a: number, b: number) => EASE.inOut(ramp(f, a, b, (t) => t));
/** a small walking bob: one step every `per` frames */
const stepBob = (l: number, per = 7, amp = 3) => Math.abs(Math.sin((l * Math.PI) / per)) * amp;
/** a tremble that is never regular: two rates that drift against each other */
const shake = (f: number) => Math.sin(f * 1.9) * (0.55 + 0.45 * Math.sin(f * 0.37 + 1));

/* ---------- the reflector and the man left holding it ---------- */
const DISC = <Reflector anchor="grip" side="gold" d={78} wide={0.9} />;
const DISC_R = -6;
const carried = (node: React.ReactNode, r = DISC_R) => ({both: {node, w: 58, dy: CARRY_DY, r}});
/**
 * The Creator frozen with the reflector, exactly as she left him: in rider centimetres, origin between his boots, so
 * place it with <Place x y s> (or any transform). `glance` -1..1 turns only the helmet; `tremble` 0..1 shakes the disc
 * a little; `sweat` = the frame (of `f`) at which a sweat mark pops, if any.
 */
export const ReflectorMan: React.FC<{f: number; glance?: number; tremble?: number; sweat?: number}> = ({f, glance = 0, tremble = 0, sweat}) => (
  <RiderFront look={LOOK9.CREATOR} frame={f} pose="offerBoth" headTurn={glance} headTilt={0} tic={false} energy={0} breathe={false}
    hold={carried(DISC, DISC_R + shake(f) * 1.1 * tremble)} emote={sweat === undefined ? undefined : {kind: 'sweat', at: sweat, dur: 60}} />
);

const SNAP = bt('shoot', 'snap').from;
/** Shutter and flash (scene frames): she takes one picture. The sound map reads this. */
export const SHUTTERS = [SNAP + 12];
/** More cue frames for the sound map (scene frames). */
export const SHOOT_CUES = {
  /** her glove closes on the rim of the reflector; he has it in both hands and she lets go */
  pick: bt('shoot', 'y11_hold').from + 10, handed: bt('shoot', 'hand').from - 8,
  /** her phone comes out of her pocket (off screen: the picture is on him) */
  phone: bt('shoot', 'hand').from + 14,
  /** his shuffle to the left: first and last step */
  shuffle: [w('shoot', 'y12_left', 'LEFT') + 4, w('shoot', 'y12_left', 'PERFECT') + 2] as [number, number],
  /** she walks off */
  walk: bt('shoot', 'y17_posted').from + 11,
};
const BUZZ = bt('shoot', 'buzz').from;
/** his phone buzzes in his pocket (scene frames) */
export const BUZZ_AT = BUZZ + 4;
/** the cut to the insert: her post on his phone */
export const POST_AT = BUZZ + 26;
/** the like counter lands on 40K */
export const LIKES_AT = BUZZ + 50;
/** The cuts inside the scene (scene frames). */
export const SHOOT_CUTS = [bt('shoot', 'y11_hold').from, bt('shoot', 'hand').from, bt('shoot', 'y12_left').from, SNAP, bt('shoot', 'y17_posted').from, BUZZ, POST_AT, bt('shoot', 'k06_likes').from, bt('shoot', 'p12_why').from, w('shoot', 'p12_why', 'AND') - 4, bt('shoot', 'still').from];
const flashK = (f: number) => Math.max(0, ...SHUTTERS.map((s) => (f >= s && f < s + 5 ? 0.6 * (1 - (f - s) / 5) : 0)));

/* The scene's hands, in scene frames. Every list runs through the cuts, so an arm is where the last shot left it. */
const S_ = {
  K3: bt('shoot', 'k03_shot').from, Y11: bt('shoot', 'y11_hold').from, HA: bt('shoot', 'hand').from, Y12: bt('shoot', 'y12_left').from,
  Y17: bt('shoot', 'y17_posted').from, K6: bt('shoot', 'k06_likes').from, P12: bt('shoot', 'p12_why').from, ST: bt('shoot', 'still').from,
  BIKE: w('shoot', 'k03_shot', 'BIKE'), HOLD: w('shoot', 'y11_hold', 'HOLD'), CAPT: w('shoot', 'p12_why', 'CAPTAIN'), AND: w('shoot', 'p12_why', 'AND'), LAT: w('shoot', 'p12_why', 'LATIF'), FOUR: w('shoot', 'k06_likes', 'FOUR'), IGOT: w('shoot', 'k06_likes', 'I'),
};
const PICK = SHOOT_CUES.pick, HANDED = SHOOT_CUES.handed;
/** Creator: an open palm at her bike as he asks; back down; both hands out for the disc; then he never lets go. */
const K_CREATOR: Key[] = [{at: 0, pose: 'idle'}, {at: S_.K3 - 4, pose: 'offer'}, {at: S_.BIKE + 8, pose: 'idle'}, {at: HANDED - 10, pose: 'offerBoth'}];
/** Captain: hands clasped the whole time. */
const K_CAPTAIN: Key[] = [{at: 0, pose: 'idle'}];
/** Classic: arms crossed; an open hand toward the Captain as he names him, held on through "and Latif"; crossed again. */
const K_PLAN: Key[] = [{at: 0, pose: 'crossed'}, {at: S_.CAPT - 5, pose: 'offer', dur: 12}, {at: S_.ST - 8, pose: 'crossed', dur: 12}];

/** where the Creator stands, and how high the step lifts him */
const creatorAt = (f: number): {sl: Slot; lift: number} => {
  const [s0, s1] = SHOOT_CUES.shuffle;
  const seg = (a: number, b: number, x0: number, x1: number, per: number) => ({sl: at(mix(x0, x1, ramp(f, a, b)), SPOT.ask.y), lift: f > a && f < b ? stepBob(f - a, per, 3) : 0});
  if (f < S_.K3 - 3) return seg(0, S_.K3 - 3, 300, SPOT.ask.x, 6);
  if (f < HANDED - 20) return {sl: SPOT.ask, lift: 0};
  if (f < HANDED) return seg(HANDED - 20, HANDED - 8, SPOT.ask.x, SPOT.take.x, 6);          // two steps in, for the disc
  if (f < S_.Y12) return seg(S_.HA + 2, S_.HA + 14, SPOT.take.x, SPOT.ask.x, 6);            // two steps back with it
  return seg(s0, s1, SPOT.ask.x, SPOT.out.x, 6.5);                                           // "Left."
};
type CreatorAct = {turn?: number; pitch?: number; tremble?: number; emote?: Act['emote']; sink?: number};
/** his phone, in the thigh pocket below the disc all scene; from BUZZ_AT its screen is lit and it buzzes */
const PocketPhone: React.FC<{f: number}> = ({f}) => {
  const lit = f >= BUZZ_AT, bz = lit && f < POST_AT ? Math.sin(f * 2.6) * 0.8 * (1 - io(f, BUZZ_AT + 16, BUZZ_AT + 24)) : 0;
  return (
    <g transform={`translate(${(13 + bz).toFixed(2)} -65) rotate(${(8 + bz * 4).toFixed(1)}) scale(1.35)`}>
      <rect x={-4.2} y={-9} width={8.4} height={15} rx={1.6} fill="#161516" stroke="#0A0A0B" strokeWidth={0.8} />
      <rect x={-3.2} y={-7.8} width={6.4} height={9} rx={0.8} fill={lit ? '#BFE3FF' : '#2C2D31'} />
      <path d="M -6 1 L 6 1 L 6 9 L -6 9 Z" fill="#3A3B40" stroke="#161516" strokeWidth={0.9} strokeLinejoin="round" />
      {bz !== 0 ? [-1, 1].map((d) => <path key={d} d={`M ${d * 7.5} -9 q ${d * 3} 3.5 0 7 M ${d * 10.5} -11 q ${d * 4.5} 5.5 0 11`} fill="none" stroke="#FFD23A" strokeWidth={1.1} strokeLinecap="round" />) : null}
    </g>
  );
};
const creator = (f: number, o: CreatorAct = {}): Item => {
  const {sl, lift} = creatorAt(f), A = arms(f, K_CREATOR), has = f >= HANDED;
  return {
    y: sl.y - 6, // a hair further than her: the disc she holds out is in front of his chest until his hands have it
    el: (
      <g key="m-CREATOR">
        <ViewpointShadow x={sl.x} y={sl.y} s={sl.s} w={46} h={172} light={LIGHT} />
        <Place x={sl.x} y={sl.y - lift} s={sl.s}>
          <RiderFront look={LOOK9.CREATOR} frame={f} pose={A.pose} poseFrom={A.from} poseMix={A.k} shrug={A.settle - (o.sink ?? 0)} headTurn={o.turn ?? 0} headPitch={o.pitch ?? 0} headTilt={0}
            tic={false} energy={0} breathe={false} emote={o.emote} hold={has ? carried(DISC, DISC_R + shake(f) * 1.1 * (o.tremble ?? 0)) : {both: {node: null, w: mix(112, 62, io(f, HANDED - 9, HANDED))}}} />
          <PocketPhone f={f} />
        </Place>
      </g>
    ),
  };
};
/** Priya's arms: idle; down to the rim, a beat with her glove on it, out at arm's length; back; later the phone. */
const priyaArms = (f: number): {a: Act; more: More} => {
  const grip = {main: {node: f >= PICK && f < HANDED ? DISC : <g />, grip: 'fist' as const, dx: -35, dy: -13, r: DISC_R}};
  if (f < PICK - 8) return {a: {pose: 'idle'}, more: {energy: 0}};
  if (f < HANDED) {
    // reach (8), glove on the rim (3), lift and hold it out (10)
    const k = f < PICK ? 0.5 * io(f, PICK - 8, PICK) : f < PICK + 3 ? 0.5 : 0.5 + 0.5 * io(f, PICK + 3, PICK + 13);
    return {a: {pose: 'offer', from: 'idle', k}, more: {poseFlip: true, energy: 0, hold: grip, shrug: f < PICK ? -0.1 * Math.sin(ramp(f, PICK - 8, PICK - 4) * Math.PI) : 0.08 * Math.sin(ramp(f, PICK + 13, PICK + 19) * Math.PI)}};
  }
  if (f < HANDED + 10) return {a: {pose: 'idle', from: 'offer', k: io(f, HANDED, HANDED + 10)}, more: {poseFlip: true, energy: 0, hold: grip}};
  if (f < S_.Y12) return {a: {pose: 'idle'}, more: {energy: 0}};                 // the free hand is at her jacket pocket
  if (f < S_.Y17 + 8) return {a: {pose: 'phone', from: 'idle', k: 0.5 + 0.5 * io(f, S_.Y12, S_.Y12 + 8)}, more: {energy: 0}};   // the phone, on its way up as we cut back
  return {a: {pose: 'idle', from: 'phone', k: io(f, S_.Y17 + 8, S_.Y17 + 20)}, more: {energy: 0}};                             // "Posted.": down to the pocket
};
const priya = (f: number, a: Act = {}, more?: More, sl: Slot = SPOT.priya, lift = 0): Item => man('PRIYA', sl, f, {pose: 'idle', tic: false, ...a}, more, lift);
const her = (f: number, a: Act = {}, sl: Slot = SPOT.priya, lift = 0, more?: More): Item => { const P = priyaArms(f); return priya(f, {...P.a, ...a}, {...P.more, ...more}, sl, lift); };
const captain = (f: number, a: Act = {}, sl: Slot = SPOT.cap, lift = 0): Item => {
  const A = arms(f, K_CAPTAIN);
  return man('CAPTAIN', sl, f + 4, {pose: A.pose, from: A.from, k: A.k, turn: -0.45, tic: false, ...a}, {shrug: A.settle, energy: A.pose === 'laugh' ? 1 : 0}, lift);
};
const classic = (f: number, a: Act = {}, sl: Slot = SPOT.plan, lift = 0): Item => {
  const A = arms(f, K_PLAN);
  return man('PLAN', sl, f + 9, {pose: A.pose, from: A.from, k: A.k, turn: -0.5, tic: false, ...a}, {shrug: A.settle, energy: 0, poseFlip: true}, lift);
};
const others = (f: number): Item[] => [
  man('CHAPRII', SPOT.r15, f + 6, {pose: 'idle', turn: 0.5, tic: false}),
  man('LATIF', SPOT.latif, f + 12, {pose: 'idle', turn: 0.3, tic: false}),
];
/** his kit, set up before the scene starts and never moved: the tripod with the clip arm for the reflector, the pack */
const TP = at(HANG.x - 62, 1330);
/** the tripod's plate seen from the centre of the hanging disc, cm */
const ARM = {x: Math.round((TP.x - HANG.x) / SPOT.priya.s), y: Math.round((TP.y - 133 * TP.s - HANG.y) / SPOT.priya.s)};
const kit = (hanging: boolean): Item[] => [
  prop('pack', at(TP.x - 56, 1322), 50, 40, <CameraBackpack open={false} spill={false} />),
  {
    y: TP.y,
    el: (
      <g key="tp">
        <ViewpointShadow x={TP.x} y={TP.y} s={TP.s} w={60} h={140} light={LIGHT} opacity={0.8} />
        <Place x={TP.x} y={TP.y} s={TP.s}><Tripod state="open" mount={<CameraSide lens="zoom" anchor="base" />} /></Place>
        {/* the clip arm, from the plate to the rim of the disc */}
        <g transform={`translate(${HANG.x} ${HANG.y}) scale(${SPOT.priya.s.toFixed(3)})`}>
          <path d={`M ${ARM.x} ${ARM.y} L -12 ${ARM.y} L -12 -37`} fill="none" stroke="#161516" strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round" />
          <rect x={-15.5} y={-40} width={7} height={5} rx={1.2} fill="#2C2D31" stroke="#161516" strokeWidth={0.9} />
          {hanging ? <g transform={`rotate(${DISC_R})`}>{DISC}</g> : null}
        </g>
      </g>
    ),
  },
];
const head = (h: {headTilt: number; headTurn: number; headPitch: number}): Act => ({tilt: h.headTilt, pitch: h.headPitch});
const bump = (f: number, a: number, len = 10) => (f > a && f < a + len ? Math.sin(((f - a) / len) * Math.PI) : 0);

/* ---------- 6. The photo ---------- */
export const ShootScene: React.FC = () => {
  const f = useSF();
  const {K3, Y11, HA, Y12, Y17, K6, P12, ST, BIKE, CAPT, AND, LAT, FOUR, IGOT} = S_;
  const KIT = kit(f < PICK);

  if (f < Y11) {
    // he hurries over, his kit already set up by her bike: "One quick shot with the bike?" An open palm at it
    return (
      <Focus s={mix(1.84, 1.92, ramp(f, 0, Y11))} px={520} py={1250} cy={950}>
        <Stage f={f} items={[
          her(f, {turn: mix(0.4, -0.4, io(f, 6, 16)), ...(f > BIKE + 6 ? head(priyaAmused(f, BIKE + 6, -1, 30)) : {})}),
          creator(f, {turn: 0.4, emote: {kind: 'sparkle', at: K3 + 10, dur: 30}}),
          ...KIT, captain(f), classic(f), ...others(f),
        ]} />
      </Focus>
    );
  }
  if (f < HA) {
    // "Sure. Hold this.": she takes his reflector off the clip and holds it out; he comes for it with both hands
    return (
      <Focus s={mix(2.24, 2.32, ramp(f, Y11, HA))} px={570} py={1250} cy={930}>
        <Stage f={f} items={[
          her(f, {turn: -0.45, pitch: 0.28 * bump(f, Y11, 10) + 0.2 * io(f, PICK - 8, PICK) * (1 - io(f, PICK + 3, PICK + 12))}),
          creator(f, {turn: 0.4, pitch: 0.3 * io(f, HANDED - 12, HANDED - 4), emote: {kind: 'question', at: S_.HOLD + 2, dur: 30}}),
          ...KIT, captain(f), classic(f),
        ]} />
      </Focus>
    );
  }
  if (f < Y12) {
    // on him: two steps back with the thing, a look down at it, a look up at her
    const l = f - HA;
    return (
      <Focus s={mix(2.9, 3.0, ramp(l, 0, 30))} px={470} py={1210} cy={860}>
        <Stage f={f} items={[her(f), creator(f, {pitch: 0.3 + 0.5 * io(l, 12, 19) - 0.8 * io(l, 22, 29), turn: 0.4 * (1 - io(l, 12, 19)) + 0.6 * io(l, 22, 29), emote: {kind: 'dots', at: HA + 15, dur: 15}}), ...KIT]} />
      </Focus>
    );
  }
  if (f < SNAP) {
    // "Left. Perfect. Don't move.": her phone is up; her helmet does the directing. He shuffles left until he is out of her picture
    const [s0, s1] = SHOOT_CUES.shuffle;
    const moving = f >= s0 && f < s1;
    const PERF = w('shoot', 'y12_left', 'PERFECT'), DONT = w('shoot', 'y12_left', 'DON');
    const left = io(f, Y12, Y12 + 6) * (1 - io(f, PERF - 4, PERF + 4));
    return (
      <Focus s={mix(1.84, 1.92, ramp(f, Y12, SNAP))} px={484} py={1250} cy={950}>
        <Stage f={f} items={[
          her(f, {turn: -0.55 * left - 0.2 * (1 - left), tilt: -7 * bump(f, Y12 + 1, 12) - 5 * bump(f, Y12 + 16, 12), pitch: -0.5 * left + 0.3 * bump(f, PERF - 3, 12) - 0.1 * io(f, DONT - 4, DONT + 4)}),
          creator(f, {turn: moving ? 0.5 : 0.5 * (1 - io(f, s1, s1 + 8)), tremble: 0.6 * io(f, s0, s0 + 6) * (1 - io(f, s1, s1 + 8)) + 0.35 * io(f, DONT, DONT + 10), emote: {kind: 'sweat', at: DONT + 6, dur: 60}}),
          ...KIT, captain(f, {turn: -0.6}), classic(f, {turn: -0.6}),
        ]} />
      </Focus>
    );
  }
  if (f < Y17) {
    // what her phone sees: her bike, the valley, nobody else. One picture
    const l = f - SNAP, shot = SHUTTERS[0] - SNAP;
    const k = l >= shot ? 1 - ramp(l, shot, shot + 6) * 0.04 : 1;
    return (
      <AbsoluteFill style={{background: '#101012'}}>
        <AbsoluteFill style={{transform: `scale(${(0.9 * k).toFixed(4)})`, borderRadius: 54, overflow: 'hidden'}}>
          <Focus s={mix(2.84, 2.92, ramp(l, 0, 30))} px={524} py={1190} cy={1010}>
            <Stage f={f} items={[]} />
          </Focus>
          <FrameSvg>
            {[[140, 520, 1, 1], [940, 520, -1, 1], [140, 1400, 1, -1], [940, 1400, -1, -1]].map(([x, y, sx, sy], i) => <path key={i} d={`M ${x} ${y + 70 * sy} L ${x} ${y} L ${x + 70 * sx} ${y}`} fill="none" stroke="#FFFFFF" strokeWidth={7} opacity={0.9} />)}
            <rect x={452} y={884} width={176} height={176} rx={10} fill="none" stroke={l >= shot - 6 ? '#FFD23A' : '#FFFFFF'} strokeWidth={5} opacity={0.9} />
            <circle cx={540} cy={1700} r={62} fill="none" stroke="#FFFFFF" strokeWidth={8} /><circle cx={540} cy={1700} r={l >= shot && l < shot + 4 ? 40 : 48} fill="#FFFFFF" />
          </FrameSvg>
          <Flash k={flashK(f)} />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }
  const joinK = ramp(f, SHOOT_CUES.walk, SHOOT_CUES.walk + 22, (t) => t);
  const joined = at(mix(SPOT.priya.x, SPOT.join.x, joinK), mix(SPOT.priya.y, SPOT.join.y, joinK));
  if (f < BUZZ) {
    // "Posted.": one tap of her thumb (her helmet dips to it), the phone goes down to her pocket and she goes. He has not moved
    const l = f - Y17;
    return (
      <Focus s={mix(2.08, 2.14, ramp(l, 0, BUZZ - Y17))} px={700} py={1250} cy={930}>
        <Stage f={f} items={[
          her(f, {turn: mix(-0.3, 0.55, io(l, 10, 20)), pitch: 0.45 * bump(f, Y17 - 1, 9)}, joined, joinK > 0 && joinK < 1 ? stepBob(f - SHOOT_CUES.walk, 7, 3) : 0, {shrug: -0.12 * bump(f, Y17, 7)}),
          creator(f, {tremble: 0.3}),
          ...KIT, captain(f, {turn: -0.3}), classic(f, {turn: -0.3}),
        ]} />
      </Focus>
    );
  }
  if (f < POST_AT) {
    // frozen with the disc. His pocket buzzes; he cannot let go, so the helmet cranes down and round the disc to look
    const l = f - BUZZ, down = io(f, BUZZ_AT + 3, BUZZ_AT + 14);
    return (
      <Focus s={mix(2.5, 2.62, ramp(l, 0, POST_AT - BUZZ))} px={SPOT.out.x + 40} py={1190} cy={860}>
        <Stage f={f} items={[creator(f, {turn: 0.35 * down, pitch: 0.95 * down + 0.12 * bump(f, BUZZ_AT, 6), tremble: 0.5, sink: 0.25 * down, emote: {kind: 'question', at: BUZZ_AT + 2, dur: 16}}), ...KIT]} />
      </Focus>
    );
  }
  if (f < K6) {
    // the insert: her post. Only her bike and the valley; the likes race up to 40K
    const l = f - POST_AT, k = ramp(f, POST_AT + 2, LIKES_AT, (t) => 1 - (1 - t) ** 1.6), n = 1200 * Math.pow(40000 / 1200, k);
    const txt = k >= 1 ? '40K' : n < 10000 ? `${(Math.floor(n / 100) / 10).toFixed(1)}K` : `${Math.floor(n / 1000)}K`;
    const pop = 1 + 0.25 * bump(f, LIKES_AT, 8) + 0.05 * Math.sin(f * 1.3) * (1 - k);
    return (
      <AbsoluteFill style={{background: '#101012'}}>
        <FrameSvg>
          <rect x={72} y={236} width={936} height={1070} rx={36} fill="#1E1E21" stroke="rgba(255,255,255,0.08)" strokeWidth={3} />
          <circle cx={150} cy={312} r={40} fill="#3A3B40" /><circle cx={150} cy={312} r={40} fill="none" stroke="#FF4FA3" strokeWidth={5} />
          <T x={392} y={330} t="DHARMA PRIYA" size={50} face="head" fill="#FFFFFF" maxW={380} rc="post-n" />
          <g transform="translate(626 312) scale(0.8)"><circle r={30} fill="#3D8BFF" /><path d="M -17 1 L -6 12 L 17 -11" fill="none" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></g>
        </FrameSvg>
        <AbsoluteFill style={{clipPath: 'inset(388px 96px 792px 96px round 18px)'}}>
          <Focus s={mix(2.6, 2.66, ramp(l, 0, K6 - POST_AT))} px={524} py={1190} cy={800}>
            <Stage f={SHUTTERS[0]} items={[]} />
          </Focus>
        </AbsoluteFill>
        <FrameSvg>
          <g transform={`translate(152 1218) scale(${pop.toFixed(3)})`}>
            <path d="M 0 30 C -52 -6 -40 -44 -14 -40 C -4 -38 0 -30 0 -26 C 0 -30 4 -38 14 -40 C 40 -44 52 -6 0 30 Z" fill="#FF3B5C" stroke="#161516" strokeWidth={4} strokeLinejoin="round" />
          </g>
          <T x={330} y={1246} t={txt} size={84} face="head" fill="#FFFFFF" maxW={260} rc="post-k" />
          <T x={560} y={1240} t="LIKES" size={44} face="head" fill="#A8A8A8" maxW={200} rc="post-l" />
        </FrameSvg>
      </AbsoluteFill>
    );
  }
  if (f < P12) {
    // "Forty thousand likes?" up from the phone, at where she went; "I got only four likes.": everything sinks
    const l = f - K6, up = io(f, K6 - 2, K6 + 8), sag = io(f, IGOT - 4, IGOT + 10), four = io(f, FOUR - 2, FOUR + 8);
    return (
      <Focus s={mix(2.56, 2.7, ramp(l, 0, P12 - K6))} px={SPOT.out.x + 40} py={1190} cy={860}>
        <Stage f={f} items={[creator(f, {turn: 0.35 * (1 - up) + 0.55 * up * (1 - sag), pitch: 0.95 * (1 - up) - 0.25 * up * (1 - sag) + 0.45 * sag + 0.25 * four, tremble: 0.5 * (1 - sag), sink: 0.25 * (1 - up) + 0.3 * sag + 0.2 * four, emote: {kind: 'sweat', at: FOUR + 2, dur: 40}}), ...KIT]} />
      </Focus>
    );
  }
  const drop = 0.5 + 0.3 * io(f, CAPT + 8, CAPT + 20) + 0.25 * io(f, LAT + 2, LAT + 14);
  if (f < AND - 4) {
    // "Three are from me, Captain...": calm; an open hand toward the Captain as he names him. The Captain nods
    const l = f - P12, ME = w('shoot', 'p12_why', 'ME');
    return (
      <Focus s={mix(2.1, 2.2, ramp(l, 0, AND - 4 - P12))} px={880} py={1160} cy={810}>
        <Stage f={f} items={[
          her(f, {turn: 0.4, ...head(priyaAmused(f, CAPT + 10, 1, 40))}, SPOT.join),
          creator(f, {pitch: drop, sink: 0.5}), ...KIT,
          captain(f, {turn: mix(-0.3, 0.3, io(l, 2, 12)), pitch: 0.4 * bump(f, CAPT + 8, 12)}),
          classic(f, {turn: mix(-0.5, -0.2, io(f, CAPT - 5, CAPT + 5)), tilt: -2, pitch: 0.3 * bump(f, ME - 3, 12)}),
        ]} />
      </Focus>
    );
  }
  if (f < ST) {
    // "...and Latif.": Latif, by his bike, nods. The man with the disc sinks a little more
    const l = f - (AND - 4);
    return (
      <Focus s={mix(1.62, 1.7, ramp(l, 0, ST - AND + 4))} px={250} py={1260} cy={900}>
        <Stage f={f} items={[
          creator(f, {pitch: drop, sink: 0.5 + 0.2 * io(f, LAT + 2, LAT + 14), emote: {kind: 'sweat', at: LAT + 6, dur: 30}}), ...KIT,
          man('CHAPRII', SPOT.r15, f + 6, {pose: 'idle', turn: mix(0.5, -0.5, io(f, LAT - 2, LAT + 8)), tic: false}),
          man('LATIF', SPOT.latif, f + 12, {pose: 'idle', turn: 0.3, pitch: 0.45 * bump(f, LAT + 4, 12), tic: false}),
        ]} />
      </Focus>
    );
  }
  // still: everyone heads for the bikes, arms loose. He is exactly where she left him
  const l = f - ST;
  const go = ramp(l, 0, 30, (t) => t);
  const to = (from: Slot, x: number, y: number) => at(mix(from.x, x, go), mix(from.y, y, go));
  const walker = (who: Who9, from: Slot, x: number, y: number, a: Act, ph: number) => man(who, to(from, x, y), f + ph, {tic: false, ...a}, undefined, stepBob(l + ph, 7, 3));
  return (
    <Focus s={mix(1.1, 1.14, go)} px={540} py={1300} cy={1060}>
      <Stage f={f} items={[
        her(f, {turn: -0.4}, to(SPOT.join, 690, 1262), stepBob(l, 7, 3)),
        captain(f, {turn: 0.5}, to(SPOT.cap, 880, 1320), stepBob(l + 3, 7, 3)),
        classic(f, {turn: -0.6}, to(SPOT.plan, 940, 1410), stepBob(l + 5, 7, 3)),
        walker('CHAPRII', SPOT.r15, 600, 1400, {turn: 0.6}, 2),
        walker('LATIF', SPOT.latif, 120, 1300, {turn: 0.5}, 6),
        creator(f, {pitch: mix(1.05, 0.2, io(l, 2, 12)), turn: 0.5 * io(l, 4, 14), sink: 0.7 * (1 - io(l, 2, 12)), tremble: 0.4}), ...KIT,
      ]} />
    </Focus>
  );
};

/* ---------- riders who have stopped put a boot down ---------- */
type P2 = [number, number];
/** two-bone IK: the joint between a and b (dir picks the side it bends to) */
const ik = (a: P2, b: P2, l1: number, l2: number, dir: 1 | -1): P2 => {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01);
  const t = Math.atan2(dy, dx), c = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  return [a[0] + Math.cos(t + dir * c) * l1, a[1] + Math.sin(t + dir * c) * l1];
};
/** a seat with the boot taken off the peg and set on the ground beside the bike (k 0..1; it lifts a little on the way) */
const grounded = (p: BikePose, k: number): BikePose => {
  if (k <= 0) return p;
  const foot: P2 = [mix(p.foot[0], p.hip[0] + 13, k), mix(p.foot[1], -9, k) - 5 * Math.sin(k * Math.PI)];
  return {...p, foot, knee: ik(p.hip, foot, 40, 51, -1)};
};
const poseOf = (who: Who9): BikePose => BIKE[BIKE9[who].variant].pose;

/* ---------- 5 (end). The viewpoint: five park, he rolls in last ---------- */
const ORDER_IN: Who9[] = ['CAPTAIN', 'PRIYA', 'CREATOR', 'LATIF', 'PLAN'];
/** Cue frames for the sound map (ride-scene frames): his engine arrives and stops; his helmet drops. */
export const STOP_CUES = {arrive: bt('ride', 'last').from, stopped: bt('ride', 'last').from + 24, drop: w('ride', 'c05_snake', 'SNAKE') + 5};
const R_ = {
  ST: bt('ride', 'stop'), LA: bt('ride', 'last'), R6: bt('ride', 'late'), C2: bt('ride', 'c04_clean'), C5: bt('ride', 'c05_snake'), RE: bt('ride', 'react'),
  BEA: w('ride', 'c04_clean', 'BEAUTIFUL'), WHO: w('ride', 'c05_snake', 'WHO'), SNAKE: w('ride', 'c05_snake', 'SNAKE'), TW: bt('ride', 'late').from + 12,
};
/** Captain at the stop: the watch while they wait for him; down as he arrives; an open hand to her on the praise; then a finger at him. */
const K_CAP_STOP: Key[] = [{at: 0, pose: 'idle'}, {at: R_.LA.from + 3, pose: 'watch'}, {at: R_.LA.from + 28, pose: 'idle'}, {at: R_.BEA - 6, pose: 'offer'}, {at: R_.C2.end - 6, pose: 'idle'}, {at: R_.C5.from + 6, pose: 'point'}, {at: R_.WHO + 30, pose: 'crossed'}];
const seatedR15 = (f: number, x: number, k: number, down: number, gaze: [number, number], sad: number, emote?: React.ComponentProps<typeof MotoRider>['emote']): Item => {
  const sl = SHOOT_BIKES.CHAPRII;
  return {
    y: sl.y,
    el: (
      <g key="r15-in">
        <ViewpointShadow x={x + 68 * sl.s} y={sl.y} s={sl.s} w={196} h={120} light={LIGHT} />
        <Place x={x} y={sl.y} s={sl.s}>
          <MotoRider {...BIKE9.CHAPRII} look={LOOK9.CHAPRII} frame={f} speed={22 * (1 - k)} headlight brakeLight={k > 0.3 && k < 0.995} pose={grounded(poseOf('CHAPRII'), down)}
            act={{stop: k > 0.995 ? 1 : 0, gaze, mood: sad > 0.5 ? 'worried' : undefined}} headTilt={10 * sad} emote={emote} />
        </Place>
      </g>
    ),
  };
};
export const RideStop: React.FC = () => {
  const f = useSF();
  const {ST, LA, R6, C2, C5, RE, WHO, SNAKE, TW} = R_;
  if (f < ST.from || f >= RE.end) return null;
  const five = (Object.keys(SHOOT_BIKES) as Who9[]).filter((b) => b !== 'CHAPRII').map((b) => bike(b, f));
  if (f < LA.from) {
    // five roll in off the road in riding order, stop, and each puts a boot down. One place stays empty
    const l = f - ST.from;
    const items: Item[] = ORDER_IN.map((who, i) => {
      const sl = SHOOT_BIKES[who];
      const k = ramp(l, i * 2, 20 + i * 2, EASE.out);
      const x = mix(sl.x - 1250 - i * 40, sl.x, k);
      const stopped = k > 0.995;
      return {
        y: sl.y,
        el: (
          <g key={who}>
            <ViewpointShadow x={x + 68 * sl.s} y={sl.y} s={sl.s} w={196} h={120} light={LIGHT} />
            <Place x={x} y={sl.y} s={sl.s}>
              <MotoRider {...BIKE9[who]} look={LOOK9[who]} frame={f} speed={30 * (1 - k)} headlight brakeLight={k > 0.3 && !stopped} pose={grounded(poseOf(who), io(l, 20 + i * 2, 30 + i * 2))}
                act={{stop: stopped ? ramp(l, 22 + i * 2, 30 + i * 2) : 0, gaze: stopped ? [-0.6 * io(l, 30, 38), 0] : undefined}} />
            </Place>
          </g>
        ),
      };
    });
    return (
      <AbsoluteFill>
        <Focus s={mix(1.2, 1.28, ramp(l, 0, ST.len, EASE.out))} px={540} py={1500} cy={1300}>
          <Viewpoint frame={f} light={LIGHT} noMilestone>{[...items].sort((a, b) => a.y - b.y).map((i) => i.el)}</Viewpoint>
        </Focus>
      </AbsoluteFill>
    );
  }
  const sl = SHOOT_BIKES.CHAPRII;
  const A = arms(f, K_CAP_STOP);
  // everyone off the bikes but him. Only the Captain's arms act; they run through all three shots
  const crowd = (cap: Act = {}, her: Act = {}): Item[] => [
    priya(f, {turn: 0.3, ...her}),
    man('CAPTAIN', SPOT.cap, f + 4, {pose: A.pose, from: A.from, k: A.k, turn: -0.3, tic: false, ...cap}, {shrug: A.settle, energy: 0, poseFlip: f >= C2.from && f < C5.from}),
    man('PLAN', at(196, 1362), f + 9, {pose: 'crossed', turn: 0.5, tic: false}),
    man('CREATOR', at(330, 1420), f, {pose: 'idle', turn: 0.3, tic: false}),
    man('LATIF', SPOT.latif, f + 12, {pose: 'idle', turn: 0.4, tic: false}),
  ];
  if (f < R6.from) {
    // the Captain looks at his watch; one more engine, at last. He stops and puts a boot down
    const l = f - LA.from;
    const k = ramp(l, 0, 24, EASE.out);
    return (
      <AbsoluteFill>
        <Focus s={mix(1.2, 1.26, ramp(l, 0, LA.len))} px={600} py={1500} cy={1300}>
          <Stage f={f} bikes={false} items={[...five, seatedR15(f, mix(sl.x - 1150, sl.x, k), k, io(l, 21, 31), [0, 0.3 * io(l, 24, 32)], 0),
            ...crowd({turn: mix(0.1, -0.3, io(l, 18, 26)), pitch: -0.3 * io(l, 18, 26)}, {turn: mix(0.3, 0.1, io(l, 10, 20)), pitch: 0.1})]} />
        </Focus>
      </AbsoluteFill>
    );
  }
  if (f >= C2.from - 4 && f < WHO - 3) {
    // "Priya, beautiful riding. Very clean lines." An open hand to her; she nods. Then he turns on him: "And you... zigzag, zigzag."
    const l = f - (C2.from - 4), him = io(f, C5.from - 6, C5.from + 6), nod = Math.sin(Math.PI * ramp(f, C2.end - 34, C2.end - 14));
    const zig = f > C5.from + 10 ? 0.22 * Math.sin((f - C5.from - 10) / 3.2) : 0; // his head goes left, right, left, right with the words
    return (
      <Focus s={mix(mix(2.2, 2.3, ramp(l, 0, C2.len)), 1.86, him)} px={mix(800, 800, him)} py={mix(1250, 1330, him)} cy={mix(1195, 1090, him)}>
        <Stage f={f} bikes={false} items={[...five, seatedR15(f, sl.x, 1, 1, [-0.4 * him, 0.5 * (1 - him)], 1 - 0.5 * him),
          ...crowd({turn: mix(-0.5, 0.15, him) + zig, tilt: mix(-2, 0, him) + 20 * zig, pitch: 0.25 * him}, {turn: mix(mix(0.2, 0.5, io(l, 4, 14)), -0.1, him), tilt: 0, pitch: 0.24 * nod + 0.15 * him})]} />
      </Focus>
    );
  }
  // him, in front, on his bike, a boot on the ground: he looks at her, off her bike long ago; his head drops. No words (client cut the line). Later "Who taught you to ride? A snake?" lands on him too
  const late = f >= WHO - 3;
  const drop = io(f, SNAKE + 4, SNAKE + 14);
  const sad = late ? 0.3 + 0.7 * drop : 0.5 + 0.5 * io(f, TW - 3, TW + 6);
  const amused = late ? head(priyaAmused(f, SNAKE + 6, 1, 30)) : head(priyaAmused(f, TW + 4, 1, 30));
  const pop = ramp(f, SNAKE, SNAKE + 6, EASE.out);
  return (
    <Focus s={late ? mix(1.56, 1.64, ramp(f, WHO - 3, RE.end)) : mix(1.46, 1.54, ramp(f, R6.from, C2.from))} px={late ? 790 : 760} py={1425} cy={1010}>
      <Stage f={f} bikes={false} items={[...five,
        seatedR15(f, sl.x, 1, 1, [late ? -0.5 * (1 - drop) : -0.4 * io(f, R6.from, R6.from + 8) * (1 - io(f, TW - 4, TW + 4)), late ? 0.9 * drop : 0.3 + 0.5 * io(f, TW - 3, TW + 6)], sad),
        ...(late && pop > 0 ? [{y: sl.y + 40, el: <Snake key="snake" f={f} x={sl.x + 108 * sl.s} y={sl.y - 162 * sl.s} s={1.15 * pop} />}] : []),
        ...crowd({turn: late ? 0.1 : -0.1}, {turn: late ? 0.3 : 0.2, ...amused})]} />
    </Focus>
  );
};
/** the Captain's joke as an icon over his helmet, in the house style of the emotes: a small green snake, wriggling */
const Snake: React.FC<{f: number; x: number; y: number; s: number}> = ({f, x, y, s}) => {
  const pts = Array.from({length: 25}, (_, i) => { const q = i / 24; return [-62 + 100 * q, 15 * Math.sin(q * 11 - f / 2.6) * (1 - 0.55 * q)] as const; });
  const d = 'M' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L'), [hx, hy] = pts[24];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={d} stroke="#FFFFFF" strokeWidth={34} /><path d={`M${hx} ${hy}h22`} stroke="#FFFFFF" strokeWidth={46} />
      <path d={d} stroke="#161516" strokeWidth={24} /><path d={d} stroke="#5FC04A" strokeWidth={16} /><path d={d} stroke="#2F8A2C" strokeWidth={16} strokeDasharray="1 21" />
      <path d={`M${hx + 34} ${hy + 2}h16m0 0l8 -6m-8 6l8 6`} stroke="#FF3322" strokeWidth={4} />
      <ellipse cx={hx + 16} cy={hy} rx={23} ry={16} fill="#5FC04A" stroke="#161516" strokeWidth={5} /><circle cx={hx + 21} cy={hy - 6} r={5} fill="#FFFFFF" stroke="#161516" strokeWidth={2.5} /><circle cx={hx + 22.5} cy={hy - 6} r={2} fill="#161516" />
    </g>
  );
};

/* ---------- 5 (start). "Stay behind me. I'll show you the lines." ---------- */
/**
 * The R15 seat with the chest out by `up` (0..1). `back` (0..1) takes the near hand off the bar and swings it down past
 * the hip and out behind him: an arc round the shoulder, so the arm never folds through itself, ending below the shoulder.
 */
const chestOut = (up: number, back = 0): BikePose => {
  const p = grounded(BIKE.r15.pose, 1), sh: P2 = [p.shoulder[0] - 20 * up, p.shoulder[1] - 9 * up];
  let h: P2 = [p.hand[0], p.hand[1]];
  if (back > 0) {
    // the drawn shoulder joint sits about 14 cm under the pose's shoulder point: swing round that
    const c: P2 = [sh[0], sh[1] + 14];
    const a0 = Math.atan2(h[1] - c[1], h[0] - c[0]), r0 = Math.hypot(h[0] - c[0], h[1] - c[1]);
    const a = mix(a0, (142 * Math.PI) / 180, back), r = mix(r0, 40, back);
    h = [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r];
  }
  return {...p, shoulder: sh, head: [p.head[0] - 23 * up, p.head[1] - 10 * up], elbow: ik(sh, h, 28, 19, 1), hand: h};
};
/** a rider on a standing R15, side on, a boot on the ground; the near arm can leave the bar and open its hand (`open` 0..1) */
const Mounted: React.FC<{who: 'PRIYA' | 'CHAPRII'; f: number; up?: number; back?: number; open?: number; gaze?: [number, number]; tilt?: number; emote?: React.ComponentProps<typeof MotoRider>['emote']}> = ({who, f, up = 0, back = 0, open = 0, gaze, tilt = 0, emote}) => {
  const look = LOOK9[who], body = chestOut(up), near = chestOut(up, back), hand = near.hand, act = {gaze, stop: 1, idle: 1};
  const bob = Math.sin(f * 1.7) * 0.35; // the engine is running
  return (
    <g>
      <ellipse cx={BIKE.r15.wheelbase / 2} cy={0.4} rx={BIKE.r15.length * 0.55} ry={3.2} fill="#0D0D0D" opacity={0.22} />
      <g transform={`translate(0 ${bob})`}><RiderSide look={look} pose={body} frame={f} headTilt={tilt} part="far" {...act} /></g>
      <Motorcycle {...BIKE9[who]} frame={f} speed={0} headlight shadow={false} bob={bob} />
      <g transform={`translate(0 ${bob})`}>
        <RiderSide look={look} pose={body} frame={f} headTilt={tilt} part="body" {...act} />
        <RiderSide look={look} pose={near} frame={f} headTilt={tilt} part="near" {...act} emote={emote} />
        {back > 0 && open > 0 ? (
          // the glove of that same arm opening as it leaves the bar: the fingers grow out of the fist, pointing back
          <g transform={`translate(${hand[0].toFixed(1)} ${hand[1].toFixed(1)}) rotate(${(-8 - 60 * (1 - open)).toFixed(1)})`} stroke="#161516" strokeWidth={0.9} strokeLinejoin="round">
            {[-3.3, -1.1, 1.1, 3.3].map((y) => <rect key={y} x={-4.5 - 8 * open} y={y - 1.05} width={8 * open + 1} height={2.1} rx={1.05} fill={look.gloves.base} />)}
            <rect x={-6} y={-4.6} width={9} height={9.2} rx={2.6} fill={look.gloves.base} />
            <rect x={-2.5} y={-4.6 - 2.4 * open} width={2.4} height={4.4} rx={1.2} fill={look.gloves.base} />
          </g>
        ) : null}
      </g>
    </g>
  );
};
export const RideStart: React.FC = () => {
  const f = useSF();
  const R7 = bt('ride', 'r07_lines'), LE = bt('ride', 'leave');
  if (f >= LE.from) return null;
  const sc = MEETPOINT.scaleAt;
  const BEH = w('ride', 'r07_lines', 'BEHIND'), ILL = w('ride', 'r07_lines', 'I'), LINES = w('ride', 'r07_lines', 'LINES');
  const up = io(f, R7.from - 4, R7.from + 6);
  // the hand leaves the bar 4 frames before "behind", is out by the word, holds through "me", and is back on the bar for "I'll show you"
  const back = io(f, BEH - 5, BEH + 9) * (1 - io(f, ILL - 8, ILL + 4));
  const him = {x: 470, y: 1556}, her = {x: 96, y: 1420}, cap = {x: 800, y: 1340};
  const am = priyaAmused(f, LINES - 2, 1, 40);
  return (
    <AbsoluteFill>
      <Focus s={mix(1.3, 1.38, ramp(f, 0, LE.from))} px={470} py={1300} cy={1180}>
        <KolkataMeetPoint frame={f} light={0.38} noTaxi>
          <Place x={cap.x} y={cap.y} s={sc(cap.y)}><MotoRider {...BIKE9.CAPTAIN} look={LOOK9.CAPTAIN} frame={f} speed={0} headlight pose={grounded(poseOf('CAPTAIN'), 1)} act={{stop: 0, gaze: [-0.5, 0]}} /></Place>
          <Place x={her.x} y={her.y} s={sc(her.y)}><Mounted who="PRIYA" f={f} gaze={[0.35 * back, 0]} tilt={-am.headTilt * 0.8} /></Place>
          <Place x={him.x} y={him.y} s={sc(him.y)}><Mounted who="CHAPRII" f={f} up={up} back={back} open={io(back, 0.1, 0.6)} gaze={[-0.7 * back, -0.25 * up]} emote={{kind: 'sparkle', at: w('ride', 'r07_lines', 'SHOW'), dur: 34}} /></Place>
        </KolkataMeetPoint>
      </Focus>
    </AbsoluteFill>
  );
};
