import React from 'react';
import {BIKE, BikePose, BikeVariant, bend} from '../../moto/geometry';
import {Motorcycle, suspensionBob} from '../../moto/Motorcycle';
import {RiderSide} from '../RiderSide';
import {RiderLook} from '../looks';
import type {RideActingProps} from '../v3ride/acting';
import type {RideEmote} from '../v3ride/RiderSideV3';

type V2 = [number, number];

export type MotoRiderAbsorbProps = {
  variant: BikeVariant;
  look: RiderLook;
  frame: number;
  /** the rider's pose in BIKE space (e.g. standing('himalayan', 0.5) or standingLocked(...)) */
  pose: BikePose;
  /** deg, + = nose down, about the mid-wheelbase ground point (bumpAbsorb().bikePitch) */
  bikePitch?: number;
  /** cm, + = up (bumpAbsorb().bikeLift) */
  bikeLift?: number;
  /** cm, + = body down: suspension compression (bumpAbsorb().compress) */
  compress?: number;
  /** cm, + = up: bounce applied to the rigid share (1 − absorb) of the rider (bumpAbsorb().jolt) */
  jolt?: number;
  /**
   * 0..1. 1 = knees + elbows soak the motion up: the rider's hips move a little, the torso and helmet
   * stay level and upright while the bike pitches / lifts under them (✓ standing).
   * 0 = rigid rider: the whole body is thrown with the bike, helmet jolts (✗ locked knees).
   */
  absorb?: number;
  speed?: number;
  headTilt?: number;
  livery?: string;
  headlight?: boolean;
  brakeLight?: boolean;
  indicator?: 'left' | 'right' | null;
  shadow?: boolean;
  /** ART-V3 rider acting (mood / gaze / dust / idle), see v3ride/acting */
  act?: RideActingProps;
  /** ART-V3: an emotion mark beside the helmet (follows the head as the bike pitches) */
  emote?: RideEmote;
};

/**
 * Bike + standing rider for the "knees and elbows absorb the terrain" demo. Same space and draw order as
 * MotoRider (cm, rear-axle origin, ground y = 0; far arm → bike → torso/head → near leg + arm).
 * Grips and pegs ride with the bike's pitch/lift; with `absorb` the rider's upper body is kept in world
 * space and the knees / elbows are re-solved with IK, so hands never leave the grips or feet the pegs.
 */
export const MotoRiderAbsorb: React.FC<MotoRiderAbsorbProps> = ({
  variant,
  look,
  frame,
  pose,
  bikePitch = 0,
  bikeLift = 0,
  compress = 0,
  jolt = 0,
  absorb = 1,
  speed = 0,
  headTilt = 0,
  livery,
  headlight = true,
  brakeLight = false,
  indicator = null,
  shadow = true,
  act,
  emote,
}) => {
  const spec = BIKE[variant];
  const bob = suspensionBob(variant, frame, speed) + compress;
  const cx = spec.wheelbase / 2;
  const th = (bikePitch * Math.PI) / 180;
  const c = Math.cos(th);
  const s = Math.sin(th);
  /** bike space → world (sprung mass: includes the bob) */
  const T = (p: V2, sprung = true): V2 => {
    const y = p[1] + (sprung ? bob : 0);
    const x0 = p[0] - cx;
    return [cx + x0 * c - y * s, x0 * s + y * c - bikeLift];
  };
  const a = Math.max(0, Math.min(1, absorb));
  const P = pose as {[K in keyof BikePose]: V2};
  const L = (p: V2, q: V2, k: number): V2 => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
  const d = (p: V2, q: V2) => Math.hypot(p[0] - q[0], p[1] - q[1]);

  // rigid (fully carried) pose; the upper body also takes the jolt (whiplash), hips only a little
  const up = (p: V2, k: number): V2 => [p[0], p[1] - jolt * k];
  const rigid = {
    hip: up(T(P.hip), 0.3),
    shoulder: up(T(P.shoulder), 0.8),
    head: up(T(P.head), 1),
    hand: T(P.hand),
    foot: T(P.foot),
  };
  // absorbing: hips take ~22 % of the peg motion, shoulders/helmet ~8 %, all stay upright
  const pegMove: V2 = [rigid.foot[0] - P.foot[0], rigid.foot[1] - P.foot[1]];
  const soft = (p: V2, k: number): V2 => [p[0] + pegMove[0] * k, p[1] + pegMove[1] * k];
  const hip = L(rigid.hip, soft(P.hip, 0.22), a);
  const shoulder = L(rigid.shoulder, soft(P.shoulder, 0.08), a);
  const head = L(rigid.head, soft(P.head, 0.08), a);
  const hand = rigid.hand;
  const foot = rigid.foot;
  const world: BikePose = {
    hip,
    shoulder,
    head,
    elbow: bend(shoulder, hand, d(P.shoulder, P.elbow), d(P.elbow, P.hand), 1),
    hand,
    knee: bend(hip, foot, d(P.hip, P.knee), d(P.knee, P.foot), -1),
    foot,
  };
  // a rigid rider's helmet pitches with the bike; an absorbing one stays level
  const tilt = headTilt + (1 - a) * (bikePitch - jolt * 1.6);
  const bikeT = `translate(0 ${-bikeLift}) rotate(${bikePitch} ${cx} 0)`;

  return (
    <g>
      {shadow ? <ellipse cx={cx} cy={0.4} rx={spec.length * 0.55 * (1 - bikeLift / 200)} ry={3.2} fill="#0D0D0D" opacity={0.22 * (1 - bikeLift / 60)} /> : null}
      <RiderSide look={look} pose={world} frame={frame} headTilt={tilt} part="far" {...act} />
      <g transform={bikeT}>
        <Motorcycle
          variant={variant}
          frame={frame}
          speed={speed}
          indicator={indicator}
          headlight={headlight}
          brakeLight={brakeLight}
          shadow={false}
          bob={bob}
          livery={livery}
        />
      </g>
      <RiderSide look={look} pose={world} frame={frame} headTilt={tilt} part="body" {...act} />
      <RiderSide look={look} pose={world} frame={frame} headTilt={tilt} part="near" {...act} emote={emote} />
    </g>
  );
};
