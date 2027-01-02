import React from 'react';
import {Easing} from 'remotion';

/**
 * Soft rubber training cones (Ep03 drills). CENTIMETRE units (CONTRACTS §2), ART-V2 ink weights
 * (contour 0.95, detail 0.5). Orange #FF7A1A with a white reflective band; key light from the
 * upper right (shade on the left).
 *
 *  - ConeSide   side view, origin = ground point under the cone centre, ~45 cm tall.
 *  - ConeFallen the same cone lying on its side after being knocked over (tip toward +x).
 *  - ConeTop    top-down (diagram/top-view sets), origin = centre; `fall` lays it down.
 *  - coneFall(frame, at) deterministic knock-over: tips over in ~10 frames, small rubbery
 *    bounce, settles by ~at+22. Feed its result into <ConeSide {...coneFall(f, at)} />, or use
 *    <ConeKnock frame at />.
 */

export const CONE = {
  height: 45,
  baseHalf: 15, // square base plate half-width
  plateH: 3,
  bodyHalf: 11, // body half-width at the plate
  tipHalf: 2.6,
  band: [-33, -25] as const, // white reflective band (y from, y to)
  orange: '#FF7A1A',
  orangeShade: '#D9600C',
  orangeHi: '#FFA35C',
  plate: '#E5650F',
  plateShade: '#B44C08',
  white: '#F7F5EF',
  whiteShade: '#D4D2CC',
  ink: '#0D0D0D',
  contour: 0.95,
  detail: 0.5,
} as const;

const C = CONE;
const rad = (d: number) => (d * Math.PI) / 180;

/** Final resting angle (deg, clockwise) of a cone knocked toward +x: plate corner + tip on the ground. */
export const CONE_REST_ANGLE = 180 - (Math.atan2(C.height - C.plateH, C.baseHalf - C.tipHalf) * 180) / Math.PI; // ≈ 106.4°

// outline points used for ground contact (cone space, origin at base centre)
const KEY: [number, number][] = [
  [-C.baseHalf, 0], [C.baseHalf, 0], [-C.baseHalf, -C.plateH], [C.baseHalf, -C.plateH],
  [-C.bodyHalf, -C.plateH], [C.bodyHalf, -C.plateH], [-C.tipHalf, -C.height + 1], [C.tipHalf, -C.height + 1], [0, -C.height],
];

/** Lift (cm) needed so that a cone rotated by `angle` about its +x base corner rests on y = 0. */
const groundLift = (angle: number) => {
  const a = rad(angle);
  const cs = Math.cos(a);
  const sn = Math.sin(a);
  let maxY = 0;
  for (const [x, y] of KEY) {
    const dx = x - C.baseHalf;
    const ry = dx * sn + y * cs; // rotated about (baseHalf, 0)
    maxY = Math.max(maxY, ry);
  }
  return maxY;
};

export type ConeFallState = {angle: number; lift: number; dx: number; squash: number; t: number};

/**
 * Deterministic knock-over at walking pace. `at` = frame of contact (the wheel touches the cone).
 * dir = +1 falls toward +x (a bike riding right pushes it), -1 toward -x.
 * Returns props for <ConeSide>: angle (deg), lift (cm, bounce), dx (cm, small slide), squash.
 */
export const coneFall = (frame: number, at: number, dir: 1 | -1 = 1): ConeFallState & {dir: 1 | -1} => {
  const t = frame - at;
  if (t <= 0) return {angle: 0, lift: 0, dx: 0, squash: 1, t: 0, dir};
  const T = 10; // frames to hit the ground
  const R = CONE_REST_ANGLE;
  let angle: number;
  let lift = 0;
  let squash = 1;
  if (t < T) {
    // push + gravity: slow start, accelerating fall
    const u = t / T;
    angle = R * (0.15 * u + 0.85 * u * u * u);
  } else {
    const s = t - T;
    // rubbery rebound: angle backs off a little and settles; small hop
    angle = R - 11 * Math.exp(-s / 3.2) * Math.abs(Math.sin(s * 0.75));
    lift = 2.6 * Math.exp(-s / 2.6) * Math.abs(Math.sin(s * 0.95));
    squash = 1 - 0.07 * Math.exp(-s / 1.6) * Math.cos(s * 1.4);
  }
  const dx = 9 * Easing.bezier(0.2, 0.6, 0.3, 1)(Math.min(1, t / 18));
  return {angle, lift, dx, squash, t, dir};
};

/** Side-view cone. All extra props default to an upright cone. */
export const ConeSide: React.FC<{
  angle?: number; lift?: number; dx?: number; squash?: number; dir?: 1 | -1;
  shadow?: boolean; scale?: number; color?: string;
}> = ({angle = 0, lift = 0, dx = 0, squash = 1, dir = 1, shadow = true, scale = 1, color}) => {
  const o = color ?? C.orange;
  const g = groundLift(angle);
  const bodyL = -C.bodyHalf;
  const bodyR = C.bodyHalf;
  const top = -C.height;
  // slightly concave sides + rounded tip (soft rubber)
  const body = `M ${bodyL} ${-C.plateH} Q ${-C.bodyHalf * 0.55} ${-C.height * 0.5} ${-C.tipHalf} ${top + 2.2} Q 0 ${top - 0.6} ${C.tipHalf} ${top + 2.2} Q ${C.bodyHalf * 0.55} ${-C.height * 0.5} ${bodyR} ${-C.plateH} Z`;
  // band edges follow the body taper
  const halfAt = (y: number) => {
    const t = (-y - C.plateH) / (C.height - C.plateH);
    return C.bodyHalf + (C.tipHalf - C.bodyHalf) * (t * 0.9 + 0.1 * t * t) - 0.35 * Math.sin(t * Math.PI);
  };
  const [b0, b1] = C.band;
  const band = `M ${-halfAt(b1)} ${b1} Q 0 ${b1 + 1.2} ${halfAt(b1)} ${b1} L ${halfAt(b0)} ${b0} Q 0 ${b0 + 1} ${-halfAt(b0)} ${b0} Z`;
  const shadowW = 18 + 12 * Math.min(1, angle / 90);
  return (
    <g transform={`scale(${dir * scale} ${scale})`}>
      {shadow && <ellipse cx={dx + 4 + 16 * Math.min(1, angle / 100)} cy={0.6} rx={shadowW} ry={2.8} fill="#101820" opacity={0.24 - Math.min(0.08, lift * 0.03)} />}
      <g transform={`translate(${dx.toFixed(2)} ${(-lift - g).toFixed(2)}) rotate(${angle.toFixed(2)} ${C.baseHalf} 0) translate(0 0) scale(1 ${squash.toFixed(3)})`}>
        {/* base plate */}
        <rect x={-C.baseHalf} y={-C.plateH} width={C.baseHalf * 2} height={C.plateH} rx={1.2} fill={C.plate} stroke={C.ink} strokeWidth={C.contour} strokeLinejoin="round" />
        <rect x={-C.baseHalf + 0.6} y={-1.2} width={C.baseHalf * 2 - 1.2} height={0.9} fill={C.plateShade} opacity={0.7} />
        {/* body */}
        <path d={body} fill={o} />
        {/* left shade (key light upper right) */}
        <path d={`M ${bodyL} ${-C.plateH} Q ${-C.bodyHalf * 0.55} ${-C.height * 0.5} ${-C.tipHalf} ${top + 2.2} L ${-C.tipHalf * 0.2} ${top + 2} Q ${-C.bodyHalf * 0.2} ${-C.height * 0.5} ${-C.bodyHalf * 0.38} ${-C.plateH} Z`} fill={C.orangeShade} opacity={0.75} />
        {/* white reflective band */}
        <path d={band} fill={C.white} />
        <path d={`M ${-halfAt(b1)} ${b1} L ${-halfAt(b1) * 0.3} ${b1 + 0.4} L ${-halfAt(b0) * 0.3} ${b0 + 0.4} L ${-halfAt(b0)} ${b0} Z`} fill={C.whiteShade} />
        {/* rim highlight on the lit side */}
        <path d={`M ${C.bodyHalf * 0.72} ${-C.plateH - 2} Q ${C.bodyHalf * 0.38} ${-C.height * 0.5} ${C.tipHalf * 0.6} ${top + 3.5}`} fill="none" stroke={C.orangeHi} strokeWidth={1.6} strokeLinecap="round" opacity={0.9} />
        <path d={`M ${halfAt(b1) * 0.55} ${b1 + 1.3} L ${halfAt(b0) * 0.55} ${b0 - 0.6}`} stroke="#FFFFFF" strokeWidth={1.2} strokeLinecap="round" />
        {/* soft moulding ring near the base (detail line) */}
        <path d={`M ${-C.bodyHalf + 0.8} ${-C.plateH - 3} Q 0 ${-C.plateH - 2} ${C.bodyHalf - 0.8} ${-C.plateH - 3}`} fill="none" stroke={C.ink} strokeWidth={C.detail} opacity={0.5} />
        {/* contour */}
        <path d={body} fill="none" stroke={C.ink} strokeWidth={C.contour} strokeLinejoin="round" />
        <path d={band} fill="none" stroke={C.ink} strokeWidth={C.detail} strokeLinejoin="round" opacity={0.6} />
      </g>
    </g>
  );
};

/** Cone lying on its side (knocked over toward +x, or toward -x with dir = -1). */
export const ConeFallen: React.FC<{dir?: 1 | -1; scale?: number; shadow?: boolean}> = ({dir = 1, scale = 1, shadow}) => (
  <ConeSide angle={CONE_REST_ANGLE} dx={9} dir={dir} scale={scale} shadow={shadow} />
);

/** Animated knock-over: upright until `at`, then falls (deterministic). */
export const ConeKnock: React.FC<{frame: number; at: number; dir?: 1 | -1; scale?: number}> = ({frame, at, dir = 1, scale = 1}) => {
  const s = coneFall(frame, at, dir);
  return <ConeSide angle={s.angle} lift={s.lift} dx={s.dx} squash={s.squash} dir={dir} scale={scale} />;
};

/**
 * Top-down cone (cm, centre origin). `fall` 0..1 lays it down toward `heading` (deg, 0 = up /
 * -y, 90 = right), e.g. drive fall with coneFall(f, at).angle / CONE_REST_ANGLE.
 */
export const ConeTop: React.FC<{fall?: number; heading?: number; scale?: number; shadow?: boolean}> = ({fall = 0, heading = 90, scale = 1, shadow = true}) => {
  const B = C.baseHalf;
  const k = Math.max(0, Math.min(1, fall));
  if (k < 0.02) {
    return (
      <g transform={`scale(${scale})`}>
        {shadow && <rect x={-B + 2} y={-B + 4} width={B * 2} height={B * 2} rx={3} fill="#101820" opacity={0.18} transform="translate(-4 0)" />}
        <rect x={-B} y={-B} width={B * 2} height={B * 2} rx={3} fill={C.plate} stroke={C.ink} strokeWidth={C.contour} />
        <path d={`M ${-B} ${B - 3} L ${B} ${B - 3}`} stroke={C.plateShade} strokeWidth={1.2} opacity={0.5} />
        <circle cx={0} cy={0} r={C.bodyHalf} fill={C.orange} stroke={C.ink} strokeWidth={C.detail} />
        {/* shade crescent lower-left, highlight upper-right */}
        <path d={`M ${-C.bodyHalf * 0.7} ${-C.bodyHalf * 0.7} A ${C.bodyHalf} ${C.bodyHalf} 0 0 0 ${C.bodyHalf * 0.7} ${C.bodyHalf * 0.7} A ${C.bodyHalf * 0.75} ${C.bodyHalf * 0.75} 0 0 1 ${-C.bodyHalf * 0.7} ${-C.bodyHalf * 0.7} Z`} fill={C.orangeShade} opacity={0.6} />
        <circle cx={0} cy={0} r={7.6} fill={C.white} stroke={C.ink} strokeWidth={C.detail} strokeOpacity={0.6} />
        <circle cx={0} cy={0} r={5.2} fill={C.orange} />
        <circle cx={0} cy={0} r={C.tipHalf} fill={C.orangeHi} stroke={C.ink} strokeWidth={C.detail} />
        <circle cx={1.6} cy={-1.6} r={C.tipHalf * 0.45} fill="#FFFFFF" opacity={0.7} />
      </g>
    );
  }
  // lying (or falling): plate end at the origin side, tip toward heading. Projected length grows with fall.
  const L = 45 * Math.sin((k * CONE_REST_ANGLE * Math.PI) / 180);
  const plateD = C.plateH + B * 2 * Math.abs(Math.cos((k * CONE_REST_ANGLE * Math.PI) / 180));
  const x0 = -L * 0.35;
  const xt = x0 + L;
  const bh = C.bodyHalf;
  const halfAtT = (t: number) => bh + (C.tipHalf - bh) * t;
  const bandT0 = (-C.band[1] - C.plateH) / (C.height - C.plateH);
  const bandT1 = (-C.band[0] - C.plateH) / (C.height - C.plateH);
  const bx0 = x0 + bandT0 * L;
  const bx1 = x0 + bandT1 * L;
  const body = `M ${x0} ${-bh} L ${xt} ${-C.tipHalf} Q ${xt + 2} 0 ${xt} ${C.tipHalf} L ${x0} ${bh} Z`;
  return (
    <g transform={`scale(${scale}) rotate(${heading - 90})`}>
      {shadow && <path d={body} fill="#101820" opacity={0.18} transform="translate(-3 4)" />}
      <rect x={x0 - plateD} y={-B} width={plateD} height={B * 2} rx={1.5} fill={C.plate} stroke={C.ink} strokeWidth={C.contour} />
      <path d={body} fill={C.orange} />
      <path d={`M ${x0} ${bh * 0.2} L ${xt} ${C.tipHalf * 0.2} L ${xt} ${C.tipHalf} L ${x0} ${bh} Z`} fill={C.orangeShade} opacity={0.6} />
      <path d={`M ${bx0} ${-halfAtT(bandT0)} L ${bx1} ${-halfAtT(bandT1)} L ${bx1} ${halfAtT(bandT1)} L ${bx0} ${halfAtT(bandT0)} Z`} fill={C.white} />
      <path d={`M ${x0 + 2} ${-bh * 0.55} L ${xt - 3} ${-C.tipHalf * 0.5}`} stroke={C.orangeHi} strokeWidth={1.6} strokeLinecap="round" />
      <path d={body} fill="none" stroke={C.ink} strokeWidth={C.contour} strokeLinejoin="round" />
    </g>
  );
};
