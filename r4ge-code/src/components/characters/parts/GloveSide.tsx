import React from 'react';
import {RiderLook} from '../looks';
import {CONTOUR, DETAIL, HT, INK, RIM} from './ink';
import {isDark, lightOf, shadowOf} from './color';

/**
 * Side-view glove gripping a bar. Local frame: +x along the forearm toward the fingers, +y = palm side.
 * Origin = centre of the fist (the grip passes through it). Caller rotates to the forearm angle.
 */
export const GloveSide: React.FC<{look: RiderLook; scale?: number}> = ({look, scale = 1}) => {
  const g = look.gloves;
  const sh = shadowOf(g.base);
  return (
    <g transform={`scale(${scale})`} strokeLinejoin="round" strokeLinecap="round">
      {/* gauntlet cuff */}
      <path d="M -11.5 -6 L -4 -5.2 L -3.6 5.4 L -11.2 6.4 C -12.4 2 -12.6 -2 -11.5 -6 Z" fill={g.base} stroke={INK} strokeWidth={CONTOUR} />
      <path d="M -11.2 2.6 L -3.8 2.2 L -3.6 5.4 L -11.2 6.4 Z" fill={sh} />
      <line x1={-9.6} y1={-5.6} x2={-9.4} y2={5.9} stroke={INK} strokeWidth={DETAIL} />
      {/* fist */}
      <path d="M -5.2 -4.8 C 0 -6.6 5.4 -6 6.6 -2.2 C 7.6 1.2 6.6 5.4 2.4 6 C -1.2 6.4 -4.4 5.4 -5.6 4 C -6.2 1 -6.2 -2 -5.2 -4.8 Z" fill={g.base} />
      <path d="M -5.6 1.8 C -2 3.6 3 3.6 7 1.2 C 6.6 4.6 5 6 2.4 6 C -1.2 6.4 -4.4 5.4 -5.6 4 Z" fill={sh} />
      <path d="M -5.6 1.8 C -2 3.6 3 3.6 7 1.2 C 6.6 4.6 5 6 2.4 6 C -1.2 6.4 -4.4 5.4 -5.6 4 Z" fill={HT} opacity={isDark(g.base) ? 0.4 : 0.8} />
      {/* finger creases */}
      <path d="M 4.4 -1 C 5.6 0.6 5.6 2.6 4.6 4.6" fill="none" stroke={INK} strokeWidth={DETAIL} />
      <path d="M 1.8 -0.4 C 2.8 1.2 2.8 3.4 2 5.2" fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.7} />
      {/* knuckle armour */}
      <path d="M -2.6 -5.6 C 0.6 -7.4 4.6 -6.8 6.2 -3.8 L 4.6 -2.8 C 3 -4.6 0.4 -5 -2 -3.8 Z" fill={g.knuckle} stroke={INK} strokeWidth={DETAIL} />
      {/* thumb on top */}
      <path d="M -4.4 -3.6 C -1.6 -4.6 1.6 -4 3.4 -2.6" fill="none" stroke={INK} strokeWidth={DETAIL} />
      <path d="M -5.2 -4.8 C 0 -6.6 5.4 -6 6.6 -2.2 C 7.6 1.2 6.6 5.4 2.4 6 C -1.2 6.4 -4.4 5.4 -5.6 4 C -6.2 1 -6.2 -2 -5.2 -4.8 Z" fill="none" stroke={INK} strokeWidth={CONTOUR} />
      {/* v4: wrist strap with buckle, third finger crease, lit edge on the knuckle armour */}
      <path d="M -7.6 -5.7 L -5.4 -5.4 L -5.1 5.7 L -7.3 6 Z" fill={sh} stroke={INK} strokeWidth={DETAIL} />
      <rect x={-7.5} y={-1.6} width={2.3} height={2.8} rx={0.5} fill="#B9BEC5" stroke={INK} strokeWidth={0.35} />
      <path d="M -0.6 0.2 C 0.2 1.6 0.2 3.6 -0.4 5.4" fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.55} />
      <path d="M -1.6 -5.6 C 0.8 -6.6 3.8 -6.2 5.2 -4.4" fill="none" stroke={isDark(g.knuckle) ? lightOf(g.knuckle, 0.45) : RIM} strokeWidth={0.5} opacity={0.9} />
      <path d="M -10.4 -5 L -5 -4.6" stroke={isDark(g.base) ? lightOf(g.base, 0.35) : RIM} strokeWidth={0.8} opacity={0.8} />
    </g>
  );
};
