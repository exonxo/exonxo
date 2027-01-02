import React from 'react';
import {RiderLook} from '../looks';
import {V, angleOf, norm, sub} from '../parts/geom';
import {CONTOUR, DETAIL, INK} from '../parts/ink';
import {lightOf, mix} from '../parts/color';
import {BootType, GloveType} from './gear';
import {Flecks, MICRO, V3C, coolShadow, has, stitchOf, warmRim} from './kit';
import {capsule as tube} from '../../signals/GloveHand';
import {PriyaBootSide} from './Ep09PriyaSide';

/** Ankle position for a foot anchor (ball of the foot on the peg): same as parts/BootSide. */
export const ankleOf = (foot: V): V => [foot[0] - 8, foot[1] - 8.5];

const BOOT_H: Record<BootType, number> = {touring: 16.5, laced: 12.5, adv: 19.5, shoe: 6.5, race: 17, mx: 22, pull: 9.5, tall: 25};
export const bootHeight = (t: BootType) => BOOT_H[t];

/**
 * ART-V3 riding boot, side view, toe pointing right, ball of the foot on `foot` (the peg).
 * Six types so no two riders share footwear: touring (Captain), classic laced leather (Plan),
 * tall ADV 3-buckle (Creator), riding shoe (Latif), race with sliders (Chaprii), MX (Nomad).
 * `pitch` (deg) drops the toe about the ankle (a foot dangling off the peg). `dust` 0..1.
 */
export const BootV3: React.FC<{look: RiderLook; type: BootType; foot: V; knee: V; k?: number; dust?: number; pitch?: number; seed?: number}> = ({look, type, foot, knee, k = 1, dust = 0, pitch = 0, seed = 1}) => {
  if (type === 'tall') return <PriyaBootSide look={look} foot={foot} knee={knee} k={k} pitch={pitch} />; // Ep09
  const b = look.boots;
  const ankle = ankleOf(foot);
  const d = norm(sub(knee, ankle));
  const th = angleOf(d) + 90; // local −y runs up the shin, +x = front of the boot
  const sh = coolShadow(b.base);
  const rimC = warmRim(b.base);
  const st = stitchOf(b.base);
  const H = BOOT_H[type];
  const w = (type === 'mx' ? 1.2 : type === 'adv' ? 1.1 : type === 'shoe' ? 1.02 : 1) * (0.6 + 0.4 * k);
  const F = foot;
  const sole = type === 'mx' || type === 'adv' ? 1.3 : type === 'laced' ? 0.6 : 0;
  const p = (x: number, y: number) => `${(F[0] + x).toFixed(2)} ${(F[1] + y).toFixed(2)}`;
  const footPath = `M ${p(-14.5, -6)} C ${p(-15.6, -2)} ${p(-15.4, 1)} ${p(-14, 2.6)} L ${p(6.5, 2.6)} C ${p(10.8, 2.6)} ${p(11.6, -1.4)} ${p(9.6, -4)} C ${p(6.6, -7.4)} ${p(1, -9)} ${p(-5, -10.6)} Z`;
  const shaft = `M ${-7 * w} 2 L ${-6.6 * w} ${-H} L ${6.8 * w} ${-H} L ${7.4 * w} 2 Z`;
  const metal = type === 'laced' ? V3C.brass : V3C.steel;
  const strapYs = type === 'adv' ? [-15.5, -10, -4.6] : type === 'mx' ? [-18.4, -13.4, -8.4, -3.6] : type === 'race' ? [-12.6, -6] : type === 'laced' ? [-10.4] : [];
  const dusty = Math.max(0, Math.min(1, dust));
  return (
    <g strokeLinejoin="round" strokeLinecap="round" transform={pitch ? `rotate(${pitch} ${ankle[0]} ${ankle[1]})` : undefined}>
      {/* ---------- shaft */}
      <g transform={`translate(${ankle[0]} ${ankle[1]}) rotate(${th})`}>
        <path d={shaft} fill={b.base} stroke={INK} strokeWidth={CONTOUR} />
        <path d={`M ${-7 * w} 2 L ${-6.6 * w} ${-H} L ${-2.2 * w} ${-H} L ${-2.4 * w} 2 Z`} fill={sh} />
        {/* top cuff */}
        {type === 'pull' && (
          <g>
            {/* elastic gusset, ankle strap with a buckle */}
            <path d={`M ${-2.6 * w} ${-H + 1} L ${2.6 * w} ${-H + 1} L ${1.8 * w} -2.6 C ${0.8 * w} -1.4 ${-0.8 * w} -1.4 ${-1.8 * w} -2.6 Z`} fill={b.accent} stroke={INK} strokeWidth={DETAIL} />
            <path d={`M ${-1 * w} ${-H + 1.6} L ${-0.7 * w} -2.6 M ${0.9 * w} ${-H + 1.6} L ${0.6 * w} -2.6`} stroke={INK} strokeWidth={MICRO} opacity={0.6} />
          </g>
        )}
        {type !== 'shoe' && type !== 'pull' && <path d={`M ${-6.7 * w} ${-H} L ${6.8 * w} ${-H} L ${6.9 * w} ${-H + 3.2} L ${-6.8 * w} ${-H + 3.2} Z`} fill={b.accent} stroke={INK} strokeWidth={DETAIL} />}
        {type === 'shoe' && <path d={`M ${-6.7 * w} ${-H} L ${6.8 * w} ${-H} L ${6.9 * w} ${-H + 1.8} L ${-6.8 * w} ${-H + 1.8} Z`} fill={mix(b.base, '#000', 0.3)} stroke={INK} strokeWidth={DETAIL} />}
        {/* shin plate (hard boots) */}
        {(type === 'touring' || type === 'race' || type === 'adv' || type === 'mx') && (
          <g>
            <path d={`M ${1.8 * w} ${-H + 3.6} L ${6.7 * w} ${-H + 3.6} L ${7.1 * w} -2.4 L ${3.4 * w} -1.4 Z`} fill={type === 'race' || type === 'mx' ? b.accent : lightOf(b.base, 0.1)} stroke={INK} strokeWidth={DETAIL} />
            <path d={`M ${5.9 * w} ${-H + 4.6} L ${6.2 * w} -3`} stroke={rimC} strokeWidth={0.55} opacity={0.9} />
            <path d={`M ${2.9 * w} ${-H + 5} L ${4 * w} -2.6`} stroke={INK} strokeWidth={MICRO} opacity={0.6} />
          </g>
        )}
        {/* touring: velcro flap + rear zip */}
        {type === 'touring' && (
          <g>
            <rect x={-4.6 * w} y={-11.6} width={5.4 * w} height={4.6} rx={0.8} fill={lightOf(b.base, 0.07)} stroke={INK} strokeWidth={DETAIL} />
            <path d={`M ${-3.8 * w} -10.6 L ${0 * w} -10.6 M ${-3.8 * w} -8 L ${0 * w} -8`} stroke={st} strokeWidth={MICRO} strokeDasharray="0.9 0.8" strokeLinecap="butt" />
            <path d={`M ${-5.6 * w} ${-H + 4} L ${-5.8 * w} 0`} stroke={lightOf(b.base, 0.28)} strokeWidth={0.4} strokeDasharray="0.5 0.5" strokeLinecap="butt" />
          </g>
        )}
        {/* straps + buckles */}
        {strapYs.map((y, i) => (
          <g key={i}>
            <path d={`M ${-6.7 * w} ${y} L ${4.4 * w} ${y + 0.9}`} stroke={INK} strokeWidth={2.5} />
            <path d={`M ${-6.7 * w} ${y} L ${4.4 * w} ${y + 0.9}`} stroke={type === 'laced' ? mix(b.base, '#000', 0.25) : type === 'race' ? b.accent : lightOf(b.base, 0.16)} strokeWidth={1.5} />
            <rect x={1.6 * w} y={y - 0.7} width={3.2} height={2.7} rx={0.5} fill={metal} stroke={INK} strokeWidth={0.3} />
            <path d={`M ${1.6 * w + 0.6} ${y + 0.1} l 2 0`} stroke="#FFFFFF" strokeWidth={0.3} opacity={0.8} />
          </g>
        ))}
        {/* laces up the front (classic leather) */}
        {type === 'laced' && (
          <g>
            <path d={`M ${2.4 * w} -8.6 L ${2 * w} 1`} stroke={INK} strokeWidth={MICRO} opacity={0.7} />
            {[-7.6, -5.4, -3.2, -1].map((y, i) => (
              <g key={i}>
                <path d={`M ${2.6 * w} ${y} L ${6.6 * w} ${y + 1.5} M ${2.6 * w} ${y + 1.5} L ${6.6 * w} ${y}`} stroke="#E9DDC0" strokeWidth={0.45} />
                <circle cx={2.6 * w} cy={y} r={0.38} fill={V3C.brass} />
              </g>
            ))}
            <path d={`M ${-5.6 * w} ${-H + 4.2} L ${-5.9 * w} 1`} stroke={st} strokeWidth={MICRO} strokeDasharray="1 0.8" strokeLinecap="butt" />
          </g>
        )}
        {type === 'shoe' && <circle cx={-1.2 * w} cy={-2.4} r={2.1} fill={b.accent} stroke={INK} strokeWidth={DETAIL} />}
        {/* ankle crease */}
        <path d={`M ${-6.8 * w} -0.8 C ${-2 * w} 0.6 ${3 * w} 0.4 ${7.2 * w} -1.6`} fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.8} />
        {type !== 'shoe' && <path d={`M ${-6 * w} -3.4 C ${-2 * w} -2.4 ${2 * w} -2.6 ${5 * w} -3.8`} fill="none" stroke={INK} strokeWidth={MICRO} opacity={0.55} />}
        {dusty > 0 && (
          <g>
            <path d={`M ${-7 * w} 2 L ${-6.8 * w} ${-H * 0.5} L ${7.1 * w} ${-H * 0.5} L ${7.4 * w} 2 Z`} fill={V3C.dust} opacity={0.5 * dusty} />
            <path d={`M ${-6.8 * w} ${-H * 0.5} L ${-6.6 * w} ${-H} L ${6.8 * w} ${-H} L ${7.1 * w} ${-H * 0.5} Z`} fill={V3C.dust} opacity={0.22 * dusty} />
            <Flecks n={Math.round(16 * dusty)} x={-6 * w} y={-H} w={12 * w} h={H} seed={seed} color={V3C.dustDark} opacity={0.7} />
            <path d={shaft} fill="none" stroke={INK} strokeWidth={CONTOUR} />
          </g>
        )}
      </g>
      {/* ---------- foot */}
      <path d={footPath} fill={b.base} stroke={INK} strokeWidth={CONTOUR} />
      <path d={`M ${p(3, -7.4)} C ${p(7, -6)} ${p(10, -4)} ${p(9.6, -4)} C ${p(11.6, -1.4)} ${p(10.8, 2.6)} ${p(6.5, 2.6)} L ${p(2, 2.6)} C ${p(1, -1)} ${p(1.4, -4.6)} ${p(3, -7.4)} Z`} fill={type === 'mx' ? V3C.steel : type === 'laced' || type === 'shoe' || type === 'pull' ? mix(b.base, '#000', 0.18) : b.accent} stroke={INK} strokeWidth={DETAIL} />
      <path d={`M ${p(-14.5, -6)} C ${p(-15.6, -2)} ${p(-15.4, 1)} ${p(-14, 2.6)} L ${p(-9, 2.6)} C ${p(-9.6, -1)} ${p(-9.6, -4)} ${p(-9, -7.4)} Z`} fill={type === 'laced' || type === 'shoe' || type === 'pull' ? mix(b.base, '#000', 0.18) : b.accent} stroke={INK} strokeWidth={DETAIL} />
      {type === 'pull' && <path d={`M ${p(-13.6, 1.2)} L ${p(8.2, 1.2)}`} stroke="#D9C29A" strokeWidth={0.7} />}
      {(type === 'laced' || type === 'shoe' || type === 'pull') && <path d={`M ${p(2.2, -6.2)} C ${p(0.6, -3.4)} ${p(0.6, -0.6)} ${p(1.6, 1.8)}`} fill="none" stroke={st} strokeWidth={MICRO} strokeDasharray="0.9 0.8" strokeLinecap="butt" />}
      {type === 'shoe' &&
        [-4, -2, 0].map((x, i) => <path key={i} d={`M ${p(x - 1.2, -8.6 + i * 0.7)} L ${p(x + 1.2, -6.4 + i * 0.7)}`} stroke="#E9DDC0" strokeWidth={0.45} />)}
      {type === 'race' && <rect x={F[0] + 5.2} y={F[1] - 3.2} width={3.6} height={2.2} rx={0.6} fill={V3C.steel} stroke={INK} strokeWidth={0.3} transform={`rotate(28 ${F[0] + 7} ${F[1] - 2})`} />}
      {type === 'touring' && <rect x={F[0] + 1.4} y={F[1] - 7.6} width={4.6} height={2} rx={0.8} fill={lightOf(b.base, 0.14)} stroke={INK} strokeWidth={0.3} transform={`rotate(24 ${F[0] + 3.6} ${F[1] - 6.6})`} />}
      {/* sole */}
      <path d={`M ${p(-14.2, 1)} L ${p(8.8, 1)} C ${p(8.6, 2.4)} ${p(7.6, 3.2 + sole)} ${p(6.5, 3.4 + sole)} L ${p(-13.6, 3.4 + sole)} Z`} fill={INK} />
      {sole > 0.8 &&
        [-12, -9, -6, -3, 0, 3, 6].map((x) => <path key={x} d={`M ${p(x, 3.4 + sole)} l 0.5 0.9 l 1.3 0 l 0.5 -0.9`} fill={INK} stroke={INK} strokeWidth={0.2} />)}
      {/* v4: heel block and arch, welt line, bevel on the toe box */}
      <path d={`M ${p(-14, 3 + sole)} L ${p(-7.6, 3 + sole)} L ${p(-7.9, 5 + sole)} L ${p(-13.6, 5 + sole)} Z`} fill={INK} stroke={INK} strokeWidth={0.5} />
      <path d={`M ${p(-13.6, 1.05)} L ${p(8, 1.05)}`} stroke={lightOf(b.base, 0.3)} strokeWidth={MICRO} opacity={0.7} />
      <path d={`M ${p(4.4, -6.2)} C ${p(7, -5.2)} ${p(9, -3.6)} ${p(9.6, -1.6)}`} fill="none" stroke={rimC} strokeWidth={0.5} opacity={0.85} />
      {type === 'laced' && <path d={`M ${p(-13.6, 1.2)} L ${p(8.2, 1.2)}`} stroke={lightOf(V3C.goggleStrap, 0.35)} strokeWidth={MICRO} strokeDasharray="0.9 0.8" strokeLinecap="butt" />}
      {/* cut shadow under the arch + warm rim over the toe */}
      <path d={`M ${p(-8.6, -1.6)} L ${p(1, -1.6)} L ${p(1.4, 0.8)} L ${p(-8.8, 0.8)} Z`} fill={sh} opacity={0.85} />
      <path d={`M ${p(-4, -9.6)} C ${p(1, -8.6)} ${p(6, -7)} ${p(9, -4.4)}`} fill="none" stroke={rimC} strokeWidth={0.8} opacity={0.9} />
      {dusty > 0 && (
        <g>
          <path d={footPath} fill={V3C.dust} opacity={0.6 * dusty} />
          <path d={`M ${p(-14.2, 1)} L ${p(8.8, 1)} L ${p(7, 3.4 + sole)} L ${p(-13.6, 3.4 + sole)} Z`} fill={V3C.dust} opacity={0.5 * dusty} />
          <Flecks n={Math.round(14 * dusty)} x={F[0] - 14} y={F[1] - 9} w={23} h={11} seed={seed + 5} color={V3C.dustDark} opacity={0.75} />
          <path d={footPath} fill="none" stroke={INK} strokeWidth={CONTOUR} />
        </g>
      )}
    </g>
  );
};

/**
 * ART-V3 glove gripping a bar. Local frame: +x along the forearm toward the fingers, +y = palm side.
 * Origin = centre of the fist (the grip passes through it). `gauntlet` long cuff or `short` wrist glove,
 * hard knuckle protector, palm slider; Captain's red cuff tab; Plan's wrist-watch worn OVER the cuff.
 */
export const GloveV3: React.FC<{look: RiderLook; type: GloveType; k?: number; tone?: (c: string) => string; detail?: boolean}> = ({look, type, k = 1, tone = (c) => c, detail = true}) => {
  const g = look.gloves;
  const base = tone(g.base);
  const kn = tone(g.knuckle);
  const sh = coolShadow(base);
  const rimC = warmRim(base);
  const s = 0.72 + 0.28 * k;
  const PALM = 'M -5.4 -4.8 C -2 -6.4 2.4 -6.6 5 -5.2 C 6 -4.2 6 -2.6 5.2 -1.6 L 2.4 -1 C 1 0.6 0.6 3 0.8 4.8 C -1.4 5.8 -4.4 5.4 -5.6 4 C -6.2 1 -6.2 -2 -5.4 -4.8 Z';
  return (
    <g transform={`scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
      {type === 'gauntlet' ? (
        <g>
          <path d="M -12.6 -6.6 L -4 -5.2 L -3.6 5.4 L -12.2 7 C -13.6 2.4 -13.8 -2.2 -12.6 -6.6 Z" fill={base} stroke={INK} strokeWidth={CONTOUR} />
          <path d="M -12.2 2.8 L -3.8 2.2 L -3.6 5.4 L -12.2 7 Z" fill={sh} />
          <line x1={-10.6} y1={-6.2} x2={-10.3} y2={6.5} stroke={INK} strokeWidth={DETAIL} />
          {detail && (
            <>
              {/* cuff closure strap + stitched edge */}
              <path d="M -9.4 -2.2 L -5 -1.8 L -5 1 L -9.4 1.2 Z" fill={kn} stroke={INK} strokeWidth={0.3} />
              <path d="M -11.9 -5.6 C -12.8 -2 -12.8 2.4 -11.7 6" fill="none" stroke={stitchOf(base)} strokeWidth={MICRO} strokeDasharray="0.9 0.8" strokeLinecap="butt" />
              <path d="M -11.6 -6 L -5 -4.9" stroke={rimC} strokeWidth={0.7} opacity={0.85} />
            </>
          )}
        </g>
      ) : (
        <g>
          <path d="M -7.6 -5.2 L -4 -5 L -3.6 5.2 L -7.4 5.6 C -8 2 -8.2 -2 -7.6 -5.2 Z" fill={base} stroke={INK} strokeWidth={CONTOUR} />
          {detail && <rect x={-7.4} y={-1.6} width={3.4} height={3} rx={0.6} fill={kn} stroke={INK} strokeWidth={0.3} />}
        </g>
      )}
      {/* v4 fist: the hand wraps the grip. Back of the hand on top, the near finger curls down the front and tucks
          under (three joints), the next finger shows behind it, the bar end sits in the middle of the grip */}
      <path d={tube([5.5, -3.8], [7.6, 0.4], 3.2, 3)} fill={sh} stroke={INK} strokeWidth={DETAIL} />
      <path d={tube([7.6, 0.4], [5.2, 4.9], 3, 2.8)} fill={sh} stroke={INK} strokeWidth={DETAIL} />
      <path d={PALM} fill={base} stroke={INK} strokeWidth={CONTOUR} />
      <path d="M -5.7 1.6 C -3 3 -0.4 3.2 1.4 2.6 L 0.6 5 C -1.4 5.8 -4.4 5.4 -5.6 4 Z" fill={sh} />
      <circle cx={2.5} cy={1.3} r={2.2} fill="#141416" stroke={INK} strokeWidth={DETAIL} />
      {detail && <path d="M 1.2 0 A 1.9 1.9 0 0 1 3.6 -0.3" fill="none" stroke="#6A6F77" strokeWidth={0.4} />}
      <path d={tube([4.7, -4.2], [6.8, 0.2], 3.3, 3.1)} fill={base} stroke={INK} strokeWidth={DETAIL} />
      <path d={tube([6.8, 0.2], [4.5, 4.5], 3.1, 2.9)} fill={base} stroke={INK} strokeWidth={DETAIL} />
      <path d={tube([4.5, 4.5], [1.5, 4], 2.8, 2.4)} fill={base} stroke={INK} strokeWidth={DETAIL} />
      <path d="M 5.2 -3.4 L 6.6 -0.2 L 5 3.6" fill="none" stroke={base} strokeWidth={1.9} />
      {detail && (
        <>
          <path d="M 5.6 -4 L 7.4 -0.2" stroke={rimC} strokeWidth={0.45} opacity={0.9} />
          <path d="M 5.4 -0.4 L 7.9 0.8 M 3.3 4.9 L 5.4 3.2" stroke={INK} strokeWidth={MICRO} opacity={0.75} />
          {/* finger armour pad + stretch ribs on the back of the hand, palm seam at the wrist */}
          <path d="M 5.2 -3.2 L 6.9 -3.7 L 7.7 -1.4 L 6 -0.9 Z" fill={kn} stroke={INK} strokeWidth={0.25} />
          <path d="M -2.6 -5.2 L -2.2 -3 M -1.2 -5.6 L -0.8 -3.4 M 0.2 -5.8 L 0.6 -3.6" stroke={INK} strokeWidth={MICRO} opacity={0.6} />
          <path d="M -4.4 -5 C -3.6 -2 -3.6 1.6 -4.5 4.6" fill="none" stroke={stitchOf(base)} strokeWidth={MICRO} strokeDasharray="0.9 0.8" strokeLinecap="butt" />
        </>
      )}
      {/* hard knuckle shell: lit top edge, shadow lip */}
      <path d="M -1.8 -5.9 C 1.2 -7.8 5 -7.4 6.6 -4.6 L 5 -3.4 C 3.6 -5 1 -5.2 -1.4 -4.2 Z" fill={kn} stroke={INK} strokeWidth={DETAIL} />
      <path d="M -1 -4.5 C 1.2 -5.3 3.6 -5.1 5.2 -3.7" fill="none" stroke={coolShadow(kn)} strokeWidth={0.55} opacity={0.9} />
      {detail && <path d="M -0.8 -6 C 1.4 -7 4 -6.8 5.4 -5" fill="none" stroke={warmRim(kn)} strokeWidth={0.45} opacity={0.95} />}
      <path d="M -4.6 -5 C -1.6 -6.2 1 -6.4 3 -6" fill="none" stroke={rimC} strokeWidth={detail ? 0.5 : 0} opacity={0.8} />
      {detail && has(look, 'red-glove-tab') && (
        <g>
          <path d="M -12.9 -2 L -15.4 -1.4 L -15.2 1.6 L -12.9 1.4 Z" fill={V3C.redTab} stroke={INK} strokeWidth={0.3} />
          <path d="M -14.8 -0.6 L -13.4 -0.9" stroke="#FFFFFF" strokeWidth={0.3} opacity={0.7} />
        </g>
      )}
      {detail && has(look, 'wrist-watch') && (
        <g>
          <path d="M -8.6 -6.4 L -8.2 6.4" stroke={INK} strokeWidth={3.2} />
          <path d="M -8.6 -6.4 L -8.2 6.4" stroke={V3C.watchStrap} strokeWidth={2.2} />
          <ellipse cx={-8.5} cy={-6.3} rx={2.7} ry={1.5} fill={V3C.brass} stroke={INK} strokeWidth={0.35} />
          <ellipse cx={-8.5} cy={-6.6} rx={1.9} ry={0.95} fill={V3C.watchFace} stroke={INK} strokeWidth={0.2} />
          <path d="M -8.5 -6.6 L -7.6 -6.9 M -8.5 -6.6 L -8.6 -7.3" stroke={INK} strokeWidth={0.25} />
          <rect x={-5.9} y={-6.8} width={0.9} height={0.9} rx={0.2} fill={V3C.brass} stroke={INK} strokeWidth={0.2} />
        </g>
      )}
    </g>
  );
};

/** Two fingers resting over the front-brake lever (Captain's habit). World-aligned, origin = the grip. */
export const CoverBrake: React.FC<{look: RiderLook; k?: number}> = ({look, k = 1}) => {
  const g = look.gloves;
  const s = 0.72 + 0.28 * k;
  return (
    <g transform={`scale(${s})`} strokeLinecap="round" strokeLinejoin="round">
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(0 ${i * 0.2})`}>
          <path d={`M 3 ${-3.2 + i * 2.2} C 6 ${-3.6 + i * 2.2} 8.6 ${-2 + i * 2} 10.2 ${0.4 + i * 1.6}`} fill="none" stroke={INK} strokeWidth={3.5} />
          <path d={`M 3 ${-3.2 + i * 2.2} C 6 ${-3.6 + i * 2.2} 8.6 ${-2 + i * 2} 10.2 ${0.4 + i * 1.6}`} fill="none" stroke={i === 0 ? lightOf(g.base, 0.06) : g.base} strokeWidth={2.4} />
        </g>
      ))}
      <path d="M 4.4 -4.2 C 6.4 -4.4 8 -3.6 9.4 -2" fill="none" stroke={warmRim(g.base)} strokeWidth={0.4} opacity={0.9} />
      <path d="M 6.6 -3.4 l 0.5 1.5 M 6.2 -1.2 l 0.5 1.5" stroke={INK} strokeWidth={MICRO} opacity={0.7} />
    </g>
  );
};
