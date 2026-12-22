import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {RiderPOV} from '../../../episodes/short01/scenes/pov';

import {BikeView, BIKE_VIEWS, BikeViewProps, ViewBike} from '../views/BikeView';

/** Dev previews of the bikes' views: compositions "dev-bikeviews-<id>". */
const pov = (p: Partial<React.ComponentProps<typeof RiderPOV>>): React.FC => () => {
  const f = useCurrentFrame();
  return <AbsoluteFill><RiderPOV f={f} dist={f * 56} gap={520} brake={0} focus={0} phone={false} {...p} /></AbsoluteFill>;
};

const grid = (variant: ViewBike, over: Partial<BikeViewProps> = {}): React.FC => () => (
  <AbsoluteFill style={{background: '#C9CDD3'}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      {([['front', 200, 700], ['front34', 640, 700], ['front34Left', 330, 1240], ['rear34', 800, 1240], ['rear', 200, 1800], [{yaw: 270, pitch: 3}, 680, 1800]] as [BikeViewProps['view'], number, number][]).map(([v, x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(3.6)`}><BikeView variant={variant} view={v} {...over} /></g>
      ))}
    </svg>
  </AbsoluteFill>
);
const big = (variant: ViewBike, view: keyof typeof BIKE_VIEWS, k = 7): React.FC => () => (
  <AbsoluteFill style={{background: '#C9CDD3'}}><svg width={1080} height={1920} viewBox="0 0 1080 1920"><g transform={`translate(540 1500) scale(${k})`}><BikeView variant={variant} view={view} /></g></svg></AbsoluteFill>
);

export const previews: {id: string; component: React.FC; durationInFrames: number}[] = [
  {id: 'views-ronin', component: grid('ronin'), durationInFrames: 1},
  {id: 'views-r15', component: grid('r15'), durationInFrames: 1},
  {id: 'views-ronin-pose', component: grid('ronin', {steer: 22, lean: 9, headlight: false, brakeLight: true, indicator: 'left'}), durationInFrames: 1},
  {id: 'views-r15-pose', component: grid('r15', {steer: -20, lean: -14, headlight: false, brakeLight: true, indicator: 'right'}), durationInFrames: 1},
  {id: 'big-ronin-34', component: big('ronin', 'front34', 6), durationInFrames: 1},
  {id: 'big-r15-34', component: big('r15', 'front34', 6), durationInFrames: 1},
  {id: 'big-ronin-f', component: big('ronin', 'front', 9), durationInFrames: 1},
  {id: 'big-r15-f', component: big('r15', 'front', 9), durationInFrames: 1},
  {id: 'cockpit-r15', component: pov({}), durationInFrames: 60},
  {id: 'cockpit-ronin', component: pov({bike: 'ronin'}), durationInFrames: 60},
  {id: 'cockpit-r15-busy', component: pov({brakeSqueeze: 1, clutchPull: 1, speed: 88, rpm: 11400, indicator: 'left', highBeam: true, abs: true, neutral: true, fuel: 0.1, steer: 6}), durationInFrames: 60},
  {id: 'cockpit-ronin-busy', component: pov({bike: 'ronin', brakeSqueeze: 0.25, clutchPull: 0.6, speed: 0, indicator: 'hazard', highBeam: true, abs: true, fuel: 0.1, phone: true, steer: -5}), durationInFrames: 60},
];
