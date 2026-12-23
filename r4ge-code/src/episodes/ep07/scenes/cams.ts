import type {RoadCam} from '../../../components/corner/road';
import {roadPoint} from '../../../components/corner/motion';

const deg = (r: number) => (r * 180) / Math.PI;
/**
 * Drone behind the group that FITS two lane points: the front one lands at screen height `top`, the rear one at `bottom`.
 * It stands on the line through both, `back` metres behind the rear one, so it is smooth whenever the two points are.
 */
export const fitDrone = (sFront: number, sRear: number, {top, bottom, back = 26, height = 34, side = 0}: {top: number; bottom: number; back?: number; height?: number; side?: number}): RoadCam => {
  const A = roadPoint(sFront), R = roadPoint(sRear);
  const L = Math.hypot(A.x - R.x, A.y - R.y);
  const u = {x: (A.x - R.x) / L, y: (A.y - R.y) / L};
  const at = {x: R.x - u.x * back + u.y * side, y: R.y - u.y * back - u.x * side};
  const M = {x: (A.x + R.x) / 2 - at.x, y: (A.y + R.y) / 2 - at.y};
  const raw = deg(Math.atan2(-M.x, M.y));
  const near = roadPoint((sFront + sRear) / 2).heading;
  const yaw = raw + 360 * Math.round((near - raw) / 360);
  const aF = Math.atan2(height, back + L), aR = Math.atan2(height, back);
  // y = 960 + f tan(angle - pitch): two equations, one unknown left after eliminating f
  let lo = aF, hi = aR;
  const fOf = (p: number) => (bottom - top) / (Math.tan(aR - p) - Math.tan(aF - p));
  for (let i = 0; i < 40; i++) { const p = (lo + hi) / 2; if (960 + fOf(p) * Math.tan(aF - p) > top) lo = p; else hi = p; }
  const p = (lo + hi) / 2;
  return {x: at.x, y: at.y, height, yaw, pitch: deg(p), focal: fOf(p)};
};
