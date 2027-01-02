import React, {useId} from 'react';
import {RiderLook} from '../looks';
import {cleanId} from '../parts/geom';
import {CONTOUR, DETAIL, INK, RIM} from '../parts/ink';
import {isDark, lightOf, mix} from '../parts/color';
import {MICRO, coolShadow, warmRim} from './kit';
import {lookSeed} from './acting';
import {VisorPaint, visorKindOf} from './HelmetSideV3';

/**
 * The three Episode 8 helmets in profile (facing RIGHT, origin = head centre, same size and neck pivot as
 * HelmetSideV3). See v3/HelmetFrontEp08 for what each style is. Visors and the goggle lens are always opaque.
 */
type Style = 'retro' | 'motocross' | 'sport';

const SHELL: Record<Style, string> = {
  // a plain ball: no spoiler, no vents, a short round chin
  retro:
    'M -11.6 11.6 C -17 6 -17.4 -5 -12 -11.6 C -6.2 -17.2 4.4 -17.4 10.4 -12.4 C 13.6 -9.6 15.4 -6.2 15.8 -2.8 ' +
    'L 16 3 C 16.4 6.8 15.6 10.2 13 12.4 C 10 14 6 13.8 2.6 13 C -2 12 -8 13.2 -11.6 11.6 Z',
  // open eye port (the notch at the front) and a chin bar that runs well forward
  motocross:
    'M -12 11 C -16.6 5 -16.9 -5 -11.6 -11.4 C -6 -16.6 4 -16.9 10 -12.1 C 12 -10.4 13.6 -8.4 14.4 -6.4 L 9.6 -5.6 C 7.6 -2.6 7.6 1.4 9.6 4.4 ' +
    'L 15 4.6 L 22 6.6 C 23.6 9 22.8 12.2 19.8 13.6 C 14 14.6 8 13.8 2.5 12.8 C -2 11.8 -8 12.6 -12 11 Z',
  // long and low, with a pointed chin
  sport:
    'M -11 11.2 C -15.6 7 -17.4 0.4 -16.4 -5 C -14.6 -11.8 -8 -16.6 0.6 -16.8 C 6 -16.8 10.4 -14.4 13 -11 C 15 -8.4 16.2 -5.6 16.6 -2.6 ' +
    'L 17.4 3 C 18 6.8 17.4 9.8 15.2 12.4 C 12 14 6.6 13.6 2.5 12.8 C -2 12 -7 12.4 -11 11.2 Z',
};
const VISOR: Record<Style, string> = {
  retro: 'M -1.6 -6.4 C 4 -7.7 11 -7.4 15.3 -4.6 L 16 2.6 C 11.4 3.7 5.4 3.9 0.6 3.2 C -1.4 0.6 -2.2 -3.4 -1.6 -6.4 Z',
  // the side of the goggle lens
  motocross: 'M 10.8 -4.4 C 12.6 -5 14.4 -4.4 15.3 -2.8 C 15.9 -0.9 15.7 1.4 14.7 2.9 C 13.2 3.5 11.7 3.3 10.6 2.7 C 10 0.6 10 -2.3 10.8 -4.4 Z',
  sport: 'M -3 -4.9 C 2 -8.6 10 -9.1 15.9 -4.3 L 17.1 2.2 C 12 4 6.4 3.8 2.8 2.2 C 0.6 0.4 -1.6 -2 -3 -4.9 Z',
};
const CHROME = '#C9CED4';

export const HelmetSideEp08: React.FC<{look: RiderLook; frame: number; tilt?: number; turn?: number}> = ({look, frame, tilt = 0, turn = 0}) => {
  const uid = cleanId(useId());
  const h = look.helmet;
  const style = h.style as Style;
  const seed = lookSeed(look);
  const sh = coolShadow(h.base);
  const rimC = warmRim(h.base);
  const theme = h.stripe ?? h.accent;
  const kind = visorKindOf(look);
  const shell = SHELL[style];
  const visor = VISOR[style];
  const tn = style === 'motocross' ? 0 : Math.max(-1, Math.min(1, turn));
  const face = tn === 0 ? undefined : `translate(${(16.3 * (1 - (1 + tn * 0.16)) - Math.max(0, -tn) * 2.2).toFixed(3)} 0) scale(${(1 + tn * 0.16).toFixed(3)} 1)`;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <clipPath id={`${uid}-shell`}>
          <path d={shell} />
        </clipPath>
        <clipPath id={`${uid}-visor`}>
          <path d={visor} />
        </clipPath>
      </defs>

      {/* ---- behind the shell */}
      {style === 'sport' && (
        // the rear spoiler: a long ducktail off the back of the crown
        <g>
          <path d="M -9.6 -13.2 L -23.4 -8.6 L -22.2 -4.2 L -17.4 -3.6 L -15.4 2.4 L -11.6 0 Z" fill={h.base} stroke={INK} strokeWidth={CONTOUR} />
          <path d="M -17.4 -3.6 L -15.4 2.4 L -11.6 0 L -12.6 -5.4 Z" fill="#000" opacity={0.45} />
          <path d="M -11 -12 L -22 -8.2" fill="none" stroke={lightOf(h.base, 0.4)} strokeWidth={0.5} />
          <path d="M -21.6 -6 L -13.6 -6.9" fill="none" stroke={theme} strokeWidth={0.9} />
        </g>
      )}
      {style === 'motocross' && (
        // what is inside the eye port: dark foam and a face sock. Nothing else, ever.
        <path d="M 13.8 -6.6 C 15.6 -3 15.8 2 14.6 5.2 L 7.6 5.2 L 7.6 -6.2 Z" fill="#0B0C0E" stroke={INK} strokeWidth={DETAIL} />
      )}

      {/* ---- shell */}
      <path d={shell} fill={h.base} />
      <g clipPath={`url(#${uid}-shell)`}>
        {style === 'retro' && (
          <g>
            {/* pale lower band with a pinstripe; the crown stripes show along the top edge */}
            <path d="M -18 5.6 C -8 8.8 5 8.6 17 5.6 L 17 15 L -18 15 Z" fill={theme} />
            <path d="M -18 4.4 C -8 7.6 5 7.4 17 4.4" fill="none" stroke={h.accent} strokeWidth={0.7} />
            <path d="M -15.6 -5 C -13 -13.6 -5 -17.6 3.4 -17 C 8.4 -16.4 12.4 -13.6 14.8 -9" fill="none" stroke={theme} strokeWidth={2.6} />
            <path d="M -13.6 -5.6 C -11.4 -12.4 -4.6 -15.6 3 -15.2 C 7.4 -14.8 11 -12.4 13 -9" fill="none" stroke={h.accent} strokeWidth={0.35} opacity={0.6} />
          </g>
        )}
        {style === 'motocross' && (
          <g>
            {/* theme-colour sweep low on the shell with a dark keyline, and a stripe along the crown */}
            <path d="M -18 2.4 C -8 1.4 4 5.4 12 14.6 L -18 14.6 Z" fill={theme} />
            <path d="M -18 1 C -8 0 5 4 13.4 13.4" fill="none" stroke={h.accent} strokeWidth={1} />
            <path d="M -14.6 -7 C -11.4 -14 -4 -17 4 -16.2 C 7 -15.8 9.4 -14.6 11.4 -12.8" fill="none" stroke={theme} strokeWidth={2} />
            {/* ribs on the chin bar */}
            <path d="M 12 14.6 L 16 5 L 23 6.4 L 23 14.6 Z" fill={h.base} />
          </g>
        )}
        {style === 'sport' && (
          <g>
            {/* one long theme-colour blade from the chin to the back of the shell, with a hairline above it */}
            <path d="M 18 9.4 C 8 8.4 -4 4.4 -18 -3.4 L -18 -0.6 C -5 7.2 8 11.2 18 12.2 Z" fill={theme} />
            <path d="M 14 6.4 C 6 5.4 -4 2 -17.6 -6" fill="none" stroke={theme} strokeWidth={0.5} />
          </g>
        )}
        {/* lower-back cut shadow (cool) + rear flank */}
        <path d="M -18 -3 C -12 3.6 -2 7 8 8.4 L 24 15 L -18 15 Z" fill={sh} opacity={style === 'sport' ? 0.7 : 0.6} />
        <path d="M -18 -18 C -15.4 -10 -15 -2 -12.6 6 L -18 10 Z" fill={sh} opacity={0.45} />
        {/* bottom trim */}
        <path d={style === 'motocross' ? 'M -13 10.8 C -8.6 12.5 -3 12 1.4 13.1 C 7 14.3 14 14.6 20 13.4' : 'M -13 11 C -8.6 12.7 -3 12.2 1.4 13.1 C 5 13.9 10 13.8 14 12.4'} fill="none" stroke={INK} strokeWidth={2.6} />
        {style === 'retro' && <path d="M -13 10.4 C -8.6 12.1 -3 11.6 1.4 12.5 C 5 13.3 10 13.2 14 11.8" fill="none" stroke={mix(h.accent, '#FFFFFF', 0.3)} strokeWidth={MICRO} strokeDasharray="1 0.9" strokeLinecap="butt" />}
        {/* gloss */}
        <path d="M -7.5 -13 C -2 -15.6 5 -14.8 8.4 -11.8 C 3 -13.2 -2.5 -13 -7.5 -13 Z" fill="#FFFFFF" opacity={style === 'sport' ? 0.42 : 0.6} />
        {style !== 'motocross' && <path d="M -13.6 -6 C -12.8 -9 -10.8 -11.4 -8.6 -12.8 C -10.2 -10 -11.4 -7.6 -11.8 -4.6 Z" fill="#FFFFFF" opacity={0.3} />}
      </g>

      {/* ---- the face of the helmet */}
      <g clipPath={tn !== 0 ? `url(#${uid}-shell)` : undefined}>
        <g transform={face}>
          {style === 'retro' && (
            <g>
              {/* breathing slots in the chin bar */}
              {[0, 1, 2].map((i) => (
                <g key={i}>
                  <rect x={11.2 + i * 1.5} y={6.6 - i * 0.3} width={0.9} height={3.6} rx={0.45} fill="#141416" stroke={INK} strokeWidth={0.25} transform={`rotate(${-6 - i * 3} ${11.6 + i * 1.5} ${8.4 - i * 0.3})`} />
                </g>
              ))}
              <path d={visor} fill="#07080A" stroke={INK} strokeWidth={3.2} />
              <path d={visor} fill="none" stroke={CHROME} strokeWidth={1.6} />
            </g>
          )}
          {style === 'sport' && (
            <g>
              {/* chin intake: a dark wedge with two theme-colour gills */}
              <path d="M 10.8 5.6 L 17.6 4.4 C 18 7.4 17.4 9.9 15.4 11.6 L 12 9.8 Z" fill={h.accent} stroke={INK} strokeWidth={DETAIL} />
              <path d="M 13 6.4 L 13.8 9.4 M 15 6 L 15.6 9.6" stroke={theme} strokeWidth={0.7} />
              <path d={visor} fill="#07080A" stroke={INK} strokeWidth={2.4} />
            </g>
          )}
          {style === 'motocross' && (
            <g>
              {/* strap: theme colour, a dark grip line, running back round the shell */}
              <path d="M 9.4 -0.8 C 2 -3.4 -8 -3.8 -16.4 -1.4" fill="none" stroke={INK} strokeWidth={5.4} strokeLinecap="butt" />
              <path d="M 9.4 -0.8 C 2 -3.4 -8 -3.8 -16.2 -1.4" fill="none" stroke={theme} strokeWidth={4.4} strokeLinecap="butt" />
              <path d="M 9.4 -0.8 C 2 -3.4 -8 -3.8 -16.2 -1.4" fill="none" stroke={h.accent} strokeWidth={1} strokeLinecap="butt" />
              <path d="M 8.6 -2.6 C 2 -5 -8 -5.4 -15.8 -3" fill="none" stroke="#FFFFFF" strokeWidth={0.3} opacity={0.6} />
              <rect x={-9.6} y={-6.2} width={3.4} height={5.2} rx={0.6} fill="#1B1C1F" stroke={INK} strokeWidth={0.35} transform="rotate(-6 -8 -3.6)" />
              {/* goggle frame standing proud of the eye port */}
              <path d="M 9 -5.8 C 11.6 -6.8 14.6 -6 16 -3.8 C 16.9 -1 16.7 1.9 15.2 4.2 C 12.8 5 10.4 4.8 8.8 3.8 C 7.8 0.8 7.9 -2.8 9 -5.8 Z" fill="#17181B" stroke={INK} strokeWidth={CONTOUR} />
              <path d="M 9.8 -5.4 C 11.8 -6.1 14.2 -5.5 15.4 -3.8" fill="none" stroke="#5A5E66" strokeWidth={0.45} />
            </g>
          )}
          {/* the glass */}
          <g clipPath={`url(#${uid}-visor)`}>
            <VisorPaint kind={kind} frame={frame} seed={seed} uid={uid} tilt={tilt} />
            {style === 'motocross' && (
              <g>
                <rect x={9} y={-6} width={8} height={10} fill="#D9482B" opacity={0.22} />
                <path d="M 12.4 -6 L 13.6 -6 L 12 4 L 10.8 4 Z" fill="#FFFFFF" opacity={0.3} />
              </g>
            )}
          </g>
          <path d={visor} fill="none" stroke={INK} strokeWidth={DETAIL} />
          {style === 'retro' && (
            <g>
              {/* brow studs and the slotted pivot screw */}
              {[[3.4, -9.9], [7.8, -9.6], [11.8, -8.1]].map(([x, y]) => (
                <g key={x}>
                  <circle cx={x} cy={y} r={0.85} fill={CHROME} stroke={INK} strokeWidth={0.28} />
                  <circle cx={x + 0.2} cy={y - 0.25} r={0.28} fill="#FFFFFF" />
                </g>
              ))}
              <circle cx={-2.4} cy={-1.6} r={2.1} fill={CHROME} stroke={INK} strokeWidth={DETAIL} />
              <path d="M -3.6 -2.3 L -1.2 -0.9" stroke={INK} strokeWidth={0.45} />
              <path d="M -3.8 -2.9 C -3 -3.7 -1.8 -3.7 -1 -2.9" fill="none" stroke="#FFFFFF" strokeWidth={0.35} />
            </g>
          )}
          {style === 'sport' && (
            <g>
              <path d="M 2.8 2.2 C 6.4 3.8 12 4 17.1 2.2" fill="none" stroke={INK} strokeWidth={0.4} />
              <path d="M 9.8 3.3 L 11.8 3.1 L 11.6 4.2 L 10.1 4.3 Z" fill="#1B1C1F" stroke={INK} strokeWidth={0.25} />
              {/* angular pivot cover */}
              <path d="M -5.6 -3 L -2.6 -5 L 0 -3.4 L -0.6 -0.4 L -3.8 0.2 Z" fill={h.accent} stroke={INK} strokeWidth={DETAIL} />
              <circle cx={-2.8} cy={-2.4} r={0.65} fill={theme} />
            </g>
          )}
        </g>
      </g>

      {/* ---- neck roll and strap tail under the shell */}
      <path d="M -10.6 11.4 C -6.6 12.6 -2 12.2 1.6 13 C 4.6 13.7 8 13.7 11 13 C 10.4 14.8 8.4 15.6 5.6 15.5 C 1 15.3 -5 14.9 -8.6 13.9 C -9.8 13.4 -10.6 12.6 -10.6 11.4 Z" fill="#1B1C1F" stroke={INK} strokeWidth={DETAIL} />
      <path d="M -9.4 12.6 C -5 13.6 0 13.4 4 14.2" fill="none" stroke="#4A4D54" strokeWidth={0.35} />
      <path d="M 3.4 14.6 L 2.6 17 L 4.2 17.3 L 5 14.9 Z" fill="#26282C" stroke={INK} strokeWidth={0.3} />
      <rect x={2.2} y={16.6} width={2.2} height={1.2} rx={0.4} fill="#B9BEC5" stroke={INK} strokeWidth={0.22} transform="rotate(10 3.3 17.2)" />

      {style === 'sport' && (
        <g>
          {/* crown scoop and the rear exhaust slot */}
          <path d="M 0.6 -15.6 C 3.6 -16 6.6 -15 8.6 -13.2 L 7.6 -12.2 C 5.6 -13.6 3.2 -14.2 1 -13.9 Z" fill={h.accent} stroke={INK} strokeWidth={0.3} />
          <path d="M 1.6 -14.2 L 7.4 -12.6" stroke={theme} strokeWidth={0.5} />
          <path d="M -14.8 -1.2 C -14.4 0.6 -13.6 2.4 -12.4 3.9 L -10.8 3 C -11.8 1.6 -12.4 0.2 -12.8 -1.4 Z" fill="#0B0B0D" stroke={INK} strokeWidth={0.35} />
          <path d="M 9.4 -11.4 C 10.8 -10.4 12 -9.1 12.8 -7.8 L 11.8 -7.2 C 11 -8.4 10 -9.5 8.8 -10.4 Z" fill="#0B0B0D" stroke={INK} strokeWidth={0.3} />
          <path d="M -5.4 -13.8 C -8.6 -11.2 -10.6 -7.6 -11 -3.6" fill="none" stroke={INK} strokeWidth={DETAIL * 0.7} opacity={0.4} />
        </g>
      )}
      {style === 'motocross' && (
        <g>
          {/* mouth vent with mesh at the front of the chin bar, a rib behind it, vents at the back of the shell */}
          <path d="M 15.6 7 L 21.4 8 C 22.2 9.6 21.8 11.4 20.4 12.6 L 15.4 12 Z" fill={h.accent} stroke={INK} strokeWidth={DETAIL} />
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1={16.6 + i * 1.3} y1={7.6 + i * 0.2} x2={16.4 + i * 1.3} y2={11.8 + i * 0.1} stroke={lightOf(h.accent, 0.45)} strokeWidth={0.45} />
          ))}
          <path d="M 11 5.4 C 11.4 8 12.6 10.6 14.4 12.6" fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.6} />
          <path d="M 15.2 4.8 L 21.8 6.7" fill="none" stroke={rimC} strokeWidth={0.6} opacity={0.9} />
          <path d="M -15.4 4.4 L -13.2 5.4 L -13.6 7 L -15 6.4 Z M -14.6 8 L -12.4 8.8 L -12.8 10.2 L -13.8 9.8 Z" fill="#0B0B0D" stroke={INK} strokeWidth={0.3} />
        </g>
      )}
      <path d="M -9.8 9.8 C -11 4 -8.4 -1 -3.8 -1.8" fill="none" stroke={INK} strokeWidth={DETAIL * 0.8} opacity={style === 'retro' ? 0 : 0.4} />

      {/* shell contour + warm rim on the sun side */}
      <path d={shell} fill="none" stroke={INK} strokeWidth={CONTOUR} />
      <path d="M -9.4 -11.6 C -4.6 -15.4 3.6 -15.6 8.8 -11.8 C 11.6 -9.6 13.2 -7 14 -4.6" fill="none" stroke={isDark(h.base) ? rimC : RIM} strokeWidth={0.95} opacity={0.95} />

      {/* ---- motocross: the long raised peak, standing clear of the brow, bolted on at the temple */}
      {style === 'motocross' && (
        <g>
          <path d="M -5 -14.6 C 3 -18.4 15 -18.6 28.6 -14.2 L 27.8 -11.4 C 19 -13.4 11 -13.2 5 -10.6 C 1.6 -11.6 -2.4 -13 -5 -14.6 Z" fill={h.base} stroke={INK} strokeWidth={CONTOUR} />
          <path d="M 5 -10.6 C 11 -13.2 19 -13.4 27.8 -11.4 L 27.6 -12.4 C 19 -14.4 11 -14.2 5.6 -11.8 Z" fill={INK} opacity={0.8} />
          <path d="M 2 -15.8 C 10 -17.6 19 -17 26 -14.8 L 25.4 -13.6 C 18 -15.4 10 -15.6 4 -13.8 Z" fill={theme} />
          <path d="M 9 -15.2 L 15 -15.6 L 15 -14.6 L 9.4 -14.2 Z" fill={h.accent} stroke={INK} strokeWidth={0.25} />
          <path d="M -3.6 -15 C 4 -18 15 -18 27.6 -14.2" fill="none" stroke={RIM} strokeWidth={0.8} opacity={0.9} />
          <circle cx={-0.6} cy={-12.6} r={1.1} fill={h.accent} stroke={INK} strokeWidth={0.3} />
          <circle cx={-0.4} cy={-12.9} r={0.35} fill={lightOf(h.accent, 0.5)} />
        </g>
      )}
    </g>
  );
};
