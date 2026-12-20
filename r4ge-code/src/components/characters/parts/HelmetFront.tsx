import React, {useId} from 'react';
import {RiderLook} from '../looks';
import {cleanId} from './geom';
import {CONTOUR, DETAIL, HT, INK, RIM} from './ink';
import {lightOf, mix, shadowOf} from './color';
import {shellFill, visorFill} from './visor';

/** Helmet front: local origin = helmet centre. Shell ±14.2 wide, y −16 … +17.4. Neck pivot at (0, 16). */
export const HELMET_FRONT_NECK: [number, number] = [0, 16];

const SHELL =
  'M 0 -16.2 C 8.8 -16.2 14.3 -10 14.4 -1 C 14.5 6 13.1 12 10 15.4 C 6.5 17.6 -6.5 17.6 -10 15.4 ' +
  'C -13.1 12 -14.5 6 -14.4 -1 C -14.3 -10 -8.8 -16.2 0 -16.2 Z';
const VISOR = 'M -11.8 -5.2 C -6 -8.6 6 -8.6 11.8 -5.2 C 12.5 -1.6 12.3 1.2 11.2 3.3 C 6 5 -6 5 -11.2 3.3 C -12.3 1.2 -12.5 -1.6 -11.8 -5.2 Z';

/**
 * Full-face helmet, front view. `turn` (−1…1) slides the face elements sideways to fake a head turn.
 */
export const HelmetFront: React.FC<{look: RiderLook; turn?: number}> = ({look, turn = 0}) => {
  const uid = cleanId(useId());
  const h = look.helmet;
  const sh = shadowOf(h.base);
  const tx = turn * 4;
  const sx = 1 - Math.abs(turn) * 0.14;
  const face = `translate(${tx} 0) scale(${sx} 1)`;
  const adv = h.style === 'adventure';
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <clipPath id={`${uid}-s`}>
          <path d={SHELL} />
        </clipPath>
        <clipPath id={`${uid}-v`}>
          <path d={VISOR} transform={face} />
        </clipPath>
      </defs>
      <path d={SHELL} fill={INK} stroke={INK} strokeWidth={CONTOUR * 2} />
      <path d={SHELL} fill={shellFill(look)} />
      <g clipPath={`url(#${uid}-s)`}>
        {/* graphics: centre stripe + side swooshes */}
        {h.stripe && (
          <g transform={face}>
            <path d="M -2.8 -17 L 2.8 -17 L 2.4 -7 L -2.4 -7 Z" fill={h.stripe} />
            <path d="M -16 2 C -12 -2 -10 -6 -9 -12 L -6.8 -12.8 C -7.6 -6 -9 -1 -12.6 5.6 Z" fill={h.accent} />
            <path d="M 16 2 C 12 -2 10 -6 9 -12 L 6.8 -12.8 C 7.6 -6 9 -1 12.6 5.6 Z" fill={h.accent} />
          </g>
        )}
        {/* shadow side (left) tone + halftone */}
        <path d="M -16 -18 C -8 -10 -6 4 -2 20 L -16 20 Z" fill={sh} opacity={0.85} />
        <path d="M -16 -18 C -9.6 -10 -8.4 4 -5 20 L -16 20 Z" fill={HT} opacity={0.85} />
        <path d="M -16 14 C -6 12.6 6 12.6 16 14 L 16 20 L -16 20 Z" fill={sh} opacity={0.8} />
        <path d="M -16 15.4 C -6 14.2 6 14.2 16 15.4 L 16 20 L -16 20 Z" fill={HT} opacity={0.6} />
        {/* top gloss */}
        <path d="M 1.6 -14.6 C 6.6 -14.2 10.6 -11.4 12 -7.2 C 9.6 -9.8 6 -12.2 1.6 -14.6 Z" fill="#FFFFFF" opacity={0.75} />
        <ellipse cx={-4} cy={-12.4} rx={3.2} ry={1.2} fill="#FFFFFF" opacity={0.25} transform="rotate(-18 -4 -12.4)" />
      </g>
      {/* crown vents */}
      <g transform={face}>
        {!h.stripe && <rect x={-2.6} y={-14.6} width={5.2} height={3.2} rx={1.2} fill={h.accent} stroke={INK} strokeWidth={DETAIL} />}
        {/* visor gasket + visor */}
        <path d={VISOR} fill={INK} stroke={INK} strokeWidth={2.6} />
        <path d={VISOR} fill={visorFill(look)} />
      </g>
      <g clipPath={`url(#${uid}-v)`}>
        <g transform={face}>
          <path d="M 3 -9 L 7 -9 L 2.6 6 L -1.4 6 Z" fill={RIM} opacity={0.85} />
          <path d="M 8.4 -9 L 9.8 -9 L 5.4 6 L 4 6 Z" fill={RIM} opacity={0.6} />
          <path d="M -13 0.6 C -6 3 6 3 13 0.6 L 13 6 L -13 6 Z" fill="#000" opacity={0.3} />
          <path d="M -10.6 -5.2 C -5 -7.8 5 -7.8 10.6 -5.2" fill="none" stroke={RIM} strokeWidth={0.6} opacity={0.55} />
        </g>
      </g>
      <g transform={face}>
        <path d={VISOR} fill="none" stroke={INK} strokeWidth={DETAIL} />
        {/* visor pivots */}
        <circle cx={-12.6} cy={-1.4} r={1.4} fill={mix(h.accent, '#000', 0.2)} stroke={INK} strokeWidth={DETAIL} />
        <circle cx={12.6} cy={-1.4} r={1.4} fill={mix(h.accent, '#000', 0.2)} stroke={INK} strokeWidth={DETAIL} />
        {/* chin bar vent */}
        <path d="M -4 7.4 C -2 6.6 2 6.6 4 7.4 L 3.2 13.6 C 1.6 14.4 -1.6 14.4 -3.2 13.6 Z" fill={h.accent} stroke={INK} strokeWidth={DETAIL} />
        {[9, 10.8, 12.4].map((y) => (
          <line key={y} x1={-2.4} y1={y} x2={2.4} y2={y} stroke={lightOf(h.accent, 0.45)} strokeWidth={0.6} />
        ))}
        {/* side intakes */}
        <path d="M -10.2 9.4 L -7.2 10.6 L -7.4 11.8 L -9.8 11 Z" fill={h.accent} stroke={INK} strokeWidth={DETAIL * 0.8} />
        <path d="M 10.2 9.4 L 7.2 10.6 L 7.4 11.8 L 9.8 11 Z" fill={h.accent} stroke={INK} strokeWidth={DETAIL * 0.8} />
        {/* chin bar crease */}
        <path d="M -10.4 4.6 C -8 9 -6 12.4 -4.6 15.8 M 10.4 4.6 C 8 9 6 12.4 4.6 15.8" fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.55} />
      </g>
      {/* bottom rubber trim */}
      <path d="M -10 15.4 C -6.5 17.6 6.5 17.6 10 15.4" fill="none" stroke={INK} strokeWidth={2.4} />
      <path d={SHELL} fill="none" stroke={INK} strokeWidth={CONTOUR} />
      {/* rim highlight upper right */}
      <path d="M 3 -15.2 C 9 -14.4 13 -9.6 13.4 -2.4" fill="none" stroke={RIM} strokeWidth={0.95} opacity={0.95} />
      {adv && (
        <g transform={face}>
          <path d="M -15 -9 C -8 -14 8 -14 15 -9 L 13.4 -5.6 C 6 -9.6 -6 -9.6 -13.4 -5.6 Z" fill={h.base} stroke={INK} strokeWidth={CONTOUR} />
          <path d="M -13.4 -5.6 C -6 -9.6 6 -9.6 13.4 -5.6" fill="none" stroke={h.accent} strokeWidth={1.2} />
        </g>
      )}
    </g>
  );
};
