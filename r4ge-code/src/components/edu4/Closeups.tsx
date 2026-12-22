import React from 'react';
import {LeverArt, PedalArt} from '../../episodes/ep03b/scenes/b_insets';
import type {RiderLook} from '../characters/looks';
import {C4} from './kit';

/** All close-ups draw in a ±100 box (use inside <Inset>). */

/** Small throttle dial: needle at OPEN (1) or CLOSED (0). */
export const ThrottleDial: React.FC<{open: number; x?: number; y?: number; r?: number}> = ({open, x = -54, y = -58, r = 25}) => {
  const a = -150 + 120 * (1 - open);
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={C4.ink} />
      <circle r={r - 4} fill="#3A3C41" />
      <path d={`M 0 0 L 0 ${-r + 6}`} transform={`rotate(${a + 90})`} stroke={open < 0.05 ? C4.good : C4.amber} strokeWidth={6} strokeLinecap="round" />
      <circle r={4.5} fill="#FFFFFF" />
    </g>
  );
};

/** Right hand: throttle rolls closed, then the fingers squeeze the front brake lever. */
export const BrakeLeverCloseup: React.FC<{look: RiderLook; throttle: number; reach: number; squeeze: number; hot?: boolean; dial?: boolean}> = ({look, throttle, reach, squeeze, hot, dial = true}) => (
  <g>
    <g transform={`translate(0 ${(-5 * throttle).toFixed(2)})`}>
      <LeverArt look={look} reach={reach} squeeze={squeeze} hot={hot} />
    </g>
    {dial ? <ThrottleDial open={throttle} /> : null}
  </g>
);

/** Left hand: clutch lever pulled to the grip (mirror of the brake side). */
export const ClutchLeverCloseup: React.FC<{look: RiderLook; reach: number; pull: number}> = ({look, reach, pull}) => (
  <g transform="scale(-1 1)">
    <LeverArt look={look} reach={reach} squeeze={pull} />
  </g>
);

/** Right boot on the rear brake pedal. */
export const RearBrakePedalCloseup: React.FC<{look: RiderLook; reach: number; press: number}> = (p) => <PedalArt {...p} />;
