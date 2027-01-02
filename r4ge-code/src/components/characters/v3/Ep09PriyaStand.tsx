import React, {useId} from 'react';
import {RiderLook} from '../looks';
import {V, cleanId} from '../parts/geom';
import {CONTOUR, DETAIL, INK} from '../parts/ink';
import {lightOf, mix} from '../parts/color';
import {skelOf} from './build';
import {LimbV3, Stitch, cutOf, farOf, rimOf} from './shade';
import {Print} from './Ep09Print';
import {PriyaHelmetRear} from '../v3ride/Ep09PriyaRear';
import {HydrationPack, PACK_BLACK, PACK_HOSE} from '../../props/ep09/HydrationPack';

/**
 * Episode 9 sheet drawings for Dharma Priya that no rig covers: the STANDING REAR view (same skeleton and
 * sizes as the front rig, so it lines up with RiderFront at the same scale) and the glove call-out.
 * Units cm, origin on the ground between the feet. Viewer's right is HER right.
 */
const neonOf = (look: RiderLook) => look.helmet.stripe ?? look.gloves.knuckle;
const S = {strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const, stroke: INK};
const METAL = '#A4A9B0';
const REFLECT = '#DDE2E7';

/** One tall boot from behind, heel on the ground at (x, 0); `s` = which side the buckles face. */
const BootRear: React.FC<{look: RiderLook; x: number; s: number; far: boolean}> = ({look, x, s, far}) => {
  const tone = far ? farOf : (c: string) => c;
  const base = tone(look.boots.base);
  const acc = tone(look.boots.accent);
  const top = -38.5;
  return (
    <g transform={`translate(${x} 0)`} {...S}>
      {/* the toe box, splayed outward, shows past the heel */}
      <path d={`M ${s * 3} -7 C ${s * 8.6} -7.4 ${s * 11.4} -4.6 ${s * 11} -1.2 L ${s * 3} -1.2 Z`} fill={mix(base, '#000', 0.25)} strokeWidth={CONTOUR} />
      <path d={`M -7.5 ${top} L 7.5 ${top} C 7.8 -26 6.4 -17 6.3 -11 C 7.4 -8 7.4 -3.6 6.8 -1.4 L -6.8 -1.4 C -7.4 -3.6 -7.4 -8 -6.3 -11 C -6.4 -17 -7.8 -26 -7.5 ${top} Z`} fill={base} strokeWidth={CONTOUR} />
      <path d={`M -7.5 ${top} L -2.4 ${top} L -2 -1.4 L -6.8 -1.4 C -7.4 -3.6 -7.4 -8 -6.3 -11 C -6.4 -17 -7.8 -26 -7.5 ${top} Z`} fill={cutOf(base)} opacity={0.6} stroke="none" />
      {/* padded collar with its pull loop */}
      <path d={`M -7.7 ${top - 0.4} L 7.7 ${top - 0.4} L 7.7 ${top + 3.4} C 3 ${top + 4.2} -3 ${top + 4.2} -7.7 ${top + 3.4} Z`} fill={lightOf(base, 0.08)} strokeWidth={DETAIL} />
      <Stitch d={`M -6.8 ${top + 1.6} C -3 ${top + 2.4} 3 ${top + 2.4} 6.8 ${top + 1.6}`} on={base} />
      <path d={`M -1.2 ${top - 0.4} C -1.6 ${top - 3.4} 1.6 ${top - 3.4} 1.2 ${top - 0.4}`} fill="none" strokeWidth={1.4} />
      {/* rear entry zip under a stitched flap */}
      <path d={`M 0 ${top + 4.6} L 0 -12.4`} strokeWidth={1.5} />
      <path d={`M 0 ${top + 4.6} L 0 -12.4`} stroke="#9EA3A9" strokeWidth={0.5} strokeDasharray="0.45 0.5" strokeLinecap="butt" />
      <rect x={-0.8} y={top + 4.4} width={1.6} height={2.2} rx={0.3} fill="#B9BEC5" strokeWidth={0.25} />
      <Stitch d={`M 1.9 ${top + 5} L 1.7 -12.6`} on={base} opacity={0.6} />
      {/* two straps coming round from the outside, buckles on the outer edge */}
      {[top + 8.6, -20.6].map((y) => (
        <g key={y}>
          <path d={`M -7 ${y} L 7 ${y}`} strokeWidth={2.9} />
          <path d={`M -7 ${y} L 7 ${y}`} stroke={lightOf(acc, 0.05)} strokeWidth={1.9} />
          <rect x={s * 5.4 - 1.6} y={y - 1.7} width={3.2} height={3.4} rx={0.5} fill={far ? farOf(METAL) : METAL} strokeWidth={0.3} />
        </g>
      ))}
      {/* Achilles accordion, heel counter, reflective tab */}
      {[-15, -13.2, -11.4].map((y) => (
        <path key={y} d={`M -5.4 ${y} C -2 ${y + 1} 2 ${y + 1} 5.4 ${y}`} fill="none" strokeWidth={0.5} opacity={0.8} />
      ))}
      <path d="M -6.6 -9.6 C -3 -10.8 3 -10.8 6.6 -9.6 L 6.9 -3 C 3 -2.2 -3 -2.2 -6.9 -3 Z" fill={acc} strokeWidth={DETAIL} />
      <Stitch d="M -5.6 -8.4 C -2.6 -9.4 2.6 -9.4 5.6 -8.4" on={acc} />
      <rect x={-1} y={-8} width={2} height={4.2} rx={0.4} fill={REFLECT} strokeWidth={0.25} />
      {/* welt, sole and heel block with lugs */}
      <path d="M -7.2 -2.2 L 7.2 -2.2 L 7 0 L -7 0 Z" fill={INK} />
      <path d="M -6.6 -2.3 L 6.6 -2.3" stroke={lightOf(base, 0.3)} strokeWidth={0.3} opacity={0.8} />
      <path d="M -5 0 L -5 -1 M -2.4 0 L -2.4 -1 M 0.2 0 L 0.2 -1 M 2.8 0 L 2.8 -1 M 5.2 0 L 5.2 -1" stroke="#3A3C41" strokeWidth={0.4} />
      {!far && <path d={`M 6.4 ${top + 4.6} C 6.6 -26 5.6 -17 5.4 -12`} fill="none" stroke={rimOf(look.boots.base)} strokeWidth={0.7} opacity={0.85} />}
    </g>
  );
};

/** A gloved hand hanging at her side, seen from behind (back of the hand outward). Origin = wrist. */
const HandRear: React.FC<{look: RiderLook; s: number; far: boolean}> = ({look, s, far}) => {
  const tone = far ? farOf : (c: string) => c;
  const g = tone(look.gloves.base);
  const neon = tone(look.gloves.knuckle);
  return (
    <g {...S}>
      {/* short cuff with its strap */}
      <path d="M -5 -3.4 L 5 -3.4 L 5.4 1.6 L -5.4 1.6 Z" fill={lightOf(g, 0.08)} strokeWidth={CONTOUR} />
      <path d="M -5.2 -0.8 L 5.2 -0.8" strokeWidth={DETAIL} />
      <rect x={s * 1 - 2.2} y={-2.9} width={4.4} height={1.7} rx={0.4} fill={mix(g, '#000', 0.2)} strokeWidth={0.3} />
      <path d={`M ${s * 3.4} -3 l 0 2`} stroke={neon} strokeWidth={0.9} strokeLinecap="butt" />
      {/* hand: relaxed, fingers curled in, thumb forward */}
      <path d={`M -4.8 1.6 C -5.4 5 -5.2 8.6 -4 11 C -2.4 12.8 2.4 12.8 4 11 C 5.2 8.6 5.4 5 4.8 1.6 Z`} fill={g} strokeWidth={CONTOUR} />
      <path d={`M ${-s * 4.6} 3 C ${-s * 6.8} 4.4 ${-s * 6.8} 7.6 ${-s * 4.8} 8.6`} fill={g} strokeWidth={DETAIL} />
      {/* neon knuckle guard and finger seams */}
      <path d="M -4.2 4.4 C -2 3.4 2 3.4 4.2 4.4 L 4.3 6.4 C 2 5.6 -2 5.6 -4.3 6.4 Z" fill={neon} strokeWidth={DETAIL} />
      <path d="M -2.2 7 L -2 11.6 M 0 6.8 L 0 12 M 2.2 7 L 2 11.6" strokeWidth={0.4} opacity={0.8} />
      <path d="M -3.2 9.4 l 0.9 0 M -0.5 9.6 l 1 0 M 2.2 9.4 l 0.9 0" stroke={neon} strokeWidth={0.7} />
    </g>
  );
};

/**
 * Dharma Priya standing, seen from BEHIND: weight even, arms hanging. The hydration pack is the main thing on
 * this view; under it the hood lies on the upper back. Helmet = the rear helmet of the riding view.
 */
export const PriyaStandRear: React.FC<{look: RiderLook; frame?: number}> = ({look}) => {
  const uid = cleanId(useId());
  const sk = skelOf(look);
  const j = look.jacket;
  const neon = neonOf(look);
  const pants = look.pants;
  const hemY = sk.hipY + 5.4;
  const sY = sk.shoulderY;
  const thigh = 18 * sk.limb;
  const shin = 14.6 * sk.limb;
  const legs = ([-1, 1] as const).map((s) => {
    const hip: V = [s * sk.hipX, sk.hipY];
    const ankle: V = [s * sk.feet, -14];
    const knee: V = [hip[0] + (ankle[0] - hip[0]) * 0.52, hip[1] + (ankle[1] - hip[1]) * 0.52];
    return {s, hip, knee, ankle};
  });
  const torso =
    `M ${-sk.chest + 3} ${sY - 5.6} C ${-sk.chest - 0.6} ${sY - 3} ${-sk.chest - 0.4} ${sY + 6} ${-sk.chest + 1.6} ${sY + 14} C ${-sk.waist - 2.6} ${sY + 26} ${-sk.waist - 1.4} ${hemY - 14} ${-sk.hem - 0.6} ${hemY} ` +
    `C -8 ${hemY + 2.2} 8 ${hemY + 2.2} ${sk.hem + 0.6} ${hemY} C ${sk.waist + 1.4} ${hemY - 14} ${sk.waist + 2.6} ${sY + 26} ${sk.chest - 1.6} ${sY + 14} C ${sk.chest + 0.4} ${sY + 6} ${sk.chest + 0.6} ${sY - 3} ${sk.chest - 3} ${sY - 5.6} ` +
    `C 9 ${sY - 9.6} -9 ${sY - 9.6} ${-sk.chest + 3} ${sY - 5.6} Z`;
  const pelvis = `M ${-sk.pelvis} ${hemY - 5} L ${sk.pelvis} ${hemY - 5} C ${sk.pelvis + 1.4} ${sk.hipY + 6} ${sk.pelvis + 0.6} ${sk.hipY + 13} ${sk.hipX + thigh / 2 - 0.6} ${sk.hipY + 16} L 1.2 ${sk.hipY + 17.4} L -1.2 ${sk.hipY + 17.4} L ${-sk.hipX - thigh / 2 + 0.6} ${sk.hipY + 16} C ${-sk.pelvis - 0.6} ${sk.hipY + 13} ${-sk.pelvis - 1.4} ${sk.hipY + 6} ${-sk.pelvis} ${hemY - 5} Z`;
  const packY = sY + 21;
  const web = lightOf(PACK_BLACK, 0.08);
  return (
    <g {...S}>
      <defs>
        <clipPath id={`${uid}-t`}>
          <path d={torso} />
        </clipPath>
        <clipPath id={`${uid}-p`}>
          <path d={pelvis} />
        </clipPath>
      </defs>
      {/* ---- legs, print, back-of-knee stretch panels, boots */}
      {legs.map((l) => {
        const far = l.s < 0;
        const tone = far ? farOf : (c: string) => c;
        return (
          <g key={l.s}>
            <LimbV3 pts={[l.hip, l.knee, l.ankle]} w={[thigh, shin]} fill={pants} far={far} />
            <Print look={look} a={l.hip} b={l.knee} wa={thigh} seed={51 + l.s * 2} id={`${uid}-a${l.s > 0 ? 'r' : 'l'}`} tone={tone} />
            <Print look={look} a={l.knee} b={l.ankle} wa={shin} seed={57 + l.s * 2} id={`${uid}-b${l.s > 0 ? 'r' : 'l'}`} tone={tone} under />
            {[
              [l.hip, l.knee, thigh],
              [l.knee, l.ankle, shin],
            ].map(([a, b, w], i) => {
              const A = a as V;
              const B = b as V;
              const W = w as number;
              return (
                <g key={i}>
                  <line x1={A[0] - W * 0.29} y1={A[1]} x2={B[0] - W * 0.29} y2={B[1]} stroke={cutOf(tone(pants))} strokeWidth={W * 0.4} opacity={0.3} />
                  {/* outside seam */}
                  <line x1={A[0] + l.s * W * 0.34} y1={A[1]} x2={B[0] + l.s * W * 0.34} y2={B[1]} stroke={INK} strokeWidth={0.45} opacity={0.5} />
                </g>
              );
            })}
            <g transform={`translate(${l.knee[0]} ${l.knee[1]})`}>
              <path d={`M ${-shin / 2 - 0.4} -5.4 C -3 -6.4 3 -6.4 ${shin / 2 + 0.4} -5.4 L ${shin / 2 + 0.2} 4.6 C 3 5.8 -3 5.8 ${-shin / 2 - 0.2} 4.6 Z`} fill={tone(j.trim)} strokeWidth={DETAIL} />
              {[-3.2, -1.2, 0.8, 2.8].map((y) => (
                <path key={y} d={`M ${-shin / 2 + 0.8} ${y} C -2.6 ${y + 0.9} 2.6 ${y + 0.9} ${shin / 2 - 0.8} ${y}`} fill="none" strokeWidth={0.45} opacity={0.8} />
              ))}
            </g>
            <BootRear look={look} x={l.ankle[0]} s={l.s} far={far} />
          </g>
        );
      })}
      {/* ---- seat of the pants: print, centre seam, yoke */}
      <path d={pelvis} fill={pants} strokeWidth={CONTOUR} />
      {legs.map((l) => (
        <Print key={l.s} look={look} a={[l.s * (sk.hipX + 0.6), hemY - 8]} b={[l.hip[0], l.hip[1] + 20]} wa={thigh + 6} seed={63 + l.s * 2} id={`${uid}-pp${l.s}`} clip={`${uid}-p`} tone={l.s < 0 ? farOf : undefined} />
      ))}
      <g clipPath={`url(#${uid}-p)`}>
        <path d={`M ${-sk.pelvis - 2} ${hemY - 6} L -3 ${hemY - 6} L -2 ${sk.hipY + 18} L ${-sk.pelvis - 2} ${sk.hipY + 18} Z`} fill={cutOf(pants)} opacity={0.3} stroke="none" />
        <path d={`M 0 ${hemY} L 0 ${sk.hipY + 17.4}`} strokeWidth={DETAIL} opacity={0.8} />
        <path d={`M ${-sk.pelvis} ${hemY + 3.4} C -6 ${hemY + 6.6} -2 ${hemY + 7} 0 ${hemY + 7} C 2 ${hemY + 7} 6 ${hemY + 6.6} ${sk.pelvis} ${hemY + 3.4}`} fill="none" strokeWidth={DETAIL} opacity={0.7} />
      </g>
      <path d={pelvis} fill="none" strokeWidth={CONTOUR} />
      {/* ---- arms */}
      {([-1, 1] as const).map((s) => {
        const far = s < 0;
        const sh: V = [s * (sk.shoulderX - 0.6), sY + 1];
        const el: V = [s * (sk.shoulderX + 3), sY + sk.upper];
        const wr: V = [s * (sk.shoulderX + 3.6), sY + sk.upper + sk.fore - 3];
        const base = far ? farOf(j.base) : j.base;
        return (
          <g key={s}>
            <LimbV3 pts={[sh, el, wr]} w={[12.4 * sk.arm, 9.6 * sk.arm]} fill={j.base} far={far} />
            {/* elbow pad pocket, stitched */}
            <g transform={`translate(${el[0]} ${el[1]})`}>
              <ellipse cx={0} cy={0.6} rx={4.4 * sk.arm} ry={5.6} fill={lightOf(base, 0.07)} strokeWidth={DETAIL} />
              <ellipse cx={0} cy={0.6} rx={3.2 * sk.arm} ry={4.3} fill="none" stroke={lightOf(base, 0.36)} strokeWidth={0.3} strokeDasharray="0.9 0.8" strokeLinecap="butt" />
            </g>
            {/* sleeve seam and the rib cuff */}
            <path d={`M ${sh[0] - s * 1} ${sh[1] + 6} L ${el[0] - s * 2.6} ${el[1] - 7}`} strokeWidth={0.4} opacity={0.6} />
            <g transform={`translate(${wr[0]} ${wr[1]})`}>
              <path d="M -5 -6 L 5 -6 L 5 -3 L -5 -3 Z" fill={lightOf(base, 0.05)} strokeWidth={DETAIL} />
              {[-3.6, -1.8, 0, 1.8, 3.6].map((x) => (
                <path key={x} d={`M ${x} -5.6 l 0 2.2`} strokeWidth={0.3} opacity={0.6} />
              ))}
              <HandRear look={look} s={s} far={far} />
            </g>
          </g>
        );
      })}
      {/* ---- torso: the hoodie from behind */}
      <path d={torso} fill={j.base} strokeWidth={CONTOUR * 2} />
      <g clipPath={`url(#${uid}-t)`}>
        {([-1, 1] as const).map((s) => (
          <g key={s}>
            <path d={`M ${s * 40} ${sY + 12} L ${s * (sk.chest - 4.6)} ${sY + 14} C ${s * (sk.waist - 1.6)} ${sY + 26} ${s * (sk.waist - 2.6)} ${hemY - 14} ${s * (sk.hem - 3.6)} ${hemY + 3} L ${s * 40} ${hemY + 3} Z`} fill={j.panel} strokeWidth={DETAIL} />
            <path d={`M ${s * 8} ${sY - 8} C ${s * 12} ${sY - 2} ${s * (sk.chest - 8)} ${sY + 8} ${s * (sk.chest - 3)} ${sY + 14.6}`} fill="none" strokeWidth={DETAIL} opacity={0.8} />
            <Stitch d={`M ${s * 9.4} ${sY - 8.6} C ${s * 13.4} ${sY - 2.6} ${s * (sk.chest - 6.6)} ${sY + 7.4} ${s * (sk.chest - 1.8)} ${sY + 13.6}`} on={j.base} opacity={0.6} />
            {/* shoulder pad pocket */}
            <ellipse cx={s * (sk.chest - 5)} cy={sY + 1.6} rx={5} ry={5.6} fill={lightOf(j.base, 0.06)} strokeWidth={DETAIL} />
            <ellipse cx={s * (sk.chest - 5)} cy={sY + 1.6} rx={3.7} ry={4.3} fill="none" stroke={lightOf(j.base, 0.36)} strokeWidth={0.3} strokeDasharray="0.9 0.8" strokeLinecap="butt" />
          </g>
        ))}
        {/* cool form shadow down her left side, hem shadow */}
        <path d={`M -40 ${sY - 12} L -10 ${sY - 12} C -12 ${sY + 10} -9.6 ${hemY - 16} -8.6 ${hemY + 4} L -40 ${hemY + 4} Z`} fill={cutOf(j.base)} opacity={0.6} stroke="none" />
        {/* cloth gathering over the hem band */}
        <path d={`M ${-sk.hem + 2} ${hemY - 9} C ${-sk.hem + 5} ${hemY - 6.6} -12 ${hemY - 6.6} -10 ${hemY - 8.4} M ${sk.hem - 2} ${hemY - 9.4} C ${sk.hem - 5} ${hemY - 7} 12 ${hemY - 6.8} 10 ${hemY - 8.6}`} fill="none" strokeWidth={0.4} opacity={0.75} />
        {/* ribbed hem band */}
        <path d={`M -40 ${hemY - 4.4} C -10 ${hemY - 2.8} 10 ${hemY - 2.8} 40 ${hemY - 4.4} L 40 ${hemY + 4} L -40 ${hemY + 4} Z`} fill={lightOf(j.base, 0.04)} strokeWidth={DETAIL} />
        {Array.from({length: 19}).map((_, i) => (
          <path key={i} d={`M ${-21.6 + i * 2.4} ${hemY - 3.4} l 0 4.6`} strokeWidth={0.3} opacity={0.55} />
        ))}
        {/* the hood lying on the upper back */}
        <path d={`M -11 ${sY - 11} C -13.4 ${sY - 3} -9.6 ${sY + 6.4} 0 ${sY + 8} C 9.6 ${sY + 6.4} 13.4 ${sY - 3} 11 ${sY - 11} Z`} fill={lightOf(j.base, 0.06)} strokeWidth={CONTOUR} />
        <path d={`M -7.8 ${sY - 9} C -9 ${sY - 3} -6 ${sY + 2.6} 0 ${sY + 3.6} C 6 ${sY + 2.6} 9 ${sY - 3} 7.8 ${sY - 9}`} fill="none" strokeWidth={DETAIL} opacity={0.7} />
        <path d={`M 0 ${sY + 3.6} L 0 ${sY + 7.8}`} strokeWidth={0.4} opacity={0.7} />
        <path d={`M ${sk.chest - 5} ${sY - 5} C ${sk.chest - 1.4} ${sY - 3} ${sk.chest - 0.6} ${sY + 4} ${sk.chest - 2.2} ${sY + 12}`} fill="none" stroke={rimOf(j.base)} strokeWidth={0.9} opacity={0.85} />
      </g>
      <path d={torso} fill="none" strokeWidth={CONTOUR} />
      {/* ---- pack: straps over the shoulders, lower webbing round to the front, the bag, the hose */}
      {([-1, 1] as const).map((s) => {
        const up = `M ${s * 5.6} ${packY - 17} C ${s * 7.6} ${sY - 3} ${s * 10} ${sY - 6.4} ${s * 12.6} ${sY - 7.6}`;
        const low = `M ${s * 9.6} ${packY + 13.6} C ${s * 13} ${packY + 13} ${s * (sk.waist + 0.6)} ${packY + 10.6} ${s * (sk.waist + 2.2)} ${packY + 8}`;
        return (
          <g key={s}>
            <path d={up} fill="none" strokeWidth={5.4} />
            <path d={up} fill="none" stroke={s < 0 ? farOf(web) : web} strokeWidth={3.8} />
            <path d={`M ${s * 7.7} ${packY - 18.4} C ${s * 9.6} ${sY - 4.6} ${s * 11.6} ${sY - 8} ${s * 14} ${sY - 8.8}`} fill="none" stroke={neon} strokeWidth={0.75} />
            <path d={low} fill="none" strokeWidth={2.6} />
            <path d={low} fill="none" stroke="#2B2D32" strokeWidth={1.5} />
          </g>
        );
      })}
      <g transform={`translate(0 ${packY})`}>
        <HydrationPack neon={neon} view="face" hose="none" />
      </g>
      <path d={`M 5.2 ${packY - 17.8} C 5.8 ${sY - 5} 10 ${sY - 9} 14.6 ${sY - 8.4}`} fill="none" strokeWidth={2.1} />
      <path d={`M 5.2 ${packY - 17.8} C 5.8 ${sY - 5} 10 ${sY - 9} 14.6 ${sY - 8.4}`} fill="none" stroke={PACK_HOSE} strokeWidth={1.15} />
      {/* ---- helmet */}
      <g transform={`translate(0 ${sk.headY}) scale(${sk.helmetScale})`}>
        <PriyaHelmetRear look={look} />
      </g>
    </g>
  );
};

/**
 * Glove call-out: the back of her right-hand short glove, fingers up. Units cm, origin = centre of the hand.
 * Black goatskin-style chassis, neon knuckle guard and finger accents, short cuff with a hook-and-loop strap.
 */
export const PriyaGloveDetail: React.FC<{look: RiderLook}> = ({look}) => {
  const g = look.gloves.base;
  const neon = look.gloves.knuckle;
  const st = lightOf(g, 0.36);
  const fingers: {x: number; top: number; w: number; a: number}[] = [
    {x: -5.1, top: -11.6, w: 3, a: -7},
    {x: -1.8, top: -13.4, w: 3.1, a: -2},
    {x: 1.6, top: -12.8, w: 3.1, a: 3},
    {x: 4.9, top: -10.2, w: 2.9, a: 9},
  ];
  return (
    <g {...S}>
      {/* thumb */}
      <path d="M -6.4 0.6 C -10.4 -1.4 -12.6 -4.6 -12 -7.4 C -11 -9.4 -8.6 -8.6 -7.6 -6.4 L -5.6 -2.6 Z" fill={g} strokeWidth={CONTOUR} />
      <path d="M -11.4 -6.6 C -10.6 -8 -9.2 -7.6 -8.6 -6.2" fill="none" stroke={neon} strokeWidth={0.8} />
      {/* fingers: box construction, seam down each side, accordion flex over the middle joint, neon tip bar */}
      {fingers.map((f, i) => (
        <g key={i} transform={`rotate(${f.a} ${f.x} -3)`}>
          <path d={`M ${f.x - f.w / 2} -3 L ${f.x - f.w / 2} ${f.top + 1.4} C ${f.x - f.w / 2} ${f.top - 0.4} ${f.x + f.w / 2} ${f.top - 0.4} ${f.x + f.w / 2} ${f.top + 1.4} L ${f.x + f.w / 2} -3 Z`} fill={g} strokeWidth={CONTOUR} />
          <path d={`M ${f.x - f.w / 2 + 0.6} -3.4 L ${f.x - f.w / 2 + 0.6} ${f.top + 1.6}`} stroke={st} strokeWidth={0.28} strokeDasharray="0.8 0.7" strokeLinecap="butt" />
          {[0, 1, 2].map((k) => (
            <path key={k} d={`M ${f.x - f.w / 2 + 0.5} ${f.top + 4.6 + k * 0.9} l ${f.w - 1} 0`} strokeWidth={0.4} opacity={0.8} />
          ))}
          <rect x={f.x - f.w / 2 + 0.55} y={f.top + 1.6} width={f.w - 1.1} height={1.5} rx={0.5} fill={neon} strokeWidth={0.3} />
        </g>
      ))}
      {/* back of the hand */}
      <path d="M -7 -3.6 C -3 -4.8 3 -4.8 7 -3.2 C 7.8 0.6 7.4 4.6 6.2 7.6 L -6 7.6 C -7.2 4.6 -7.6 0.6 -7 -3.6 Z" fill={g} strokeWidth={CONTOUR} />
      <path d="M -7 -3.6 C -7.6 0.6 -7.2 4.6 -6 7.6 L -2.6 7.6 C -3.6 4 -3.8 0 -3.2 -4.2 Z" fill={cutOf(g)} opacity={0.55} stroke="none" />
      {/* hard knuckle guard, neon, with two vents */}
      <path d="M -6.2 -3.2 C -3 -5 3 -5 6.4 -2.8 L 6 0.2 C 3 -1.2 -3 -1.2 -5.8 -0.2 Z" fill={neon} strokeWidth={CONTOUR} />
      <path d="M -5.4 -1.4 C -3 -2.4 3 -2.4 5.6 -1" fill="none" stroke={mix(neon, '#000', 0.4)} strokeWidth={0.5} opacity={0.7} />
      <path d="M -2 -3.6 l 0 1.2 M 2 -3.6 l 0 1.2" strokeWidth={0.6} />
      <path d="M -4 -4 C -1 -4.9 2 -4.8 4.6 -3.8" fill="none" stroke="#FFFFFF" strokeWidth={0.4} opacity={0.7} />
      {/* stretch panel, stitched back-hand panel with a small neon tab */}
      {[1.4, 2.4, 3.4].map((y) => (
        <path key={y} d={`M -4.6 ${y} C -2 ${y - 0.7} 2 ${y - 0.7} 4.8 ${y}`} fill="none" strokeWidth={0.4} opacity={0.75} />
      ))}
      <path d="M -4.8 4.6 L 5 4.6 L 4.6 7 L -4.4 7 Z" fill="none" stroke={st} strokeWidth={0.28} strokeDasharray="0.8 0.7" strokeLinecap="butt" />
      <rect x={5.4} y={2.6} width={1.6} height={2.6} rx={0.4} fill={neon} strokeWidth={0.3} />
      {/* short cuff: elastic gather, hook-and-loop strap with a neon pull tab */}
      <path d="M -6.2 7.4 L 6.4 7.4 L 6.8 12.6 C 3 13.6 -3 13.6 -6.6 12.6 Z" fill={lightOf(g, 0.07)} strokeWidth={CONTOUR} />
      {[-4.6, -2.8, -1, 0.8, 2.6, 4.4].map((x) => (
        <path key={x} d={`M ${x} 7.8 l 0 1.4`} strokeWidth={0.3} opacity={0.6} />
      ))}
      <path d="M -6.6 9.8 L 3.6 9.8 L 4.6 10.9 L 3.6 12 L -6.6 12 Z" fill={mix(g, '#000', 0.25)} strokeWidth={DETAIL} />
      <path d="M 3.6 9.8 L 4.6 10.9 L 3.6 12 L 2.2 12 L 2.2 9.8 Z" fill={neon} strokeWidth={0.3} />
      <path d="M -5.8 10.4 L 1.4 10.4" stroke={st} strokeWidth={0.28} strokeDasharray="0.8 0.7" strokeLinecap="butt" />
      <path d="M 6 -2 C 7 1 6.8 4.4 5.8 7" fill="none" stroke={rimOf(g)} strokeWidth={0.6} opacity={0.8} />
    </g>
  );
};
