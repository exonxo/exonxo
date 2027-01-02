import React, {useId} from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS, FONTS} from '../../brand/tokens';
import {EASE, ramp} from '../../lib/anim';
import {CAPTAIN, RiderLook} from './looks';
import {ArmPose, RiderFront, frontAnchors} from './RiderFront';
import {Mood} from './looks';
import {EmoteKind} from './v3/Emote';
import {cleanId} from './parts/geom';

export type ToCameraVariant = 'deadpan' | 'done' | 'exhausted';

type Props = {
  /** local frame (0 = cut to the bust) */
  frame: number;
  /** shot length in frames (drives the push-in) */
  duration: number;
  variant?: ToCameraVariant;
  /** 'dark' (red-rim stage), 'paper' (light), 'transparent' (nothing behind: put a blurred scene under it) */
  background?: 'dark' | 'paper' | 'transparent';
  /** default CAPTAIN (any look works: e.g. another rider breaking the 4th wall) */
  look?: RiderLook;
  /** override the arm pose (defaults: deadpan 'crossed', done 'handsOnHips', exhausted 'slump') */
  pose?: ArmPose;
  /** deadpan: frame of the tiny helmet tilt (default 40% of duration) */
  tiltAt?: number;
  /** done: side the helmet turns in from (+1 = looking at the viewer's right, −1 = left). Default +1 */
  turnFrom?: 1 | -1;
  /** done: frame the slow turn starts (default 4) — it takes 20 frames */
  turnAt?: number;
  /** done: frame of the small head shake (default turnAt + 34) */
  shakeAt?: number;
  /** exhausted: frame the drooped helmet lifts to the camera (default 8) */
  liftAt?: number;
  /** optional small mono chip (like CaptainReaction) */
  caption?: string;
  /** push-in amount (default 0.085 = +8.5 % over the shot) */
  push?: number;
  /** ART-V3: one emotion mark beside the helmet (`at` = local frame it pops in). See v3/Emote.tsx */
  emote?: {kind: EmoteKind; at: number; dur?: number; side?: -1 | 0 | 1; size?: number};
  /** ART-V3: mood body language on top of the variant's own acting (default: none, the variant is the acting) */
  mood?: Mood;
};

/**
 * Full-frame 4th-wall bust: the rider looks straight down the lens. Silence + tiny moves = the joke.
 *  - deadpan:   arms crossed, slow push-in, one tiny helmet tilt.
 *  - done:      helmet SLOWLY turns from the side to the camera, holds, then a small "no" shake.
 *  - exhausted: slumped, helmet drooped; it lifts to the camera, then one heavy sigh (shoulders up, collapse).
 */
export const CaptainToCamera: React.FC<Props> = ({
  frame,
  duration,
  variant = 'deadpan',
  background = 'dark',
  look = CAPTAIN,
  pose,
  tiltAt,
  turnFrom = 1,
  turnAt = 4,
  shakeAt,
  liftAt = 8,
  caption,
  push = 0.085,
  emote,
  mood,
}) => {
  const uid = cleanId(useId());
  const dark = background === 'dark';
  const clear = background === 'transparent';
  const p = ramp(frame, 0, Math.max(1, duration), (t) => t);
  const k = 16.4 * (1 + push * p);
  let headTilt = 0;
  let headTurn = 0;
  let headPitch = 0;
  let shrug = 0;
  let armPose: ArmPose = pose ?? 'crossed';

  if (variant === 'deadpan') {
    const at = tiltAt ?? Math.round(duration * 0.4);
    const tt = ramp(frame, at, at + 11, EASE.inOut);
    const settle = Math.sin(Math.PI * Math.max(0, Math.min(1, (frame - at - 3) / 14)));
    headTilt = 6.5 * tt;
    shrug = 0.14 * settle;
  } else if (variant === 'done') {
    armPose = pose ?? 'handsOnHips';
    const turn = ramp(frame, turnAt, turnAt + 20, EASE.inOut);
    headTurn = turnFrom * 0.9 * (1 - turn);
    headTilt = turnFrom * 4 * (1 - turn) + 2 * turn;
    const sAt = shakeAt ?? turnAt + 34;
    const st = frame - sAt;
    if (st >= 0 && st < 22) headTurn += 0.2 * Math.sin((st / 22) * Math.PI * 4) * (1 - st / 22);
    shrug = 0.12 * Math.sin(Math.PI * Math.max(0, Math.min(1, (frame - sAt - 18) / 16)));
  } else {
    armPose = pose ?? 'slump';
    // the slump pose has its own droop; lift the helmet to look at the lens, then one heavy sigh
    const lift = ramp(frame, liftAt, liftAt + 16, EASE.inOut);
    headPitch = -0.6 * lift;
    const sAt = liftAt + 30;
    const s1 = ramp(frame, sAt, sAt + 14, EASE.inOut);
    const s2 = ramp(frame, sAt + 18, sAt + 34, EASE.in);
    shrug = 0.8 * s1 - 0.85 * s2;
    headPitch += 0.18 * s2;
    headTilt = -2 * lift;
  }

  const cx = 540;
  // frame on THIS rider's helmet: V3 riders differ in height and carry their head differently
  const head = frontAnchors(look).head;
  // the slump sits ~9 cm lower: re-frame so the helmet stays at the same height
  const cy = 780 - 10 * p - (variant === 'exhausted' ? 9 * k : 0);
  const capIn = caption ? ramp(frame, 6, 14, EASE.out) : 0;

  return (
    <AbsoluteFill style={{background: clear ? 'transparent' : dark ? COLORS.bg : COLORS.paper, overflow: 'hidden'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <radialGradient id={`${uid}-glow`} cx="0.78" cy="0.36" r="0.6">
            <stop offset="0%" stopColor={COLORS.red} stopOpacity={dark ? 0.34 : 0.1} />
            <stop offset="55%" stopColor={COLORS.red} stopOpacity={dark ? 0.08 : 0.03} />
            <stop offset="100%" stopColor={COLORS.red} stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`${uid}-vig`} cx="0.5" cy="0.45" r="0.75">
            <stop offset="45%" stopColor="#fff" stopOpacity={0} />
            <stop offset="100%" stopColor="#fff" stopOpacity={1} />
          </radialGradient>
          <mask id={`${uid}-vm`}>
            <rect width={1080} height={1920} fill={`url(#${uid}-vig)`} />
          </mask>
        </defs>
        {!clear && <rect width={1080} height={1920} fill={`url(#${uid}-glow)`} />}
        <g transform={`translate(${cx} ${cy}) scale(${k}) translate(${-head[0]} ${-head[1]})`}>
          <RiderFront
            look={look}
            frame={frame}
            pose={armPose}
            headTilt={headTilt}
            headTurn={headTurn}
            headPitch={headPitch}
            shrug={shrug}
            lighting={dark ? 'rim-red' : 'day'}
            rimKey={0.82}
            tic={false}
            mood={mood}
            emote={emote ? {size: 0.62, ...emote} : undefined}
          />
        </g>
        {!clear && <rect width={1080} height={1920} fill={dark ? COLORS.bg : COLORS.paperShade} mask={`url(#${uid}-vm)`} opacity={dark ? 0.55 : 0.35} />}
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
