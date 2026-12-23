import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SCENES} from './timeline';
import {RideShots} from './scenes/Ride';
import {RideStop, ShootScene} from './scenes/Shoot';
import {bt, useSF} from './scenes/common';

/** Preview compositions for scene 6 and the stop at the end of the ride (frame 0 = the scene's first frame). */
const RideWithStop: React.FC = () => (useSF() >= bt('ride', 'stop').from ? <RideStop /> : <AbsoluteFill><RideShots /></AbsoluteFill>);
export const shootPreviews: {id: string; component: React.FC; durationInFrames: number}[] = [
  {id: 'ep09-shoot', component: ShootScene, durationInFrames: SCENES.shoot.dur},
  {id: 'ep09-ride-stop', component: RideWithStop, durationInFrames: SCENES.ride.dur},
];
