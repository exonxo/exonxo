import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {RiderFront, type ArmPose} from '../../../components/characters';
import {CAPTAIN, HUNTER, PLAN, type RiderLook} from '../../../components/characters/looks';
import {C4, T} from '../../../components/edu4/kit';
import {MotoRider, type BikeVariant} from '../../../components/moto';
import {Place} from '../../ep01/scenes/common';
import {B, SCENES, lWordOf, type SceneKey} from '../timeline';

export {Cam, Place, FrameSvg} from '../../ep01/scenes/common';
export {Focus, mix} from '../../ep08/scenes/common';

/** Ep10 cast: Newbie on the red Hunter, the Classic rider as his mentor. The Captain is heard, not seen. */
export type Who10 = 'HUNTER' | 'PLAN' | 'CAPTAIN';
export const LOOK10: Record<Who10, RiderLook> = {HUNTER, PLAN, CAPTAIN};
export const BIKE10: Record<Who10, {variant: BikeVariant; livery?: string}> = {HUNTER: {variant: 'hunter350'}, PLAN: {variant: 'classic', livery: 'halcyon-green'}, CAPTAIN: {variant: 'ronin'}};

export const useSF = () => useCurrentFrame();
/** A beat or a line of a scene, in the scene's LOCAL frames: bt('garage', 'doneT'), bt('garage', 'c02_tyres'). */
export const bt = (s: SceneKey, n: string) => {
  const b = B[s][n] ?? B[s][`e10_${n}`];
  if (!b) throw new Error(`No beat ${s}.${n}`);
  return {...b, end: b.from + b.len};
};
/** Local frame at which a word of a line starts: w('garage', 'c02_tyres', 'COLD'). */
export const w = (s: SceneKey, id: string, p: string, a = 0) => lWordOf(s, `e10_${id}`, p, a);

type RF = React.ComponentProps<typeof RiderFront>;
export type Act = {pose?: ArmPose; from?: ArmPose; k?: number; turn?: number; tilt?: number; pitch?: number; mood?: RF['mood']; emote?: RF['emote']; tic?: RF['tic']};
/** A standing rider at ground point (x, y), scale s (px per cm). Extra RiderFront props pass through `more`. */
export const Stander: React.FC<{who: Who10; f: number; x: number; y: number; s: number; a?: Act; flip?: boolean; more?: Partial<RF>}> = ({who, f, x, y, s, a = {}, flip, more}) => (
  <Place x={x} y={y} s={s} flip={flip}>
    <RiderFront look={LOOK10[who]} frame={f} pose={a.pose ?? 'idle'} poseFrom={a.from} poseMix={a.k} headTurn={a.turn ?? 0} headTilt={a.tilt ?? 0} headPitch={a.pitch ?? 0} mood={a.mood} emote={a.emote} tic={a.tic} {...more} />
  </Place>
);
/** A bike on its stand (no rider), or rolling with its rider when `ride` is set. */
export const Parked: React.FC<{who: Who10; f: number; x: number; y: number; s: number; ride?: {speed: number}; flip?: boolean}> = ({who, f, x, y, s, ride, flip}) => (
  <Place x={x} y={y} s={s} flip={flip}><MotoRider {...BIKE10[who]} look={ride ? LOOK10[who] : null} frame={f} speed={ride?.speed ?? 0} headlight={!!ride} /></Place>
);
/** Placeholder for a scene that is not drawn yet: its name, its local frame and the beat that is running. */
export const Stub: React.FC<{scene: SceneKey}> = ({scene}) => {
  const f = useCurrentFrame();
  const now = Object.entries(B[scene]).filter(([, b]) => f >= b.from && f < b.from + b.len).map(([n]) => n).join(' ');
  return (
    <AbsoluteFill style={{background: C4.paper}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <T x={540} y={820} t={scene.toUpperCase()} size={110} face="head" fill={C4.ink} rc="stub-a" />
        <T x={540} y={920} t={`${f} / ${SCENES[scene].dur}`} size={44} fill={C4.muted} rc="stub-b" />
        <T x={540} y={1000} t={now} size={40} fill={C4.red} maxW={900} rc="stub-c" />
      </svg>
    </AbsoluteFill>
  );
};
