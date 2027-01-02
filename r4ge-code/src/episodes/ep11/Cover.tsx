import React from 'react';
import {AbsoluteFill} from 'remotion';
import {POST} from '../../brand/tokens';
import {ClutchLeverCloseup} from '../../components/edu4/Closeups';
import {Arrow, C4, T, faceWidth} from '../../components/edu4/kit';
import {Halftone, WordmarkWall} from '../../components/fx/BrandTexture';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {SeriesTag} from '../../components/hud/ep02/common';
import {CLUTCH_BLUE} from './kit';
import {FrameSvg, LOOK} from './scenes/common';

/**
 * Reel cover. The red band asks the question; below it the same left hand (Episode 4's close-up) twice, split down the
 * middle: the lever pulled to the grip, and the lever let out with the hand closed on the grip. Both halves are the same
 * size and both words the same height: the cover asks, it does not answer. The slanted white bar is Episode 4's, the
 * episode this one follows up. Grid crop y 240 to 1680, feed crop y 285 to 1635: all type is inside both.
 */
const TOP = 640; // foot of the red band
const BASE = 1560; // where the charcoal base starts
const S = 4.8; // close-up units (a ±100 box) to px
const HAND_Y = 1192;
const SEAM = 540;
const HALF_TYPE = 146; // one size for both words

/** One half of the picture: the hand on the lever. `x0` = the half's left edge. The charcoal base covers the end of the sleeve. */
const Half: React.FC<{x0: number; bg: string; dot: string; reach: number; pull: number; dx?: number; id: string}> = ({x0, bg, dot, reach, pull, dx = 0, id}) => (
  <svg x={x0} y={TOP} width={SEAM} height={BASE + 40 - TOP} viewBox={`0 ${TOP} ${SEAM} ${BASE + 40 - TOP}`}>
    <defs>
      <pattern id={`c11-dot-${id}`} width={18} height={18} patternUnits="userSpaceOnUse"><circle cx={9} cy={9} r={4.2} fill={dot} /></pattern>
      <linearGradient id={`c11-fade-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0.35" stopColor="#000" /><stop offset="1" stopColor="#FFF" /></linearGradient>
      <mask id={`c11-mask-${id}`}><rect x={0} y={TOP} width={SEAM} height={BASE + 40 - TOP} fill={`url(#c11-fade-${id})`} /></mask>
    </defs>
    <rect x={0} y={TOP} width={SEAM} height={BASE + 40 - TOP} fill={bg} />
    <rect x={0} y={TOP} width={SEAM} height={BASE + 40 - TOP} fill={`url(#c11-dot-${id})`} mask={`url(#c11-mask-${id})`} />
    <g transform={`translate(${SEAM / 2 + 34 * S + dx} ${HAND_Y}) scale(${S})`}><ClutchLeverCloseup look={LOOK.CAPTAIN} reach={reach} pull={pull} /></g>
  </svg>
);

export const Ep11Cover: React.FC = () => {
  const bar = 'IN AN EMERGENCY STOP';
  const barSize = Math.min(72, (72 * 868) / faceWidth(bar, 'head', 72));
  return (
    <AbsoluteFill style={{background: POST.red, overflow: 'hidden'}}>
      <SvgDefs />
      <FrameSvg>
        <Half id="in" x0={0} bg={CLUTCH_BLUE} dot="#4F9DEB" reach={1} pull={1} />
        <Half id="out" x0={SEAM} bg={C4.paper} dot="#D8D0C0" reach={0} pull={0} dx={18} />
        <rect x={SEAM - 7} y={TOP} width={14} height={BASE - TOP} fill={POST.ink} />
      </FrameSvg>
      <AbsoluteFill style={{top: BASE, height: 1920 - BASE, background: POST.charcoal, overflow: 'hidden'}}><WordmarkWall /></AbsoluteFill>
      <AbsoluteFill style={{height: TOP, background: POST.red}}><Halftone pitch={14} at="100% 0%" reach="120% 70%" /></AbsoluteFill>
      <FrameSvg>
        <rect x={0} y={TOP - 7} width={1080} height={14} fill={POST.ink} />
        <T x={72} y={466} t="CLUTCH IN" size={150} face="head" anchor="start" maxW={936} fill={POST.ink} rc="c11-1" />
        <T x={72} y={586} t="OR CLUTCH OUT?" size={150} face="head" anchor="start" maxW={936} fill="#FFFFFF" rc="c11-2" />
        <T x={272} y={816} t="IN" size={HALF_TYPE} face="head" fill={POST.ink} rc="c11-in" />
        <T x={799} y={816} t="OUT" size={HALF_TYPE} face="head" fill={POST.ink} rc="c11-out" />
        {/* the lever comes to the grip; the lever goes back out */}
        <Arrow a={[124, 890]} b={[124, 1066]} w={40} color="#FFFFFF" />
        <Arrow a={[626, 1244]} b={[626, 1094]} w={40} color={CLUTCH_BLUE} />
        <g transform="rotate(-2 540 1552)">
          <rect x={74} y={1496} width={932} height={112} fill="#FFFFFF" stroke={POST.ink} strokeWidth={8} />
          <T x={540} y={1552 + barSize * 0.35} t={bar} size={barSize} face="head" fill={POST.ink} rc="c11-bar" />
        </g>
      </FrameSvg>
      <div style={{position: 'absolute', top: 292, left: 72}}><SeriesTag ep="EP. 11" ink={POST.ink} wordmark="white" size={40} /></div>
    </AbsoluteFill>
  );
};
