import React from 'react';
import {useSafeId} from '../moto/ink';
import {Model} from '../moto/views/Model';
import {R15_AXIS, r15Parts} from '../moto/views/r153d';
import {Cam, P3, V, smoothClosed} from './cam';

/**
 * Chaprii's R15-V4-style faired 155 (mostly black, R15-blue accents, ONE generic green three-slash claw)
 * seen from behind through a `Cam` (cam.ts world: cm, origin = rear-tyre contact patch, z forward, +x = rider's right).
 * v4: drawn from the solid model in moto/views/r153d.tsx (one bike for every angle).
 * Same layering contract as RoninRear so RiderRear can interleave the rider:
 *   R15Far part 'front' – front wheel, gold USD fork, upper fairing, screen, fairing mirrors, clip-ons
 *   R15Far part 'mid'   – side fairings (claw on the left), tank, right muffler, right swingarm arm
 *   R15Far part 'rear'  – rear wheel, left alloy swingarm + chain, rider seat
 *   R15Near             – high split tail, LED tail lamp, tail tidy, indicators, blank plate (after the rider)
 * Side-view landmarks (bikes/R15.tsx) are reused as world z / y. No badges, no maker or sponsor marks; blank plate.
 */
/** world point of the LED tail lamp (for riderRearAnchors) */
export const R15_TAIL_LAMP: P3 = [0, -97.6, -23];

export type R15RearProps = {c: Cam; brake?: boolean; bob?: number; /** paint scheme: 'greypink' | 'pink' = the custom R15 (default: the black bike) */ livery?: string};

/** Everything farther from the viewer than the rider's back (draw BEFORE the rider). */
export const R15Far: React.FC<R15RearProps & {part: 'front' | 'mid' | 'rear'}> = ({c, part, bob = 0, livery}) => (
  <Model cam={c} parts={r15Parts({headlight: false, livery})} axis={R15_AXIS} pose={{bob}} seg={part} uid={useSafeId()} />
);

/** High split tail + tail tidy in front of the rider (draw AFTER the rider's body, BEFORE the signalling arm). */
export const R15Near: React.FC<R15RearProps> = ({c, brake = false, bob = 0, livery}) => (
  <Model cam={c} parts={r15Parts({headlight: false, brake, livery})} axis={R15_AXIS} pose={{bob}} seg="near" uid={useSafeId()} />
);

/** Flat ground shadow under the bike (no blur). */
export const R15Shadow: React.FC<{c: Cam; o?: number}> = ({c, o = 0.2}) => {
  const pts: V[] = [];
  for (let i = 0; i < 40; i++) {
    const t = (i / 40) * Math.PI * 2;
    pts.push(c.p([-4 + 22 * Math.cos(t), 0, 62 + 82 * Math.sin(t)]));
  }
  return <path d={smoothClosed(pts)} fill="#000" opacity={o} />;
};
