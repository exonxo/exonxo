import React from 'react';
import {AbsoluteFill} from 'remotion';
import {POST} from '../../brand/tokens';
import {RiderFront} from '../../components/characters';
import {RUN_LATIF_BAD} from '../../components/corner/motion';
import {ChaseShot} from '../../components/corner/road';
import {C4, Pill, T} from '../../components/edu4/kit';
import {Halftone} from '../../components/fx/BrandTexture';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {SeriesTag} from '../../components/hud/ep02/common';
import {OPEN} from './beats';
import {Focus, FrameSvg, Place} from '../ep09/scenes/common';
import {LOOK9} from '../ep09/cast';

/** Reel cover (feed keeps y 285..1635, grid the centre 3:4): the hook's own shot, Latif running wide into the other lane, and the Captain who has seen it before. */
export const Ep06Cover: React.FC = () => (
  <AbsoluteFill style={{background: POST.red, overflow: 'hidden'}}>
    <SvgDefs />
    <AbsoluteFill>
      <Focus s={1.2} px={470} py={960} cy={1035}><ChaseShot who="LATIF" run={RUN_LATIF_BAD} frame={OPEN.FREEZE} projected="wide" projectSeconds={4} reveal={1} /></Focus>
    </AbsoluteFill>
    <FrameSvg>
      <Place x={850} y={2085} s={4.5}><RiderFront look={LOOK9.CAPTAIN} frame={40} pose="crossed" headTurn={-0.3} tic={false} contactShadow={false} /></Place>
    </FrameSvg>
    <AbsoluteFill style={{height: 690, background: POST.red}}><Halftone pitch={14} at="100% 0%" reach="120% 70%" /></AbsoluteFill>
    <FrameSvg>
      <rect x={0} y={684} width={1080} height={12} fill={POST.ink} />
      <T x={64} y={478} t="WHY" size={142} face="head" anchor="start" fill={POST.ink} rc="c6-1" /><T x={990} y={478} t="YOU" size={142} face="head" anchor="end" fill={POST.ink} rc="c6-1b" />
      <T x={64} y={618} t="RUN WIDE" size={170} face="head" anchor="start" maxW={952} fill="#FFFFFF" rc="c6-2" />
      <Pill x={358} y={1596} t="CORNERING 101" size={50} face="head" bg={C4.ink} rc="c6-3" />
    </FrameSvg>
    <div style={{position: 'absolute', top: 300, left: 64}}><SeriesTag ep="EP. 06" ink={POST.ink} wordmark="white" size={40} /></div>
  </AbsoluteFill>
);
