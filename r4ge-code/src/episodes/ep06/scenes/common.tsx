import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C4, T} from '../../../components/edu4/kit';

export {Cam, Place, FrameSvg} from '../../ep01/scenes/common';
export {LOOK as LOOKS, BIKE_OF, type Who} from '../../ep03b/scenes/common';
export const useSF = () => useCurrentFrame();
export const Flash: React.FC<{k: number; color?: string}> = ({k, color = '#FFFFFF'}) => (k <= 0 ? null : <AbsoluteFill style={{background: color, opacity: Math.min(1, k)}} />);

/** The step header used through scenes 3 to 7: number, the step's word, one sub-line. */
export const StepHead: React.FC<{n?: number; t: string; sub?: string; k: number; tone?: string}> = ({n, t, sub, k, tone = C4.good}) => (k <= 0.01 ? null : (
  <g opacity={Math.min(1, k)} transform={`translate(0 ${((1 - Math.min(1, k)) * -30).toFixed(1)})`}>
    <rect x={72} y={236} width={936} height={sub ? 176 : 124} rx={26} fill="rgba(22,21,22,0.94)" />
    {n ? <g><circle cx={140} cy={298} r={42} fill={tone} /><T x={140} y={317} t={`${n}`} size={54} face="head" rc="sh-n" /></g> : null}
    <T x={n ? 206 : 110} y={322} t={t} size={72} face="head" anchor="start" maxW={n ? 770 : 860} fill="#FFFFFF" rc="sh-t" />
    {sub ? <T x={n ? 206 : 110} y={384} t={sub} size={40} anchor="start" maxW={n ? 770 : 860} fill={C4.amber} rc="sh-s" /> : null}
  </g>
));

/** Small instrument chip: speed (an example, not advice) and gear. */
export const DialChip: React.FC<{x: number; y: number; kmh: number; gear: number; k?: number}> = ({x, y, kmh, gear, k = 1}) => (k <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${Math.min(1, k).toFixed(3)})`} opacity={Math.min(1, k)}>
    <rect x={-150} y={-66} width={300} height={132} rx={24} fill={C4.ink} />
    <rect x={-142} y={-58} width={284} height={116} rx={18} fill="#26282D" />
    <T x={-36} y={26} t={`${Math.round(kmh)}`} size={84} face="mono" fill="#FFFFFF" rc="dc-v" />
    <T x={-36} y={50} t="KM/H · EXAMPLE" size={17} fill="#9AA0A8" rc="dc-u" />
    <rect x={62} y={-42} width={64} height={84} rx={12} fill="#15161A" />
    <T x={94} y={22} t={`${gear}`} size={58} face="mono" fill={C4.amber} rc="dc-g" />
  </g>
));
