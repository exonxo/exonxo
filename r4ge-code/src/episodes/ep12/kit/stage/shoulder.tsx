import React, {useId} from 'react';
import {AbsoluteFill} from 'remotion';
import {Officer, OFFICER, type OfficerProps} from '../../../../components/characters/Officer';
import type {RiderLook} from '../../../../components/characters/looks';
import {cleanId} from '../../../../components/characters/parts/geom';
import {RearBackArt, RearHelmetExtras, RearNeck} from '../../../../components/characters/v3ride/RearV3';
import {HelmetRear} from '../../../../components/signals/HelmetRear';

/**
 * Over-the-shoulder foregrounds: the other person's head and shoulders from behind, large and out of focus at the edge
 * of a close shot, so that both sides of an argument are felt. `x`, `y` = the middle of the head in FRAME pixels, `s` = px per cm.
 */
const Fore: React.FC<{blur?: number; children: React.ReactNode}> = ({blur = 5, children}) => (
  <AbsoluteFill style={{filter: `blur(${blur}px) brightness(0.86)`}}><svg viewBox="-40 -40 1160 2000" width={1160} height={2000} style={{position: 'absolute', left: -40, top: -40}}>{children}</svg></AbsoluteFill>
);
export const RiderShoulder: React.FC<{look: RiderLook; frame: number; x: number; y: number; s: number; turn?: number; tilt?: number; lean?: number; blur?: number}> = ({look, frame, x, y, s, turn = 0, tilt = 0, lean = 0, blur}) => {
  const uid = cleanId(useId()), hwS = 21, hwW = 15.5, j = look.jacket;
  const back = `M -8 -149 C -13 -148 -${hwS - 2} -146 -${hwS + 1} -142 C -${hwS + 3} -138 -${hwS} -124 -${hwW + 1.4} -112 L -${hwW + 1} -92 L ${hwW + 1} -92 L ${hwW + 1.4} -112 C ${hwS} -124 ${hwS + 3} -138 ${hwS + 1} -142 C ${hwS - 2} -146 13 -148 8 -149 Z`;
  return (
    <Fore blur={blur}>
      <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${lean.toFixed(2)}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
        <g transform="translate(0 164)">
          {/* hips and legs, for the wider shots: they run out of the bottom of the frame */}
          <path d={`M -${hwW + 1} -100 L ${hwW + 1} -100 L ${hwW + 3} -78 L ${hwW + 1} -20 L 5 -20 L 1.5 -72 L -1.5 -72 L -5 -20 L -${hwW + 1} -20 L -${hwW + 3} -78 Z`} fill={look.pants} stroke="#0C0D0F" strokeWidth={2.2} />
          <path d={`M -${hwW - 1} -84 L -5 -82 L -5 -73 L -${hwW - 2} -74 Z M ${hwW - 1} -84 L 5 -82 L 5 -73 L ${hwW - 2} -74 Z`} fill={j.trim} stroke="#0C0D0F" strokeWidth={0.8} />
          {/* upper arms going forward and out of the picture, elbow armour, a coloured stripe down the outside */}
          {[-1, 1].map((k) => (
            <g key={k}>
              <path d={`M ${k * (hwS - 5)} -146 C ${k * (hwS + 5)} -146 ${k * (hwS + 9)} -138 ${k * (hwS + 9.6)} -128 C ${k * (hwS + 10.4)} -118 ${k * (hwS + 9)} -108 ${k * (hwS + 5)} -104 C ${k * (hwS + 1)} -102 ${k * (hwS - 3)} -104 ${k * (hwS - 4)} -110 Z`} fill={j.trim} stroke="#0C0D0F" strokeWidth={1.4} />
              <path d={`M ${k * (hwS - 3)} -146 C ${k * (hwS + 5)} -146 ${k * (hwS + 9)} -139 ${k * (hwS + 9.4)} -130 C ${k * (hwS + 5)} -133 ${k * hwS} -134 ${k * (hwS - 4)} -132 Z`} fill={j.panel} stroke="#0C0D0F" strokeWidth={1} />
              <path d={`M ${k * (hwS + 7.6)} -127 C ${k * (hwS + 8.4)} -118 ${k * (hwS + 7)} -110 ${k * (hwS + 4)} -106`} fill="none" stroke={j.panel} strokeWidth={2.6} />
              <path d={`M ${k * (hwS + 1)} -143 C ${k * (hwS + 5)} -142 ${k * (hwS + 7)} -138 ${k * (hwS + 7.6)} -134`} fill="none" stroke="#FFFFFF" strokeWidth={0.9} opacity={0.5} />
            </g>
          ))}
          <path d={back} fill={j.base} stroke="#0C0D0F" strokeWidth={2.2} />
          <clipPath id={`${uid}-b`}><path d={back} /></clipPath>
          <g clipPath={`url(#${uid}-b)`}><RearBackArt look={look} frame={frame} hwS={hwS} hwW={hwW} /></g>
          <path d={back} fill="none" stroke="#0C0D0F" strokeWidth={1.1} />
          <path d="M -9 -149 C -4 -151 4 -151 9 -149 L 8 -156 L -8 -156 Z" fill={j.trim} stroke="#0C0D0F" strokeWidth={1} />
          <RearNeck look={look} frame={frame} />
        </g>
        <g transform={`rotate(${tilt.toFixed(2)} 0 14)`}><HelmetRear look={look} turn={turn} /><RearHelmetExtras look={look} frame={frame} turn={turn} /></g>
      </g>
    </Fore>
  );
};
export const OfficerShoulder: React.FC<Omit<Partial<OfficerProps>, 'view'> & {frame: number; x: number; y: number; s: number; blur?: number}> = ({x, y, s, blur, frame, pose = 'stand', ...p}) => (
  <Fore blur={blur}><g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${s}) translate(0 ${-OFFICER.headY})`}><Officer {...p} pose={pose} frame={frame} view="back" shadow={false} /></g></Fore>
);
