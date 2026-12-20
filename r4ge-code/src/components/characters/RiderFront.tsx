import React, {useId} from 'react';
import {RiderLook} from './looks';
import {COLORS} from '../../brand/tokens';
import {V, add, angleOf, cleanId, deg, lerp, mul, norm, perpCW, rad, sub} from './parts/geom';
import {CONTOUR, DETAIL, HT, INK, RIM} from './parts/ink';
import {isDark, lightOf, shadowOf} from './parts/color';
import {Limb, shadowSide} from './parts/Limb';
import {HandFront, HandType} from './parts/HandFront';
import {HelmetFront, HELMET_FRONT_NECK} from './parts/HelmetFront';

export type ArmPose = 'idle' | 'crossed' | 'point' | 'tap' | 'thumbsUp' | 'shrug' | 'facepalm' | 'handsOnHips' | 'wave';

type Props = {
  look: RiderLook;
  frame: number;
  pose: ArmPose;
  /** blend source; poseMix 0 = poseFrom, 1 = pose */
  poseFrom?: ArmPose;
  poseMix?: number;
  /** deg, + = tilt toward viewer's right */
  headTilt?: number;
  /** -1..1 fake turn (visor shifts) */
  headTurn?: number;
  /** 0..1 shoulders up */
  shrug?: number;
  /** default true, subtle */
  breathe?: boolean;
  /** 'rim-red' = dark scene with red rim light (Scene 6) */
  lighting?: 'day' | 'rim-red';
  /** rim-red only: how much of the normal key light survives (0 = dark silhouette, 1 = fully lit). Default 0. */
  rimKey?: number;
};

// ------------------------------------------------------------------ skeleton (cm, origin between feet)
const HEAD_Y = -164;
/** Slightly heroic helmet size so it reads on a phone. */
const HELMET_SCALE = 1.08;
const SHOULDER_X = 20.5;
const SHOULDER_Y = -141;
const UPPER = 28;
const FORE = 25;
const HIP: V = [9, -91];
const KNEE: V = [12, -51];
const ANKLE: V = [14.6, -14];

/**
 * Arm angles are in degrees measured from straight DOWN, positive = away from the body,
 * so the same numbers work for both arms. uf/ff = foreshortening of upper arm / forearm.
 */
type ArmDef = {u: number; f: number; uf?: number; ff?: number; hand: HandType; hr?: number; habs?: number; hs?: number; z?: number};
type PoseDef = {a: ArmDef; b: ArmDef; shrug?: number; tilt?: number}; // a = viewer-left arm, b = viewer-right arm

const IDLE: ArmDef = {u: 9, f: 4, hand: 'fist'};
const POSES: Record<ArmPose, (frame: number) => PoseDef> = {
  idle: () => ({a: IDLE, b: IDLE}),
  crossed: () => ({
    a: {u: 1, uf: 0.95, f: -107, ff: 0.96, hand: 'fist', hr: 10, z: 1},
    b: {u: 1, uf: 0.95, f: -74, ff: 1, hand: 'fist', hr: 0, z: -1},
  }),
  point: () => ({a: IDLE, b: {u: 34, uf: 0.74, f: 50, ff: 0.3, hand: 'pointFwd', habs: -8, hs: 1.45, z: 2}}),
  tap: () => ({a: IDLE, b: {u: 58, f: 128, hand: 'point', hr: 8}}),
  thumbsUp: () => ({a: IDLE, b: {u: 26, f: -158, ff: 0.92, hand: 'thumb', habs: 0, hs: 1.15}}),
  shrug: () => ({a: {u: 13, f: 96, ff: 0.8, hand: 'palmUp', hr: -22, hs: 1.12}, b: {u: 13, f: 96, ff: 0.8, hand: 'palmUp', hr: -22, hs: 1.12}, shrug: 0.9, tilt: -3}),
  facepalm: () => ({a: {u: 12, f: 6, hand: 'fist'}, b: {u: -24, uf: 0.74, f: -159, ff: 1.1, hand: 'flat', hr: 0, hs: 1.28, z: 2}, tilt: 6}),
  handsOnHips: () => ({a: {u: 42, f: -48, ff: 0.96, hand: 'fist', hr: -10}, b: {u: 42, f: -48, ff: 0.96, hand: 'fist', hr: -10}}),
  wave: (frame) => ({a: IDLE, b: {u: 74, f: 166 + 13 * Math.sin(frame * 0.42), hand: 'open', hr: 0, hs: 1.05}}),
};

/** Interpolate angles along the shortest arc. */
const lerpAngle = (p: number, q: number, t: number) => {
  const d = ((q - p + 540) % 360) - 180;
  return p + d * t;
};

const mixArm = (p: ArmDef, q: ArmDef, t: number): ArmDef => ({
  u: lerp(p.u, q.u, t),
  f: lerpAngle(p.f, q.f, t),
  uf: lerp(p.uf ?? 1, q.uf ?? 1, t),
  ff: lerp(p.ff ?? 1, q.ff ?? 1, t),
  hs: lerp(p.hs ?? 1, q.hs ?? 1, t),
  hr: lerp(p.hr ?? 0, q.hr ?? 0, t),
  habs: t < 0.5 ? p.habs : q.habs,
  hand: t < 0.5 ? p.hand : q.hand,
  z: t < 0.5 ? p.z : q.z,
});

const dir = (angle: number, s: number): V => [Math.sin(rad(angle)) * s, Math.cos(rad(angle))];

type ArmRig = {s: number; S: V; E: V; W: V; def: ArmDef};
const rigArm = (def: ArmDef, s: number, sy: number): ArmRig => {
  const S: V = [s * SHOULDER_X, SHOULDER_Y + sy];
  const E = add(S, mul(dir(def.u, s), UPPER * (def.uf ?? 1)));
  const W = add(E, mul(dir(def.f, s), FORE * (def.ff ?? 1)));
  return {s, S, E, W, def};
};

/** World rotation (deg) of a hand for an arm def on side s. */
const handRotOf = (def: ArmDef, s: number) => {
  if (def.habs !== undefined) return def.habs;
  const fd = dir(def.f, s);
  return deg(Math.atan2(-fd[0], fd[1])) + (def.hr ?? 0) * s;
};

/** Perpendicular of a→b pointing away from the body centre (for outer panel stripes). */
const outward = (a: V, b: V, s: number): V => {
  const n = perpCW(norm(sub(b, a)));
  return n[0] * s >= 0 ? n : mul(n, -1);
};

// ------------------------------------------------------------------ arm pieces
const UpperArm: React.FC<{look: RiderLook; r: ArmRig}> = ({look, r}) => {
  const j = look.jacket;
  const n = outward(r.S, r.E, r.s);
  const o = mul(n, 3.4);
  const ua = angleOf(sub(r.E, r.S));
  const pad = add(r.S, mul(norm(sub(r.E, r.S)), 1.6));
  return (
    <g>
      <Limb pts={[r.S, r.E]} w={12.6} fill={j.base} />
      <line x1={r.S[0] + o[0]} y1={r.S[1] + o[1]} x2={r.E[0] + o[0]} y2={r.E[1] + o[1]} stroke={j.panel} strokeWidth={4.6} strokeLinecap="round" />
      {/* shoulder armour */}
      <g transform={`translate(${pad[0]} ${pad[1]}) rotate(${ua - 90}) scale(${r.s} 1)`}>
        <path d="M -8.4 -3 C -8.6 -8.6 7.6 -9.6 8.6 -3.4 C 9.4 2.4 7 7.6 0 8.4 C -7 7.6 -8.8 3 -8.4 -3 Z" fill={j.panel} stroke={INK} strokeWidth={CONTOUR} strokeLinejoin="round" />
        <path d="M -7.8 1 C -3 3 3 3 8.4 0.6 M -7 4.8 C -3 6.6 3 6.6 7.4 4.4" fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.75} />
        <path d="M 2 -7.6 C 6 -7 8 -5 8.2 -2" fill="none" stroke={isDark(j.panel) ? lightOf(j.panel, 0.4) : RIM} strokeWidth={0.9} />
      </g>
    </g>
  );
};

const Forearm: React.FC<{look: RiderLook; r: ArmRig}> = ({look, r}) => {
  const j = look.jacket;
  const d = r.def;
  const fd = norm(sub(r.W, r.E));
  // stop the sleeve under the gauntlet
  const cuffEnd = add(r.W, mul(fd, -1.5));
  const n = mul(shadowSide(r.E, r.W), -1);
  const o = mul(n, 3);
  const handRot = handRotOf(d, r.s);
  const ua = angleOf(sub(r.E, r.S));
  return (
    <g>
      <Limb pts={[r.E, cuffEnd]} w={10.8} fill={j.base} />
      <line x1={r.E[0] + o[0]} y1={r.E[1] + o[1]} x2={cuffEnd[0] + o[0]} y2={cuffEnd[1] + o[1]} stroke={j.panel} strokeWidth={3.6} strokeLinecap="round" />
      {/* elbow armour */}
      <g transform={`translate(${r.E[0]} ${r.E[1]}) rotate(${ua})`}>
        <ellipse cx={0} cy={0} rx={5.4} ry={6.4} fill={j.trim} stroke={INK} strokeWidth={CONTOUR} />
        <path d="M -2 -4.4 C 0 -5.2 2 -5.2 3.6 -3.8" fill="none" stroke={isDark(j.trim) ? lightOf(j.trim, 0.45) : RIM} strokeWidth={0.8} />
        <line x1={-3.6} y1={0} x2={3.6} y2={0} stroke={INK} strokeWidth={DETAIL} opacity={0.7} transform="rotate(90)" />
      </g>
      <g transform={`translate(${r.W[0]} ${r.W[1]}) rotate(${handRot}) scale(${(d.hs ?? 1) * r.s} ${d.hs ?? 1})`}>
        <HandFront look={look} type={d.hand} />
      </g>
    </g>
  );
};

// ------------------------------------------------------------------ legs
const Legs: React.FC<{look: RiderLook}> = ({look}) => {
  const p = look.pants;
  const legs = [-1, 1].map((s) => [[s * HIP[0], HIP[1]], [s * KNEE[0], KNEE[1]], [s * ANKLE[0], ANKLE[1]]] as V[]);
  const pelvis = 'M -17.6 -97 L 17.6 -97 L 17.6 -86 C 12 -83.6 5 -82 0 -80.6 C -5 -82 -12 -83.6 -17.6 -86 Z';
  const b = look.boots;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {legs.map((pts, i) => (
        <Limb key={'i' + i} pts={pts} w={[18, 14.6]} fill={p} layer="ink" />
      ))}
      <path d={pelvis} fill={p} stroke={INK} strokeWidth={CONTOUR * 2} />
      {legs.map((pts, i) => (
        <Limb key={'f' + i} pts={pts} w={[18, 14.6]} fill={p} layer="fill" />
      ))}
      <path d={pelvis} fill={p} />
      <path d="M -17.6 -90 C -10 -88 -4 -84 0 -80.6 L -2 -97 L -17.6 -97 Z" fill={shadowOf(p)} opacity={0.6} />
      <path d="M 0 -96 L 0 -81" stroke={INK} strokeWidth={DETAIL} />
      {/* knee armour */}
      {[-1, 1].map((s) => (
        <g key={'k' + s} transform={`translate(${s * KNEE[0]} ${KNEE[1] + 1})`}>
          <rect x={-6.2} y={-7.4} width={12.4} height={14.6} rx={5} fill={look.jacket.trim} stroke={INK} strokeWidth={CONTOUR} />
          <path d="M -6 -1.6 L 6 -1.6 M -6 2.6 L 6 2.6" stroke={INK} strokeWidth={DETAIL} opacity={0.7} />
          <path d="M -3 -6.2 C 0 -7 3 -6.6 5 -5" fill="none" stroke={isDark(look.jacket.trim) ? lightOf(look.jacket.trim, 0.45) : RIM} strokeWidth={0.8} />
        </g>
      ))}
      {/* boots */}
      {[-1, 1].map((s) => {
        const c = s * 15;
        const t = s * 1.2; // toes splay outward
        const sh = shadowOf(b.base);
        return (
          <g key={'b' + s}>
            <path d={`M ${c - 7} -35 L ${c + 7} -35 L ${c + 7.6} -9 L ${c - 7.6} -9 Z`} fill={b.base} stroke={INK} strokeWidth={CONTOUR} />
            <path d={`M ${c - 7} -35 L ${c - 2.4} -35 L ${c - 2.6} -9 L ${c - 7.6} -9 Z`} fill={sh} />
            <path d={`M ${c - 7} -35 L ${c - 2.4} -35 L ${c - 2.6} -9 L ${c - 7.6} -9 Z`} fill={HT} opacity={isDark(b.base) ? 0.35 : 0.75} />
            <path d={`M ${c - 7.1} -35 L ${c + 7.1} -35 L ${c + 7.2} -31 L ${c - 7.2} -31 Z`} fill={b.accent} stroke={INK} strokeWidth={DETAIL} />
            <path d={`M ${c - 7.4} -21 L ${c + 7.4} -19`} stroke={b.accent} strokeWidth={2.2} />
            <path d={`M ${c - 7.4} -21 L ${c + 7.4} -19`} stroke={INK} strokeWidth={DETAIL} opacity={0.0} />
            <path
              d={`M ${c - 7.8} -12 L ${c + 7.8} -12 C ${c + 9.2 + t} -7 ${c + 9.6 + t} -2.6 ${c + 8.6 + t} 0.6 L ${c - 8.6 + t} 0.6 C ${c - 9.6 + t} -2.6 ${c - 9.2 + t} -7 ${c - 7.8} -12 Z`}
              fill={b.base}
              stroke={INK}
              strokeWidth={CONTOUR}
            />
            <path d={`M ${c - 6 + t} -6.6 C ${c - 3 + t} -8.6 ${c + 3 + t} -8.6 ${c + 6 + t} -6.6 L ${c + 8.8 + t} -1.6 L ${c - 8.8 + t} -1.6 Z`} fill={b.accent} stroke={INK} strokeWidth={DETAIL} />
            <rect x={c - 9 + t} y={-2.4} width={18} height={3.4} rx={1.2} fill={INK} />
            <path d={`M ${c + 3} -33.4 L ${c + 5.8} -33.4 L ${c + 6.4} -12`} fill="none" stroke={isDark(b.base) ? lightOf(b.base, 0.35) : RIM} strokeWidth={0.8} />
          </g>
        );
      })}
    </g>
  );
};

// ------------------------------------------------------------------ torso
const Torso: React.FC<{look: RiderLook; sy: number; uid: string}> = ({look, sy, uid}) => {
  const j = look.jacket;
  const Y = (y: number) => y + sy; // shoulder-line points follow shrug
  const torso =
    `M -7.4 ${Y(-148.6)} C -13 ${Y(-148)} -20 ${Y(-147.6)} -24.4 ${Y(-144)} C -27 ${Y(-140)} -24.6 -131 -21.8 -124.6 ` +
    `C -19.2 -117 -16.6 -110 -16.6 -104 C -16.6 -100 -17.8 -97 -18 -93.6 C -8 -91.6 8 -91.6 18 -93.6 ` +
    `C 17.8 -97 16.6 -100 16.6 -104 C 16.6 -110 19.2 -117 21.8 -124.6 C 24.6 -131 27 ${Y(-140)} 24.4 ${Y(-144)} ` +
    `C 20 ${Y(-147.6)} 13 ${Y(-148)} 7.4 ${Y(-148.6)} Z`;
  const sh = shadowOf(j.base);
  const rim = isDark(j.base) ? lightOf(j.base, 0.35) : RIM;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <clipPath id={`${uid}-t`}>
          <path d={torso} />
        </clipPath>
      </defs>
      <path d={torso} fill={j.base} stroke={INK} strokeWidth={CONTOUR * 2} />
      <g clipPath={`url(#${uid}-t)`}>
        {/* side panels */}
        {[-1, 1].map((s) => (
          <path key={s} d={`M ${s * 26} -132 L ${s * 19.6} -130 C ${s * 15.6} -118 ${s * 13.4} -106 ${s * 13.4} -92 L ${s * 26} -92 Z`} fill={j.panel} />
        ))}
        {[-1, 1].map((s) => (
          <path key={'l' + s} d={`M ${s * 19.6} -130 C ${s * 15.6} -118 ${s * 13.4} -106 ${s * 13.4} -92`} fill="none" stroke={INK} strokeWidth={DETAIL} />
        ))}
        {/* shoulder yoke seam */}
        <path d={`M -24 ${Y(-136)} C -16 ${Y(-138)} -10 ${Y(-142)} -7 ${Y(-148)} M 24 ${Y(-136)} C 16 ${Y(-138)} 10 ${Y(-142)} 7 ${Y(-148)}`} fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.7} />
        {/* chest vent zips + armour pocket outline */}
        {[-1, 1].map((s) => (
          <g key={'v' + s}>
            <path d={`M ${s * 6.5} ${-133 + sy * 0.7} L ${s * 15.5} ${-136 + sy * 0.8}`} stroke={INK} strokeWidth={1.3} />
            <rect x={s > 0 ? 14.6 : -16.4} y={-136 + sy * 0.8} width={1.8} height={3} rx={0.5} fill={rim} stroke={INK} strokeWidth={0.5} />
            <path d={`M ${s * 3.6} -121 L ${s * 15.6} -122.6`} stroke={INK} strokeWidth={DETAIL} opacity={0.45} />
          </g>
        ))}
        {/* shadow side tone + halftone (key light from upper right) */}
        <path d="M -30 -160 L -15 -160 C -12 -140 -11 -116 -9 -90 L -30 -90 Z" fill={sh} opacity={0.85} />
        <path d="M -30 -160 L -14 -160 C -11 -140 -10 -116 -7 -90 L -30 -90 Z" fill={HT} opacity={isDark(j.base) ? 0.45 : 0.8} />
        <path d="M -30 -101 C -10 -103 10 -103 30 -101 L 30 -88 L -30 -88 Z" fill={sh} opacity={0.5} />
        {/* asymmetric race zip */}
        <path d={`M 3.4 ${Y(-148)} C 4.6 -136 4.2 -116 3.2 -93`} fill="none" stroke={INK} strokeWidth={DETAIL * 1.2} />
        <path d={`M 4.6 ${Y(-147)} C 5.8 -136 5.4 -116 4.4 -93`} fill="none" stroke={rim} strokeWidth={0.6} opacity={0.6} />
        {/* hem / belt line */}
        <path d="M -20 -97.4 C -8 -95.6 8 -95.6 20 -97.4 L 20 -92 L -20 -92 Z" fill={j.trim} />
        <path d="M -20 -97.4 C -8 -95.6 8 -95.6 20 -97.4" fill="none" stroke={INK} strokeWidth={DETAIL} />
        <rect x={-15.4} y={-97.2} width={4.6} height={3.4} rx={0.8} fill={j.panel} stroke={INK} strokeWidth={DETAIL * 0.8} />
        {/* rim on the lit (right) shoulder */}
        <path d={`M 9 ${Y(-147.6)} C 16 ${Y(-147)} 22 ${Y(-145.4)} 24.4 ${Y(-142.6)}`} fill="none" stroke={rim} strokeWidth={1} opacity={0.9} />
        <path d="M 21.6 -124 C 19 -116 16.8 -109 16.4 -102" fill="none" stroke={rim} strokeWidth={0.8} opacity={0.6} />
      </g>
      <path d={torso} fill="none" stroke={INK} strokeWidth={CONTOUR} />
      {/* collar */}
      <path d={`M -9 ${Y(-148.4)} C -4 ${Y(-146.6)} 4 ${Y(-146.6)} 9 ${Y(-148.4)} L 8.2 ${Y(-153)} C 4 ${Y(-151.4)} -4 ${Y(-151.4)} -8.2 ${Y(-153)} Z`} fill={j.trim} stroke={INK} strokeWidth={CONTOUR} />
      {/* chest patch (Captain) — tiny text is fine: it's a patch, not the logo */}
      {j.patch && (
        <g transform={`translate(8.6 ${-131 + sy * 0.6}) rotate(-3)`}>
          <rect x={-6} y={-2.5} width={12} height={5} rx={1.3} fill={COLORS.red} stroke={INK} strokeWidth={DETAIL} />
          <text x={0} y={1.2} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={3.3} fill={COLORS.white} textLength={9} lengthAdjust="spacingAndGlyphs">
            {j.patch}
          </text>
        </g>
      )}
    </g>
  );
};

/**
 * Standing rider, front view, ~178 cm, origin on the ground between the feet. Returns a <g>.
 */
export const RiderFront: React.FC<Props> = ({
  look,
  frame,
  pose,
  poseFrom,
  poseMix = 1,
  headTilt = 0,
  headTurn = 0,
  shrug = 0,
  breathe = true,
  lighting = 'day',
  rimKey = 0,
}) => {
  const uid = cleanId(useId());
  const to = POSES[pose](frame);
  const from = POSES[poseFrom ?? pose](frame);
  const t = poseFrom ? Math.max(0, Math.min(1, poseMix)) : 1;
  const a = {...mixArm(from.a, to.a, t), habs: lerpAngle(handRotOf(from.a, -1), handRotOf(to.a, -1), t)};
  const b = {...mixArm(from.b, to.b, t), habs: lerpAngle(handRotOf(from.b, 1), handRotOf(to.b, 1), t)};
  const poseShrug = lerp(from.shrug ?? 0, to.shrug ?? 0, t);
  const poseTilt = lerp(from.tilt ?? 0, to.tilt ?? 0, t);
  const sh = Math.min(1.2, shrug + poseShrug);
  const br = breathe ? Math.sin((frame / 30) * ((Math.PI * 2) / 3.6)) : 0;
  const sy = -sh * 6 - br * 0.45;
  const hy = -sh * 1.6 - br * 0.25;
  const ra = rigArm(a, -1, sy);
  const rb = rigArm(b, 1, sy);
  const fore = [ra, rb].sort((p, q) => (p.def.z ?? 0) - (q.def.z ?? 0));
  const back = fore.filter((r) => (r.def.z ?? 0) < 0);
  const front = fore.filter((r) => (r.def.z ?? 0) >= 0);
  const tilt = headTilt + poseTilt;

  const body = (
    <g>
      <Legs look={look} />
      <Torso look={look} sy={sy} uid={uid} />
      {back.map((r) => (
        <Forearm key={r.s} look={look} r={r} />
      ))}
      <UpperArm look={look} r={ra} />
      <UpperArm look={look} r={rb} />
      <g transform={`translate(0 ${HEAD_Y + hy}) rotate(${tilt} ${HELMET_FRONT_NECK[0]} ${HELMET_FRONT_NECK[1]}) translate(0 ${HELMET_FRONT_NECK[1]}) scale(${HELMET_SCALE}) translate(0 ${-HELMET_FRONT_NECK[1]})`}>
        <HelmetFront look={look} turn={headTurn} />
      </g>
      {front.map((r) => (
        <Forearm key={r.s} look={look} r={r} />
      ))}
    </g>
  );

  if (lighting === 'rim-red') {
    const k = Math.max(0, Math.min(1, rimKey));
    const m = (v: number) => lerp(v, 1, k).toFixed(3);
    const o = (v: number) => lerp(v, 0, k).toFixed(3);
    const darkMatrix = `${m(0.46)} 0 0 0 ${o(0.02)}  0 ${m(0.4)} 0 0 ${o(0.02)}  0 0 ${m(0.44)} 0 ${o(0.026)}  0 0 0 1 0`;
    return (
      <g>
        <defs>
          <filter id={`${uid}-rim`} x="-30%" y="-10%" width="160%" height="120%" colorInterpolationFilters="sRGB">
            <feColorMatrix in="SourceGraphic" type="matrix" values={darkMatrix} result="dark" />
            <feOffset in="SourceAlpha" dx={-1.3} dy={1.1} result="off" />
            <feComposite in="SourceAlpha" in2="off" operator="out" result="edge" />
            <feGaussianBlur in="edge" stdDeviation={0.3} result="edgeB" />
            <feFlood floodColor={COLORS.red} result="red" />
            <feComposite in="red" in2="edgeB" operator="in" result="rim" />
            <feGaussianBlur in="rim" stdDeviation={2.6} result="glow" />
            <feComponentTransfer in="glow" result="glowSoft">
              <feFuncA type="linear" slope={0.45} />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode in="glowSoft" />
              <feMergeNode in="dark" />
              <feMergeNode in="rim" />
            </feMerge>
          </filter>
        </defs>
        <g filter={`url(#${uid}-rim)`}>{body}</g>
      </g>
    );
  }
  return body;
};
