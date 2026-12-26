import React from 'react';
import {AbsoluteFill, Composition, registerRoot} from 'remotion';
import {ensureFonts} from '../../../brand/fonts';
import {SvgDefs} from '../../../components/fx/SvgDefs';
import {HUNTER} from '../../../components/characters/looks';
import {LoadedHunter} from '../kit/luggage';

/** Check sheet for the shared luggage: ENTRY=src/episodes/ep10/dev/kit.entry.tsx SLIM=1 OUT=out/frames/ep10-kit node scripts/stills.mjs Dev a:0 */
ensureFonts();
const Dev: React.FC = () => (
  <AbsoluteFill style={{background: '#E9E4DA'}}>
    <SvgDefs />
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <g transform="translate(330 760) scale(4.6)"><LoadedHunter look={null} frame={0} /></g>
      <g transform="translate(330 1560) scale(4.6)"><LoadedHunter look={HUNTER} frame={12} speed={60} /></g>
    </svg>
  </AbsoluteFill>
);
registerRoot(() => <Composition id="Dev" component={Dev} durationInFrames={30} fps={30} width={1080} height={1920} />);
