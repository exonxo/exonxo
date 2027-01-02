import React from 'react';
import {AbsoluteFill} from 'remotion';
import {POST} from '../../brand/tokens';
import {Halftone} from '../../components/fx/BrandTexture';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {SeriesTag} from '../../components/hud/ep02/common';
import {RiderFront} from '../../components/characters';
import {GroupRoad, chaseCam} from '../../components/corner/road';
import {C4, Pill, T} from '../../components/edu4/kit';
import {FIRST, FREEZE, sampleOf, find} from './group';
import {FrameSvg, LOOK, Place, ridersAt} from './scenes/common';

/** Reel cover (3:4 grid crop keeps y 240-1680): Newbie in front of us, his group riding away without him. */
export const Ep07Cover: React.FC = () => {
  const c = FREEZE - 60;
  const cam = chaseCam(sampleOf(find(FIRST, 'CHAPRII'), c).s, {back: 24, side: 1.6, height: 4, aimAhead: 26, focal: 3700, tilt: 1});
  return (
    <AbsoluteFill style={{background: POST.red, overflow: 'hidden'}}>
      <SvgDefs />
      <AbsoluteFill style={{top: 440}}><GroupRoad cam={cam} riders={ridersAt(FIRST, c).filter((r) => r.who !== 'HUNTER' && r.who !== 'PLAN')} /></AbsoluteFill>
      <AbsoluteFill style={{height: 690, background: POST.red}}><Halftone pitch={14} at="100% 0%" reach="120% 70%" /></AbsoluteFill>
      <FrameSvg>
        <rect x={0} y={684} width={1080} height={12} fill={POST.ink} />
        <T x={64} y={452} t="THE WORST PLACE" size={140} face="head" anchor="start" maxW={952} fill={POST.ink} rc="cv-1" />
        <T x={64} y={562} t="FOR A NEW RIDER" size={140} face="head" anchor="start" maxW={952} fill="#FFFFFF" rc="cv-2" />
        <Place x={350} y={2380} s={7.9}><RiderFront look={LOOK.HUNTER} frame={12} pose="shrug" headTilt={6} energy={0} tic={false} emote={{kind: 'question', at: 0, dur: 60, size: 1}} /></Place>
        <Pill x={540} y={1612} t="WHERE DO YOU PUT YOURS?" size={46} face="head" bg={C4.ink} rc="cv-3" />
      </FrameSvg>
      <div style={{position: 'absolute', top: 278, left: 64}}><SeriesTag ep="EP. 07" ink={POST.ink} wordmark="white" size={40} /></div>
    </AbsoluteFill>
  );
};
