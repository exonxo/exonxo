import React from 'react';
import {makeCam} from '../../signals/cam';
import type {P3} from '../../signals/cam';
import {useSafeId} from '../../moto/ink';
import {BIKE_MODELS} from '../../moto/views/BikeView';
import {Model} from '../../moto/views/Model';
import type {Sample} from '../motion';
import {pathOf, project, projectPolygon, toCamera} from './camera';
import type {RoadCam, WorldPoint} from './camera';
import {riderBody} from './riderBody';
import {riderParts, SEATING, WHO} from './riderParts';
import type {ChaseWho} from './riderParts';

export type ChaseSample = Pick<Sample, 'x' | 'y' | 'heading'> & Partial<Pick<Sample, 'lean' | 'brakeLight' | 'headYaw' | 'stiff' | 'press' | 'bar' | 'spinRear' | 'spinFront' | 'speedKmh'>> & {/** suspension, cm, + = body down (bob, wheel spin and spoke blur from speedKmh: GroupRoad only) */ bob?: number};
export type ChaseRiderProps = {
  /** any of the six (WHO): each on their own bike */
  who: ChaseWho;
  /** a frame of a run (motion.ts). x / y = the point on the ground under the middle of the bike */
  sample: ChaseSample;
  cam: RoadCam;
  /** contact shadow on the road (default true) */
  shadow?: boolean;
  /** draw the rider (default true); false = the bike alone */
  rider?: boolean;
};

/** the most lean this rig will ever draw, whatever the sample says */
export const MAX_LEAN = 27;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const rad = (d: number) => (d * Math.PI) / 180;

/** bike axes in the world: unit forward and right vectors and the rear tyre's contact point (metres) */
export const bikeFrame = (who: ChaseWho, sample: Pick<Sample, 'x' | 'y' | 'heading'>) => {
  const h = rad(sample.heading), wb = SEATING[WHO[who].bike].wheelbase / 100;
  const fwd = {x: -Math.sin(h), y: Math.cos(h)}, right = {x: Math.cos(h), y: Math.sin(h)};
  return {fwd, right, wheelbase: wb, rear: {x: sample.x - (fwd.x * wb) / 2, y: sample.y - (fwd.y * wb) / 2}};
};
/** A point given in the bike's own axes (cm: x right, y DOWN, z forward from the rear contact), leaned, as a world point. */
export const bikePoint = (who: ChaseWho, sample: ChaseSample, q: P3): WorldPoint => {
  const {fwd, right, rear} = bikeFrame(who, sample);
  const a = rad(-clamp(sample.lean ?? 0, -MAX_LEAN, MAX_LEAN));
  const x = (q[0] * Math.cos(a) - q[1] * Math.sin(a)) / 100, up = -(q[0] * Math.sin(a) + q[1] * Math.cos(a)) / 100, z = q[2] / 100;
  return {x: rear.x + right.x * x + fwd.x * z, y: rear.y + right.y * x + fwd.y * z, z: up};
};
/** world point of the middle of the helmet (for eye-lines and icons) */
export const helmetPoint = (who: ChaseWho, sample: ChaseSample): WorldPoint => {
  const seat = SEATING[WHO[who].bike];
  return bikePoint(who, sample, [0, seat.hipY - 71, seat.hipZ + 29]);
};

/**
 * Bike + rider seen from behind by a road camera (Camera A). Returns a <g>: put it inside RoadScene (its children).
 * It follows the sample: `lean` rolls bike and rider together about the tyre contact line (left bend = leans LEFT,
 * capped at 27°, body in line with the bike, no knee out), `brakeLight` lights the tail lamp, `headYaw` turns the helmet,
 * `stiff` locks or loosens the elbows, `bar` turns the handlebar (and the gloves with it) by the true angle, `press`
 * pushes that side's shoulder and arm forward a little.
 */
export const ChaseRider: React.FC<ChaseRiderProps> = ({who, sample, cam, shadow = true, rider = true}) => {
  const uid = useSafeId();
  const {bike} = WHO[who];
  const seat = SEATING[bike];
  const {fwd, right, rear} = bikeFrame(who, sample);
  const lean = clamp(sample.lean ?? 0, -MAX_LEAN, MAX_LEAN);
  const steer = -clamp(sample.bar ?? 0, -6, 6); // Model: + = rider's right
  const mid = {x: sample.x, y: sample.y};
  const anchor = project(cam, mid);
  if (!anchor.visible || anchor.depth < 1.2) return null;

  // the same eye, expressed in the bike's axes (cm), aimed at the middle of the machine
  const target: P3 = [0, -85, seat.wheelbase / 2];
  const dx = cam.x - rear.x, dy = cam.y - rear.y;
  const eye: P3 = [(dx * right.x + dy * right.y) * 100, -cam.height * 100, (dx * fwd.x + dy * fwd.y) * 100];
  const e: P3 = [eye[0] - target[0], eye[1] - target[1], eye[2] - target[2]];
  const dist = Math.hypot(e[0], e[1], e[2]);
  const yaw = (Math.atan2(-e[0], -e[2]) * 180) / Math.PI;
  const pitch = (Math.asin(clamp(-e[1] / dist, -1, 1)) * 180) / Math.PI;
  const local = makeCam(yaw, pitch, dist, target);
  // pixels per cm: exact on the lens axis, corrected for how far off-axis the bike sits
  const ground: P3 = [0, 0, seat.wheelbase / 2];
  const gp = local.p(ground);
  const tc = toCamera(cam, {x: mid.x, y: mid.y, z: 0.85});
  const cosOff = tc[2] / Math.hypot(tc[0], tc[1], tc[2]);
  const k = cam.focal / dist / Math.pow(cosOff, 1.5);

  // Ep06's two riders keep their Ep06 mesh from behind; everyone else, and any view from the front, gets the all-round body
  const full = !(who === 'LATIF' || who === 'CAPTAIN') || eye[2] > seat.wheelbase / 2;
  const model = BIKE_MODELS[bike];
  const parts = [...model.parts({brake: !!sample.brakeLight, headlight: eye[2] > seat.wheelbase / 2}), ...(rider ? (full ? riderBody : riderParts)(who, {headYaw: sample.headYaw ?? 0, lean, stiff: sample.stiff ?? 0, press: sample.press ?? 0, steer}, model.axis) : [])];

  // contact shadow, lying on the road
  const sh = (len: number, wid: number, side: number) => pathOf(projectPolygon(cam, Array.from({length: 30}, (_, i) => {
    const t = (i / 30) * Math.PI * 2, a = Math.cos(t) * len, b = Math.sin(t) * wid + side;
    return {x: mid.x + fwd.x * a + right.x * b, y: mid.y + fwd.y * a + right.y * b};
  })));
  const side = -Math.sin(rad(lean)) * 0.55 + 0.12;
  const la = rad(-lean);
  const tl = seat.tailLamp;
  const lamp = local.p([tl[0] * Math.cos(la) - tl[1] * Math.sin(la), tl[0] * Math.sin(la) + tl[1] * Math.cos(la), tl[2]]);
  return (
    <g>
      {shadow ? (
        <g fill="#0B0C0E">
          <path d={sh(1.15, 0.42, side)} opacity={0.18} />
          <path d={sh(0.98, 0.24, side * 0.5)} opacity={0.28} />
          <path d={sh(0.92, 0.1, 0)} opacity={0.4} />
        </g>
      ) : null}
      <g transform={`translate(${anchor.x.toFixed(2)} ${anchor.y.toFixed(2)}) scale(${k.toFixed(4)}) translate(${(-gp[0]).toFixed(2)} ${(-gp[1]).toFixed(2)})`}>
        <Model cam={local} parts={parts} axis={model.axis} pose={{lean: -lean, steer}} uid={uid} />
        {sample.brakeLight ? (
          <g>
            <defs><radialGradient id={`${uid}bl`}><stop offset="0" stopColor="#FF3A28" stopOpacity={0.95} /><stop offset="0.35" stopColor="#FF2A1A" stopOpacity={0.5} /><stop offset="1" stopColor="#FF2A1A" stopOpacity={0} /></radialGradient></defs>
            <circle cx={lamp[0]} cy={lamp[1]} r={26} fill={`url(#${uid}bl)`} />
            <ellipse cx={lamp[0]} cy={lamp[1]} rx={6.4} ry={2.6} fill="#FFE3DC" />
          </g>
        ) : null}
      </g>
    </g>
  );
};
