import React from 'react';
import {BIKE, type BikePose} from '../../../components/moto';
import {Emote} from '../../../components/characters/v3/Emote';
import {RideActing, rideHelmetTop, type RideActingProps, type RideEmote} from '../../../components/characters/v3ride';
import {TRAIL_CHASE} from '../../../components/env/ep03';
import {GravelPaths, gravelD, polyD, type GMap} from '../../../components/env/ep03/rough';
import {hash} from '../../../lib/anim';
import {RigBike, type RigProps} from './b_rig';
import {brakeRun, type BrakeRun} from './b_motion';
import {camMix, type CamP} from './a_helpers';
import {BIKE_OF, LOOK, Place, type Who} from './common';

/**
 * Shared helpers for S7 / S8 of Ep03b: a side-view rig that rolls by distance AND acts, chase-camera
 * ground geometry (lines painted on the trail in perspective), and a brake run solved for its stop frame.
 */

/** px/frame on a side set (2.4 px/cm unless given) → km/h, for the suspension texture only. */
export const kmhOf = (v: number, pxPerCm = 2.4) => (v / pxPerCm) * 30 * 0.036;

/** px from the rear axle to the front tyre's leading edge. */
export const tyreFront = (who: Who, s: number) => (BIKE[BIKE_OF[who].variant].wheelbase + BIKE[BIKE_OF[who].variant].frontR) * s;

/** A dry film of trail dust on tyres, rims and belly (bike cm space, drawn over the bike). */
const BikeDust: React.FC<{who: Who; k: number}> = ({who, k}) => {
  const b = BIKE[BIKE_OF[who].variant];
  const C = '#D9BE93';
  const wheel = (x: number, r: number) => (
    <g>
      <circle cx={x} cy={-r} r={r - 2.6} fill="none" stroke={C} strokeWidth={4.6} opacity={0.5 * k} />
      <circle cx={x} cy={-r} r={r - 8} fill="none" stroke={C} strokeWidth={2.6} opacity={0.3 * k} strokeDasharray="7 3 12 5" />
    </g>
  );
  return (
    <g>
      {wheel(0, b.rearR)}
      {wheel(b.wheelbase, b.frontR)}
      {Array.from({length: 46}, (_, i) => {
        const u = hash(i * 3.17) * 0.5 + 0.5;
        const v = hash(i * 7.3 + 2) * 0.5 + 0.5;
        return <ellipse key={i} cx={(24 + u * 78).toFixed(1)} cy={(-19 - v * v * 25).toFixed(1)} rx={(0.6 + v * 1.1).toFixed(2)} ry={(0.4 + u * 0.7).toFixed(2)} fill={C} opacity={((0.75 - v * 0.35) * k).toFixed(2)} />;
      })}
    </g>
  );
};

/** RigBike (wheels roll by distance, real fork dive) + ART-V3 acting + one emote, placed on a set. */
export const ActRig: React.FC<
  Omit<RigProps, 'variant' | 'livery' | 'look' | 'distCm'> & {
    who: Who;
    x: number;
    y: number;
    s: number;
    /** px rolled at scale s */
    dist: number;
    rot?: number;
    flip?: boolean;
    act?: RideActingProps;
    emote?: RideEmote;
    /** 0..1 dust on the bike */
    dusty?: number;
    rider?: boolean;
  }
> = ({who, x, y, s, dist, rot = 0, flip, act, emote, dusty = 0, rider = true, ...rig}) => {
  const {variant, livery} = BIKE_OF[who];
  const pose: BikePose = rig.pose ?? BIKE[variant].pose;
  const top = rideHelmetTop(LOOK[who], pose);
  return (
    <Place x={x} y={y} s={s} rot={rot} flip={flip}>
      <RideActing {...act}>
        <RigBike variant={variant} livery={livery} look={rider ? LOOK[who] : null} distCm={dist / s} {...rig} />
      </RideActing>
      {dusty > 0 && <BikeDust who={who} k={dusty} />}
      {emote && <Emote kind={emote.kind} frame={rig.frame} at={emote.at} dur={emote.dur} x={top[0]} y={top[1]} side={emote.side ?? 1} size={emote.size ?? 1.35} />}
    </Place>
  );
};

/** brakeRun whose bike comes to rest exactly on local frame `stopAt` (the braking distance is solved). */
export const stopRun = (o: {t0: number; v0: number; brakeAt: number; stopAt: number; len?: number; diveCm?: number; rise?: number}): BrakeRun => {
  const {stopAt, ...rest} = o;
  let lo = 10;
  let hi = o.v0 * (stopAt - o.brakeAt);
  let best = brakeRun({...rest, dist: (lo + hi) / 2});
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    best = brakeRun({...rest, dist: mid});
    if (best.stopAt === stopAt) break;
    if (best.stopAt > stopAt || best.stopAt < 0) hi = mid;
    else lo = mid;
  }
  return best;
};

/** Keep a camera inside the 1080×1920 set (no empty edges), at any scale ≥ 1. */
export const camIn = (c: CamP): CamP => {
  const o = camMix(c, c, 0);
  const lim = (v: number, size: number) => Math.min(0, Math.max(size - size * o.s, v));
  return {...o, x: lim(o.x ?? 0, 1080), y: lim(o.y ?? 0, 1920)};
};

/* ------------------------------------------------------------------ chase camera ground geometry */
const C = TRAIL_CHASE;
export type ChaseView = {dist: number; curve: number};
/** ground point: d = world distance along the path (cm), off = cm right of the path centre */
export const chasePt = (v: ChaseView, d: number, off: number) => C.project(C.centerX(d - v.dist, v.dist, v.curve) + off, d - v.dist);

/** A line painted on the trail in perspective, `w` cm wide, following off(d) from d0 to d1. */
export const GroundLine: React.FC<{v: ChaseView; off: (d: number) => number; d0: number; d1: number; k: number; w?: number; color: string; dash?: boolean; opacity?: number}> = ({v, off, d0, d1, k, w = 9, color, dash = false, opacity = 1}) => {
  const end = d0 + (d1 - d0) * Math.min(1, k);
  const near = Math.max(d0, v.dist + 130);
  if (k <= 0.01 || end <= near + 5) return null;
  const quad = (a: number, b: number, ww: number) => {
    const n = Math.max(2, Math.ceil((b - a) / 22));
    const l: string[] = [];
    const r: string[] = [];
    for (let i = 0; i <= n; i++) {
      const d = a + ((b - a) * i) / n;
      const p = chasePt(v, d, off(d) - ww / 2);
      const q = chasePt(v, d, off(d) + ww / 2);
      l.push(`${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
      r.unshift(`${q.x.toFixed(1)} ${q.y.toFixed(1)}`);
    }
    return `M ${l.join(' L ')} L ${r.join(' L ')} Z`;
  };
  const parts: string[] = [];
  const under: string[] = [];
  if (dash) {
    for (let d = Math.floor(near / 64) * 64; d < end; d += 64) {
      const a = Math.max(near, d);
      const b = Math.min(end, d + 40);
      if (b - a > 4) {
        parts.push(quad(a, b, w));
        under.push(quad(a - 3, b + 3, w * 1.5));
      }
    }
  } else {
    parts.push(quad(near, end, w));
    under.push(quad(near, end, w * 1.5));
  }
  // arrow head at the live end
  const tip = chasePt(v, end + 40, off(end + 40));
  const L = chasePt(v, end - 4, off(end) - w * 1.7);
  const R = chasePt(v, end - 4, off(end) + w * 1.7);
  return (
    <g opacity={opacity}>
      <path d={under.join(' ')} fill="#161516" opacity={0.45} />
      <path d={parts.join(' ')} fill={color} />
      <path d={`M ${L.x} ${L.y} L ${tip.x} ${tip.y} L ${R.x} ${R.y} Z`} fill={color} stroke="#161516" strokeOpacity={0.45} strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
};

/**
 * Loose gravel in the chase view with a finely sampled, soft edge: the kit's 18-point patch turns into a
 * hard polygon once the camera is about 3 m from it. d = world distance, off = cm from the path centre.
 */
export const GravelPatch: React.FC<{v: ChaseView; d: number; off: number; len: number; rb: number; seed: number}> = ({v, d, off, len, rb, seed}) => {
  const G: GMap = (a, b) => chasePt(v, Math.max(v.dist + 100, a), b);
  if (d + len / 2 < v.dist + 110) return null;
  const ring = (k: number) =>
    Array.from({length: 96}, (_, i) => {
      const t = (i / 96) * Math.PI * 2;
      const r = k * (1 + 0.07 * Math.sin(t * 3 + seed) + 0.05 * Math.sin(t * 7 + seed * 2) + 0.03 * Math.sin(t * 17 + seed));
      return G(d + (len / 2) * r * Math.cos(t), off + rb * r * Math.sin(t));
    });
  return (
    <g>
      <path d={polyD(ring(1.08))} fill="#D8CBB2" opacity={0.4} />
      <path d={polyD(ring(0.94))} fill="#DDD1BA" opacity={0.6} />
      <GravelPaths d={gravelD(G, d - len * 0.52, d + len * 0.52, off - rb * 1.05, off + rb * 1.05, Math.round(len * 1.5), seed + 7, 1, 2.8, 0.5, {maxPx: 9})} />
    </g>
  );
};
