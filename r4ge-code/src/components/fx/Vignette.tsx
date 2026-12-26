import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS} from '../../brand/tokens';

/** Elliptical edge darkening. `inner` = fraction of the radius that stays clean. */
export const Vignette: React.FC<{strength?: number; inner?: number; color?: string}> = ({
  strength = 0.45,
  inner = 0.55,
  color = COLORS.ink,
}) => {
  const a = Math.round(Math.max(0, Math.min(1, strength)) * 255)
    .toString(16)
    .padStart(2, '0');
  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        background: `radial-gradient(ellipse 75% 62% at 50% 50%, transparent ${inner * 100}%, ${color}${a} 100%)`,
      }}
    />
  );
};
