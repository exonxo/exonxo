import React, {useId} from 'react';
import {RiderLook} from '../looks';
import {cleanId} from '../parts/geom';
import {CONTOUR, DETAIL, INK} from '../parts/ink';
import {lightOf, mix} from '../parts/color';
import {COOL, S, cutOf, rimOf} from './shade';
import {VisorGlass, visorKindOf} from './Visor';

/**
 * The three Episode 8 helmets, front view. Same frame as HelmetFrontV3 (origin = helmet centre, neck pivot (0, 16)),
 * but each is its own shell, so the three new riders differ from the cast and from each other in silhouette:
 *   retro     = a round, smooth retro full-face: wide flat visor in a bright trim ring, brow studs, slotted chin,
 *               crown stripes and a pale lower band. No vents, no spoiler.
 *   motocross = an open-face off-road shell: long pointed chin bar, raised peak, separate goggles on a strap.
 *               The goggle lens is dark and mirrored: nothing is ever visible behind it.
 *   sport     = a sharp race full-face: narrow V jaw, slanted visor, big chin intake, rear spoiler tips.
 * Colours come from the look: base = shell, accent = dark fittings, stripe = the rider's theme colour.
 */
export type Ep08HelmetStyle = 'retro' | 'motocross' | 'sport';
export const isEp08Helmet = (s: string): s is Ep08HelmetStyle => s === 'retro' || s === 'motocross' || s === 'sport';

const SHELL: Record<Ep08HelmetStyle, string> = {
  retro: 'M 0 -16.4 C 9.6 -16.4 15.2 -10 15.2 -1 C 15.2 7 13 13 9.6 16 C 6 18.2 -6 18.2 -9.6 16 C -13 13 -15.2 7 -15.2 -1 C -15.2 -10 -9.6 -16.4 0 -16.4 Z',
  motocross:
    'M 0 -16.2 C 8.8 -16.2 14 -10.4 14.2 -2 C 14.3 3 13.4 7.4 11.6 10.6 L 7.6 19.4 C 4.6 21.8 -4.6 21.8 -7.6 19.4 L -11.6 10.6 ' +
    'C -13.4 7.4 -14.3 3 -14.2 -2 C -14 -10.4 -8.8 -16.2 0 -16.2 Z',
  sport:
    'M 0 -16.6 C 8.6 -16.6 14 -10.6 14.2 -2 C 14.3 4.6 12.6 10.6 9.2 14.6 L 5.4 17.6 C 2.6 18.6 -2.6 18.6 -5.4 17.6 L -9.2 14.6 ' +
    'C -12.6 10.6 -14.3 4.6 -14.2 -2 C -14 -10.6 -8.6 -16.6 0 -16.6 Z',
};
const VISOR: Record<Ep08HelmetStyle, string> = {
  retro: 'M -12.4 -6.6 C -6 -7.8 6 -7.8 12.4 -6.6 C 13.2 -3.4 13 0.4 12 3.2 C 6 4.2 -6 4.2 -12 3.2 C -13 0.4 -13.2 -3.4 -12.4 -6.6 Z',
  // the goggle lens: one wide pane with a nose notch
  motocross: 'M -10.2 -4.6 C -5 -6 5 -6 10.2 -4.6 C 10.9 -2 10.6 0.6 9.6 2.5 C 6.6 3.5 3.8 3.2 2.4 1.6 C 1 0.5 -1 0.5 -2.4 1.6 C -3.8 3.2 -6.6 3.5 -9.6 2.5 C -10.6 0.6 -10.9 -2 -10.2 -4.6 Z',
  sport: 'M -12 -5.4 L -4 -7.6 L 4 -7.6 L 12 -5.4 C 12.6 -2.6 12.2 0.2 11 2 L 4.6 4.4 C 1.6 5.2 -1.6 5.2 -4.6 4.4 L -11 2 C -12.2 0.2 -12.6 -2.6 -12 -5.4 Z',
};
const GOGGLE_FRAME = 'M -11.6 -5.6 C -6 -7.4 6 -7.4 11.6 -5.6 C 12.5 -2.2 12.1 1.2 10.8 3.7 C 7 5 3.2 4.6 1.8 2.8 C 0.8 1.8 -0.8 1.8 -1.8 2.8 C -3.2 4.6 -7 5 -10.8 3.7 C -12.1 1.2 -12.5 -2.2 -11.6 -5.6 Z';
const EYE_PORT = 'M -11.8 -7 C -6 -9 6 -9 11.8 -7 C 12.8 -2.6 12.2 2 10.4 5.2 C 5 7 -5 7 -10.4 5.2 C -12.2 2 -12.8 -2.6 -11.8 -7 Z';
const CHROME = '#C9CED4';

export const HelmetFrontEp08: React.FC<{look: RiderLook; frame: number; turn?: number; pitch?: number; pulse?: number}> = ({look, frame, turn = 0, pitch = 0, pulse = 0}) => {
  const uid = cleanId(useId());
  const h = look.helmet;
  const style = h.style as Ep08HelmetStyle;
  const at = Math.min(1, Math.abs(turn));
  const sg = turn < 0 ? -1 : 1;
  const ex = Math.max(0, (at - 0.55) / 0.45);
  const tx = turn * 4 + sg * ex * 3.8;
  const sx = 1 - at * 0.14 - ex * 0.16;
  const pc = Math.max(-1, Math.min(1, pitch));
  const ty = pc * 5.6;
  const sy = 1 - Math.abs(pc) * 0.2;
  const face = `translate(${tx} ${ty}) scale(${sx} ${sy})`;
  const cut = cutOf(h.base);
  const rim = rimOf(h.base);
  const theme = h.stripe ?? h.accent;
  const accentLit = lightOf(h.accent, 0.4);
  const shell = SHELL[style];
  const visor = VISOR[style];
  const kind = visorKindOf(look);
  return (
    <g {...S}>
      <defs>
        <clipPath id={`${uid}-s`}>
          <path d={shell} />
        </clipPath>
        <clipPath id={`${uid}-v`}>
          <path d={visor} transform={face} />
        </clipPath>
      </defs>
      {/* neck roll and chin strap under the shell */}
      <path d="M -8.6 15.6 C -5 18.4 5 18.4 8.6 15.6 L 7.8 19 C 4.4 20.6 -4.4 20.6 -7.8 19 Z" fill="#131416" strokeWidth={DETAIL} />
      <path d="M -7.2 17.3 C -4 18.9 4 18.9 7.2 17.3" fill="none" stroke="#4A4D54" strokeWidth={0.4} />
      {style !== 'motocross' && (
        <g>
          <path d="M -5.6 19.6 C -2.6 21.4 2.6 21.4 5.6 19.6 L 5.2 21 C 2.4 22.5 -2.4 22.5 -5.2 21 Z" fill="#26282C" strokeWidth={0.4} />
          <rect x={1.4} y={20.3} width={2.6} height={1.7} rx={0.4} fill="#B9BEC5" strokeWidth={0.3} />
        </g>
      )}
      {/* sport: the two tips of the rear spoiler just show behind the crown (kept small: big ones read as ears) */}
      {style === 'sport' && (
        <g transform={`translate(${turn * 3.2} ${pc * 1.4})`}>
          {[-1, 1].map((s) => (
            <g key={s}>
              <path d={`M ${s * 10.6} -12.6 L ${s * 14.6} -11.6 L ${s * 13.9} -8.4 L ${s * 12.4} -8.8 Z`} fill={h.base} strokeWidth={CONTOUR} />
              <path d={`M ${s * 11.8} -11.9 L ${s * 14} -11.3`} stroke={theme} strokeWidth={0.6} />
            </g>
          ))}
        </g>
      )}
      <path d={shell} fill={INK} strokeWidth={CONTOUR * 2} />
      <path d={shell} fill={h.base} stroke="none" />
      <g clipPath={`url(#${uid}-s)`}>
        <g transform={face}>
          {style === 'retro' && (
            <g stroke="none">
              {/* pale lower band with a pinstripe, three stripes over the crown */}
              <path d="M -17 6.4 C -8 9 8 9 17 6.4 L 17 20 L -17 20 Z" fill={theme} />
              <path d="M -17 5.2 C -8 7.8 8 7.8 17 5.2" fill="none" stroke={h.accent} strokeWidth={0.7} />
              <path d="M -2.5 -18 L 2.5 -18 L 2.3 -7 L -2.3 -7 Z" fill={theme} />
              <path d="M -4.9 -18 L -3.7 -18 L -3.5 -7 L -4.5 -7 Z M 4.9 -18 L 3.7 -18 L 3.5 -7 L 4.5 -7 Z" fill={theme} />
              <path d="M -2.5 -18 L -2.3 -7 M 2.5 -18 L 2.3 -7" stroke={h.accent} strokeWidth={0.35} opacity={0.7} />
            </g>
          )}
          {style === 'motocross' && (
            <g stroke="none">
              {/* theme-colour wedges on the cheeks, a dark keyline, a stripe over the crown */}
              <path d="M -16 2 C -12.6 5 -10 10 -8.4 22 L -16 22 Z M 16 2 C 12.6 5 10 10 8.4 22 L 16 22 Z" fill={theme} />
              <path d="M -15 1 C -11.8 4.4 -9.4 9.6 -7.8 21 M 15 1 C 11.8 4.4 9.4 9.6 7.8 21" fill="none" stroke={h.accent} strokeWidth={0.9} />
              <path d="M -1.6 -18 L 1.6 -18 L 1.4 -9 L -1.4 -9 Z" fill={theme} />
            </g>
          )}
          {style === 'sport' && (
            <g stroke="none">
              {/* two theme-colour blades from the visor corners down the jaw */}
              <path d="M -13.6 3.2 L -11.4 2.6 L -5.6 16.4 L -7.4 17.6 Z M 13.6 3.2 L 11.4 2.6 L 5.6 16.4 L 7.4 17.6 Z" fill={theme} />
              <path d="M -1 -18 L 1 -18 L 0.8 -13.4 L -0.8 -13.4 Z" fill={theme} />
            </g>
          )}
        </g>
        {/* ONE cut shadow on the side away from the sun + under the chin bar */}
        <path d="M -17 -18 C -8.6 -10 -6.4 4 -2.6 23 L -17 23 Z" fill={cut} opacity={0.82} stroke="none" />
        <path d={style === 'motocross' ? 'M -16 16.6 C -6 15.4 6 15.4 16 16.6 L 16 23 L -16 23 Z' : 'M -16 13.8 C -6 12.2 6 12.2 16 13.8 L 16 20 L -16 20 Z'} fill={mix(cut, COOL, 0.3)} opacity={0.8} stroke="none" />
        {ex > 0 && <path d={`M ${-sg * 16} -17 C ${-sg * (16 - 7 * ex)} -10 ${-sg * (16 - 8 * ex)} 6 ${-sg * (16 - 5 * ex)} 20 L ${-sg * 17} 20 Z`} fill={cut} stroke="none" opacity={Math.min(1, ex * 1.4)} />}
        {/* gloss */}
        <path d="M 1.6 -14.8 C 6.6 -14.4 10.6 -11.6 12 -7.4 C 9.6 -10 6 -12.4 1.6 -14.8 Z" fill="#FFFFFF" opacity={style === 'sport' ? 0.5 : 0.75} stroke="none" />
        <ellipse cx={-4} cy={-12.6} rx={3.2} ry={1.2} fill="#FFFFFF" opacity={0.22} transform="rotate(-18 -4 -12.6)" stroke="none" />
        {style === 'sport' && <path d="M 11.8 2 C 12.6 5 11.6 9 9.6 12.6" fill="none" stroke="#DDE6F2" strokeWidth={0.8} opacity={0.6} />}
      </g>

      {/* ---------------- retro: trim ring, studs, slotted chin ---------------- */}
      {style === 'retro' && (
        <g clipPath={`url(#${uid}-s)`}>
          <g transform={face}>
            <path d={visor} fill={INK} strokeWidth={3.4} />
            <path d={visor} fill="none" stroke={CHROME} strokeWidth={1.7} />
            <path d="M -11.8 -7.6 C -6 -8.7 6 -8.7 11.8 -7.6" fill="none" stroke="#FFFFFF" strokeWidth={0.45} opacity={0.9} />
          </g>
        </g>
      )}
      {/* ---------------- motocross: the open eye port, dark, with the goggle in it ---------------- */}
      {style === 'motocross' && (
        <g clipPath={`url(#${uid}-s)`}>
          <g transform={face}>
            <path d={EYE_PORT} fill="#08090B" strokeWidth={CONTOUR} />
            <path d="M -11.2 -6.4 C -6 -8.2 6 -8.2 11.2 -6.4" fill="none" stroke={lightOf(h.base, 0.4)} strokeWidth={0.4} opacity={0.5} />
            {/* strap round the shell, in the theme colour with a grip line */}
            {[-1, 1].map((s) => (
              <g key={s}>
                <path d={`M ${s * 10.6} -4.9 L ${s * 16} -5.9 L ${s * 16} 1.4 L ${s * 10.6} 2.9 Z`} fill={theme} strokeWidth={DETAIL} />
                <path d={`M ${s * 11.4} -1.4 L ${s * 16} -2.3`} stroke={h.accent} strokeWidth={0.9} />
                <path d={`M ${s * 11.4} -3.6 L ${s * 16} -4.6`} stroke="#FFFFFF" strokeWidth={0.3} opacity={0.6} />
              </g>
            ))}
            <path d={GOGGLE_FRAME} fill="#17181B" strokeWidth={CONTOUR} />
            <path d="M -10.8 -5.4 C -6 -6.9 6 -6.9 10.8 -5.4" fill="none" stroke="#5A5E66" strokeWidth={0.5} />
            {/* foam vents along the top of the frame */}
            <path d="M -6 -6.3 L -3.4 -6.5 M -1.3 -6.6 L 1.3 -6.6 M 3.4 -6.5 L 6 -6.3" stroke="#000" strokeWidth={0.7} />
          </g>
        </g>
      )}
      {/* ---------------- sport: gasket ---------------- */}
      {style === 'sport' && (
        <g clipPath={`url(#${uid}-s)`}>
          <g transform={face}>
            <path d={visor} fill={INK} strokeWidth={2.6} />
          </g>
        </g>
      )}

      {/* the glass (visor or goggle lens): opaque, alive, never an eye behind it */}
      <g clipPath={`url(#${uid}-v)`}>
        <g transform={`translate(${tx} ${ty - 1.6 * sy}) scale(${sx} ${sy})`}>
          <VisorGlass kind={kind} uid={uid} frame={frame} turn={turn} pitch={pc} pulse={pulse} />
        </g>
        <g transform={face}>
          {style === 'motocross' && (
            <g stroke="none">
              {/* mirror coat: a warm sheen and two hard reflections */}
              <rect x={-12} y={-8} width={24} height={13} fill="#D9482B" opacity={0.2} />
              <path d="M -8.6 -7 L -4.6 -7 L -8 5 L -12 5 Z" fill="#FFFFFF" opacity={0.22} />
              <path d="M 4.4 -7 L 5.8 -7 L 2.4 5 L 1 5 Z" fill="#FFFFFF" opacity={0.3} />
            </g>
          )}
          <path d={style === 'sport' ? 'M -11 -5 L -4 -6.9 L 4 -6.9 L 11 -5' : 'M -10.6 -5.6 C -5 -6.9 5 -6.9 10.6 -5.6'} fill="none" stroke="#FFFFFF" strokeWidth={0.5} opacity={style === 'motocross' ? 0 : 0.5} />
        </g>
      </g>

      <g clipPath={`url(#${uid}-s)`}>
        <g transform={face}>
          <path d={visor} fill="none" strokeWidth={DETAIL} />
          {style === 'retro' && (
            <g>
              {/* three brow studs, slotted pivot screws, five breathing slots */}
              {[-6.4, 0, 6.4].map((x) => (
                <g key={x}>
                  <circle cx={x} cy={-10.6 + Math.abs(x) * 0.07} r={0.95} fill={CHROME} strokeWidth={0.3} />
                  <circle cx={x + 0.25} cy={-10.9 + Math.abs(x) * 0.07} r={0.3} fill="#FFFFFF" stroke="none" />
                </g>
              ))}
              {[-1, 1].map((s) => (
                <g key={s}>
                  <circle cx={s * 13.5} cy={-1.6} r={1.5} fill={CHROME} strokeWidth={DETAIL} />
                  <path d={`M ${s * 13.5 - 0.8} -2.1 L ${s * 13.5 + 0.8} -1.1`} stroke={INK} strokeWidth={0.35} />
                </g>
              ))}
              {[-4.4, -2.2, 0, 2.2, 4.4].map((x) => (
                <g key={x}>
                  <rect x={x - 0.55} y={9.2} width={1.1} height={4.4} rx={0.55} fill="#141416" strokeWidth={0.3} />
                  <path d={`M ${x + 0.75} 9.6 L ${x + 0.75} 13.2`} stroke="#FFFFFF" strokeWidth={0.25} opacity={0.7} />
                </g>
              ))}
            </g>
          )}
          {style === 'motocross' && (
            <g>
              <path d={GOGGLE_FRAME} fill="none" strokeWidth={DETAIL} />
              {/* nose guard under the goggle, then the long chin bar: mesh mouth vent and side gills */}
              <path d="M -1.9 3 C -0.8 2.1 0.8 2.1 1.9 3 L 2.6 6.4 C 1 7 -1 7 -2.6 6.4 Z" fill="#17181B" strokeWidth={DETAIL * 0.8} />
              <path d="M -4.6 9.2 L 4.6 9.2 L 3.6 17.6 C 1.6 18.6 -1.6 18.6 -3.6 17.6 Z" fill={h.accent} strokeWidth={DETAIL} />
              {[10.6, 12, 13.4, 14.8, 16.2].map((y) => (
                <line key={y} x1={-3.6 + (y - 10.6) * 0.1} y1={y} x2={3.6 - (y - 10.6) * 0.1} y2={y} stroke={accentLit} strokeWidth={0.45} />
              ))}
              <path d="M -1.3 9.6 L -1 17.8 M 1.3 9.6 L 1 17.8" stroke={accentLit} strokeWidth={0.3} opacity={0.7} />
              {[-1, 1].map((s) => (
                <g key={s}>
                  <path d={`M ${s * 6.2} 9.6 L ${s * 8.8} 8.6 L ${s * 7.4} 12.6 L ${s * 5.8} 13 Z`} fill={h.accent} strokeWidth={DETAIL * 0.8} />
                  <path d={`M ${s * 5.6} 14.2 L ${s * 6.8} 13.9 L ${s * 5.8} 17 L ${s * 5} 17.2 Z`} fill={h.accent} strokeWidth={DETAIL * 0.8} />
                </g>
              ))}
              <path d="M -9.6 6.4 C -5 8 5 8 9.6 6.4" fill="none" strokeWidth={DETAIL} opacity={0.5} />
            </g>
          )}
          {style === 'sport' && (
            <g>
              {/* crown intake, brow vents, pivot covers, the big chin intake with gills either side */}
              <path d="M -3 -15 L 3 -15 L 2 -11.6 L -2 -11.6 Z" fill={h.accent} strokeWidth={DETAIL} />
              <path d="M -2 -11.9 L 2 -11.9" stroke={theme} strokeWidth={0.6} />
              {[-1, 1].map((s) => (
                <g key={s}>
                  <path d={`M ${s * 5} -13.4 L ${s * 9.4} -11.4 L ${s * 9} -9.8 L ${s * 4.8} -11.4 Z`} fill={h.accent} strokeWidth={DETAIL * 0.8} />
                  <path d={`M ${s * 5.2} -11.6 L ${s * 8.8} -10.1`} stroke={theme} strokeWidth={0.45} />
                  <path d={`M ${s * 11.4} -3.2 L ${s * 13.9} -3.6 L ${s * 14} 0.4 L ${s * 12} 1 Z`} fill={h.accent} strokeWidth={DETAIL} />
                  <circle cx={s * 12.8} cy={-1.4} r={0.5} fill={theme} stroke="none" />
                  <path d={`M ${s * 6.4} 8 L ${s * 9.6} 6.4 L ${s * 8.2} 10 L ${s * 5.8} 11 Z`} fill="#08090B" strokeWidth={DETAIL * 0.8} />
                  <path d={`M ${s * 5.4} 12 L ${s * 7.4} 11.2 L ${s * 6.2} 14.2 L ${s * 4.8} 14.8 Z`} fill="#08090B" strokeWidth={DETAIL * 0.8} />
                </g>
              ))}
              <path d="M -4.6 7 L 4.6 7 L 3.2 14.4 C 1.6 15.2 -1.6 15.2 -3.2 14.4 Z" fill={h.accent} strokeWidth={DETAIL} />
              {[8.4, 9.8, 11.2, 12.6].map((y) => (
                <line key={y} x1={-3.2 + (y - 8.4) * 0.14} y1={y} x2={3.2 - (y - 8.4) * 0.14} y2={y} stroke={accentLit} strokeWidth={0.45} />
              ))}
              <path d="M -4.6 7 L 4.6 7" stroke={theme} strokeWidth={0.7} />
              <path d="M -10.6 3 L -4.6 5.2 C -1.6 6 1.6 6 4.6 5.2 L 10.6 3" fill="none" stroke={lightOf(h.base, 0.3)} strokeWidth={0.4} opacity={0.7} />
            </g>
          )}
        </g>
      </g>

      {/* bottom trim */}
      {style === 'retro' ? (
        <g>
          <path d="M -9.6 16 C -6 18.2 6 18.2 9.6 16" fill="none" strokeWidth={2.6} />
          <path d="M -9 15.8 C -6 17.6 6 17.6 9 15.8" fill="none" stroke={mix(h.accent, '#FFFFFF', 0.25)} strokeWidth={0.5} strokeDasharray="1 0.9" strokeLinecap="butt" />
        </g>
      ) : style === 'motocross' ? (
        <path d="M -7.6 19.4 C -4.6 21.8 4.6 21.8 7.6 19.4" fill="none" strokeWidth={2.2} />
      ) : (
        <path d="M -5.4 17.6 C -2.6 18.6 2.6 18.6 5.4 17.6" fill="none" strokeWidth={2.2} />
      )}
      <path d={shell} fill="none" strokeWidth={CONTOUR} />
      <path d="M 3 -15.4 C 9 -14.6 13 -9.8 13.4 -2.4 C 13.5 3 12.6 8 10.6 12" fill="none" stroke={rim} strokeWidth={0.95} opacity={0.95} />

      {/* motocross: the raised peak, standing clear of the brow */}
      {style === 'motocross' && (
        <g transform={`translate(${tx} ${ty * 0.7}) scale(${sx} 1)`}>
          <path d="M -15.4 -10.6 C -9 -19.6 9 -19.6 15.4 -10.6 L 13 -7.2 C 6 -12 -6 -12 -13 -7.2 Z" fill={h.base} strokeWidth={CONTOUR} />
          <path d="M -13 -7.2 C -6 -12 6 -12 13 -7.2 L 12.4 -6 C 6 -10.6 -6 -10.6 -12.4 -6 Z" fill={INK} stroke="none" opacity={0.75} />
          <path d="M -15.4 -10.6 C -9 -19.6 -3 -18.6 -1 -18.2 L -2 -11.4 C -6 -10.8 -10 -9.4 -13 -7.2 Z" fill={cut} stroke="none" opacity={0.45} />
          <path d="M -12.6 -8.8 C -6 -13.4 6 -13.4 12.6 -8.8" fill="none" stroke={theme} strokeWidth={1.3} />
          <path d="M -3.6 -15.4 L 3.6 -15.4 L 3 -13.6 L -3 -13.6 Z" fill={h.accent} strokeWidth={DETAIL * 0.8} />
          {[-1, 1].map((s) => (
            <circle key={s} cx={s * 12.4} cy={-10.4} r={0.8} fill={h.accent} strokeWidth={0.3} />
          ))}
          <path d="M 2 -16.8 C 7 -16.2 11.6 -13.6 14.2 -10.6" fill="none" stroke={rim} strokeWidth={0.7} />
        </g>
      )}
    </g>
  );
};
