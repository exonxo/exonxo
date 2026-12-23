import type {P3} from '../../signals/cam';
import type {RoadCam} from './camera';

/** Day, sunset and early-morning colours of the road scene. Day is Ep06 as it was; morning (Ep09) is a low, clear sun. */
export type RoadTime = 'day' | 'sunset' | 'morning';
export const DEFAULT_SUN_BEARING = 8;
/** how high the evening sun stands, degrees */
export const SUN_ELEVATION = 5;
/** how high the morning sun stands, degrees */
export const MORNING_ELEVATION = 13;

const hex = (c: string) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const two = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
const memo = (fn: (c: string) => string) => {
  const m = new Map<string, string>();
  return (c: string) => {
    let r = m.get(c);
    if (r === undefined) { r = c[0] === '#' && c.length === 7 ? fn(c) : c; m.set(c, r); }
    return r;
  };
};
/** evening light on a painted colour: warmer and a step darker, blacks lifted a touch so dark riders keep their shape */
export const duskGear = memo((c) => { const [r, g, b] = hex(c); return '#' + two(r * 0.95 + 9) + two(g * 0.82 + 5) + two(b * 0.68 + 5); });
/** leaves and grass: greens pushed to olive */
export const duskLeaf = memo((c) => { const [r, g, b] = hex(c); return '#' + two(r * 0.92 + 30) + two(g * 0.74 + 6) + two(b * 0.55); });

export const bearingDiff = (a: number, b: number) => ((((a - b) % 360) + 540) % 360) - 180;
/** unit vector to the sun in camera axes [right, down, depth] */
export const sunInCamera = (cam: RoadCam, bearing: number, elevation = SUN_ELEVATION): P3 => {
  const r = Math.PI / 180, a = (bearing - cam.yaw) * r, e = elevation * r, p = cam.pitch * r;
  const right = -Math.sin(a) * Math.cos(e), fwd = Math.cos(a) * Math.cos(e), up = Math.sin(e);
  return [right, -(fwd * Math.sin(p) + up * Math.cos(p)), fwd * Math.cos(p) - up * Math.sin(p)];
};
