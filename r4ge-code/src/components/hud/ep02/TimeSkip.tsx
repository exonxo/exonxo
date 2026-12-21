import React from 'react';
import {POST} from '../../../brand/tokens';
import {EASE, pop, ramp, shake} from '../../../lib/anim';
import {DISPLAY, SMALL, slamScale} from './common';

/**
 * TimeSkip — comic "TIME-LAPSE / +10 MIN" stamp for time jumps: a tilted red slab with an ink
 * fast-forward glyph, slammed in (overshoot + shake). The value can count up while it holds.
 * Beats (absolute): at = slam (SFX frame), exitAt = shrinks out (6 f; default at + 45).
 * Default centre (495, 560).
 */
export const TimeSkip: React.FC<{
  frame: number;
  at?: number;
  exitAt?: number;
  label?: string;
  /** shown value; ignored when `count` is given */
  value?: string;
  /** count up: e.g. {from: 0, to: 10, unit: 'MIN', dur: 18} renders "+0 MIN" ... "+10 MIN" */
  count?: {from: number; to: number; unit?: string; dur?: number};
  x?: number;
  y?: number;
  rotate?: number;
}> = ({frame: f, at = 0, exitAt, label = 'TIME-LAPSE', value = '+10 MIN', count, x = 495, y = 560, rotate = -6}) => {
  const end = exitAt ?? at + 45;
  if (f < at || f >= end + 6) return null;
  const t = f - at;
  const outK = ramp(f, end, end + 6, EASE.in);
  const sh = shake(f, at + 3, 12, 3, at);
  let text = value;
  if (count) {
    const k = ramp(t, 2, 2 + (count.dur ?? 18), EASE.out);
    text = `+${Math.round(count.from + (count.to - count.from) * k)} ${count.unit ?? 'MIN'}`;
  }
  const sc = slamScale(t, 2.1, 3) * (1 - 0.6 * outK);
  // fast-forward chevrons pulse
  const ff = (Math.floor(t / 4) % 2) === 0;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) translate(${sh.x.toFixed(1)}px, ${sh.y.toFixed(1)}px) rotate(${(rotate + sh.r).toFixed(2)}deg) scale(${sc.toFixed(4)})`, opacity: Math.min(1, 0.35 + t * 0.35) * (1 - outK)}}>
      <div style={{background: POST.red, padding: '22px 40px 26px', borderRadius: 12, boxShadow: `0 0 0 6px ${POST.ink}, 0 24px 50px rgba(0,0,0,0.45)`, textAlign: 'center'}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16}}>
          <svg width={58} height={34} viewBox="0 0 58 34">
            <path d="M2,2 L26,17 L2,32 Z" fill={POST.ink} opacity={ff ? 1 : 0.55} />
            <path d="M30,2 L54,17 L30,32 Z" fill={POST.ink} opacity={ff ? 0.55 : 1} />
          </svg>
          <div style={{...DISPLAY, fontSize: 34, letterSpacing: '0.16em', color: POST.ink, marginRight: '-0.16em'}}>{label}</div>
        </div>
        <div style={{...DISPLAY, fontSize: 132, lineHeight: 0.95, letterSpacing: '-0.02em', color: POST.white, marginTop: 8}}>{text}</div>
      </div>
    </div>
  );
};

/**
 * SpeakerTag — small chip naming an off-screen voice, in that character's accent.
 * Beats (absolute): at = pops in (spring), exitAt = fades (5 f; default at + 50).
 * Default: left-aligned at (70, 1088), i.e. just above the caption band. `pointer` draws a small
 * tail toward the speaker ('left' | 'right' | 'up' | 'none').
 */
export const SpeakerTag: React.FC<{
  frame: number;
  at?: number;
  exitAt?: number;
  name: string;
  accent: string;
  /** text colour on the accent block */
  on?: string;
  /** small suffix, default "O.S." (off-screen); '' to hide */
  note?: string;
  x?: number;
  y?: number;
  align?: 'left' | 'right';
  pointer?: 'left' | 'right' | 'up' | 'none';
}> = ({frame: f, at = 0, exitAt, name, accent, on = POST.ink, note = 'O.S.', x = 70, y = 1088, align = 'left', pointer = 'none'}) => {
  const end = exitAt ?? at + 50;
  if (f < at || f >= end + 5) return null;
  const k = pop(f, at, 12, 260, 0.5);
  const outK = ramp(f, end, end + 5, EASE.in);
  const h = 64;
  return (
    <div
      style={{
        position: 'absolute',
        left: align === 'left' ? x : undefined,
        right: align === 'right' ? 1080 - x : undefined,
        top: y,
        height: h,
        display: 'flex',
        alignItems: 'stretch',
        transformOrigin: align === 'left' ? '0% 50%' : '100% 50%',
        transform: `scale(${(0.75 + 0.25 * k).toFixed(4)})`,
        opacity: Math.min(1, k * 1.4) * (1 - outK),
        filter: 'drop-shadow(0 8px 18px rgba(0,0,0,0.4))',
      }}
    >
      {pointer === 'left' && (
        <svg width={18} height={h} viewBox={`0 0 18 ${h}`} style={{marginRight: -1}}>
          <path d={`M18,${h / 2 - 14} L2,${h / 2} L18,${h / 2 + 14} Z`} fill={accent} />
        </svg>
      )}
      <div style={{display: 'flex', alignItems: 'center', background: accent, borderRadius: 10, padding: '0 22px', gap: 14, position: 'relative'}}>
        <div style={{...DISPLAY, fontSize: 30, letterSpacing: '0.04em', color: on}}>{name}</div>
        {note && <div style={{...SMALL, fontWeight: 600, fontSize: 18, letterSpacing: '0.14em', color: on, opacity: 0.7}}>{note}</div>}
        {pointer === 'up' && (
          <svg width={28} height={16} viewBox="0 0 28 16" style={{position: 'absolute', left: 28, top: -15}}>
            <path d="M0,16 L14,0 L28,16 Z" fill={accent} />
          </svg>
        )}
      </div>
      {pointer === 'right' && (
        <svg width={18} height={h} viewBox={`0 0 18 ${h}`} style={{marginLeft: -1}}>
          <path d={`M0,${h / 2 - 14} L16,${h / 2} L0,${h / 2 + 14} Z`} fill={accent} />
        </svg>
      )}
    </div>
  );
};
