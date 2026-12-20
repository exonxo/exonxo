import React from 'react';
import {COLORS} from '../../brand/tokens';

/**
 * Shared SVG <defs>: halftone dot patterns, gradients and filters used by every
 * character, bike and set. Render ONCE near the root of a composition.
 * Patterns use userSpaceOnUse so dot size is constant regardless of shape size.
 */
export const SvgDefs: React.FC = () => (
  <svg width={0} height={0} style={{position: 'absolute'}} aria-hidden>
    <defs>
      {/* PREMIUM PASS: former halftone dot patterns now render a smooth flat tone of similar value (ids kept for compatibility) */}
      <pattern id="ht-ink" width={3.2} height={3.2} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width={100} height={100} fill={COLORS.ink} opacity={0.33} />
      </pattern>
      <pattern id="ht-ink-lg" width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width={100} height={100} fill={COLORS.ink} opacity={0.21} />
      </pattern>
      <pattern id="ht-white" width={3.2} height={3.2} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width={100} height={100} fill={COLORS.white} opacity={0.3} />
      </pattern>
      <pattern id="ht-white-lg" width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width={100} height={100} fill={COLORS.white} opacity={0.132} />
      </pattern>
      <pattern id="ht-red-lg" width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width={100} height={100} fill={COLORS.red} opacity={0.3} />
      </pattern>
      <pattern id="ht-green-lg" width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width={100} height={100} fill={COLORS.green} opacity={0.3} />
      </pattern>
      <linearGradient id="visor-bro" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor={COLORS.visorBlue} />
        <stop offset="55%" stopColor={COLORS.visorPurple} />
        <stop offset="100%" stopColor="#FF5FD2" />
      </linearGradient>
      <linearGradient id="visor-dark" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#3A4250" />
        <stop offset="60%" stopColor="#0E1014" />
        <stop offset="100%" stopColor="#05060A" />
      </linearGradient>
      <linearGradient id="helmet-red" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FF4A3D" />
        <stop offset="100%" stopColor="#C4161C" />
      </linearGradient>
      <linearGradient id="chrome" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#F2F2F2" />
        <stop offset="50%" stopColor="#8E9399" />
        <stop offset="100%" stopColor="#D6D8DB" />
      </linearGradient>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#B7832A" />
        <stop offset="50%" stopColor="#F2C45A" />
        <stop offset="100%" stopColor="#B7832A" />
      </linearGradient>
      <radialGradient id="steam" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.85} />
        <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
      </radialGradient>
      <filter id="blur-x" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="6 0" />
      </filter>
      <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="8" />
      </filter>
    </defs>
  </svg>
);
