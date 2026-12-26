import {V, add, len, lerp, mul, perpCW, sub} from '../parts/geom';
import {clamp, smooth} from './shade';

export const UPPER = 27, FORE = 25;
/**
 * Two bones: shoulder and wrist are given, the elbow is solved. `e` 1 = elbow away from the body (hanging arm: outwards;
 * raised arm: above), -1 = the other side (raised arm: elbow low), between them it points at us and the arm looks shorter.
 */
export const solveArm = (s: 1 | -1, sh: V, to: V, e: number) => {
  const d0 = sub(to, sh), L0 = Math.max(len(d0), 0.01);
  const L = clamp(L0, 3, UPPER + FORE - 0.6), u = mul(d0, 1 / L0);
  const k = (UPPER * UPPER - FORE * FORE + L * L) / (2 * L);
  const h = Math.sqrt(Math.max(0, UPPER * UPPER - k * k));
  const n = mul(perpCW(u), -s);
  // a hand close to its own shoulder: the elbow hangs under the shoulder, not in front of the belly
  const along = lerp(-4, lerp(L * 0.52, Math.min(k, L * 0.7), Math.abs(e)), smooth((L - 5) / 8));
  return {E: add(add(sh, mul(u, along)), mul(n, h * e)), W: add(sh, mul(u, L))};
};
