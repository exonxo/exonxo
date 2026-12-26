import type {ArmPose} from '../RiderFront';

/**
 * Episode 9: acting presets for Dharma Priya on the front rig (RiderFront). She never has a face, so every
 * reaction is helmet attitude and posture. Natural and confident, never coy: tilts stay under 7 degrees and
 * always come with a small turn TOWARD whoever she is reacting to.
 *
 *   <RiderFront look={PRIYA} frame={f} pose="idle" {...priyaAmused(f, 120, -1)} />
 *
 * Her resting pose (`pose="idle"`) already is the weight-on-one-leg stance with one hand on her hip, and its
 * built-in habit shifts her weight every ten seconds. Pass `tic={false}` to hold her still.
 */
const sm = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export type PriyaHead = {headTilt: number; headTurn: number; headPitch: number};

/** Level and attentive: the default while she listens. `toward` −1 = viewer's left, +1 = right, 0 = camera. */
export const priyaListening = (toward: -1 | 0 | 1 = 0): PriyaHead => ({headTilt: 0, headTurn: 0.22 * toward, headPitch: 0});

/**
 * Amused: the helmet tips a few degrees and holds. Starts at frame `at`, takes 10 frames to arrive, holds for
 * `hold` frames and takes 14 to come back. `toward` = the side of the rider who is embarrassing himself.
 */
export const priyaAmused = (frame: number, at: number, toward: -1 | 1 = 1, hold = 44): PriyaHead => {
  const k = sm(at, at + 10, frame) - sm(at + 10 + hold, at + 24 + hold, frame);
  return {headTilt: 5.6 * toward * k, headTurn: 0.2 * toward * k, headPitch: -0.05 * k};
};

/** She has noticed: a slow turn to look straight at him, then a small double nod (a silent "really?"). */
export const priyaNoticed = (frame: number, at: number, toward: -1 | 1 = 1): PriyaHead => {
  const k = sm(at, at + 14, frame);
  const nod = Math.max(0, Math.sin(((frame - at - 22) / 9) * Math.PI)) * (frame > at + 22 && frame < at + 40 ? 1 : 0);
  return {headTilt: 1.6 * toward * k, headTurn: 0.42 * toward * k, headPitch: 0.1 * nod};
};

/** Arm poses that suit her: open, relaxed, both feet planted. */
export const PRIYA_POSES: Record<'rest' | 'handsOnHips' | 'wave' | 'thumbsUp' | 'phone' | 'bottle', ArmPose> = {
  rest: 'idle',
  handsOnHips: 'handsOnHips',
  wave: 'wave',
  thumbsUp: 'thumbsUp',
  phone: 'phone',
  bottle: 'bottle',
};
