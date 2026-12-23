import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {KineticCaptions} from '../../components/hud/KineticCaptions';
import {CAPTION_WORDS} from './captions';
import {SCENES} from './timeline';
import {ArrivalScene, ConnectionScene, ExpertScene, MeetScene} from './scenes/Meetup';

/**
 * Preview of scenes 1b to 4 on the episode's own clock (frame = episode frame), with the burned-in captions where the
 * episode wrapper draws them, so a still shows what the caption band covers. Composition id: Ep09Meetup.
 */
const PARTS = [['meet', MeetScene], ['arrival', ArrivalScene], ['connection', ConnectionScene], ['expert', ExpertScene]] as const;
const Ep09Meetup: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#161516'}}>
      <SvgDefs />
      {PARTS.map(([k, C]) => <Sequence key={k} name={k} from={SCENES[k].from} durationInFrames={SCENES[k].dur}><C /></Sequence>)}
      <KineticCaptions frame={f} words={CAPTION_WORDS} y={1440} />
    </AbsoluteFill>
  );
};
export default Ep09Meetup;
