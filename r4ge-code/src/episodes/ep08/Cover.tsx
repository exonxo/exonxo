import React from 'react';
import {AbsoluteFill} from 'remotion';
import {POST} from '../../brand/tokens';
import {Halftone} from '../../components/fx/BrandTexture';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {SeriesTag} from '../../components/hud/ep02/common';
import {C4, Pill, T} from '../../components/edu4/kit';
import {HomeFront} from './sets';
import {AtWindow} from './scenes/Raid';
import {Cam, FrameSvg, Stander} from './scenes/common';

const LIST = ['DUKE 390', 'DOMINAR', 'XPULSE', 'GUERRILLA 450', 'APACHE 310', 'WHITE SCRAMBLER', 'METEOR', 'PULSAR NS'];
/**
 * Reel cover (3:4 grid crop keeps y 240-1680), fifth cut: the Captain has come to your house.
 * `dark` = the other version: the dark moment with the list of names.
 */
export const Ep08Cover: React.FC<{dark?: boolean}> = ({dark}) => (
  <AbsoluteFill style={{background: POST.red, overflow: 'hidden'}}>
    <SvgDefs />
    {dark ? (
      <FrameSvg>
        <defs><radialGradient id="cvr"><stop offset="0" stopColor="#FF3A2C" /><stop offset="0.5" stopColor="#A8140E" stopOpacity={0.85} /><stop offset="1" stopColor="#1A0303" stopOpacity={0} /></radialGradient></defs>
        <rect width={1080} height={1920} fill="#08070A" /><ellipse cx={540} cy={1230} rx={640} ry={640} fill="url(#cvr)" />
        {[150, 930].flatMap((x, c) => LIST.slice(0, 3).map((_, i) => <T key={`${c}${i}`} x={x} y={800 + i * 100} t={LIST[(i + c * 3) % LIST.length]} size={34} face="head" maxW={270} fill="#FF8A7E" rc={`cl-${c}${i}`} />))}
        <Stander who="CAPTAIN" f={0} x={540} y={2440} s={9.4} a={{pose: 'idle', pitch: 0.3, tilt: 6, tic: false}} />
      </FrameSvg>
    ) : (
      <AbsoluteFill>
        <Cam s={1.42} fx={290} fy={805} x={20} y={245}><HomeFront f={0}><AtWindow f={0} open={1} /></HomeFront></Cam>
        <FrameSvg><Stander who="CAPTAIN" f={0} x={742} y={2330} s={8.3} a={{pose: 'handsOnHips', pitch: 0.18, tilt: 3, turn: -0.12, tic: false}} /></FrameSvg>
      </AbsoluteFill>
    )}
    <AbsoluteFill style={{height: 690, background: POST.red}}><Halftone pitch={14} at="100% 0%" reach="120% 70%" /></AbsoluteFill>
    <FrameSvg>
      <rect x={0} y={684} width={1080} height={12} fill={POST.ink} />
      <T x={64} y={446} t="100% COMING," size={140} face="head" anchor="start" maxW={952} fill={POST.ink} rc="cv-1" />
      <T x={64} y={584} t="BRO." size={140} face="head" anchor="start" maxW={952} fill="#FFFFFF" rc="cv-2" />
      <Pill x={540} y={1600} t={dark ? 'NAME ON THE LIST?' : 'WE KNOW YOUR ADDRESS.'} size={dark ? 60 : 52} face="head" bg={C4.ink} rc="cv-3" />
    </FrameSvg>
    <div style={{position: 'absolute', top: 278, left: 64}}><SeriesTag ep="EP. 08" ink={POST.ink} wordmark="white" size={40} /></div>
  </AbsoluteFill>
);
