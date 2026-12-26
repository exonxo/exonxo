import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS, VIDEO} from '../../brand/tokens';
import {SpeedLines} from './SpeedLines';

/**
 * Anime impact frame (recipe: 3 frames of hi-contrast negative + radial focus lines + red/cyan
 * split, frame 4 clean, then a 6 px exponentially decaying shake ~12 f).
 * A full-frame beat hit: use ≤ 3× in the whole film, and land the impact SFX on frame 0.
 *
 * With `children`: the content itself is inverted/split (best quality) and shaken afterwards.
 * Without children: overlay-only version (difference + saturation blend over whatever is below).
 */
export const IMPACT_LEN = 3;

/** Recovery shake after the impact frames (px). Apply to the camera layer if you don't pass children. */
export const impactShake = (frame: number) => {
  const s = frame - IMPACT_LEN;
  if (s < 0) return {x: 0, y: 0, r: 0};
  const env = 7 * Math.exp(-s / 2.2);
  if (env < 0.15) return {x: 0, y: 0, r: 0};
  return {x: env * 0.7 * Math.sin(s * 2.5 + 0.6), y: env * Math.cos(s * 2.9), r: env * 0.04 * Math.sin(s * 3.3 + 1.7)};
};

const NEG = 'invert(1) grayscale(1) contrast(1.45)';

const Lines: React.FC<{phase: number; cx: number; cy: number; inner: number}> = ({phase, cx, cy, inner}) => (
  <>
    <SpeedLines frame={phase} swap={1} type="radial" cx={cx} cy={cy} inner={inner} count={46} color={COLORS.white} thickness={1.4} seed={3} />
    <SpeedLines frame={phase} swap={1} type="radial" cx={cx} cy={cy} inner={inner * 1.25} count={22} color={COLORS.ink} thickness={1.1} seed={11} />
  </>
);

export const ImpactFrame: React.FC<{
  frame: number; // local, 0 = hit
  cx?: number;
  cy?: number;
  /** clean focus radius for the lines */
  inner?: number;
  children?: React.ReactNode;
  shake?: boolean;
}> = ({frame, cx = VIDEO.width / 2, cy = VIDEO.height / 2, inner = 300, children, shake = true}) => {
  const active = frame >= 0 && frame < IMPACT_LEN;
  const phase = frame;
  if (children === undefined) {
    if (!active) return null;
    return (
      <AbsoluteFill style={{pointerEvents: 'none'}}>
        <AbsoluteFill style={{background: COLORS.white, mixBlendMode: 'difference'}} />
        <AbsoluteFill style={{background: COLORS.grey, mixBlendMode: 'saturation'}} />
        <Lines phase={phase} cx={cx} cy={cy} inner={inner} />
      </AbsoluteFill>
    );
  }
  const s = shake ? impactShake(frame) : {x: 0, y: 0, r: 0};
  if (!active) {
    return (
      <AbsoluteFill style={{transform: `translate(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px) rotate(${s.r.toFixed(3)}deg)`}}>
        {children}
      </AbsoluteFill>
    );
  }
  const dy = phase % 2 === 0 ? 4 : -4;
  return (
    <AbsoluteFill style={{background: COLORS.ink, overflow: 'hidden'}}>
      <AbsoluteFill style={{filter: NEG}}>{children}</AbsoluteFill>
      {[
        {dx: -9, dy, tint: COLORS.red},
        {dx: 9, dy: -dy, tint: COLORS.visorBlue},
      ].map((c, i) => (
        <AbsoluteFill key={i} style={{mixBlendMode: 'screen', transform: `translate(${c.dx}px, ${c.dy}px)`, isolation: 'isolate', opacity: 0.85}}>
          <AbsoluteFill style={{filter: NEG}}>{children}</AbsoluteFill>
          <AbsoluteFill style={{background: c.tint, mixBlendMode: 'multiply'}} />
        </AbsoluteFill>
      ))}
      <Lines phase={phase} cx={cx} cy={cy} inner={inner} />
    </AbsoluteFill>
  );
};
