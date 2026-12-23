import React from 'react';
import {AbsoluteFill} from 'remotion';
import {priyaAmused} from '../../../components/characters/v3/Ep09PriyaActing';
import {C4, Pill} from '../../../components/edu4/kit';
import {DroneOnCase, GearCase, LightStand, Slider, StepLadder} from '../../../components/env/ShootGear';
import {VIEWPOINT, Viewpoint, ViewpointShadow} from '../../../components/env/Viewpoint';
import {MotoRider} from '../../../components/moto';
import {CameraBackpack, CameraSide, HOLD, Reflector, Tripod} from '../../../components/props/ep09';
import {EASE, ramp} from '../../../lib/anim';
import {Flash} from '../../ep07/scenes/common';
import {BIKE9, LOOK9, type Who9} from '../cast';
import {Focus, FrameSvg, Parked, Place, Stander, bt, mix, useSF, w, type Act} from './common';

/**
 * 5 (end) and 6. The viewpoint: the group parks, and "one quick picture" of Priya and her bike turns into a full
 * production. Everything is staged in the set's own pixel space (see VIEWPOINT) and drawn back to front by ground y.
 * The camera never goes closer to Priya than a full figure; the close shots belong to the three men and the two who wait.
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
  cap: at(96, 1345), plan: at(196, 1362),             // the two who wait, by the Classic, in the tree's shade
  kLeft: at(292, 1400), kRight: at(800, 1392), kFront: at(408, 1404), // the photographer's three places
  r15: at(948, 1318), latif: at(816, 1416),          // the two helpers, well clear of her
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

/* ---------- the kit, in the order it turns up ---------- */
const sideCam = (dir: 1 | -1) => ({both: {node: <g transform={`translate(${-7 * dir} 3.4) scale(${dir} 1)`}><CameraSide lens="zoom" /></g>}});
const tripodAt = (key: string, sl: Slot, dir: 1 | -1, lens: 'tele' | 'zoom' = 'tele') =>
  prop(key, sl, 140, 60, <Tripod state="open" mount={<g transform={`scale(${dir} 1)`}><CameraSide lens={lens} anchor="base" /></g>} />);
const KIT = {
  pack: prop('pack', at(226, 1424), 50, 40, <CameraBackpack open spill />),
  tripodL: tripodAt('tpL', V.tripod[0], 1),
  standL: prop('stL', V.gear.standL, 210, 40, <LightStand face={1} />),
  standR: prop('stR', at(938, 1250), 210, 40, <LightStand face={-1} />),
  ladder: prop('lad', at(SPOT.kRight.x + 17 * SPOT.kRight.s, SPOT.kRight.y - 1), 80, 50, <StepLadder />),
  tripodF: tripodAt('tpF', at(600, 1424), 1, 'zoom'),
  case: prop('case', at(704, 1446), 30, 62, <GearCase open />),
  slider: prop('sld', at(560, 1470), 44, 130, <Slider at={0.5} />),
};
const drone = (f: number) => prop('drone', at(318, 1462), 48, 54, <DroneOnCase frame={f} />);
/** the R15 rider behind a reflector bigger than his chest; Latif with a light on a handle. Both aim at her from a distance. */
const helpers = (f: number, r15: Act = {}, latif: Act = {}): Item[] => [
  man('CHAPRII', SPOT.r15, f + 6, {pose: 'offerBoth', turn: -0.5, tic: false, ...r15}, {hold: {both: {node: <Reflector anchor="grip" side="gold" d={78} wide={0.86} />, w: 58, dy: -9, r: -8}}, energy: 0.5}),
  man('LATIF', SPOT.latif, f + 12, {pose: 'offer', turn: -0.2, tic: false, ...latif}, {hold: {main: HOLD.ledPanel(1)}, poseFlip: true, energy: 0.6}),
];
/** Captain and Classic, waiting. */
const waiters = (f: number, cap: Act = {}, plan: Act = {}, capMore?: More): Item[] => [
  man('CAPTAIN', SPOT.cap, f + 4, {pose: 'handsOnHips', turn: 0.45, tic: false, ...cap}, capMore),
  man('PLAN', SPOT.plan, f + 9, {pose: 'crossed', turn: 0.5, tic: false, ...plan}),
];
const priya = (f: number, a: Act = {}, more?: More, sl: Slot = SPOT.priya): Item => man('PRIYA', sl, f, {pose: 'idle', tic: false, ...a}, more);

/** Shutter flashes (scene frames): the sound map reads these. */
const F0 = bt('shoot', 'fuss').from;
const SET = 40; // three set-ups of 40 frames
export const SHUTTERS = [w('shoot', 'k02_pose', 'HOLD') + 8, F0 + 9, F0 + 27, F0 + SET + 10, F0 + SET + 26, F0 + 2 * SET + 12, bt('shoot', 'p04_prewedding').from + 70, bt('shoot', 'p04_prewedding').from + 96, bt('shoot', 'p04_prewedding').from + 124, bt('shoot', 'oblivious').from + 6];
/** The cuts inside the scene (scene frames). */
export const SHOOT_CUTS = [bt('shoot', 'k02_pose').from, w('shoot', 'k02_pose', 'NOW') - 2, F0, F0 + SET, F0 + 2 * SET, bt('shoot', 'waiting').from, bt('shoot', 'y04_breakfast').from, bt('shoot', 'cut').from, w('shoot', 'p04_prewedding', 'FOR', 1) - 3, bt('shoot', 'laugh').from, bt('shoot', 'oblivious').from];
const flashK = (f: number, from: number, to: number) => Math.max(0, ...SHUTTERS.filter((s) => s >= from && s < to).map((s) => (f >= s && f < s + 4 ? 0.42 * (1 - (f - s) / 4) : 0)));
const Count: React.FC<{n: number}> = ({n}) => <FrameSvg><Pill x={540} y={338} t={`SHOT ${n}`} size={62} face="head" bg={C4.ink} rc={`sh-${n}`} /></FrameSvg>;

/* ---------- 6. The photoshoot ---------- */
export const ShootScene: React.FC = () => {
  const f = useSF();
  const K2 = bt('shoot', 'k02_pose'), WA = bt('shoot', 'waiting'), Y4 = bt('shoot', 'y04_breakfast'), CU = bt('shoot', 'cut'), P4 = bt('shoot', 'p04_prewedding'), LA = bt('shoot', 'laugh'), OB = bt('shoot', 'oblivious');
  const NOW = SHOOT_CUTS[1], HIM = SHOOT_CUTS[8];

  if (f < K2.from) {
    // park: six bikes, six riders on their feet. He is already unpacking
    return (
      <Focus s={mix(1.2, 1.26, ramp(f, 0, K2.from, EASE.out))} px={540} py={1400} cy={1250}>
        <Stage f={f} items={[
          priya(f, {turn: 0.45}, undefined, at(716, 1256)),
          ...waiters(f, {pose: 'handsOnHips', turn: 0.3}, {pose: 'idle', turn: 0.4}),
          man('CREATOR', at(318, 1420), f, {pose: 'tripodCarry', turn: 0.3, tic: false}),
          man('CHAPRII', at(560, 1560), f + 6, {pose: 'straighten', turn: 0.2, tic: false}),
          man('LATIF', at(876, 1470), f + 12, {pose: 'idle', turn: -0.5}),
        ]} />
      </Focus>
    );
  }
  if (f < NOW) {
    // "Stand next to the bike. Perfect.": an open hand shows her the spot; she takes the one step
    const l = f - K2.from;
    const step = ramp(f, w('shoot', 'k02_pose', 'NEXT'), w('shoot', 'k02_pose', 'BIKE') + 2, EASE.inOut);
    const ok = ramp(f, w('shoot', 'k02_pose', 'PERFECT') - 2, w('shoot', 'k02_pose', 'PERFECT') + 5);
    return (
      <Focus s={mix(1.74, 1.8, ramp(l, 0, NOW - K2.from))} px={456} py={1190} cy={900}>
        <Stage f={f} items={[
          priya(f, {turn: mix(0.35, -0.3, step)}, undefined, at(mix(716, 690, step), mix(1256, 1252, step))),
          man('CREATOR', SPOT.kLeft, f, {pose: ok > 0 ? 'thumbsUp' : 'offer', from: 'offer', k: ok > 0 ? ok : 1, turn: 0.2, tic: false}, undefined, 0),
          KIT.pack,
          ...waiters(f),
        ]} />
      </Focus>
    );
  }
  if (f < F0) {
    // "Now look away. Chin slightly up. Hold it!": he shows her the pose himself. She is not in the picture
    const away = ramp(f, w('shoot', 'k02_pose', 'LOOK') - 2, w('shoot', 'k02_pose', 'AWAY') + 4, EASE.inOut);
    const chin = ramp(f, w('shoot', 'k02_pose', 'CHIN') - 2, w('shoot', 'k02_pose', 'UP') + 2, EASE.inOut);
    const hold = ramp(f, w('shoot', 'k02_pose', 'HOLD') - 3, w('shoot', 'k02_pose', 'HOLD') + 3);
    const act: Act = hold > 0
      ? {pose: 'camera', from: 'straighten', k: hold, turn: mix(-1, 0.5, hold), pitch: mix(-0.35, 0, hold), tic: false}
      : {pose: 'straighten', from: 'handsOnHips', k: chin, turn: -1 * away, pitch: -0.35 * chin, tic: false};
    return (
      <AbsoluteFill>
        <Focus s={mix(2.7, 2.95, ramp(f, NOW, F0))} px={SPOT.kLeft.x + 30} py={1196} cy={800}>
          <Stage f={f} items={[man('CREATOR', SPOT.kLeft, f, act, {energy: 0.5, flash: flashK(f, NOW, F0) * 1.8}), KIT.pack, ...waiters(f)]} />
        </Focus>
        <Flash k={flashK(f, NOW, F0)} />
      </AbsoluteFill>
    );
  }
  if (f < WA.from) {
    // the fuss: three set-ups, each with more kit than the last
    const i = Math.min(2, Math.floor((f - F0) / SET)), from = F0 + i * SET, l = f - from;
    if (i === 0) {
      // 1. down on one knee, from the left
      return (
        <AbsoluteFill>
          <Focus s={mix(2.06, 2.14, l / SET)} px={484} py={1180} cy={1040}>
            <Stage f={f} items={[
              priya(f, {turn: -0.3, ...head(priyaAmused(f, from + 4, -1, 60))}),
              man('CREATOR', SPOT.kLeft, f, {pose: 'shootLow', turn: 0.75, tic: false}, {hold: sideCam(1)}),
              KIT.pack, ...waiters(f),
            ]} />
          </Focus>
          <Count n={1} /><Flash k={flashK(f, from, from + SET)} />
        </AbsoluteFill>
      );
    }
    if (i === 1) {
      // 2. two lights, a tripod, a ladder: from above, from the right
      return (
        <AbsoluteFill>
          <Focus s={mix(1.5, 1.56, l / SET)} px={600} py={1200} cy={1150}>
            <Stage f={f} items={[
              priya(f, {turn: 0.4}),
              KIT.standL, KIT.standR, KIT.tripodL, KIT.ladder, KIT.pack,
              man('CREATOR', SPOT.kRight, f, {pose: 'shootHigh', turn: -0.5, tic: false}, {flash: flashK(f, from, from + SET) * 1.8}, 35 * SPOT.kRight.s),
              ...waiters(f, {turn: 0.6}, {turn: 0.6}),
            ]} />
          </Focus>
          <Count n={40} /><Flash k={flashK(f, from, from + SET)} />
        </AbsoluteFill>
      );
    }
    // 3. the whole crew: a reflector, a panel, a second camera, a slider, a drone. He looks at his screen
    return (
      <AbsoluteFill>
        <Focus s={mix(1.06, 1.1, l / SET)} px={548} py={1300} cy={1120}>
          <Stage f={f} items={[
            priya(f, {turn: 0.3}),
            KIT.standL, KIT.standR, KIT.tripodL, KIT.ladder, KIT.pack, KIT.tripodF, KIT.case, KIT.slider, drone(f),
            ...helpers(f),
            man('CREATOR', SPOT.kFront, f, {pose: l < 14 ? 'shootLow' : 'checkScreen', from: 'shootLow', k: ramp(l, 14, 20), tic: false}),
            ...waiters(f, {turn: 0.6}, {turn: 0.6}),
          ]} />
        </Focus>
        <Count n={180} /><Flash k={flashK(f, from, from + SET)} />
      </AbsoluteFill>
    );
  }
  const full = (creator: Item, pr: Item, hp: Item[] = helpers(f), wt: Item[] = waiters(f)) => [pr, KIT.standL, KIT.standR, KIT.tripodL, KIT.ladder, KIT.pack, KIT.tripodF, KIT.case, KIT.slider, drone(f), ...hp, creator, ...wt];
  const NONE: Item = {y: 0, el: null}; // he is just out of these two close shots
  const busy = man('CREATOR', SPOT.kFront, f, {pose: 'checkScreen', tic: false});
  if (f < Y4.from) {
    // the two who wait: the Captain reads his watch, taps it, reads it again
    const l = f - WA.from;
    return (
      <Focus s={mix(2.5, 2.62, ramp(l, 0, WA.len))} px={150} py={1140} cy={880}>
        <Stage f={f} items={full(NONE, priya(f, {turn: -0.3}), helpers(f), waiters(f,
          {pose: l > 26 ? 'watchTap' : 'watch', from: 'handsOnHips', k: l > 26 ? 1 : ramp(l, 2, 10), pitch: 0.55 * ramp(l, 4, 12), turn: 0.1, emote: {kind: 'dots', at: WA.from + 30, dur: 40}},
          {pose: 'crossed', turn: mix(0.6, -0.5, ramp(l, 16, 28, EASE.inOut))}))} />
      </Focus>
    );
  }
  if (f < CU.from) {
    // her line, over his shoulder to the two by the bikes; he holds up a finger for one more
    const l = f - Y4.from;
    const more = ramp(l, 34, 42);
    return (
      <Focus s={mix(2.2, 2.32, ramp(l, 0, Y4.len))} px={640} py={1150} cy={820}>
        <Stage f={f} items={full(
          man('CREATOR', at(500, 1400), f, {pose: more > 0 ? 'tap' : 'checkScreen', from: 'checkScreen', k: more > 0 ? more : 1, turn: 0.35 * more, tic: false, emote: more > 0 ? {kind: 'idea', at: Y4.from + 40, dur: 40} : undefined}),
          priya(f, {turn: mix(0.1, -0.55, ramp(l, 0, 8, EASE.inOut)), ...head(priyaAmused(f, Y4.from + 44, -1, 30))}),
        ).filter((i) => i !== KIT.tripodF && i !== KIT.slider)} />
      </Focus>
    );
  }
  if (f < HIM) {
    // the music stops. "For us, yes."
    const l = f - CU.from;
    return (
      <Focus s={mix(2.86, 3.0, ramp(l, 0, HIM - CU.from))} px={SPOT.plan.x - 14} py={1146} cy={790}>
        <Stage f={f} items={full(NONE, priya(f, {turn: -0.4}), helpers(f), waiters(f, {pose: 'watch', pitch: 0.2, turn: mix(0.1, 0.7, ramp(l, 4, 12))}, {pose: 'crossed', turn: mix(-0.5, 0.15, ramp(l, 2, 12, EASE.inOut)), tilt: 2}))} />
      </Focus>
    );
  }
  if (f < LA.from) {
    // "For him, apparently it's a pre-wedding shoot.": an open hand at the whole production, still going
    const l = f - HIM;
    const cyc = Math.floor((f - P4.from) / 27) % 2;
    return (
      <AbsoluteFill>
        <Focus s={mix(1.08, 1.15, ramp(l, 0, LA.from - HIM, EASE.out))} px={540} py={1300} cy={1120}>
          <Stage f={f} items={full(
            man('CREATOR', SPOT.kFront, f, {pose: cyc ? 'shootHigh' : 'shootLow', turn: 0.2, tic: false}, {flash: flashK(f, HIM, LA.from) * 1.8}),
            priya(f, {turn: -0.5}),
            helpers(f),
            waiters(f, {pose: 'handsOnHips', turn: 0.3}, {pose: 'offer', from: 'crossed', k: ramp(l, 0, 9), turn: 0.1, tilt: -2}, undefined),
          )} />
        </Focus>
        <Flash k={flashK(f, HIM, LA.from) * 0.6} />
      </AbsoluteFill>
    );
  }
  if (f < OB.from) {
    // the laugh: the Captain's shoulders go; the Classic does not move
    const l = f - LA.from;
    const capShake = Math.abs(Math.sin(l * 0.55)) * ramp(l, 0, 5) * (1 - ramp(l, 28, 38));
    return (
      <Focus s={mix(2.2, 2.3, ramp(l, 0, LA.len))} px={150} py={1140} cy={900}>
        <Stage f={f} items={full(NONE, priya(f, {turn: -0.4}), helpers(f), waiters(f,
          {pose: 'laugh', from: 'handsOnHips', k: 0.8 * ramp(l, 0, 6), turn: 0.2, pitch: 0.2 * capShake, mood: 'happy', emote: {kind: 'sparkle', at: LA.from + 8, dur: 30}},
          {pose: 'crossed', turn: mix(0.15, -0.5, ramp(l, 10, 20, EASE.inOut)), tilt: 0}, {shrug: 0.7 * capShake, energy: 0.8}))} />
      </Focus>
    );
  }
  // oblivious: he checks his screen and hums. Behind him her shoulders shake, once
  const l = f - OB.from;
  const shake = Math.max(0, Math.sin((l - 5) / 3.4)) * (l > 5 && l < 26 ? 1 : 0);
  return (
    <AbsoluteFill>
      <Focus s={mix(2.22, 2.32, ramp(l, 0, OB.len))} px={528} py={1236} cy={1010}>
        <Stage f={f} items={full(
          man('CREATOR', SPOT.kFront, f, {pose: 'checkScreen', from: 'shootLow', k: ramp(l, 8, 15), tic: false, emote: {kind: 'note', at: OB.from + 14, dur: 30}}, {flash: flashK(f, OB.from, OB.end) * 1.8}),
          priya(f, {turn: -0.45, ...head(priyaAmused(f, OB.from + 3, -1, 40))}, {shrug: 0.55 * shake}), helpers(f), waiters(f),
        )} />
      </Focus>
      <Flash k={flashK(f, OB.from, OB.end) * 0.6} />
    </AbsoluteFill>
  );
};
const head = (h: {headTilt: number; headTurn: number; headPitch: number}): Act => ({tilt: h.headTilt, pitch: h.headPitch});

/* ---------- 5 (end). The stop: six pull in off the road in riding order and park ---------- */
const ORDER_IN: Who9[] = ['CAPTAIN', 'PRIYA', 'CHAPRII', 'CREATOR', 'LATIF', 'PLAN'];
export const RideStop: React.FC = () => {
  const f = useSF();
  const ST = bt('ride', 'stop');
  if (f < ST.from || f >= ST.end) return null;
  const l = f - ST.from;
  const nod = Math.max(0, Math.sin(((l - 43) / 9) * Math.PI)) * (l > 43 && l < 52 ? 1 : 0);
  const items: Item[] = ORDER_IN.map((who, i) => {
    const sl = SHOOT_BIKES[who];
    const k = ramp(l, i * 3, 28 + i * 3, EASE.out);
    const x = mix(sl.x - 1250 - i * 40, sl.x, k), y = sl.y;
    const stopped = k > 0.995;
    return {
      y,
      el: (
        <g key={who}>
          <ViewpointShadow x={x + 68 * sl.s} y={y} s={sl.s} w={196} h={120} light={LIGHT} />
          <Place x={x} y={y} s={sl.s}>
            <MotoRider {...BIKE9[who]} look={LOOK9[who]} frame={f} speed={30 * (1 - k)} headlight brakeLight={k > 0.3 && !stopped} lean={1.6 * Math.sin(Math.min(1, k * 1.2) * Math.PI) * (1 - k)}
              act={{stop: stopped ? ramp(l, 30 + i * 3, 38 + i * 3) : 0, gaze: who === 'PLAN' ? [0, 0.5 * nod] : who === 'PRIYA' && stopped ? [-0.5 * ramp(l, 36, 44), 0] : undefined}} />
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
};
