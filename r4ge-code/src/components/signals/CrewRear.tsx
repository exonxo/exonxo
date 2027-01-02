import React from 'react';
import {BIKE} from '../moto/geometry';
import {useSafeId} from '../moto/ink';
import {BIKE_MODELS, ViewBike} from '../moto/views/BikeView';
import {Model} from '../moto/views/Model';
import {Cam, V, smoothClosed} from './cam';

/**
 * Any crew bike seen from behind through a `Cam`, drawn from its solid model (moto/views/*3d.tsx), with the same
 * layering contract as RoninRear / R15Rear so RiderRear can interleave the rider:
 *   CrewFar part 'front' | 'mid' | 'rear'  – everything farther away than the rider's back
 *   CrewNear                               – the tail in front of the rider (lamp, fender, indicators, blank plate)
 */
export type CrewRearProps = {bike: ViewBike; c: Cam; brake?: boolean; bob?: number};

export const CrewFar: React.FC<CrewRearProps & {part: 'front' | 'mid' | 'rear'}> = ({bike, c, part, bob = 0}) => (
  <Model cam={c} parts={BIKE_MODELS[bike].parts({headlight: false})} axis={BIKE_MODELS[bike].axis} pose={{bob}} seg={part} uid={useSafeId()} />
);

export const CrewNear: React.FC<CrewRearProps> = ({bike, c, brake = false, bob = 0}) => (
  <Model cam={c} parts={BIKE_MODELS[bike].parts({headlight: false, brake})} axis={BIKE_MODELS[bike].axis} pose={{bob}} seg="near" uid={useSafeId()} />
);

/** Flat ground shadow under the bike (no blur). */
export const CrewShadow: React.FC<{bike: ViewBike; c: Cam; o?: number}> = ({bike, c, o = 0.2}) => {
  const wb = BIKE[bike].wheelbase;
  const pts: V[] = [];
  for (let i = 0; i < 40; i++) {
    const t = (i / 40) * Math.PI * 2;
    pts.push(c.p([-4 + 24 * Math.cos(t), 0, wb * 0.46 + wb * 0.62 * Math.sin(t)]));
  }
  return <path d={smoothClosed(pts)} fill="#000" opacity={o} />;
};
