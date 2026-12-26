/**
 * Drill-scene motion maths (S4–S6). Pure functions, no React: everything a bike does on the lane
 * is integrated ONCE per run into per-frame tables, so position, wheel angle, brake pressure and
 * fork dive always come from the same simulation (no sliding wheels, no pops).
 *
 * Units: px on the lane line per frame for speed (PRACTICE_LANE is 2.4 px/cm), cm for the dive.
 */

export type BrakeRun = {
  /** local frame of table index 0 */
  t0: number;
  /** distance travelled since t0 (px on the lane line) */
  x: number[];
  /** speed, px/frame */
  v: number[];
  /** brake input 0..1 (lever and pedal together) */
  p: number[];
  /** fork dive at the front axle, cm (+ = nose down; small negative = rebound) */
  dive: number[];
  /** rider's torso load 0..1 (lags the dive a little) */
  load: number[];
  /** first local frame at which the bike is at rest */
  stopAt: number;
  /** local frame the squeeze starts */
  brakeAt: number;
  /** total distance covered from brakeAt to rest (px) */
  brakeDist: number;
};

export type BrakeOpts = {
  /** local frame the table starts at (the bike is already rolling at v0) */
  t0: number;
  /** approach speed, px/frame */
  v0: number;
  /** local frame the squeeze starts (free play already taken up) */
  brakeAt: number;
  /** frames for the squeeze to build to its plateau (progressive = long) */
  rise?: number;
  /** distance from brakeAt to rest, px: the deceleration is solved to hit it exactly */
  dist: number;
  /** table length in frames */
  len?: number;
  /** peak brake input shown on the gauges (0..1) */
  pMax?: number;
  /** fork dive (cm) at full deceleration scale: dive = diveK * a / aRef */
  diveCm?: number;
  /** grab: the input snaps on in `rise` frames and the dive is sharper (inset only) */
  snap?: boolean;
};

const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const SUB = 10;

/** Brake input shape: progressive squeeze to a plateau. */
const squeeze = (t: number, rise: number) => smooth(t / rise);

const simulate = (o: Required<Omit<BrakeOpts, 'snap'>>, A: number) => {
  const n = o.len;
  const x: number[] = [];
  const v: number[] = [];
  const p: number[] = [];
  const acc: number[] = [];
  let X = 0;
  let V = o.v0;
  let stopAt = -1;
  let xb = 0;
  for (let i = 0; i < n; i++) {
    const f = o.t0 + i;
    if (f === o.brakeAt) xb = X;
    // record the state AT frame f
    const tb = f - o.brakeAt;
    const pin = tb <= 0 ? 0 : squeeze(tb, o.rise);
    // the rider eases off a touch as the bike comes to rest (no jolt at the stop)
    const ease = 0.5 + 0.5 * Math.min(1, V / (0.32 * o.v0));
    const pNow = V > 0 ? pin * ease : pin * 0.5;
    x.push(X);
    v.push(V);
    p.push(pNow * o.pMax);
    acc.push(V > 0 ? A * pNow : 0);
    if (V <= 0 && stopAt < 0) stopAt = f;
    // integrate to the next frame
    for (let s = 0; s < SUB && V > 0; s++) {
      const tt = tb + s / SUB;
      const pi = tt <= 0 ? 0 : squeeze(tt, o.rise);
      const e = 0.5 + 0.5 * Math.min(1, V / (0.32 * o.v0));
      const a = A * pi * e;
      const dv = a / SUB;
      if (dv >= V) {
        // comes to rest inside this sub-step
        X += (V * V) / (2 * a) ;
        V = 0;
      } else {
        X += (V - dv / 2) / SUB;
        V -= dv;
      }
    }
  }
  return {x, v, p, acc, stopAt, brakeDist: X - xb};
};

/**
 * A rolling stop with a progressive squeeze: rolls at v0, the brake input eases in over `rise`
 * frames, the deceleration follows the input (and eases off as the bike comes to rest), and the
 * bike stops exactly `dist` px after `brakeAt`. The fork dive follows the deceleration through a
 * damped spring, so it builds smoothly, and rebounds and settles when the bike stops.
 */
export const brakeRun = (opts: BrakeOpts): BrakeRun => {
  const o = {rise: 16, len: 200, pMax: 0.78, diveCm: 4.6, ...opts};
  // solve the deceleration scale A so the stop distance is exactly `dist` (bisection: more A = shorter)
  let lo = 0.01;
  let hi = 40;
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    const r = simulate(o, mid);
    if (r.stopAt < 0 || r.brakeDist > o.dist) lo = mid;
    else hi = mid;
  }
  const A = (lo + hi) / 2;
  const r = simulate(o, A);
  // fork: damped spring toward a dive proportional to the deceleration
  const dive: number[] = [];
  const load: number[] = [];
  const W = opts.snap ? 0.75 : 0.42; // rad/frame (≈ 2 Hz)
  const Z = opts.snap ? 0.38 : 0.5;
  let d = 0;
  let dv = 0;
  let l = 0;
  for (let i = 0; i < r.x.length; i++) {
    dive.push(d);
    load.push(l);
    const target = (o.diveCm * r.acc[i]) / A;
    for (let s = 0; s < SUB; s++) {
      const a = W * W * (target - d) - 2 * Z * W * dv;
      dv += a / SUB;
      d += dv / SUB;
    }
    l += (Math.max(0, Math.min(1, target / o.diveCm)) - l) * 0.22;
  }
  return {t0: o.t0, x: r.x, v: r.v, p: r.p, dive, load, stopAt: r.stopAt, brakeAt: o.brakeAt, brakeDist: r.brakeDist};
};

/** Table lookup at a local frame (clamped; linear between frames for fractional f). */
export const runAt = (r: BrakeRun, f: number) => {
  const i = Math.max(0, Math.min(r.x.length - 1, f - r.t0));
  const a = Math.floor(i);
  const b = Math.min(r.x.length - 1, a + 1);
  const k = i - a;
  const m = (arr: number[]) => arr[a] + (arr[b] - arr[a]) * k;
  const before = f < r.t0 ? (f - r.t0) * r.v[0] : 0;
  return {x: m(r.x) + before, v: m(r.v), p: m(r.p), dive: m(r.dive), load: m(r.load), braking: m(r.p) > 0.02, stopped: f >= r.stopAt};
};

/** Distance (px) at constant speed v after an ease-in of `ease` frames (pulling away from rest). */
export const rollDist = (t: number, v: number, ease = 10) => (t <= 0 ? 0 : t < ease ? (v * t * t) / (2 * ease) : v * (t - ease / 2));
export const rollSpeed = (t: number, v: number, ease = 10) => (t <= 0 ? 0 : t < ease ? (v * t) / ease : v);

/**
 * Integrate an arbitrary speed curve v(i) (px/frame, i = frames since t0) into a distance table.
 * Used for the tense, surging run.
 */
export const integrate = (t0: number, len: number, v: (i: number) => number) => {
  const x: number[] = [0];
  for (let i = 0; i < len; i++) {
    let X = x[i];
    for (let s = 0; s < SUB; s++) X += Math.max(0, v(i + (s + 0.5) / SUB)) / SUB;
    x.push(X);
  }
  return {t0, x, at: (f: number) => {
    const i = Math.max(0, Math.min(len, f - t0));
    const a = Math.floor(i);
    const b = Math.min(len, a + 1);
    return x[a] + (x[b] - x[a]) * (i - a);
  }};
};
