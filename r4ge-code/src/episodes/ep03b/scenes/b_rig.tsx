import React, {useId} from 'react';
import {BIKE, Motorcycle, suspensionBob, type BikePose, type BikeVariant} from '../../../components/moto';
import {bend} from '../../../components/moto/geometry';
import {RiderSide} from '../../../components/characters/RiderSide';
import type {RiderLook} from '../../../components/characters/looks';
import {darken} from '../../../components/characters/parts/color';
import {PRACTICE_LANE, type LaneCone} from '../../../components/env/ep03/PracticeLane';
import {hash} from '../../../lib/anim';
import {BIKE_OF, LOOK, Place, type Who} from './common';

/* ============================================================================================
 * Side-lane helpers shared by the three drill scenes (S4/S5/S6 of Ep03b).
 * ========================================================================================== */

export const L = PRACTICE_LANE;
export const PX = L.pxPerCm;

/** A camera framing: scale s about the focus point (fx, fy), like <Cam>. */
export type CamSpec = {s: number; fx: number; fy: number};
/** Frame px of a point drawn inside <Cam {...c}> (for overlays such as leader lines). */
export const camPt = (c: CamSpec, p: [number, number]): [number, number] => [c.fx + (p[0] - c.fx) * c.s, c.fy + (p[1] - c.fy) * c.s];
/** Side-lane framing: zoom s about x = fx, with the tyre line landing at frame y `laneTo` (kept above the caption band). */
export const laneCam = (s: number, fx = 540, laneTo = 1272): CamSpec => ({s, fx, fy: Math.abs(s - 1) < 1e-4 ? 960 : (laneTo - L.laneY * s) / (1 - s)});
/** Blend two framings. */
export const mixCam = (a: CamSpec, b: CamSpec, k: number): CamSpec => {
  // interpolate the affine map (scale + offset) so the move is a straight push, not a swing
  const s = a.s + (b.s - a.s) * k;
  const ox = a.fx * (1 - a.s) + (b.fx * (1 - b.s) - a.fx * (1 - a.s)) * k;
  const oy = a.fy * (1 - a.s) + (b.fy * (1 - b.s) - a.fy * (1 - a.s)) * k;
  if (Math.abs(1 - s) < 1e-4) return {s, fx: 540, fy: 960};
  return {s, fx: ox / (1 - s), fy: oy / (1 - s)};
};

/** px from the rear axle to the front tyre's front edge on the lane. */
export const frontPx = (v: BikeVariant) => (BIKE[v].wheelbase + BIKE[v].frontR) * PX;
/** px from the rear axle to the front tyre's contact point. */
export const contactPx = (v: BikeVariant) => BIKE[v].wheelbase * PX;

/** Corridor of soft cones along both lane edges, every `gap` px of world x. */
export const corridor = (x0: number, n: number, gap: number): LaneCone[] =>
  Array.from({length: n}, (_, i) => [
    {x: x0 + i * gap, row: 'far' as const},
    {x: x0 + i * gap, row: 'near' as const},
  ]).flat();

/** px/frame on the lane → km/h (for the suspension's road texture only). */
export const kmh = (v: number) => (v / PX) * 30 * 0.036;

/* ============================================================================================
 * RigBike: a side-view bike + rider whose wheels roll by DISTANCE (never by speed × frame), with a
 * real brake dive: the sprung body pitches about the rear axle, the fork telescopes, both tyres
 * stay on the ground.
 *
 * How the dive is built from the kit's Motorcycle (which only has a uniform `bob`): the bike is
 * drawn twice inside the pitched body frame and stitched at a vertical seam behind the engine,
 * where only sprung parts cross (they are identical in both halves):
 *   rear half  = Motorcycle bob = b            → swingarm, chain and rear wheel stay on the axle
 *   front half = Motorcycle bob = b + d, raised by d → body in the same place, fork compressed by d
 * with d chosen so the front tyre stays exactly on the ground for the pitch angle.
 * ========================================================================================== */

/** Fake speed that makes the kit's spinDeg() advance exactly 10 cm of rolling per "frame". */
const ROLL_KMH = 10.8;
const SEAM_X = 70; // cm ahead of the rear axle: behind the engine, ahead of the chain run

export type RigProps = {
  variant: BikeVariant;
  livery?: string;
  look: RiderLook | null;
  frame: number;
  /** distance rolled, cm (wheel angle = distCm / radius) */
  distCm: number;
  /** fork dive at the front axle, cm (+ = nose down) */
  dive?: number;
  /** km/h, only for the suspension's road texture */
  speed?: number;
  pose?: BikePose;
  headTilt?: number;
  brake?: boolean;
  /** 0..1 how far the rider's torso has moved onto the bars (braking load) */
  load?: number;
  /** 0..1 far (left) boot planted on the ground: use once stopped */
  farFoot?: number;
  shadow?: boolean;
  headlight?: boolean;
};

/** Pitch (deg) and exact front lift (cm) for a dive depth. */
export const diveGeom = (v: BikeVariant, dive: number) => {
  const s = BIKE[v];
  const th = Math.atan2(dive, s.wheelbase);
  const h = s.rearR - s.frontR;
  const d = (s.wheelbase * Math.sin(th) - h * (1 - Math.cos(th))) / Math.cos(th);
  return {th, deg: (th * 180) / Math.PI, d};
};

/** Rider leaning onto the bars under braking: shoulders move forward, elbows re-solved, head stays up. */
export const loadPose = (p: BikePose, load: number, deg = 3.2): BikePose => {
  if (Math.abs(load) < 1e-3) return p;
  const a = (deg * load * Math.PI) / 180;
  const rot = (q: [number, number]): [number, number] => {
    const dx = q[0] - p.hip[0];
    const dy = q[1] - p.hip[1];
    return [p.hip[0] + dx * Math.cos(a) - dy * Math.sin(a), p.hip[1] + dx * Math.sin(a) + dy * Math.cos(a)];
  };
  const shoulder = rot(p.shoulder);
  const l1 = Math.hypot(p.elbow[0] - p.shoulder[0], p.elbow[1] - p.shoulder[1]);
  const l2 = Math.hypot(p.hand[0] - p.elbow[0], p.hand[1] - p.elbow[1]);
  const head: [number, number] = [p.head[0] + (shoulder[0] - p.shoulder[0]), p.head[1] + (shoulder[1] - p.shoulder[1]) * 0.6];
  return {...p, shoulder, head, elbow: bend(shoulder, p.hand, l1, l2, 1)};
};

/** A point of the sprung body / rider (bike cm space) after the dive pitch, still in bike cm space. */
export const divePt = (v: BikeVariant, dive: number, p: [number, number]): [number, number] => {
  const {th} = diveGeom(v, dive);
  const py = -BIKE[v].rearR;
  const dx = p[0];
  const dy = p[1] - py;
  return [dx * Math.cos(th) - dy * Math.sin(th), py + dx * Math.sin(th) + dy * Math.cos(th)];
};

/** The far (left) leg down on the ground at a stop, seen under the bike. */
const FarLeg: React.FC<{look: RiderLook; pose: BikePose; k: number}> = ({look, pose, k}) => {
  if (k <= 0.01) return null;
  const pants = darken(look.pants, 0.35);
  const boot = darken(look.boots.base, 0.3);
  const fx = pose.foot[0] - 8;
  // foot swings from the peg down and a little back to the ground
  const ay = pose.foot[1] + 4 + (-(pose.foot[1] + 4) - 9) * k; // ankle height
  const ax = fx + 2 - 6 * k;
  const knee: [number, number] = [pose.knee[0] - 6 - 3 * k, pose.knee[1] + 10 * k];
  return (
    <g>
      <path d={`M ${knee[0]} ${knee[1]} L ${ax} ${ay}`} stroke="#0B0B0C" strokeWidth={13.4} strokeLinecap="round" />
      <path d={`M ${knee[0]} ${knee[1]} L ${ax} ${ay}`} stroke={pants} strokeWidth={11.6} strokeLinecap="round" />
      <g transform={`translate(${ax} ${ay + 9}) rotate(${(-14 * (1 - k)).toFixed(2)})`}>
        <path d="M -9 -14 L 5 -14 L 7 -6 Q 22 -5 23 -1.2 L 23 0 L -9.5 0 Z" fill={boot} stroke="#0B0B0C" strokeWidth={1} strokeLinejoin="round" />
        <rect x={-9.5} y={-1.6} width={32.5} height={1.8} fill="#0B0B0C" />
      </g>
    </g>
  );
};

export const RigBike: React.FC<RigProps> = ({variant, livery, look, frame, distCm, dive = 0, speed = 0, pose, headTilt = 0, brake = false, load = 0, farFoot = 0, shadow = true, headlight = true}) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const spec = BIKE[variant];
  const {th, deg, d} = diveGeom(variant, dive);
  const b = suspensionBob(variant, frame, speed);
  const p0 = pose ?? spec.pose;
  const p = loadPose(p0, load);
  // the pitched frame turns both wheels by `th` too: take it back out of the rolling angle
  const rollR = (distCm - th * spec.rearR) / 10;
  const rollF = (distCm - th * spec.frontR) / 10;
  const riderT = `translate(0 ${b.toFixed(3)})`;
  // helmet stays level while the bike pitches under him
  const tilt = headTilt - deg * 0.85;
  const common = {variant, livery, speed: ROLL_KMH, brakeLight: brake, headlight, shadow: false, motionBlur: false} as const;
  return (
    <g>
      {shadow ? <ellipse cx={spec.wheelbase / 2} cy={0.4} rx={spec.length * 0.55} ry={3.2} fill="#0D0D0D" opacity={0.22} /> : null}
      <defs>
        <clipPath id={`${uid}r`}>
          <rect x={-400} y={-400} width={400 + SEAM_X + 0.12} height={520} />
        </clipPath>
        <clipPath id={`${uid}f`}>
          <rect x={SEAM_X} y={-400} width={600} height={520} />
        </clipPath>
      </defs>
      <g transform={`rotate(${deg.toFixed(4)} 0 ${-spec.rearR})`}>
        {look ? (
          <g transform={riderT}>
            <FarLeg look={look} pose={p} k={farFoot} />
            <RiderSide look={look} pose={p} frame={frame} headTilt={tilt} part="far" />
          </g>
        ) : null}
        <g clipPath={`url(#${uid}r)`}>
          <Motorcycle {...common} frame={rollR} bob={b} />
        </g>
        <g clipPath={`url(#${uid}f)`}>
          <g transform={`translate(0 ${(-d).toFixed(4)})`}>
            <Motorcycle {...common} frame={rollF} bob={b + d} />
          </g>
        </g>
        {look ? (
          <g transform={riderT}>
            <RiderSide look={look} pose={p} frame={frame} headTilt={tilt} part="body" />
            <RiderSide look={look} pose={p} frame={frame} headTilt={tilt} part="near" />
          </g>
        ) : null}
      </g>
    </g>
  );
};

/** A cast member's RigBike placed on the lane line (screen x of the rear-axle ground point). */
export type LaneRig = Omit<RigProps, 'variant' | 'livery' | 'look' | 'frame' | 'distCm'> & {
  who: Who;
  /** screen x of the rear-axle ground point */
  x: number;
  /** distance rolled, px on the lane line */
  dist: number;
  rider?: boolean;
  flip?: boolean;
};
export const LaneRigNode: React.FC<{f: number; b: LaneRig; y?: number; s?: number; children?: React.ReactNode}> = ({f, b, y = L.laneY, s = PX, children}) => {
  const {who, x, dist, rider, flip, ...rest} = b;
  return (
    <Place x={x} y={y} s={s} flip={flip}>
      <RigBike variant={BIKE_OF[who].variant} livery={BIKE_OF[who].livery} look={rider === false ? null : LOOK[who]} frame={f} distCm={dist / PX} {...rest} />
      {/* extras in bike cm space (emotes) */}
      {children}
    </Place>
  );
};

/** Screen px of a body/rider point (bike cm) for a rig placed at (x, y, s) with a given dive. */
export const rigPt = (v: BikeVariant, x: number, y: number, s: number, p: [number, number], dive = 0, flip = false): [number, number] => {
  const q = divePt(v, dive, p);
  return [x + (flip ? -q[0] : q[0]) * s, y + q[1] * s];
};

/* ============================================================================================
 * Ground effects (drawn inside the PracticeLane svg, screen px = world x − scroll)
 * ========================================================================================== */

/**
 * Small dust from the tyres while braking on dirt. Each puff is born at a tyre's contact patch
 * (world x at its birth frame), stays with the ground, rises a little and fades.
 */
export const BrakeDust: React.FC<{
  f: number;
  /** world x (px) of the rear-axle ground point at local frame t */
  wxAt: (t: number) => number;
  /** speed px/frame at local frame t (no dust at rest) */
  vAt: (t: number) => number;
  from: number;
  to: number;
  scroll: number;
  wheelbasePx: number;
  y?: number;
  every?: number;
  color?: string;
  amount?: number;
}> = ({f, wxAt, vAt, from, to, scroll, wheelbasePx, y = L.laneY, every = 2, color = '#D9BE98', amount = 1}) => {
  const out: React.ReactNode[] = [];
  for (let t = from; t <= Math.min(f, to); t += every) {
    const age = f - t;
    if (age > 22) continue;
    const v = vAt(t);
    if (v < 0.4) continue;
    for (const w of [0, 1]) {
      const n = t * 2 + w;
      const k = age / 22;
      const r = (7 + 9 * (hash(n * 1.7) * 0.5 + 0.5)) * (0.55 + 1.5 * k) * amount * Math.min(1, 0.45 + v / 9);
      const x = wxAt(t) + w * wheelbasePx - scroll - 6 - 22 * k - 10 * hash(n * 3.3);
      const yy = y - 3 - 16 * k * (0.6 + 0.4 * (hash(n * 5.1) * 0.5 + 0.5));
      out.push(<ellipse key={n} cx={x.toFixed(1)} cy={yy.toFixed(1)} rx={(r * 1.5).toFixed(1)} ry={r.toFixed(1)} fill={color} opacity={(0.5 * (1 - k) * (1 - k)).toFixed(3)} />);
    }
  }
  return <g style={{filter: 'blur(2.2px)'}}>{out}</g>;
};

/**
 * Time beads: one dot dropped on the lane every `every` frames at the rear tyre's contact point.
 * Even spacing = steady pace; bunched and stretched spacing = surging.
 */
export const Beads: React.FC<{f: number; wxAt: (t: number) => number; from: number; every?: number; scroll: number; color: string; y?: number; r?: number; max?: number}> = ({f, wxAt, from, every = 5, scroll, color, y = L.laneY + 5, r = 9, max = 40}) => {
  const out: React.ReactNode[] = [];
  let n = 0;
  for (let t = from; t <= f && n < max; t += every, n++) {
    const x = wxAt(t) - scroll;
    if (x < -40 || x > 1120) continue;
    const k = Math.min(1, (f - t) / 3);
    out.push(
      <g key={t} transform={`translate(${x.toFixed(1)} ${y}) scale(${(0.6 + 0.4 * k).toFixed(3)})`}>
        <ellipse rx={r} ry={r * 0.5} fill="#161516" opacity={0.3} cy={1.5} />
        <ellipse rx={r} ry={r * 0.5} fill={color} />
      </g>,
    );
  }
  return <g>{out}</g>;
};

/**
 * "Ghost" look for the comparison bikes: a pale paper cut-out with ink lines and a dark keyline,
 * so they read as demonstration figures, not as the cast.
 */
export const GhostFilter: React.FC<{id: string}> = ({id}) => (
  <filter id={id} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
    <feMorphology in="SourceAlpha" operator="dilate" radius={2.2} result="fat" />
    <feFlood floodColor="#161516" floodOpacity={0.9} />
    <feComposite in2="fat" operator="in" result="key" />
    <feColorMatrix in="SourceGraphic" type="matrix" values="0.3 0.55 0.15 0 0  0.3 0.55 0.15 0 0  0.3 0.55 0.15 0 0  0 0 0 1 0" result="lum" />
    <feComponentTransfer in="lum" result="duo">
      <feFuncR type="table" tableValues="0.16 0.80 0.95 0.97 0.98" />
      <feFuncG type="table" tableValues="0.16 0.79 0.94 0.96 0.97" />
      <feFuncB type="table" tableValues="0.18 0.76 0.90 0.92 0.93" />
    </feComponentTransfer>
    <feMerge>
      <feMergeNode in="key" />
      <feMergeNode in="duo" />
    </feMerge>
  </filter>
);
