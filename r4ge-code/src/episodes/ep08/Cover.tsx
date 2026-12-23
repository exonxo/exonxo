import React from 'react';
import {AbsoluteFill} from 'remotion';
import {POST} from '../../brand/tokens';
import {Halftone} from '../../components/fx/BrandTexture';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {SeriesTag} from '../../components/hud/ep02/common';
import {C4, Pill, T} from '../../components/edu4/kit';
import {Crew} from './scenes/Meet';
import {Focus, FrameSvg} from './scenes/common';

/** Reel cover (3:4 grid crop keeps y 240-1680): two riders at an empty meetup point, one checking his watch. */
export const Ep08Cover: React.FC = () => (
  <AbsoluteFill style={{background: POST.red, overflow: 'hidden'}}>
    <SvgDefs />
    <AbsoluteFill style={{top: 300}}>
      <Focus s={1.5} px={700} py={1300} cy={900}>
        <Crew f={40} who={['CAPTAIN', 'PLAN']} bikes={['CAPTAIN', 'PLAN']} acts={{CAPTAIN: {pose: 'watch', pitch: 0.5, tic: false}, PLAN: {pose: 'crossed', turn: 0.2, tic: false, emote: {kind: 'anger', at: 0, dur: 90, size: 1}}}} />
      </Focus>
    </AbsoluteFill>
    <AbsoluteFill style={{height: 690, background: POST.red}}><Halftone pitch={14} at="100% 0%" reach="120% 70%" /></AbsoluteFill>
    <FrameSvg>
      <rect x={0} y={684} width={1080} height={12} fill={POST.ink} />
      <T x={64} y={452} t="100% COMING," size={140} face="head" anchor="start" maxW={952} fill={POST.ink} rc="cv-1" />
      <T x={64} y={562} t="BRO." size={140} face="head" anchor="start" maxW={952} fill="#FFFFFF" rc="cv-2" />
      <Pill x={540} y={1612} t="25 CONFIRMED. 5 ARRIVED." size={46} face="head" bg={C4.ink} rc="cv-3" />
    </FrameSvg>
    <div style={{position: 'absolute', top: 278, left: 64}}><SeriesTag ep="EP. 08" ink={POST.ink} wordmark="white" size={40} /></div>
  </AbsoluteFill>
);
