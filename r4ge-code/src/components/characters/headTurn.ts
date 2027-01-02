import {EASE, ramp} from '../../lib/anim';

export type GroupTurnOpts = {
  /** frame the FIRST head starts turning */
  at: number;
  /** this rider's position in the turn order (0 = first). Usually distance from the target. */
  index: number;
  /** frames between successive riders (default 6) */
  stagger?: number;
  /** frames one turn takes (default 18: slow and ominous) */
  duration?: number;
  /** this rider's x and the target's x (any common unit): decides the turn direction */
  selfX: number;
  targetX: number;
  /** 0..1 how far the helmet turns (default 0.9) */
  amount?: number;
  /** optional frame at which they turn back to neutral (same duration, same stagger) */
  release?: number;
};

/**
 * Group-reaction helper: 4–5 standing riders SLOWLY turn their helmets toward someone, one after
 * another. Feed the result into RiderFront's `headTurn` / `headTilt` / `headPitch`.
 *
 *   const t = groupTurn(frame, {at: 40, index: i, selfX: x, targetX: nomadX});
 *   <RiderFront ... headTurn={t.headTurn} headTilt={t.headTilt} headPitch={t.headPitch} />
 *
 * A tiny head-tilt rides along with the turn (a judging tilt), and a hair of downward pitch.
 */
export const groupTurn = (frame: number, o: GroupTurnOpts) => {
  const stagger = o.stagger ?? 6;
  const dur = o.duration ?? 18;
  const amount = o.amount ?? 0.9;
  const dirn = o.targetX === o.selfX ? 0 : o.targetX > o.selfX ? 1 : -1;
  const start = o.at + o.index * stagger;
  let k = ramp(frame, start, start + dur, EASE.inOut);
  if (o.release !== undefined) {
    const rs = o.release + o.index * stagger;
    k *= 1 - ramp(frame, rs, rs + dur, EASE.inOut);
  }
  return {
    /** -1..1 for RiderFront.headTurn */
    headTurn: dirn * amount * k,
    /** deg for RiderFront.headTilt */
    headTilt: dirn * 4 * k,
    /** for RiderFront.headPitch */
    headPitch: 0.08 * k,
    /** 0..1 progress */
    k,
  };
};

/** Order riders for a turn: nearest to the target turns first (returns the index for each x). */
export const turnOrder = (xs: number[], targetX: number) => {
  const sorted = xs.map((x, i) => ({i, d: Math.abs(x - targetX)})).sort((a, b) => a.d - b.d);
  const out = new Array<number>(xs.length);
  sorted.forEach((s, rank) => (out[s.i] = rank));
  return out;
};
