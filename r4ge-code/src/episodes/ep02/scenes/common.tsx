import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CAPTAIN, CHAPRII, CREATOR, LATIF, NOMAD, PLAN, type RiderLook} from '../../../components/characters/looks';
import type {BikeVariant} from '../../../components/moto';
import {sceneFrame} from '../freeze';
import {B, type SceneKey} from '../timeline';

export {Cam, Place, FrameSvg, toPx} from '../../ep01/scenes/common';

/** Who rides what (fixed for the whole episode, matches EP02_CAST). */
export type Who = 'CAPTAIN' | 'LATIF' | 'CHAPRII' | 'CREATOR' | 'PLAN' | 'NOMAD';
export const LOOK: Record<Who, RiderLook> = {CAPTAIN, LATIF, CHAPRII, CREATOR, PLAN, NOMAD};
export const BIKE_OF: Record<Who, {variant: BikeVariant; livery?: string}> = {
  CAPTAIN: {variant: 'ronin'},
  LATIF: {variant: 'cb350rs'},
  CHAPRII: {variant: 'r15'},
  CREATOR: {variant: 'himalayan', livery: 'hanle-black'},
  PLAN: {variant: 'classic', livery: 'halcyon-green'},
  NOMAD: {variant: 'xpulse210'},
};

/** Scene-local frame with the intro-card freezes applied. */
export const useSF = (scene: SceneKey) => sceneFrame(scene, useCurrentFrame());

/** Local beat lookup: bt('latif','asleep') -> {from,len}; line ids may omit the e2_ prefix. */
export const bt = (scene: SceneKey, name: string) => {
  const b = B[scene][name] ?? B[scene][`e2_${name}`];
  if (!b) throw new Error(`No beat ${scene}.${name}`);
  return b;
};
export const btEnd = (scene: SceneKey, name: string) => bt(scene, name).from + bt(scene, name).len;

/** Hard cut helper: true while from <= f < to. */
export const within = (f: number, from: number, to: number) => f >= from && f < to;

/** White camera-flash frame (0..1). */
export const Flash: React.FC<{k: number; color?: string}> = ({k, color = '#FFFFFF'}) =>
  k <= 0 ? null : <AbsoluteFill style={{background: color, opacity: Math.min(1, k)}} />;

/** Blurred, dimmed copy of a set used behind full-frame to-camera inserts. */
export const Blurred: React.FC<{children: React.ReactNode; blur?: number; dim?: number}> = ({children, blur = 14, dim = 0.35}) => (
  <AbsoluteFill>
    <AbsoluteFill style={{filter: `blur(${blur}px)`, transform: 'scale(1.12)'}}>{children}</AbsoluteFill>
    <AbsoluteFill style={{background: `rgba(10,10,12,${dim})`}} />
  </AbsoluteFill>
);

/** Silences "unused" warnings for the frame hook in scenes that only use useSF. */
export const useGlobalFrame = useCurrentFrame;
