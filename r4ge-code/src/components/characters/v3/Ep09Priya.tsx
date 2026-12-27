import React, {useId} from 'react';
import {PRIYA_VISOR, RiderLook} from '../looks';
import {V, add, cleanId, mul} from '../parts/geom';
import {CONTOUR, DETAIL, INK, RIM} from '../parts/ink';
import {lightOf, mix} from '../parts/color';
import {shadowSide} from '../parts/Limb';
import {COOL, Plate, S, Stitch, Zip, cutOf, farOf, rimOf, threadOf} from './shade';
import {Skel} from './build';
import {Kit} from './kit';
import type {TorsoGeo} from './TorsoV3';
import {Print} from './Ep09Print';

/**
 * Episode 9: Dharma Priya, standing front rig parts. Everything here is reached through one-line hooks in the
 * shared V3 files (HelmetFrontV3, TorsoV3, ArmsV3, LegsV3, AccessoriesV3), keyed on her kit:
 *   helmet style 'fighter' · jacket 'ridetop' · pants 'print' · boots 'tall' · trait 'hydration-pack'.
 * Colours come from the look. The ONE neon is `look.helmet.stripe` (= `look.gloves.knuckle`); the visor mirror is
 * PRIYA_VISOR. No lettering, logo or maker's mark anywhere.
 */
export const neonOf = (look: RiderLook) => look.helmet.stripe ?? look.gloves.knuckle;
const n = (v: number) => v.toFixed(2);

// ───────────────────────────────────────────────────────────── visor

/**
 * The blue-violet mirror: fully opaque. Sky above a curved horizon, a darker ground below, two hard light
 * streaks and a sun glint that slide against the head turn. Local box x ±w, y ±h; the caller clips it.
 */
export const MirrorGlass: React.FC<{uid: string; frame: number; turn?: number; pitch?: number; pulse?: number; w?: number; h?: number}> = ({uid, frame, turn = 0, pitch = 0, pulse = 0, w = 13.6, h = 9}) => {
  const hY = 1.6 - pitch * 2.6;
  const drift = Math.sin(frame / 61) * 0.6;
  const sx = -turn * 5.4 + drift;
  return (
    <g stroke="none">
      <defs>
        <linearGradient id={`${uid}-mg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={PRIYA_VISOR.hi} />
          <stop offset="22%" stopColor={PRIYA_VISOR.a} />
          <stop offset="72%" stopColor={PRIYA_VISOR.b} />
          <stop offset="100%" stopColor="#2A0E66" />
        </linearGradient>
        <linearGradient id={`${uid}-md`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#060414" stopOpacity={0} />
          <stop offset="100%" stopColor="#060414" stopOpacity={0.55} />
        </linearGradient>
      </defs>
      <rect x={-w} y={-h} width={2 * w} height={2 * h} fill={`url(#${uid}-mg)`} />
      {/* the mirrored sky is brightest just above the horizon */}
      <path d={`M ${-w} ${hY - 3.6} Q 0 ${hY - 6.4} ${w} ${hY - 3.6} L ${w} ${hY + 1.5} Q 0 ${hY - 1.7} ${-w} ${hY + 1.5} Z`} fill="#9FD0FF" opacity={0.3} />
      <path d={`M ${-w} ${hY + 1.5} Q 0 ${hY - 1.7} ${w} ${hY + 1.5} L ${w} ${h} L ${-w} ${h} Z`} fill="#12083A" opacity={0.5} />
      {/* far skyline in the reflection */}
      <path d={`M ${-w} ${hY + 1.5} L ${-w} ${hY + 0.3} C ${-8 + sx} ${hY - 2} ${-5 + sx} ${hY - 0.4} ${-2 + sx} ${hY - 1.4} C ${1 + sx} ${hY - 2.4} ${4 + sx} ${hY - 0.6} ${7 + sx} ${hY - 1.3} C ${10 + sx} ${hY - 1.9} ${12 + sx} ${hY - 0.2} ${w} ${hY + 0.6} L ${w} ${hY + 1.5} Q 0 ${hY - 1.7} ${-w} ${hY + 1.5} Z`} fill="#1B0F52" opacity={0.7} />
      <path d={`M ${-w} ${hY + 1.5} Q 0 ${hY - 1.7} ${w} ${hY + 1.5}`} fill="none" stroke="#D9C8FF" strokeWidth={0.5} opacity={0.7} />
      <path d={`M ${sx * 1.4 - 0.35} ${hY - 0.1} L ${sx * 1.4 + 0.35} ${hY - 0.1} L ${sx * 0.6 + 4.4} ${h} L ${sx * 0.6 - 4.4} ${h} Z`} fill="#FFFFFF" opacity={0.1} />
      <g transform={`translate(${-turn * 2.6 + drift * 0.6} 0)`}>
        <path d={`M 2.6 ${-h} L 6.4 ${-h} L 1.4 ${h} L -2.4 ${h} Z`} fill={RIM} opacity={0.34} />
        <path d={`M 7.8 ${-h} L 9.1 ${-h} L 4.1 ${h} L 2.8 ${h} Z`} fill={RIM} opacity={0.24} />
      </g>
      <g transform={`translate(${7.4 - turn * 6.4} ${-4.8 - pitch * 1.4})`}>
        <circle r={2.2} fill="#FFFFFF" opacity={0.18 + 0.3 * pulse} />
        <path d="M 0 -1.9 L 0.42 -0.42 L 1.9 0 L 0.42 0.42 L 0 1.9 L -0.42 0.42 L -1.9 0 L -0.42 -0.42 Z" fill="#FFFFFF" />
      </g>
      <rect x={-w} y={-h} width={2 * w} height={2 * h} fill={`url(#${uid}-md)`} />
      {pulse > 0 && <rect x={-w} y={-h} width={2 * w} height={2 * h} fill="#FFFFFF" opacity={0.22 * pulse} />}
    </g>
  );
};

// ───────────────────────────────────────────────────────────── helmet, front

const SHELL =
  'M 0 -16.4 C 9.2 -16.4 14.6 -10.4 14.7 -1.6 C 14.8 5 13.3 10.6 10.4 14.2 L 6.8 17.1 C 3.8 18.3 -3.8 18.3 -6.8 17.1 L -10.4 14.2 ' +
  'C -13.3 10.6 -14.8 5 -14.7 -1.6 C -14.6 -10.4 -9.2 -16.4 0 -16.4 Z';
const VISOR = 'M -12.7 -7.2 C -6 -9.5 6 -9.5 12.7 -7.2 C 13.5 -3.4 13.2 0.8 12 3.7 C 8 5.3 4 5.9 0 5.9 C -4 5.9 -8 5.3 -12 3.7 C -13.2 0.8 -13.5 -3.4 -12.7 -7.2 Z';

/**
 * Compact street full-face, front view (frame of HelmetFrontV3: origin = helmet centre, neck pivot (0, 16)).
 * Round crown, a tall wide visor, an angular chin bar with a centre intake and two gills, a short chin curtain.
 * Paint: a neon band sweeping up and back from each cheek, a tapered neon panel over the crown between two grey
 * flanks. Reads at phone size as "black helmet, big blue visor, two neon slashes".
 */
export const PriyaHelmetFront: React.FC<{look: RiderLook; frame: number; turn?: number; pitch?: number; pulse?: number; art?: React.ReactNode}> = ({look, frame, turn = 0, pitch = 0, pulse = 0, art}) => {
  const uid = cleanId(useId());
  const h = look.helmet;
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
  const neon = neonOf(look);
  const neonDk = mix(neon, '#1A2400', 0.3);
  const grey = lightOf(h.accent, 0.1);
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
      {/* neck roll, chin curtain and the strap tail under the shell */}
      <path d="M -8.6 15.6 C -5 18.4 5 18.4 8.6 15.6 L 7.8 19.2 C 4.4 20.8 -4.4 20.8 -7.8 19.2 Z" fill="#131416" strokeWidth={DETAIL} />
      <path d="M -7.2 17.5 C -4 19.1 4 19.1 7.2 17.5" fill="none" stroke="#4A4D54" strokeWidth={0.4} />
      <path d="M -5.2 18.9 L -5 20 M -1.7 19.5 L -1.7 20.6 M 1.7 19.5 L 1.7 20.6 M 5.2 18.9 L 5 20" stroke={INK} strokeWidth={0.35} opacity={0.8} />
      <path d="M -5.6 19.8 C -2.6 21.6 2.6 21.6 5.6 19.8 L 5.2 21.2 C 2.4 22.7 -2.4 22.7 -5.2 21.2 Z" fill="#26282C" strokeWidth={0.4} />
      <rect x={1.4} y={20.5} width={2.6} height={1.7} rx={0.4} fill="#B9BEC5" strokeWidth={0.3} />
      <path d={SHELL} fill={INK} strokeWidth={CONTOUR * 2} />
      <path d={SHELL} fill={h.base} stroke="none" />
      <g clipPath={`url(#${uid}-s)`}>
        <g transform={face} stroke="none">
          {/* grey flanks and the neon panel over the crown */}
          {[-1, 1].map((s) => (
            <path key={s} d={`M ${s * 5.6} -18 L ${s * 12.6} -18 L ${s * 13.6} -9.6 L ${s * 4.4} -10.2 Z`} fill={grey} />
          ))}
          <path d="M -5 -18 L 5 -18 L 3.5 -9.9 L -3.5 -9.9 Z" fill={neon} />
          <path d="M -5 -18 L -3.5 -9.9 M 5 -18 L 3.5 -9.9" stroke={INK} strokeWidth={0.45} fill="none" opacity={0.85} />
          {/* the cheek bands: lower jaw to the side of the shell, widening as they sweep back */}
          {[-1, 1].map((s) => (
            <g key={'c' + s}>
              <path d={`M ${s * 3.6} 19 L ${s * 10.2} 5.6 L ${s * 16} 2.2 L ${s * 16} 9 L ${s * 9.2} 19 Z`} fill={neon} />
              <path d={`M ${s * 6.4} 19 L ${s * 11.6} 8.8 L ${s * 16} 6.2 L ${s * 16} 9 L ${s * 9.2} 19 Z`} fill={neonDk} opacity={0.4} />
              <path d={`M ${s * 3.6} 19 L ${s * 10.2} 5.6 L ${s * 16} 2.2`} fill="none" stroke={INK} strokeWidth={0.45} opacity={0.85} />
              <path d={`M ${s * 9.2} 19 L ${s * 16} 9`} fill="none" stroke={INK} strokeWidth={0.45} opacity={0.85} />
            </g>
          ))}
        </g>
        {/* ONE cut shadow on the side away from the sun + under the chin bar */}
        <path d="M -17 -18 C -8.6 -10 -6.4 4 -2.6 23 L -17 23 Z" fill={cut} opacity={0.7} stroke="none" />
        <path d="M -16 14.4 C -6 12.8 6 12.8 16 14.4 L 16 20 L -16 20 Z" fill={mix(cut, COOL, 0.3)} opacity={0.6} stroke="none" />
        {ex > 0 && <path d={`M ${-sg * 16} -17 C ${-sg * (16 - 7 * ex)} -10 ${-sg * (16 - 8 * ex)} 6 ${-sg * (16 - 5 * ex)} 20 L ${-sg * 17} 20 Z`} fill={cut} stroke="none" opacity={Math.min(1, ex * 1.4)} />}
        {/* gloss: one broad soft band and a sharp specular, upper right */}
        <path d="M 3.4 -15.2 C 8.6 -14.2 12.2 -10.4 13 -5.4 C 10.4 -9 7 -12.6 3.4 -15.2 Z" fill="#FFFFFF" opacity={0.5} stroke="none" />
        <path d="M -9 -11.6 C -6 -14.4 -2 -15.4 1.6 -15.3 C -2.4 -14.2 -5.6 -13 -9 -11.6 Z" fill="#FFFFFF" opacity={0.14} stroke="none" />
      </g>
      {/* visor: rubber gasket, the mirror, its edge highlight */}
      <path d={VISOR} transform={face} fill="#07080A" strokeWidth={CONTOUR * 1.7} />
      <g clipPath={`url(#${uid}-v)`}>
        <g transform={face}>
          <g transform="translate(0 -1.4)">
            <MirrorGlass uid={uid} frame={frame} turn={turn} pitch={pc} pulse={pulse} />
          </g>
          <path d="M -12 -6.4 C -6 -8.6 6 -8.6 12 -6.4" fill="none" stroke="#FFFFFF" strokeWidth={0.5} opacity={0.5} />
          {art}
        </g>
      </g>
      <path d={VISOR} transform={face} fill="none" strokeWidth={CONTOUR} />
      <g clipPath={`url(#${uid}-s)`}>
        <g transform={face}>
          {/* visor mechanism: pivot covers at the corners, the centre lock tab on the lower edge */}
          {[-1, 1].map((s) => (
            <g key={s}>
              <path d={`M ${s * 12.2} -4 L ${s * 14.2} -4.6 L ${s * 14.6} -0.2 L ${s * 12.6} 0.9 Z`} fill={h.accent} strokeWidth={DETAIL} />
              <circle cx={s * 13.4} cy={-1.8} r={0.55} fill={lightOf(h.accent, 0.4)} stroke="none" />
              {/* brow vents: a slat each side of the crown panel, lit lower lip */}
              <path d={`M ${s * 5.2} -12.9 L ${s * 9.2} -12.2 L ${s * 8.8} -10.8 L ${s * 5} -11.3 Z`} fill="#08090B" strokeWidth={DETAIL * 0.8} />
              <path d={`M ${s * 5.2} -11.2 L ${s * 8.7} -10.7`} stroke={lightOf(h.base, 0.45)} strokeWidth={0.35} />
              {/* chin gills */}
              <path d={`M ${s * 5.4} 8.8 L ${s * 8.2} 7.6 L ${s * 7.2} 10.8 L ${s * 5} 11.6 Z`} fill="#08090B" strokeWidth={DETAIL * 0.8} />
              <path d={`M ${s * 5.1} 11.7 L ${s * 7.1} 11`} stroke={lightOf(h.base, 0.45)} strokeWidth={0.3} />
            </g>
          ))}
          <path d="M -1.6 5.4 L 1.6 5.4 L 1.2 7.1 L -1.2 7.1 Z" fill={h.accent} strokeWidth={DETAIL * 0.8} />
          <path d="M -0.7 6.2 L 0.7 6.2" stroke={lightOf(h.accent, 0.45)} strokeWidth={0.3} />
          {/* centre chin intake with its slider and slats */}
          <path d="M -3.9 8.4 L 3.9 8.4 L 2.9 13.6 C 1.4 14.3 -1.4 14.3 -2.9 13.6 Z" fill={h.accent} strokeWidth={DETAIL} />
          {[9.6, 10.9, 12.2].map((y) => (
            <line key={y} x1={-2.8 + (y - 9.6) * 0.16} y1={y} x2={2.8 - (y - 9.6) * 0.16} y2={y} stroke="#08090B" strokeWidth={0.6} />
          ))}
          <path d="M -3.7 8.7 L 3.7 8.7" stroke={lightOf(h.accent, 0.4)} strokeWidth={0.35} />
          {/* part line of the chin bar */}
          <path d="M -11 5.2 C -6 7 6 7 11 5.2" fill="none" strokeWidth={DETAIL} opacity={0.45} />
          <path d="M -9.4 14.6 C -5 16.4 5 16.4 9.4 14.6" fill="none" strokeWidth={DETAIL} opacity={0.4} />
        </g>
      </g>
      <path d="M -6.8 17.1 C -3.8 18.3 3.8 18.3 6.8 17.1" fill="none" strokeWidth={2.2} />
      <path d={SHELL} fill="none" strokeWidth={CONTOUR} />
      <path d="M 3 -15.5 C 9 -14.7 13.2 -9.8 13.7 -2.4 C 13.8 3 12.9 7.8 11 11.6" fill="none" stroke={rim} strokeWidth={0.95} opacity={0.95} />
    </g>
  );
};

// ───────────────────────────────────────────────────────────── riding hoodie

type TP = {look: RiderLook; kit: Kit; sk: Skel; g: TorsoGeo; uid: string; frame: number; extras: boolean};

/** Inside the torso clip: relaxed zip-front riding hoodie. Plain black, told apart by tone, seams and a lit edge. */
export const PriyaTop: React.FC<TP> = ({look, kit, g}) => {
  const j = look.jacket;
  const {Ys, T, cw, ww, hw, hemY} = g;
  return (
    <g>
      {[-1, 1].map((s) => (
        <g key={s}>
          {/* side panel, a tone lighter, from the armpit to the hem */}
          <path d={`M ${s * (cw + 6)} ${T(0.3)} L ${s * cw * 0.8} ${T(0.37)} C ${s * ww * 0.9} ${T(0.54)} ${s * ww * 0.8} ${T(0.74)} ${s * hw * 0.84} ${hemY + 5} L ${s * (cw + 9)} ${hemY + 5} Z`} fill={j.panel} stroke="none" />
          <path d={`M ${s * cw * 0.8} ${T(0.37)} C ${s * ww * 0.9} ${T(0.54)} ${s * ww * 0.8} ${T(0.74)} ${s * hw * 0.84} ${hemY + 5}`} fill="none" strokeWidth={DETAIL} />
          <Stitch d={`M ${s * (cw * 0.8 - 1.1)} ${T(0.39)} C ${s * (ww * 0.9 - 1.1)} ${T(0.55)} ${s * (ww * 0.8 - 1.1)} ${T(0.74)} ${s * (hw * 0.84 - 1.1)} ${hemY - 3.6}`} on={j.base} />
          {/* raglan seam, collar to armpit: the shoulder armour sits under it */}
          <path d={`M ${s * 6.6} ${Ys(-6.4)} C ${s * cw * 0.5} ${Ys(-2)} ${s * cw * 0.8} ${Ys(4)} ${s * (cw - 1.2)} ${T(0.3)}`} fill="none" strokeWidth={DETAIL} opacity={0.85} />
          <Stitch d={`M ${s * 7.6} ${Ys(-7)} C ${s * (cw * 0.5 + 1)} ${Ys(-2.8)} ${s * (cw * 0.8 + 1)} ${Ys(3)} ${s * (cw - 0.3)} ${T(0.27)}`} on={j.base} opacity={0.7} />
          {/* chest armour pocket, only its stitched outline shows */}
          <path d={`M ${s * 3.4} ${Ys(3)} C ${s * 6} ${Ys(1.6)} ${s * cw * 0.56} ${Ys(3)} ${s * cw * 0.62} ${Ys(7)} C ${s * cw * 0.62} ${T(0.36)} ${s * cw * 0.5} ${T(0.44)} ${s * 3.4} ${T(0.46)} Z`} fill={lightOf(j.base, 0.035)} stroke="none" />
          <Stitch d={`M ${s * 3.4} ${Ys(3)} C ${s * 6} ${Ys(1.6)} ${s * cw * 0.56} ${Ys(3)} ${s * cw * 0.62} ${Ys(7)} C ${s * cw * 0.62} ${T(0.36)} ${s * cw * 0.5} ${T(0.44)} ${s * 3.4} ${T(0.46)}`} on={j.base} opacity={0.6} />
          {/* slanted hand pocket: welt, zip and pull */}
          <path d={`M ${s * ww * 0.22} ${T(0.63)} L ${s * ww * 0.7} ${T(0.83)}`} stroke={INK} strokeWidth={2.2} />
          <path d={`M ${s * ww * 0.22} ${T(0.63)} L ${s * ww * 0.7} ${T(0.83)}`} stroke={j.trim} strokeWidth={1.3} />
          <Zip d={`M ${s * ww * 0.24} ${T(0.64)} L ${s * ww * 0.68} ${T(0.822)}`} metal={kit.metal} pull={[s * ww * 0.68, T(0.822)]} ang={s * 62} w={0.7} />
          {/* relaxed cloth: soft folds at the waist */}
          <path d={`M ${s * ww * 0.94} ${T(0.6)} c ${-s * 2.6} 1.6 ${-s * 4.6} 2 ${-s * 6.4} 1.4 M ${s * ww * 0.9} ${T(0.7)} c ${-s * 2} 1.4 ${-s * 3.6} 1.6 ${-s * 5} 1`} fill="none" strokeWidth={DETAIL * 0.8} opacity={0.5} />
        </g>
      ))}
      {/* storm placket with the two-way zip down the middle */}
      <path d={`M -1.9 ${Ys(-7)} L 1.9 ${Ys(-7)} L 1.9 ${hemY + 2} L -1.9 ${hemY + 2} Z`} fill={lightOf(j.base, 0.03)} stroke="none" />
      <path d={`M -1.9 ${Ys(-7)} L -1.9 ${hemY + 2} M 1.9 ${Ys(-7)} L 1.9 ${hemY + 2}`} strokeWidth={DETAIL * 0.8} opacity={0.6} />
      <Zip d={`M 0 ${Ys(-7)} L 0 ${hemY + 2}`} metal={kit.metal} pull={[0, Ys(-2.6)]} w={1} />
      <rect x={-0.9} y={hemY - 6.4} width={1.8} height={1.6} rx={0.3} fill={kit.metal} strokeWidth={0.3} />
      {/* ribbed hem band */}
      <path d={`M -40 ${hemY - 3.6} C -10 ${hemY - 1.8} 10 ${hemY - 1.8} 40 ${hemY - 3.6} L 40 ${hemY + 5} L -40 ${hemY + 5} Z`} fill={j.trim} strokeWidth={DETAIL} />
      {Array.from({length: 23}).map((_, i) => {
        const x = (i - 11) * 1.75;
        return <path key={i} d={`M ${n(x)} ${n(hemY - 2.3 - Math.abs(x) * 0.028)} L ${n(x * 1.01)} ${n(hemY + 3)}`} stroke={INK} strokeWidth={0.3} opacity={0.55} />;
      })}
      <path d={`M -40 ${hemY - 2.6} C -10 ${hemY - 0.8} 10 ${hemY - 0.8} 40 ${hemY - 2.6}`} fill="none" stroke={lightOf(j.trim, 0.22)} strokeWidth={0.35} opacity={0.8} />
    </g>
  );
};

/** The hood lying round the neck, its drawcords with metal tips (drawn in place of the stand collar). */
export const PriyaCollar: React.FC<TP> = ({look, kit, g}) => {
  const j = look.jacket;
  const {Ys} = g;
  const hood = lightOf(j.base, 0.05);
  return (
    <g>
      {/* the hood bunched behind the neck */}
      <path d={`M -12.6 ${Ys(-7.4)} C -11 ${Ys(-15)} 11 ${Ys(-15)} 12.6 ${Ys(-7.4)} C 8 ${Ys(-9.6)} -8 ${Ys(-9.6)} -12.6 ${Ys(-7.4)} Z`} fill={j.trim} strokeWidth={CONTOUR} />
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M ${s * 1.6} ${Ys(-4.6)} C ${s * 4.6} ${Ys(-9)} ${s * 9} ${Ys(-12.2)} ${s * 12.8} ${Ys(-10.6)} C ${s * 14.8} ${Ys(-8)} ${s * 13.2} ${Ys(-3.6)} ${s * 9.4} ${Ys(-1)} C ${s * 6.4} ${Ys(0.6)} ${s * 3.2} ${Ys(-1.6)} ${s * 1.6} ${Ys(-4.6)} Z`} fill={s < 0 ? farOf(hood) : hood} strokeWidth={CONTOUR} />
          <path d={`M ${s * 4} ${Ys(-5.6)} C ${s * 6.6} ${Ys(-8.6)} ${s * 9.6} ${Ys(-10.2)} ${s * 12} ${Ys(-9.6)}`} fill="none" strokeWidth={DETAIL * 0.8} opacity={0.55} />
          <Stitch d={`M ${s * 2.8} ${Ys(-4.2)} C ${s * 4.4} ${Ys(-1.6)} ${s * 6.6} ${Ys(-0.6)} ${s * 9} ${Ys(-2)}`} on={hood} opacity={0.7} />
          {/* eyelet + drawcord with a metal tip */}
          <circle cx={s * 4.2} cy={Ys(-3)} r={0.75} fill={kit.metal} strokeWidth={0.3} />
          <path d={`M ${s * 4.2} ${Ys(-3)} C ${s * 4.9} ${Ys(1)} ${s * 3.9} ${Ys(4)} ${s * 4.5} ${Ys(s > 0 ? 8 : 6.4)}`} fill="none" stroke={INK} strokeWidth={1.3} />
          <path d={`M ${s * 4.2} ${Ys(-3)} C ${s * 4.9} ${Ys(1)} ${s * 3.9} ${Ys(4)} ${s * 4.5} ${Ys(s > 0 ? 8 : 6.4)}`} fill="none" stroke="#3B3D43" strokeWidth={0.65} />
          <rect x={s * 4.5 - 0.5} y={Ys(s > 0 ? 8 : 6.4)} width={1} height={2.2} rx={0.3} fill={kit.metal} strokeWidth={0.25} />
        </g>
      ))}
      <path d={`M 10 ${Ys(-11)} C 13 ${Ys(-10.4)} 13.8 ${Ys(-7.6)} 12.4 ${Ys(-4.8)}`} fill="none" stroke={rimOf(j.base)} strokeWidth={0.7} />
    </g>
  );
};

/** Shoulder: the armour is inside the cloth, so only a soft cap, its stitched pocket and the sleeve seam show.
 *  Local frame of the shoulder-protection group in UpperArmV3 (+y down the arm, +x to the outside). */
export const PriyaShoulder: React.FC<{look: RiderLook; far: boolean}> = ({look, far}) => {
  const j = look.jacket;
  const base = far ? farOf(j.base) : j.base;
  const cap = lightOf(base, 0.045);
  return (
    <g>
      <path d="M -7.6 -2.4 C -7.8 -7.6 6.8 -8.6 7.8 -3 C 8.4 1.8 6.2 6.2 0 7 C -6.2 6.2 -8 2 -7.6 -2.4 Z" fill={cap} strokeWidth={CONTOUR} />
      <Stitch d="M -6.4 -2 C -6.4 -6.2 5.6 -7 6.5 -2.6 C 7 1.2 5.2 4.6 0 5.4 C -5.2 4.6 -6.6 1.6 -6.4 -2 Z" on={cap} opacity={0.7} />
      <path d="M -4.6 1 c 2.8 1.5 5.6 1.3 8.4 -0.6" fill="none" strokeWidth={DETAIL * 0.8} opacity={0.45} />
      {/* sleeve seam and a soft fold below the cap */}
      <path d="M 2.4 7.4 L 2.2 19" stroke={INK} strokeWidth={DETAIL * 0.8} opacity={0.5} />
      <path d="M -4.6 12 c 2 1.2 3.8 1.1 5.6 -0.3" fill="none" strokeWidth={DETAIL * 0.8} opacity={0.4} />
      <path d="M 2 -7.4 C 5.4 -6.8 7 -5 7.2 -2.4" fill="none" stroke={rimOf(j.base)} strokeWidth={0.8} opacity={far ? 0.6 : 1} />
    </g>
  );
};

/** Elbow: stitched armour pocket under the cloth. Local frame of the elbow-protection group in ForearmV3. */
export const PriyaElbow: React.FC<{look: RiderLook; far: boolean}> = ({look, far}) => {
  const j = look.jacket;
  const base = far ? farOf(j.base) : j.base;
  const pad = lightOf(base, 0.04);
  return (
    <g>
      <ellipse cx={0} cy={0} rx={5} ry={6.2} fill={pad} strokeWidth={DETAIL} />
      <ellipse cx={0} cy={0} rx={3.9} ry={5.1} fill="none" stroke={threadOf(pad)} strokeWidth={0.32} strokeDasharray="1 1" opacity={0.75} />
      <path d="M -3 -2.2 c 2.2 1.2 4.2 1.1 6.2 -0.5 M -2.8 1.2 c 2 1.1 4 1 5.8 -0.5" fill="none" strokeWidth={DETAIL * 0.8} opacity={0.5} />
      <path d="M -0.6 -5.6 C 2.4 -5.4 4.2 -3 4.3 -0.4" fill="none" stroke={rimOf(j.base)} strokeWidth={0.6} opacity={far ? 0.5 : 0.9} />
    </g>
  );
};

// ───────────────────────────────────────────────────────────── legs

type Leg = {s: number; hip: V; knee: V; ankle: V};

/** The print on the pelvis and both legs, then the limb's own shading again on top (cut shadow, rim, side seam). */
export const PriyaLegPrint: React.FC<{look: RiderLook; legs: Leg[]; thigh: number; shin: number; pelvis: string; px: number; H: number; pw: number; uid: string}> = ({look, legs, thigh, shin, pelvis, px, H, pw, uid}) => {
  const p = look.pants;
  return (
    <g>
      <defs>
        <clipPath id={`${uid}-pp`}>
          <path d={pelvis} />
        </clipPath>
      </defs>
      {legs.map((l) => {
        const far = l.s < 0;
        const tone = far ? farOf : (c: string) => c;
        const base = tone(p);
        const segs: [V, V, number][] = [
          [l.hip, l.knee, thigh],
          [l.knee, l.ankle, shin],
        ];
        return (
          <g key={l.s}>
            {segs.map(([a, b, w], i) => (
              <Print key={i} look={look} a={a} b={b} wa={w} seed={11 + l.s * 3 + i * 7} id={`${uid}-pl${l.s > 0 ? 'r' : 'l'}${i}`} tone={tone} under={i === 1} />
            ))}
            {segs.map(([a, b, w], i) => {
              const off = mul(shadowSide(a, b), w * 0.29);
              const lit = mul(shadowSide(a, b), -(w * 0.5 - 0.95));
              const seam = mul(shadowSide(a, b), -l.s * w * 0.36 * (far ? -1 : 1));
              return (
                <g key={'s' + i}>
                  <line x1={a[0] + off[0]} y1={a[1] + off[1]} x2={b[0] + off[0]} y2={b[1] + off[1]} stroke={cutOf(base)} strokeWidth={w * 0.42} strokeLinecap="round" opacity={0.3} />
                  {/* outside leg seam, black piping */}
                  <line x1={a[0] + seam[0]} y1={a[1] + seam[1] + 3} x2={b[0] + seam[0]} y2={b[1] + seam[1] - 3} stroke={INK} strokeWidth={0.45} opacity={0.55} />
                  <line x1={a[0] + lit[0]} y1={a[1] + lit[1] + w * 0.15} x2={b[0] + lit[0]} y2={b[1] + lit[1] - w * 0.15} stroke={rimOf(p)} strokeWidth={0.9} strokeLinecap="round" opacity={far ? 0.5 : 0.85} />
                </g>
              );
            })}
          </g>
        );
      })}
      <path d={pelvis} fill={p} stroke="none" />
      <Print look={look} a={[px, H - 9]} b={[px, H + 12]} wa={pw * 2 + 2} seed={5} id={`${uid}-pp`} clip={`${uid}-pp`} />
    </g>
  );
};

/** Knee: a black stretch-and-armour panel across the front of the leg (accordion ribs above, CE pad pocket).
 *  Drawn inside Knee's transform; `k` is that transform's scale so the panel keeps the leg's real width. */
export const PriyaKnee: React.FC<{look: RiderLook; far: boolean; half: number; k: number}> = ({look, far, half, k}) => {
  const c0 = '#1C1D21';
  const fill = far ? farOf(c0) : c0;
  const w = (half + 0.5) / k;
  return (
    <g>
      <path d={`M ${-w} -7.4 C ${-w * 0.4} -8.6 ${w * 0.4} -8.6 ${w} -7.4 L ${w} 6.2 C ${w * 0.4} 8 ${-w * 0.4} 8 ${-w} 6.2 Z`} fill={fill} strokeWidth={DETAIL} />
      {/* accordion stretch ribs over the knee cap */}
      {[-5.6, -4.1].map((y) => (
        <path key={y} d={`M ${-w + 0.6} ${y} C ${-w * 0.4} ${y - 0.9} ${w * 0.4} ${y - 0.9} ${w - 0.6} ${y}`} fill="none" stroke={INK} strokeWidth={0.5} opacity={0.85} />
      ))}
      <path d={`M ${-w + 1} -4.9 C ${-w * 0.4} -5.8 ${w * 0.4} -5.8 ${w - 1} -4.9`} fill="none" stroke={lightOf(fill, 0.22)} strokeWidth={0.3} opacity={0.8} />
      {/* the pad pocket */}
      <path d={`M ${-w * 0.68} -2 C ${-w * 0.3} -3.2 ${w * 0.3} -3.2 ${w * 0.68} -2 L ${w * 0.6} 3.4 C ${w * 0.2} 5.8 ${-w * 0.2} 5.8 ${-w * 0.6} 3.4 Z`} fill={lightOf(fill, 0.07)} strokeWidth={DETAIL * 0.8} />
      <Stitch d={`M ${-w * 0.52} -1.1 C ${-w * 0.2} -2 ${w * 0.2} -2 ${w * 0.52} -1.1 L ${w * 0.45} 2.9 C ${w * 0.15} 4.6 ${-w * 0.15} 4.6 ${-w * 0.45} 2.9 Z`} on={fill} />
      <path d={`M ${w * 0.1} -2.8 C ${w * 0.4} -2.6 ${w * 0.6} -2 ${w * 0.62} -0.8`} fill="none" stroke={rimOf(c0)} strokeWidth={0.5} opacity={far ? 0.4 : 0.8} />
    </g>
  );
};

/**
 * Tall touring boot, front view, to just under the knee. Padded top collar, a bevelled shin plate with three
 * vent slots, two ratchet straps buckled on the outside, an accordion flex panel over the instep, ankle cup,
 * gear-shift pad on the left toe box, stitched toe cap, lugged sole with a welt.
 */
export const PriyaBootFront: React.FC<{look: RiderLook; kit: Kit; sk: Skel; s: number; toe: number}> = ({look, kit, sk, s, toe}) => {
  const b = look.boots;
  const far = s < 0;
  const base = far ? farOf(b.base) : b.base;
  const acc = far ? farOf(b.accent) : b.accent;
  const c = s * sk.feet;
  const t = s * toe;
  const hw = 7.3 + (sk.limb - 1) * 3;
  const top = -38.5;
  const cut = cutOf(base);
  const rim = rimOf(b.base);
  const o = s;
  const strap = (y: number, k: number) => (
    <g key={k}>
      <path d={`M ${c - o * (hw - 1.6)} ${y + 0.7} L ${c + o * (hw + 0.5)} ${y - 0.7}`} stroke={INK} strokeWidth={2.6} />
      <path d={`M ${c - o * (hw - 1.6)} ${y + 0.7} L ${c + o * (hw + 0.5)} ${y - 0.7}`} stroke={lightOf(acc, 0.04)} strokeWidth={1.6} />
      {/* ratchet teeth + buckle */}
      <path d={`M ${c - o * 2.6} ${y + 0.1} L ${c + o * 1.6} ${y - 0.35}`} stroke={INK} strokeWidth={0.9} strokeDasharray="0.35 0.55" strokeLinecap="butt" opacity={0.7} />
      <rect x={c + o * (hw - 2.6) - 1.7} y={y - 2.1} width={3.4} height={3.3} rx={0.55} fill={kit.metal} strokeWidth={0.35} />
      <path d={`M ${c + o * (hw - 2.6) - 0.9} ${y - 1.3} l 1.8 0`} stroke="#FFFFFF" strokeWidth={0.3} opacity={0.85} />
      <path d={`M ${c + o * (hw - 2.6) - 0.9} ${y + 0.3} l 1.8 0`} stroke={INK} strokeWidth={0.3} opacity={0.6} />
    </g>
  );
  const footTop = -12;
  const foot = `M ${c - hw - 0.4} ${footTop} L ${c + hw + 0.4} ${footTop} C ${c + hw + 1.8 + t} -7 ${c + hw + 2.2 + t} -2.6 ${c + hw + 1.2 + t} 0.6 L ${c - hw - 1.2 + t} 0.6 C ${c - hw - 2.2 + t} -2.6 ${c - hw - 1.8 + t} -7 ${c - hw - 0.4} ${footTop} Z`;
  return (
    <g {...S}>
      {/* shaft: a touch wider at the top where it takes the trouser leg */}
      <path d={`M ${c - hw - 0.5} ${top} L ${c + hw + 0.5} ${top} C ${c + hw + 0.4} ${top + 14} ${c + hw - 0.5} -18 ${c + hw - 0.1} -9 L ${c - hw + 0.1} -9 C ${c - hw + 0.5} -18 ${c - hw - 0.4} ${top + 14} ${c - hw - 0.5} ${top} Z`} fill={base} strokeWidth={CONTOUR} />
      <path d={`M ${c - hw - 0.5} ${top} L ${c - hw * 0.36} ${top} L ${c - hw * 0.34} -9 L ${c - hw + 0.1} -9 C ${c - hw + 0.5} -18 ${c - hw - 0.4} ${top + 14} ${c - hw - 0.5} ${top} Z`} fill={cut} stroke="none" />
      {/* shin plate */}
      <Plate d={`M ${c - 3.5} ${top + 4.2} L ${c + 3.5} ${top + 4.2} L ${c + 2.8} -17.4 L ${c} -16.2 L ${c - 2.8} -17.4 Z`} fill={acc} lit={`M ${c - 3.1} ${top + 4.7} L ${c + 3.1} ${top + 4.7} L ${c + 2.5} -18`} dark={`M ${c - 3} ${top + 7} L ${c - 2.5} -17.6`}>
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M ${c - 1.7} ${top + 8 + i * 1.9} l 3.4 0`} stroke={INK} strokeWidth={0.55} opacity={0.75} />
        ))}
        <path d={`M ${c - 2.9} -24 L ${c + 2.9} -24`} strokeWidth={DETAIL * 0.8} opacity={0.6} />
      </Plate>
      {strap(top + 8.6, 0)}
      {strap(-20.6, 1)}
      {/* padded top collar with its stitched rolls and the pull loop at the back */}
      <path d={`M ${c - hw - 0.7} ${top - 0.2} L ${c + hw + 0.7} ${top - 0.2} L ${c + hw + 0.6} ${top + 3.4} C ${c + 3} ${top + 4.4} ${c - 3} ${top + 4.4} ${c - hw - 0.6} ${top + 3.4} Z`} fill={lightOf(base, 0.07)} strokeWidth={DETAIL} />
      <Stitch d={`M ${c - hw} ${top + 1.5} C ${c - 3} ${top + 2.3} ${c + 3} ${top + 2.3} ${c + hw} ${top + 1.5}`} on={base} />
      {/* accordion flex panel over the instep, ankle cup on the outside */}
      {[-16, -14.3, -12.6].map((y) => (
        <path key={y} d={`M ${c - hw + 1.2} ${y} C ${c - 2.4} ${y + 1.3} ${c + 2.4} ${y + 1.3} ${c + hw - 1.2} ${y}`} fill="none" stroke={INK} strokeWidth={0.5} opacity={0.8} />
      ))}
      <circle cx={c + o * (hw - 1.9)} cy={-13.6} r={1.9} fill={acc} strokeWidth={DETAIL} />
      <circle cx={c + o * (hw - 1.9)} cy={-13.6} r={0.7} fill={INK} stroke="none" opacity={0.6} />
      {/* foot */}
      <path d={foot} fill={base} strokeWidth={CONTOUR} />
      <path d={`M ${c - hw - 0.4} ${footTop} L ${c - hw * 0.3} ${footTop} L ${c - hw * 0.3 + t * 0.4} 0.6 L ${c - hw - 1.2 + t} 0.6 C ${c - hw - 2.2 + t} -2.6 ${c - hw - 1.8 + t} -7 ${c - hw - 0.4} ${footTop} Z`} fill={cut} stroke="none" />
      {/* toe cap + stitching, shift pad on the left boot (viewer's right) */}
      <path d={`M ${c - 5.4 + t} -6.4 C ${c - 3 + t} -8.6 ${c + 3 + t} -8.6 ${c + 5.4 + t} -6.4 L ${c + hw + 1 + t} -1.6 L ${c - hw - 1 + t} -1.6 Z`} fill={acc} strokeWidth={DETAIL} />
      <Stitch d={`M ${c - 4.8 + t} -5.7 C ${c - 3 + t} -7.6 ${c + 3 + t} -7.6 ${c + 4.8 + t} -5.7`} on={acc} />
      {s > 0 && (
        <g>
          <rect x={c - 2.6 + t} y={-10.6} width={5.2} height={2.9} rx={0.9} fill={lightOf(acc, 0.08)} strokeWidth={DETAIL * 0.8} />
          <path d={`M ${c - 1.4 + t} -10 l 0 1.7 M ${c + t} -10 l 0 1.7 M ${c + 1.4 + t} -10 l 0 1.7`} stroke={INK} strokeWidth={0.3} opacity={0.7} />
        </g>
      )}
      {/* welt line, lugged sole, tread blocks */}
      <path d={`M ${c - hw - 1 + t} -2.5 L ${c + hw + 1 + t} -2.5`} stroke={lightOf(base, 0.3)} strokeWidth={0.3} opacity={0.75} />
      <rect x={c - hw - 1.5 + t} y={-2.2} width={2 * hw + 3} height={4} rx={1.1} fill={INK} stroke="none" />
      {[-5.6, -3, -0.4, 2.2, 4.8].map((x) => (
        <rect key={x} x={c + x + t - 0.4} y={0.3} width={1.5} height={1.5} fill="#3A3C40" stroke="none" />
      ))}
      <path d={`M ${c + hw - 1.4} ${top + 4.6} L ${c + hw - 1.1} -12`} fill="none" stroke={rim} strokeWidth={0.8} opacity={far ? 0.6 : 0.95} />
    </g>
  );
};

// ───────────────────────────────────────────────────────────── hydration pack, worn (front)

type AP = {look: RiderLook; kit: Kit; sk: Skel; g: TorsoGeo; frame: number};

/**
 * What shows of the pack from the front, over the hoodie and under the arms: two slim padded shoulder straps
 * with neon edge piping and a reflective tab, ladder-lock adjusters and strap tails, the sternum strap with its
 * side-release buckle, and the drinking hose that comes over her RIGHT shoulder (viewer's left), runs down the
 * strap through a clip and ends in a bite valve with a neon cover.
 */
export const PriyaPackOver: React.FC<AP> = ({look, g}) => {
  const {Ys, T} = g;
  const neon = neonOf(look);
  const pack = '#17181C';
  const strapD = (s: number) => `M ${s * 9} ${Ys(-8)} C ${s * 10.2} ${Ys(0)} ${s * 11.4} ${T(0.3)} ${s * 12.2} ${T(0.6)}`;
  const edgeD = (s: number) => `M ${s * 10.9} ${Ys(-7)} C ${s * 12.1} ${Ys(1)} ${s * 13.3} ${T(0.3)} ${s * 14.1} ${T(0.58)}`;
  const sy = Ys(10.4);
  return (
    <g {...S}>
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={strapD(s)} fill="none" strokeWidth={5.4} />
          <path d={strapD(s)} fill="none" stroke={s < 0 ? farOf(lightOf(pack, 0.08)) : lightOf(pack, 0.08)} strokeWidth={3.8} />
          {/* neon piping on the outer edge, stitching on the inner */}
          <path d={edgeD(s)} fill="none" stroke={s < 0 ? farOf(neon) : neon} strokeWidth={0.75} />
          <path d={`M ${s * 7.9} ${Ys(-6)} C ${s * 9.1} ${Ys(1)} ${s * 10.3} ${T(0.3)} ${s * 11} ${T(0.56)}`} fill="none" stroke={threadOf(pack)} strokeWidth={0.3} strokeDasharray="1 1" opacity={0.8} />
          {/* reflective tab */}
          <rect x={s * 10.6 - 1.7} y={Ys(2.4)} width={3.4} height={1.5} rx={0.3} fill="#DDE2E7" strokeWidth={0.3} transform={`rotate(${s * 7} ${s * 10.6} ${Ys(3)})`} />
          {/* ladder-lock adjuster and the strap tail, tip dipped in neon */}
          <rect x={s * 12.1 - 2.3} y={T(0.55)} width={4.6} height={2.6} rx={0.5} fill="#50545B" strokeWidth={0.35} />
          <path d={`M ${s * 12.1 - 1.3} ${T(0.55) + 1.3} l 2.6 0`} stroke={INK} strokeWidth={0.4} />
          <path d={`M ${s * 12.3} ${T(0.6) + 1.6} c ${s * 0.6} 2.4 ${s * 1.6} 4 ${s * 1.2} 6.4`} fill="none" stroke={INK} strokeWidth={2.3} />
          <path d={`M ${s * 12.3} ${T(0.6) + 1.6} c ${s * 0.6} 2.4 ${s * 1.6} 4 ${s * 1.2} 6.4`} fill="none" stroke="#2B2D32" strokeWidth={1.2} />
          <path d={`M ${s * 13.6} ${T(0.6) + 6.6} l ${-s * 0.1} 1.4`} stroke={neon} strokeWidth={1.2} strokeLinecap="butt" />
        </g>
      ))}
      {/* sternum strap, side-release buckle in the middle, slider on each side */}
      <path d={`M -10.6 ${sy} L 10.6 ${sy}`} strokeWidth={2.6} />
      <path d={`M -10.6 ${sy} L 10.6 ${sy}`} stroke="#2B2D32" strokeWidth={1.5} />
      <rect x={-2.7} y={sy - 1.8} width={5.4} height={3.6} rx={0.7} fill="#3D4046" strokeWidth={0.4} />
      <path d={`M -0.2 ${sy - 1.8} L -0.2 ${sy + 1.8} M 1 ${sy - 1} L 2 ${sy} L 1 ${sy + 1}`} fill="none" stroke={INK} strokeWidth={0.35} />
      <path d={`M -2.2 ${sy - 1.2} L 2.2 ${sy - 1.2}`} stroke="#8A8F96" strokeWidth={0.3} opacity={0.8} />
      {[-1, 1].map((s) => (
        <rect key={s} x={s * 10.2 - 1.2} y={sy - 1.7} width={2.4} height={3.4} rx={0.4} fill="#50545B" strokeWidth={0.3} />
      ))}
      <g transform="scale(-1 1)">
      {/* drinking hose: over the shoulder, down the strap, through the clip, bite valve at the end */}
      <path d={`M 12.4 ${Ys(-8.4)} C 14.6 ${Ys(-2)} 13.6 ${Ys(6)} 12 ${Ys(13)} C 11.6 ${Ys(15)} 11.2 ${Ys(16.4)} 10.6 ${Ys(17.6)}`} fill="none" strokeWidth={2.1} />
      <path d={`M 12.4 ${Ys(-8.4)} C 14.6 ${Ys(-2)} 13.6 ${Ys(6)} 12 ${Ys(13)} C 11.6 ${Ys(15)} 11.2 ${Ys(16.4)} 10.6 ${Ys(17.6)}`} fill="none" stroke="#7FA9C9" strokeWidth={1.15} />
      <path d={`M 12.9 ${Ys(-7)} C 14.6 ${Ys(-2)} 14 ${Ys(4)} 12.8 ${Ys(10)}`} fill="none" stroke="#D5E8F6" strokeWidth={0.3} opacity={0.9} />
      <rect x={11.6} y={Ys(6.6)} width={3.4} height={2} rx={0.5} fill="#3D4046" strokeWidth={0.3} transform={`rotate(12 13.3 ${Ys(7.6)})`} />
      <g transform={`translate(10.6 ${Ys(17.6)}) rotate(24)`}>
        <rect x={-1.5} y={-0.6} width={3} height={2.4} rx={0.5} fill="#3D4046" strokeWidth={0.3} />
        <path d="M -1.7 1.6 L 1.7 1.6 L 1.4 5 C 0.6 5.8 -0.6 5.8 -1.4 5 Z" fill={neon} strokeWidth={0.4} />
        <path d="M -0.8 5.3 L 0.8 5.3" stroke={INK} strokeWidth={0.35} />
        <path d="M 0.8 2.2 L 0.7 4.4" stroke="#FFFFFF" strokeWidth={0.3} opacity={0.7} />
      </g>
      </g>
    </g>
  );
};

/** Behind the body: the slim pack is narrower than her back, so only the top grab loop and the hose root show. */
export const PriyaPackBack: React.FC<AP> = ({look, g}) => {
  const {Ys} = g;
  const a: V = [12.6, Ys(-8)];
  const b = add(a, [1.6, -5.4]);
  return (
    <g {...S} transform="scale(-1 1)">
      <path d={`M ${b[0] - 3} ${b[1] + 2} C ${b[0] - 1} ${b[1] - 1.4} ${b[0] + 1.4} ${b[1] - 0.6} ${a[0]} ${a[1]}`} fill="none" strokeWidth={2.1} />
      <path d={`M ${b[0] - 3} ${b[1] + 2} C ${b[0] - 1} ${b[1] - 1.4} ${b[0] + 1.4} ${b[1] - 0.6} ${a[0]} ${a[1]}`} fill="none" stroke="#7FA9C9" strokeWidth={1.15} />
    </g>
  );
};
