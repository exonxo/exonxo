import React from 'react';
import {RiderLook} from '../looks';
import {V, add, mul, norm, sub} from '../parts/geom';
import {CONTOUR, INK} from '../parts/ink';
import {isDark, lightOf, luminance, mix, shadowOf} from '../parts/color';
import {shadowSide} from '../parts/Limb';

/**
 * ART-V3 riding kit: shared colours + drawing primitives for the trait-driven riding views.
 * Two line weights (CONTOUR for long contours, DETAIL ≈ half for inner detail, MICRO for stitching),
 * one flat COOL cut shadow, one thin WARM rim on the sun side (key light = upper-front-right).
 */
export const MICRO = 0.3;
/** warm key rim (clear Sunday morning sun) */
export const WARM = '#FFE2B6';
/** cool sky fill mixed into every shadow tone */
const COOL = '#0E1C3C';

/** flat cut-shadow tone: darker and slightly cooler than the fill */
export const coolShadow = (c: string, k = 0.2) => mix(shadowOf(c), COOL, k);
/** far-side (away from camera) tone: darker + cooler, used for the far arm */
export const farTone = (c: string) => mix(mix(c, '#000000', 0.3), COOL, 0.16);
/** rim-light colour for a fill: warm off-white on light gear, a lifted warm grey on near-black gear */
export const warmRim = (c: string) => (isDark(c) ? mix(lightOf(c, 0.42), '#FFC98A', 0.3) : WARM);
/** stitch colour that reads on a fill */
export const stitchOf = (c: string) => (luminance(c) > 0.32 ? mix(c, '#000000', 0.42) : lightOf(c, 0.3));

export const has = (look: RiderLook, key: string) => !!look.traits && (look.traits.accessories.includes(key) || look.traits.detail.includes(key));

/** Fixed colours for V3 accessories that are not in the look (one place, never per scene). */
export const V3C = {
  dust: '#B99C74',
  dustDark: '#8F7450',
  brass: '#C9A24A',
  brassDark: '#8C6A22',
  steel: '#BFC3C7',
  rec: '#FF2E22',
  led: '#58D6FF',
  buff: '#B5562F', // Nomad's sun-faded rust bandana tube
  buffPattern: '#E8D7B0',
  toolRoll: '#B08A52', // waxed canvas
  toolRollStrap: '#5A3A24',
  watchStrap: '#2A1B12',
  watchFace: '#F2EBDA',
  lighter: '#D8B24A',
  phone: '#15171B',
  phoneScreen: '#7FB6E8',
  latifPack: '#3D4652',
  latifPackTrim: '#F2C230',
  micFoam: '#26272B',
  redTab: '#E3231F',
  neon: '#4D97FF',
  goggleStrap: '#3E281A',
  goggleLens: '#C9A05A', // amber retro lens (opaque, reflective)
  goggleFrame: '#B9BDC2',
} as const;

const ln = (a: V, b: V) => ({x1: a[0], y1: a[1], x2: b[0], y2: b[1]});

/**
 * V3 limb: ink contour, flat fill, one COOL cut-shadow band on the side away from the light and a thin
 * WARM rim on the lit side.
 */
export const LimbV3: React.FC<{pts: V[]; w: number[]; fill: string; rim?: boolean; shadowK?: number}> = ({pts, w, fill, rim = true, shadowK = 0.44}) => {
  const segs = pts.slice(0, -1).map((a, i) => ({a, b: pts[i + 1], w: w[i] ?? w[w.length - 1]}));
  const sh = coolShadow(fill);
  const rc = warmRim(fill);
  return (
    <g strokeLinecap="round">
      {segs.map((s, i) => (
        <line key={'i' + i} {...ln(s.a, s.b)} stroke={INK} strokeWidth={s.w + CONTOUR * 2} />
      ))}
      {segs.map((s, i) => (
        <line key={'f' + i} {...ln(s.a, s.b)} stroke={fill} strokeWidth={s.w} />
      ))}
      {segs.map((s, i) => {
        const off = mul(shadowSide(s.a, s.b), s.w * (0.5 - shadowK / 2));
        return <line key={'s' + i} {...ln(add(s.a, off), add(s.b, off))} stroke={sh} strokeWidth={s.w * shadowK} />;
      })}
      {rim &&
        segs.map((s, i) => {
          const n = mul(shadowSide(s.a, s.b), -1);
          const d = norm(sub(s.b, s.a));
          const off = mul(n, s.w * 0.5 - 0.9);
          return <line key={'r' + i} {...ln(add(add(s.a, off), mul(d, s.w * 0.2)), add(add(s.b, off), mul(d, -s.w * 0.2)))} stroke={rc} strokeWidth={0.8} opacity={isDark(fill) ? 0.85 : 0.8} />;
        })}
    </g>
  );
};

/** A stitched seam: dashed micro line. */
export const Stitch: React.FC<{d: string; on: string; opacity?: number}> = ({d, on, opacity = 0.8}) => (
  <path d={d} fill="none" stroke={stitchOf(on)} strokeWidth={MICRO} strokeDasharray="1.1 0.9" strokeLinecap="butt" opacity={opacity} />
);

/** Zip: tape line + teeth + a small pull tab at `pull` (pointing along `dir` degrees). */
export const Zip: React.FC<{d: string; pull?: V; dir?: number; metal?: string}> = ({d, pull, dir = 90, metal = '#9EA3A9'}) => (
  <g strokeLinecap="round">
    <path d={d} fill="none" stroke={INK} strokeWidth={0.9} />
    <path d={d} fill="none" stroke={metal} strokeWidth={0.38} strokeDasharray="0.5 0.5" strokeLinecap="butt" />
    {pull ? (
      <g transform={`translate(${pull[0]} ${pull[1]}) rotate(${dir})`}>
        <rect x={-0.2} y={-0.55} width={2.6} height={1.1} rx={0.4} fill={metal} stroke={INK} strokeWidth={0.25} />
        <circle cx={0} cy={0} r={0.7} fill={metal} stroke={INK} strokeWidth={0.25} />
      </g>
    ) : null}
  </g>
);

/** Deterministic speckles (dust / mud flecks) inside a box, in local coords. */
export const Flecks: React.FC<{n: number; x: number; y: number; w: number; h: number; seed: number; color: string; r?: number; opacity?: number}> = ({n, x, y, w, h, seed, color, r = 0.45, opacity = 0.8}) => {
  const rnd = (i: number) => {
    const s = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453;
    return s - Math.floor(s);
  };
  return (
    <g fill={color} opacity={opacity}>
      {Array.from({length: n}, (_, i) => (
        <circle key={i} cx={x + rnd(i * 3) * w} cy={y + rnd(i * 3 + 1) * h} r={r * (0.5 + rnd(i * 3 + 2))} />
      ))}
    </g>
  );
};
