import React from 'react';
import {useCurrentFrame} from 'remotion';
import {RiderFront, type ArmPose} from '../../../components/characters';
import type {RiderLook} from '../../../components/characters/looks';
import {MotoRider, type BikeVariant} from '../../../components/moto';
import {BIKE_OF, Cam, LOOK, Place, type Who} from '../../ep07/scenes/common';
import {CANCELLER, NEW_BIKE, PENDING, SCIENTIST} from '../cast';
import {B, lWordOf, type SceneKey} from '../timeline';

export {Cam, Place, FrameSvg, Flash, LOOK, BIKE_OF, type Who} from '../../ep07/scenes/common';
export type Who8 = Who | 'CANCELLER' | 'SCIENTIST' | 'PENDING';
export const LOOK8: Record<Who8, RiderLook> = {...LOOK, CANCELLER, SCIENTIST, PENDING};
export const BIKE8: Record<Who8, {variant: BikeVariant; livery?: string}> = {...BIKE_OF, CANCELLER: {variant: NEW_BIKE.CANCELLER}, SCIENTIST: {variant: NEW_BIKE.SCIENTIST}, PENDING: {variant: NEW_BIKE.PENDING}};
export const useSF = () => useCurrentFrame();
export const bt = (s: SceneKey, n: string) => {
  const b = B[s][n] ?? B[s][`e8_${n}`];
  if (!b) throw new Error(`No beat ${s}.${n}`);
  return {...b, end: b.from + b.len};
};
export const w = (s: SceneKey, id: string, p: string, a = 0) => lWordOf(s, `e8_${id}`, p, a);
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** Zoom so that the point (px, py) of the set lands on (cx, cy) of the frame, never showing the edge of the painted set. */
export const Focus: React.FC<{s: number; px: number; py: number; cx?: number; cy?: number; children: React.ReactNode}> = ({s, px, py, cx = 540, cy = 900, children}) => {
  const x = Math.max(1080 - (1080 - px) * s, Math.min(px * s, cx));
  const y = Math.max(1920 - (1920 - py) * s, Math.min(py * s, cy));
  return <Cam s={s} fx={px} fy={py} x={x - px} y={y - py}>{children}</Cam>;
};
export type Act = {pose?: ArmPose; from?: ArmPose; k?: number; turn?: number; tilt?: number; pitch?: number; mood?: 'happy' | 'worried' | 'angry' | 'proud' | 'neutral'; emote?: React.ComponentProps<typeof RiderFront>['emote']; tic?: boolean};
export const Stander: React.FC<{who: Who8; f: number; x: number; y: number; s: number; a?: Act}> = ({who, f, x, y, s, a = {}}) => (
  <Place x={x} y={y} s={s}>
    <RiderFront look={LOOK8[who]} frame={f} pose={a.pose ?? 'idle'} poseFrom={a.from} poseMix={a.k} headTurn={a.turn ?? 0} headTilt={a.tilt ?? 0} headPitch={a.pitch ?? 0} mood={a.mood as never} emote={a.emote} tic={a.tic} />
  </Place>
);
/** A bike on its stand (no rider), or rolling with its rider when `ride` is set. */
export const Parked: React.FC<{who: Who8; f: number; x: number; y: number; s: number; ride?: {speed: number}; flip?: boolean}> = ({who, f, x, y, s, ride, flip}) => (
  <Place x={x} y={y} s={s} flip={flip}><MotoRider {...BIKE8[who]} look={ride ? LOOK8[who] : null} frame={f} speed={ride?.speed ?? 0} headlight={!!ride} /></Place>
);
