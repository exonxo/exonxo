import {OFFSET, roadPoint} from '../motion';
import type {RoadCam, WorldPoint} from './camera';
import type {RoadTrack} from './track';

const ep06Point = roadPoint;

/**
 * Ep07 cameras. Every one is a pure function of a lane distance `s` (motion.ts): it stands on a rail that follows the
 * road and looks at a lane point, so it moves smoothly whenever `s` does. Yaw is never wrapped, so it can be mixed.
 * `side` / `offset` are metres to the riders' RIGHT of the lane centre (negative = left, towards the verge).
 */
const deg = (r: number) => (r * 180) / Math.PI;
/** camera at `at`, `height` up, looking at `to`; yaw is unwrapped to the turn nearest `nearYaw` */
export const lookAt = (at: WorldPoint, height: number, to: WorldPoint, focal: number, nearYaw = 0, pitchAdd = 0): RoadCam => {
  const dx = to.x - at.x, dy = to.y - at.y;
  const raw = deg(Math.atan2(-dx, dy));
  const yaw = raw + 360 * Math.round((nearYaw - raw) / 360);
  return {x: at.x, y: at.y, height, yaw, pitch: deg(Math.atan2(height - (to.z ?? 0), Math.hypot(dx, dy))) + pitchAdd, focal};
};

type Aim = {
  /** sideways shift of the point looked at (default 0 = lane centre) */
  offset?: number;
  /** height of the point looked at, metres */
  aimHeight?: number;
  /** pixels; bigger = longer lens */
  focal?: number;
  /** degrees added to the pitch: + puts the subject HIGHER in the frame, − lower */
  tilt?: number;
  /** the road the rail follows; default = the Ep06 road of motion.ts */
  track?: RoadTrack;
};
export type ChaseCamOpts = Aim & {/** metres behind `s` */ back?: number; side?: number; height?: number; /** metres past `s` that it looks at */ aimAhead?: number};
/** Behind a point on the lane, looking up the road. */
export const chaseCam = (s: number, {back = 9, side = 1.2, height = 2.6, aimAhead = 14, offset = 0, aimHeight = 0.6, focal = 1700, tilt = 0, track}: ChaseCamOpts = {}): RoadCam => {
  const at = track?.point ?? roadPoint;
  return lookAt(at(s - back, side), height, {...at(s + aimAhead, offset), z: aimHeight}, focal, at(s).heading, tilt);
};

export type LeadCamOpts = Aim & {/** metres ahead of `s` */ ahead?: number; side?: number; height?: number; /** metres behind `s` that it looks at */ aimBack?: number};
/** Ahead of a point on the lane, looking BACK at the riders coming toward us (their lane is on the right of the frame). */
export const leadCam = (s: number, {ahead = 9, side = 1.9, height = 1.9, aimBack = 12, offset = 0, aimHeight = 0.8, focal = 1700, tilt = 0, track}: LeadCamOpts = {}): RoadCam => {
  const at = track?.point ?? roadPoint;
  return lookAt(at(s + ahead, side), height, {...at(s - aimBack, offset), z: aimHeight}, focal, at(s).heading + 180, tilt);
};

export type SideCamOpts = Aim & {/** which verge the camera stands on, as the rider sees it (default 'right' = across the other lane) */ from?: 'left' | 'right'; /** metres from the lane centre */ distance?: number; height?: number; /** metres the camera stands ahead (+) or behind (−) of `s`: a three-quarter view */ ahead?: number};
/** From the roadside verge, looking across the road. */
export const sideCam = (s: number, {from = 'right', distance = OFFSET.farEdge + 1.9, height = 1.3, ahead = 0, offset = 0, aimHeight = 0.85, focal = 1700, tilt = 0, track}: SideCamOpts = {}): RoadCam => {
  const roadPoint = track?.point ?? ep06Point;
  const k = from === 'right' ? 1 : -1;
  // whatever grows between the lens and the tarmac is cleared
  const near = distance - (from === 'right' ? OFFSET.farEdge : -OFFSET.leftEdge) - 1;
  return {...lookAt(roadPoint(s + ahead, k * distance), height, {...roadPoint(s, offset), z: aimHeight}, focal, roadPoint(s).heading + k * 90, tilt), ...(near > 1 ? {near} : {})};
};

export type DroneCamOpts = {
  /** metres of road, centred on `s`, that must fit between the upper and lower part of the frame (default 110) */
  span?: number;
  /** metres up; default 0.36 x span (span 110 = 40 m) */
  height?: number;
  /** metres behind the middle of the group; default 0.72 x span */
  back?: number;
  /** metres to the right of the group's line */
  side?: number;
  focal?: number;
  tilt?: number;
  /** the road it hangs over; default = the Ep06 road of motion.ts */
  track?: RoadTrack;
};
/**
 * High and behind, looking down on a stretch of road `span` metres long whose middle is `s`. It looks along the line from
 * the last bike to the first, so the group stays in the frame through the bend.
 */
export const droneCam = (s: number, {span = 110, height = span * 0.36, back = span * 0.72, side = 0, focal = 1500, tilt = 0, track}: DroneCamOpts = {}): RoadCam => {
  const roadPoint = track?.point ?? ep06Point;
  const ks = [-0.5, -0.25, 0, 0.25, 0.5], p = ks.map((k) => roadPoint(s + k * span));
  const c = {x: p.reduce((a, q) => a + q.x, 0) / 5, y: p.reduce((a, q) => a + q.y, 0) / 5};
  const dx = p[4].x - p[0].x, dy = p[4].y - p[0].y, L = Math.hypot(dx, dy), fx = dx / L, fy = dy / L;
  const to = {x: c.x - fx * span * 0.23, y: c.y - fy * span * 0.23};
  return lookAt({x: c.x - fx * back + fy * side, y: c.y - fy * back - fx * side}, height, to, focal, roadPoint(s).heading, tilt);
};
