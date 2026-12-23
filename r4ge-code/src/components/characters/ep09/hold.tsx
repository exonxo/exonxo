import React from 'react';
import {RiderLook} from '../looks';
import {CONTOUR, INK} from '../parts/ink';
import {isDark, lightOf, shadowOf} from '../parts/color';
import type {HandType} from '../parts/HandFront';

/**
 * Episode 09: the generic hand slot of the standing / seated front rig.
 *
 * A pose can declare that a hand (or both hands) holds something. What it holds comes from the
 * `hold` prop of RiderFront, so any drawing can be put in a hand:
 *
 *   <RiderFront pose="offer" hold={{main: {node: <TissuePack />}}} ... />
 *
 * `main` is the pose's acting hand, `off` the other hand, `both` the two-handed slot. Nothing is drawn
 * for a slot that is left out, unless the pose is named after its prop ('wipe', 'carryTray', the camera
 * poses, 'armful', the seated chai poses): those bring their own, and `null` empties them.
 *
 * The item is drawn in rig centimetres at its real size, upright on screen whatever the hand does, with
 * its own origin at the point where the hand takes it.
 */
export type Grip =
  /** a fist closed round it: the item passes behind the fingers (bottle, lens, tripod, handle) */
  | 'fist'
  /** pinned between thumb and fingers: the item in front of the fist, the thumb drawn across it (glass, pack, cloth) */
  | 'thumb'
  /** lying on the open palm (folded cloth, napkin, tissue pack on offer) */
  | 'palm'
  /** under whatever hand the pose has (the cloth under a wiping palm) */
  | 'under'
  /** in front of whatever hand the pose has */
  | 'over';

export type HandItem = {
  node: React.ReactNode;
  /** how the hand takes it. Default: the pose's own choice for that slot. */
  grip?: Grip;
  /** fine tuning in screen directions, cm and degrees, and a scale (1 = real size) */
  dx?: number;
  dy?: number;
  r?: number;
  s?: number;
  /** `both` slot only: distance between the two hands in cm (the width of the thing they carry) */
  w?: number;
};

export type Hold = {main?: HandItem | null; off?: HandItem | null; both?: HandItem | null};

/** What a pose says about one of its hand slots. */
export type SlotDef = {
  id: 'main' | 'off';
  /** grip when the item does not name one */
  grip?: Grip;
  /** where the item's origin sits in hand space (wrist at 0,0; fingers toward +y). Default: the middle of the palm. */
  x?: number;
  y?: number;
  /** extra rotation (deg, clockwise on screen) and scale of the item */
  r?: number;
  s?: number;
  /** the item points away from the body: mirror it when the pose is flipped to the other hand */
  mirror?: boolean;
  /** the pose's own prop, used when `hold` leaves the slot out */
  item?: HandItem;
};

/** A slot with its item, ready to draw inside the hand's transform. */
export type Held = {node: React.ReactNode; grip: Grip; x: number; y: number; dx: number; dy: number; r: number; s: number; mirror: boolean};

/** The item a pose slot ends up with: the scene's, else the pose's own, else nothing. */
export const resolveHeld = (slot: SlotDef | undefined, hold: Hold | undefined): Held | undefined => {
  if (!slot) return undefined;
  const given = hold?.[slot.id];
  if (given === null) return undefined;
  const it = given ?? slot.item;
  if (!it || it.node === null || it.node === undefined) return undefined;
  const grip = it.grip ?? slot.grip ?? 'fist';
  return {
    node: it.node,
    grip,
    x: slot.x ?? 0,
    y: slot.y ?? (grip === 'palm' ? 7.6 : grip === 'under' || grip === 'over' ? 8 : 7),
    dx: it.dx ?? 0,
    dy: it.dy ?? 0,
    r: (slot.r ?? 0) + (it.r ?? 0),
    s: (slot.s ?? 1) * (it.s ?? 1),
    mirror: !!slot.mirror,
  };
};

/** The hand a grip needs (a fist to close on something, an open palm to carry it); other grips keep the pose's hand. */
export const handFor = (held: Held | undefined, poseHand: HandType): HandType => (!held ? poseHand : held.grip === 'fist' || held.grip === 'thumb' ? 'fist' : held.grip === 'palm' ? 'palmUp' : poseHand);

/** true when the item is drawn before the hand */
export const heldUnder = (h: Held) => h.grip === 'fist' || h.grip === 'under';

/**
 * Draws a held item inside the hand group (which is `rotate(handRot) scale(hs·side, hs)` at the wrist).
 * The item is counter-rotated so it stays upright on screen and is never mirrored by the left hand
 * (unless the slot asks for it); for a 'thumb' grip the thumb is then drawn across it.
 */
export const HeldView: React.FC<{h: Held; look: RiderLook; handRot: number; side: number; hs: number}> = ({h, look, handRot, side, hs}) => {
  const g0 = look.gloves;
  const gb = isDark(g0.base) ? lightOf(g0.base, 0.1) : g0.base;
  const flip = h.mirror && side < 0 ? -1 : 1;
  return (
    <g>
      <g transform={`translate(${h.x} ${h.y}) scale(${1 / (hs * side)} ${1 / hs}) rotate(${-handRot}) translate(${h.dx} ${h.dy}) scale(${flip * h.s} ${h.s}) rotate(${h.r})`}>{h.node}</g>
      {h.grip === 'thumb' && (
        <g strokeLinecap="round">
          {/* the thumb, across the front of what is held */}
          <line x1={-5.3} y1={4.4} x2={-0.4} y2={7.5} stroke={INK} strokeWidth={3.5 + CONTOUR * 2} />
          <line x1={-5.3} y1={4.4} x2={-0.4} y2={7.5} stroke={gb} strokeWidth={3.5} />
          <line x1={-4.6} y1={5.9} x2={-1.4} y2={7.9} stroke={shadowOf(g0.base)} strokeWidth={1.1} opacity={0.7} />
          <path d="M -1.3 6 C -0.4 6.5 0 7.2 -0.1 8" fill="none" stroke={INK} strokeWidth={0.4} />
        </g>
      )}
    </g>
  );
};

/** Two short finger rolls and a thumb hooked over the edge of something carried in both hands (tray rim, box side). Local: the wrist. */
export const EdgeGrip: React.FC<{look: RiderLook; side: number}> = ({look, side}) => {
  const g0 = look.gloves;
  const gb = isDark(g0.base) ? lightOf(g0.base, 0.1) : g0.base;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={`M 0 -2.6 C ${-side * 3.8} -3 ${-side * 4.8} 1.2 ${-side * 3.1} 2.6 C ${-side * 1.6} 3.4 0 2.8 0 2.2 Z`} fill={gb} stroke={INK} strokeWidth={CONTOUR} />
      <path d={`M ${-side * 1.2} -1.2 L ${-side * 2.9} -1.2`} stroke={g0.knuckle} strokeWidth={1.1} />
    </g>
  );
};
