import {staticFile} from 'remotion';
import React, {useId} from 'react';
import {RiderLook} from './looks';
import {COLORS} from '../../brand/tokens';
import {V, add, angleOf, cleanId, deg, len, lerp, mul, norm, perpCW, rad, sub} from './parts/geom';
import {CONTOUR, DETAIL, HT, INK, RIM} from './parts/ink';
import {isDark, lightOf, shadowOf} from './parts/color';
import {Limb, shadowSide} from './parts/Limb';
import {HandFront, HandType} from './parts/HandFront';
import {HelmetFront, HELMET_FRONT_NECK} from './parts/HelmetFront';
import {CLIPBOARD, Clipboard, Dslr, HeldProp, HeldPropView} from './parts/props';
import {ExtrasFrontBack, ExtrasFrontHelmet, ExtrasFrontLegs, ExtrasFrontTorso} from './parts/extras';
import {TrainingCone} from './ep03/TrainingCone';
import {Mood} from './looks';
import {SKEL0, Skel, frontAnchors as baseFrontAnchors, gearAnchors as baseGearAnchors, skelOf, warpY} from './v3/build';
import {Act, Gaze, NO_ACT, addAct, gazeXY, idleTic, moodAct, restArms} from './v3/acting';
import {kitOf, hasTrait} from './v3/kit';
import {HelmetFrontV3} from './v3/HelmetFrontV3';
import {TorsoV3, torsoGeo} from './v3/TorsoV3';
import {LegsV3} from './v3/LegsV3';
import {ForearmV3, UpperArmV3} from './v3/ArmsV3';
import {BackV3, OverV3} from './v3/AccessoriesV3';
import {Emote, EmoteKind} from './v3/Emote';
import {HelmetRear} from '../signals/HelmetRear';
import {RearHelmetExtras} from './v3ride/RearV3';
// Episode 09
import {Held, HeldView, Hold, SlotDef, handFor, heldUnder, resolveHeld} from './ep09/hold';
import {Carried} from './ep09/TwoHands';
import {ClapTiming, slowClapOpen} from './ep09/timing';
import {CameraBack, CameraFront, CameraSide, CleaningCloth, CuttingChai, LuggageArmful, ServingTray, TRAY, Tripod} from '../props/ep09';

export type ArmPose =
  // Episode 01
  | 'idle'
  | 'crossed'
  | 'point'
  | 'tap'
  | 'thumbsUp'
  | 'shrug'
  | 'facepalm'
  | 'handsOnHips'
  | 'wave'
  // Episode 02
  | 'watch' // wrist raised across the chest, helmet looks down at the watch
  | 'watchTap' // same + other index finger tapping the watch (impatient)
  | 'phone' // phone held up near the chin bar, thumb tapping, helmet looks down at it
  | 'clipboard' // itinerary clipboard held in front with both hands (paper faces viewer, see clipboardRect)
  | 'camera' // DSLR raised to the visor, both hands
  | 'bottle' // water bottle raised to the chin bar (drinking with the helmet on)
  | 'cigarette' // tiny cigarette near the chin bar, other hand in pocket
  | 'lighter' // same hand + the other hand lifting a lit lighter to it (the click beat)
  | 'scolded' // hands behind back, helmet bowed, shoulders up, nodding
  | 'scold' // finger-wag lecture, other hand on hip
  | 'tool' // holding a spanner up
  | 'laugh' // hands on belly, helmet tipped back, shoulders bouncing
  | 'slump' // exhausted: shoulders dropped, arms hanging, helmet drooped
  | 'chai' // holding a cutting-chai glass at chest height
  | 'table' // seated: forearms resting on the table, fists together
  | 'tableLaugh' // seated: helmet back, one hand slapping the table
  // Episode 03 (no raised-fist cheer: a raised fist is the crew's STOP signal)
  | 'cone' // holding a soft orange training cone in both hands at waist height
  | 'calmDown' // both palms facing down, gently patting the air: "relax"
  | 'clap' // applause: hands meet in front of the chest every ~0.3 s
  | 'assess' // one hand shading the visor, looking ahead into the distance; other hand on the hip
  | 'pointDown' // pointing at the ground a few metres ahead (down and out to the viewer's right)
  | 'stopL' // the crew's STOP signal: his LEFT arm (viewer's right) out and up in an L, closed fist
  // Episode 09 (hands that hold things take them from the `hold` prop; see ./ep09/hold. `poseFlip` mirrors any of these)
  | 'offer' // one hand holds something out to the side at chest height (hold.main), the other relaxed
  | 'offerBoth' // both hands hold something out in front (hold.both: the tissue box, the tray)
  | 'carryTray' // waiter's carry: the tray level at the chest in both hands, a small walking bob
  | 'wipe' // leaning in to the side, cloth under the palm, small circles (hold.off: the spray bottle)
  | 'straighten' // tugging his own jacket straight with both hands, chest out, chin up
  | 'whisper' // leaning sideways to a neighbour, the far hand flat beside the chin bar
  | 'shootLow' // photographer in a half crouch, camera at the visor
  | 'shootHigh' // reaching up on his toes, camera held over his head and tipped down
  | 'tripodCarry' // folded tripod clamped under one arm, camera in the other hand
  | 'checkScreen' // head down over the back of the camera, held at the chest in both hands
  | 'armful' // both arms round a pile of luggage, struggling: it wobbles
  | 'slowClap' // one slow, deliberate clap a second, everything else dead still (see ./ep09/timing)
  | 'lookBusy' // suddenly very interested in his own phone, turned away
  | 'inspectBike' // bent to the side, peering at an instrument cluster that is not there, one finger on it
  | 'seatServe' // seated: setting a glass down on the table
  | 'seatFreeze' // seated: both hands stopped in mid-air above the table
  | 'seatSlowClap' // seated: the slow clap, elbows on the table
  | 'seatSip' // seated: the chai glass raised to the chin bar, helmet on
  | 'pocket' // one hand in the trouser pocket (to take something out or put it away: see `propAt`), the other relaxed
  | 'boardCall'; // the clipboard kept against the chest in one hand, the other hand up, open palm: "one moment, please"

/** the chin bar dropped open (helmet space): the lower half of the bar hangs below a dark gap */
const JawDrop: React.FC<{base: string; k: number; turn: number; pitch: number}> = ({base, k, turn, pitch}) => {
  const d = 7.5 * k, e = (y: number, dy: number) => `M -9.8 ${y + dy} C -5 ${y + 1.8 + dy} 5 ${y + 1.8 + dy} 9.8 ${y + dy}`;
  return (
    <g transform={`translate(${turn * 4} ${pitch * 4}) scale(${1 - Math.abs(turn) * 0.16} 1)`} stroke={INK} strokeLinejoin="round" strokeLinecap="round">
      <path d={`${e(9.6, d)} L 8.4 ${16.2 + d} C 5 ${18.6 + d} -5 ${18.6 + d} -8.4 ${16.2 + d} Z`} fill={base} strokeWidth={CONTOUR} />
      <path d={`${e(9.6, 0)} L 9.8 ${9.6 + d} C 5 ${11.4 + d} -5 ${11.4 + d} -9.8 ${9.6 + d} Z`} fill="#09090A" strokeWidth={DETAIL} />
    </g>
  );
};

type Props = {
  look: RiderLook;
  frame: number;
  pose: ArmPose;
  /** blend source; poseMix 0 = poseFrom, 1 = pose */
  poseFrom?: ArmPose;
  poseMix?: number;
  /** deg, + = tilt toward viewer's right */
  headTilt?: number;
  /** -1..1 fake turn (visor shifts) */
  headTurn?: number;
  /** -1..1 fake nod: + = looking DOWN, − = looking up. Added to the pose's own pitch. */
  headPitch?: number;
  /** 0..1 shoulders up */
  shrug?: number;
  /** default true, subtle */
  breathe?: boolean;
  /** 'rim-red' = dark scene with red rim light (Scene 6) */
  lighting?: 'day' | 'rim-red';
  /** rim-red only: how much of the normal key light survives (0 = dark silhouette, 1 = fully lit). Default 0. */
  rimKey?: number;
  /** amplitude of the pose's built-in cycles (laugh bounce, nod, finger wag, thumb tap). Default 1; 0 = frozen. */
  energy?: number;
  /** draw the look's accessories (backpack, helmet cam, pouch, sliders, hoodie). Default true. */
  extras?: boolean;
  /** DSLR flash 0..1 (camera pose only) */
  flash?: number;
  /**
   * ART-V3 (looks with `traits` only). Helmets stay on and visors are opaque, so a mood is BODY
   * LANGUAGE: helmet tilt/nod, shoulders, spine, and (in the idle pose) the hands.
   * Omitted = the character's own resting attitude. See v3/acting.ts for what each mood does.
   */
  mood?: Mood;
  /** 0..1 how strongly the explicit `mood` shows (ramp it to ease in/out). Default 1. */
  moodAmount?: number;
  /** where the helmet points: [x, y] or {x, y}, each −1..1 (+x = viewer's right, +y = down). Added to headTurn / headPitch. */
  gaze?: Gaze;
  /**
   * the character's idle habit (slow nod, watch check, camera check, yawn, swagger, weight shift).
   * Default: plays only in the 'idle' pose. false = never; true / a number = body part of the habit
   * at that amplitude in any pose (the hands still only join in while idle).
   */
  tic?: boolean | number;
  /** one manga-style emotion mark popping beside THIS rider's helmet (see v3/Emote.tsx). `at` = frame it pops in. */
  emote?: {kind: EmoteKind; at: number; dur?: number; side?: -1 | 0 | 1; size?: number};
  /** V3: tight contact shadow under each boot (default true; off when seated or rim-lit). */
  contactShadow?: boolean;
  /** @internal used by SeatedFront */
  seat?: {tableY: number; depth: number};
  // ── Episode 09
  /** what the hands hold in a pose that has a hand slot: {main, off, both}. See ./ep09/hold. Default: only the pose's own prop, if it has one. */
  hold?: Hold;
  /** mirror the pose left to right (the acting hand becomes the viewer's LEFT one, leans and turns reverse). The rider is not mirrored. */
  poseFlip?: boolean;
  /** 'slowClap' / 'seatSlowClap': the palms meet on frames `at + n × period` (defaults 0 and 30). See ./ep09/timing. */
  clap?: ClapTiming;
  /**
   * Steer a hand to a point, on top of whatever the pose does with that arm (a = viewer-left arm, b = viewer-right).
   * `to` = where the middle of the PALM goes, in cm in this rider's own drawn frame: x from his centre line (+ = viewer's right),
   * y from the floor under him (negative = up; a seated rider is already lowered). `k` 0..1 blends from the pose's arm
   * to the reaching arm (shoulder fixed, elbow solved, sleeve at full length). Omitted or k = 0: nothing changes.
   */
  reach?: {a?: Reach; b?: Reach};
  /**
   * 0..1: the point of a poseFrom → pose blend at which the hands, their props and held items change over
   * (default 0.5). Near 0 the new pose's item is in the hand from the start of the move (a hand coming out of
   * a pocket WITH the phone); near 1 the old pose's item stays until the move ends (a cloth carried to the pocket).
   */
  propAt?: number;
  /** V3 riders, standing: extra hip shift (cm, + = viewer's right), knee give (cm) and upper-body lean (deg), added to the pose's own. For steps between marks. */
  sway?: {hip?: number; crouch?: number; lean?: number};
  /** V3 riders: 0..1, the chin bar dropped open like a jaw (a cartoon "take"): a dark gap under the visor, nothing inside. Default 0 = closed, nothing drawn. */
  jaw?: number;
  /** V3 riders: something that glows ON the visor glass (comic hearts, a reflection). Drawn over the opaque glass, clipped to the visor, moving with the helmet's turn, nod and tilt. Units: visor space, x ±12, y −7..4. Default: nothing. */
  visorArt?: React.ReactNode;
  /** 'back' = seen from behind: rear of the helmet and of the garment (club jersey, or a jacket with a name). Frame above the knee. */
  facing?: 'front' | 'back';
};
/** `elbow`: 1 = elbow away from the body (default), -1 = toward it; `fs`: fixed foreshortening of the whole arm (default: by distance) */
export type Reach = {to: readonly [number, number]; k: number; hand?: HandType; habs?: number; hs?: number; z?: number; elbow?: number; fs?: number};

// ------------------------------------------------------------------ skeleton (cm, origin between feet)
const HEAD_Y = -164;
/** Slightly heroic helmet size so it reads on a phone. */
const HELMET_SCALE = 1.08;
const SHOULDER_X = 20.5;
const SHOULDER_Y = -141;
const UPPER = 28;
const FORE = 25;
const HIP: V = [9, -91];
const KNEE: V = [12, -51];
const ANKLE: V = [14.6, -14];
/** Seated: the whole upper body sits this many cm lower than standing. */
const SEAT_DY = 38;
/** V3 builds have different leg lengths: seated, every hip lands on the same bench. */
const seatDyOf = (sk: Skel) => SEAT_DY + (SKEL0.hipY - sk.hipY);
/** Seated, the clipboard is held this much higher so it clears the table edge. */
const CLIPBOARD_SEAT_LIFT = 9;

/** Front-view anchors (standing, cm, origin between the feet). */
export const FRONT = {
  headY: HEAD_Y,
  helmetTop: HEAD_Y - 16.2 * HELMET_SCALE,
  shoulderY: SHOULDER_Y,
  shoulderX: SHOULDER_X,
  hipY: -91,
  seatDy: SEAT_DY,
} as const;

/**
 * Arm angles are in degrees measured from straight DOWN, positive = away from the body,
 * so the same numbers work for both arms. uf/ff = foreshortening of upper arm / forearm.
 * `to` = wrist target [x away from the centre line toward this arm's side, y] (standing cm);
 * when given, f/ff are solved from it. `follow` = how much the target rides with the shoulders.
 */
type ArmDef = {
  u: number;
  f: number;
  uf?: number;
  ff?: number;
  hand: HandType;
  hr?: number;
  habs?: number;
  hs?: number;
  z?: number;
  to?: V;
  follow?: number;
  prop?: HeldProp;
  /** forearm + hand drawn BEHIND the torso (hands behind back) */
  behind?: boolean;
  /** hand hidden in the trouser pocket */
  pocket?: boolean;
  /** V3: which garment the pocket belongs to (default trousers) */
  pocketFill?: 'jacket' | 'pants';
  /** V3: `to` is already in THIS rider's own coordinates (no build warp) */
  abs?: boolean;
  /** V3: solve the elbow with two-bone IK (elbow out), ignoring `u` */
  ik?: boolean;
  /** Episode 09: this hand has a slot for a held item (filled from the `hold` prop) */
  slot?: SlotDef;
  /** Episode 09: @internal the resolved item of `slot` */
  held?: Held;
};
type TwoCtx = {frame: number; look: RiderLook; sy: number; hy: number; ra: ArmRig; rb: ArmRig; flash: number; sk: Skel; dyAt: (y: number) => number; hold?: Hold};
/** Episode 09: what a pose may read besides the frame */
type PoseX = {hold?: Hold; clap?: ClapTiming};
type PoseDef = {
  a: ArmDef; // viewer-left arm
  b: ArmDef; // viewer-right arm
  shrug?: number;
  tilt?: number;
  /** helmet nod, + = down */
  pitch?: number;
  turn?: number;
  /** extra helmet drop (cm, + = down) */
  drop?: number;
  /** two-handed prop drawn among the front forearms, ordered by z */
  two?: {z: number; draw: (c: TwoCtx) => React.ReactNode};
  /** Episode 09, V3 riders standing: upper body lean in degrees (+ = toward the viewer's right), hips sideways in cm, knees giving in cm */
  lean?: number;
  hip?: number;
  crouch?: number;
};

const IDLE: ArmDef = {u: 9, f: 4, hand: 'fist'};
const HIP_HAND: ArmDef = {u: 42, f: -48, ff: 0.96, hand: 'fist', hr: -10};
const TABLE_ARM: ArmDef = {u: 34, uf: 0.86, f: 0, to: [5, -117.4], hand: 'fist', z: 1};

/** Two quick nods, then a beat. 0..1 */
const nodCycle = (frame: number) => {
  const t = ((frame % 36) + 36) % 36;
  return t < 16 ? 0.5 * (1 - Math.cos((2 * Math.PI * t) / 8)) : 0;
};
/** "ha-ha-ha" shoulder bounce, 0..1 */
const laughBounce = (frame: number) => Math.abs(Math.sin((frame * Math.PI) / 4.2));
/** Ep03 clap: 0 = palms together (contact), 1 = fully apart. Contact on frames where (frame % CLAP_PERIOD) == 0. */
export const CLAP_PERIOD = 9;
const clapOpen = (frame: number) => {
  const ph = (((frame % CLAP_PERIOD) + CLAP_PERIOD) % CLAP_PERIOD) / CLAP_PERIOD;
  // quick close, slower open
  return ph < 0.3 ? Math.sin((ph / 0.3) * (Math.PI / 2)) : Math.cos(((ph - 0.3) / 0.7) * (Math.PI / 2)) ** 0.6;
};
/** Ep03 clap: true on the frames the hands make contact (cue a clap SFX). */
export const clapContact = (frame: number) => (((frame % CLAP_PERIOD) + CLAP_PERIOD) % CLAP_PERIOD) === 0;

const POSES: Record<ArmPose, (frame: number, e: number, seated: boolean, x: PoseX) => PoseDef> = {
  idle: () => ({a: IDLE, b: IDLE}),
  crossed: () => ({
    a: {u: 1, uf: 0.95, f: -107, ff: 0.96, hand: 'fist', hr: 10, z: 1},
    b: {u: 1, uf: 0.95, f: -74, ff: 1, hand: 'fist', hr: 0, z: -1},
  }),
  point: () => ({a: IDLE, b: {u: 34, uf: 0.74, f: 50, ff: 0.3, hand: 'pointFwd', habs: -8, hs: 1.45, z: 2}}),
  tap: () => ({a: IDLE, b: {u: 58, f: 128, hand: 'point', hr: 8}}),
  thumbsUp: () => ({a: IDLE, b: {u: 26, f: -158, ff: 0.92, hand: 'thumb', habs: 0, hs: 1.15}}),
  shrug: () => ({a: {u: 13, f: 96, ff: 0.8, hand: 'palmUp', hr: -22, hs: 1.12}, b: {u: 13, f: 96, ff: 0.8, hand: 'palmUp', hr: -22, hs: 1.12}, shrug: 0.9, tilt: -3}),
  facepalm: () => ({a: {u: 12, f: 6, hand: 'fist'}, b: {u: -24, uf: 0.74, f: -159, ff: 1.1, hand: 'flat', hr: 0, hs: 1.28, z: 2}, tilt: 6}),
  handsOnHips: () => ({a: HIP_HAND, b: HIP_HAND}),
  stopL: () => ({a: IDLE, b: {u: 84, f: 178, ff: 0.98, hand: 'fist', habs: 180, hs: 1.2, z: 2}}),
  wave: (frame) => ({a: IDLE, b: {u: 74, f: 166 + 13 * Math.sin(frame * 0.42), hand: 'open', hr: 0, hs: 1.05}}),
  // ---------------------------------------------------------------- Episode 02
  watch: () => ({
    a: IDLE,
    b: {u: 24, uf: 0.9, f: 0, to: [3, -122], hand: 'fist', z: 1, prop: {kind: 'watch', y: -2.6, over: true}},
    pitch: 0.62,
    turn: 0.3,
    tilt: 6,
  }),
  watchTap: (frame, e) => {
    // wrist held up beside the shoulder, other index finger tapping the watch at whoever is late
    const tap = Math.pow(Math.abs(Math.sin(frame * 0.5)), 3) * 2.6 * e;
    return {
      a: {u: -18, uf: 0.8, f: 0, to: [-10 + tap * 0.3, -133 - tap], hand: 'point', z: 2, hs: 0.95},
      b: {u: 14, f: 178, ff: 0.98, hand: 'fist', habs: 180, z: 1, prop: {kind: 'watch', y: -3, over: true}},
      tilt: -5,
    };
  },
  phone: () => ({
    a: IDLE,
    b: {u: -2, uf: 0.8, f: 0, to: [10, -134], hand: 'fist', habs: 172, z: 2, prop: {kind: 'phone', y: 16}},
    pitch: 0.62,
    turn: 0.22,
    tilt: 7,
  }),
  clipboard: (_f, _e, seated) => {
    const L = seated ? -CLIPBOARD_SEAT_LIFT : 0;
    return {
      a: {u: 13, uf: 0.95, f: 0, to: [12.4, -117 + L], hand: 'fist', z: -0.5},
      b: {u: 13, uf: 0.95, f: 0, to: [12.4, -117 + L], hand: 'fist', z: -0.5},
      pitch: 0.12,
      two: {z: 0, draw: (c) => <ClipboardHeld c={c} dy={L + c.dyAt(-117 + L)} />},
    };
  },
  camera: () => ({
    a: {u: 30, uf: 0.62, f: 0, to: [10.5, -158], follow: 1, hand: 'fist', z: 2},
    b: {u: 28, uf: 0.62, f: 0, to: [4, -153], follow: 1, hand: 'palmUp', hr: 0, z: 0},
    tilt: -3,
    two: {z: 1, draw: (c) => <g transform={`translate(-0.6 ${c.sk.headY + 1 + c.hy})`}><Dslr frame={c.frame} flash={c.flash} /></g>},
  }),
  bottle: () => ({
    a: IDLE,
    b: {u: 2, uf: 0.8, f: 0, to: [12, -130], hand: 'fist', habs: 150, z: 2, prop: {kind: 'bottle', x: 0, y: 7, r: 180, s: 1.2}},
    pitch: -0.5,
    tilt: -3,
  }),
  cigarette: (frame) => ({
    a: {u: 12, uf: 0.9, f: 0, to: [15, -133], hand: 'fist', habs: 186, z: 2, prop: {kind: 'cigarette', x: 1.4, y: 11.4, r: 122, s: 1.45, over: true}},
    b: {u: 8, f: 0, to: [12.4, -98], hand: 'fist', pocket: true},
    tilt: -5 + Math.sin(frame / 40) * 1.2,
    pitch: -0.08,
  }),
  lighter: (frame) => ({
    a: {u: 12, uf: 0.9, f: 0, to: [15, -133], hand: 'fist', habs: 186, z: 1, prop: {kind: 'cigarette', x: 1.4, y: 11.4, r: 122, s: 1.45, over: true}},
    b: {u: -14, uf: 0.78, f: 0, to: [-12, -136], hand: 'fist', habs: 150, z: 2, prop: {kind: 'lighter', x: 0, y: 7, r: 210, over: true}},
    tilt: -5 + Math.sin(frame / 40) * 1.2,
    pitch: 0.18,
    turn: -0.2,
  }),
  scolded: (frame, e) => {
    const n = nodCycle(frame) * e;
    return {
      a: {u: 4, f: 0, to: [4, -101], hand: 'fist', behind: true},
      b: {u: 4, f: 0, to: [4, -101], hand: 'fist', behind: true},
      shrug: 0.8,
      pitch: 0.6 + 0.3 * n,
      drop: 2.6 + 1.6 * n,
    };
  },
  scold: (frame, e) => {
    const wag = Math.sin(frame * 0.75) * 16 * e;
    return {
      a: HIP_HAND,
      b: {u: 32, uf: 0.92, f: 174 + wag * 0.25, ff: 0.95, hand: 'point', habs: 180 + wag, hs: 1.15, z: 2},
      pitch: 0.12,
      tilt: -5,
    };
  },
  tool: () => ({
    a: IDLE,
    b: {u: 24, uf: 0.92, f: 0, to: [21, -131], hand: 'fist', habs: 176, z: 2, prop: {kind: 'spanner', x: 0, y: 7.4, r: 196}},
    pitch: 0.08,
  }),
  laugh: (frame, e) => {
    const k = laughBounce(frame) * e;
    return {
      a: {u: 22, f: 0, to: [10, -107], follow: 0.3, hand: 'flat', z: 1},
      b: {u: 22, f: 0, to: [10, -107], follow: 0.3, hand: 'flat', z: 1},
      shrug: 0.15 + 0.42 * k,
      pitch: -0.62 + 0.14 * k,
      tilt: 3 * Math.sin(frame * 0.21) * e,
    };
  },
  slump: (frame, e) => {
    // slow, heavy sigh every ~3 s: shoulders lift a little, then collapse
    const sigh = Math.pow(Math.max(0, Math.sin((frame * Math.PI * 2) / 96)), 2) * e;
    return {
      a: {u: -3, uf: 0.97, f: -4, ff: 1.04, hand: 'flat', hs: 0.95},
      b: {u: -3, uf: 0.97, f: -4, ff: 1.04, hand: 'flat', hs: 0.95},
      shrug: -0.8 + 0.35 * sigh,
      pitch: 0.95 - 0.15 * sigh,
      tilt: 13 + Math.sin(frame / 22) * 1.5 * e,
      drop: 5.5 - 1.5 * sigh,
    };
  },
  chai: () => ({
    a: IDLE,
    b: {u: 12, uf: 0.9, f: 0, to: [9, -128], hand: 'fist', habs: 180, z: 2, prop: {kind: 'chai', y: 5.4, r: 180, over: true}},
    pitch: 0.18,
  }),
  table: () => ({a: TABLE_ARM, b: TABLE_ARM}),
  tableLaugh: (frame, e) => {
    const k = laughBounce(frame) * e;
    const ph = ((frame % 12) + 12) % 12;
    const h = Math.pow(Math.sin((Math.PI * ph) / 12), 0.7) * 9 * e;
    return {
      a: TABLE_ARM,
      b: {u: 40 + h * 0.8, uf: 0.86, f: 0, to: [13, -118 - h], hand: 'flat', z: 1},
      shrug: 0.15 + 0.4 * k,
      pitch: -0.6 + 0.14 * k,
      tilt: -4 + 3 * Math.sin(frame * 0.21) * e,
    };
  },
  // ---------------------------------------------------------------- Episode 03
  cone: () => ({
    a: {u: 6, uf: 0.92, f: 0, to: [12.2, -103], hand: 'fist', hr: -18, z: 1},
    b: {u: 6, uf: 0.92, f: 0, to: [12.2, -103], hand: 'fist', hr: -18, z: 1},
    pitch: 0.16,
    two: {z: 0, draw: (c) => <g transform={`translate(0 ${-88 + c.dyAt(-103)}) scale(1.12)`}><TrainingCone plate={false} /></g>},
  }),
  calmDown: (frame, e) => {
    // slow double pat: palms press down twice, then a beat (~1.3 s cycle)
    const ph = ((frame % 40) + 40) % 40;
    const pat = (ph < 24 ? Math.sin((ph / 12) * Math.PI) ** 2 : 0) * 3.2 * e;
    return {
      a: {u: 22, uf: 0.84, f: 0, to: [29, -106 + pat], hand: 'flat', habs: 62 - pat * 3, hs: 1.1, z: 1},
      b: {u: 22, uf: 0.84, f: 0, to: [29, -106 + pat], hand: 'flat', habs: -62 + pat * 3, hs: 1.1, z: 1},
      pitch: 0.1,
      tilt: -3,
    };
  },
  clap: (frame, e) => {
    const g = clapOpen(frame) * e;
    return {
      a: {u: 12, uf: 0.86, f: 0, to: [6.8 + 9 * g, -121 - 1.2 * g], hand: 'flat', habs: 189 - 24 * g, hs: 1.02, z: 1},
      b: {u: 12, uf: 0.86, f: 0, to: [6.8 + 9 * g, -121 - 1.2 * g], hand: 'flat', habs: 171 + 24 * g, hs: 1.02, z: 2},
      pitch: -0.12,
      shrug: 0.12,
      tilt: 2 * Math.sin(frame * 0.17) * e,
    };
  },
  assess: (frame, e) => ({
    a: HIP_HAND,
    b: {u: 100, uf: 0.8, f: 0, to: [18.5, -172.5], follow: 0.5, hand: 'flat', habs: 98, hs: 1.05, z: 2},
    pitch: -0.1,
    turn: 0.22 + 0.06 * Math.sin(frame / 26) * e,
    tilt: -2,
  }),
  pointDown: () => ({
    a: IDLE,
    b: {u: 30, uf: 0.92, f: 52, ff: 0.95, hand: 'point', hr: 0, hs: 1.12, z: 2},
    pitch: 0.42,
    turn: 0.34,
    tilt: 5,
  }),
  // ---------------------------------------------------------------- Episode 09
  pocket: () => ({a: IDLE, b: {u: 8, f: 0, to: [12.4, -98], hand: 'fist', pocket: true}}),
  boardCall: () => ({
    a: {u: 13, uf: 0.95, f: 0, to: [12.4, -117], hand: 'fist', z: -0.5},
    b: {u: 62, f: 150, ff: 0.96, hand: 'open', hr: 0, hs: 1.08, z: 2},
    two: {z: 0, draw: (c) => <ClipboardHeld c={c} dy={c.dyAt(-117)} only={-1} />},
  }),
  // (a = viewer-left arm, b = viewer-right arm: the acting hand is b unless `poseFlip`.
  //  No closed fist is ever raised above the shoulder: that is the crew's STOP signal.)
  offer: (frame, e, _s, x) => {
    const it = x.hold?.main;
    const open = !it || it.grip === 'palm' || it.grip === undefined;
    const push = Math.pow(Math.max(0, Math.sin(frame * 0.2)), 2) * 1.4 * e; // a small eager push, again and again
    return {
      a: {u: 11, f: 7, hand: 'fist'},
      b: {u: 20, uf: 0.96, f: 0, to: [48 + push, (open ? -121 : -116) - push * 0.3], hand: 'palmUp', habs: open ? -104 : 192, hs: 1.06, z: 2, slot: {id: 'main', grip: 'palm'}},
      lean: 5.5,
      hip: -2.6,
      tilt: 6,
      turn: 0.52,
      pitch: 0.06,
      shrug: 0.14,
    };
  },
  offerBoth: (frame, e, _s, x) => {
    const w = (x.hold?.both?.w ?? 23) / 2;
    const push = Math.pow(Math.max(0, Math.sin(frame * 0.2)), 2) * 1.2 * e;
    return {
      a: {u: 20, uf: 0.94, f: 0, to: [w - 0.6, -107 - push], hand: 'fist', habs: -8, z: 1},
      b: {u: 20, uf: 0.94, f: 0, to: [w - 0.6, -107 - push], hand: 'fist', habs: 8, z: 1},
      shrug: 0.22,
      pitch: 0.1,
      tilt: 4,
      two: {z: 0, draw: (c) => (c.hold?.both ? <Carried a={c.ra.W} b={c.rb.W} look={c.look} node={c.hold.both.node} dx={c.hold.both.dx} dy={(c.hold.both.dy ?? 0) + 1.5} r={c.hold.both.r} s={c.hold.both.s} /> : null)},
    };
  },
  carryTray: (frame, e, _s, x) => {
    const it = x.hold?.both;
    const w = (it?.w ?? TRAY.w) / 2;
    const step = (frame * Math.PI) / 13; // one step every 13 frames
    const bob = Math.abs(Math.sin(step)) * e;
    const sway = Math.sin(step) * e;
    return {
      a: {u: 34, uf: 0.92, f: 0, to: [w - 1.4, -112 + sway * 0.5], hand: 'fist', habs: -4, z: 1},
      b: {u: 34, uf: 0.92, f: 0, to: [w - 1.4, -112 - sway * 0.5], hand: 'fist', habs: 4, z: 1},
      shrug: 0.16,
      pitch: -0.16,
      tilt: 1.6 * sway,
      crouch: 1.1 * bob,
      hip: 1.1 * sway,
      two: {
        z: 0,
        draw: (c) => {
          const node = it === null ? null : it?.node ?? <ServingTray frame={c.frame} sway={sway * 0.7} />;
          return node ? <Carried a={c.ra.W} b={c.rb.W} look={c.look} node={node} dx={it?.dx} dy={(it?.dy ?? 0) + 2.2} r={it?.r} s={it?.s} level={0.6} /> : null;
        },
      },
    };
  },
  wipe: (frame, e) => {
    const ph = frame * 0.33; // a circle about every 19 frames
    const cx = Math.cos(ph) * 3.4 * e;
    const cy = Math.sin(ph) * 2.3 * e;
    return {
      a: {u: 16, uf: 0.92, f: 0, to: [17, -106], hand: 'fist', habs: 186, z: 1, slot: {id: 'off', grip: 'fist', mirror: true}},
      b: {u: 30, f: 0, to: [39 + cx, -101 + cy], hand: 'flat', habs: -62 + cx * 2, hs: 1.04, z: 2, slot: {id: 'main', grip: 'under', y: 11.4, s: 1.5, item: {node: <CleaningCloth state="wiping" frame={frame} />, dy: 1.2}}},
      lean: 9 + cx * 0.25,
      hip: -3.4,
      crouch: 3.2,
      pitch: 0.5,
      turn: 0.46,
      tilt: 6,
      shrug: 0.1 + 0.03 * cy,
    };
  },
  straighten: (frame, e) => {
    // two sharp tugs on the jacket front, then he holds the pose (a 1.5 s cycle)
    const ph = ((frame % 46) + 46) % 46;
    const tug = (ph < 18 ? Math.pow(Math.sin((ph / 9) * Math.PI), 2) : 0) * e;
    return {
      a: {u: 33, uf: 0.92, f: 0, to: [9.6, -113 + tug * 2.2], hand: 'fist', habs: -26, z: 1},
      b: {u: 33, uf: 0.92, f: 0, to: [9.6, -113 + tug * 2.2], hand: 'fist', habs: 26, z: 1},
      shrug: -0.3 + 0.34 * tug,
      pitch: -0.3 + 0.08 * tug,
      drop: -1,
      tilt: -3,
      crouch: -0.8,
    };
  },
  whisper: (frame, e) => {
    const talk = Math.sin(frame * 0.5) * e; // the helmet bobs as he talks
    return {
      a: {u: 34, uf: 0.7, f: 0, to: [12.8, -142.6], follow: 0.6, hand: 'flat', habs: 170, hs: 1.02, z: 2},
      b: {u: 14, f: 10, hand: 'fist'},
      lean: 8,
      hip: -3.6,
      tilt: 8 + 0.9 * talk,
      turn: 0.62,
      pitch: 0.12 + 0.04 * talk,
      shrug: 0.3,
    };
  },
  shootLow: (frame, e, _s, x) => {
    const it = x.hold?.both;
    const sway = Math.sin(frame * 0.09) * e;
    return {
      a: {u: 52, uf: 0.72, f: 0, to: [12.6, -151.6], follow: 1, hand: 'flat', habs: 176, z: 0},
      b: {u: 34, uf: 0.66, f: 0, to: [13.4, -152.6], follow: 1, hand: 'palmUp', habs: 106, z: 2},
      crouch: 9,
      lean: -3 + sway,
      hip: 2.4,
      tilt: -6,
      shrug: 0.2,
      two: {z: 1, draw: (c) => (it === null ? null : <g transform={`translate(-0.6 ${c.sk.headY + 1.4 + c.hy})`}>{it?.node ?? <CameraFront flash={c.flash} rec />}</g>)},
    };
  },
  shootHigh: (frame, e, _s, x) => {
    const it = x.hold?.both;
    const sway = Math.sin(frame * 0.13) * e;
    return {
      a: {u: 150, uf: 0.9, f: 0, to: [12.8, -193 + sway * 0.6], follow: 1, hand: 'flat', habs: 172, z: 0},
      b: {u: 150, uf: 0.9, f: 0, to: [13.6, -194 + sway * 0.6], follow: 1, hand: 'flat', habs: 188, z: 0},
      crouch: -1.6,
      lean: 2.5 + sway * 0.8,
      shrug: 1,
      pitch: -0.62,
      tilt: -3,
      two: {z: 1, draw: (c) => (it === null ? null : <g transform={`translate(${(c.ra.W[0] + c.rb.W[0]) / 2} ${(c.ra.W[1] + c.rb.W[1]) / 2 - 9.4}) rotate(${-5 + sway * 2})`}>{it?.node ?? <CameraFront flash={c.flash} rec />}</g>)},
    };
  },
  tripodCarry: (frame, e) => {
    const bob = Math.abs(Math.sin((frame * Math.PI) / 14)) * e;
    return {
      a: {u: 17, uf: 0.95, f: 0, to: [24.5, -108], hand: 'fist', habs: 20, z: -1, slot: {id: 'off', grip: 'fist', r: 15, mirror: true, y: 6.4, item: {node: <Tripod state="folded" anchor="grip" />}}},
      b: {u: 16, uf: 0.92, f: 0, to: [17, -106 + bob * 0.6], hand: 'fist', habs: 196, z: 2, slot: {id: 'main', grip: 'thumb', mirror: true, item: {node: <CameraSide lens="zoom" />}}},
      hip: 2.2,
      lean: -1.6,
      tilt: 4,
      pitch: -0.06,
      crouch: 0.9 * bob,
    };
  },
  checkScreen: (frame, e, _s, x) => {
    const it = x.hold?.both;
    const ph = ((frame % 40) + 40) % 40;
    const press = (ph < 8 ? Math.sin((ph / 8) * Math.PI) : 0) * e; // thumbs through the shots
    return {
      a: {u: 17, uf: 0.94, f: 0, to: [12.4, -114], hand: 'fist', z: -0.5},
      b: {u: 17, uf: 0.94, f: 0, to: [12.4, -114], hand: 'fist', z: -0.5},
      pitch: 0.74 + 0.05 * press,
      drop: 2.2,
      shrug: 0.34,
      tilt: 5,
      two: {z: 0, draw: (c) => (it === null ? null : <Carried a={c.ra.W} b={c.rb.W} look={c.look} node={it?.node ?? <CameraBack press={press} />} dy={-5.2} thumbs thumbDy={-4.6} />)},
    };
  },
  armful: (frame, e, _s, x) => {
    const it = x.hold?.both;
    const sw = Math.sin(frame * 0.19) * e;
    const sw2 = Math.sin(frame * 0.19 - 0.7) * e;
    return {
      a: {u: -22, f: 0, to: [-9, -100.5 + sw2 * 0.8], hand: 'flat', hs: 1.04, z: 2},
      b: {u: 14, f: 0, to: [-3, -124 - sw2 * 0.8], hand: 'flat', hs: 1.04, z: 2},
      lean: 2.6 * sw,
      hip: -1.8 * sw,
      crouch: 2.4 + 0.8 * Math.abs(sw2),
      shrug: 0.5 + 0.1 * sw2,
      tilt: 9 - 2 * sw,
      pitch: -0.2,
      two: {z: 1, draw: (c) => (it === null ? null : <g transform={`translate(${-sw * 1.2 + (it?.dx ?? 0)} ${c.ra.W[1] + 4 + (it?.dy ?? 0)}) rotate(${-sw * 2.2 + (it?.r ?? 0)}) scale(${it?.s ?? 1})`}>{it?.node ?? <LuggageArmful frame={c.frame} wobble={e} />}</g>)},
    };
  },
  slowClap: (frame, e, _s, x) => {
    const g = 1 - (1 - slowClapOpen(frame, x.clap)) * Math.min(1, e);
    // the viewer-left hand waits, the other one does the travelling
    return {
      a: {u: 12, uf: 0.86, f: 0, to: [5.4 + 3.4 * g, -120], hand: 'flat', habs: 194 - 10 * g, hs: 1.02, z: 1},
      b: {u: 12, uf: 0.86, f: 0, to: [5.4 + 13 * g, -121.4 - 2.6 * g], hand: 'flat', habs: 168 + 30 * g, hs: 1.02, z: 2},
      pitch: 0.05,
      tilt: 4,
    };
  },
  lookBusy: (frame, e) => {
    const tap = Math.pow(Math.max(0, Math.sin(frame * 0.9)), 3) * 1.4 * e;
    return {
      a: {u: 30, uf: 0.8, f: 0, to: [5 - tap * 0.5, -131.6 + tap * 0.5], hand: 'point', habs: -112, hs: 0.95, z: 3},
      b: {u: 6, uf: 0.86, f: 0, to: [9.6, -125.4], hand: 'fist', habs: 174, z: 2, prop: {kind: 'phone', y: 16}},
      lean: -4.4,
      hip: 2.4,
      turn: -0.5,
      pitch: 0.74,
      tilt: -7,
      shrug: 0.42,
      drop: 1.6,
    };
  },
  inspectBike: (frame, e) => {
    const ph = ((frame % 52) + 52) % 52;
    const tap = (ph < 14 ? Math.pow(Math.sin((ph / 7) * Math.PI), 2) : 0) * 1.6 * e; // taps the glass twice
    return {
      a: {u: 44, f: -50, ff: 0.96, hand: 'fist', hr: -10},
      b: {u: 34, uf: 0.95, f: 0, to: [41 - tap * 0.4, -99 + tap], hand: 'point', habs: -52, hs: 1.02, z: 2},
      lean: 10.5,
      hip: -4,
      crouch: 5.6,
      pitch: 0.66,
      turn: 0.6,
      tilt: 8,
    };
  },
  seatServe: (frame) => {
    return {
      a: TABLE_ARM,
      b: {u: 38, uf: 0.92, f: 0, to: [33, -121.6], hand: 'fist', habs: 190, z: 2, slot: {id: 'main', grip: 'thumb', item: {node: <CuttingChai anchor="grip" frame={frame} />, dy: -3, s: 1.2}}},
      pitch: 0.42,
      turn: 0.36,
      tilt: 5,
      shrug: 0.08,
    };
  },
  seatFreeze: () => ({
    a: {u: 30, uf: 0.9, f: 0, to: [15, -127], hand: 'open', habs: 204, hs: 1.04, z: 1},
    b: {u: 36, uf: 0.9, f: 0, to: [21, -122.6], hand: 'open', habs: 150, hs: 1.04, z: 1},
    shrug: 0.55,
    pitch: -0.12,
    drop: -0.8,
  }),
  seatSlowClap: (frame, e, _s, x) => {
    const g = 1 - (1 - slowClapOpen(frame, x.clap)) * Math.min(1, e);
    return {
      a: {u: 24, uf: 0.86, f: 0, to: [5.4 + 3.4 * g, -124], hand: 'flat', habs: 194 - 10 * g, hs: 1.02, z: 1},
      b: {u: 24, uf: 0.86, f: 0, to: [5.4 + 13 * g, -125.4 - 2.6 * g], hand: 'flat', habs: 168 + 30 * g, hs: 1.02, z: 2},
      pitch: 0.05,
      tilt: 4,
    };
  },
  seatSip: (frame, e) => {
    // a slow sip every 3 s: the glass tips, the helmet goes back with it
    const ph = ((frame % 90) + 90) % 90;
    const sip = (ph > 20 && ph < 62 ? Math.pow(Math.sin(((ph - 20) / 42) * Math.PI), 0.7) : 0) * e;
    return {
      a: TABLE_ARM,
      b: {u: 10, uf: 0.8, f: 0, to: [8.4, -137.6 - sip * 1.4], hand: 'fist', habs: 186 - sip * 16, z: 2, slot: {id: 'main', grip: 'thumb', r: -sip * 26, item: {node: <CuttingChai anchor="grip" steam={false} level={0.8} />, dy: -3.2, s: 1.2}}},
      pitch: -0.14 - 0.3 * sip,
      tilt: -3,
    };
  },
};

/** Interpolate angles along the shortest arc. */
const lerpAngle = (p: number, q: number, t: number) => {
  const d = ((q - p + 540) % 360) - 180;
  return p + d * t;
};

const mixArm = (p: ArmDef, q: ArmDef, t: number, th = 0.5): ArmDef => {
  const pick = <T,>(x: T, y: T, _t: number) => (t < th ? x : y);
  return {
  u: lerp(p.u, q.u, t),
  f: lerpAngle(p.f, q.f, t),
  uf: lerp(p.uf ?? 1, q.uf ?? 1, t),
  ff: lerp(p.ff ?? 1, q.ff ?? 1, t),
  hs: lerp(p.hs ?? 1, q.hs ?? 1, t),
  hr: lerp(p.hr ?? 0, q.hr ?? 0, t),
  habs: pick(p.habs, q.habs, t),
  hand: pick(p.hand, q.hand, t),
  z: pick(p.z, q.z, t),
  prop: pick(p.prop, q.prop, t),
  behind: pick(p.behind, q.behind, t),
  pocket: pick(p.pocket, q.pocket, t),
  pocketFill: pick(p.pocketFill, q.pocketFill, t),
  slot: pick(p.slot, q.slot, t),
  };
};

const dir = (angle: number, s: number): V => [Math.sin(rad(angle)) * s, Math.cos(rad(angle))];

/** Solve forearm angle/length from a wrist target. */
const resolveArm = (d: ArmDef, s: number, sy: number, sk: Skel = SKEL0, seated = false): ArmDef => {
  if (!d.to) return d;
  const S: V = [s * sk.shoulderX, sk.shoulderY + sy];
  // targets are written for the shared Ep01/Ep02 body: warpY carries them onto this rider's build
  const T: V = [s * d.to[0], (d.abs ? d.to[1] : warpY(sk, d.to[1], seated)) + sy * (d.follow ?? 0)];
  let u = d.u;
  let E = add(S, mul(dir(u, s), sk.upper * (d.uf ?? 1)));
  let v = sub(T, E);
  let ff = len(v) / sk.fore;
  if (sk.v3) {
    // a different build must not stretch the forearm like rubber: outside a small tolerance the
    // elbow is re-solved (two-bone IK) on the same side the pose put it
    // (a SHORT forearm is fine: that is foreshortening, the hand coming toward the camera)
    const lo = d.ik ? 1 : 0;
    const hi = d.ik ? 1 : 1.14;
    if (d.ik || ff < lo || ff > hi) {
      const L1 = sk.upper * (d.uf ?? 1);
      const L2 = sk.fore * Math.max(lo, Math.min(hi, ff));
      const st = sub(T, S);
      const D = Math.max(Math.abs(L1 - L2) + 0.05, Math.min(L1 + L2 - 0.05, len(st)));
      const th = deg(Math.atan2(st[0] * s, st[1]));
      const al = deg(Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D)))));
      const d1 = Math.abs((((th + al - d.u) % 360) + 540) % 360 - 180);
      const d2 = Math.abs((((th - al - d.u) % 360) + 540) % 360 - 180);
      u = d.ik || d1 <= d2 ? th + al : th - al;
      // keep the angle on the same turn as the authored one so pose blends take the short way
      while (u - d.u > 180) u -= 360;
      while (u - d.u < -180) u += 360;
      E = add(S, mul(dir(u, s), L1));
      v = sub(T, E);
      ff = L2 / sk.fore;
    }
  }
  return {...d, u, f: deg(Math.atan2(v[0] * s, v[1])), ff, to: undefined};
};
type ArmRig = {s: number; S: V; E: V; W: V; def: ArmDef};
const rigArm = (def: ArmDef, s: number, sy: number, sk: Skel = SKEL0): ArmRig => {
  const S: V = [s * sk.shoulderX, sk.shoulderY + sy];
  const E = add(S, mul(dir(def.u, s), sk.upper * (def.uf ?? 1)));
  const W = add(E, mul(dir(def.f, s), sk.fore * (def.ff ?? 1)));
  return {s, S, E, W, def};
};

/** World rotation (deg) of a hand for an arm def on side s. */
const handRotOf = (def: ArmDef, s: number) => {
  if (def.habs !== undefined) return def.habs;
  const fd = dir(def.f, s);
  return deg(Math.atan2(-fd[0], fd[1])) + (def.hr ?? 0) * s;
};

/** Perpendicular of a→b pointing away from the body centre (for outer panel stripes). */
const outward = (a: V, b: V, s: number): V => {
  const n = perpCW(norm(sub(b, a)));
  return n[0] * s >= 0 ? n : mul(n, -1);
};

/** Clipboard held in both hands, plus the two thumbs that hook over its side edges. */
const ClipboardHeld: React.FC<{c: TwoCtx; dy: number; only?: -1 | 1}> = ({c, dy, only}) => {
  const g = c.look.gloves;
  const gb = isDark(g.base) ? lightOf(g.base, 0.1) : g.base;
  const b = CLIPBOARD.board;
  return (
    <g>
      <Clipboard dy={dy} />
      {[c.ra, c.rb].filter((r) => only === undefined || r.s === only).map((r) => {
        const x = r.s < 0 ? b.x + 0.6 : b.x + b.w - 0.6;
        return (
          <g key={r.s} transform={`translate(${x} ${r.W[1] - 2.6})`}>
            <path d={`M 0 -2.4 C ${-r.s * 3.6} -2.8 ${-r.s * 4.6} 1.2 ${-r.s * 3} 2.6 C ${-r.s * 1.6} 3.4 0 2.8 0 2.2 Z`} fill={gb} stroke={INK} strokeWidth={CONTOUR} strokeLinejoin="round" />
            <path d={`M ${-r.s * 1.2} -1.2 L ${-r.s * 2.8} -1.2`} stroke={g.knuckle} strokeWidth={1.1} strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
};

/**
 * Plain-paper rect of the Captain's clipboard in SCENE pixels for a rider drawn with
 * `translate(x y) scale(scale)` (x,y = the rider's origin in px). Use for the itinerary overlay.
 * Pass `seated: true` for SeatedFront. Valid for pose 'clipboard' (any breathing is ≤ 0.5 cm).
 */
export const clipboardRect = (opts: {x?: number; y?: number; scale?: number; seated?: boolean; which?: 'paper' | 'board'; look?: RiderLook} = {}) => {
  const {x = 0, y = 0, scale = 1, seated = false, which = 'paper', look} = opts;
  const r = CLIPBOARD[which];
  // V3: pass `look` so the rect follows that rider's build (the clipboard rides with their hands)
  const sk = look ? skelOf(look) : SKEL0;
  const at = -117 - (seated ? CLIPBOARD_SEAT_LIFT : 0);
  const dy = (seated ? seatDyOf(sk) - CLIPBOARD_SEAT_LIFT : 0) + (warpY(sk, at, seated) - at);
  return {x: x + r.x * scale, y: y + (r.y + dy) * scale, w: r.w * scale, h: r.h * scale};
};

// ------------------------------------------------------------------ arm pieces
const UpperArm: React.FC<{look: RiderLook; r: ArmRig}> = ({look, r}) => {
  const j = look.jacket;
  const n = outward(r.S, r.E, r.s);
  const o = mul(n, 3.4);
  const ua = angleOf(sub(r.E, r.S));
  const pad = add(r.S, mul(norm(sub(r.E, r.S)), 1.6));
  return (
    <g>
      <Limb pts={[r.S, r.E]} w={12.6} fill={j.base} />
      <line x1={r.S[0] + o[0]} y1={r.S[1] + o[1]} x2={r.E[0] + o[0]} y2={r.E[1] + o[1]} stroke={j.panel} strokeWidth={4.6} strokeLinecap="round" />
      {/* shoulder armour */}
      <g transform={`translate(${pad[0]} ${pad[1]}) rotate(${ua - 90}) scale(${r.s} 1)`}>
        <path d="M -8.4 -3 C -8.6 -8.6 7.6 -9.6 8.6 -3.4 C 9.4 2.4 7 7.6 0 8.4 C -7 7.6 -8.8 3 -8.4 -3 Z" fill={j.panel} stroke={INK} strokeWidth={CONTOUR} strokeLinejoin="round" />
        <path d="M -7.8 1 C -3 3 3 3 8.4 0.6 M -7 4.8 C -3 6.6 3 6.6 7.4 4.4" fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.75} />
        <path d="M 2 -7.6 C 6 -7 8 -5 8.2 -2" fill="none" stroke={isDark(j.panel) ? lightOf(j.panel, 0.4) : RIM} strokeWidth={0.9} />
      </g>
    </g>
  );
};

const Forearm: React.FC<{look: RiderLook; r: ArmRig; frame: number}> = ({look, r, frame}) => {
  const j = look.jacket;
  const d = r.def;
  const fd = norm(sub(r.W, r.E));
  // stop the sleeve under the gauntlet
  const cuffEnd = add(r.W, mul(fd, d.pocket ? 1.5 : -1.5));
  const n = mul(shadowSide(r.E, r.W), -1);
  const o = mul(n, 3);
  const handRot = handRotOf(d, r.s);
  const ua = angleOf(sub(r.E, r.S));
  const hs = d.hs ?? 1;
  const prop = d.prop ? <HeldPropView p={d.prop} frame={frame} /> : null;
  return (
    <g>
      <Limb pts={[r.E, cuffEnd]} w={10.8} fill={j.base} />
      <line x1={r.E[0] + o[0]} y1={r.E[1] + o[1]} x2={cuffEnd[0] + o[0]} y2={cuffEnd[1] + o[1]} stroke={j.panel} strokeWidth={3.6} strokeLinecap="round" />
      {/* elbow armour */}
      <g transform={`translate(${r.E[0]} ${r.E[1]}) rotate(${ua})`}>
        <ellipse cx={0} cy={0} rx={5.4} ry={6.4} fill={j.trim} stroke={INK} strokeWidth={CONTOUR} />
        <path d="M -2 -4.4 C 0 -5.2 2 -5.2 3.6 -3.8" fill="none" stroke={isDark(j.trim) ? lightOf(j.trim, 0.45) : RIM} strokeWidth={0.8} />
        <line x1={-3.6} y1={0} x2={3.6} y2={0} stroke={INK} strokeWidth={DETAIL} opacity={0.7} transform="rotate(90)" />
      </g>
      {d.pocket ? (
        // hand tucked into the trouser pocket: the gauntlet cuff disappears under the pocket opening
        <g transform={`translate(${r.W[0]} ${r.W[1]})`}>
          <path d={`M ${-r.s * 6.4} -1.4 C ${-r.s * 2} 1.6 ${r.s * 3} 1.6 ${r.s * 6.4} -0.4 L ${r.s * 6.4} 6 L ${-r.s * 6.4} 6 Z`} fill={look.pants} />
          <path d={`M ${-r.s * 6.4} -1.4 C ${-r.s * 2} 1.6 ${r.s * 3} 1.6 ${r.s * 6.4} -0.4`} fill="none" stroke={INK} strokeWidth={CONTOUR} strokeLinecap="round" />
        </g>
      ) : (
        <g transform={`translate(${r.W[0]} ${r.W[1]}) rotate(${handRot}) scale(${hs * r.s} ${hs})`}>
          {prop && !d.prop?.over && prop}
          {d.held && heldUnder(d.held) && <HeldView h={d.held} look={look} handRot={handRot} side={r.s} hs={hs} />}
          <HandFront look={look} type={d.hand} />
          {prop && d.prop?.over && prop}
          {d.held && !heldUnder(d.held) && <HeldView h={d.held} look={look} handRot={handRot} side={r.s} hs={hs} />}
        </g>
      )}
    </g>
  );
};

// ------------------------------------------------------------------ legs
const Legs: React.FC<{look: RiderLook}> = ({look}) => {
  const p = look.pants;
  const legs = [-1, 1].map((s) => [[s * HIP[0], HIP[1]], [s * KNEE[0], KNEE[1]], [s * ANKLE[0], ANKLE[1]]] as V[]);
  const pelvis = 'M -17.6 -97 L 17.6 -97 L 17.6 -86 C 12 -83.6 5 -82 0 -80.6 C -5 -82 -12 -83.6 -17.6 -86 Z';
  const b = look.boots;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {legs.map((pts, i) => (
        <Limb key={'i' + i} pts={pts} w={[18, 14.6]} fill={p} layer="ink" />
      ))}
      <path d={pelvis} fill={p} stroke={INK} strokeWidth={CONTOUR * 2} />
      {legs.map((pts, i) => (
        <Limb key={'f' + i} pts={pts} w={[18, 14.6]} fill={p} layer="fill" />
      ))}
      <path d={pelvis} fill={p} />
      <path d="M -17.6 -90 C -10 -88 -4 -84 0 -80.6 L -2 -97 L -17.6 -97 Z" fill={shadowOf(p)} opacity={0.6} />
      <path d="M 0 -96 L 0 -81" stroke={INK} strokeWidth={DETAIL} />
      {/* knee armour */}
      {[-1, 1].map((s) => (
        <g key={'k' + s} transform={`translate(${s * KNEE[0]} ${KNEE[1] + 1})`}>
          <rect x={-6.2} y={-7.4} width={12.4} height={14.6} rx={5} fill={look.jacket.trim} stroke={INK} strokeWidth={CONTOUR} />
          <path d="M -6 -1.6 L 6 -1.6 M -6 2.6 L 6 2.6" stroke={INK} strokeWidth={DETAIL} opacity={0.7} />
          <path d="M -3 -6.2 C 0 -7 3 -6.6 5 -5" fill="none" stroke={isDark(look.jacket.trim) ? lightOf(look.jacket.trim, 0.45) : RIM} strokeWidth={0.8} />
        </g>
      ))}
      {/* boots */}
      {[-1, 1].map((s) => {
        const c = s * 15;
        const t = s * 1.2; // toes splay outward
        const sh = shadowOf(b.base);
        return (
          <g key={'b' + s}>
            <path d={`M ${c - 7} -35 L ${c + 7} -35 L ${c + 7.6} -9 L ${c - 7.6} -9 Z`} fill={b.base} stroke={INK} strokeWidth={CONTOUR} />
            <path d={`M ${c - 7} -35 L ${c - 2.4} -35 L ${c - 2.6} -9 L ${c - 7.6} -9 Z`} fill={sh} />
            <path d={`M ${c - 7} -35 L ${c - 2.4} -35 L ${c - 2.6} -9 L ${c - 7.6} -9 Z`} fill={HT} opacity={isDark(b.base) ? 0.35 : 0.75} />
            <path d={`M ${c - 7.1} -35 L ${c + 7.1} -35 L ${c + 7.2} -31 L ${c - 7.2} -31 Z`} fill={b.accent} stroke={INK} strokeWidth={DETAIL} />
            <path d={`M ${c - 7.4} -21 L ${c + 7.4} -19`} stroke={b.accent} strokeWidth={2.2} />
            <path d={`M ${c - 7.4} -21 L ${c + 7.4} -19`} stroke={INK} strokeWidth={DETAIL} opacity={0.0} />
            <path
              d={`M ${c - 7.8} -12 L ${c + 7.8} -12 C ${c + 9.2 + t} -7 ${c + 9.6 + t} -2.6 ${c + 8.6 + t} 0.6 L ${c - 8.6 + t} 0.6 C ${c - 9.6 + t} -2.6 ${c - 9.2 + t} -7 ${c - 7.8} -12 Z`}
              fill={b.base}
              stroke={INK}
              strokeWidth={CONTOUR}
            />
            <path d={`M ${c - 6 + t} -6.6 C ${c - 3 + t} -8.6 ${c + 3 + t} -8.6 ${c + 6 + t} -6.6 L ${c + 8.8 + t} -1.6 L ${c - 8.8 + t} -1.6 Z`} fill={b.accent} stroke={INK} strokeWidth={DETAIL} />
            <rect x={c - 9 + t} y={-2.4} width={18} height={3.4} rx={1.2} fill={INK} />
            <path d={`M ${c + 3} -33.4 L ${c + 5.8} -33.4 L ${c + 6.4} -12`} fill="none" stroke={isDark(b.base) ? lightOf(b.base, 0.35) : RIM} strokeWidth={0.8} />
          </g>
        );
      })}
    </g>
  );
};

// ------------------------------------------------------------------ torso
const Torso: React.FC<{look: RiderLook; sy: number; uid: string}> = ({look, sy, uid}) => {
  const j = look.jacket;
  const Y = (y: number) => y + sy; // shoulder-line points follow shrug
  const torso =
    `M -7.4 ${Y(-148.6)} C -13 ${Y(-148)} -20 ${Y(-147.6)} -24.4 ${Y(-144)} C -27 ${Y(-140)} -24.6 -131 -21.8 -124.6 ` +
    `C -19.2 -117 -16.6 -110 -16.6 -104 C -16.6 -100 -17.8 -97 -18 -93.6 C -8 -91.6 8 -91.6 18 -93.6 ` +
    `C 17.8 -97 16.6 -100 16.6 -104 C 16.6 -110 19.2 -117 21.8 -124.6 C 24.6 -131 27 ${Y(-140)} 24.4 ${Y(-144)} ` +
    `C 20 ${Y(-147.6)} 13 ${Y(-148)} 7.4 ${Y(-148.6)} Z`;
  const sh = shadowOf(j.base);
  const rim = isDark(j.base) ? lightOf(j.base, 0.35) : RIM;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <clipPath id={`${uid}-t`}>
          <path d={torso} />
        </clipPath>
      </defs>
      <path d={torso} fill={j.base} stroke={INK} strokeWidth={CONTOUR * 2} />
      <g clipPath={`url(#${uid}-t)`}>
        {/* side panels */}
        {[-1, 1].map((s) => (
          <path key={s} d={`M ${s * 26} -132 L ${s * 19.6} -130 C ${s * 15.6} -118 ${s * 13.4} -106 ${s * 13.4} -92 L ${s * 26} -92 Z`} fill={j.panel} />
        ))}
        {[-1, 1].map((s) => (
          <path key={'l' + s} d={`M ${s * 19.6} -130 C ${s * 15.6} -118 ${s * 13.4} -106 ${s * 13.4} -92`} fill="none" stroke={INK} strokeWidth={DETAIL} />
        ))}
        {/* shoulder yoke seam */}
        <path d={`M -24 ${Y(-136)} C -16 ${Y(-138)} -10 ${Y(-142)} -7 ${Y(-148)} M 24 ${Y(-136)} C 16 ${Y(-138)} 10 ${Y(-142)} 7 ${Y(-148)}`} fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.7} />
        {/* chest vent zips + armour pocket outline */}
        {[-1, 1].map((s) => (
          <g key={'v' + s}>
            <path d={`M ${s * 6.5} ${-133 + sy * 0.7} L ${s * 15.5} ${-136 + sy * 0.8}`} stroke={INK} strokeWidth={1.3} />
            <rect x={s > 0 ? 14.6 : -16.4} y={-136 + sy * 0.8} width={1.8} height={3} rx={0.5} fill={rim} stroke={INK} strokeWidth={0.5} />
            <path d={`M ${s * 3.6} -121 L ${s * 15.6} -122.6`} stroke={INK} strokeWidth={DETAIL} opacity={0.45} />
          </g>
        ))}
        {/* shadow side tone + halftone (key light from upper right) */}
        <path d="M -30 -160 L -15 -160 C -12 -140 -11 -116 -9 -90 L -30 -90 Z" fill={sh} opacity={0.85} />
        <path d="M -30 -160 L -14 -160 C -11 -140 -10 -116 -7 -90 L -30 -90 Z" fill={HT} opacity={isDark(j.base) ? 0.45 : 0.8} />
        <path d="M -30 -101 C -10 -103 10 -103 30 -101 L 30 -88 L -30 -88 Z" fill={sh} opacity={0.5} />
        {/* asymmetric race zip */}
        <path d={`M 3.4 ${Y(-148)} C 4.6 -136 4.2 -116 3.2 -93`} fill="none" stroke={INK} strokeWidth={DETAIL * 1.2} />
        <path d={`M 4.6 ${Y(-147)} C 5.8 -136 5.4 -116 4.4 -93`} fill="none" stroke={rim} strokeWidth={0.6} opacity={0.6} />
        {/* hem / belt line */}
        <path d="M -20 -97.4 C -8 -95.6 8 -95.6 20 -97.4 L 20 -92 L -20 -92 Z" fill={j.trim} />
        <path d="M -20 -97.4 C -8 -95.6 8 -95.6 20 -97.4" fill="none" stroke={INK} strokeWidth={DETAIL} />
        <rect x={-15.4} y={-97.2} width={4.6} height={3.4} rx={0.8} fill={j.panel} stroke={INK} strokeWidth={DETAIL * 0.8} />
        {/* rim on the lit (right) shoulder */}
        <path d={`M 9 ${Y(-147.6)} C 16 ${Y(-147)} 22 ${Y(-145.4)} 24.4 ${Y(-142.6)}`} fill="none" stroke={rim} strokeWidth={1} opacity={0.9} />
        <path d="M 21.6 -124 C 19 -116 16.8 -109 16.4 -102" fill="none" stroke={rim} strokeWidth={0.8} opacity={0.6} />
      </g>
      <path d={torso} fill="none" stroke={INK} strokeWidth={CONTOUR} />
      {/* collar */}
      <path d={`M -9 ${Y(-148.4)} C -4 ${Y(-146.6)} 4 ${Y(-146.6)} 9 ${Y(-148.4)} L 8.2 ${Y(-153)} C 4 ${Y(-151.4)} -4 ${Y(-151.4)} -8.2 ${Y(-153)} Z`} fill={j.trim} stroke={INK} strokeWidth={CONTOUR} />
      {/* chest patch (Captain) — tiny text is fine: it's a patch, not the logo */}
      {j.patch && (
        <g transform={`translate(8.6 ${-131 + sy * 0.6}) rotate(-3)`}>
          {/* the R4GE letters are always the supplied artwork, never typeset */}
          <image href={staticFile('brand/r4ge-wordmark-red.png')} x={-5.2} y={-1.6} width={10.4} height={(10.4 * 699) / 3654} preserveAspectRatio="xMidYMid meet" />
        </g>
      )}
    </g>
  );
};

const clampN = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** V3 blend of two RESOLVED arms: like the pose blend, but a pocketed hand only "pockets" at the ends. */
const blendArm = (p: ArmDef, q: ArmDef, w: number, s: number, th = 0.5): ArmDef => {
  const t = clampN(w, 0, 1);
  if (t <= 0) return p;
  return {...mixArm(p, q, t, th), habs: lerpAngle(handRotOf(p, s), handRotOf(q, s), t), pocket: t < 0.14 ? p.pocket : t > 0.86 ? q.pocket : false};
};

/** Episode 09: mirror a pose left to right (`poseFlip`). Arms swap sides; absolute hand angles, leans and turns reverse. */
const flipArm = (d: ArmDef): ArmDef => (d.habs === undefined ? d : {...d, habs: -d.habs});
const flipPose = (d: PoseDef): PoseDef => ({...d, a: flipArm(d.b), b: flipArm(d.a), tilt: -(d.tilt ?? 0), turn: -(d.turn ?? 0), lean: -(d.lean ?? 0), hip: -(d.hip ?? 0)});

/**
 * Standing rider, front view, origin on the ground between the feet. Returns a <g>.
 * Emotes only through posture, helmet tilt/turn/pitch, shoulders and hands (helmet always on, visor
 * always opaque).
 *
 * Looks WITHOUT `traits` (Ep01 crowd) draw the original shared ~178 cm body, unchanged.
 * Looks WITH `traits` draw the ART-V3 rider: their own build and posture, kit, signature items,
 * resting stance, idle habit and mood body language. Use frontAnchors(look) / gearAnchors(look) /
 * emoteAnchor(look) for label positions: V3 heads and hands are not where FRONT says.
 */
export const RiderFront: React.FC<Props> = ({
  look,
  frame,
  pose,
  poseFrom,
  poseMix = 1,
  headTilt = 0,
  headTurn = 0,
  headPitch = 0,
  shrug = 0,
  breathe = true,
  lighting = 'day',
  rimKey = 0,
  energy = 1,
  extras = true,
  flash = 0,
  mood,
  moodAmount = 1,
  gaze,
  tic,
  emote,
  contactShadow = true,
  seat,
  hold,
  poseFlip = false,
  clap,
  reach,
  propAt = 0.5,
  sway,
  jaw = 0,
  visorArt,
  facing = 'front',
}) => {
  const uid = cleanId(useId());
  const seated = !!seat;
  const sk = skelOf(look);
  const v3 = sk.v3;
  const seatMap = (p: ArmPose): ArmPose => (seated && p === 'laugh' ? 'tableLaugh' : p);
  const pTo = seatMap(pose);
  const pFrom = seatMap(poseFrom ?? pose);
  const x9: PoseX = {hold, clap};
  const to = poseFlip ? flipPose(POSES[pTo](frame, energy, seated, x9)) : POSES[pTo](frame, energy, seated, x9);
  const from = poseFlip ? flipPose(POSES[pFrom](frame, energy, seated, x9)) : POSES[pFrom](frame, energy, seated, x9);
  const t = poseFrom ? Math.max(0, Math.min(1, poseMix)) : 1;
  const poseShrug = lerp(from.shrug ?? 0, to.shrug ?? 0, t);
  const poseTilt = lerp(from.tilt ?? 0, to.tilt ?? 0, t);
  const posePitch = lerp(from.pitch ?? 0, to.pitch ?? 0, t);
  const poseTurn = lerp(from.turn ?? 0, to.turn ?? 0, t);
  const poseDrop = lerp(from.drop ?? 0, to.drop ?? 0, t);
  // Episode 09: a pose can also lean the upper body, shift the hips and bend the knees (V3 riders, standing)
  const poseLean = lerp(from.lean ?? 0, to.lean ?? 0, t);
  const poseHip = lerp(from.hip ?? 0, to.hip ?? 0, t);
  const poseCrouch = lerp(from.crouch ?? 0, to.crouch ?? 0, t);

  // ── V3 acting: idle habit + mood body language + gaze (all zero for looks without traits)
  let act: Act = NO_ACT();
  let ticArms: Pick<Act, 'a' | 'b'> = {};
  let moodArms: Pick<Act, 'a' | 'b'> = {};
  let armK = 0;
  let moodK = 0;
  if (v3 && look.traits) {
    const idleW = (pFrom === 'idle' ? 1 - t : 0) + (pTo === 'idle' ? t : 0);
    const amp = tic === undefined ? idleW : tic === false ? 0 : tic === true ? 1 : Math.max(0, tic);
    const ticAct = idleTic(look, frame, amp * energy);
    const explicit = mood !== undefined;
    moodK = explicit ? clampN(moodAmount, 0, 1) : 0.3;
    const mAct = moodAct(look, mood ?? look.traits.mood, frame, explicit, explicit ? energy : 0);
    ticArms = {a: ticAct.a, b: ticAct.b};
    moodArms = explicit ? {a: mAct.a, b: mAct.b} : {};
    armK = Math.min(1, amp);
    act = addAct({...ticAct, a: undefined, b: undefined}, {...mAct, a: undefined, b: undefined}, moodK);
    const gz = gazeXY(gaze);
    act.turn += gz[0] * 0.42;
    act.pitch += gz[1] * 0.34;
    // the built-in posture attitude gives way when the pose has its own strong head acting
    act.pitch += sk.basePitch * (1 - Math.min(1, Math.abs(posePitch) * 1.3));
    act.tilt += sk.baseTilt * (1 - Math.min(1, Math.abs(poseTilt) / 9));
  }

  const sh = Math.max(-0.8, Math.min(1.2, shrug + poseShrug + act.shrug));
  const br = breathe ? Math.sin((frame / 30) * ((Math.PI * 2) / 3.6)) : 0;
  const sy = -sh * 6 - br * 0.45;
  const pitch = Math.max(-1, Math.min(1, headPitch + posePitch + act.pitch));
  const hy = -sh * 1.6 - br * 0.25 + poseDrop + Math.max(0, pitch) * 1.4 + act.drop;

  /** One arm of one pose, resolved on this rider's skeleton (V3 idle = resting stance + habit + mood hands). */
  const armOf = (p: ArmPose, def: PoseDef, side: 'a' | 'b', s: number): ArmDef => {
    if (!v3 || p !== 'idle' || seated) return resolveArm(def[side], s, sy, sk, seated);
    let d = resolveArm(restArms(look, frame * (energy > 0 ? 1 : 0))[side], s, sy, sk, seated);
    const m = moodArms[side];
    if (m) d = blendArm(d, resolveArm(m.def, s, sy, sk, seated), m.w * moodK, s);
    const g = ticArms[side];
    if (g && g.w > 0.001) d = blendArm(d, resolveArm(g.def, s, sy, sk, seated), g.w * armK, s);
    return d;
  };
  const fa = armOf(pFrom, from, 'a', -1);
  const ta = armOf(pTo, to, 'a', -1);
  const fb = armOf(pFrom, from, 'b', 1);
  const tb = armOf(pTo, to, 'b', 1);
  const a0 = v3 ? blendArm(fa, ta, t, -1, propAt) : {...mixArm(fa, ta, t, propAt), habs: lerpAngle(handRotOf(fa, -1), handRotOf(ta, -1), t)};
  const b0 = v3 ? blendArm(fb, tb, t, 1, propAt) : {...mixArm(fb, tb, t, propAt), habs: lerpAngle(handRotOf(fb, 1), handRotOf(tb, 1), t)};
  // Episode 09: `reach` steers a hand to a point of the rider's own drawn frame (undoing the seat drop / the body lean)
  const reachOf = (d: ArmDef, r: Reach | undefined, s: number): ArmDef => {
    if (!r || !(r.k > 0)) return d;
    let tx = r.to[0];
    let ty = r.to[1];
    if (seated) ty -= seatDyOf(sk);
    else if (v3) {
      const qx = tx - (sk.hipShift + act.hipShift + act.px + poseHip);
      const qy = ty - (act.py + poseCrouch) - sk.hipY;
      const an = -rad(sk.spine + act.spine + poseLean);
      tx = qx * Math.cos(an) - qy * Math.sin(an);
      ty = sk.hipY + qx * Math.sin(an) + qy * Math.cos(an);
    }
    // two-bone IK from the shoulder; a target close to the body shortens both segments (the arm comes toward the camera)
    const S: V = [s * sk.shoulderX, sk.shoulderY + sy];
    // the wrist travels in a straight line from where the pose has it to the target
    const kk = clampN(r.k, 0, 1);
    const rg = rigArm(d, s, sy, sk);
    const W0 = add(rg.W, mul(norm(sub(rg.W, rg.E)), 5));
    const st = sub([lerp(W0[0], tx, kk), lerp(W0[1], ty, kk)], S);
    const dist = Math.max(0.01, len(st));
    const PALM = 5;
    const fs = r.fs ?? clampN((dist / (sk.upper + sk.fore)) * 1.25, 0.6, 1);
    const L1 = sk.upper * fs;
    const L2 = sk.fore * fs + PALM * (r.hs ?? 1); // to the middle of the palm
    const D = clampN(dist, Math.abs(L1 - L2) + 0.05, L1 + L2 - 0.05);
    const th = deg(Math.atan2(st[0] * s, st[1]));
    const al = deg(Math.acos(clampN((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1)));
    // the elbow glides from where the pose has it to where the reach wants it; both segments follow from the points
    const P = add(S, mul(st, D / dist));
    const wgt = Math.min(1, kk * 2);
    const ew = wgt * wgt * (3 - 2 * wgt);
    const E1 = add(S, mul(dir(th + al * (r.elbow ?? 1), s), L1));
    const E: V = [lerp(rg.E[0], E1[0], ew), lerp(rg.E[1], E1[1], ew)];
    const se = sub(E, S);
    const ep = sub(P, E);
    const fd = deg(Math.atan2(ep[0] * s, ep[1]));
    const follow = deg(Math.atan2(-ep[0], ep[1]));
    return {
      ...d,
      u: deg(Math.atan2(se[0] * s, se[1])),
      uf: len(se) / sk.upper,
      f: fd,
      ff: Math.max(0.15, len(ep) - PALM * (r.hs ?? 1)) / sk.fore,
      to: undefined,
      hand: ew < 0.5 ? d.hand : r.hand ?? 'fist',
      habs: lerpAngle(handRotOf(d, s), r.habs ?? follow, ew),
      hs: lerp(d.hs ?? 1, r.hs ?? 1, ew),
      z: ew < 0.5 ? d.z : r.z ?? 2,
      prop: ew < 0.5 ? d.prop : undefined,
      behind: false,
      pocket: false,
    };
  };
  // from behind and at rest the arms hang at the sides, so that the back stays readable
  const hang = (s: number): Reach | undefined => (facing === 'back' && pose === 'idle' ? {to: [s * sk.shoulderX * 1.42, sk.hipY + 6], k: 1, hand: 'fist'} : undefined);
  const a = reachOf(a0, reach?.a ?? hang(-1), -1);
  const b = reachOf(b0, reach?.b ?? hang(1), 1);
  // Episode 09: fill the pose's hand slots from `hold` (a hand that takes something becomes a fist or an open palm)
  const withHeld = (d: ArmDef): ArmDef => {
    const h = resolveHeld(d.slot, hold);
    return h ? {...d, held: h, hand: handFor(h, d.hand)} : d;
  };
  const ra = rigArm(withHeld(a), -1, sy, sk);
  const rb = rigArm(withHeld(b), 1, sy, sk);
  const behind = [ra, rb].filter((r) => r.def.behind);
  const fore = [ra, rb].filter((r) => !r.def.behind).sort((p, q) => (p.def.z ?? 0) - (q.def.z ?? 0));
  const back = fore.filter((r) => (r.def.z ?? 0) < 0);
  const front = fore.filter((r) => (r.def.z ?? 0) >= 0);
  const tilt = headTilt + poseTilt + act.tilt;
  const turn = Math.max(-1, Math.min(1, headTurn + poseTurn + act.turn));
  const two = t < propAt ? from.two : to.two;
  const ctx: TwoCtx = {frame, look, sy, hy, ra, rb, flash, sk, dyAt: (y: number) => warpY(sk, y, seated) - y, hold};
  const kit = kitOf(look);
  const drawForearm = (r: ArmRig) =>
    v3 ? <ForearmV3 key={r.s} look={look} kit={kit} sk={sk} r={r} frame={frame} handRot={handRotOf(r.def, r.s)} extras={extras} /> : <Forearm key={r.s} look={look} r={r} frame={frame} />;
  // front layer: forearms (z >= 0) and the two-handed prop, sorted by z
  const frontItems: {z: number; node: React.ReactNode}[] = front.map((r) => ({z: r.def.z ?? 0, node: drawForearm(r)}));
  if (two) frontItems.push({z: two.z, node: <g key="two">{two.draw(ctx)}</g>});
  frontItems.sort((p, q) => p.z - q.z);

  // V3: hips can shift (weight on one leg, swagger), knees can give, the spine follows
  const px = v3 && !seated ? sk.hipShift + act.hipShift + act.px + poseHip + (sway?.hip ?? 0) : 0;
  const py = v3 && !seated ? act.py + poseCrouch + (sway?.crouch ?? 0) : 0;
  const spine = v3 && !seated ? sk.spine + act.spine + poseLean + (sway?.lean ?? 0) : 0;
  const ub = v3 ? `translate(${px.toFixed(3)} ${py.toFixed(3)}) rotate(${spine.toFixed(3)} 0 ${sk.hipY})` : undefined;
  const helmetXf = `translate(0 ${sk.headY + hy}) rotate(${tilt} ${HELMET_FRONT_NECK[0]} ${HELMET_FRONT_NECK[1]}) translate(0 ${HELMET_FRONT_NECK[1]}) scale(${sk.helmetScale}) translate(0 ${-HELMET_FRONT_NECK[1]})`;

  let torsoLayer: React.ReactNode;
  let armsLayer: React.ReactNode;
  if (v3) {
    const geo = torsoGeo(sk, kit, sy);
    const common = {look, kit, sk, g: geo, frame};
    torsoLayer = (
      <g>
        {extras && (
          <g transform={ub}>
            <BackV3 {...common} />
          </g>
        )}
        {!seated && <LegsV3 look={look} kit={kit} sk={sk} px={px} py={py} uid={uid} extras={extras} contact={contactShadow && lighting === 'day'} />}
        <g transform={ub}>
          {behind.map(drawForearm)}
          <TorsoV3 {...common} uid={uid} extras={extras} back={facing === 'back'} />
          {extras && <OverV3 {...common} />}
        </g>
      </g>
    );
    armsLayer = (
      <g transform={ub}>
        {back.map(drawForearm)}
        <UpperArmV3 look={look} kit={kit} sk={sk} r={ra} />
        <UpperArmV3 look={look} kit={kit} sk={sk} r={rb} />
        <g transform={helmetXf}>
          {facing === 'back' ? (
            <g><HelmetRear look={look} turn={turn} />{extras && <RearHelmetExtras look={look} frame={frame} turn={turn} />}</g>
          ) : <HelmetFrontV3 look={look} frame={frame} turn={turn} pitch={pitch} extras={extras} pulse={act.visorPulse} art={visorArt} />}
          {jaw > 0.01 && facing !== 'back' && <JawDrop base={look.helmet.base} k={Math.min(1, jaw)} turn={turn} pitch={pitch} />}
        </g>
        {frontItems.map((it) => it.node)}
      </g>
    );
  } else {
    torsoLayer = (
      <g>
        {extras && <ExtrasFrontBack look={look} sy={sy} />}
        {!seated && <Legs look={look} />}
        {!seated && extras && <ExtrasFrontLegs look={look} />}
        {behind.map(drawForearm)}
        <Torso look={look} sy={sy} uid={uid} />
        {extras && <ExtrasFrontTorso look={look} sy={sy} />}
      </g>
    );
    armsLayer = (
      <g>
        {back.map(drawForearm)}
        <UpperArm look={look} r={ra} />
        <UpperArm look={look} r={rb} />
        <g transform={helmetXf}>
          <HelmetFront look={look} turn={turn} pitch={pitch} />
          {extras && <ExtrasFrontHelmet look={look} turn={turn} />}
        </g>
        {frontItems.map((it) => it.node)}
      </g>
    );
  }

  const seatDy = seatDyOf(sk);
  let body: React.ReactNode;
  if (seat) {
    // seated: upper body lowered onto the bench; torso clipped at the table's back edge, arms at its front edge
    body = (
      <g>
        <defs>
          <clipPath id={`${uid}-tb`}>
            <rect x={-200} y={-400} width={400} height={400 + seat.tableY - seat.depth} />
          </clipPath>
          <clipPath id={`${uid}-ta`}>
            <rect x={-200} y={-400} width={400} height={400 + seat.tableY} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${uid}-tb)`}>
          <g transform={`translate(0 ${seatDy})`}>{torsoLayer}</g>
        </g>
        <g clipPath={`url(#${uid}-ta)`}>
          <g transform={`translate(0 ${seatDy})`}>{armsLayer}</g>
        </g>
      </g>
    );
  } else {
    body = (
      <g>
        {torsoLayer}
        {armsLayer}
      </g>
    );
  }

  // emotion mark beside THIS rider's helmet: follows the live head (build, slump, tics, weight shift)
  let emoteNode: React.ReactNode = null;
  if (emote) {
    const side: -1 | 0 | 1 = emote.side ?? (hasTrait(look, 'tripod') ? -1 : 1);
    const r = 16.2 * sk.helmetScale;
    const lean = ((spine + tilt * 0.5) * Math.PI) / 180;
    const ex = px + side * r * 0.5 + Math.sin(lean) * (sk.hipY - sk.headY) * (spine ? 1 : 0.2);
    const ey = sk.headY + hy + py - r + 3.4 + (seated ? seatDy : 0);
    emoteNode = <Emote kind={emote.kind} frame={frame} at={emote.at} dur={emote.dur} x={ex} y={ey} side={side} size={emote.size ?? 0.9} />;
  }

  if (lighting === 'rim-red') {
    const k = Math.max(0, Math.min(1, rimKey));
    const m = (v: number) => lerp(v, 1, k).toFixed(3);
    const o = (v: number) => lerp(v, 0, k).toFixed(3);
    const darkMatrix = `${m(0.46)} 0 0 0 ${o(0.02)}  0 ${m(0.4)} 0 0 ${o(0.02)}  0 0 ${m(0.44)} 0 ${o(0.026)}  0 0 0 1 0`;
    return (
      <g>
        <defs>
          <filter id={`${uid}-rim`} x="-30%" y="-10%" width="160%" height="120%" colorInterpolationFilters="sRGB">
            <feColorMatrix in="SourceGraphic" type="matrix" values={darkMatrix} result="dark" />
            <feOffset in="SourceAlpha" dx={-1.3} dy={1.1} result="off" />
            <feComposite in="SourceAlpha" in2="off" operator="out" result="edge" />
            <feGaussianBlur in="edge" stdDeviation={0.3} result="edgeB" />
            <feFlood floodColor={COLORS.red} result="red" />
            <feComposite in="red" in2="edgeB" operator="in" result="rim" />
            <feGaussianBlur in="rim" stdDeviation={2.6} result="glow" />
            <feComponentTransfer in="glow" result="glowSoft">
              <feFuncA type="linear" slope={0.45} />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode in="glowSoft" />
              <feMergeNode in="dark" />
              <feMergeNode in="rim" />
            </feMerge>
          </filter>
        </defs>
        <g filter={`url(#${uid}-rim)`}>{body}</g>
        {emoteNode}
      </g>
    );
  }
  if (emoteNode) {
    return (
      <g>
        {body}
        {emoteNode}
      </g>
    );
  }
  return body;
};

/** Seated-at-table anchors (cm, origin = floor point under the seat centre). */
export const SEATED = {
  /** front edge of the table top: everything below is cut */
  tableY: -75,
  /** default table-top depth seen from the front: the torso is cut at tableY − depth (back edge) */
  depth: 6,
  shoulderY: SHOULDER_Y + SEAT_DY,
  headY: HEAD_Y + SEAT_DY,
} as const;

// ART-V3 helpers for scene code (per-look anchors: V3 riders differ in height, width and stance)
export {emoteAnchor, skelOf} from './v3/build';

/** Where a V3 rider's gloves really are in their own resting stance (clasped, on the pouch, in a pocket...). */
const restHands = (look: RiderLook): {a: V; b: V; aPocket: boolean; bPocket: boolean} | null => {
  const sk = skelOf(look);
  if (!sk.v3) return null;
  const r = restArms(look, 0);
  const lean = rad(sk.spine);
  const at = (d: ArmDef, s: number): V => {
    const rig = rigArm(resolveArm(d, s, 0, sk), s, 0, sk);
    const p = add(rig.W, mul(norm(sub(rig.W, rig.E)), d.pocket ? 0 : 4.6));
    // upper-body lean: rotate about the hips, then the hip shift
    const x = p[0];
    const y = p[1] - sk.hipY;
    return [sk.hipShift + x * Math.cos(lean) - y * Math.sin(lean), sk.hipY + x * Math.sin(lean) + y * Math.cos(lean)];
  };
  return {a: at(r.a, -1), b: at(r.b, 1), aPocket: !!r.a.pocket, bPocket: !!r.b.pocket};
};

/**
 * Per-look body anchors for the standing (or seated) front rider, in rig cm. For V3 riders the heads,
 * shoulders and hands are NOT where the shared FRONT constants say: use this for labels and framing.
 * handL / handR = glove centres in the rider's own resting stance (the 'idle' pose).
 */
export const frontAnchors = (look: RiderLook, opts: {seated?: boolean} = {}) => {
  const a = baseFrontAnchors(look, opts);
  const h = opts.seated ? null : restHands(look);
  return h ? {...a, handL: h.a, handR: h.b} : a;
};

/** Per-look replacement for hud/ep03 GEAR_ANCHORS (same keys; 'gloves' = a glove you can actually see in the idle stance). */
export const gearAnchors = (look: RiderLook) => {
  const h = restHands(look);
  return baseGearAnchors(look, h ? (h.bPocket && !h.aPocket ? h.a : h.b) : undefined);
};
export type {GearKey} from './v3/build';
export type {Gaze} from './v3/acting';
export type {EmoteKind} from './v3/Emote';

/**
 * Rider seated on a bench BEHIND a table, front view. Draws only above the table line: the torso
 * stops at the table's back edge (tableY − depth) and the arms/hands stop at the front edge (tableY),
 * so forearms appear to rest ON the table top. Draw the environment's table (top + front) BEFORE this
 * component; draw anything standing on the table (glasses, plates) AFTER it.
 * Poses that read well seated: 'table', 'chai', 'laugh' (auto-maps to 'tableLaugh'), 'clipboard',
 * 'phone', 'shrug', 'crossed', 'facepalm', 'scold', 'camera', 'watch'.
 */
export const SeatedFront: React.FC<Omit<Props, 'seat'> & {tableY?: number; tableDepth?: number}> = ({tableY = SEATED.tableY, tableDepth = SEATED.depth, ...rest}) => (
  <RiderFront {...rest} seat={{tableY, depth: tableDepth}} />
);
