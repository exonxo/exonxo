import React, {useId} from 'react';
import {RiderLook} from '../characters/looks';
import {cleanId} from '../characters/parts/geom';
import {CONTOUR, DETAIL, INK, RIM} from '../characters/parts/ink';
import {lightOf, shadowOf} from '../characters/parts/color';
import {shellFill} from '../characters/parts/visor';
import {PriyaHelmetRear} from '../characters/v3ride/Ep09PriyaRear';

/**
 * Full-face helmet seen from BEHIND. Local units cm, origin = helmet centre,
 * shell ≈ ±15.5 wide, y −16.8 … +16 (neck opening at the bottom). Neck pivot ≈ (0, 15).
 * `turn` −1…1: + = rider looks to his RIGHT (viewer's right). Rear features slide the other way and,
 * past ~0.35, the edge of the dark visor appears on the side he is looking toward.
 * `side` −1…1: how much of the helmet's LEFT flank the camera sees (rear three-quarter yaw), same convention.
 */
export const HELMET_REAR_NECK: [number, number] = [0, 15];

const SHELL =
  'M 0 -16.8 C 9.2 -16.8 15.4 -10.6 15.5 -1.6 C 15.6 5.4 14.1 11.2 11.2 14.6 C 7.2 17.0 -7.2 17.0 -11.2 14.6 ' +
  'C -14.1 11.2 -15.6 5.4 -15.5 -1.6 C -15.4 -10.6 -9.2 -16.8 0 -16.8 Z';

export const HelmetRear: React.FC<{look: RiderLook; turn?: number; side?: number}> = ({look, turn = 0, side = 0}) => {
  const uid = cleanId(useId());
  const h = look.helmet;
  const sh = shadowOf(h.base);
  if (h.style === 'fighter') return <PriyaHelmetRear look={look} turn={turn} side={side} />; // Ep09
  // rear features move opposite to the face direction
  const t = Math.max(-1, Math.min(1, turn - side));
  const fx = -t * 7.5;
  const fs = 1 - Math.abs(t) * 0.35;
  const feat = `translate(${fx} 0) scale(${fs} 1)`;
  // visor edge visible on the side the face points to (screen side = sign(t))
  const vis = Math.max(0, Math.abs(t) - 0.55) / 0.45;
  const vs = Math.sign(t) || 1;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <clipPath id={`${uid}-s`}>
          <path d={SHELL} />
        </clipPath>
      </defs>
      <path d={SHELL} fill={INK} stroke={INK} strokeWidth={CONTOUR * 2} />
      <path d={SHELL} fill={shellFill(look)} />
      <g clipPath={`url(#${uid}-s)`}>
        {h.stripe && <path d="M -2.8 -18 L 2.8 -18 L 2.4 8 L -2.4 8 Z" fill={h.stripe} transform={feat} />}
        {/* form shadow: left + lower band (key light from upper right) */}
        <path d="M -17 -18 C -9 -9 -8 4 -5 20 L -17 20 Z" fill={sh} opacity={0.8} />
        <path d="M -17 10.6 C -6 9 6 9 17 10.6 L 17 20 L -17 20 Z" fill={sh} opacity={0.75} />
        {/* visor edge peeking round the side on a head turn */}
        {vis > 0 && (
          <g transform={`scale(${vs} 1)`}>
            <path d={`M 15.0 -7.6 Q ${15.4 - 7 * vis} -1.4 14.2 5.4 L 17 5.4 L 17 -7.6 Z`} fill="url(#visor-dark)" stroke={INK} strokeWidth={CONTOUR} />
            <path d={`M ${15.6 - 2.2 * vis} -4.6 Q ${15.4 - 4.6 * vis} -1.4 ${15.4 - 3.2 * vis} 2.0`} fill="none" stroke={RIM} strokeWidth={0.5} opacity={0.6} />
          </g>
        )}
        {/* chin-bar seam low on each flank */}
        <path d="M -15.2 3.6 C -13.6 8 -12.4 11 -10.6 14.2 M 15.2 3.6 C 13.6 8 12.4 11 10.6 14.2" fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.5} transform={feat} />
        {/* gloss: broad soft band + sharp specular (upper right) */}
        <path d="M 2.2 -15.4 C 8.4 -14.8 13 -10.6 14.2 -4.6 C 11.4 -8.4 7.4 -12.6 2.2 -15.4 Z" fill="#FFFFFF" opacity={0.7} />
        <path d="M -9.6 -11.4 C -6 -14.6 -1 -15.6 3 -15.4 C -1.6 -14.2 -5.6 -12.8 -9.6 -11.4 Z" fill="#FFFFFF" opacity={0.18} />
      </g>
      {/* low-profile rear spoiler (shell colour) with a dark exhaust slot */}
      <g transform={feat}>
        <path d="M -10.4 -4.4 C -5.4 -6.6 5.4 -6.6 10.4 -4.4 L 9.6 -2.6 C 4.8 -4.3 -4.8 -4.3 -9.6 -2.6 Z" fill={sh} opacity={0.85} />
        <path d="M -10.6 -6.2 C -5.4 -8.8 5.4 -8.8 10.6 -6.2 L 10.4 -4.4 C 5.4 -6.6 -5.4 -6.6 -10.4 -4.4 Z" fill={shellFill(look)} stroke={INK} strokeWidth={DETAIL * 1.4} />
        <path d="M -4.6 -5.9 C -1.6 -6.5 1.6 -6.5 4.6 -5.9" fill="none" stroke={h.accent} strokeWidth={0.9} />
        <path d="M -9 -7.2 C -4.6 -8.9 4.6 -8.9 9 -7.2" fill="none" stroke="#FFFFFF" strokeWidth={0.45} opacity={0.55} />
        {/* v4: aero ridges, three exhaust louvres stacked at each flank edge (slats, lit lower lip), centre seam.
            Never a pair of round or wide openings side by side: from behind those read as eyes. */}
        <path d="M -11.6 -9.4 C -12.8 -4 -12.6 2 -11 7.4 M 11.6 -9.4 C 12.8 -4 12.6 2 11 7.4" fill="none" stroke={INK} strokeWidth={DETAIL * 0.8} opacity={0.4} />
        {[-1, 1].map((sd) => (
          <g key={sd} transform={`scale(${sd} 1)`}>
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <path d={`M 12.4 ${-1.6 + i * 2.5} L 14.6 ${-2.4 + i * 2.5} L 14.5 ${-1.3 + i * 2.5} L 12.5 ${-0.6 + i * 2.5} Z`} fill="#0B0B0D" stroke={INK} strokeWidth={0.25} />
                <path d={`M 12.5 ${-0.3 + i * 2.5} L 14.5 ${-1 + i * 2.5}`} stroke={lightOf(h.base, 0.5)} strokeWidth={0.3} opacity={0.8} />
              </g>
            ))}
          </g>
        ))}
        {!h.stripe && <path d="M 0 -3 L 0 9.4" stroke={INK} strokeWidth={DETAIL * 0.8} opacity={0.35} />}
        {/* shell parting line toward the neck roll */}
        <path d="M -12.6 8.8 C -6 10.6 6 10.6 12.6 8.8" fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.45} />
      </g>
      {/* neck opening: rubber trim + liner */}
      <path d="M -11.2 14.6 C -7.2 17.0 7.2 17.0 11.2 14.6 C 7.4 15.4 -7.4 15.4 -11.2 14.6 Z" fill="#050505" />
      <path d="M -11.2 14.6 C -7.2 17.0 7.2 17.0 11.2 14.6" fill="none" stroke={INK} strokeWidth={2.2} />
      {/* v4: padded neck roll with stitched segments, base trim, chin-strap tail with its D-ring */}
      <path d="M -10.4 13.6 C -6.6 15.6 6.6 15.6 10.4 13.6 C 10.6 15 10 16.2 8.8 16.8 C 5 18.2 -5 18.2 -8.8 16.8 C -10 16.2 -10.6 15 -10.4 13.6 Z" fill="#1B1C1F" stroke={INK} strokeWidth={DETAIL} />
      <path d="M -6.4 15 L -6.2 17.4 M -2.2 15.4 L -2.2 17.8 M 2.2 15.4 L 2.2 17.8 M 6.4 15 L 6.2 17.4" stroke={INK} strokeWidth={0.4} opacity={0.8} />
      <path d="M -9.4 14.6 C -6 16.1 6 16.1 9.4 14.6" fill="none" stroke="#4A4D54" strokeWidth={0.4} opacity={0.9} />
      <path d="M -12.4 11.6 C -7.6 13.6 7.6 13.6 12.4 11.6" fill="none" stroke={INK} strokeWidth={0.9} opacity={0.7} />
      <path d="M -8.2 16.8 L -9.2 19.4 L -7.6 19.8 L -6.8 17.2 Z" fill="#26282C" stroke={INK} strokeWidth={0.35} />
      <rect x={-9.5} y={19} width={2.2} height={1.3} rx={0.4} fill="#B9BEC5" stroke={INK} strokeWidth={0.25} />
      <path d={SHELL} fill="none" stroke={INK} strokeWidth={CONTOUR} />
      <path d="M 3 -15.9 C 9.4 -15 14 -10 14.6 -2.6" fill="none" stroke={RIM} strokeWidth={0.9} opacity={0.85} />
    </g>
  );
};
