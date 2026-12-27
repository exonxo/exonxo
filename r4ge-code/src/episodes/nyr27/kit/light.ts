import {rad} from '../../../components/corner/road/riderParts';
import type {RoadCam} from '../../../components/corner/road/camera';
import type {P3} from '../../../components/signals/cam';

/** The two lights of the film: the dark blue hour before 6:16, and the gold after 6:30. Colours of every painted surface pass through `gradeAt`. */
export type Grade = {
  /** `fog` 0..1 = how much of the haze lies between the lens and the rider */
  gradeAt: (dim: number, fog: number) => (c: string) => string;
  /** pen line colour */ ink: string;
  /** metres at which 63 % of a thing has gone into the haze */ reach: number;
  rim?: {dir: (cam: RoadCam, at: {x: number; y: number}) => P3; fill: string; o: number};
  sticker: number;
};
const hex = (c: string) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const two = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
/** lamps and lenses keep their own light */
const LIT = new Set(['#FFF6D8', '#FFF7DD', '#FFE07A', '#E9F4FF', '#EAF6FF', '#FFF4DC', '#FF2A1F', '#FFD2CA', '#FF5A3C', '#FF3B2A', '#FFB81F',
  // the mirror visor and the armband of VIIKAARA's leader: already mixed for the night
  '#B9C23A', '#D9B62B', '#E2702F', '#CF4A2E', '#E2703A', '#E09A2B', '#CFC233', '#8FB548', '#F0B392', '#9ED8B4', '#D9AE1E', '#FFC21A', '#FFF0B0']);
const memo = new Map<string, Map<string, string>>();
export const gradeBy = (key: string, mul: P3, add: P3, haze: string, fog: number) => {
  const h = hex(haze);
  let m = memo.get(key);
  if (!m) { m = new Map(); memo.set(key, m); }
  const cache = m;
  return (c: string) => {
    let r = cache.get(c);
    if (r === undefined) {
      if (c[0] !== '#' || c.length !== 7 || (LIT.has(c) && fog < 0.3)) r = c;
      else { const v = hex(c); r = '#' + v.map((x, i) => two((x * mul[i] + add[i]) * (1 - fog) + h[i] * fog)).join(''); }
      cache.set(c, r);
    }
    return r;
  };
};
/** unit vector towards a far light, in camera axes [right, down, depth]. `bearing` in the sense of cam.yaw, `elev` degrees up */
export const farLight = (cam: RoadCam, bearing: number, elev: number): P3 => {
  const a = rad(bearing - cam.yaw), e = rad(elev), p = rad(cam.pitch);
  const right = -Math.sin(a) * Math.cos(e), fwd = Math.cos(a) * Math.cos(e), up = Math.sin(e);
  return [right, -(fwd * Math.sin(p) + up * Math.cos(p)), fwd * Math.cos(p) - up * Math.sin(p)];
};
const q = (v: number) => Math.round(v * 20) / 20;
export const HAZE = {night: '#465F86', gold: '#F2BE84'} as const;
/** before sunrise: cold and dark, a pale edge from the lamps behind */
export const night = (o: {rim?: string; ro?: number; bearing?: number; elev?: number; level?: number; reach?: number} = {}): Grade => ({
  gradeAt: (dim, fog) => { const k = q(dim) * (o.level ?? 1), g = q(fog); return gradeBy(`n${k.toFixed(2)}${g}`, [0.42 * k, 0.52 * k, 0.7 * k], [6, 11, 23], HAZE.night, g); },
  ink: '#060A15', reach: o.reach ?? 70,
  rim: {dir: (cam) => farLight(cam, o.bearing ?? cam.yaw + 24, o.elev ?? 30), fill: o.rim ?? '#A9CDF6', o: o.ro ?? 0.72},
  sticker: 0.75,
});
/** half past six: low gold from `bearing`. `shade` = the side we see is turned away from the sun */
export const gold = (bearing: number, o: {elev?: number; ro?: number; shade?: number; reach?: number} = {}): Grade => ({
  gradeAt: (_dim, fog) => { const k = 1 - 0.42 * (o.shade ?? 0), g = q(fog); return gradeBy(`g${k.toFixed(2)}${g}`, [0.9 * k, 0.74 * k, 0.62 * k], [20, 10, 14], HAZE.gold, g); },
  ink: '#1D0E14', reach: o.reach ?? 120,
  rim: {dir: (cam) => farLight(cam, bearing, o.elev ?? 6), fill: '#FFCB78', o: o.ro ?? 0.9},
  sticker: 0.95,
});
