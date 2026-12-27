import React, {useId} from 'react';
import {RiderLook} from '../looks';
import {cleanId} from '../parts/geom';
import {CONTOUR, DETAIL, INK} from '../parts/ink';
import {lightOf, mix} from '../parts/color';
import {shellFill} from '../parts/visor';
import {EXTRA_COLORS} from '../parts/extras';
import {COOL, S, bevelOf, cutOf, rimOf} from './shade';
import {VisorGlass, visorKindOf} from './Visor';
import {hash01} from './build';
import {HelmetX} from '../parts/HelmetX';
import {HelmetFrontEp08, isEp08Helmet} from './HelmetFrontEp08';
import {PriyaHelmetFront} from './Ep09Priya';

/** Same frame as parts/HelmetFront: origin = helmet centre, shell ±14.4 wide, y −16.2 … +17.4, neck pivot (0, 16). */
const SHELL =
  'M 0 -16.2 C 8.8 -16.2 14.3 -10 14.4 -1 C 14.5 6 13.1 12 10 15.4 C 6.5 17.6 -6.5 17.6 -10 15.4 ' +
  'C -13.1 12 -14.5 6 -14.4 -1 C -14.3 -10 -8.8 -16.2 0 -16.2 Z';
const VISOR = 'M -11.8 -5.2 C -6 -8.6 6 -8.6 11.8 -5.2 C 12.5 -1.6 12.3 1.2 11.2 3.3 C 6 5 -6 5 -11.2 3.3 C -12.3 1.2 -12.5 -1.6 -11.8 -5.2 Z';

/** Extra colours for V3 helmet accessories (generic objects, fixed here once). */
export const HELMET_V3_COLORS = {
  comms: '#1A1B1E',
  commsLed: '#39D98A',
  goggleStrap: '#6A4528',
  goggleFrame: '#C9A24A',
  goggleGlass: '#3A2A1C',
  fin: '#2E6BFF',
  rec: '#FF3B2A',
} as const;

const has = (look: RiderLook, k: string) => !!look.traits && (look.traits.accessories.includes(k) || look.traits.detail.includes(k));

/** Ep12: the helmet intercom, accessory 'intercom' (light off) or 'intercom-on' (small green light). A generic unit: no maker's shape, no lettering. */
export const INTERCOM_C = {body: '#26292F', face: '#33373F', lit: '#8E96A2', edge: '#D3D8DF', dial: '#4A505A', on: '#3BE08B', off: '#50555E', foam: '#1B1D21'} as const;
/** null = this look carries no intercom; else whether its light is on. */
export const intercomOf = (look: RiderLook): null | boolean => (has(look, 'intercom-on') ? true : has(look, 'intercom') ? false : null);

/**
 * The intercom in the FRONT view, in helmet space (origin = helmet centre): on the rider's left, the viewer's right.
 * `turn` < 0 (looking to the viewer's left) brings that side of the shell round, so more of the unit shows; > 0 hides part of it.
 */
export const IntercomFront: React.FC<{on: boolean; turn?: number; pitch?: number}> = ({on, turn = 0, pitch = 0}) => {
  const t = Math.max(-1, Math.min(1, turn));
  const p = Math.max(-1, Math.min(1, pitch));
  const k = t < 0 ? 1 - t * 0.5 : 1 - t * 0.3;
  const body = 'M 12.2 1.4 C 14 0.9 16 1.1 17 2 C 18 3 18 5 17.8 7 C 17.6 9.2 17.2 11.2 15.8 11.9 C 14.6 12.4 12.8 12 11.8 11.4 C 11.4 8 11.6 4.4 12.2 1.4 Z';
  const cable = `M 12.6 11.4 C 12 14.6 ${9.8 + t * 1.6} 17.4 ${6 + t * 3} 17.3`;
  return (
    <g {...S} transform={`translate(${(t < 0 ? t * 3.4 : -t * 0.9).toFixed(2)} ${(p * 2).toFixed(2)})`}>
      <path d={cable} fill="none" stroke={INK} strokeWidth={1.7} />
      <path d={cable} fill="none" stroke={INTERCOM_C.lit} strokeWidth={0.6} />
      <ellipse cx={5.4 + t * 3} cy={17} rx={1.9} ry={1.35} fill={INTERCOM_C.foam} stroke={INTERCOM_C.lit} strokeWidth={0.35} />
      <g transform={`translate(${(12 * (1 - k)).toFixed(2)} 0) scale(${k.toFixed(3)} 1)`}>
        <path d={body} fill="none" stroke={INTERCOM_C.edge} strokeWidth={1.6} />
        <path d="M 17 4.2 L 18.3 4.5 C 18.9 4.7 19 5.4 19 6.2 C 19 7.2 18.8 8 18.2 8.2 L 16.8 8.4 Z" fill={INTERCOM_C.dial} stroke={INTERCOM_C.edge} strokeWidth={0.45} />
        <path d={body} fill={INTERCOM_C.body} strokeWidth={0.7} />
        <path d="M 13 2.6 C 14.4 2.1 15.7 2.2 16.3 2.9 C 17 3.8 17 5.4 16.8 7" fill="none" stroke={INTERCOM_C.lit} strokeWidth={0.6} />
        <path d="M 13 8.6 L 16 8.9 M 12.9 10 L 15.6 10.3" stroke={INTERCOM_C.dial} strokeWidth={0.55} />
      </g>
      <g transform={`translate(${(14.6 * k + 12 * (1 - k)).toFixed(2)} 5.4)`}>
        {on && <circle r={2.7} fill={INTERCOM_C.on} opacity={0.3} stroke="none" />}
        <circle r={1.05} fill={on ? INTERCOM_C.on : INTERCOM_C.off} strokeWidth={0.3} />
        {on && <circle r={0.45} fill="#E4FFF1" stroke="none" />}
      </g>
    </g>
  );
};

/**
 * V3 full-face helmet, front view. Opaque visor with a live reflection (never any eyes), cut shadow,
 * warm rim, vents and screws, plus each rider's helmet signature: Captain's comms unit, Plan's retro
 * goggles worn up on the brow, the Creator's helmet + chin cams (REC dot), Latif's scuffs and
 * cracked-open visor, Chaprii's fin and stickers, Nomad's sun-bleached dusty peak.
 */
export const HelmetFrontV3: React.FC<{look: RiderLook; frame: number; turn?: number; pitch?: number; extras?: boolean; pulse?: number; /** drawn on the glass, clipped to it */ art?: React.ReactNode}> = ({look, frame, turn = 0, pitch = 0, extras = true, pulse = 0, art}) => {
  const uid = cleanId(useId());
  const h = look.helmet;
  // the Ep08 shells (retro / motocross / sport) are their own drawings
  if (isEp08Helmet(h.style)) return <HelmetFrontEp08 look={look} frame={frame} turn={turn} pitch={pitch} pulse={pulse} />;
  if (h.style === 'fighter') return <PriyaHelmetFront look={look} frame={frame} turn={turn} pitch={pitch} pulse={pulse} art={art} />; // Ep09
  const at = Math.min(1, Math.abs(turn));
  const sg = turn < 0 ? -1 : 1;
  const ex = Math.max(0, (at - 0.55) / 0.45);
  const tx = turn * 4 + sg * ex * 3.8;
  const sx = 1 - at * 0.14 - ex * 0.16;
  const pc = Math.max(-1, Math.min(1, pitch));
  const ty = pc * 5.6;
  const sy = 1 - Math.abs(pc) * 0.2;
  const face = `translate(${tx} ${ty}) scale(${sx} ${sy})`;
  // things bolted to the shell ride with the turn, a little less than the face does
  const onShell = `translate(${turn * 2.6} ${pc * 2.2})`;
  const adv = h.style === 'adventure';
  const kind = visorKindOf(look);
  const matte = has(look, 'scuffed-helmet') || has(look, 'sun-bleached-peak');
  const gloss = has(look, 'gloss-everything');
  const cut = cutOf(h.base);
  const rim = rimOf(h.base);
  const crack = has(look, 'visor-cracked-open');
  const accentLit = lightOf(h.accent, 0.4);
  const rec = (((frame % 30) + 30) % 30) < 19;
  const led = (((frame % 52) + 52) % 52) < 6;
  return (
    <g {...S}>
      <defs>
        <clipPath id={`${uid}-s`}>
          <path d={SHELL} />
        </clipPath>
        <clipPath id={`${uid}-v`}>
          <path d={VISOR} transform={face} />
        </clipPath>
      </defs>
      {/* neck roll under the shell */}
      <path d="M -8.6 15.6 C -5 18.4 5 18.4 8.6 15.6 L 7.8 19 C 4.4 20.6 -4.4 20.6 -7.8 19 Z" fill="#131416" strokeWidth={DETAIL} />
      {/* v4: neck roll padding seams with a lit top edge, chin strap with its buckle just under the chin bar */}
      <path d="M -5 17.4 L -4.6 19.6 M -1.6 17.8 L -1.6 20.1 M 1.6 17.8 L 1.6 20.1 M 5 17.4 L 4.6 19.6" stroke="#34373C" strokeWidth={0.4} />
      <path d="M -7.2 17.3 C -4 18.9 4 18.9 7.2 17.3" fill="none" stroke="#4A4D54" strokeWidth={0.4} />
      <path d="M -5.6 19.6 C -2.6 21.4 2.6 21.4 5.6 19.6 L 5.2 21 C 2.4 22.5 -2.4 22.5 -5.2 21 Z" fill="#26282C" strokeWidth={0.4} />
      <rect x={1.4} y={20.3} width={2.6} height={1.7} rx={0.4} fill="#B9BEC5" strokeWidth={0.3} />
      {/* Chaprii: fin on the crown (behind the shell edge) */}
      {extras && has(look, 'helmet-fin') && (
        <g transform={`translate(${turn * 3.4} ${pc * 1.6})`}>
          <path d="M -2.6 -14.8 C -1.9 -19.4 0 -23.2 2.5 -24.8 C 2.3 -21 2.9 -18 3.8 -14.6 Z" fill={HELMET_V3_COLORS.fin} strokeWidth={CONTOUR} />
          <path d="M -2.6 -14.8 C -1.9 -19.4 0 -23.2 2.5 -24.8 C 1 -21.6 0.2 -18.4 -0.2 -14.7 Z" fill={mix(HELMET_V3_COLORS.fin, '#000', 0.35)} stroke="none" />
          <path d="M 2.2 -23.4 C 2.2 -20.6 2.6 -18 3.2 -15.6" fill="none" stroke="#BFD4FF" strokeWidth={0.5} />
        </g>
      )}
      <path d={SHELL} fill={INK} strokeWidth={CONTOUR * 2} />
      <path d={SHELL} fill={shellFill(look)} stroke="none" />
      <g clipPath={`url(#${uid}-s)`}>
        {h.stripe && (
          <g transform={face}>
            <path d="M -2.8 -17 L 2.8 -17 L 2.4 -7 L -2.4 -7 Z" fill={h.stripe} stroke="none" />
            <path d="M -2.8 -17 L -2.4 -7 M 2.8 -17 L 2.4 -7" stroke={INK} strokeWidth={DETAIL * 0.7} opacity={0.5} />
            <path d="M -16 2 C -12 -2 -10 -6 -9 -12 L -6.8 -12.8 C -7.6 -6 -9 -1 -12.6 5.6 Z" fill={h.accent} stroke="none" />
            <path d="M 16 2 C 12 -2 10 -6 9 -12 L 6.8 -12.8 C 7.6 -6 9 -1 12.6 5.6 Z" fill={h.accent} stroke="none" />
            <path d="M 15.4 4.6 C 12.6 0 11 -5 10.2 -11.6" fill="none" stroke={accentLit} strokeWidth={0.4} opacity={0.8} />
          </g>
        )}
        {/* ONE cut shadow on the side away from the sun + under the chin bar */}
        <path d="M -16 -18 C -8.6 -10 -6.4 4 -2.6 20 L -16 20 Z" fill={cut} opacity={0.88} stroke="none" />
        <path d="M -16 13.6 C -6 12 6 12 16 13.6 L 16 20 L -16 20 Z" fill={mix(cut, COOL, 0.3)} opacity={0.85} stroke="none" />
        {/* deep turn: the back of the shell rolls into view */}
        {ex > 0 && (
          <g opacity={Math.min(1, ex * 1.4)}>
            <path d={`M ${-sg * 15} -17 C ${-sg * (15 - 7 * ex)} -10 ${-sg * (15 - 8 * ex)} 6 ${-sg * (15 - 5 * ex)} 18 L ${-sg * 16} 18 Z`} fill={cut} stroke="none" />
            <path d={`M ${-sg * (15 - 7.6 * ex)} -9 C ${-sg * (15 - 8.6 * ex)} -2 ${-sg * (15 - 8.4 * ex)} 6 ${-sg * (15 - 6 * ex)} 12`} fill="none" strokeWidth={DETAIL} opacity={0.5} />
          </g>
        )}
        {/* finish: gloss highlight, or a soft matte sheen */}
        {matte ? (
          <path d="M 2 -14.4 C 7 -13.6 10.6 -10.6 11.8 -6.6 C 9.4 -9 6 -11.6 2 -14.4 Z" fill="#FFFFFF" opacity={0.22} stroke="none" />
        ) : (
          <>
            <path d="M 1.6 -14.6 C 6.6 -14.2 10.6 -11.4 12 -7.2 C 9.6 -9.8 6 -12.2 1.6 -14.6 Z" fill="#FFFFFF" opacity={0.78} stroke="none" />
            <ellipse cx={-4} cy={-12.4} rx={3.2} ry={1.2} fill="#FFFFFF" opacity={0.25} transform="rotate(-18 -4 -12.4)" stroke="none" />
            {gloss && <path d="M 11.6 2 C 12.6 5 12 9 10.2 12.2" fill="none" stroke="#FFFFFF" strokeWidth={0.9} opacity={0.7} />}
            {gloss && <path d="M -11.4 -8 C -9 -12 -6 -14 -3 -14.8" fill="none" stroke="#9FC0FF" strokeWidth={0.7} opacity={0.55} />}
          </>
        )}
        {/* scuffs and scratches (Latif) */}
        {has(look, 'scuffed-helmet') &&
          [0, 1, 2, 3, 4].map((i) => {
            const x = -11 + hash01(look.id, i) * 21;
            const y = 6.5 + hash01(look.id, i + 9) * 7;
            const l = 1.4 + hash01(look.id, i + 20) * 2.6;
            return <path key={i} d={`M ${x} ${y} l ${l} ${-l * 0.45}`} stroke={i % 2 ? '#D9DCE0' : '#3B3E44'} strokeWidth={0.4} opacity={0.75} />;
          })}
        {has(look, 'scuffed-helmet') && <path d="M 5.4 -13.2 l 3.2 1.9 M 6.4 -11.2 l 2 1.2 M -9.6 -9.6 l 2.6 -2.2" stroke="#D9DCE0" strokeWidth={0.4} opacity={0.7} />}
        {/* mud flecks (Nomad) */}
        {has(look, 'mud-flecks') &&
          [0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={-11 + hash01(look.id, i + 3) * 22} cy={8 + hash01(look.id, i + 31) * 8} r={0.3 + hash01(look.id, i + 50) * 0.5} fill="#8A6B45" opacity={0.75} stroke="none" />)}
      </g>
      {/* crown intakes + brow vent */}
      <g clipPath={`url(#${uid}-s)`}>
        <g transform={face}>
          {!h.stripe && !has(look, 'helmet-x') && (
            <g>
              <rect x={-2.8} y={-14.8} width={5.6} height={3.4} rx={1.2} fill={h.accent} strokeWidth={DETAIL} />
              <path d="M -1.6 -13.8 L 1.6 -13.8 M -1.6 -12.6 L 1.6 -12.6" stroke={accentLit} strokeWidth={0.4} />
            </g>
          )}
          {!has(look, 'helmet-x') && [-1, 1].map((s) => (
            <g key={s}>
              <path d={`M ${s * 5} -13.6 L ${s * 8.2} -12 L ${s * 8} -10.6 L ${s * 4.8} -11.8 Z`} fill={h.accent} strokeWidth={DETAIL * 0.8} />
              <path d={`M ${s * 5.4} -12.6 L ${s * 7.6} -11.5`} stroke={accentLit} strokeWidth={0.35} />
            </g>
          ))}
          {/* Newbie: painted X on the brow (the ones on the sides roll into view as the head turns) */}
          {has(look, 'helmet-x') && <HelmetX y={-12.2} w={5.6} h={3.9} s={2.5} />}
          {has(look, 'helmet-x') && ex > 0 && <HelmetX x={-sg * 14.2} y={-1} w={1.4 + ex * 1.8} h={4.2} s={2} />}
          {/* visor gasket */}
          <path d={VISOR} fill={INK} strokeWidth={2.8} />
        </g>
      </g>
      {/* the glass: opaque, alive */}
      <g clipPath={`url(#${uid}-v)`}>
        <g transform={`translate(${tx} ${ty - 1.6 * sy}) scale(${sx} ${sy})`}>
          <VisorGlass kind={kind} uid={uid} frame={frame} turn={turn} pitch={pc} pulse={pulse} />
        </g>
        <g transform={face}>
          <path d="M -10.6 -5.2 C -5 -7.8 5 -7.8 10.6 -5.2" fill="none" stroke="#FFFFFF" strokeWidth={0.55} opacity={0.5} />
          {/* Latif: the visor sits cracked open a few mm. A dark gap, nothing visible inside. */}
          {crack && (
            <g>
              <path d="M -12.4 1.2 C -6 3.2 6 3.2 12.4 1.2 L 12.4 6 L -12.4 6 Z" fill="#050608" stroke="none" />
              <path d="M -11.6 1 C -6 2.9 6 2.9 11.6 1" fill="none" stroke="#E9EEF4" strokeWidth={0.5} opacity={0.85} />
              <path d="M -11.6 0.2 C -6 2.1 6 2.1 11.6 0.2" fill="none" stroke={INK} strokeWidth={0.5} opacity={0.6} />
            </g>
          )}
          {art}
        </g>
      </g>
      <g clipPath={`url(#${uid}-s)`}>
        <g transform={face}>
          <path d={VISOR} fill="none" strokeWidth={DETAIL} />
          {/* lift tab on the visor's lower edge */}
          <path d="M -8.6 3.9 L -6 4.4 L -6.2 5.7 L -8.6 5.2 Z" fill={mix(h.accent, '#000', 0.1)} strokeWidth={DETAIL * 0.7} />
          {/* pivot covers with a screw slot */}
          {[-1, 1].map((s) => (
            <g key={s}>
              <circle cx={s * 12.6} cy={-1.4} r={1.55} fill={mix(h.accent, '#000', 0.2)} strokeWidth={DETAIL} />
              <path d={`M ${s * 12.6 - 0.8} -1.9 L ${s * 12.6 + 0.8} -0.9`} stroke={accentLit} strokeWidth={0.35} />
            </g>
          ))}
          {/* chin vent with mesh */}
          <path d="M -4 7.4 C -2 6.6 2 6.6 4 7.4 L 3.2 13.6 C 1.6 14.4 -1.6 14.4 -3.2 13.6 Z" fill={h.accent} strokeWidth={DETAIL} />
          {[8.6, 9.9, 11.2, 12.5].map((y) => (
            <line key={y} x1={-2.6} y1={y} x2={2.6} y2={y} stroke={accentLit} strokeWidth={0.5} />
          ))}
          <path d="M -1 7.6 L -0.8 13.6 M 1 7.6 L 0.8 13.6" stroke={accentLit} strokeWidth={0.3} opacity={0.7} />
          {/* side intakes */}
          <path d="M -10.2 9.4 L -7.2 10.6 L -7.4 11.8 L -9.8 11 Z" fill={h.accent} strokeWidth={DETAIL * 0.8} />
          <path d="M 10.2 9.4 L 7.2 10.6 L 7.4 11.8 L 9.8 11 Z" fill={h.accent} strokeWidth={DETAIL * 0.8} />
          {/* chin bar crease + breath-guard seam */}
          <path d="M -10.4 4.6 C -8 9 -6 12.4 -4.6 15.8 M 10.4 4.6 C 8 9 6 12.4 4.6 15.8" fill="none" strokeWidth={DETAIL} opacity={0.55} />
          <path d="M -9 5.6 C -4 7 4 7 9 5.6" fill="none" stroke={bevelOf(h.base)} strokeWidth={0.4} opacity={0.6} />
        </g>
      </g>
      {/* bottom rubber trim (looking up shows the underside of the chin bar) */}
      <path d="M -10 15.4 C -6.5 17.6 6.5 17.6 10 15.4" fill="none" strokeWidth={2.4} />
      {pc < 0 && <path d={`M -9.4 15.2 C -6 ${15.6 - pc * 2.6} 6 ${15.6 - pc * 2.6} 9.4 15.2`} fill={INK} strokeWidth={1.2} />}
      <path d={SHELL} fill="none" strokeWidth={CONTOUR} />
      {/* warm rim, sun side */}
      <path d="M 3 -15.2 C 9 -14.4 13 -9.6 13.4 -2.4 C 13.5 3 12.6 8 10.6 12" fill="none" stroke={rim} strokeWidth={0.95} opacity={0.95} />
      {/* ADV / MX helmets: long chin + peak */}
      {adv && (
        <g>
          <g transform={`translate(${tx} ${pc * 2.4}) scale(${sx} 1)`}>
            <path d="M -8.6 9.6 C -8.6 15.6 -5 20.4 0 20.6 C 5 20.4 8.6 15.6 8.6 9.6 C 5 8.4 -5 8.4 -8.6 9.6 Z" fill={h.base} strokeWidth={CONTOUR} />
            <path d="M -8.6 9.6 C -8.6 15.6 -5 20.4 0 20.6 C -1.6 16 -2.4 12 -2.6 8.9 C -5 9 -7 9.2 -8.6 9.6 Z" fill={cut} stroke="none" opacity={0.85} />
            <path d="M -3.6 11.2 L 3.6 11.2 L 2.6 17.4 C 1 18.4 -1 18.4 -2.6 17.4 Z" fill={h.accent} strokeWidth={DETAIL} />
            {[12.6, 14, 15.4, 16.8].map((y) => (
              <line key={y} x1={-2.4 + (y - 12.6) * 0.14} y1={y} x2={2.4 - (y - 12.6) * 0.14} y2={y} stroke={accentLit} strokeWidth={0.5} />
            ))}
            <path d="M 6.4 10.4 C 7 14.6 4.8 18.6 1.6 20" fill="none" stroke={rim} strokeWidth={0.7} />
          </g>
          <g transform={`translate(${tx} ${ty * 0.7}) scale(${sx} 1)`}>
            <path d="M -15.6 -9.2 C -8 -15 8 -15 15.6 -9.2 L 13.6 -5.4 C 6 -9.6 -6 -9.6 -13.6 -5.4 Z" fill={has(look, 'sun-bleached-peak') ? mix(h.base, '#E9DFC2', 0.55) : h.base} strokeWidth={CONTOUR} />
            <path d="M -13.6 -5.4 C -6 -9.6 6 -9.6 13.6 -5.4 L 13.1 -4.5 C 6 -8.5 -6 -8.5 -13.1 -4.5 Z" fill={INK} stroke="none" opacity={0.55} />
            <path d="M -13 -6.6 C -6 -10.6 6 -10.6 13 -6.6" fill="none" stroke={h.accent} strokeWidth={1.1} />
            <path d="M -15.6 -9.2 C -8 -15 -3 -14.6 -1 -14.4 L -2 -9 C -6 -8.6 -10 -7.4 -13.6 -5.4 Z" fill={cut} stroke="none" opacity={0.5} />
            {[-1, 1].map((s) => (
              <circle key={s} cx={s * 12.2} cy={-8.2} r={0.75} fill={mix(h.accent, '#FFFFFF', 0.25)} strokeWidth={0.3} />
            ))}
            <path d="M 2 -13.2 C 7 -12.8 11.6 -10.8 14.4 -9" fill="none" stroke={rim} strokeWidth={0.7} />
            {has(look, 'sun-bleached-peak') && [0, 1, 2, 3, 4, 5, 6].map((i) => <circle key={i} cx={-11 + hash01(look.id, i + 70) * 22} cy={-11.6 + hash01(look.id, i + 80) * 3.4} r={0.3 + hash01(look.id, i + 90) * 0.35} fill="#9A7B52" opacity={0.6} stroke="none" />)}
          </g>
        </g>
      )}
      {extras && (
        <g>
          {/* Plan: retro goggles worn UP on the brow, strap running round the shell */}
          {has(look, 'retro-goggles') && (
            <g transform={onShell}>
              {[-1, 1].map((s) => (
                <g key={s}>
                  <path d={`M ${s * 9.4} -12.4 C ${s * 12.4} -11.4 ${s * 14.4} -8.4 ${s * 15.2} -4.6 L ${s * 13} -4 C ${s * 12.4} -7.4 ${s * 10.8} -9.6 ${s * 8.8} -10.2 Z`} fill={HELMET_V3_COLORS.goggleStrap} strokeWidth={CONTOUR} />
                  <path d={`M ${s * 10.2} -11.2 C ${s * 12.4} -10.2 ${s * 13.6} -7.6 ${s * 14.2} -4.9`} fill="none" stroke="#3A2414" strokeWidth={0.5} strokeDasharray="0.9 0.9" />
                  <rect x={s > 0 ? 13 : -15.4} y={-7.6} width={2.4} height={2.6} rx={0.5} fill={HELMET_V3_COLORS.goggleFrame} strokeWidth={0.35} transform={`rotate(${s * 14} ${s * 14.2} -6.3)`} />
                </g>
              ))}
              {/* padded bridge */}
              <path d="M -2.2 -14.4 C -1 -15.2 1 -15.2 2.2 -14.4 L 2 -11.4 C 1 -12 -1 -12 -2 -11.4 Z" fill={HELMET_V3_COLORS.goggleStrap} strokeWidth={DETAIL} />
              {[-1, 1].map((s) => (
                <g key={'l' + s} transform={`translate(${s * 6} -13) rotate(${s * 9})`}>
                  <ellipse cx={0} cy={0} rx={4.9} ry={3.9} fill="#2A1B12" strokeWidth={CONTOUR} />
                  <ellipse cx={0} cy={0} rx={4.1} ry={3.1} fill={HELMET_V3_COLORS.goggleFrame} strokeWidth={0.35} />
                  <ellipse cx={0} cy={0} rx={3.3} ry={2.4} fill={HELMET_V3_COLORS.goggleGlass} strokeWidth={0.35} />
                  <path d="M -2.4 -0.4 C -1.4 -1.8 0.6 -2 2 -1.4" fill="none" stroke="#F3D9A4" strokeWidth={0.55} opacity={0.9} />
                  <path d="M 0.6 1.3 L 2.2 0.2" stroke="#FFFFFF" strokeWidth={0.4} opacity={0.55} />
                  <path d="M 1 -3.6 C 3 -3.2 4.4 -1.8 4.6 0" fill="none" stroke="#FFF3CF" strokeWidth={0.45} opacity={0.9} />
                </g>
              ))}
            </g>
          )}
          {/* Ep12: helmet intercom (takes the place of the Captain's comms unit: one unit, never two) */}
          {intercomOf(look) !== null && <IntercomFront on={!!intercomOf(look)} turn={turn} pitch={pc} />}
          {/* Captain: comms unit on the cheek, boom mic to the chin bar */}
          {has(look, 'comms-unit') && intercomOf(look) === null && (
            <g transform={`translate(${turn * 2.2} ${pc * 2})`}>
              <path d="M 15.4 4 L 16.6 -2.6" stroke={INK} strokeWidth={1.5} />
              <path d="M 15.4 4 L 16.6 -2.6" stroke="#3A3C42" strokeWidth={0.7} />
              <circle cx={16.7} cy={-3} r={0.8} fill="#3A3C42" strokeWidth={0.3} />
              <path d="M 12.4 3.2 L 16.2 3.6 C 17.4 3.8 17.9 4.6 17.8 5.8 L 17.2 10.6 C 17 11.8 16.2 12.4 15 12.2 L 11.6 11.6 Z" fill={HELMET_V3_COLORS.comms} strokeWidth={CONTOUR} />
              <path d="M 13 4.6 L 16 5" stroke="#55585F" strokeWidth={0.4} />
              <circle cx={15.9} cy={6.6} r={0.65} fill={led ? '#B8FFD9' : HELMET_V3_COLORS.commsLed} stroke="none" />
              {led && <circle cx={15.9} cy={6.6} r={1.7} fill={HELMET_V3_COLORS.commsLed} opacity={0.35} stroke="none" />}
              <rect x={12.9} y={7.6} width={3.4} height={1.1} rx={0.5} fill="#34363B" stroke="none" />
              <rect x={12.8} y={9.3} width={3.2} height={1.1} rx={0.5} fill="#34363B" stroke="none" />
              <path d="M 17 5 L 16.5 10.4" stroke="#6A6D74" strokeWidth={0.4} />
              {/* boom */}
              <path d="M 12.2 10.8 C 10.6 12.4 9 12.8 7.4 12.2" fill="none" stroke={INK} strokeWidth={1.5} />
              <path d="M 12.2 10.8 C 10.6 12.4 9 12.8 7.4 12.2" fill="none" stroke="#3A3C42" strokeWidth={0.6} />
              <ellipse cx={6.8} cy={12} rx={1.5} ry={1.15} fill="#1F2023" strokeWidth={0.35} />
            </g>
          )}
          {/* Creator: action cam on top, second cam on the chin bar, both recording */}
          {has(look, 'helmet-cam') && (
            <g transform={`translate(${turn * 2.6} ${-15.4 + pc * 1.2}) scale(1.28)`}>
              <path d="M -3.2 0.8 L 3.2 0.8 L 2.4 -1.6 L -2.4 -1.6 Z" fill="#2A2B2F" strokeWidth={DETAIL} />
              <path d="M -1.2 -1.4 L -1.2 -2.6 L 1.2 -2.6 L 1.2 -1.4" fill="#3A3C40" strokeWidth={0.3} />
              <rect x={-4} y={-8.2} width={8} height={5.8} rx={1.1} fill={EXTRA_COLORS.cam} strokeWidth={CONTOUR * 0.8} />
              <rect x={-4} y={-8.2} width={2.2} height={5.8} rx={1} fill="#0C0D0F" stroke="none" opacity={0.7} />
              <circle cx={-0.4} cy={-5.2} r={2} fill="#2E3440" strokeWidth={DETAIL} />
              <circle cx={-0.4} cy={-5.2} r={1.1} fill="#5D7FA8" stroke="none" />
              <circle cx={-0.9} cy={-5.7} r={0.38} fill="#FFFFFF" stroke="none" />
              <path d="M -3.2 -7.7 L 3.2 -7.7" stroke="#6A6D74" strokeWidth={0.4} />
              <circle cx={2.7} cy={-6.9} r={0.6} fill={rec ? HELMET_V3_COLORS.rec : '#5A1C16'} stroke="none" />
              {rec && <circle cx={2.7} cy={-6.9} r={1.5} fill={HELMET_V3_COLORS.rec} opacity={0.35} stroke="none" />}
            </g>
          )}
          {has(look, 'chin-cam') && (
            <g transform={`translate(${tx * 0.9 - 6.6} ${13.6 + pc * 2})`}>
              <rect x={-3.1} y={-2.5} width={6.2} height={5} rx={1} fill={EXTRA_COLORS.cam} strokeWidth={CONTOUR * 0.8} />
              <circle cx={-0.5} cy={0} r={1.6} fill="#2E3440" strokeWidth={DETAIL} />
              <circle cx={-0.5} cy={0} r={0.85} fill="#5D7FA8" stroke="none" />
              <circle cx={-0.9} cy={-0.4} r={0.3} fill="#FFFFFF" stroke="none" />
              <circle cx={2} cy={-1.3} r={0.55} fill={rec ? HELMET_V3_COLORS.rec : '#5A1C16'} stroke="none" />
              {rec && <circle cx={2} cy={-1.3} r={1.3} fill={HELMET_V3_COLORS.rec} opacity={0.35} stroke="none" />}
            </g>
          )}
          {/* Chaprii: too many generic stickers */}
          {has(look, 'too-many-stickers-generic') && (
            <g transform={onShell}>
              <path d="M 8.6 7.6 L 9.2 9 L 10.7 9.1 L 9.6 10.1 L 10 11.6 L 8.6 10.8 L 7.3 11.6 L 7.7 10.1 L 6.6 9.1 L 8.1 9 Z" fill="#F4F6FA" strokeWidth={0.3} />
              <path d="M -9.4 6.6 L -7.2 6.9 L -8.3 9 L -6.6 9.2 L -9.8 12.6 L -8.9 9.9 L -10.4 9.7 Z" fill="#FFD23A" strokeWidth={0.3} />
              <rect x={-12.4} y={-9.4} width={3.6} height={1.6} rx={0.3} fill="#F4F6FA" strokeWidth={0.25} transform="rotate(-50 -10.6 -8.6)" />
              <circle cx={10.4} cy={-10.4} r={1.1} fill="#FF3B2A" strokeWidth={0.25} />
            </g>
          )}
          {/* Latif: one tired generic sticker, peeling */}
          {has(look, 'scuffed-helmet') && (
            <g transform={onShell}>
              <path d="M 7 6.4 L 10.6 7.2 L 10 10 L 6.6 9.2 Z" fill="#E9E4D4" strokeWidth={0.3} />
              <path d="M 10.6 7.2 L 9.6 7.9 L 10.3 8.6 Z" fill="#BDB7A4" strokeWidth={0.25} />
            </g>
          )}
        </g>
      )}
    </g>
  );
};
