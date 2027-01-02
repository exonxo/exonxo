import React from 'react';
import {useCurrentFrame} from 'remotion';
import {RiderFront, type ArmPose} from '../../../components/characters';
import {MotoRider} from '../../../components/moto';
import {Cam, Place} from '../../ep01/scenes/common';
import {BIKE9, LOOK9, type Who9} from '../cast';
import {B, lWordOf, type SceneKey} from '../timeline';

export {Cam, Place, FrameSvg} from '../../ep01/scenes/common';
export {Focus, mix} from '../../ep08/scenes/common';
export const useSF = () => useCurrentFrame();
export const bt = (s: SceneKey, n: string) => {
  const b = B[s][n] ?? B[s][`e9_${n}`];
  if (!b) throw new Error(`No beat ${s}.${n}`);
  return {...b, end: b.from + b.len};
};
export const w = (s: SceneKey, id: string, p: string, a = 0) => lWordOf(s, `e9_${id}`, p, a);

type RF = React.ComponentProps<typeof RiderFront>;
export type Act = {pose?: ArmPose; from?: ArmPose; k?: number; turn?: number; tilt?: number; pitch?: number; mood?: RF['mood']; emote?: RF['emote']; tic?: RF['tic']} & Partial<Pick<RF, never>>;
/** A standing rider at ground point (x, y), scale s. Extra RiderFront props (props in hand and so on) pass through `more`. */
export const Stander: React.FC<{who: Who9; f: number; x: number; y: number; s: number; a?: Act; flip?: boolean; more?: Partial<RF>}> = ({who, f, x, y, s, a = {}, flip, more}) => (
  <Place x={x} y={y} s={s} flip={flip}>
    <RiderFront look={LOOK9[who]} frame={f} pose={a.pose ?? 'idle'} poseFrom={a.from} poseMix={a.k} headTurn={a.turn ?? 0} headTilt={a.tilt ?? 0} headPitch={a.pitch ?? 0} mood={a.mood} emote={a.emote} tic={a.tic} {...more} />
  </Place>
);
/** A bike on its stand (no rider), or rolling with its rider when `ride` is set. */
export const Parked: React.FC<{who: Who9; f: number; x: number; y: number; s: number; ride?: {speed: number}; flip?: boolean}> = ({who, f, x, y, s, ride, flip}) => (
  <Place x={x} y={y} s={s} flip={flip}><MotoRider {...BIKE9[who]} look={ride ? LOOK9[who] : null} frame={f} speed={ride?.speed ?? 0} headlight={!!ride} /></Place>
);
export {Cam as Camera};
