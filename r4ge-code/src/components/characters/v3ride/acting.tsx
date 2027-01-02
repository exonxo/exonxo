import React, {createContext, useContext} from 'react';
import {Mood, RiderLook} from '../looks';

/**
 * ART-V3 riding "acting" props. Helmets never come off and NO eyes are ever visible behind a visor
 * (client rule): a rider acts with helmet tilt / turn / nod, shoulders, elbows and spine only.
 *
 * Every riding view (RiderSide / MotoRider / MotoRiderAbsorb, RiderRear, MotoTopDown) accepts these as
 * optional props; when a scene draws the rider through a wrapper that does not forward them (MotoRider),
 * wrap it in <RideActing mood=… gaze=… dust=…> instead. Direct props win over the wrapper.
 * Looks WITHOUT `traits` ignore all of it and render exactly as before.
 */
export type RideActingProps = {
  /** body language (default look.traits.mood). Drives head nod, shoulders, spine and idle energy only. */
  mood?: Mood;
  /** where the helmet points: x −1..1 = yaw (+ = toward the rider's right), y −1..1 = pitch (+ = down).
   *  Side view shows the pitch (and a hint of the yaw), rear view and top-down show the yaw. */
  gaze?: [number, number];
  /** 0..1 dust on boots / lower legs (and a little on the jacket hem) after dirt riding */
  dust?: number;
  /** draw seat luggage that belongs to the character (Plan's tool roll on the Classic). Default true. */
  luggage?: boolean;
  /** 0..1: the rider is STOPPED (bike at a standstill, engine idling). Plays the character's standstill
   *  habit: Latif takes a hand off the bar and rests it on his thigh, Nomad lets a foot dangle off the peg.
   *  Default 0 (riding: both gloves on the grips, both boots on the pegs). Never raise it while moving. */
  stop?: number;
  /** 0..1 scale of the built-in idle motion (breathing, head bob, sway). Default 1; 0 = frozen. */
  idle?: number;
};

const Ctx = createContext<RideActingProps>({});

const clean = <T extends object>(o: T): Partial<T> => {
  const r: Partial<T> = {};
  (Object.keys(o) as (keyof T)[]).forEach((k) => {
    if (o[k] !== undefined) r[k] = o[k];
  });
  return r;
};

/** Provide acting props to every V3 riding view drawn inside (props given directly on a view win). */
export const RideActing: React.FC<RideActingProps & {children: React.ReactNode}> = ({children, ...p}) => {
  const up = useContext(Ctx);
  return <Ctx.Provider value={{...up, ...clean(p)}}>{children}</Ctx.Provider>;
};

/** Merge context + direct props (direct props win). */
export const useRideActing = (p: RideActingProps): RideActingProps => {
  const up = useContext(Ctx);
  return {...up, ...clean(p)};
};

/** Stable per-character seed (idle phase, reflection phase). */
export const lookSeed = (look: RiderLook) => {
  let s = 0;
  for (let i = 0; i < look.id.length; i++) s = (s * 31 + look.id.charCodeAt(i)) % 9973;
  return s % 97;
};

/** What a mood does to the body on the bike (all small: riding must never look unsafe). */
export type MoodBody = {
  /** helmet nod, deg (+ = down) */
  nod: number;
  /** shoulders up, cm */
  shrug: number;
  /** torso lean, deg (+ = forward) */
  lean: number;
  /** extra spine slump 0..1 */
  slump: number;
  /** elbow bend bias (shoulder→grip reach ratio, − = more bent / tucked) */
  elbow: number;
  /** idle energy multiplier */
  energy: number;
  /** vertical bounce amplitude, cm */
  bounce: number;
};

export const MOOD_BODY: Record<Mood, MoodBody> = {
  neutral: {nod: 0, shrug: 0, lean: 0, slump: 0, elbow: 0, energy: 1, bounce: 0},
  happy: {nod: -2.5, shrug: 0.4, lean: 0.5, slump: 0, elbow: 0, energy: 1.3, bounce: 0.55},
  worried: {nod: 4.5, shrug: 1.8, lean: 1.5, slump: 0.1, elbow: 0.02, energy: 0.8, bounce: 0},
  deadpan: {nod: 0, shrug: 0, lean: 0, slump: 0, elbow: 0, energy: 0.2, bounce: 0},
  surprised: {nod: -5, shrug: 2.2, lean: -2.5, slump: 0, elbow: 0.03, energy: 0.6, bounce: 0},
  proud: {nod: -6, shrug: 0.6, lean: -2.5, slump: -0.15, elbow: 0, energy: 1, bounce: 0.2},
  sleepy: {nod: 9, shrug: -0.8, lean: 1.5, slump: 0.3, elbow: 0, energy: 0.6, bounce: 0},
  focused: {nod: 2, shrug: 0.4, lean: 3, slump: 0, elbow: -0.02, energy: 0.35, bounce: 0},
};

/** Mood offsets RELATIVE to the character's own default mood (so the default pose is the bible pose). */
export const moodDelta = (look: RiderLook, mood?: Mood): MoodBody => {
  const base = MOOD_BODY[look.traits?.mood ?? 'neutral'];
  const m = MOOD_BODY[mood ?? look.traits?.mood ?? 'neutral'];
  return {
    nod: m.nod - base.nod,
    shrug: m.shrug - base.shrug,
    lean: m.lean - base.lean,
    slump: m.slump - base.slump,
    elbow: m.elbow - base.elbow,
    energy: m.energy,
    bounce: m.bounce,
  };
};
