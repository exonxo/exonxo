import React from 'react';
import {AbsoluteFill} from 'remotion';
import {POST} from '../../brand/tokens';
import {Halftone} from '../../components/fx/BrandTexture';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {SeriesTag} from '../../components/hud/ep02/common';
import {T} from '../../components/edu4/kit';
import {RiderPOV} from './scenes/pov';

/** Reel cover: the hook's view with the promise (3:4 grid crop keeps y 240-1680). */
export const Short01Cover: React.FC = () => (
  <AbsoluteFill style={{background: POST.red, overflow: 'hidden'}}>
    <SvgDefs />
    <AbsoluteFill style={{transform: 'translateY(110px)'}}><RiderPOV f={3} dist={0} gap={640} brake={1} focus={0.35} /></AbsoluteFill>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 740, background: POST.red, borderBottom: `14px solid ${POST.ink}`, overflow: 'hidden'}}><Halftone pitch={14} at="100% 0%" reach="120% 90%" /></div>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
      <T x={64} y={474} t="1 SECOND" size={190} face="head" anchor="start" maxW={952} fill={POST.ink} rc="cv-1" />
      <T x={64} y={636} t="= 17 METRES" size={190} face="head" anchor="start" maxW={952} fill="#FFFFFF" rc="cv-2" />
      <T x={64} y={704} t="Still checking your phone at 60?" size={46} anchor="start" maxW={952} fill={POST.ink} rc="cv-3" />
    </svg>
    <div style={{position: 'absolute', top: 268, left: 64}}><SeriesTag ink={POST.ink} wordmark="white" size={40} ep="" /></div>
  </AbsoluteFill>
);
