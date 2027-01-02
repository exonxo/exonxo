import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Grain} from '../../components/fx/Grain';
import {Vignette} from '../../components/fx/Vignette';
import {KineticCaptions} from '../../components/hud/KineticCaptions';
import {TitleCard3} from '../../components/hud/ep03/TitleCard3';
import {EndCard3} from '../../components/hud/ep03/EndCard3';
import {CAPTION_WORDS} from './captions';
import {B, SCENES} from './timeline';
import {END, END_BEATS, TITLE} from './cues';
import {TrailFreeze} from './scenes/S8Trail';

export const CAPTION_Y = 1340;

export const Ep03Overlays: React.FC<{captions: boolean; grain: boolean}> = ({captions, grain}) => {
  const f = useCurrentFrame();
  const inEnd = f >= END.card;
  // the cone joke's last caption must not hang over Plan's demonstration turn
  const turn = SCENES.drill2.from + B.drill2.planTurn.from;
  const afterCone = f >= turn && f < turn + B.drill2.planTurn.len;
  return (
    <>
      <Vignette strength={0.3} inner={0.62} />
      {f >= TITLE.at && f < TITLE.out + 12 && <TitleCard3 frame={f - TITLE.at} outAt={TITLE.out - TITLE.at} />}
      {captions && !inEnd && !afterCone && <KineticCaptions frame={f} words={CAPTION_WORDS} y={CAPTION_Y} />}
      {inEnd && (
        <EndCard3
          frame={f - END.card}
          beats={END_BEATS}
          backdropHard
          backdrop={
            <AbsoluteFill>
              <TrailFreeze />
              <AbsoluteFill style={{background: `rgba(22,21,22,${(0.62 * Math.min(1, (f - END.card) / 8)).toFixed(3)})`}} />
            </AbsoluteFill>
          }
        />
      )}
      {grain && <Grain frame={f} opacity={0.02} rate={2} />}
    </>
  );
};
