import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Callout, Kind} from './common';

/**
 * A technique label ON the body part it names: anchor dot pops on the knee/elbow/visor at `at`, the
 * leader line draws to `label` (5–13 f), then the chip opens AWAY from the anchor (green + ✓ for
 * 'good', red + ✗ for 'bad', off-white for 'neutral'); the ✓/✗ lands at at+14 (Foley there).
 * All coordinates are FRAME px (1080×1920). Keep `label` inside x 72..1008, y 250..1300.
 *
 * Example: <TechniqueLabel frame={f} at={30} anchor={[612, 890]} label={[760, 820]} text="BENT KNEES" kind="good" />
 */
export const TechniqueLabel: React.FC<{
  frame: number;
  at?: number;
  exitAt?: number;
  anchor: [number, number];
  label: [number, number];
  text: string;
  kind?: Kind;
  size?: number;
  side?: 'left' | 'right';
  rc?: string;
}> = ({frame, at = 0, exitAt, anchor, label, text, kind = 'neutral', size = 40, side, rc}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <Callout frame={frame} at={at} exitAt={exitAt} anchor={anchor} label={label} text={text} kind={kind} size={size} side={side} rc={rc ?? `tech-${text.toLowerCase().replace(/[^a-z]+/g, '-')}`} />
  </AbsoluteFill>
);
