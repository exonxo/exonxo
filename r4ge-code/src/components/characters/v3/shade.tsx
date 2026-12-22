import React from 'react';
import {V, add, mul, norm, sub} from '../parts/geom';
import {CONTOUR, DETAIL, INK, RIM} from '../parts/ink';
import {isDark, lightOf, luminance, mix, shadowOf} from '../parts/color';
import {shadowSide} from '../parts/Limb';

/**
 * ART-V3 shading vocabulary (docs/ART-V3.md §1), shared by every V3 drawing:
 *  - two line weights: CONTOUR×2 silhouettes, DETAIL seams, and a hairline STITCH below that
 *  - cut shadows: ONE flat, slightly cool, darker shape on the side away from the sun
 *  - a thin WARM rim light on the sun side (upper right)
 *  - dark neighbour: `farOf` drops the far limb a step so near/far separate without outlines
 */
export const COOL = '#111A33';
export const WARM = '#FFD09A';
export const STITCH = 0.32;

/** The cut-shadow tone of a fill. */
export const cutOf = (c: string) => mix(shadowOf(c), COOL, isDark(c) ? 0.3 : 0.2);
/** Far-side limb base tone. */
export const farOf = (c: string) => mix(c, COOL, isDark(c) ? 0.3 : 0.2);
/** Warm rim-light stroke colour for a fill. */
export const rimOf = (c: string) => (isDark(c) ? mix(lightOf(c, 0.46), WARM, 0.35) : mix(RIM, WARM, 0.4));
/** Thread colour that reads on a fill (lighter on dark cloth, darker on light). */
export const threadOf = (c: string) => (luminance(c) < 0.3 ? lightOf(c, 0.34) : mix(c, '#000000', 0.42));
/** Bevel highlight on a plate. */
export const bevelOf = (c: string) => (isDark(c) ? lightOf(c, 0.3) : lightOf(c, 0.5));

export const S = {stroke: INK, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

/** A row of stitching along a path. */
export const Stitch: React.FC<{d: string; on: string; w?: number; opacity?: number}> = ({d, on, w = STITCH, opacity = 0.8}) => (
  <path d={d} fill="none" stroke={threadOf(on)} strokeWidth={w} strokeDasharray="1.05 1.05" strokeLinecap="butt" opacity={opacity} />
);

/** A zip: tape, teeth, and a pull tab at `pull` hanging along `ang` degrees. */
export const Zip: React.FC<{d: string; metal?: string; pull?: V; ang?: number; w?: number}> = ({d, metal = '#9EA3A8', pull, ang = 0, w = 1.1}) => (
  <g>
    <path d={d} fill="none" stroke={INK} strokeWidth={w} strokeLinecap="round" />
    <path d={d} fill="none" stroke={metal} strokeWidth={w * 0.42} strokeDasharray="0.5 0.6" strokeLinecap="butt" />
    {pull && (
      <g transform={`translate(${pull[0]} ${pull[1]}) rotate(${ang})`}>
        <rect x={-0.85} y={-0.4} width={1.7} height={1.5} rx={0.35} fill={metal} stroke={INK} strokeWidth={0.3} />
        <rect x={-0.55} y={1} width={1.1} height={2.5} rx={0.5} fill={metal} stroke={INK} strokeWidth={0.3} />
        <path d="M 0.2 1.4 L 0.2 3" stroke="#FFFFFF" strokeWidth={0.25} opacity={0.7} />
      </g>
    )}
  </g>
);

/** Small adjuster strap with a velcro tab (cuffs, waist, collar). Local: strap along +x from the origin. */
export const Tab: React.FC<{len?: number; fill: string; h?: number}> = ({len = 5, fill, h = 2.2}) => (
  <g>
    <rect x={0} y={-h / 2} width={len} height={h} rx={0.6} fill={fill} stroke={INK} strokeWidth={DETAIL * 0.8} />
    <rect x={len * 0.52} y={-h / 2 + 0.35} width={len * 0.4} height={h - 0.7} rx={0.3} fill={INK} opacity={0.45} />
    <path d={`M 0.5 ${-h / 2 + 0.45} L ${len * 0.45} ${-h / 2 + 0.45}`} stroke={bevelOf(fill)} strokeWidth={0.3} />
  </g>
);

/** Short vent slits. Local: centred, slits horizontal. */
export const Vents: React.FC<{w?: number; n?: number; gap?: number; color?: string}> = ({w = 3.4, n = 3, gap = 1.25, color = INK}) => (
  <g>
    {Array.from({length: n}).map((_, i) => (
      <line key={i} x1={-w / 2} y1={(i - (n - 1) / 2) * gap} x2={w / 2} y2={(i - (n - 1) / 2) * gap} stroke={color} strokeWidth={0.55} strokeLinecap="round" />
    ))}
  </g>
);

const line = (a: V, b: V) => ({x1: a[0], y1: a[1], x2: b[0], y2: b[1]});

/**
 * V3 limb: round-capped stroke over an ink stroke (two-layer like parts/Limb so joints merge), ONE
 * flat cut shadow on the side away from the sun, a warm rim on the lit side, optional stitched seam
 * and optional piping stripe. `far` drops the whole limb a tone (the limb away from the sun).
 */
export const LimbV3: React.FC<{
  pts: V[];
  w: number | number[];
  fill: string;
  far?: boolean;
  rim?: boolean;
  layer?: 'ink' | 'fill' | 'both';
  /** stitched seam: offset from the centre line as a fraction of the half width (−1…1, + = lit side) */
  seam?: number;
  /** piping stripe colour + offset (same convention) */
  piping?: {color: string; at: number; w?: number; glow?: boolean};
}> = ({pts, w, fill, far = false, rim = true, layer = 'both', seam, piping}) => {
  const segs: {a: V; b: V; w: number}[] = [];
  for (let i = 0; i < pts.length - 1; i++) segs.push({a: pts[i], b: pts[i + 1], w: Array.isArray(w) ? w[i] ?? w[w.length - 1] : w});
  const base = far ? farOf(fill) : fill;
  const cut = cutOf(base);
  return (
    <g>
      {layer !== 'fill' && segs.map((s, i) => <line key={'i' + i} {...line(s.a, s.b)} stroke={INK} strokeWidth={s.w + CONTOUR * 2} strokeLinecap="round" />)}
      {layer !== 'ink' && (
        <>
          {segs.map((s, i) => (
            <line key={'f' + i} {...line(s.a, s.b)} stroke={base} strokeWidth={s.w} strokeLinecap="round" />
          ))}
          {segs.map((s, i) => {
            const off = mul(shadowSide(s.a, s.b), s.w * 0.29);
            return <line key={'s' + i} {...line(add(s.a, off), add(s.b, off))} stroke={cut} strokeWidth={s.w * 0.42} strokeLinecap="round" />;
          })}
          {piping &&
            segs.map((s, i) => {
              const off = mul(shadowSide(s.a, s.b), -piping.at * s.w * 0.5);
              const d = norm(sub(s.b, s.a));
              const a = add(add(s.a, off), mul(d, s.w * 0.1));
              const b = add(add(s.b, off), mul(d, -s.w * 0.1));
              return (
                <g key={'p' + i}>
                  {piping.glow && <line {...line(a, b)} stroke={piping.color} strokeWidth={(piping.w ?? 0.9) * 3.2} strokeLinecap="round" opacity={0.22} />}
                  <line {...line(a, b)} stroke={piping.color} strokeWidth={piping.w ?? 0.9} strokeLinecap="round" />
                </g>
              );
            })}
          {seam !== undefined &&
            segs.map((s, i) => {
              const off = mul(shadowSide(s.a, s.b), -seam * s.w * 0.5);
              const d = norm(sub(s.b, s.a));
              const a = add(add(s.a, off), mul(d, s.w * 0.2));
              const b = add(add(s.b, off), mul(d, -s.w * 0.2));
              return <line key={'m' + i} {...line(a, b)} stroke={threadOf(base)} strokeWidth={STITCH} strokeDasharray="1.05 1.05" opacity={0.75} />;
            })}
          {rim &&
            segs.map((s, i) => {
              const n = mul(shadowSide(s.a, s.b), -1);
              const d = norm(sub(s.b, s.a));
              const off = mul(n, s.w * 0.5 - 0.95);
              const a = add(add(s.a, off), mul(d, s.w * 0.15));
              const b = add(add(s.b, off), mul(d, -s.w * 0.15));
              return <line key={'r' + i} {...line(a, b)} stroke={rimOf(fill)} strokeWidth={0.9} strokeLinecap="round" opacity={far ? 0.55 : 0.92} />;
            })}
        </>
      )}
    </g>
  );
};

/** Armour plate with a bevel: lit top-right edge (`lit` path), dark lower-left edge (`dark` path). */
export const Plate: React.FC<{d: string; fill: string; lit: string; dark: string; children?: React.ReactNode}> = ({d, fill, lit, dark, children}) => (
  <g>
    <path d={d} fill={fill} stroke={INK} strokeWidth={CONTOUR} strokeLinejoin="round" />
    <path d={dark} fill="none" stroke={cutOf(fill)} strokeWidth={1.5} strokeLinecap="round" opacity={0.9} />
    {children}
    <path d={lit} fill="none" stroke={rimOf(fill)} strokeWidth={0.85} strokeLinecap="round" />
  </g>
);
