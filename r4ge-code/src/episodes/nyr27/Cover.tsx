import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {RIDE} from './constants';
import {Dawn, Title} from './scenes/Cards';
import {Txt, widthOf} from './kit/type';

/** Cover: the name of the ride and its day over the sunrise road; everything inside the 3:4 crop of the grid. */
export const Cover: React.FC = () => {
  const s = 118, w = widthOf(RIDE.dayShort, 'head', s) + 90;
  return (
    <AbsoluteFill>
      <SvgDefs />
      <Dawn f={96} far={false} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <Title y={440} />
        <rect x={540 - w / 2} y={1420} width={w} height={170} rx={24} fill="#FFBE32" />
        <Txt x={540} y={1420 + 127} t={RIDE.dayShort} size={s} fill="#12141C" rc="cover-day" />
      </svg>
    </AbsoluteFill>
  );
};
