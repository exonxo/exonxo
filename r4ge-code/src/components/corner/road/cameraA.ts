import {roadPoint, toRoad} from '../motion';
import type {Sample} from '../motion';
import type {RoadCam} from './camera';

/**
 * CAMERA A: the before-and-after chase camera (shots 1.1 / 9.1 and every other "Camera A" shot).
 *
 * It rides on a rail along the lane, `back` metres behind the bike's place on the road, `side` metres to the right of the
 * lane centre and `height` up, and aims at a fixed spot of the lane ahead of the bike. Everything is taken from where
 * the bike IS on the road (its lane distance, from sample.x / sample.y): never from time, speed, lean or how far it
 * has drifted sideways. So two different runs on this road get exactly the same rig wherever they are at the same
 * place (frame 0 of RUN_LATIF_BAD and RUN_LATIF_GOOD are identical), and a bike that drifts wide is seen to drift.
 * The aim is the chord to a point on the lane ahead, which turns smoothly into the bend (no step where the arc starts).
 */
export const CAMERA_A = {back: 7.2, side: 1.25, height: 3.0, aimAhead: 10, aimOffset: 0.1, pitch: 11.8, focal: 1900} as const;

type Place = Pick<Sample, 'x' | 'y'> & Partial<Pick<Sample, 'heading' | 'headYaw' | 'lean'>>;

export const cameraA = (sample: Place): RoadCam => {
  const s = toRoad(sample.x, sample.y).s;
  const c = roadPoint(s - CAMERA_A.back, CAMERA_A.side);
  const aim = roadPoint(s + CAMERA_A.aimAhead, CAMERA_A.aimOffset);
  const yaw = (Math.atan2(-(aim.x - c.x), aim.y - c.y) * 180) / Math.PI;
  return {x: c.x, y: c.y, height: CAMERA_A.height, yaw, pitch: CAMERA_A.pitch, focal: CAMERA_A.focal};
};

/** eye height of a seated rider (m) and how far ahead of the middle of the bike the eyes sit */
export const RIDER_EYE = {height: 1.42, ahead: 0.05, pitch: 7, focal: 1150} as const;
/**
 * The rider's own view (shot 4.1): at the helmet, looking where the helmet points (bike heading + sample.headYaw),
 * so it pans as his head turns. The eye moves sideways with the lean; the horizon stays level (he keeps his head up).
 */
export const cameraRider = (sample: Pick<Sample, 'x' | 'y' | 'heading'> & Partial<Pick<Sample, 'headYaw' | 'lean'>>): RoadCam => {
  const h = (sample.heading * Math.PI) / 180;
  const lean = ((sample.lean ?? 0) * Math.PI) / 180;
  const side = -Math.sin(lean) * RIDER_EYE.height; // lean left = eye moves left
  const fx = -Math.sin(h), fy = Math.cos(h), rx = Math.cos(h), ry = Math.sin(h);
  return {
    x: sample.x + fx * RIDER_EYE.ahead + rx * side,
    y: sample.y + fy * RIDER_EYE.ahead + ry * side,
    height: RIDER_EYE.height * Math.cos(lean),
    yaw: sample.heading + (sample.headYaw ?? 0),
    pitch: RIDER_EYE.pitch,
    focal: RIDER_EYE.focal,
  };
};
