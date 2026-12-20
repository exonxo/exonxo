import React, {useId} from 'react';
import {Easing, interpolate} from 'remotion';
import {COLORS, FONTS} from '../../brand/tokens';
import {CAPTAIN, RiderLook} from '../characters/looks';
import {cleanId} from '../characters/parts/geom';
import {GloveHand, GlovePose} from './GloveHand';
import type {SignalPose} from './RiderRear';

/**
 * The four group-riding hand signals R4GE teaches, in order: 1–3 follow MSF, 4 is the R4GE crew's STOP
 * (fist up in an L) rather than MSF's arm-down stop. `pose` = GloveHand inset, `rider` = RiderRear pose.
 */
export const HAND_SIGNALS: {index: number; label: string; pose: GlovePose; rider: SignalPose; caption: string}[] = [
  {index: 1, label: 'SINGLE FILE', pose: 'indexUp', rider: 'singleFile', caption: 'Left arm up · index finger'},
  {index: 2, label: 'STAGGERED', pose: 'twoUp', rider: 'staggered', caption: 'Left arm up · two fingers'},
  {index: 3, label: 'SLOW DOWN', pose: 'palmDown', rider: 'slowDown', caption: 'Arm out · palm down · swing'},
  {index: 4, label: 'STOP', pose: 'fistUp', rider: 'stopFist', caption: 'Arm up in an L · closed fist'},
];

export type HandSignalCardProps = {
  /** 1–4, shown as "01"… in the badge */
  index: number;
  /** e.g. "SINGLE FILE" (set in FONTS.headline, stretched) */
  label: string;
  pose: GlovePose;
  /** frames since this card's entrance started (entrance takes ~10 frames; negative = not yet visible) */
  frame: number;
  /** px, default 400. Origin = top-left corner of the card. */
  width?: number;
  /** height / width, default 1.08 (four 405-px cards fit 2×2 inside x 70–920, y 260–1150) */
  aspect?: number;
  /** optional small line under the label (FONTS.body) */
  caption?: string;
  /** badge / active-border colour. Default COLORS.red. */
  accent?: string;
  /** idle = neutral border, active = accent border, done = green check (COLORS.green) */
  state?: 'idle' | 'active' | 'done';
  /** gentle loop on the slow-down glove (pat downward). Default true. */
  animateHand?: boolean;
  look?: RiderLook;
};

const CARD = '#141415';
const EDGE = '#2C2C30';
const INSET = '#D5D7DA';

/**
 * Instructional panel: number badge + label header, glove close-up, optional caption. Returns a <g>; place it with a translate.
 * Calm entrance: fade + 18 px rise over 10 frames, badge and glove follow 2–4 frames later.
 */
export const HandSignalCard: React.FC<HandSignalCardProps> = ({
  index,
  label,
  pose,
  frame,
  width = 400,
  aspect = 1.08,
  caption,
  accent = COLORS.red,
  state = 'idle',
  animateHand = true,
  look = CAPTAIN,
}) => {
  const uid = cleanId(useId());
  const W = width;
  const H = Math.round(W * aspect);
  const u = W / 400; // layout unit
  const ease = Easing.out(Easing.cubic);
  const k = (a: number, b: number) => interpolate(frame, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const inT = k(0, 10);
  const badgeT = k(2, 11);
  const handT = k(4, 13);
  if (frame < 0) return null;

  const pad = 20 * u;
  const top = 84 * u; // header row (badge + label)
  const foot = caption ? 52 * u : pad;
  const inset = {x: pad, y: top, w: W - pad * 2, h: H - top - foot};
  const done = state === 'done';
  const border = state === 'active' ? accent : done ? COLORS.green : EDGE;
  // slow-down loop: the glove pats downward (quick down, slower return), pivoting at the wrist side
  const per = 24;
  const ph = (((frame % per) + per) % per) / per;
  const e = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, x)));
  const pat = pose === 'palmDown' && animateHand ? (ph < 0.42 ? e(ph / 0.42) : 1 - e((ph - 0.42) / 0.58)) : 0;
  const handSize = Math.min(inset.w, inset.h) * 1.12;
  const hx = inset.x + inset.w / 2;
  const hy = inset.y + inset.h / 2;

  return (
    <g opacity={inT} transform={`translate(0 ${(1 - inT) * 18 * u})`}>
      <defs>
        <clipPath id={`${uid}-i`}>
          <rect x={inset.x} y={inset.y} width={inset.w} height={inset.h} rx={12 * u} />
        </clipPath>
      </defs>
      {/* panel */}
      <rect x={0} y={0} width={W} height={H} rx={22 * u} fill={CARD} />
      <rect x={1} y={1} width={W - 2} height={H - 2} rx={21 * u} fill="none" stroke={border} strokeWidth={(state === 'idle' ? 2 : 3) * u} />

      {/* number badge + label */}
      <g opacity={badgeT} transform={`translate(${pad} ${pad}) scale(${0.85 + 0.15 * badgeT})`}>
        <rect x={0} y={0} width={48 * u} height={48 * u} rx={11 * u} fill={accent} />
        <text x={24 * u} y={33 * u} textAnchor="middle" fontFamily={FONTS.mono} fontWeight={700} fontSize={24 * u} fill={COLORS.white}>
          {String(index).padStart(2, '0')}
        </text>
      </g>
      <text
        x={pad + 62 * u}
        y={pad + 36 * u}
        fontFamily={FONTS.headline}
        fontWeight={800}
        fontSize={29 * u}
        letterSpacing={0.4 * u}
        fill={COLORS.white}
        opacity={badgeT}
        style={{fontStretch: FONTS.headlineStretch}}
      >
        {label}
      </text>
      {done && (
        <g transform={`translate(${W - pad - 18 * u} ${pad + 24 * u})`} opacity={badgeT}>
          <circle r={18 * u} fill={COLORS.green} />
          <path d={`M ${-7.5 * u} ${0.5 * u} L ${-2.2 * u} ${5.8 * u} L ${8 * u} ${-5.4 * u}`} fill="none" stroke={COLORS.bg} strokeWidth={3.6 * u} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {/* glove inset */}
      <g clipPath={`url(#${uid}-i)`}>
        <rect x={inset.x} y={inset.y} width={inset.w} height={inset.h} fill={INSET} />
        <g opacity={handT} transform={`translate(${hx} ${hy + (1 - handT) * 10 * u})`}>
          {pose === 'palmDown' ? (
            <g>
              {/* motion cue: the swing arc */}
              <path
                d={`M ${-handSize * 0.36} ${-handSize * 0.2} Q ${-handSize * 0.47} ${handSize * 0.02} ${-handSize * 0.38} ${handSize * 0.24}`}
                fill="none"
                stroke={accent}
                strokeWidth={4 * u}
                strokeLinecap="round"
                opacity={0.9}
              />
              <path
                d={`M ${-handSize * 0.43} ${handSize * 0.17} L ${-handSize * 0.38} ${handSize * 0.25} L ${-handSize * 0.3} ${handSize * 0.19}`}
                fill="none"
                stroke={accent}
                strokeWidth={4 * u}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.9}
              />
              <g transform={`translate(${handSize * 0.42} 0) rotate(${-4 - 12 * pat}) translate(${-handSize * 0.42} 0)`}>
                <GloveHand pose={pose} size={handSize} lineWidth={3.2 * u} look={look} />
              </g>
            </g>
          ) : (
            <GloveHand pose={pose} size={handSize} lineWidth={3.2 * u} look={look} />
          )}
        </g>
      </g>

      {caption && (
        <text x={pad} y={H - 19 * u} fontFamily={FONTS.body} fontWeight={700} fontSize={19 * u} fill={COLORS.grey}>
          {caption}
        </text>
      )}
    </g>
  );
};
