import React, {useId} from 'react';
import {RiderLook} from '../looks';
import {cleanId} from './geom';
import {CONTOUR, DETAIL, HT, INK, RIM} from './ink';
import {lightOf, mix, shadowOf} from './color';
import {shellFill, visorFill} from './visor';

/** Neck pivot of the side helmet in helmet-local coords (origin = SidePose.head). */
export const HELMET_SIDE_NECK: [number, number] = [-3, 11.5];

const SHELL =
  'M -12 11 C -16.6 5 -16.9 -5 -11.6 -11.4 C -6 -16.6 4 -16.9 10 -12.1 C 13 -9.6 15 -6.6 15.8 -3 ' +
  'L 16.3 2.5 C 17 6 16.6 9.6 14 12 C 11 13.6 6 13.6 2.5 12.6 C -2 11.6 -8 12.6 -12 11 Z';
const VISOR = 'M -0.6 -6.8 C 4 -8.9 11 -8.5 15.6 -4.3 L 16.3 2.4 C 11.5 3.9 5.5 4.1 1.6 3.1 C -0.5 0.6 -1.4 -3.8 -0.6 -6.8 Z';
const CHIN = 'M 11.6 5.6 C 13.6 5.4 15.4 5 16.7 4.4 C 16.9 7.2 16.4 9.4 14.6 11.1 C 13.2 9.8 12 7.8 11.6 5.6 Z';

/**
 * Full-face helmet, side profile, facing RIGHT. ~32 cm long × 29 cm tall, origin at the head centre.
 * Draws: shell (gradient), crown stripe / graphics, lower-back halftone shadow, visor with reflection,
 * dark chin vent, visor pivot, rear spoiler, rubber bottom trim, rim highlight, optional ADV peak.
 */
export const HelmetSide: React.FC<{look: RiderLook; dim?: number}> = ({look}) => {
  const uid = cleanId(useId());
  const h = look.helmet;
  const shadow = shadowOf(h.base);
  const adv = h.style === 'adventure';
  return (
    <g>
      <defs>
        <clipPath id={`${uid}-shell`}>
          <path d={SHELL} />
        </clipPath>
        <clipPath id={`${uid}-visor`}>
          <path d={VISOR} />
        </clipPath>
      </defs>
      {/* v4: neck roll and chin-strap tail under the shell */}
      <path d="M -10.6 11.4 C -6.6 12.6 -2 12.2 1.6 13 C 4.6 13.7 8 13.7 11 13 C 10.4 14.8 8.4 15.6 5.6 15.5 C 1 15.3 -5 14.9 -8.6 13.9 C -9.8 13.4 -10.6 12.6 -10.6 11.4 Z" fill="#1B1C1F" stroke={INK} strokeWidth={DETAIL} strokeLinejoin="round" />
      <path d="M -6.6 12.6 L -6.4 14.4 M -2.4 12.9 L -2.4 14.9 M 2 13.4 L 2 15.3 M 6.4 13.8 L 6.2 15.5" stroke={INK} strokeWidth={0.35} opacity={0.8} />
      <path d="M 3.4 14.6 L 2.6 17 L 4.2 17.3 L 5 14.9 Z" fill="#26282C" stroke={INK} strokeWidth={0.3} />
      {/* rear spoiler (behind shell outline) */}
      <path d="M -13.2 -7.6 L -17.4 -4.6 L -16.6 -2.2 L -14.4 -2.8 Z" fill={h.accent} stroke={INK} strokeWidth={CONTOUR} strokeLinejoin="round" />
      {/* shell */}
      <path d={SHELL} fill={shellFill(look)} />
      <g clipPath={`url(#${uid}-shell)`}>
        {/* graphics */}
        {h.stripe && (
          <>
            <path d="M 17 4.4 C 8 6.6 -2 5.6 -17 1.4 L -17 5.4 C -2 9.6 8 10.4 17 8 Z" fill={h.accent} />
            <path d="M -13.6 -9.6 C -7 -17.2 4.6 -17.6 11.4 -11.4" fill="none" stroke={h.stripe} strokeWidth={3.6} />
          </>
        )}
        {/* lower-back shadow tone + halftone */}
        <path d="M -18 -2 C -12 4 -2 7 8 8.4 L 18 14 L -18 14 Z" fill={shadow} opacity={0.9} />
        <path d="M -18 -6 C -12 2 -3 6 8 7.4 L 18 14 L -18 14 Z" fill={HT} opacity={0.9} />
        {/* bottom rubber trim */}
        <path d="M -13 10.8 C -8.6 12.5 -3 12 1.4 12.9 C 5 13.7 10 13.6 13.8 12" fill="none" stroke={INK} strokeWidth={2.6} />
        {/* gloss: soft top highlight */}
        <path d="M -7.5 -12.8 C -2 -15.4 5 -14.6 8.4 -11.6 C 3 -13 -2.5 -12.8 -7.5 -12.8 Z" fill="#FFFFFF" opacity={0.55} />
      </g>
      {/* chin vent block */}
      <path d={CHIN} fill={h.accent} stroke={INK} strokeWidth={DETAIL} strokeLinejoin="round" />
      {[0, 1, 2].map((i) => (
        <line key={i} x1={13.4 + i * 1.1} y1={6.6 - i * 0.2} x2={13.9 + i * 1.0} y2={8.6 - i * 0.6} stroke={lightOf(h.accent, 0.45)} strokeWidth={0.6} strokeLinecap="round" />
      ))}
      {/* lower chin vent strip */}
      <path d="M 4 10.6 C 7 11.4 10 11.4 12.6 10.8" fill="none" stroke={h.accent} strokeWidth={1.6} strokeLinecap="round" />
      {/* visor gasket + visor */}
      <path d={VISOR} fill={INK} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <path d={VISOR} fill={visorFill(look)} />
      <g clipPath={`url(#${uid}-visor)`}>
        <path d="M 8.6 -10 L 11.8 -10 L 6.6 5 L 3.4 5 Z" fill={RIM} opacity={0.85} />
        <path d="M 13 -10 L 14.1 -10 L 8.9 5 L 7.8 5 Z" fill={RIM} opacity={0.55} />
        <path d="M -2 0 C 5 2 11 1.8 18 0.2 L 18 5 L -2 5 Z" fill="#000" opacity={0.28} />
        <path d="M 0 -6.4 C 4.4 -8.2 10.6 -7.9 14.8 -4.2" fill="none" stroke={RIM} strokeWidth={0.7} opacity={0.6} />
      </g>
      <path d={VISOR} fill="none" stroke={INK} strokeWidth={DETAIL} strokeLinejoin="round" />
      {/* visor pivot plate */}
      <ellipse cx={-1.6} cy={-1.8} rx={2.3} ry={2.6} fill={mix(h.accent, '#000', 0.2)} stroke={INK} strokeWidth={DETAIL} />
      <circle cx={-1.6} cy={-1.8} r={0.7} fill={lightOf(h.accent, 0.4)} />
      {/* panel seam */}
      <path d="M -9.8 9.8 C -11 4 -8.4 -1 -3.8 -1.8" fill="none" stroke={INK} strokeWidth={DETAIL * 0.8} opacity={0.5} strokeLinecap="round" />
      {/* v4: crown vent with a lit lip, visor lift tab, rear exhaust slot */}
      <path d="M 1.6 -15.3 C 3.6 -15.2 5.6 -14.6 7.2 -13.6 L 6.6 -12.6 C 5 -13.4 3.2 -13.9 1.5 -14 Z" fill="#0B0B0D" stroke={INK} strokeWidth={0.35} />
      <path d="M 1.7 -13.7 C 3.2 -13.6 4.8 -13.2 6.3 -12.4" fill="none" stroke={lightOf(h.base, 0.5)} strokeWidth={0.35} opacity={0.85} />
      <path d="M 10.4 2.9 L 12.6 2.7 L 12.4 4.3 L 10.6 4.4 Z" fill={mix(h.accent, '#000', 0.3)} stroke={INK} strokeWidth={0.3} />
      <path d="M -14.6 -1.2 C -14.2 0.6 -13.4 2.4 -12.2 3.9 L -10.8 3.1 C -11.7 1.7 -12.3 0.2 -12.7 -1.4 Z" fill="#0B0B0D" stroke={INK} strokeWidth={0.3} />
      {/* shell contour */}
      <path d={SHELL} fill="none" stroke={INK} strokeWidth={CONTOUR} strokeLinejoin="round" />
      {/* rim highlight on top/front */}
      <path
        d="M -9.4 -11.4 C -4.6 -15.2 3.6 -15.4 8.8 -11.6 C 11.6 -9.4 13.2 -6.8 14 -4.4"
        fill="none"
        stroke={RIM}
        strokeWidth={0.95}
        strokeLinecap="round"
        opacity={0.95}
      />
      {adv && (
        <g>
          <path
            d="M -1 -14.6 C 7 -14 15 -11.6 22.4 -8.6 L 21.8 -6.2 C 15 -7.8 9 -8.8 3 -9.4 Z"
            fill={h.base}
            stroke={INK}
            strokeWidth={CONTOUR}
            strokeLinejoin="round"
          />
          <path d="M 5 -9.2 C 11 -8.6 16.5 -7.6 21.8 -6.2" fill="none" stroke={h.accent} strokeWidth={1.2} />
          <path d="M 0 -14 C 7 -13.4 14.5 -11.4 21 -8.8" fill="none" stroke={RIM} strokeWidth={0.8} opacity={0.8} />
        </g>
      )}
    </g>
  );
};
