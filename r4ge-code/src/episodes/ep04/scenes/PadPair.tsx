import React from 'react';
import {AbsoluteFill} from 'remotion';
import {RiderFront, type ArmPose} from '../../../components/characters';
import type {Mood} from '../../../components/characters/looks';
import type {EmoteKind} from '../../../components/characters/v3/Emote';
import {PracticeLane} from '../../../components/env/ep03/PracticeLane';
import {MotoRider} from '../../../components/moto';
import {Cam, LOOK, Place} from './common';

export type Act = {pose: ArmPose; poseFrom?: ArmPose; mix?: number; turn?: number; pitch?: number; tilt?: number; shrug?: number; mood?: Mood; emote?: {kind: EmoteKind; at: number; dur?: number; side?: -1 | 0 | 1; size?: number}};
/** Both riders beside their own bikes on the closed training pad (the talk set of Ep04). */
export const PAIR = {chapX: 318, capX: 742, y: 1312, s: 2.5};
export const PadPair: React.FC<{f: number; chap: Act; cap: Act; cam: {s: number; fx: number; fy: number}}> = ({f, chap, cap, cam}) => {
  const fig = (who: 'CHAPRII' | 'CAPTAIN', x: number, a: Act, df: number) => (
    <Place x={x} y={PAIR.y} s={PAIR.s}>
      <RiderFront look={LOOK[who]} frame={f + df} pose={a.pose} poseFrom={a.poseFrom} poseMix={a.mix} headTurn={a.turn ?? 0} headPitch={a.pitch ?? 0} headTilt={a.tilt ?? 0} shrug={a.shrug ?? 0} mood={a.mood} emote={a.emote} />
    </Place>
  );
  return (
    <AbsoluteFill>
      <Cam {...cam}>
        <PracticeLane frame={f} surface="asphalt" scroll={300} cones={[{x: 320, row: 'far'}, {x: 860, row: 'far'}, {x: 1400, row: 'far'}]}>
          <Place x={16} y={1262} s={2.15}><MotoRider variant="r15" look={null} frame={f} speed={0} headlight={false} /></Place>
          <Place x={1064} y={1262} s={2.15} flip><MotoRider variant="ronin" look={null} frame={f} speed={0} headlight={false} /></Place>
          {fig('CHAPRII', PAIR.chapX, chap, 0)}
          {fig('CAPTAIN', PAIR.capX, cap, 9)}
        </PracticeLane>
      </Cam>
    </AbsoluteFill>
  );
};
