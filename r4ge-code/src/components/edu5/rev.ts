/**
 * Ep05 "edu5": one small engine + clutch model that drives everything the viewer sees AND hears
 * (tachometer, clutch plates, gear indicator, graph, bike pitch, engine audio), so they cannot disagree.
 *
 * Illustrative numbers only (not Ronin or R15 data): 4th = 3,000 rpm and 3rd = 4,000 rpm at the same 45 km/h.
 *   clutch engaged : engine rpm is pulled to the gear's rpm at this road speed
 *   clutch pulled  : the engine is free; it falls toward idle, a throttle blip lifts it
 *   torque through the clutch ~ slip x engagement -> the bike surges (-) or lurches (+)
 */
export const IDLE = 1300;
export const REDLINE = 9000;
/** rpm per km/h in each gear (illustrative) */
export const RPM_PER_KMH: Record<number, number> = {1: 205, 2: 125, 3: 88.9, 4: 66.67, 5: 54};
export const rpmFor = (gear: number, kmh: number) => RPM_PER_KMH[gear] * kmh;

export type ShiftSpec = {
  v0: number;
  from: number;
  to: number;
  /** seconds */
  clutchIn: number;
  shiftAt: number;
  /** throttle blip: [start, end, amount 0..1]; amount 1 would run to the redline */
  blip?: [number, number, number];
  /** clutch release [start, end]; short = abrupt */
  release: [number, number];
  len?: number;
};
export type RevState = {t: number; rpm: number; target: number; gear: number; clutch: number; throttle: number; v: number; g: number; dist: number};

const HZ = 240;
const cl = (x: number) => Math.max(0, Math.min(1, x));
const sm = (x: number) => cl(x) * cl(x) * (3 - 2 * cl(x));

const cache = new Map<string, RevState[]>();
export const simulate = (s: ShiftSpec): RevState[] => {
  const key = JSON.stringify(s);
  const hit = cache.get(key);
  if (hit) return hit;
  const out: RevState[] = [];
  let v = s.v0;
  let rpm = rpmFor(s.from, v);
  let g = 0;
  let dist = 0;
  const n = Math.round((s.len ?? 3) * HZ);
  for (let i = 0; i <= n; i++) {
    const t = i / HZ;
    // clutch: 0 = engaged (lever out), 1 = pulled
    const pulled = t < s.release[0] ? sm((t - s.clutchIn) / 0.16) : 1 - sm((t - s.release[0]) / (s.release[1] - s.release[0]));
    const gear = t < s.shiftAt ? s.from : s.to;
    let throttle = 0;
    if (s.blip) {
      const [a, b, amt] = s.blip;
      throttle = t > a && t < b ? amt * Math.sin(Math.PI * cl((t - a) / (b - a))) ** 0.7 : 0;
    }
    const target = rpmFor(gear, v);
    const engage = (1 - pulled) ** 1.6;
    const free = throttle > 0.01 ? (IDLE + throttle * (REDLINE - IDLE) - rpm) * 5.2 : (IDLE - rpm) * 0.95;
    const slip = target - rpm;
    out.push({t, rpm, target, gear, clutch: pulled, throttle, v, g, dist});
    rpm += (free * (1 - engage) + slip * engage * 34) / HZ;
    if (engage > 0.985) rpm = target;
    // coasting + engine braking (stronger in the lower gear) + clutch slip torque
    const want = 0.10 + engage * (gear < s.from ? 0.16 : 0.09) + 0.00125 * slip * engage;
    g += ((want - g) * 26) / HZ;
    v = Math.max(0, v - (g * 9.81 * 3.6 * 0.62) / HZ);
    dist += ((v / 3.6) * 100) / HZ;
  }
  cache.set(key, out);
  return out;
};
/** state at any (fractional) time; before 0 the bike rolls on steadily */
export const revAt = (s: ShiftSpec, t: number): RevState => {
  const a = simulate(s);
  if (t <= 0) return {...a[0], t, dist: ((s.v0 / 3.6) * 100) * t};
  const x = Math.min(a.length - 1.001, t * HZ);
  const i = Math.floor(x);
  const k = x - i;
  const p = a[i];
  const q = a[i + 1] ?? p;
  const L = (m: keyof RevState) => p[m] + (q[m] - p[m]) * k;
  return {t, rpm: L('rpm'), target: L('target'), gear: p.gear, clutch: L('clutch'), throttle: L('throttle'), v: L('v'), g: L('g'), dist: L('dist')};
};

/** No blip, lever let go: the wheel yanks the engine up. */
export const MISMATCH: ShiftSpec = {v0: 45, from: 4, to: 3, clutchIn: 0.3, shiftAt: 0.56, release: [1.0, 1.07]};
/** Small blip toward the target, smooth release. */
export const MATCHED: ShiftSpec = {v0: 45, from: 4, to: 3, clutchIn: 0.3, shiftAt: 0.56, blip: [0.62, 0.92, 0.46], release: [0.86, 1.3]};
export const OVERBLIP: ShiftSpec = {v0: 45, from: 4, to: 3, clutchIn: 0.3, shiftAt: 0.56, blip: [0.6, 1.1, 1], release: [1.12, 1.22]};
/** fork dive (cm) for a deceleration g */
export const diveOf = (g: number) => Math.max(-1.5, Math.min(5.6, (g - 0.1) * 6.2));
