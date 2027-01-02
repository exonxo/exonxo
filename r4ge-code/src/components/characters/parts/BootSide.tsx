import React from 'react';
import {RiderLook} from '../looks';
import {V, add, angleOf, mul, norm, sub} from './geom';
import {CONTOUR, DETAIL, HT, INK, RIM} from './ink';
import {isDark, lightOf, shadowOf} from './color';

/** Ankle position for a foot anchor (ball of the foot on the peg). */
export const ankleFor = (foot: V): V => [foot[0] - 8, foot[1] - 8.5];

/**
 * Riding boot, side view, toe pointing right with the ball of the foot on `foot` (the peg).
 * `knee` orients the shaft along the shin.
 */
export const BootSide: React.FC<{look: RiderLook; foot: V; knee: V}> = ({look, foot, knee}) => {
  const b = look.boots;
  const ankle = ankleFor(foot);
  const d = norm(sub(knee, ankle));
  const shaftTop = add(ankle, mul(d, 15));
  const ang = angleOf(d) - 90; // local +y points from knee toward ankle... we draw shaft along -y
  const sh = shadowOf(b.base);
  const F = foot;
  const p = (x: number, y: number) => `${(F[0] + x).toFixed(2)} ${(F[1] + y).toFixed(2)}`;
  const footPath = `M ${p(-14.5, -6)} C ${p(-15.6, -2)} ${p(-15.4, 1)} ${p(-14, 2.6)} L ${p(6.5, 2.6)} C ${p(10.8, 2.6)} ${p(11.6, -1.4)} ${p(9.6, -4)} C ${p(6.6, -7.4)} ${p(1, -9)} ${p(-5, -10.6)} Z`;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* shaft (rotated along shin) */}
      <g transform={`translate(${ankle[0]} ${ankle[1]}) rotate(${ang + 180})`}>
        <path d="M -7 2 L -6.6 -16.5 L 6.8 -16.5 L 7.4 2 Z" fill={b.base} stroke={INK} strokeWidth={CONTOUR} />
        <path d="M -7 2 L -6.6 -16.5 L -2.4 -16.5 L -2.6 2 Z" fill={sh} />
        <path d="M -7 -16.5 L 6.8 -16.5 L 6.9 -13.2 L -6.9 -13.2 Z" fill={b.accent} stroke={INK} strokeWidth={DETAIL} />
        {/* v4: two straps with buckles, shin plate edge */}
        {[-10.6, -5.4].map((y) => (
          <g key={y}>
            <path d={`M -6.9 ${y} L 7 ${y + 0.6} L 7.05 ${y + 2.6} L -6.95 ${y + 2}  Z`} fill={sh} stroke={INK} strokeWidth={DETAIL} />
            <rect x={2.2} y={y + 0.1} width={2.8} height={2.4} rx={0.5} fill="#B9BEC5" stroke={INK} strokeWidth={0.35} />
          </g>
        ))}
        <path d="M 5.4 -12.6 L 5.8 0.6" stroke={isDark(b.base) ? lightOf(b.base, 0.35) : RIM} strokeWidth={0.6} opacity={0.7} />
      </g>
      <path d={footPath} fill={b.base} stroke={INK} strokeWidth={CONTOUR} />
      {/* toe cap + heel cup accents */}
      <path d={`M ${p(3, -7.4)} C ${p(7, -6)} ${p(10, -4)} ${p(9.6, -4)} C ${p(11.6, -1.4)} ${p(10.8, 2.6)} ${p(6.5, 2.6)} L ${p(2, 2.6)} C ${p(1, -1)} ${p(1.4, -4.6)} ${p(3, -7.4)} Z`} fill={b.accent} stroke={INK} strokeWidth={DETAIL} />
      <path d={`M ${p(-14.5, -6)} C ${p(-15.6, -2)} ${p(-15.4, 1)} ${p(-14, 2.6)} L ${p(-9, 2.6)} C ${p(-9.6, -1)} ${p(-9.6, -4)} ${p(-9, -7.4)} Z`} fill={b.accent} stroke={INK} strokeWidth={DETAIL} />
      {/* sole */}
      <path d={`M ${p(-14.2, 1)} L ${p(8.8, 1)} C ${p(8.6, 2.4)} ${p(7.6, 3.2)} ${p(6.5, 3.4)} L ${p(-13.6, 3.4)} Z`} fill={INK} />
      {/* v4: heel block, ankle folds */}
      <path d={`M ${p(-14, 3)} L ${p(-7.8, 3)} L ${p(-8.1, 5)} L ${p(-13.6, 5)} Z`} fill={INK} stroke={INK} strokeWidth={0.5} />
      <path d={`M ${p(-8.6, -8.4)} C ${p(-6.6, -7)} ${p(-5.4, -5.6)} ${p(-5, -3.8)} M ${p(-6.2, -9)} C ${p(-4.2, -7.6)} ${p(-3, -6.2)} ${p(-2.6, -4.6)}`} fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.6} />
      <path d={`M ${p(-8, -1)} L ${p(4, -1)}`} stroke={HT} strokeWidth={2.6} opacity={isDark(b.base) ? 0.4 : 0.8} />
      <path d={`M ${p(-4, -9.6)} C ${p(1, -8.6)} ${p(6, -7)} ${p(9, -4.4)}`} fill="none" stroke={isDark(b.base) ? lightOf(b.base, 0.35) : RIM} strokeWidth={0.8} opacity={0.85} />
      {/* shaft top highlight */}
      <circle cx={shaftTop[0]} cy={shaftTop[1]} r={0} />
    </g>
  );
};
