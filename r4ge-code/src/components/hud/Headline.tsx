import React from 'react';
import {COLORS, FONTS} from '../../brand/tokens';
import {EASE, hash, ramp} from '../../lib/anim';
import {InkBurst} from '../fx/InkBurst';
import {SAFE_CX, SAFE_W, SAFE_X0, inkText, fitSize} from './metrics';

/**
 * Slam headline lockup. Stacked uppercase lines in the headline face, each line fitted to the
 * safe width (poster-style justified stack, capped at `maxSize`). Lines slam in from "in front of
 * the camera" (scale 2.4 → 0.96, ease-in, 5 f) → spring settle, with a riso-style misregistered
 * red/blue ghost that decays and hard-snaps into register; an ink splat + halftone burst erupts
 * behind on the first hit.
 * frame: local, 0 = first line lands (entrance anticipation happens before 0).
 */
export const HEADLINE_STAGGER = 5;

export const Headline: React.FC<{
  frame: number;
  lines: string[];
  /** indices of lines drawn in R4GE red */
  highlight?: number[];
  /** vertical centre of the block (default 700) */
  y?: number;
  maxSize?: number;
  align?: 'center' | 'left';
  burst?: 'both' | 'splat' | 'dots' | 'none';
  burstColor?: string;
  /** frames between line slams (default 5) */
  stagger?: number;
  /** local frame at which the lockup exits (quick punch-out) */
  exitAt?: number;
  /** slight tilt of the whole lockup, deg */
  tilt?: number;
}> = ({
  frame,
  lines,
  highlight = [],
  y = 700,
  maxSize = 150,
  align = 'center',
  burst = 'both',
  burstColor = COLORS.red,
  stagger = HEADLINE_STAGGER,
  exitAt,
  tilt = -3,
}) => {
  const tracking = -0.01;
  const maxW = SAFE_W - 30;
  const sizes = lines.map((l) => fitSize(l.toUpperCase(), 'headline', maxW, maxSize, tracking));
  const lhs = sizes.map((s) => s * 1.06);
  const total = lhs.reduce((a, b) => a + b, 0);
  const exitK = exitAt === undefined ? 0 : ramp(frame, exitAt, exitAt + 6, EASE.in);
  if (exitK >= 1) return null;
  let acc = y - total / 2;
  const tops = lhs.map((h) => {
    const t = acc;
    acc += h;
    return t;
  });

  // block-level settle punch on each hit (element layer only, not the camera)
  let punch = 0;
  lines.forEach((_, i) => {
    const d = frame - i * stagger;
    if (d >= 0) punch += 0.035 * Math.exp(-d / 2.5) * (i === 0 ? 1.4 : 1);
  });

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        transform: `rotate(${tilt}deg) scale(${(1 + punch - exitK * 0.15).toFixed(4)})`,
        transformOrigin: `${SAFE_CX}px ${y}px`,
        opacity: 1 - exitK,
      }}
    >
      {burst !== 'none' && (
        <InkBurst frame={frame} cx={SAFE_CX} cy={y} r={Math.min(330, total * 0.62)} color={burstColor} dotColor={burstColor} mode={burst} dotsRest={0.35} seed={lines.length * 5 + 2} />
      )}
      {lines.map((line, i) => {
        const hitAt = i * stagger;
        const d = frame - hitAt;
        // anticipation: 5 frames hanging "in front of camera"
        if (d < -5) return null;
        const inK = ramp(d, -5, 0, EASE.in);
        const settle = d >= 0 ? 1 - 0.04 * Math.exp(-d / 3) * Math.cos(d * 0.9) : 0;
        const sc = d < 0 ? 2.4 + (0.96 - 2.4) * inK : settle;
        const blur = d < 0 ? (1 - inK) * 10 : 0;
        const op = d < 0 ? 0.25 + 0.75 * inK : 1;
        const fs = sizes[i];
        const hl = highlight.includes(i);
        // misregistration ghost: cos·exp, hard snap at +9 f
        const mis = d >= 0 && d < 9 ? Math.cos((2 * Math.PI * d) / 8) * Math.exp(-d / 6) : 0;
        const mx = mis * fs * 0.16;
        const my = mis * fs * 0.05;
        const jitter = d >= 0 && d < 3 ? hash(d + i * 7) * 4 : 0;
        const common: React.CSSProperties = {
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          fontFamily: FONTS.headline,
          fontStretch: FONTS.headlineStretch,
          fontWeight: 900,
          fontSize: fs,
          lineHeight: `${lhs[i]}px`,
          letterSpacing: `${tracking}em`,
          textTransform: 'uppercase',
          textAlign: align,
          whiteSpace: 'nowrap',
        };
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: SAFE_X0 + 15,
              width: maxW,
              top: tops[i],
              height: lhs[i],
              transform: `translate(${jitter.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`,
              transformOrigin: align === 'center' ? '50% 55%' : '0% 55%',
              filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined,
              opacity: op,
            }}
          >
            {Math.abs(mis) > 0.02 && (
              <>
                <div style={{...common, color: COLORS.red, transform: `translate(${mx}px, ${my}px)`, mixBlendMode: 'multiply', opacity: 0.9}}>{line}</div>
                <div style={{...common, color: COLORS.broBlue, transform: `translate(${-mx}px, ${-my}px)`, mixBlendMode: 'multiply', opacity: 0.9}}>{line}</div>
              </>
            )}
            <div
              style={{
                ...common,
                color: hl ? COLORS.red : COLORS.white,
                ...inkText(Math.max(6, fs * 0.075)),
                textShadow: `${(fs * 0.05).toFixed(1)}px ${(fs * 0.06).toFixed(1)}px 0 ${COLORS.ink}`,
              }}
            >
              {line}
            </div>
          </div>
        );
      })}
    </div>
  );
};
