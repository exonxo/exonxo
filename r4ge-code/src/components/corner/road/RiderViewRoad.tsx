import React from 'react';
import {AbsoluteFill} from 'remotion';
import {sampleRun} from '../motion';
import type {RunDef} from '../motion';
import {cameraRider} from './cameraA';
import {RoadScene} from './RoadScene';

/** The road from the rider's own eyes (shot 4.1), panning with his helmet. No bike drawn: overlay the cockpit yourself. */
export const RiderViewRoad: React.FC<{run: RunDef; frame: number; children?: React.ReactNode}> = ({run, frame, children}) => (
  <AbsoluteFill>
    <RoadScene cam={cameraRider(sampleRun(run, frame))}>{children}</RoadScene>
  </AbsoluteFill>
);
