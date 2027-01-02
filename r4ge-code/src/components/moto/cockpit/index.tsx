import React from 'react';
import {CrewCockpit} from './CrewCockpit';
import {R15Cockpit} from './R15Cockpit';
import {RoninCockpit} from './RoninCockpit';
import {resolve} from './shared';
import type {CockpitBike, CockpitProps} from './types';

export type {CockpitBike, CockpitProps} from './types';
export {defaultGear, defaultRpm} from './types';

/** Rider's-view cockpit in 1080 × 1920 frame coordinates. Returns a <g>: put it in the frame's SVG over the road. */
export const Cockpit: React.FC<CockpitProps & {bike?: CockpitBike; /** r15 only: 'greypink' | 'pink' = the custom R15 (default: the black bike) */ livery?: string}> = ({bike = 'r15', livery, ...p}) => {
  const v = resolve(bike, p);
  return bike === 'ronin' ? <RoninCockpit v={v} /> : bike === 'r15' ? <R15Cockpit v={v} livery={livery} /> : <CrewCockpit bike={bike} v={v} />;
};
