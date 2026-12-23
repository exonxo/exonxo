/**
 * Ep06 "Cornering 101": ONE motion track per riding shot. Speed over time is the input; distance, wheel
 * rotation, revs, lean, handlebar angle, path and brake light are all derived here, so they cannot drift apart.
 *
 * Units: metres, seconds, degrees. 30 fps. World: x to the right, y forward; heading 0 = +y, positive = turning LEFT.
 * India, left-hand traffic: the rider uses the LEFT lane. The bend is a LEFT-hand bend, so the road's centre line is
 * on the rider's right (the outside of the bend) and "running wide" means drifting towards +offset.
 * All numbers are illustration values, not riding advice.
 */
export const FPS = 30;
const G = 9.81;
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Road: straight, then a left-hand arc, then straight. Reference line = centre of the rider's (left) lane. */
export const ROAD = {
  lane: 3.5, // lane width
  straight: 70, // lane-centre distance before the bend starts
  radius: 40, // lane-centre radius of the bend
  sweep: 80, // degrees of bend
  exit: 80, // straight after the bend
} as const;
export const ARC_LEN = rad(ROAD.sweep) * ROAD.radius;
export const ROAD_LEN = ROAD.straight + ARC_LEN + ROAD.exit;
/** offsets from the lane centre (positive = towards the outside of the left bend = the rider's right) */
export const OFFSET = {centreLine: ROAD.lane / 2, leftEdge: -ROAD.lane / 2, farEdge: ROAD.lane * 1.5} as const;

export type Pose = {x: number; y: number; heading: number};
/** Point on the road at lane-centre distance `s`, shifted sideways by `offset` metres (positive = rider's right). */
export const roadPoint = (s: number, offset = 0): Pose => {
  const {straight, radius, sweep} = ROAD;
  if (s <= straight) return {x: offset, y: s, heading: 0};
  const a = Math.min(rad(sweep), (s - straight) / radius);
  const r = radius + offset;
  const cx = -radius;
  let x = cx + r * Math.cos(a);
  let y = straight + r * Math.sin(a);
  const over = s - straight - ARC_LEN;
  if (over > 0) {
    x += -Math.sin(a) * over;
    y += Math.cos(a) * over;
  }
  return {x, y, heading: deg(a)};
};
/** lane curvature (1/m, left positive) with a short blend in and out so the turn-in is not a step */
export const laneCurvature = (s: number) => {
  const k = 1 / ROAD.radius;
  const a = clamp((s - (ROAD.straight - 4)) / 8, 0, 1);
  const b = clamp((ROAD.straight + ARC_LEN + 4 - s) / 8, 0, 1);
  const e = (t: number) => t * t * (3 - 2 * t);
  return k * e(a) * e(b);
};
/** nearest lane-centre distance and signed sideways offset (positive = wide / towards the centre line) of a point */
export const toRoad = (x: number, y: number): {s: number; offset: number} => {
  const {straight, radius, sweep} = ROAD;
  if (y <= straight && x > -radius) {
    if (y <= straight) {
      const a0 = Math.atan2(y - straight, x + radius);
      if (a0 <= 0) return {s: y, offset: x};
    }
  }
  const a = Math.atan2(y - straight, x + radius);
  const amax = rad(sweep);
  if (a >= 0 && a <= amax) return {s: straight + a * radius, offset: Math.hypot(x + radius, y - straight) - radius};
  const end = roadPoint(straight + ARC_LEN);
  const hx = -Math.sin(amax);
  const hy = Math.cos(amax);
  const dx = x - end.x;
  const dy = y - end.y;
  const along = dx * hx + dy * hy;
  return {s: straight + ARC_LEN + along, offset: dx * hy - dy * hx};
};

type Key = [t: number, v: number];
const lerpKeys = (keys: Key[], t: number) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1];
      const [t1, v1] = keys[i];
      const k = (t - t0) / (t1 - t0 || 1);
      const e = k * k * (3 - 2 * k);
      return v0 + (v1 - v0) * e;
    }
  }
  return keys[keys.length - 1][1];
};
const stepKeys = (keys: Key[], t: number) => {
  let v = keys[0][1];
  for (const [kt, kv] of keys) if (t >= kt) v = kv;
  return v;
};

export type BikeId = 'ronin' | 'cb350rs';
/** illustration gearing: km/h per 1000 rpm in each gear, and wheel radii (m) */
export const GEARING: Record<BikeId, {kmhPer1000: number[]; idle: number; wheelR: [front: number, rear: number]; wheelbase: number}> = {
  ronin: {kmhPer1000: [0, 6.6, 10.4, 14.2, 17.6, 20.6], idle: 1400, wheelR: [0.305, 0.31], wheelbase: 1.357},
  cb350rs: {kmhPer1000: [0, 8.2, 12.6, 17.0, 21.4, 25.6], idle: 1200, wheelR: [0.33, 0.32], wheelbase: 1.441},
};

export type RunDef = {
  id: string;
  bike: BikeId;
  seconds: number;
  /** where on the road the shot starts (lane-centre metres) and the starting sideways offset */
  startS: number;
  startOffset?: number;
  /** speed in km/h over time: THE input */
  speed: Key[];
  gear: Key[];
  /** 0..1 control positions over time (the animation of hands and feet reads these) */
  throttle: Key[];
  brake: Key[];
  clutch?: Key[];
  /** helmet yaw relative to the bike, degrees, left positive */
  headYaw: Key[];
  /** 0 = loose elbows, 1 = locked arms */
  stiff: Key[];
  /** the most lean this rider will use, and how late he reacts to the bend (seconds) */
  leanMax: number;
  delay?: number;
  /** false = no correction once he is off line (the mistake) */
  corrects?: boolean;
};

export type Sample = {
  t: number;
  /** lane-centre distance and sideways offset (positive = wide) */
  s: number;
  offset: number;
  x: number;
  y: number;
  heading: number;
  speedKmh: number;
  /** metres travelled since the shot started */
  dist: number;
  /** wheel rotation in degrees */
  spinFront: number;
  spinRear: number;
  gear: number;
  rpm: number;
  throttle: number;
  brake: number;
  clutch: number;
  brakeLight: boolean;
  /** lean in degrees, left positive */
  lean: number;
  /** handlebar angle in degrees, left positive. Briefly NEGATIVE as a left lean starts (countersteering). */
  bar: number;
  /** grip press on the bars: +1 = pressing the LEFT grip forward, -1 = the right */
  press: number;
  headYaw: number;
  stiff: number;
  /** path curvature 1/m, left positive */
  curvature: number;
};

const simulate = (def: RunDef, extraSeconds = 0, from?: Sample): Sample[] => {
  const gearing = GEARING[def.bike];
  const n = Math.round((def.seconds + extraSeconds) * FPS);
  const out: Sample[] = [];
  const p0 = roadPoint(def.startS, def.startOffset ?? 0);
  let x = from?.x ?? p0.x;
  let y = from?.y ?? p0.y;
  let heading = from ? rad(from.heading) : rad(p0.heading);
  let lean = from ? rad(from.lean) : 0;
  let dist = from?.dist ?? 0;
  let spinF = from?.spinFront ?? 0;
  let spinR = from?.spinRear ?? 0;
  const t0 = from?.t ?? 0;
  const dt = 1 / FPS;
  for (let i = 0; i <= n; i++) {
    const t = t0 + i * dt;
    const v = Math.max(0.5, lerpKeys(def.speed, t) / 3.6);
    const here = toRoad(x, y);
    // the rider aims for the lane's curvature a moment ahead; a late rider reads the bend late
    const look = here.s + v * (0.45 - (def.delay ?? 0));
    const laneHeading = rad(roadPoint(here.s).heading);
    let want = laneCurvature(look);
    if (def.corrects !== false) want += 0.02 * here.offset + 0.25 * (laneHeading - heading);
    const leanWant = clamp(Math.atan((v * v * want) / G), -rad(def.leanMax), rad(def.leanMax));
    const prev = lean;
    lean += (leanWant - lean) * Math.min(1, dt / 0.28);
    const leanRate = (lean - prev) / dt; // rad/s
    const curvature = (G * Math.tan(lean)) / (v * v);
    // handlebar: a small opposite deflection while the lean is building, then a slight steer into the turn
    const bar = clamp(-deg(leanRate) * 0.09 + deg(curvature * gearing.wheelbase), -3, 3);
    const press = clamp(deg(leanRate) / 22, -1, 1);
    const speedKmh = v * 3.6;
    const gear = stepKeys(def.gear, t);
    const clutch = def.clutch ? lerpKeys(def.clutch, t) : 0;
    const throttle = lerpKeys(def.throttle, t);
    const brake = lerpKeys(def.brake, t);
    const rpmRoad = (speedKmh / gearing.kmhPer1000[gear]) * 1000;
    const rpm = Math.max(gearing.idle, rpmRoad * (1 - 0.35 * clutch) + 500 * throttle * clutch);
    const pos = toRoad(x, y);
    out.push({
      t, s: pos.s, offset: pos.offset, x, y, heading: deg(heading), speedKmh, dist,
      spinFront: spinF, spinRear: spinR, gear, rpm, throttle, brake, clutch, brakeLight: brake > 0.04,
      lean: deg(lean), bar, press, headYaw: lerpKeys(def.headYaw, t), stiff: lerpKeys(def.stiff, t), curvature,
    });
    heading += curvature * v * dt;
    x += -Math.sin(heading) * v * dt;
    y += Math.cos(heading) * v * dt;
    dist += v * dt;
    spinF += deg((v * dt) / gearing.wheelR[0]);
    spinR += deg((v * dt) / gearing.wheelR[1]);
  }
  // A rider's hands are smoother than a one-frame controller: average the bar inputs over about 0.7 s,
  // so the handlebar shots show one clean press, not the tracking loop's ripple. The path is untouched.
  const W = 11;
  const avg = (k: 'bar' | 'press') => out.map((_, i) => { let a = 0; let c = 0; for (let j = Math.max(0, i - W); j <= Math.min(out.length - 1, i + W); j++) { a += out[j][k]; c++; } return a / c; });
  const bars = avg('bar');
  const presses = avg('press');
  out.forEach((o, i) => { o.bar = bars[i]; o.press = presses[i]; });
  return out;
};

const cache = new Map<string, Sample[]>();
/** every frame of a run (index = frame) */
export const runFrames = (def: RunDef): Sample[] => {
  let r = cache.get(def.id);
  if (!r) {
    r = simulate(def);
    cache.set(def.id, r);
  }
  return r;
};
/** state of a run at a (fractional or out-of-range) frame; clamps at both ends */
export const sampleRun = (def: RunDef, frame: number): Sample => {
  const r = runFrames(def);
  return r[clamp(Math.round(frame), 0, r.length - 1)];
};
/**
 * Where the bike WOULD go if nothing changed: the run continued for `seconds` from `frame`.
 * Use for projected trajectory arrows. Points are world metres.
 */
export const projectPath = (def: RunDef, frame: number, seconds = 3, every = 3): {x: number; y: number; offset: number; s: number}[] => {
  const from = sampleRun(def, frame);
  const key = `${def.id}@${Math.round(frame)}/${seconds}`;
  let r = cache.get(key);
  if (!r) {
    r = simulate({...def, seconds: 0}, seconds, from);
    cache.set(key, r);
  }
  return r.filter((_, i) => i % every === 0).map(({x, y, offset, s}) => ({x, y, offset, s}));
};

/* ------------------------------------------------------------------ the runs ------------------------------------------------------------------ */

/** 1.1 Latif's mistake: arrives at 60, no braking, eyes on the outside, locked arms, late and shallow lean. */
export const RUN_LATIF_BAD: RunDef = {
  id: 'latif-bad', bike: 'cb350rs', seconds: 7, startS: 22,
  speed: [[0, 60], [7, 58]],
  gear: [[0, 4]],
  throttle: [[0, 0.32], [7, 0.3]],
  brake: [[0, 0]],
  headYaw: [[0, -4], [2.2, -9], [7, -12]],
  stiff: [[0, 1]],
  leanMax: 19, delay: 0.35, corrects: false,
};
/** 9.1 the same corner, same start point and same clock: brakes and gear on the straight, eyes to the exit, press, roll. */
export const RUN_LATIF_GOOD: RunDef = {
  id: 'latif-good', bike: 'cb350rs', seconds: 11, startS: 22,
  speed: [[0, 60], [0.5, 60], [2.6, 40], [8.4, 40], [11, 50]],
  gear: [[0, 4], [2.0, 3]],
  throttle: [[0, 0.3], [0.5, 0], [2.7, 0], [3.5, 0.18], [8.4, 0.2], [11, 0.4]],
  brake: [[0, 0], [0.55, 0], [0.95, 0.6], [2.2, 0.5], [2.6, 0]],
  clutch: [[0, 0], [1.85, 0], [1.95, 1], [2.1, 1], [2.3, 0]],
  headYaw: [[0, 0], [2.3, 4], [3.1, 24], [7.4, 22], [8.6, 4]],
  stiff: [[0, 0.1]],
  leanMax: 25,
};
/** The Captain's demonstration corner (scenes 3 to 7). Same road, starts further back so the braking zone is on screen. */
export const RUN_CAPTAIN: RunDef = {
  id: 'captain', bike: 'ronin', seconds: 13, startS: 8,
  speed: [[0, 60], [1.0, 60], [3.4, 40], [9.4, 40], [13, 52]],
  gear: [[0, 4], [2.7, 3]],
  throttle: [[0, 0.3], [1.0, 0], [3.5, 0], [4.4, 0.18], [9.4, 0.2], [13, 0.42]],
  brake: [[0, 0], [1.05, 0], [1.5, 0.6], [3.0, 0.5], [3.4, 0]],
  clutch: [[0, 0], [2.55, 0], [2.65, 1], [2.8, 1], [3.0, 0]],
  headYaw: [[0, 0], [3.2, 4], [4.0, 24], [8.4, 22], [9.6, 4]],
  stiff: [[0, 0.1]],
  leanMax: 25,
};
/** 7.1 too fast mid-corner: gentle brakes while leaned, the lean comes off as speed drops, then more brake. */
export const RUN_CAPTAIN_MIDCORNER: RunDef = {
  id: 'captain-mid', bike: 'ronin', seconds: 8, startS: 66,
  speed: [[0, 48], [1.0, 48], [3.4, 38], [5.2, 24], [8, 22]],
  gear: [[0, 3]],
  throttle: [[0, 0.2], [0.9, 0], [8, 0]],
  brake: [[0, 0], [1.0, 0], [1.6, 0.22], [3.4, 0.3], [4.2, 0.6], [5.2, 0.5], [5.8, 0]],
  headYaw: [[0, 22], [8, 20]],
  stiff: [[0, 0.1]],
  leanMax: 27,
};
