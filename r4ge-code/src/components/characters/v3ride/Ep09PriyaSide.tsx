import React, {useId} from 'react';
import {PRIYA_VISOR, RiderLook} from '../looks';
import {V, angleOf, cleanId, norm, sub} from '../parts/geom';
import {CONTOUR, DETAIL, INK, RIM} from '../parts/ink';
import {lightOf, mix} from '../parts/color';
import {shadowSide} from '../parts/Limb';
import {MICRO, Stitch, Zip, coolShadow, stitchOf, warmRim} from './kit';
import {Print} from '../v3/Ep09Print';

/**
 * Episode 9: Dharma Priya in profile (riding side view and the standing side sheet drawing). Reached through
 * one-line hooks in HelmetSideV3, partsSide (BootV3) and RiderSideV3 (leg print, back gear, torso panels, straps).
 * Same colour rules as v3/Ep09Priya: one neon (`look.helmet.stripe`), the PRIYA_VISOR mirror, no lettering.
 */
const neonOf = (look: RiderLook) => look.helmet.stripe ?? look.gloves.knuckle;
const S = {strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const PACK = '#17181C';
const HOSE = '#7FA9C9';

// ───────────────────────────────────────────────────────────── helmet, side

const SHELL =
  'M -11.8 11.4 C -17 6 -17.2 -5 -11.8 -11.6 C -6 -17 4.2 -17.2 10.2 -12.3 C 13.3 -9.6 15.3 -6.4 15.9 -3 ' +
  'L 16.4 2.6 C 17 6.4 16.4 9.8 14 12.2 C 11 13.8 6 13.7 2.5 12.8 C -2 11.8 -8 12.9 -11.8 11.4 Z';
const VISOR = 'M -2.6 -6.2 C 2.6 -9.3 10.6 -9 15.7 -4.4 L 16.5 2.6 C 11.6 4.4 5.6 4.5 1 3.4 C -1.4 0.8 -3 -3 -2.6 -6.2 Z';

/** The mirror in profile: gradient, mirrored sky above a horizon, things sliding rearward, streaks, a glint. */
const MirrorSide: React.FC<{uid: string; frame: number; seed: number; tilt: number}> = ({uid, frame, seed, tilt}) => {
  const t = frame + seed * 11;
  const hy = -1.4 + Math.max(-2, Math.min(2, tilt * 0.08)) + Math.sin(t / 47) * 0.25;
  const slide = Math.sin(t / 36) * 1.3;
  const pass = [0, 1, 2].map((i) => {
    const x = 17 - ((((t * 0.11 + i * 6.3 + seed) % 21) + 21) % 21);
    return {x, h: 0.9 + ((i * 37 + seed) % 5) * 0.28, w: 0.9 + ((i * 13) % 3) * 0.5};
  });
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-ms`} gradientUnits="userSpaceOnUse" x1={-3} y1={-9} x2={15} y2={5}>
          <stop offset="0" stopColor={PRIYA_VISOR.hi} />
          <stop offset="0.24" stopColor={PRIYA_VISOR.a} />
          <stop offset="0.74" stopColor={PRIYA_VISOR.b} />
          <stop offset="1" stopColor="#2A0E66" />
        </linearGradient>
      </defs>
      <rect x={-4} y={-10} width={22} height={15} fill={`url(#${uid}-ms)`} />
      <path d={`M -4 ${hy - 3.4} Q 8 ${hy - 5.6} 18 ${hy - 2.8} L 18 ${hy + 0.9} Q 8 ${hy - 1.3} -4 ${hy + 0.4} Z`} fill="#9FD0FF" opacity={0.3} />
      <path d={`M -4 ${hy + 0.4} Q 8 ${hy - 1.3} 18 ${hy + 0.9} L 18 5 L -4 5 Z`} fill="#12083A" opacity={0.5} />
      {pass.map((p, i) => {
        const y = hy + 0.4 - 1.3 * (1 - Math.pow((p.x - 8) / 10.5, 2));
        return <path key={i} d={`M ${p.x - p.w} ${y + 0.5} Q ${p.x} ${y - p.h * 1.8} ${p.x + p.w} ${y + 0.5} Z`} fill="#160A44" opacity={0.6} />;
      })}
      <path d={`M -4 ${hy + 0.4} Q 8 ${hy - 1.3} 18 ${hy + 0.9}`} fill="none" stroke="#D9C8FF" strokeWidth={0.45} opacity={0.75} />
      <path d={`M ${8.6 + slide} -10 L ${11.4 + slide} -10 L ${6.4 + slide} 5 L ${3.6 + slide} 5 Z`} fill={RIM} opacity={0.36} />
      <path d={`M ${12.8 + slide} -10 L ${13.8 + slide} -10 L ${8.8 + slide} 5 L ${7.8 + slide} 5 Z`} fill={RIM} opacity={0.24} />
      <ellipse cx={12.2} cy={-5.4} rx={1.5} ry={0.7} fill="#FFFFFF" opacity={0.9} transform="rotate(32 12.2 -5.4)" />
      <path d="M -1.6 -6 C 3 -8.6 10.2 -8.3 14.8 -4.4" fill="none" stroke="#FFFFFF" strokeWidth={0.55} opacity={0.5} />
    </g>
  );
};

/**
 * Compact street full-face in profile (facing RIGHT, origin = head centre, frame of HelmetSideV3). A round shell
 * with no spoiler: the outline alone already separates it from the spoilered sport shell. Paint: the neon band
 * runs from the chin up and back across the cheek to the rear of the shell; a neon panel over the crown with a
 * grey flank below it.
 */
export const PriyaHelmetSide: React.FC<{look: RiderLook; frame: number; tilt?: number; turn?: number}> = ({look, frame, tilt = 0, turn = 0}) => {
  const uid = cleanId(useId());
  const h = look.helmet;
  const neon = neonOf(look);
  const sh = coolShadow(h.base);
  const rimC = warmRim(h.base);
  const grey = lightOf(h.accent, 0.1);
  let seed = 0;
  for (let i = 0; i < look.id.length; i++) seed = (seed * 31 + look.id.charCodeAt(i)) % 97;
  const tn = Math.max(-1, Math.min(1, turn));
  const face = tn === 0 ? undefined : `translate(${(16.3 * (1 - (1 + tn * 0.16)) - Math.max(0, -tn) * 2.2).toFixed(3)} 0) scale(${(1 + tn * 0.16).toFixed(3)} 1)`;
  return (
    <g {...S}>
      <defs>
        <clipPath id={`${uid}-shell`}>
          <path d={SHELL} />
        </clipPath>
        <clipPath id={`${uid}-visor`}>
          <path d={VISOR} />
        </clipPath>
      </defs>
      {/* neck roll, chin curtain and strap under the shell */}
      <path d="M -10.6 10.6 C -6 12.6 4 12.4 12.6 12 L 11.6 15 C 4 16.2 -5 16 -9.6 14.2 Z" fill="#131416" stroke={INK} strokeWidth={DETAIL} />
      <path d="M -6 13.2 L -5.8 15.2 M -1.6 13.6 L -1.6 15.6 M 3 13.5 L 3 15.5 M 7.6 13.2 L 7.4 15.2" stroke={INK} strokeWidth={0.4} opacity={0.8} />
      <path d="M -8.8 12.2 C -4 13.6 5 13.6 11.8 12.9" fill="none" stroke="#4A4D54" strokeWidth={0.4} />
      <path d="M 2.6 15.4 L 1.6 18 L 3.4 18.4 L 4.2 15.8 Z" fill="#26282C" stroke={INK} strokeWidth={0.35} />
      <rect x={1.2} y={17.6} width={2.4} height={1.3} rx={0.4} fill="#B9BEC5" stroke={INK} strokeWidth={0.25} />
      <path d={SHELL} fill={INK} stroke={INK} strokeWidth={CONTOUR * 2} />
      <path d={SHELL} fill={h.base} />
      <g clipPath={`url(#${uid}-shell)`}>
        {/* crown panel and its grey flank */}
        <path d="M 9.6 -14.6 C 4 -18.4 -4.6 -18.6 -10.4 -15 L -8 -11.4 C -3.2 -13.9 3 -13.7 7.2 -10.9 Z" fill={neon} />
        <path d="M 7.2 -10.9 C 3 -13.7 -3.2 -13.9 -8 -11.4 L -6.6 -9.2 C -2.4 -11 2.6 -10.9 6 -8.7 Z" fill={grey} />
        <path d="M 7.2 -10.9 C 3 -13.7 -3.2 -13.9 -8 -11.4" fill="none" stroke={INK} strokeWidth={0.45} opacity={0.85} />
        {/* the cheek band: chin to the back of the shell, widening as it goes */}
        <path d="M 12.6 15 L 5 15 L -5.6 5.8 L -19 4 L -19 -4.2 L -3.4 -0.4 Z" fill={neon} />
        <path d="M 8.4 15 L 5 15 L -5.6 5.8 L -19 4 L -19 1.4 L -4.8 3.2 Z" fill={mix(neon, '#1A2400', 0.3)} opacity={0.4} />
        <path d="M 12.6 15 L -3.4 -0.4 L -19 -4.2 M 5 15 L -5.6 5.8 L -19 4" fill="none" stroke={INK} strokeWidth={0.45} opacity={0.85} />
        {/* form shadow: the low rear quarter, away from the sun */}
        <path d="M -18 -3 C -12 3.6 -2 7 8 8.4 L 24 15 L -18 15 Z" fill={sh} opacity={0.5} />
        <path d="M -18 -18 C -14 -8 -13.6 2 -10 14 L -18 14 Z" fill={sh} opacity={0.55} />
        {/* gloss over the crown */}
        <path d="M -7.5 -13 C -2 -15.6 5 -14.8 8.4 -11.8 C 3 -13.2 -2.5 -13 -7.5 -13 Z" fill="#FFFFFF" opacity={0.45} />
        <path d="M -13.4 -6.6 C -12 -10 -9.6 -12.6 -6.6 -14 C -9.6 -11.6 -11.8 -9 -13.4 -6.6 Z" fill="#FFFFFF" opacity={0.2} />
      </g>
      {/* visor */}
      <g transform={face}>
        <path d={VISOR} fill="#07080A" stroke={INK} strokeWidth={CONTOUR * 1.6} />
        <g clipPath={`url(#${uid}-visor)`}>
          <MirrorSide uid={uid} frame={frame} seed={seed} tilt={tilt} />
        </g>
        <path d={VISOR} fill="none" stroke={INK} strokeWidth={CONTOUR} />
      </g>
      <g clipPath={`url(#${uid}-shell)`}>
        {/* visor pivot cover with its screw, the lock tab at the front lower edge */}
        <path d="M -4.4 -4.6 L -0.8 -5.4 L 0.6 -1.6 L -1.4 1.4 L -4.6 0.6 Z" fill={h.accent} stroke={INK} strokeWidth={DETAIL} />
        <circle cx={-2} cy={-2} r={0.8} fill={lightOf(h.accent, 0.4)} stroke={INK} strokeWidth={0.25} />
        <path d="M -2.5 -2 l 1 0" stroke={INK} strokeWidth={0.25} />
        {/* brow vent slat, two exhaust slats stacked at the rear edge (never side by side) */}
        <path d="M 8.4 -12.6 L 12 -10 L 11.2 -8.8 L 7.8 -11.2 Z" fill="#08090B" stroke={INK} strokeWidth={0.3} />
        <path d="M 7.9 -11 L 11.1 -8.7" stroke={lightOf(h.base, 0.5)} strokeWidth={0.3} />
        {[0, 1].map((i) => (
          <g key={i}>
            <path d={`M -15.4 ${-8.6 + i * 2.6} L -12.6 ${-9.8 + i * 2.6} L -12.4 ${-8.6 + i * 2.6} L -15.2 ${-7.5 + i * 2.6} Z`} fill="#08090B" stroke={INK} strokeWidth={0.25} />
            <path d={`M -15.1 ${-7.3 + i * 2.6} L -12.4 ${-8.4 + i * 2.6}`} stroke={lightOf(h.base, 0.5)} strokeWidth={0.3} />
          </g>
        ))}
        {/* chin bar: part line under the visor, the intake at the front with slats */}
        <path d="M 1 4.6 C 6 5.9 12 5.7 16.8 4.2" fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.55} />
        <path d="M 12.4 6.2 L 16.4 5.4 L 16 10 L 13.4 11 Z" fill={h.accent} stroke={INK} strokeWidth={DETAIL} />
        <path d="M 13.2 7.4 L 16 6.8 M 13.4 8.7 L 15.9 8.1 M 13.6 10 L 15.6 9.4" stroke="#08090B" strokeWidth={0.5} />
        <path d="M 7.6 8.2 L 10.6 7.6 L 10.2 9.6 L 7.4 10 Z" fill="#08090B" stroke={INK} strokeWidth={0.3} />
        <path d="M -10.4 9.4 C -4 11 6 11.2 13.6 10.8" fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.4} />
      </g>
      <path d={SHELL} fill="none" stroke={INK} strokeWidth={CONTOUR} />
      <path d="M 1 -16 C 6 -15.6 10.6 -12.6 13.6 -8.4 C 14.8 -6.4 15.4 -4.6 15.7 -3" fill="none" stroke={rimC} strokeWidth={0.95} opacity={0.95} />
    </g>
  );
};

// ───────────────────────────────────────────────────────────── leg print, side

/** The print on the thigh and shin of a side-view leg, then the limb's shading again and the outside seam. */
export const PriyaLegPrintSide: React.FC<{look: RiderLook; hip: V; knee: V; ankle: V; wT: number; wS: number; tone?: (c: string) => string}> = ({look, hip, knee, ankle, wT, wS, tone = (c) => c}) => {
  const uid = cleanId(useId());
  const segs: [V, V, number][] = [
    [knee, ankle, wS],
    [hip, knee, wT],
  ];
  return (
    <g>
      {segs.map(([a, b, w], i) => (
        <Print key={i} look={look} a={a} b={b} wa={w} seed={23 + i * 9} id={`${uid}-ps${i}`} tone={tone} under={i === 1} />
      ))}
      {segs.map(([a, b, w], i) => {
        const o = shadowSide(a, b);
        return (
          <g key={'s' + i}>
            <line x1={a[0] + o[0] * w * 0.28} y1={a[1] + o[1] * w * 0.28} x2={b[0] + o[0] * w * 0.28} y2={b[1] + o[1] * w * 0.28} stroke={coolShadow(tone(look.pants))} strokeWidth={w * 0.44} strokeLinecap="round" opacity={0.55} />
            <line x1={a[0] - o[0] * (w * 0.5 - 0.9)} y1={a[1] - o[1] * (w * 0.5 - 0.9)} x2={b[0] - o[0] * (w * 0.5 - 0.9)} y2={b[1] - o[1] * (w * 0.5 - 0.9)} stroke={warmRim(look.pants)} strokeWidth={0.8} strokeLinecap="round" opacity={0.8} />
            {/* outside seam in black piping */}
            <line x1={a[0] + o[0] * w * 0.04} y1={a[1] + o[1] * w * 0.04} x2={b[0] + o[0] * w * 0.04} y2={b[1] + o[1] * w * 0.04} stroke={INK} strokeWidth={0.5} opacity={0.5} />
          </g>
        );
      })}
    </g>
  );
};

/** The seat of the pants below the hoodie's hem (torso frame, inside the torso clip): the print carries on. */
export const PriyaSeatSide: React.FC<{look: RiderLook; hem: number; clip: string}> = ({look, hem, clip}) => (
  <Print look={look} a={[-24, 6.4 + hem]} b={[20, 3.6 + hem]} wa={19} seed={29} id={clip} clip={clip} />
);

// ───────────────────────────────────────────────────────────── tall touring boot, side

/**
 * Tall touring boot in profile, toe to the right, ball of the foot on `foot` (same frame as partsSide/BootV3).
 * Shaft to just under the knee: padded collar, bevelled shin plate, two ratchet straps with buckles, the rear
 * entry zip under a stitched flap, accordion flex panels front and back of the ankle, ankle cup, heel cup with
 * a reflective tab, shift pad on the toe box, welted lug sole with a heel block.
 */
export const PriyaBootSide: React.FC<{look: RiderLook; foot: V; knee: V; k?: number; pitch?: number; tone?: (c: string) => string}> = ({look, foot, knee, k = 1, pitch = 0, tone = (c) => c}) => {
  const b = look.boots;
  const base = tone(b.base);
  const acc = tone(b.accent);
  const ankle: V = [foot[0] - 8, foot[1] - 8.5];
  const d = norm(sub(knee, ankle));
  const th = angleOf(d) + 90;
  const sh = coolShadow(base);
  const rimC = warmRim(b.base);
  const st = stitchOf(base);
  const H = 24;
  const w = 0.62 + 0.4 * k;
  const F = foot;
  const p = (x: number, y: number) => `${(F[0] + x).toFixed(2)} ${(F[1] + y).toFixed(2)}`;
  const footPath = `M ${p(-14.5, -6)} C ${p(-15.6, -2)} ${p(-15.4, 1)} ${p(-14, 2.6)} L ${p(6.5, 2.6)} C ${p(10.8, 2.6)} ${p(11.6, -1.4)} ${p(9.6, -4)} C ${p(6.6, -7.4)} ${p(1, -9)} ${p(-5, -10.6)} Z`;
  const shaft = `M ${-7 * w} 2 C ${-7.4 * w} -8 ${-7.6 * w} ${-H + 8} ${-7.2 * w} ${-H} L ${7.4 * w} ${-H} C ${7.6 * w} ${-H + 8} ${7 * w} -8 ${7.4 * w} 2 Z`;
  const metal = '#A4A9B0';
  return (
    <g {...S} transform={pitch ? `rotate(${pitch} ${ankle[0]} ${ankle[1]})` : undefined}>
      <g transform={`translate(${ankle[0]} ${ankle[1]}) rotate(${th})`}>
        <path d={shaft} fill={base} stroke={INK} strokeWidth={CONTOUR} />
        <path d={`M ${-7 * w} 2 C ${-7.4 * w} -8 ${-7.6 * w} ${-H + 8} ${-7.2 * w} ${-H} L ${-2.4 * w} ${-H} L ${-2.6 * w} 2 Z`} fill={sh} />
        {/* rear entry zip under its stitched flap */}
        <path d={`M ${-5.2 * w} ${-H + 3.6} L ${-5.6 * w} -1`} stroke={lightOf(base, 0.3)} strokeWidth={0.45} strokeDasharray="0.5 0.5" strokeLinecap="butt" />
        <path d={`M ${-3.9 * w} ${-H + 3.6} L ${-4.2 * w} -1.6`} stroke={st} strokeWidth={MICRO} strokeDasharray="0.9 0.8" strokeLinecap="butt" />
        <rect x={-5.9 * w} y={-H + 3.4} width={1.3} height={2.2} rx={0.4} fill={metal} stroke={INK} strokeWidth={0.25} />
        {/* shin plate with vent slots */}
        <path d={`M ${2 * w} ${-H + 3.8} L ${7.3 * w} ${-H + 3.8} L ${7.3 * w} -4.4 L ${4.6 * w} -2.6 L ${2.6 * w} -4.6 Z`} fill={lightOf(acc, 0.03)} stroke={INK} strokeWidth={DETAIL} />
        <path d={`M ${6.4 * w} ${-H + 4.8} L ${6.5 * w} -4.6`} stroke={rimC} strokeWidth={0.6} opacity={0.95} />
        <path d={`M ${3 * w} ${-H + 5.4} L ${3.4 * w} -4.6`} stroke={INK} strokeWidth={MICRO} opacity={0.6} />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M ${4 * w} ${-H + 7.4 + i * 1.7} l ${1.8 * w} 0`} stroke={INK} strokeWidth={0.5} opacity={0.75} />
        ))}
        {/* two ratchet straps round the shaft, buckle toward the front */}
        {[-H + 11.6, -8.4].map((y, i) => (
          <g key={i}>
            <path d={`M ${-7.2 * w} ${y} L ${4.6 * w} ${y + 0.9}`} stroke={INK} strokeWidth={2.6} />
            <path d={`M ${-7.2 * w} ${y} L ${4.6 * w} ${y + 0.9}`} stroke={lightOf(acc, 0.05)} strokeWidth={1.6} />
            <path d={`M ${-5 * w} ${y + 0.15} L ${0.4 * w} ${y + 0.55}`} stroke={INK} strokeWidth={0.9} strokeDasharray="0.35 0.55" strokeLinecap="butt" opacity={0.7} />
            <rect x={1.4 * w} y={y - 0.8} width={3.4} height={3} rx={0.5} fill={metal} stroke={INK} strokeWidth={0.3} />
            <path d={`M ${1.4 * w + 0.7} ${y} l 2 0`} stroke="#FFFFFF" strokeWidth={0.3} opacity={0.85} />
          </g>
        ))}
        {/* padded top collar */}
        <path d={`M ${-7.4 * w} ${-H - 0.2} L ${7.6 * w} ${-H - 0.2} L ${7.6 * w} ${-H + 3.2} C ${3 * w} ${-H + 4} ${-3 * w} ${-H + 4} ${-7.5 * w} ${-H + 3.2} Z`} fill={lightOf(base, 0.07)} stroke={INK} strokeWidth={DETAIL} />
        <path d={`M ${-6.8 * w} ${-H + 1.5} C ${-3 * w} ${-H + 2.2} ${3 * w} ${-H + 2.2} ${7 * w} ${-H + 1.5}`} fill="none" stroke={st} strokeWidth={MICRO} strokeDasharray="0.9 0.8" strokeLinecap="butt" />
        <path d={`M ${-6.6 * w} ${-H - 0.2} C ${-7.6 * w} ${-H - 2.4} ${-5 * w} ${-H - 2.4} ${-5.2 * w} ${-H - 0.2}`} fill="none" stroke={INK} strokeWidth={1.3} />
        {/* accordion flex: front of the ankle and the Achilles */}
        {[-3.6, -2, -0.4].map((y) => (
          <path key={y} d={`M ${1.4 * w} ${y} C ${3.6 * w} ${y + 0.9} ${5.6 * w} ${y + 0.7} ${7.3 * w} ${y - 0.3}`} fill="none" stroke={INK} strokeWidth={0.5} opacity={0.8} />
        ))}
        {[-4.4, -2.6].map((y) => (
          <path key={y} d={`M ${-7.1 * w} ${y} C ${-5.6 * w} ${y + 0.8} ${-4 * w} ${y + 0.8} ${-2.8 * w} ${y + 0.2}`} fill="none" stroke={INK} strokeWidth={0.45} opacity={0.7} />
        ))}
        {/* ankle cup */}
        <circle cx={-0.6 * w} cy={0.4} r={2.5} fill={acc} stroke={INK} strokeWidth={DETAIL} />
        <circle cx={-0.6 * w} cy={0.4} r={1} fill={INK} opacity={0.55} />
        <path d={`M ${-1.8 * w} -1.2 A 2 2 0 0 1 ${0.9 * w} -1`} fill="none" stroke={rimC} strokeWidth={0.4} opacity={0.9} />
      </g>
      {/* foot */}
      <path d={footPath} fill={base} stroke={INK} strokeWidth={CONTOUR} />
      <path d={`M ${p(3, -7.4)} C ${p(7, -6)} ${p(10, -4)} ${p(9.6, -4)} C ${p(11.6, -1.4)} ${p(10.8, 2.6)} ${p(6.5, 2.6)} L ${p(2, 2.6)} C ${p(1, -1)} ${p(1.4, -4.6)} ${p(3, -7.4)} Z`} fill={acc} stroke={INK} strokeWidth={DETAIL} />
      <path d={`M ${p(2.4, -6.2)} C ${p(0.8, -3.4)} ${p(0.8, -0.6)} ${p(1.8, 1.8)}`} fill="none" stroke={st} strokeWidth={MICRO} strokeDasharray="0.9 0.8" strokeLinecap="butt" />
      {/* heel cup with a reflective tab */}
      <path d={`M ${p(-14.5, -6)} C ${p(-15.6, -2)} ${p(-15.4, 1)} ${p(-14, 2.6)} L ${p(-9, 2.6)} C ${p(-9.6, -1)} ${p(-9.6, -4)} ${p(-9, -7.4)} Z`} fill={acc} stroke={INK} strokeWidth={DETAIL} />
      <rect x={F[0] - 14.6} y={F[1] - 4.6} width={1.5} height={3.4} rx={0.4} fill="#DDE2E7" stroke={INK} strokeWidth={0.25} />
      {/* gear-shift pad on top of the toe box */}
      <rect x={F[0] + 1.2} y={F[1] - 8} width={5} height={2.1} rx={0.8} fill={lightOf(acc, 0.1)} stroke={INK} strokeWidth={0.3} transform={`rotate(24 ${F[0] + 3.6} ${F[1] - 7})`} />
      <path d={`M ${p(2.6, -7.5)} l 0.7 1.5 M ${p(4, -6.9)} l 0.7 1.5 M ${p(5.4, -6.3)} l 0.7 1.5`} stroke={INK} strokeWidth={0.3} opacity={0.7} />
      {/* sole: welt, lugs, heel block */}
      <path d={`M ${p(-14.2, 1)} L ${p(8.8, 1)} C ${p(8.6, 2.4)} ${p(7.6, 4.2)} ${p(6.5, 4.4)} L ${p(-13.6, 4.4)} Z`} fill={INK} />
      {[-12, -9, -3, 0, 3, 6].map((x) => (
        <path key={x} d={`M ${p(x, 4.4)} l 0.5 0.9 l 1.3 0 l 0.5 -0.9`} fill={INK} stroke={INK} strokeWidth={0.2} />
      ))}
      <path d={`M ${p(-14, 4)} L ${p(-7.6, 4)} L ${p(-7.9, 6)} L ${p(-13.6, 6)} Z`} fill={INK} stroke={INK} strokeWidth={0.5} />
      <path d={`M ${p(-13.6, 1.05)} L ${p(8, 1.05)}`} stroke={lightOf(base, 0.3)} strokeWidth={MICRO} opacity={0.75} />
      <path d={`M ${p(-8.6, -1.6)} L ${p(1, -1.6)} L ${p(1.4, 0.8)} L ${p(-8.8, 0.8)} Z`} fill={sh} opacity={0.85} />
      <path d={`M ${p(-4, -9.6)} C ${p(1, -8.6)} ${p(6, -7)} ${p(9, -4.4)}`} fill="none" stroke={rimC} strokeWidth={0.8} opacity={0.9} />
    </g>
  );
};

// ───────────────────────────────────────────────────────────── torso, pack and straps (side)

/** Side-torso frame of RiderSideV3 (origin hip, −y to the shoulder, +x = chest). */
export type SideGeo = {T: number; xbLow: number; xbMid: number; xbUp: number; xcTop: number; xcMid: number; xBelly: number; xWaist: number; hem: number};

/** Inside the torso clip: the hoodie's side panel, slanted hand pocket with its zip, soft folds, rib hem. */
export const PriyaTorsoSide: React.FC<{look: RiderLook; g: SideGeo}> = ({look, g}) => {
  const j = look.jacket;
  const {T, xbLow, xWaist, xBelly, hem} = g;
  return (
    <g>
      {/* side panel from the armpit to the hem, a tone lighter */}
      <path d={`M -4.6 ${-T + 12} C -2.6 ${-T * 0.6} -3.4 -22 -4.4 ${-6 + hem} L 4.6 ${-7 + hem} C 4 -22 4.4 ${-T * 0.6} 3 ${-T + 12} Z`} fill={j.panel} />
      <path d={`M -4.6 ${-T + 12} C -2.6 ${-T * 0.6} -3.4 -22 -4.4 ${-6 + hem} M 3 ${-T + 12} C 4.4 ${-T * 0.6} 4 -22 4.6 ${-7 + hem}`} fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.85} />
      <Stitch d={`M 4.2 ${-T + 13} C 5.6 ${-T * 0.6} 5.2 -22 5.8 ${-9 + hem}`} on={j.base} opacity={0.65} />
      {/* hand pocket */}
      <path d={`M ${xWaist - 7.4} -22.6 L ${xWaist - 2.2} ${-11.4 + hem * 0.4}`} stroke={INK} strokeWidth={2.2} />
      <path d={`M ${xWaist - 7.4} -22.6 L ${xWaist - 2.2} ${-11.4 + hem * 0.4}`} stroke={j.trim} strokeWidth={1.3} />
      <Zip d={`M ${xWaist - 7.2} -22 L ${xWaist - 2.4} ${-11.8 + hem * 0.4}`} pull={[xWaist - 2.4, -11.8 + hem * 0.4]} dir={70} />
      {/* relaxed cloth folds over the belt line and across the back */}
      <path d={`M ${xbLow + 3} -17 C ${xbLow + 7} -15 ${xbLow + 11} -15.4 -6 -17.4 M ${xBelly - 9} -19 C ${xBelly - 6} -17 ${xBelly - 3.6} -17.2 ${xBelly - 1.4} -19`} fill="none" stroke={INK} strokeWidth={MICRO} opacity={0.7} />
      {/* rib ticks on the hem band */}
      {Array.from({length: 15}).map((_, i) => {
        const x = -24 + i * 3.2;
        const y = -6 + hem - ((x + 26) / 48) * 3.6;
        return <path key={i} d={`M ${x.toFixed(2)} ${(y - 2.6).toFixed(2)} l 0.1 2.2`} stroke={INK} strokeWidth={0.3} opacity={0.6} />;
      })}
    </g>
  );
};

/**
 * The slim hydration pack in profile, drawn BEHIND the torso (so only what stands off her back shows): a flat
 * teardrop about a hand deep, neon piping round the face panel, a curved side zip, one compression strap with
 * a buckle, reflective tab low on the back face, haul loop on top where the hose leaves.
 */
export const PriyaPackSide: React.FC<{look: RiderLook; g: SideGeo}> = ({look, g}) => {
  const {T} = g;
  const neon = neonOf(look);
  const bx = g.xbMid + 2.2;
  const top = -T + 2.4;
  const bot = -T * 0.24;
  const out = bx - 9.2;
  const body = `M ${bx + 1} ${top} C ${bx - 4.6} ${top - 2.2} ${out + 0.6} ${top + 2.6} ${out} ${top + 10} L ${out + 0.8} ${bot - 7} C ${out + 1.2} ${bot - 1.6} ${bx - 4} ${bot + 0.6} ${bx + 1} ${bot} Z`;
  return (
    <g {...S}>
      {/* haul loop */}
      <path d={`M ${bx - 4.4} ${top + 0.4} C ${bx - 5.6} ${top - 4} ${bx - 1.4} ${top - 4.6} ${bx - 0.8} ${top - 0.6}`} fill="none" stroke={INK} strokeWidth={2.2} />
      <path d={`M ${bx - 4.4} ${top + 0.4} C ${bx - 5.6} ${top - 4} ${bx - 1.4} ${top - 4.6} ${bx - 0.8} ${top - 0.6}`} fill="none" stroke="#2B2D32" strokeWidth={1} />
      <path d={body} fill={PACK} stroke={INK} strokeWidth={CONTOUR * 1.3} />
      {/* the back face panel, a tone lighter, edged in neon */}
      <path d={`M ${out + 2.4} ${top + 4.4} C ${out + 0.2} ${top + 6.4} ${out} ${top + 9} ${out} ${top + 10} L ${out + 0.8} ${bot - 7} C ${out + 1} ${bot - 4} ${out + 1.8} ${bot - 2.4} ${out + 3} ${bot - 1.6} C ${out + 2.2} ${bot - 12} ${out + 2} ${top + 12} ${out + 2.4} ${top + 4.4} Z`} fill={lightOf(PACK, 0.1)} />
      <path d={`M ${out + 2.6} ${top + 4.2} C ${out + 2} ${top + 12} ${out + 2.2} ${bot - 12} ${out + 3.2} ${bot - 1.4}`} fill="none" stroke={neon} strokeWidth={0.8} />
      {/* curved side zip with its pull */}
      <Zip d={`M ${bx - 1} ${top + 4} C ${bx - 5.4} ${top + 7} ${bx - 5.6} ${top + 16} ${bx - 4.6} ${bot - 9}`} pull={[bx - 4.6, bot - 9]} dir={96} />
      {/* compression strap + buckle */}
      <path d={`M ${out - 0.2} ${(top + bot) / 2 + 2} L ${bx + 1} ${(top + bot) / 2 + 0.6}`} stroke={INK} strokeWidth={2.4} />
      <path d={`M ${out - 0.2} ${(top + bot) / 2 + 2} L ${bx + 1} ${(top + bot) / 2 + 0.6}`} stroke="#2B2D32" strokeWidth={1.3} />
      <rect x={out + 2.6} y={(top + bot) / 2 + 0.2} width={3.2} height={2.8} rx={0.5} fill="#50545B" stroke={INK} strokeWidth={0.3} />
      {/* reflective tab, low on the face */}
      <rect x={out - 0.5} y={bot - 12} width={1.5} height={4} rx={0.4} fill="#DDE2E7" stroke={INK} strokeWidth={0.25} />
      <path d={`M ${bx - 1} ${top + 0.6} C ${bx - 4} ${top - 0.6} ${out + 1.6} ${top + 3} ${out + 0.9} ${top + 8}`} fill="none" stroke={warmRim(PACK)} strokeWidth={0.6} opacity={0.7} />
    </g>
  );
};

/**
 * Over the hoodie, after the collar: the hood lying on the upper back, the near shoulder strap (neon edge) with
 * its lower webbing running back under the arm to the pack, the sternum strap going round the chest with its
 * buckle, and the hose over the shoulder to a neon bite valve.
 */
export const PriyaStrapsSide: React.FC<{look: RiderLook; g: SideGeo}> = ({look, g}) => {
  const {T, xbUp, xbMid, xcTop, xcMid} = g;
  const j = look.jacket;
  const neon = neonOf(look);
  const hood = lightOf(j.base, 0.05);
  const strap = `M ${xbUp + 4.4} ${-T - 2.4} C -1.4 ${-T - 3} 4.6 ${-T * 0.74} 3.2 ${-T * 0.48} C 2.4 ${-T * 0.38} -4 ${-T * 0.31} ${xbMid + 3} ${-T * 0.29}`;
  const edge = `M ${xbUp + 5.6} ${-T - 4} C 0.4 ${-T - 4.4} 6.4 ${-T * 0.74} 5 ${-T * 0.5}`;
  const hose = `M ${xbUp + 6.6} ${-T - 4.6} C 0.6 ${-T - 7} 7.4 ${-T - 2} ${xcTop - 4.6} ${-T + 12.6}`;
  return (
    <g {...S}>
      {/* the hood, down */}
      <path d={`M -3.6 ${-T - 6.2} C -9 ${-T - 7.4} ${xbUp - 0.6} ${-T - 3} ${xbUp + 0.4} ${-T + 3.4} C ${xbUp + 3.6} ${-T + 5.4} -5.6 ${-T + 2.6} -1.6 ${-T - 2.6} Z`} fill={hood} stroke={INK} strokeWidth={CONTOUR} />
      <path d={`M -4 ${-T - 4.6} C -7.4 ${-T - 4.4} ${xbUp + 2} ${-T - 1.4} ${xbUp + 2.4} ${-T + 2.4}`} fill="none" stroke={INK} strokeWidth={MICRO} opacity={0.7} />
      <path d={`M -4 ${-T - 6} C -7.6 ${-T - 6.6} ${xbUp + 1} ${-T - 4} ${xbUp + 0.6} ${-T - 0.6}`} fill="none" stroke={warmRim(j.base)} strokeWidth={0.5} opacity={0.6} />
      {/* shoulder strap + lower webbing */}
      <path d={strap} fill="none" stroke={INK} strokeWidth={5} />
      <path d={strap} fill="none" stroke={lightOf(PACK, 0.08)} strokeWidth={3.4} />
      <path d={edge} fill="none" stroke={neon} strokeWidth={0.75} />
      <rect x={1.2} y={-T * 0.5} width={4.2} height={2.8} rx={0.5} fill="#50545B" stroke={INK} strokeWidth={0.3} />
      <rect x={2.2} y={-T * 0.8} width={3.2} height={1.5} rx={0.3} fill="#DDE2E7" stroke={INK} strokeWidth={0.25} transform={`rotate(-8 3.8 ${-T * 0.8})`} />
      {/* sternum strap round the chest */}
      <path d={`M 4.4 ${-T * 0.69} L ${xcMid - 0.8} ${-T * 0.705}`} stroke={INK} strokeWidth={2.4} />
      <path d={`M 4.4 ${-T * 0.69} L ${xcMid - 0.8} ${-T * 0.705}`} stroke="#2B2D32" strokeWidth={1.3} />
      <rect x={xcMid - 4.6} y={-T * 0.705 - 1.6} width={3.6} height={3.2} rx={0.6} fill="#3D4046" stroke={INK} strokeWidth={0.3} />
      {/* hose and bite valve */}
      <path d={hose} fill="none" stroke={INK} strokeWidth={1.9} />
      <path d={hose} fill="none" stroke={HOSE} strokeWidth={1} />
      <g transform={`translate(${xcTop - 4.6} ${-T + 12.6}) rotate(-14)`}>
        <rect x={-1.2} y={-0.4} width={2.4} height={1.9} rx={0.4} fill="#3D4046" stroke={INK} strokeWidth={0.25} />
        <path d="M -1.4 1.3 L 1.4 1.3 L 1.1 4.2 C 0.5 4.8 -0.5 4.8 -1.1 4.2 Z" fill={neon} stroke={INK} strokeWidth={0.35} />
      </g>
    </g>
  );
};
