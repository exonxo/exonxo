import React from 'react';
import {Cam, makeCam, P3, V} from '../../signals/cam';
import {smoothClosed} from '../../signals/cam';
import {BIKE} from '../geometry';
import {useSafeId} from '../ink';
import {Model, Seg} from './Model';
import {RONIN_AXIS, roninParts} from './ronin3d';
import {R15_AXIS, r15Parts} from './r153d';
import {CB350_AXIS, cb350rsParts} from './cb350rs3d';
import {CLASSIC_AXIS, classicParts} from './classic3d';
import {HIMALAYAN_AXIS, himalayanParts} from './himalayan3d';
import {XPULSE_AXIS, xpulseParts} from './xpulse3d';
import {HUNTER_AXIS, hunterParts} from './hunter3d';
import {N160_AXIS, n160Parts} from './n1603d';
import type {BikeLights} from './ronin3d';
import type {Part, SteerAxis} from './Model';

export type ViewBike = 'ronin' | 'r15' | 'cb350rs' | 'classic' | 'himalayan' | 'xpulse210' | 'hunter350';
/** the solid model of each bike: its parts and the steering axis */
export const BIKE_MODELS: Record<ViewBike | 'n160', {parts: (l?: BikeLights) => Part[]; axis: SteerAxis}> = {
  ronin: {parts: roninParts, axis: RONIN_AXIS},
  r15: {parts: r15Parts, axis: R15_AXIS},
  cb350rs: {parts: cb350rsParts, axis: CB350_AXIS},
  classic: {parts: classicParts, axis: CLASSIC_AXIS},
  himalayan: {parts: himalayanParts, axis: HIMALAYAN_AXIS},
  xpulse210: {parts: xpulseParts, axis: XPULSE_AXIS},
  hunter350: {parts: hunterParts, axis: HUNTER_AXIS},
  n160: {parts: n160Parts, axis: N160_AXIS}, // road scenes only: no side drawing or sheet yet
};
export const BIKE_VIEWS = {
  front: {yaw: 180, pitch: 5},
  front34: {yaw: 217, pitch: 8},
  front34Left: {yaw: 143, pitch: 8},
  rear34: {yaw: -32, pitch: 9},
  rear: {yaw: 0, pitch: 6},
} as const;

export type BikeViewProps = {
  variant: ViewBike;
  /** a named angle, or a free one: yaw 0 = from behind, 180 = head on, 90 = its left side, −90 (270) = its right side */
  view?: keyof typeof BIKE_VIEWS | {yaw: number; pitch: number};
  /** deg, whole bike, + = toward the rider's right */
  lean?: number;
  /** deg, handlebar and front wheel, + = rider's right */
  steer?: number;
  headlight?: boolean;
  brakeLight?: boolean;
  /** lamp lit this frame (blink it in the scene) */
  indicator?: 'left' | 'right' | null;
  /** cm, suspension, + = down */
  bob?: number;
  shadow?: boolean;
  /** draw only one layer (see RoninRear for the interleaving order) */
  seg?: Seg;
  /** bring your own camera instead of `view` */
  cam?: Cam;
  /** paint scheme, for the models that have more than one (r15: 'greypink' | 'pink'); default = the usual look */
  livery?: string;
};

const viewCam = (v: BikeViewProps['view'], variant: ViewBike): Cam => {
  const a = typeof v === 'object' ? v : BIKE_VIEWS[v ?? 'front34'];
  return makeCam(a.yaw, a.pitch, 620, [0, -62, BIKE[variant].wheelbase / 2]);
};
/** Where a point of the bike lands on screen (cm units, before the caller's scale): for callouts. */
export const bikeViewPoint = (variant: ViewBike, view: BikeViewProps['view'], q: P3): V => {
  const c = viewCam(view, variant);
  const o = c.p([0, 0, BIKE[variant].wheelbase / 2]);
  const p = c.p(q);
  return [p[0] - o[0], p[1] - o[1]];
};

/**
 * Front, front three-quarter (and any other) view of a crew bike, bike only.
 * 1 unit = 1 cm at the middle of the bike; origin = ground under the middle of the wheelbase.
 */
export const BikeView: React.FC<BikeViewProps> = ({variant, view = 'front34', lean = 0, steer = 0, headlight = true, brakeLight = false, indicator = null, bob = 0, shadow = true, seg, cam: own, livery}) => {
  const uid = useSafeId();
  const cam = own ?? viewCam(view, variant);
  const WB = BIKE[variant].wheelbase;
  const o = own ? [0, 0] : cam.p([0, 0, WB / 2]);
  const sh = (rx: number, rz: number, cz: number) => smoothClosed(Array.from({length: 40}, (_, i) => { const t = (i / 40) * Math.PI * 2; return cam.p([rx * Math.cos(t), 0, cz + rz * Math.sin(t)]); }));
  const parts = BIKE_MODELS[variant].parts(livery ? {brake: brakeLight, headlight, indicator, livery} : {brake: brakeLight, headlight, indicator});
  return (
    <g transform={`translate(${(-o[0]).toFixed(2)} ${(-o[1]).toFixed(2)})`}>
      {shadow ? (
        <g fill="#000">
          <path d={sh(30, WB * 0.72, WB / 2)} opacity={0.16} /><path d={sh(17, WB * 0.62, WB / 2)} opacity={0.2} />
          <path d={sh(9, 16, 0)} opacity={0.4} /><path d={sh(8, 15, WB)} opacity={0.4} />
        </g>
      ) : null}
      <Model cam={cam} parts={parts} axis={BIKE_MODELS[variant].axis} pose={{lean, steer, bob}} seg={seg} uid={uid} />
    </g>
  );
};
