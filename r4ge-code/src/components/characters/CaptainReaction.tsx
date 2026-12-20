import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS, FONTS} from '../../brand/tokens';
import {EASE, ramp} from '../../lib/anim';
import {CAPTAIN} from './looks';
import {ArmPose, RiderFront} from './RiderFront';

type Props = {
  frame: number;
  duration: number;
  tiltAt?: number;
  background?: 'dark' | 'paper';
  caption?: string;
  /** extra: arm pose for the bust (default 'idle' — the deadpan stare; 'crossed' also works) */
  pose?: ArmPose;
};

/**
 * Full-frame Captain reaction bust: dead-centre stare into camera, very slow push-in,
 * one deliberate helmet tilt at `tiltAt` with a tiny shoulder settle. Awkward silence = comedy.
 */
export const CaptainReaction: React.FC<Props> = ({frame, duration, tiltAt, background = 'dark', caption, pose = 'idle'}) => {
  const dark = background === 'dark';
  const push = ramp(frame, 0, Math.max(1, duration), (t) => t); // linear = steady creep
  const k = 16.4 * (1 + 0.085 * push);
  // deliberate tilt: slow lean in, tiny overshoot settle
  const tt = tiltAt === undefined ? 0 : ramp(frame, tiltAt, tiltAt + 11, EASE.inOut);
  const settle = tiltAt === undefined ? 0 : Math.sin(Math.PI * Math.max(0, Math.min(1, (frame - tiltAt - 3) / 14)));
  const headTilt = 7 * tt;
  const shrug = 0.16 * settle;
  // helmet centre lands slightly above frame centre
  const cx = 540;
  const cy = 780 - 10 * push;
  const capIn = caption ? ramp(frame, 6, 14, EASE.out) : 0;

  return (
    <AbsoluteFill style={{background: dark ? COLORS.bg : COLORS.paper, overflow: 'hidden'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <radialGradient id="cr-glow" cx="0.78" cy="0.36" r="0.6">
            <stop offset="0%" stopColor={COLORS.red} stopOpacity={dark ? 0.34 : 0.12} />
            <stop offset="55%" stopColor={COLORS.red} stopOpacity={dark ? 0.08 : 0.03} />
            <stop offset="100%" stopColor={COLORS.red} stopOpacity={0} />
          </radialGradient>
          <radialGradient id="cr-vig" cx="0.5" cy="0.45" r="0.75">
            <stop offset="45%" stopColor="#fff" stopOpacity={0} />
            <stop offset="100%" stopColor="#fff" stopOpacity={1} />
          </radialGradient>
          <mask id="cr-vig-mask">
            <rect width={1080} height={1920} fill="url(#cr-vig)" />
          </mask>
        </defs>
        <rect width={1080} height={1920} fill="url(#cr-glow)" />
        {/* halftone vignette */}
        <rect width={1080} height={1920} fill={dark ? 'url(#ht-red-lg)' : 'url(#ht-ink-lg)'} mask="url(#cr-vig-mask)" opacity={dark ? 0.55 : 0.7} />
        {dark && <rect width={1080} height={1920} fill="url(#ht-white-lg)" mask="url(#cr-vig-mask)" opacity={0.35} />}
        {/* floor-less bust */}
        <g transform={`translate(${cx} ${cy}) scale(${k}) translate(0 164)`}>
          <RiderFront
            look={CAPTAIN}
            frame={frame}
            pose={pose}
            headTilt={headTilt}
            shrug={shrug}
            lighting={dark ? 'rim-red' : 'day'}
            rimKey={0.82}
          />
        </g>
        {/* edge darkening so the bust sits in the frame */}
        <rect width={1080} height={1920} fill={dark ? COLORS.bg : COLORS.paperShade} mask="url(#cr-vig-mask)" opacity={dark ? 0.55 : 0.35} />
        {caption && (
          <g transform={`translate(${780} ${400}) scale(${0.9 + 0.1 * capIn})`} opacity={capIn}>
            <rect x={-70} y={-40} width={140} height={72} rx={10} fill={dark ? '#1A1A1A' : COLORS.ink} stroke={COLORS.red} strokeWidth={3} />
            <text x={0} y={12} textAnchor="middle" fontFamily={FONTS.mono} fontWeight={800} fontSize={46} fill={COLORS.white}>
              {caption}
            </text>
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
