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
import {Focus, FrameSvg, Parked, Place, Stander, bt, mix, useSF, w, type Act} from './common';

/**
 * 5 (start and end) and 6, second draft. The ride starts with the R15 rider's "stay behind me"; at the viewpoint he
 * rolls in last. Then the photo: the Creator asks for one quick shot, Priya hands him the reflector, sends him out of her
 * picture and photographs her bike herself. He is left holding the reflector. Everything at the viewpoint is staged in
 * the set's own pixel space (see VIEWPOINT) and drawn back to front by ground y.
 */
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
  priya: at(690, 1252),
  cap: at(870, 1336), plan: at(1000, 1370),   // the two who wait, by the Captain's bike
  r15: at(150, 1450), latif: at(84, 1404),    // by their own bikes at the near edge
  ask: at(490, 1346),                         // where the Creator asks, and takes the reflector
  out: at(270, 1352),                         // where "Left." ends: out of her picture
  kit: at(590, 1372),
  join: at(730, 1280),                        // where she ends up, near the two who wait                         // his pack, and the reflector leaning on it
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

/* ---------- the reflector and the man left holding it ---------- */
const DISC = <Reflector anchor="grip" side="gold" d={78} wide={0.9} />;
const REFLECTOR_HOLD = {both: {node: DISC, w: 58, dy: -9, r: -6}};
/**
 * The Creator frozen with the reflector, exactly as she left him: in rider centimetres, origin between his boots, so
 * place it with <Place x y s> (or any transform). `glance` -1..1 turns only the helmet; `tremble` 0..1 shakes the disc
 * a little; `sweat` = the frame (of `f`) at which a sweat mark pops, if any.
 */
export const ReflectorMan: React.FC<{f: number; glance?: number; tremble?: number; sweat?: number}> = ({f, glance = 0, tremble = 0, sweat}) => (
  <RiderFront look={LOOK9.CREATOR} frame={f} pose="offerBoth" headTurn={glance} headTilt={0} tic={false} energy={0} breathe={false}
    hold={{both: {...REFLECTOR_HOLD.both, r: -6 + Math.sin(f * 1.9) * 1.1 * tremble}}} emote={sweat === undefined ? undefined : {kind: 'sweat', at: sweat, dur: 60}} />
);
const frozen = (f: number, sl: Slot, glance = 0, tremble = 0, sweat?: number, lift = 0): Item => ({
  y: sl.y,
  el: <g key="m-frozen"><ViewpointShadow x={sl.x} y={sl.y} s={sl.s} w={46} h={172} light={LIGHT} /><Place x={sl.x} y={sl.y - lift} s={sl.s}><ReflectorMan f={f} glance={glance} tremble={tremble} sweat={sweat} /></Place></g>,
});
const disc = (x: number, y: number, s: number, rot: number, order: number): Item => ({y: order, el: <g key="disc" transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${s.toFixed(3)})`}>{DISC}</g>});
const pack = prop('pack', at(SPOT.kit.x - 44, SPOT.kit.y + 6), 50, 40, <CameraBackpack open={false} spill={false} />);
const tripod = prop('tp', at(400, 1410), 140, 60, <Tripod state="open" mount={<CameraSide lens="zoom" anchor="base" />} />);
const waiters = (f: number, cap: Act = {}, plan: Act = {}, capMore?: More, planMore?: More): Item[] => [
  man('CAPTAIN', SPOT.cap, f + 4, {pose: 'handsOnHips', turn: -0.45, tic: false, ...cap}, capMore),
  man('PLAN', SPOT.plan, f + 9, {pose: 'crossed', turn: -0.5, tic: false, ...plan}, planMore),
];
const others = (f: number, r15: Act = {}, latif: Act = {}): Item[] => [
  man('CHAPRII', SPOT.r15, f + 6, {pose: 'idle', turn: 0.5, tic: false, mood: 'worried', ...r15}),
  man('LATIF', SPOT.latif, f + 12, {pose: 'bottle', turn: 0.3, tic: false, ...latif}),
];
const priya = (f: number, a: Act = {}, more?: More, sl: Slot = SPOT.priya, lift = 0): Item => man('PRIYA', sl, f, {pose: 'idle', tic: false, ...a}, more, lift);
const head = (h: {headTilt: number; headTurn: number; headPitch: number}): Act => ({tilt: h.headTilt, pitch: h.headPitch});
/** a small walking bob: one step every `per` frames */
const stepBob = (l: number, per = 7, amp = 3) => Math.abs(Math.sin((l * Math.PI) / per)) * amp;

const SNAP = bt('shoot', 'snap').from;
/** Shutter and flash (scene frames): she takes one picture. The sound map reads this. */
export const SHUTTERS = [SNAP + 12];
/** More cue frames for the sound map (scene frames). */
export const SHOOT_CUES = {
  /** she picks the reflector up; he has it in both hands */
  pick: bt('shoot', 'y11_hold').from + 10, handed: bt('shoot', 'hand').from + 7,
  /** her phone comes out */
  phone: bt('shoot', 'hand').from + 14,
  /** his shuffle to the left: first and last step */
  shuffle: [w('shoot', 'y12_left', 'LEFT') + 4, w('shoot', 'y12_left', 'PERFECT') + 2] as [number, number],
  /** she walks off */
  walk: w('shoot', 'y04_breakfast', 'BREAKFAST') - 6,
};
/** The cuts inside the scene (scene frames). */
export const SHOOT_CUTS = [bt('shoot', 'y11_hold').from, bt('shoot', 'y12_left').from, SNAP, bt('shoot', 'y04_breakfast').from, bt('shoot', 'frozen').from, bt('shoot', 'p09_useful').from, bt('shoot', 'still').from];
const flashK = (f: number) => Math.max(0, ...SHUTTERS.map((s) => (f >= s && f < s + 5 ? 0.6 * (1 - (f - s) / 5) : 0)));

/* ---------- 6. The photo ---------- */
export const ShootScene: React.FC = () => {
  const f = useSF();
  const K3 = bt('shoot', 'k03_shot'), Y11 = bt('shoot', 'y11_hold'), HA = bt('shoot', 'hand'), Y12 = bt('shoot', 'y12_left'), Y4 = bt('shoot', 'y04_breakfast'), FR = bt('shoot', 'frozen'), P9 = bt('shoot', 'p09_useful'), ST = bt('shoot', 'still');
  const leaning = disc(SPOT.kit.x + 6, SPOT.kit.y - 40 * SPOT.kit.s, SPOT.kit.s, 14, SPOT.kit.y + 1);

  if (f < Y11.from) {
    // he hurries over with tripod and camera, the reflector already waiting by his pack: "One quick shot with the bike?"
    const walk = ramp(f, 0, K3.from - 2, EASE.out);
    const ask = ramp(f, K3.from - 2, K3.from + 5);
    const bikeWord = w('shoot', 'k03_shot', 'BIKE');
    const x = mix(330, SPOT.ask.x, walk);
    return (
      <Focus s={mix(1.72, 1.8, ramp(f, 0, Y11.from))} px={540} py={1190} cy={900}>
        <Stage f={f} items={[
          priya(f, {turn: mix(0.4, -0.4, ramp(f, 6, 16, EASE.inOut)), ...(f > bikeWord + 6 ? head(priyaAmused(f, bikeWord + 6, -1, 30)) : {})}),
          man('CREATOR', at(x, SPOT.ask.y), f, ask > 0 ? {pose: 'offer', from: 'tripodCarry', k: ask, turn: 0.35, tic: false, emote: {kind: 'sparkle', at: K3.from + 8, dur: 30}} : {pose: 'tripodCarry', turn: 0.4, tic: false}, {energy: walk < 1 ? 1 : 0.8}, walk < 1 ? stepBob(f) : 0),
          pack, leaning, tripod, ...waiters(f), ...others(f),
        ]} />
      </Focus>
    );
  }
  if (f < Y12.from) {
    // "Sure. Hold this.": she picks his reflector up and holds it out; he takes it in both hands; her own phone comes out
    const pick = SHOOT_CUES.pick, HOLDW = w('shoot', 'y11_hold', 'HOLD');
    const out = ramp(f, HOLDW - 4, HOLDW + 4);          // her arm goes out to him
    const give = ramp(f, HA.from + 1, SHOOT_CUES.handed, EASE.inOut); // the disc crosses over
    const got = f >= SHOOT_CUES.handed;
    const phone = ramp(f, SHOOT_CUES.phone, SHOOT_CUES.phone + 8);
    const P = SPOT.priya, C = SPOT.ask;
    // the disc: leaning on the pack, then in her hand, then across to his chest
    const inHand = {x: P.x - 62 * P.s, y: P.y - 116 * P.s}, atChest = {x: C.x, y: C.y - 116 * C.s};
    const up = ramp(f, pick, pick + 8, EASE.out);
    const free = f < pick ? leaning : got ? null : disc(mix(mix(SPOT.kit.x + 6, inHand.x, up), atChest.x, give), mix(mix(SPOT.kit.y - 40 * SPOT.kit.s, inHand.y, up), atChest.y, give), mix(mix(SPOT.kit.s, P.s, up), C.s, give), mix(14, -6, Math.max(up * 0.5, give)), mix(P.y + 2, C.y + 2, give));
    const her: Act = phone > 0
      ? {pose: 'phone', from: 'idle', k: phone, turn: -0.45, pitch: -0.3 * phone}
      : f < pick ? {pose: 'idle', turn: -0.4, pitch: f < Y11.from + 12 ? 0.25 * Math.sin(((f - Y11.from) / 12) * Math.PI) : 0}
      : {pose: 'offer', from: 'idle', k: Math.max(0.35 * up, out) * (1 - give), turn: -0.5};
    return (
      <Focus s={mix(2.2, 2.3, ramp(f, Y11.from, Y12.from))} px={590} py={1160} cy={830}>
        <Stage f={f} items={[
          priya(f, her, {poseFlip: f >= pick && phone <= 0, energy: 0}),
          got ? frozen(f, C, 0.45 * (1 - ramp(f, HA.from + 14, HA.from + 22)), 0) : man('CREATOR', C, f, {pose: 'offerBoth', from: 'offer', k: ramp(f, HOLDW + 2, HA.from + 2), turn: 0.4, tic: false, emote: {kind: 'question', at: HOLDW + 6, dur: 34}}, {energy: 0, hold: {both: {node: null, w: 58}}}),
          ...(free ? [free] : []), pack, tripod, ...waiters(f),
        ]} />
      </Focus>
    );
  }
  if (f < SNAP) {
    // "Left. Perfect. Don't move.": he shuffles left with the disc until he is out of her picture
    const [s0, s1] = SHOOT_CUES.shuffle;
    const go = ramp(f, s0, s1, (t) => t);
    const moving = f >= s0 && f < s1;
    const DONT = w('shoot', 'y12_left', 'DON');
    const sl = at(mix(SPOT.ask.x, SPOT.out.x, go), mix(SPOT.ask.y, SPOT.out.y, go));
    const wave = ramp(f, Y12.from, Y12.from + 5) * (1 - ramp(f, s1 - 4, s1 + 3));
    return (
      <Focus s={mix(1.84, 1.92, ramp(f, Y12.from, SNAP))} px={484} py={1190} cy={900}>
        <Stage f={f} items={[
          priya(f, wave > 0 ? {pose: 'offer', from: 'phone', k: wave, turn: -0.5} : {pose: 'phone', turn: -0.55, pitch: -0.32}, {poseFlip: wave > 0, energy: wave > 0 ? 1.6 : 0}),
          frozen(f, sl, moving ? 0.5 : f >= DONT ? 0 : 0.5 * (1 - ramp(f, s1, s1 + 6)), moving ? 0.6 : 0, DONT + 6, moving ? stepBob(f - s0, 5, 4) : 0),
          pack, tripod, ...waiters(f, {turn: -0.6}, {turn: -0.6}),
        ]} />
      </Focus>
    );
  }
  if (f < Y4.from) {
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
  if (f < FR.from) {
    // the phone goes away and so does she: "Wasn't this supposed to be a breakfast ride?" He has not moved
    const l = f - Y4.from;
    const go = ramp(f, SHOOT_CUES.walk, FR.from, (t) => t);
    const sl = at(mix(SPOT.priya.x, SPOT.join.x, go), mix(SPOT.priya.y, SPOT.join.y, go));
    const BR = w('shoot', 'y04_breakfast', 'BREAKFAST');
    return (
      <Focus s={mix(1.36, 1.4, ramp(l, 0, Y4.len))} px={600} py={1190} cy={900}>
        <Stage f={f} items={[
          priya(f, {pose: 'idle', from: 'phone', k: ramp(l, 2, 12), turn: mix(-0.3, 0.55, ramp(l, 6, 20, EASE.inOut))}, undefined, sl, go > 0 && go < 1 ? stepBob(f - SHOOT_CUES.walk, 7, 3) : 0),
          frozen(f, SPOT.out, 0.5 * ramp(l, 30, 40) , 0.3),
          pack, tripod, ...waiters(f, {pose: 'watch', from: 'handsOnHips', k: ramp(f, BR + 4, BR + 12), turn: -0.3, pitch: 0.4 * ramp(f, BR + 4, BR + 12)}, {turn: -0.3}),
        ]} />
      </Focus>
    );
  }
  if (f < P9.from) {
    // frozen: only the helmet dares to look, one way, then the other. The disc trembles
    const l = f - FR.from;
    return (
      <Focus s={mix(2.5, 2.62, ramp(l, 0, FR.len))} px={SPOT.out.x + 40} py={1190} cy={860}>
        <Stage f={f} items={[frozen(f, SPOT.out, mix(0.6, -0.6, ramp(l, 6, 14, EASE.inOut)) + 1.2 * ramp(l, 22, 30, EASE.inOut), 1, FR.from + 4), pack, tripod]} />
      </Focus>
    );
  }
  if (f < ST.from) {
    // "First time he's been useful on a shoot.": an open hand at him; the Captain's shoulders go, she has joined them
    const l = f - P9.from;
    const USE = w('shoot', 'p09_useful', 'USEFUL');
    const chuckle = Math.abs(Math.sin((f - USE) * 0.55)) * ramp(f, USE + 6, USE + 12);
    const am = priyaAmused(f, USE + 6, 1, 40);
    return (
      <Focus s={mix(2.1, 2.2, ramp(l, 0, P9.len))} px={880} py={1160} cy={810}>
        <Stage f={f} items={[
          priya(f, {turn: 0.4, ...head(am)}, {shrug: 0.4 * chuckle}, SPOT.join),
          frozen(f, SPOT.out, 0, 0.4), pack, tripod,
          ...waiters(f, {pose: 'laugh', from: 'handsOnHips', k: ramp(f, USE + 6, USE + 12), turn: mix(-0.4, 0.3, ramp(l, 2, 10)), mood: 'happy'},
            {pose: 'offer', from: 'crossed', k: ramp(l, 0, 8) * (1 - ramp(f, USE + 16, USE + 26)), turn: -0.5, tilt: -2}, {shrug: 0.5 * chuckle}, {poseFlip: true, shrug: 0.6 * chuckle}),
        ]} />
      </Focus>
    );
  }
  // still: everyone heads for the bikes. He is exactly where she left him
  const l = f - ST.from;
  const go = ramp(l, 0, ST.len, (t) => t);
  const walker = (who: Who9, from: Slot, to: Slot, a: Act, ph: number) => man(who, at(mix(from.x, to.x, go), mix(from.y, to.y, go)), f + ph, {tic: false, ...a}, undefined, stepBob(l + ph, 7, 3));
  return (
    <Focus s={mix(1.1, 1.14, go)} px={540} py={1300} cy={1060}>
      <Stage f={f} items={[
        walker('PRIYA', SPOT.join, at(700, 1258), {turn: -0.4}, 0),
        walker('CAPTAIN', SPOT.cap, at(910, 1320), {turn: 0.5}, 3),
        walker('PLAN', SPOT.plan, at(940, 1410), {turn: -0.6}, 5),
        walker('CHAPRII', SPOT.r15, at(600, 1400), {turn: 0.6}, 2),
        walker('LATIF', SPOT.latif, at(120, 1300), {turn: 0.5}, 6),
        frozen(f, SPOT.out, 0.5 * Math.sin(l / 5), 0.5, ST.from + 6), pack, tripod,
      ]} />
    </Focus>
  );
};

/* ---------- 5 (end). The viewpoint: five park, he rolls in last ---------- */
const ORDER_IN: Who9[] = ['CAPTAIN', 'PRIYA', 'CREATOR', 'LATIF', 'PLAN'];
/** Cue frames for the sound map (ride-scene frames): his engine arrives and stops; his helmet drops. */
export const STOP_CUES = {arrive: bt('ride', 'last').from, stopped: bt('ride', 'last').from + 30, drop: bt('ride', 'react').from + 3};
const seatedR15 = (f: number, x: number, k: number, gaze: [number, number], sad: number, emote?: React.ComponentProps<typeof MotoRider>['emote']): Item => {
  const sl = SHOOT_BIKES.CHAPRII;
  return {
    y: sl.y,
    el: (
      <g key="r15-in">
        <ViewpointShadow x={x + 68 * sl.s} y={sl.y} s={sl.s} w={196} h={120} light={LIGHT} />
        <Place x={x} y={sl.y} s={sl.s}>
          <MotoRider {...BIKE9.CHAPRII} look={LOOK9.CHAPRII} frame={f} speed={22 * (1 - k)} headlight brakeLight={k > 0.3 && k < 0.995} act={{stop: k > 0.995 ? 1 : 0, gaze, mood: sad > 0.5 ? 'worried' : undefined}} headTilt={10 * sad} emote={emote} />
        </Place>
      </g>
    ),
  };
};
export const RideStop: React.FC = () => {
  const f = useSF();
  const ST = bt('ride', 'stop'), LA = bt('ride', 'last'), R6 = bt('ride', 'r06_twice'), C2 = bt('ride', 'c02_sweep'), RE = bt('ride', 'react');
  if (f < ST.from || f >= RE.end) return null;
  const five = (Object.keys(SHOOT_BIKES) as Who9[]).filter((b) => b !== 'CHAPRII').map((b) => bike(b, f));
  if (f < LA.from) {
    // five roll in off the road in riding order and park. One place stays empty
    const l = f - ST.from;
    const items: Item[] = ORDER_IN.map((who, i) => {
      const sl = SHOOT_BIKES[who];
      const k = ramp(l, i * 3, 26 + i * 3, EASE.out);
      const x = mix(sl.x - 1250 - i * 40, sl.x, k);
      const stopped = k > 0.995;
      return {
        y: sl.y,
        el: (
          <g key={who}>
            <ViewpointShadow x={x + 68 * sl.s} y={sl.y} s={sl.s} w={196} h={120} light={LIGHT} />
            <Place x={x} y={sl.y} s={sl.s}>
              <MotoRider {...BIKE9[who]} look={LOOK9[who]} frame={f} speed={30 * (1 - k)} headlight brakeLight={k > 0.3 && !stopped} act={{stop: stopped ? ramp(l, 28 + i * 3, 36 + i * 3) : 0, gaze: stopped ? [-0.6 * ramp(l, 38, 46), 0] : undefined}} />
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
  const crowd = (cap: Act = {}, her: Act = {}, capMore?: More): Item[] => [
    priya(f, {turn: 0.3, ...her}),
    man('CAPTAIN', SPOT.cap, f + 4, {pose: 'handsOnHips', turn: -0.3, tic: false, ...cap}, capMore),
    man('PLAN', at(196, 1362), f + 9, {pose: 'crossed', turn: 0.5, tic: false}),
    man('CREATOR', at(330, 1420), f, {pose: 'camera', turn: 0.3, tic: false}),
    man('LATIF', SPOT.latif, f + 12, {pose: 'bottle', turn: 0.4, tic: false}),
  ];
  if (f < R6.from) {
    // the others are off their bikes already; the Captain looks at his watch; one more engine, at last
    const l = f - LA.from;
    const k = ramp(l, 0, 30, EASE.out);
    return (
      <AbsoluteFill>
        <Focus s={mix(1.2, 1.26, ramp(l, 0, LA.len))} px={600} py={1500} cy={1300}>
          <Stage f={f} bikes={false} items={[...five, seatedR15(f, mix(sl.x - 1150, sl.x, k), k, [0, 0.3 * ramp(l, 30, 38)], 0),
            ...crowd({pose: l > 12 ? 'watchTap' : 'watch', pitch: 0.5 * (1 - ramp(l, 26, 32)), turn: mix(0.1, -0.2, ramp(l, 26, 32))}, {turn: mix(0.3, 0.1, ramp(l, 10, 20)), pitch: 0.1})]} />
        </Focus>
      </AbsoluteFill>
    );
  }
  const SWEEP = w('ride', 'c02_sweep', 'SWEEP');
  if (f >= C2.from - 4 && f < SWEEP - 2) {
    // the Captain, an open hand towards her: "Priya, you're sweep from now on."
    const l = f - (C2.from - 4);
    const you = w('ride', 'c02_sweep', 'YOU');
    return (
      <Focus s={mix(2.2, 2.32, ramp(l, 0, SWEEP - C2.from))} px={800} py={1170} cy={1010}>
        <Stage f={f} bikes={false} items={[...five, seatedR15(f, sl.x, 1, [0, 0.5], 1),
          ...crowd({pose: 'offer', from: 'handsOnHips', k: ramp(f, you - 6, you + 2), turn: -0.2, tilt: -2}, {turn: mix(0.2, 0.5, ramp(l, 4, 12)), tilt: 0}, {poseFlip: true, energy: 0.5})]} />
      </Focus>
    );
  }
  // him, in front, on his bike: "She waited for me. Twice." Later the word "sweep" lands on him too
  const late = f >= SWEEP - 2;
  const TW = w('ride', 'r06_twice', 'TWICE');
  const drop = ramp(f, RE.from + 1, RE.from + 9, EASE.inOut);
  const sad = late ? 0.5 + 0.5 * drop : 0.5 + 0.5 * ramp(f, TW - 2, TW + 6);
  const nod = late ? Math.max(0, Math.sin(((f - RE.from - 6) / 10) * Math.PI)) * (f > RE.from + 6 && f < RE.from + 16 ? 1 : 0) : 0;
  return (
    <Focus s={late ? mix(1.56, 1.62, ramp(f, SWEEP - 2, RE.end)) : mix(1.46, 1.54, ramp(f, R6.from, C2.from))} px={late ? 790 : 760} py={1425} cy={1010}>
      <Stage f={f} bikes={false} items={[...five,
        seatedR15(f, sl.x, 1, [late ? -0.5 * (1 - drop) : -0.4 * ramp(f, R6.from, R6.from + 8) * (1 - ramp(f, TW - 4, TW + 4)), late ? 0.9 * drop : 0.3 + 0.5 * ramp(f, TW - 2, TW + 6)], sad, late ? {kind: 'sweat', at: SWEEP + 4, dur: 50} : undefined),
        ...crowd(late ? {pose: 'handsOnHips', turn: -0.2} : {pose: 'crossed', turn: -0.1}, {turn: late ? 0.45 : 0.2, pitch: 0.22 * nod, ...(late ? {} : head(priyaAmused(f, TW + 4, 1, 30)))})]} />
    </Focus>
  );
};

/* ---------- 5 (start). "Stay behind me. I'll show you the lines." ---------- */
type P2 = [number, number];
const ik = (a: P2, b: P2, l1: number, l2: number, dir: 1 | -1): P2 => {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01);
  const t = Math.atan2(dy, dx), c = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  return [a[0] + Math.cos(t + dir * c) * l1, a[1] + Math.sin(t + dir * c) * l1];
};
/** the R15 seat with the chest out by `up` (0..1) and, for the near arm only, the hand taken off the bar towards `hand` */
const chestOut = (up: number, hand?: P2): BikePose => {
  const p = BIKE.r15.pose, sh: P2 = [p.shoulder[0] - 20 * up, p.shoulder[1] - 9 * up];
  const h: P2 = hand ?? [p.hand[0], p.hand[1]];
  return {...p, shoulder: sh, head: [p.head[0] - 23 * up, p.head[1] - 10 * up], elbow: ik(sh, h, 28, 19, hand ? -1 : 1), hand: h};
};
/** a rider on a standing R15, side on; the near arm can leave the bar */
const Mounted: React.FC<{who: 'PRIYA' | 'CHAPRII'; f: number; up?: number; hand?: P2; gaze?: [number, number]; tilt?: number; emote?: React.ComponentProps<typeof MotoRider>['emote']}> = ({who, f, up = 0, hand, gaze, tilt = 0, emote}) => {
  const look = LOOK9[who], body = chestOut(up), near = chestOut(up, hand), act = {gaze, stop: 1, idle: 1};
  const bob = Math.sin(f * 1.7) * 0.35; // the engine is running
  return (
    <g>
      <ellipse cx={BIKE.r15.wheelbase / 2} cy={0.4} rx={BIKE.r15.length * 0.55} ry={3.2} fill="#0D0D0D" opacity={0.22} />
      <g transform={`translate(0 ${bob})`}><RiderSide look={look} pose={body} frame={f} headTilt={tilt} part="far" {...act} /></g>
      <Motorcycle {...BIKE9[who]} frame={f} speed={0} headlight shadow={false} bob={bob} />
      <g transform={`translate(0 ${bob})`}>
        <RiderSide look={look} pose={body} frame={f} headTilt={tilt} part="body" {...act} />
        <RiderSide look={look} pose={near} frame={f} headTilt={tilt} part="near" {...act} emote={emote} />
        {hand ? (
          // an open glove over the hand that has left the bar: palm and four fingers, pointing back
          <g transform={`translate(${hand[0].toFixed(1)} ${hand[1].toFixed(1)}) rotate(-8)`} stroke="#161516" strokeWidth={0.9} strokeLinejoin="round">
            {[-3.3, -1.1, 1.1, 3.3].map((y) => <rect key={y} x={-12.5} y={y - 1.05} width={8} height={2.1} rx={1.05} fill={look.gloves.base} />)}
            <rect x={-6} y={-4.6} width={9} height={9.2} rx={2.6} fill={look.gloves.base} />
            <rect x={-2.5} y={-7} width={2.4} height={4.4} rx={1.2} fill={look.gloves.base} />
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
  const BEH = w('ride', 'r07_lines', 'BEHIND'), ILL = w('ride', 'r07_lines', 'I');
  const up = ramp(f, R7.from - 4, R7.from + 4);
  const back = ramp(f, BEH - 5, BEH + 2, EASE.out) * (1 - ramp(f, ILL - 4, ILL + 4, EASE.inOut));
  const p = BIKE.r15.pose;
  // the open hand stays below the shoulder: a raised fist is this group's stop signal
  const hand: P2 | undefined = back > 0.02 ? [mix(p.hand[0], p.shoulder[0] - 62, back), mix(p.hand[1], p.shoulder[1] + 8 + 2 * Math.sin(f * 0.7), back)] : undefined;
  const him = {x: 470, y: 1556}, her = {x: 96, y: 1420}, cap = {x: 800, y: 1340};
  const am = priyaAmused(f, w('ride', 'r07_lines', 'LINES') - 2, 1, 40);
  return (
    <AbsoluteFill>
      <Focus s={mix(1.3, 1.38, ramp(f, 0, LE.from))} px={470} py={1300} cy={1180}>
        <KolkataMeetPoint frame={f} light={0.38} noTaxi>
          <Place x={cap.x} y={cap.y} s={sc(cap.y)}><MotoRider {...BIKE9.CAPTAIN} look={LOOK9.CAPTAIN} frame={f} speed={0} headlight act={{stop: 0, gaze: [-0.5, 0]}} /></Place>
          <Place x={her.x} y={her.y} s={sc(her.y)}><Mounted who="PRIYA" f={f} gaze={[0.35 * back, 0]} tilt={-am.headTilt * 0.8} /></Place>
          <Place x={him.x} y={him.y} s={sc(him.y)}><Mounted who="CHAPRII" f={f} up={up} hand={hand} gaze={[-0.7 * back, -0.25 * up]} emote={{kind: 'sparkle', at: w('ride', 'r07_lines', 'SHOW'), dur: 34}} /></Place>
        </KolkataMeetPoint>
      </Focus>
    </AbsoluteFill>
  );
};
