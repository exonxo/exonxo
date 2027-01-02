import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useSafeId} from '../../moto/ink';
import {project} from './camera';
import type {Projected, RoadCam} from './camera';
import {bikePoint} from './ChaseRider';
import type {ChaseSample} from './ChaseRider';
import {riderInFrame, riderShadow, riderSvg} from './GroupRider';
import {DEFAULT_SUN_BEARING} from './light';
import {RoadScene} from './RoadScene';
import {SEATING, WHO} from './riderParts';
import type {ChaseWho} from './riderParts';
import type {RoadTime} from './light';
import type {RoadWorld} from './track';

export type GroupRiderDef = {who: ChaseWho; sample: ChaseSample; /** paint scheme of this rider's bike, for the models that have more than one (r15: 'greypink' | 'pink') */ livery?: string};
export type GroupRoadProps = {
  cam: RoadCam;
  riders: GroupRiderDef[];
  time?: RoadTime;
  /** another road and its country (track.ts); default = the Ep06 road */
  world?: RoadWorld;
  /** sunset and morning: where the sun stands, degrees in the same sense as `cam.yaw` (default 8 = ahead on the first straight). Near cam.yaw = in frame */
  sunBearing?: number;
  /** headlamps lit (default true) */
  headlights?: boolean;
  /** far drone views only: draw each bike this much larger about its own spot on the road, so it reads on a phone. Positions and gaps stay true. Say so in the package */
  drawScale?: number;
  /** SVG drawn flat on the tarmac, under everything that stands up */
  onRoad?: React.ReactNode;
  /** SVG nodes in screen pixels (1080 x 1920), over the whole scene */
  children?: React.ReactNode;
};
export type RiderAnchors = {helmetTop: Projected; bikeCentre: Projected; frontWheel: Projected; rearWheel: Projected; /** projected height of bike + rider, px */ height: number};
/** Screen points of a rider for pinning labels. Each carries `visible` (false = behind the camera), `scale` (px per metre) and `depth`. */
export const riderAnchors = (who: ChaseWho, sample: ChaseSample, cam: RoadCam): RiderAnchors => {
  const seat = SEATING[WHO[who].bike];
  const at = (q: [number, number, number]) => project(cam, bikePoint(who, sample, q));
  const helmetTop = at([0, seat.hipY - 86, seat.hipZ + 29]);
  return {helmetTop, bikeCentre: at([0, -62, seat.wheelbase / 2]), frontWheel: at([0, 0, seat.wheelbase]), rearWheel: at([0, 0, 0]), height: helmetTop.scale * 1.76};
};
/**
 * The whole group on the one road, from any camera: every rider with shadow, lean, lamps and turning wheels, painted far
 * to near together with the trees. A rider behind the lens or outside the frame costs next to nothing.
 */
export const GroupRoad: React.FC<GroupRoadProps> = ({cam, riders, time = 'day', sunBearing = DEFAULT_SUN_BEARING, headlights = true, drawScale = 1, onRoad, children, world}) => {
  const uid = useSafeId();
  const light = {time, sunBearing, headlight: headlights};
  const seen = riders.map((r, i) => ({...r, i})).filter((r) => riderInFrame(r.sample, cam));
  const grow = (r: GroupRiderDef, svg: string) => {
    if (drawScale === 1) return svg;
    const p = project(cam, r.sample);
    return `<g transform="translate(${(p.x * (1 - drawScale)).toFixed(2)} ${(p.y * (1 - drawScale)).toFixed(2)}) scale(${drawScale})">${svg}</g>`;
  };
  return (
    <AbsoluteFill>
      <RoadScene
        cam={cam} time={time} sunBearing={sunBearing} onRoad={onRoad} extended world={world}
        flatSvg={seen.map((r) => grow(r, riderShadow(r.who, r.sample, cam, light, `${uid}${r.i}`))).join('')}
        sprites={seen.map((r) => ({depth: project(cam, r.sample).depth, svg: grow(r, riderSvg(r.who, r.sample, cam, `${uid}${r.i}`, light, r.livery))}))}
      >
        {children}
      </RoadScene>
    </AbsoluteFill>
  );
};
