import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CAPTAIN, CHAPRII, CREATOR, LATIF, NOMAD, PLAN} from '../components/characters/looks';
import {FRONT, RiderFront} from '../components/characters/RiderFront';
import {EMOTE_KINDS, Emote} from '../components/characters/v3/Emote';

const LOOKS = [PLAN, CREATOR, CAPTAIN, LATIF, CHAPRII, NOMAD];
const Sheet: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#5B9BE0, #C49A6C)'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {EMOTE_KINDS.map((k, i) => {
          const col = i % 3;
          const row = Math.floor(i / 3);
          const x = 190 + col * 350;
          const y = 520 + row * 440;
          return (
            <g key={k} transform={`translate(${x} ${y}) scale(1.9)`}>
              <RiderFront look={LOOKS[i % LOOKS.length]} frame={f} pose="idle" />
              <Emote kind={k} frame={f} at={4} dur={200} x={0} y={FRONT.helmetTop - 4} side={1} size={1.25} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
export const previews = [{id: 'sheet', component: Sheet, durationInFrames: 120}];
