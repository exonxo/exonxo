import React from 'react';
import {INK, LD, LW, useSafeId} from '../moto/ink';
import {Model} from '../moto/views/Model';
import {RONIN_AXIS, roninParts} from '../moto/views/ronin3d';
import {Cam, P3, V, f2, hull, poly, smoothClosed} from './cam';

/**
 * The Captain's Ronin (FULL BLACK) seen from behind through a `Cam` (see cam.ts for world axes: cm, origin = rear-tyre
 * contact patch, z forward). v4: drawn from the solid model in moto/views/ronin3d.tsx, so the rear is the same bike as
 * the front and three-quarter views. Split into layers so the rider can be interleaved:
 *   RoninFar   – 'front' (wheel, fork, lamp, bar, mirrors), 'mid' (tank, engine, guard), 'rear' (wheel, can, seat)
 *   RoninNear  – rear end in front of the rider's seat (tail, tail lamp, luggage plate, backrest, indicators, blank plate)
 * Vol / Face / Tube3 / Ln are the simple projected shapes ClassicRear still uses.
 */
export const BLACK = '#1D1E21';
export const BLACK_SH = '#0A0A0B';

const st = {stroke: INK, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

/** projected convex volume */
export const Vol: React.FC<{c: Cam; pts: P3[]; fill: string; w?: number; o?: number}> = ({c, pts, fill, w = LW, o}) => (
  <path d={poly(hull(pts.map(c.p)))} fill={fill} {...st} strokeWidth={w} opacity={o} />
);
/** projected planar face */
export const Face: React.FC<{c: Cam; pts: P3[]; fill: string; w?: number; smooth?: boolean; o?: number}> = ({c, pts, fill, w = LD, smooth, o}) => {
  const q = pts.map(c.p);
  return <path d={smooth ? smoothClosed(q) : poly(q)} fill={fill} {...st} strokeWidth={w} opacity={o} />;
};
/** projected round tube between two 3D points */
export const Tube3: React.FC<{c: Cam; a: P3; b: P3; w: number; fill: string; line?: number}> = ({c, a, b, w, fill, line = LD}) => {
  const A = c.p(a);
  const B = c.p(b);
  return (
    <g>
      <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={INK} strokeWidth={w + line * 2} strokeLinecap="round" />
      <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={fill} strokeWidth={w} strokeLinecap="round" />
    </g>
  );
};
export const Ln: React.FC<{c: Cam; pts: P3[]; col?: string; w?: number; o?: number}> = ({c, pts, col = INK, w = LD, o}) => (
  <path d={`M${pts.map((p) => f2(c.p(p))).join(' L')}`} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />
);

export type RoninRearProps = {c: Cam; brake?: boolean; bob?: number};

/** Everything that sits farther from the viewer than the rider's back (draw BEFORE the rider). */
export const RoninFar: React.FC<RoninRearProps & {part: 'front' | 'mid' | 'rear'}> = ({c, part, bob = 0}) => (
  <Model cam={c} parts={roninParts({headlight: false})} axis={RONIN_AXIS} pose={{bob}} seg={part} uid={useSafeId()} />
);

/** Rear end in front of the rider (draw AFTER the rider's body, BEFORE the signalling arm). */
export const RoninNear: React.FC<RoninRearProps> = ({c, brake = false, bob = 0}) => (
  <Model cam={c} parts={roninParts({headlight: false, brake})} axis={RONIN_AXIS} pose={{bob}} seg="near" uid={useSafeId()} />
);

/** Flat ground shadow under the bike (no blur). */
export const RoninShadow: React.FC<{c: Cam; o?: number}> = ({c, o = 0.2}) => {
  const pts: V[] = [];
  for (let i = 0; i < 40; i++) {
    const t = (i / 40) * Math.PI * 2;
    pts.push(c.p([-6 + 24 * Math.cos(t), 0, 62 + 84 * Math.sin(t)]));
  }
  return <path d={smoothClosed(pts)} fill="#000" opacity={o} />;
};
