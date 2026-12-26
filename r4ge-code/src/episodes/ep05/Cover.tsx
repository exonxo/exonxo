import React from 'react';
import {AbsoluteFill} from 'remotion';
import {POST} from '../../brand/tokens';
import {Halftone, WordmarkWall} from '../../components/fx/BrandTexture';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {SeriesTag} from '../../components/hud/ep02/common';
import {C4, T} from '../../components/edu4/kit';
import {DT, EngineCutaway} from '../../components/edu5/DrivetrainCutaway';
import {Tachometer} from '../../components/edu5/instruments';
import {RigBike, rigPt} from '../ep03b/scenes/b_rig';
import {Place} from './scenes/common';

/** Reel cover (3:4 grid crop keeps y 240-1680): the Ronin, its engine cut open, and a tachometer on target. */
export const Ep05Cover: React.FC = () => {
  const x = 214;
  const y = 1520;
  const s = 4.3;
  const eng = rigPt('ronin', x, y, s, [70, -36], 0);
  const c: [number, number] = [290, 866];
  const R = 196;
  const z = 0.66;
  return (
    <AbsoluteFill style={{background: POST.red, overflow: 'hidden'}}>
      <SvgDefs />
      <Halftone pitch={14} at="100% 0%" reach="120% 70%" />
      <AbsoluteFill style={{top: 1350, height: 570, background: POST.charcoal, overflow: 'hidden'}}><WordmarkWall /></AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
        <T x={64} y={414} t="ENGINE BRAKING" size={140} face="head" anchor="start" maxW={952} fill={POST.ink} rc="cv-1" />
        <T x={64} y={518} t="& REV MATCHING" size={140} face="head" anchor="start" maxW={952} fill="#FFFFFF" rc="cv-2" />
        <g transform="rotate(-2 540 600)">
          <rect x={64} y={560} width={952} height={88} fill={POST.ink} />
          <T x={540} y={623} t="Why your downshifts feel jerky." size={54} fill="#FFFFFF" maxW={900} rc="cv-3" />
        </g>
        <rect x={0} y={y} width={1080} height={10} fill="#F4F1EA" />
        <Place x={x} y={y} s={s}><RigBike variant="ronin" look={null} frame={0} distCm={40} dive={0} load={0} /></Place>
        <path d={`M ${c[0] + 60} ${c[1] + 200} L ${eng[0]} ${eng[1]}`} stroke={POST.ink} strokeWidth={16} />
        <path d={`M ${c[0] + 60} ${c[1] + 200} L ${eng[0]} ${eng[1]}`} stroke="#FFFFFF" strokeWidth={8} />
        <circle cx={eng[0]} cy={eng[1]} r={16} fill="#FFFFFF" stroke={POST.ink} strokeWidth={6} />
        <clipPath id="cv5"><circle cx={c[0]} cy={c[1]} r={R} /></clipPath>
        <circle cx={c[0]} cy={c[1]} r={R + 16} fill={POST.ink} />
        <circle cx={c[0]} cy={c[1]} r={R} fill="#F1EDE4" />
        <g clipPath="url(#cv5)"><g transform={`translate(${c[0]} ${c[1]}) scale(${z}) translate(${-(DT.crank[0] - 84)} -845)`}><EngineCutaway f={0} crankA={52} wheelA={8} open={0.35} air={20} clutch={0} fire={0.9} vacuum={0} flow={{dir: 1, k: 0, phase: 0}} labels={0} ghost={0} /></g></g>
        <circle cx={c[0]} cy={c[1]} r={R} fill="none" stroke="#FFFFFF" strokeWidth={8} />
        <Tachometer cx={830} cy={846} r={150} rpm={4000} target={4000} tone={C4.good} rc="cv-t" />
      </svg>
      <div style={{position: 'absolute', top: 268, left: 64}}><SeriesTag ep="EP. 05" ink={POST.ink} wordmark="white" size={40} /></div>
    </AbsoluteFill>
  );
};
