import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CAPTAIN, CHAPRII, CREATOR, HUNTER, LATIF, PLAN, type RiderLook} from '../../../components/characters/looks';
import {riderAnchors, type ChaseWho, type GroupRiderDef, type RoadCam} from '../../../components/corner/road';
import {C4, Pill, T, faceWidth} from '../../../components/edu4/kit';
import type {BikeVariant} from '../../../components/moto';
import {sampleOf, type GroupRider} from '../group';
import {B, lWordOf, type SceneKey} from '../timeline';

export {Cam, Place, FrameSvg} from '../../ep01/scenes/common';
export type Who = Exclude<ChaseWho, 'PRIYA' | 'GUEST'>;
export const LOOK: Record<Who, RiderLook> = {CAPTAIN, LATIF, CHAPRII, CREATOR, PLAN, HUNTER};
export const BIKE_OF: Record<Who, {variant: BikeVariant; livery?: string}> = {
  CAPTAIN: {variant: 'ronin'}, LATIF: {variant: 'cb350rs'}, CHAPRII: {variant: 'r15'},
  CREATOR: {variant: 'himalayan', livery: 'hanle-black'}, PLAN: {variant: 'classic', livery: 'halcyon-green'}, HUNTER: {variant: 'hunter350'},
};
export const NAME: Record<Who, string> = {CAPTAIN: 'CAPTAIN', LATIF: 'LATE LATIF', CHAPRII: 'R15', CREATOR: 'CREATOR', PLAN: 'CLASSIC', HUNTER: 'NEWBIE'};
export const useSF = () => useCurrentFrame();
export const bt = (s: SceneKey, n: string) => {
  const b = B[s][n] ?? B[s][`e7_${n}`];
  if (!b) throw new Error(`No beat ${s}.${n}`);
  return {...b, end: b.from + b.len};
};
export const w = (s: SceneKey, id: string, p: string, a = 0) => lWordOf(s, `e7_${id}`, p, a);
export const Flash: React.FC<{k: number; color?: string}> = ({k, color = '#FFFFFF'}) => (k <= 0 ? null : <AbsoluteFill style={{background: color, opacity: Math.min(1, k)}} />);

/** the group at one frame of its ride */
export const ridersAt = (g: GroupRider[], clock: number): GroupRiderDef[] => g.map((r) => ({who: r.who, sample: sampleOf(r, clock)}));
export const headOf = (g: GroupRider[], who: ChaseWho, clock: number, cam: RoadCam) => riderAnchors(who, sampleOf(g.find((r) => r.who === who)!, clock), cam);

/** Label pinned above a rider's helmet with a short stem. */
export const Pin: React.FC<{p: {x: number; y: number; visible?: boolean}; t: string; k?: number; size?: number; bg?: string; fg?: string; dx?: number; dy?: number; rc: string}> = ({p, t, k = 1, size = 34, bg = C4.ink, fg, dx = 0, dy = -74, rc}) => {
  if (k <= 0.01 || p.visible === false) return null;
  const half = (faceWidth(t, 'head', size) + size * 1.1) / 2 + 60; // the whole label stays inside the frame
  const x = Math.max(half, Math.min(1080 - half, p.x + dx));
  return (<g>
    <path d={`M ${x} ${p.y + dy} L ${p.x} ${p.y - 6}`} stroke={bg} strokeWidth={5} opacity={Math.min(1, k)} />
    <Pill x={x} y={p.y + dy} t={t} size={size} face="head" bg={bg} fg={fg} k={Math.min(1, k)} rc={rc} />
  </g>);
};
/** "INTERCOM" marker with a live level, top left under the safe line */
export const Intercom: React.FC<{who: string; f: number; k?: number}> = ({who, f, k = 1}) => (k <= 0.01 ? null : (
  <g transform="translate(72 262)" opacity={Math.min(1, k)}>
    <rect width={470} height={76} rx={16} fill="rgba(13,13,13,0.9)" />
    {[0, 1, 2, 3].map((i) => { const h = 12 + 30 * Math.abs(Math.sin(f * 0.55 + i * 1.7)); return <rect key={i} x={24 + i * 15} y={38 - h / 2} width={9} height={h} rx={4} fill={C4.red} />; })}
    <T x={98} y={52} t={`INTERCOM: ${who}`} size={34} anchor="start" maxW={350} fill="#FFFFFF" rc="ic" />
  </g>
));
export const Note: React.FC<{t: string; k: number; y?: number}> = ({t, k, y = 1562}) => (k <= 0.01 ? null : (
  <g opacity={Math.min(1, k)}><rect x={110} y={y - 38} width={860} height={56} rx={12} fill="rgba(13,13,13,0.82)" /><T x={540} y={y} t={t} size={30} fill="#FFFFFF" maxW={820} rc="note" /></g>
));
