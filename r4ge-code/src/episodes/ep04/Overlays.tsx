import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Grain} from '../../components/fx/Grain';
import {Vignette} from '../../components/fx/Vignette';
import {KineticCaptions} from '../../components/hud/KineticCaptions';
import {TitleCard3} from '../../components/hud/ep03/TitleCard3';
import {EndCard3} from '../../components/hud/ep03/EndCard3';
import {CAPTION_WORDS} from './captions';
import {END, END_BEATS, TITLE} from './cues';
import {PR, PracticeTalk} from './scenes/S8Practice';

export const CAPTION_Y = 1340;

export const Ep04Overlays: React.FC<{captions: boolean; grain: boolean}> = ({captions, grain}) => {
  const f = useCurrentFrame();
  const inEnd = f >= END.card;
  const title = f >= TITLE.at && f < TITLE.out + 12;
  return (
    <>
      <Vignette strength={0.22} inner={0.66} />
      {title && <TitleCard3 frame={f - TITLE.at} hitAt={TITLE.hit - TITLE.at} subAt={TITLE.sub - TITLE.at} tagAt={TITLE.sub - TITLE.at + 7} outAt={TITLE.out - TITLE.at} title="EMERGENCY BRAKING" hero="101" sub="CAN YOU STOP?" ep="EP. 04" />}
      {captions && !inEnd && <KineticCaptions frame={f} words={CAPTION_WORDS} y={CAPTION_Y} />}
      {inEnd && (
        <EndCard3 frame={f - END.card} beats={END_BEATS} backdropHard backdrop={
          <AbsoluteFill>
            <PracticeTalk f={PR.FREEZE} />
            <AbsoluteFill style={{background: `rgba(22,21,22,${(0.66 * Math.min(1, (f - END.card) / 8)).toFixed(3)})`}} />
          </AbsoluteFill>
        } />
      )}
      {grain && <Grain frame={f} opacity={0.02} rate={2} />}
    </>
  );
};
