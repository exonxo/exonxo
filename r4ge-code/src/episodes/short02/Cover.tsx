import React from 'react';
import {AbsoluteFill} from 'remotion';
import {POST} from '../../brand/tokens';
import {Halftone} from '../../components/fx/BrandTexture';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {SeriesTag} from '../../components/hud/ep02/common';
import {BrakeLeverCloseup} from '../../components/edu4/Closeups';
import {C4, T} from '../../components/edu4/kit';
import {Inset} from '../ep03b/scenes/b_insets';
import {RiderPOV} from '../short01/scenes/pov';
import {LOOK} from './scenes/common';

/** Reel cover (3:4 grid crop keeps y 240-1680). */
export const Short02Cover: React.FC = () => (
  <AbsoluteFill style={{background: POST.red, overflow: 'hidden'}}>
    <SvgDefs />
    <AbsoluteFill style={{transform: 'translateY(110px)'}}><RiderPOV f={3} dist={0} gap={560} brake={1} focus={0} phone={false} /></AbsoluteFill>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 740, background: POST.red, borderBottom: `14px solid ${POST.ink}`, overflow: 'hidden'}}><Halftone pitch={14} at="100% 0%" reach="120% 90%" /></div>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
      <T x={64} y={474} t="STOP FAST." size={190} face="head" anchor="start" maxW={952} fill={POST.ink} rc="cv-1" />
      <T x={64} y={626} t="DON'T CRASH." size={190} face="head" anchor="start" maxW={952} fill="#FFFFFF" rc="cv-2" />
      <T x={64} y={704} t="Would you grab the front brake?" size={46} anchor="start" maxW={952} fill={POST.ink} rc="cv-3" />
      <Inset cx={812} cy={1000} r={206} k={1} rim={C4.red}><BrakeLeverCloseup look={LOOK.CHAPRII} throttle={0} reach={1} squeeze={1} hot dial={false} /></Inset>
    </svg>
    <div style={{position: 'absolute', top: 268, left: 64}}><SeriesTag ink={POST.ink} wordmark="white" size={40} ep="" /></div>
  </AbsoluteFill>
);
