import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {RIDE, MusicShot, RideShot, STOP_CUES, StopShot} from '../kit/ride/shots';
import {CheckpointTalk, TALK} from '../kit/ride/talk';
import {FictionalTag} from '../kit/Tag';
import {B, lWordOf} from '../timeline';

const b = B.earlier, w = (id: string, t: string) => lWordOf('earlier', id, t);
/** Sounds this scene asks for, LOCAL frames; `kind` is mapped to a file in ../sound.ts. */
export const CUES: {at: number; kind: string}[] = [
  {at: 0, kind: 'whoosh'}, {at: 0, kind: 'ride_by'}, {at: 0, kind: 'helmet_music'},
  {at: w('e12_c1_ahead', 'TRAFFIC'), kind: 'radio'}, {at: w('e12_c1_ahead', 'SLOW'), kind: 'radio'},
  {at: b.stop.from + 4, kind: 'whistle'}, {at: STOP_CUES.notice, kind: 'music_stop'}, {at: STOP_CUES.brake, kind: 'brake'}, {at: STOP_CUES.halt, kind: 'feet_down'},
  {at: TALK.unit, kind: 'tick'},
];

/** SCENE 3, a few minutes earlier: the ride, the signal R15 Guy misses, and the talk at the checkpoint. */
export const EarlierScene: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#92C7EC'}}>
      {f < RIDE.music ? <RideShot f={f} /> : f < RIDE.stop ? <MusicShot f={f} /> : f < RIDE.stage ? <StopShot f={f} /> : <CheckpointTalk f={f} />}
      <FictionalTag />
    </AbsoluteFill>
  );
};
