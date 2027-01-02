import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {RiderPOV} from '../../../episodes/short01/scenes/pov';

import {BikeView, BIKE_VIEWS, BikeViewProps, ViewBike} from '../views/BikeView';
import {Cockpit, CockpitProps} from '../cockpit';
import {RiderRear, RearBike} from '../../signals/RiderRear';
import {CREATOR, HUNTER, LATIF, NOMAD, PLAN} from '../../characters/looks';
import type {RiderLook} from '../../characters/looks';
import {newbiePreviews} from './newbie';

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

/** rider's view over a plain backdrop, instruments busy */
const cockpit = (bike: ViewBike, p: CockpitProps = {}): React.FC => () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{background: '#8C9097'}}><svg width={1080} height={1920} viewBox="0 0 1080 1920"><rect width={1080} height={1000} fill="#B9D3E8" /><Cockpit bike={bike} frame={f} {...p} /></svg></AbsoluteFill>;
};
/** the hand-signal rig: riding, signalling stop, and the bike alone */
const rear = (bike: RearBike, look: RiderLook): React.FC => () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#C9CDD3'}}><svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <g transform="translate(300 760) scale(3.4)"><RiderRear frame={f} pose="grip" look={look} bike={bike} /></g>
      <g transform="translate(780 760) scale(3.4)"><RiderRear frame={f} pose="stopFist" look={look} bike={bike} view="rear" brake /></g>
      <g transform="translate(300 1560) scale(3.4)"><RiderRear frame={f} pose="slowDown" look={look} bike={bike} /></g>
      <g transform="translate(780 1560) scale(3.4)"><RiderRear frame={f} pose="grip" look={look} bike={bike} rider={false} brake /></g>
    </svg></AbsoluteFill>
  );
};
const BUSY: CockpitProps = {brakeSqueeze: 1, clutchPull: 0.6, speed: 104, indicator: 'hazard', highBeam: true, abs: true, neutral: true, fuel: 0.1, steer: 6};

export const previews: {id: string; component: React.FC; durationInFrames: number}[] = [
  {id: 'views-ronin', component: grid('ronin'), durationInFrames: 1},
  {id: 'views-r15', component: grid('r15'), durationInFrames: 1},
  {id: 'views-ronin-pose', component: grid('ronin', {steer: 22, lean: 9, headlight: false, brakeLight: true, indicator: 'left'}), durationInFrames: 1},
  {id: 'views-r15-pose', component: grid('r15', {steer: -20, lean: -14, headlight: false, brakeLight: true, indicator: 'right'}), durationInFrames: 1},
  {id: 'big-ronin-34', component: big('ronin', 'front34', 6), durationInFrames: 1},
  {id: 'big-r15-34', component: big('r15', 'front34', 6), durationInFrames: 1},
  {id: 'big-ronin-f', component: big('ronin', 'front', 9), durationInFrames: 1},
  {id: 'big-r15-f', component: big('r15', 'front', 9), durationInFrames: 1},
  {id: 'views-cb350rs', component: grid('cb350rs'), durationInFrames: 1},
  {id: 'views-cb350rs-pose', component: grid('cb350rs', {steer: 22, lean: 9, headlight: false, brakeLight: true, indicator: 'left'}), durationInFrames: 1},
  {id: 'cockpit-cb350rs', component: cockpit('cb350rs'), durationInFrames: 60},
  {id: 'cockpit-cb350rs-busy', component: cockpit('cb350rs', BUSY), durationInFrames: 60},
  {id: 'rear-cb350rs', component: rear('cb350rs', LATIF), durationInFrames: 60},
  {id: 'rear-classic', component: rear('classic', PLAN), durationInFrames: 60},
  {id: 'rear-himalayan', component: rear('himalayan', CREATOR), durationInFrames: 60},
  {id: 'rear-xpulse210', component: rear('xpulse210', NOMAD), durationInFrames: 60},
  {id: 'cockpit-classic-busy', component: cockpit('classic', BUSY), durationInFrames: 60},
  {id: 'cockpit-himalayan-busy', component: cockpit('himalayan', BUSY), durationInFrames: 60},
  {id: 'cockpit-xpulse210-busy', component: cockpit('xpulse210', BUSY), durationInFrames: 60},
  {id: 'views-hunter350', component: grid('hunter350'), durationInFrames: 1},
  {id: 'views-hunter350-pose', component: grid('hunter350', {steer: 22, lean: 9, headlight: false, brakeLight: true, indicator: 'left'}), durationInFrames: 1},
  {id: 'cockpit-hunter350-busy', component: cockpit('hunter350', BUSY), durationInFrames: 60},
  {id: 'rear-hunter350', component: rear('hunter350', HUNTER), durationInFrames: 60},
  ...newbiePreviews,
  {id: 'cockpit-r15', component: pov({}), durationInFrames: 60},
  {id: 'cockpit-ronin', component: pov({bike: 'ronin'}), durationInFrames: 60},
  {id: 'cockpit-r15-busy', component: pov({brakeSqueeze: 1, clutchPull: 1, speed: 88, rpm: 11400, indicator: 'left', highBeam: true, abs: true, neutral: true, fuel: 0.1, steer: 6}), durationInFrames: 60},
  {id: 'cockpit-ronin-busy', component: pov({bike: 'ronin', brakeSqueeze: 0.25, clutchPull: 0.6, speed: 0, indicator: 'hazard', highBeam: true, abs: true, fuel: 0.1, phone: true, steer: -5}), durationInFrames: 60},
];
