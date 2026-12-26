import React, {useId} from 'react';
import {PRIYA_VISOR, RiderLook} from '../looks';
import {V, cleanId} from '../parts/geom';
import {CONTOUR, DETAIL, INK, RIM} from '../parts/ink';
import {lightOf, mix, shadowOf} from '../parts/color';
import {MICRO, Stitch, coolShadow, warmRim} from './kit';
import {Print} from '../v3/Ep09Print';
import {HydrationPack, PACK_BLACK, PACK_HOSE} from '../../props/ep09/HydrationPack';

/**
 * Episode 9: Dharma Priya from BEHIND (signals/RiderRear + RearV3) and from ABOVE (TopV3). Reached through
 * one-line hooks in those files. The pack on her back is the HydrationPack prop itself, so the prop she holds
 * out in the last scene and the pack she wears are one drawing.
 */
const neonOf = (look: RiderLook) => look.helmet.stripe ?? look.gloves.knuckle;
const S = {strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

// ───────────────────────────────────────────────────────────── helmet, rear

const SHELL =
  'M 0 -16.8 C 9.2 -16.8 15.4 -10.6 15.5 -1.6 C 15.6 5.4 14.1 11.2 11.2 14.6 C 7.2 17.0 -7.2 17.0 -11.2 14.6 ' +
  'C -14.1 11.2 -15.6 5.4 -15.5 -1.6 C -15.4 -10.6 -9.2 -16.8 0 -16.8 Z';

/**
 * Her helmet from behind (frame of signals/HelmetRear: origin helmet centre, neck pivot (0, 15)). The crown
 * panel comes over the top and stops above the exhaust; the two cheek bands rise from the flanks and meet at
 * the back as ONE unbroken chevron. Vents are slats stacked at the flank edges: never two openings side by side.
 */
export const PriyaHelmetRear: React.FC<{look: RiderLook; turn?: number; side?: number}> = ({look, turn = 0, side = 0}) => {
  const uid = cleanId(useId());
  const h = look.helmet;
  const neon = neonOf(look);
  const sh = shadowOf(h.base);
  const grey = lightOf(h.accent, 0.1);
  const t = Math.max(-1, Math.min(1, turn - side));
  const feat = `translate(${-t * 7.5} 0) scale(${1 - Math.abs(t) * 0.35} 1)`;
  const vis = Math.max(0, Math.abs(t) - 0.55) / 0.45;
  const vs = Math.sign(t) || 1;
  return (
    <g {...S}>
      <defs>
        <clipPath id={`${uid}-s`}>
          <path d={SHELL} />
        </clipPath>
      </defs>
      <path d={SHELL} fill={INK} stroke={INK} strokeWidth={CONTOUR * 2} />
      <path d={SHELL} fill={h.base} />
      <g clipPath={`url(#${uid}-s)`}>
        <g transform={feat}>
          {/* crown panel with grey flanks */}
          <path d="M -8.4 -18 L 8.4 -18 L 5.4 -7.6 L -5.4 -7.6 Z" fill={grey} />
          <path d="M -5.6 -18 L 5.6 -18 L 3.6 -7.6 L -3.6 -7.6 Z" fill={neon} />
          <path d="M -5.6 -18 L -3.6 -7.6 L 3.6 -7.6 L 5.6 -18 M -8.4 -18 L -5.4 -7.6 L -3.6 -7.6 M 8.4 -18 L 5.4 -7.6 L 3.6 -7.6" fill="none" stroke={INK} strokeWidth={0.45} opacity={0.85} />
          {/* cheek bands meeting at the back: one chevron */}
          <path d="M -17 9.6 L -17 3 L 0 -4.6 L 17 3 L 17 9.6 L 0 2.4 Z" fill={neon} />
          <path d="M -17 9.6 L -17 7.6 L 0 0.4 L 17 7.6 L 17 9.6 L 0 2.4 Z" fill={mix(neon, '#1A2400', 0.3)} opacity={0.4} />
          <path d="M -17 3 L 0 -4.6 L 17 3 M -17 9.6 L 0 2.4 L 17 9.6" fill="none" stroke={INK} strokeWidth={0.45} opacity={0.85} />
        </g>
        {/* form shadow: left + lower band */}
        <path d="M -17 -18 C -9 -9 -8 4 -5 20 L -17 20 Z" fill={sh} opacity={0.55} />
        <path d="M -17 10.6 C -6 9 6 9 17 10.6 L 17 20 L -17 20 Z" fill={sh} opacity={0.6} />
        {/* the mirror visor's edge on a head turn */}
        {vis > 0 && (
          <g transform={`scale(${vs} 1)`}>
            <path d={`M 15.0 -7.6 Q ${15.4 - 7 * vis} -1.4 14.2 5.4 L 17 5.4 L 17 -7.6 Z`} fill={PRIYA_VISOR.b} stroke={INK} strokeWidth={CONTOUR} />
            <path d={`M ${15.6 - 2.2 * vis} -4.6 Q ${15.4 - 4.6 * vis} -1.4 ${15.4 - 3.2 * vis} 2.0`} fill="none" stroke={PRIYA_VISOR.hi} strokeWidth={0.6} opacity={0.8} />
          </g>
        )}
        <path d="M 2.2 -15.4 C 8.4 -14.8 13 -10.6 14.2 -4.6 C 11.4 -8.4 7.4 -12.6 2.2 -15.4 Z" fill="#FFFFFF" opacity={0.55} />
        <path d="M -9.6 -11.4 C -6 -14.6 -1 -15.6 3 -15.4 C -1.6 -14.2 -5.6 -12.8 -9.6 -11.4 Z" fill="#FFFFFF" opacity={0.18} />
      </g>
      <g transform={feat} clipPath={`url(#${uid}-s)`}>
        {/* exhaust lip under the crown panel: one slot on the centre line */}
        <path d="M -6.4 -7.4 C -3 -8.4 3 -8.4 6.4 -7.4 L 5.8 -5.6 C 2.8 -6.5 -2.8 -6.5 -5.8 -5.6 Z" fill={h.accent} stroke={INK} strokeWidth={DETAIL} />
        <path d="M -3.6 -6.5 C -1.2 -7 1.2 -7 3.6 -6.5" fill="none" stroke="#08090B" strokeWidth={0.8} />
        {/* stacked exhaust slats at each flank edge */}
        {[-1, 1].map((sd) => (
          <g key={sd} transform={`scale(${sd} 1)`}>
            {[0, 1].map((i) => (
              <g key={i}>
                <path d={`M 12.2 ${-5.4 + i * 2.4} L 14.4 ${-6.2 + i * 2.4} L 14.3 ${-5.1 + i * 2.4} L 12.3 ${-4.4 + i * 2.4} Z`} fill="#0B0B0D" stroke={INK} strokeWidth={0.25} />
                <path d={`M 12.3 ${-4.1 + i * 2.4} L 14.3 ${-4.8 + i * 2.4}`} stroke={lightOf(h.base, 0.5)} strokeWidth={0.3} opacity={0.8} />
              </g>
            ))}
          </g>
        ))}
        <path d="M -12.6 10.4 C -6 12 6 12 12.6 10.4" fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.45} />
      </g>
      {/* neck opening, padded neck roll, strap tail */}
      <path d="M -11.2 14.6 C -7.2 17.0 7.2 17.0 11.2 14.6 C 7.4 15.4 -7.4 15.4 -11.2 14.6 Z" fill="#050505" />
      <path d="M -11.2 14.6 C -7.2 17.0 7.2 17.0 11.2 14.6" fill="none" stroke={INK} strokeWidth={2.2} />
      <path d="M -10.4 13.6 C -6.6 15.6 6.6 15.6 10.4 13.6 C 10.6 15 10 16.2 8.8 16.8 C 5 18.2 -5 18.2 -8.8 16.8 C -10 16.2 -10.6 15 -10.4 13.6 Z" fill="#1B1C1F" stroke={INK} strokeWidth={DETAIL} />
      <path d="M -6.4 15 L -6.2 17.4 M -2.2 15.4 L -2.2 17.8 M 2.2 15.4 L 2.2 17.8 M 6.4 15 L 6.2 17.4" stroke={INK} strokeWidth={0.4} opacity={0.8} />
      <path d="M -9.4 14.6 C -6 16.1 6 16.1 9.4 14.6" fill="none" stroke="#4A4D54" strokeWidth={0.4} opacity={0.9} />
      <path d={SHELL} fill="none" stroke={INK} strokeWidth={CONTOUR} />
      <path d="M 3 -15.9 C 9.4 -15 14 -10 14.6 -2.6" fill="none" stroke={RIM} strokeWidth={0.9} opacity={0.85} />
    </g>
  );
};

// ───────────────────────────────────────────────────────────── torso, rear

type RearP = {look: RiderLook; hwS: number; hwW: number};

/** Inside the torso clip (back frame: x across, hem −97, yoke −137, collar −147): the hoodie from behind. */
export const PriyaRearBackArt: React.FC<RearP> = ({look, hwS, hwW}) => {
  const j = look.jacket;
  const hood = lightOf(j.base, 0.06);
  return (
    <g {...S}>
      {[-1, 1].map((s) => (
        <g key={s}>
          {/* side panels and raglan sleeve seams */}
          <path d={`M ${s * 30} -131 L ${s * (hwS - 2.6)} -128 C ${s * (hwS - 5.4)} -121 ${s * (hwW - 3.6)} -112 ${s * (hwW - 3.2)} -94 L ${s * 30} -94 Z`} fill={j.panel} stroke={INK} strokeWidth={DETAIL} />
          <path d={`M ${s * 7.6} -143.6 C ${s * 11} -138 ${s * (hwS - 6)} -132 ${s * (hwS - 2.8)} -127.6`} fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.8} />
          <Stitch d={`M ${s * 8.8} -144.4 C ${s * 12.2} -139 ${s * (hwS - 5)} -133 ${s * (hwS - 1.8)} -128.6`} on={j.base} opacity={0.6} />
        </g>
      ))}
      {/* the hood lying on the upper back */}
      <path d="M -10.4 -147.6 C -12.6 -141 -9 -133 0 -131.6 C 9 -133 12.6 -141 10.4 -147.6 Z" fill={hood} stroke={INK} strokeWidth={CONTOUR} />
      <path d="M -7.4 -146.4 C -8.6 -141.6 -5.6 -136.6 0 -135.6 C 5.6 -136.6 8.6 -141.6 7.4 -146.4" fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.7} />
      <path d="M 0 -135.6 L 0 -131.8" stroke={INK} strokeWidth={MICRO} opacity={0.7} />
      <path d="M 4 -146.6 C 8.4 -143 9.4 -138 6.6 -134.4" fill="none" stroke={warmRim(j.base)} strokeWidth={0.5} opacity={0.55} />
      {/* cloth gathering under the pack and over the hem band */}
      <path d={`M ${-hwW + 2.4} -106 C ${-hwW + 5} -103.6 -11 -103.6 -9 -105.4 M ${hwW - 2.4} -106.4 C ${hwW - 5} -104 11 -103.8 9 -105.6`} fill="none" stroke={INK} strokeWidth={MICRO} opacity={0.75} />
      {/* rib ticks on the hem band (the rig paints the band itself) */}
      {Array.from({length: 17}).map((_, i) => (
        <path key={i} d={`M ${-19.2 + i * 2.4} -98 l 0 4`} stroke={INK} strokeWidth={0.3} opacity={0.55} />
      ))}
    </g>
  );
};

/**
 * Over the jacket and the helmet's lower edge: the hydration pack in full, its shoulder straps going over the
 * shoulders, the lower webbing round to the front, and the hose leaving the port over her RIGHT shoulder.
 */
export const PriyaRearGear: React.FC<RearP> = ({look, hwS, hwW}) => {
  const neon = neonOf(look);
  const web = lightOf(PACK_BLACK, 0.08);
  const hose = `M 5.2 -137.8 C 5.6 -143.4 ${hwS - 12} -146 ${hwS - 8.6} -144.4`;
  return (
    <g {...S}>
      {[-1, 1].map((s) => {
        const up = `M ${s * 5.6} -137 C ${s * 7.4} -142 ${s * (hwS - 10)} -144.6 ${s * (hwS - 7.4)} -143.6`;
        const low = `M ${s * 9.6} -106.4 C ${s * 13} -107 ${s * (hwW - 1)} -109 ${s * (hwW + 0.6)} -111.4`;
        return (
          <g key={s}>
            <path d={up} fill="none" stroke={INK} strokeWidth={5.2} />
            <path d={up} fill="none" stroke={s < 0 ? coolShadow(web) : web} strokeWidth={3.6} />
            <path d={`M ${s * 7.6} -138.4 C ${s * 9.2} -143 ${s * (hwS - 9)} -146 ${s * (hwS - 6.2)} -145`} fill="none" stroke={neon} strokeWidth={0.7} />
            <path d={low} fill="none" stroke={INK} strokeWidth={2.5} />
            <path d={low} fill="none" stroke="#2B2D32" strokeWidth={1.4} />
          </g>
        );
      })}
      <g transform="translate(0 -120)">
        <HydrationPack neon={neon} view="face" hose="none" />
      </g>
      <path d={hose} fill="none" stroke={INK} strokeWidth={2} />
      <path d={hose} fill="none" stroke={PACK_HOSE} strokeWidth={1.1} />
    </g>
  );
};

// ───────────────────────────────────────────────────────────── legs and boots, rear

/** Print on the thigh and shin of a rear-view leg (screen points of hip, knee, ankle). */
export const PriyaLegRearPrint: React.FC<{look: RiderLook; H: V; K: V; A: V; k: number; s: number}> = ({look, H, K, A, k, s}) => {
  const uid = cleanId(useId());
  const tone = s < 0 ? (c: string) => mix(c, '#0A1020', 0.22) : (c: string) => c;
  return (
    <g>
      <Print look={look} a={H} b={K} wa={15.6 * k} seed={31 + s * 2} id={`${uid}-a`} tone={tone} scale={1.1} />
      <Print look={look} a={K} b={A} wa={13 * k} seed={37 + s * 2} id={`${uid}-b`} tone={tone} scale={1.1} under />
      {/* black stretch panel behind the knee */}
      <ellipse cx={K[0]} cy={K[1] + 0.6} rx={5.4 * k} ry={3.2 * k} fill={look.jacket.trim} stroke={INK} strokeWidth={DETAIL} />
      <path d={`M ${K[0] - 3.6 * k} ${K[1] - 0.2} l ${7.2 * k} 0 M ${K[0] - 3.2 * k} ${K[1] + 1.4} l ${6.4 * k} 0`} stroke={INK} strokeWidth={0.4} opacity={0.75} />
    </g>
  );
};

/** What makes the rear-view boot HER boot: the tall shaft's rear zip under a flap, two straps, reflective heel tab. */
export const PriyaBootRear: React.FC<{look: RiderLook; top: V; heel: V; s: number}> = ({look, top, heel, s}) => {
  const b = look.boots;
  const at = (t: number, dx = 0): V => [top[0] + (heel[0] - top[0]) * t + dx, top[1] + (heel[1] - top[1]) * t];
  const z0 = at(0.12);
  const z1 = at(0.8);
  return (
    <g {...S}>
      {/* padded collar */}
      <path d={`M ${top[0] - 6.4} ${top[1] - 0.4} L ${top[0] + 6.4} ${top[1] - 0.4} L ${top[0] + 6.5} ${top[1] + 3} L ${top[0] - 6.5} ${top[1] + 3} Z`} fill={lightOf(b.base, 0.08)} stroke={INK} strokeWidth={DETAIL} />
      <path d={`M ${top[0] - 5.6} ${top[1] + 1.4} L ${top[0] + 5.6} ${top[1] + 1.4}`} stroke={lightOf(b.base, 0.36)} strokeWidth={MICRO} strokeDasharray="0.9 0.8" strokeLinecap="butt" />
      {/* rear zip under its flap */}
      <path d={`M ${z0[0]} ${z0[1]} L ${z1[0]} ${z1[1]}`} stroke={INK} strokeWidth={1.5} />
      <path d={`M ${z0[0]} ${z0[1]} L ${z1[0]} ${z1[1]}`} stroke="#9EA3A9" strokeWidth={0.5} strokeDasharray="0.45 0.5" strokeLinecap="butt" />
      <rect x={z0[0] - 0.8} y={z0[1] - 0.4} width={1.6} height={2} rx={0.3} fill="#B9BEC5" stroke={INK} strokeWidth={0.25} />
      {/* two straps wrapping round from the outside, buckle on the outer edge */}
      {[0.3, 0.56].map((t) => {
        const c = at(t);
        return (
          <g key={t}>
            <path d={`M ${c[0] - 6} ${c[1]} L ${c[0] + 6} ${c[1] - 0.4}`} stroke={INK} strokeWidth={2.5} />
            <path d={`M ${c[0] - 6} ${c[1]} L ${c[0] + 6} ${c[1] - 0.4}`} stroke={lightOf(b.accent, 0.05)} strokeWidth={1.5} />
            <rect x={c[0] + s * 4.4 - 1.4} y={c[1] - 1.5} width={2.8} height={2.8} rx={0.4} fill="#A4A9B0" stroke={INK} strokeWidth={0.3} />
          </g>
        );
      })}
      {/* reflective tab on the heel */}
      <rect x={heel[0] - 0.9} y={heel[1] - 7.4} width={1.8} height={3.6} rx={0.4} fill="#DDE2E7" stroke={INK} strokeWidth={0.25} />
    </g>
  );
};

// ───────────────────────────────────────────────────────────── top view

/** Thigh print from above (TopV3 frame). */
export const PriyaTopLeg: React.FC<{look: RiderLook; a: V; b: V; w: number; s: number}> = ({look, a, b, w, s}) => {
  const uid = cleanId(useId());
  return (
    <g>
      <Print look={look} a={a} b={b} wa={w} seed={41 + s * 2} id={`${uid}-t`} scale={1.15} />
      <path d={`M${a[0] - 2.2} ${a[1]} L${b[0] - 2.2} ${b[1]}`} stroke={coolShadow(look.pants)} strokeWidth={w * 0.3} opacity={0.45} />
    </g>
  );
};

/** On the torso from above (inside the torso clip): hood behind the helmet, raglan seams, shoulder caps. */
export const PriyaTopTorso: React.FC<{look: RiderLook; sw: number; yS: number; yHip: number}> = ({look, sw, yS, yHip}) => {
  const j = look.jacket;
  return (
    <g {...S}>
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M ${s * 6} ${yS - 6} C ${s * 10} ${yS - 2} ${s * (sw - 5)} ${yS + 4} ${s * (sw - 2)} ${yS + 9}`} fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.8} />
          <path d={`M ${s * (sw - 4.4)} ${yS + 10} C ${s * (sw - 5.4)} ${(yS + yHip) / 2} ${s * (sw - 7)} ${yHip - 4} ${s * (sw - 8)} ${yHip + 6}`} fill="none" stroke={INK} strokeWidth={MICRO} opacity={0.7} />
        </g>
      ))}
      <path d={`M -9.6 ${yS - 3} C -11 ${yS + 5} -6 ${yS + 9.6} 0 ${yS + 10} C 6 ${yS + 9.6} 11 ${yS + 5} 9.6 ${yS - 3} Z`} fill={lightOf(j.base, 0.06)} stroke={INK} strokeWidth={DETAIL} />
    </g>
  );
};

/** The pack on her back from above, its straps going forward over the shoulders, the hose over the right one. */
export const PriyaTopPack: React.FC<{look: RiderLook; sw: number; yS: number; yHip: number}> = ({look, sw, yS, yHip}) => {
  const neon = neonOf(look);
  const web = lightOf(PACK_BLACK, 0.08);
  const y0 = yS + 4;
  const y1 = yHip + 3;
  const ky = (y1 - y0) / 38;
  const hose = `M 5 ${y0 + 1.4} C 6.4 ${yS - 2} 8.4 ${yS - 5.4} 9.6 ${yS - 8}`;
  return (
    <g {...S}>
      {[-1, 1].map((s) => {
        const d = `M ${s * 5.6} ${y0 + 3} C ${s * 7.6} ${yS} ${s * 9.4} ${yS - 4} ${s * 10.4} ${yS - 7.6}`;
        return (
          <g key={s}>
            <path d={d} fill="none" stroke={INK} strokeWidth={5} />
            <path d={d} fill="none" stroke={s < 0 ? coolShadow(web) : web} strokeWidth={3.5} />
            <path d={`M ${s * 7.6} ${y0 + 2} C ${s * 9.6} ${yS - 0.6} ${s * 11.4} ${yS - 4} ${s * 12.2} ${yS - 7}`} fill="none" stroke={neon} strokeWidth={0.7} />
          </g>
        );
      })}
      <g transform={`translate(0 ${(y0 + y1) / 2}) scale(${Math.min(1, (sw * 2 - 15) / 21.6)} ${ky})`}>
        <HydrationPack neon={neon} view="face" hose="none" />
      </g>
      <path d={hose} fill="none" stroke={INK} strokeWidth={2} />
      <path d={hose} fill="none" stroke={PACK_HOSE} strokeWidth={1.1} />
    </g>
  );
};

/** Helmet paint from above (helmet-local frame of TopV3: ellipse 12.6 × 15, front = −y): mirror arc, crown panel, bands. */
export const PriyaTopHelmet: React.FC<{look: RiderLook}> = ({look}) => {
  const uid = cleanId(useId());
  const h = look.helmet;
  const neon = neonOf(look);
  return (
    <g {...S}>
      <defs>
        <linearGradient id={`${uid}-m`} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0" stopColor={PRIYA_VISOR.a} />
          <stop offset="0.6" stopColor={PRIYA_VISOR.b} />
          <stop offset="1" stopColor={PRIYA_VISOR.hi} />
        </linearGradient>
        <clipPath id={`${uid}-c`}>
          <ellipse cx={0} cy={0} rx={12.6} ry={15} />
        </clipPath>
      </defs>
      <path d="M-11.6 -5 Q0 -20 11.6 -5 Q0 -12 -11.6 -5 Z" fill={`url(#${uid}-m)`} stroke={INK} strokeWidth={DETAIL} />
      <path d="M -6 -11.4 Q 0 -15 6 -11.4" fill="none" stroke="#FFFFFF" strokeWidth={0.5} opacity={0.6} />
      <g clipPath={`url(#${uid}-c)`}>
        {/* crown panel between grey flanks, from the brow to the exhaust lip */}
        <path d="M -5.4 -8.4 L 5.4 -8.4 L 6 9.4 L -6 9.4 Z" fill={lightOf(h.accent, 0.1)} stroke={INK} strokeWidth={0.4} />
        <path d="M -3.4 -8.6 L 3.4 -8.6 L 4 9.4 L -4 9.4 Z" fill={neon} stroke={INK} strokeWidth={0.4} />
        {/* the cheek bands show as a slice along each flank, sweeping to the back */}
        {[-1, 1].map((s) => (
          <path key={s} d={`M ${s * 13} -3 C ${s * 11.4} 3 ${s * 9} 9 ${s * 4.4} 13.4 L ${s * 7.4} 15.4 L ${s * 13} 10 Z`} fill={neon} stroke={INK} strokeWidth={0.4} />
        ))}
        <path d="M -12.2 -2 C -12 8 -6 14.6 0 14.8 C -4 10 -6 2 -5 -14.4 C -9 -12 -12 -8 -12.2 -2 Z" fill={coolShadow(h.base)} opacity={0.35} />
      </g>
      <rect x={-1.5} y={-7.6} width={3} height={1.4} rx={0.5} fill="#0B0B0D" stroke={INK} strokeWidth={0.3} />
      <path d="M -5.6 9.6 C -2.4 11.4 2.4 11.4 5.6 9.6 L 5 11.4 C 2 12.8 -2 12.8 -5 11.4 Z" fill={h.accent} stroke={INK} strokeWidth={DETAIL} />
      <path d="M 3 -13.6 C 7.4 -11.6 10.6 -7 11.4 -2" fill="none" stroke={RIM} strokeWidth={0.7} opacity={0.7} />
    </g>
  );
};
