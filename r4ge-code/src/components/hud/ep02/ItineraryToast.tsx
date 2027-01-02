import React from 'react';
import {FONTS, POST} from '../../../brand/tokens';
import {EASE, hash, ramp, shake} from '../../../lib/anim';
import {textWidth} from '../metrics';
import {DISPLAY, SMALL, slamScale} from './common';

/**
 * "ITINERARY UPDATE" bar: a comic system-error notification in the post look.
 * Charcoal bar, red alert block with an ink "!", tracked Poppins header, the subject in white caps and
 * the status word SLAMMED in red (e.g. DEPARTURE / DELAYED). A red timer line drains until exit.
 *
 * Beats (absolute frames): at = bar drops in (7 f, overshoot + glitch), at+6 = status slams (SFX frame,
 * TOAST_STATUS_DELAY), exitAt = slides up (7 f; default at + 75).
 * Default position: top-left (80, 270), width 800 (inside the safe area, above the caption band).
 */
export const TOAST_STATUS_DELAY = 6;

export const ItineraryToast: React.FC<{
  frame: number;
  at?: number;
  exitAt?: number;
  /** e.g. "DEPARTURE" / "FIVE-MINUTE BREAK" */
  subject: string;
  /** e.g. "DELAYED" / "EXTENDED" */
  status: string;
  /** small header text (default "ITINERARY UPDATE") */
  header?: string;
  /** right-hand header tag, e.g. "UPDATE #2" (default "NOW") */
  tag?: string;
  x?: number;
  y?: number;
  width?: number;
}> = ({frame: f, at = 0, exitAt, subject, status, header = 'ITINERARY UPDATE', tag = 'NOW', x = 80, y = 270, width = 800}) => {
  const end = exitAt ?? at + 75;
  if (f < at || f >= end + 7) return null;
  const t = f - at;
  const inK = ramp(t, 0, 7, EASE.snap);
  const outK = ramp(f, end, end + 7, EASE.in);
  const statusT = t - TOAST_STATUS_DELAY;
  const sh = shake(f, at + 5, 9, 2.6, 3);
  const sh2 = shake(f, at + TOAST_STATUS_DELAY, 7, 2.4, 8);
  // two-frame glitch on landing: horizontal slice offset
  const glitch = t >= 5 && t < 8 ? hash(t * 9.1) * 14 : 0;
  const blockW = 132;
  const textW = width - blockW - 56;
  const subSize = Math.min(40, (textW - 40) / textWidth(subject, 'headline', 1, 0.01));
  const statusSize = Math.min(84, textW / textWidth(status, 'headline', 1, -0.01));
  const h = 252;
  const ty = y - (1 - inK) * (h + y + 40) - outK * (h + y + 40);
  const timer = 1 - ramp(f, at + 8, end, (u) => u);

  return (
    <div style={{position: 'absolute', left: x + sh.x + sh2.x, top: ty + sh.y + sh2.y, width, height: h, transform: `rotate(${(sh.r + sh2.r).toFixed(3)}deg)`}}>
      <div style={{position: 'absolute', inset: 0, background: POST.charcoal, borderRadius: 18, boxShadow: '0 18px 44px rgba(0,0,0,0.45)', overflow: 'hidden'}}>
        {/* alert block */}
        <div style={{position: 'absolute', left: 0, top: 0, width: blockW, height: h, background: POST.red}}>
          <svg width={blockW} height={h} viewBox={`0 0 ${blockW} ${h}`}>
            <path d={`M${blockW / 2},${h / 2 - 46} L${blockW / 2 + 48},${h / 2 + 38} L${blockW / 2 - 48},${h / 2 + 38} Z`} fill={POST.ink} stroke={POST.ink} strokeWidth={12} strokeLinejoin="round" />
            <rect x={blockW / 2 - 5.5} y={h / 2 - 18} width={11} height={34} rx={4} fill={POST.red} />
            <circle cx={blockW / 2} cy={h / 2 + 27} r={6.5} fill={POST.red} />
          </svg>
        </div>
        {/* header row */}
        <div style={{position: 'absolute', left: blockW + 30, right: 26, top: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <div style={{...SMALL, fontWeight: 600, fontSize: 23, letterSpacing: '0.16em', color: POST.muted}}>{header}</div>
          <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
            <div style={{...SMALL, fontWeight: 500, fontSize: 21, color: POST.muted}}>{tag}</div>
            <svg width={18} height={18} viewBox="0 0 18 18">
              <path d="M3,3 L15,15 M15,3 L3,15" stroke={POST.muted} strokeWidth={2.6} strokeLinecap="round" />
            </svg>
          </div>
        </div>
        {/* subject */}
        <div style={{position: 'absolute', left: blockW + 30, top: 70, transform: `translateX(${glitch.toFixed(1)}px)`, ...DISPLAY, fontSize: subSize, lineHeight: 1, letterSpacing: '0.01em', color: POST.white}}>
          {subject}
          <span style={{color: POST.muted}}>:</span>
        </div>
        {/* status (slams) */}
        {statusT >= 0 && (
          <div
            style={{
              position: 'absolute',
              left: blockW + 26,
              top: 70 + subSize + 14,
              transformOrigin: '0% 50%',
              transform: `scale(${slamScale(statusT, 1.7, 3).toFixed(4)})`,
              opacity: Math.min(1, 0.35 + statusT * 0.4),
              ...DISPLAY,
              fontSize: statusSize,
              lineHeight: 0.95,
              letterSpacing: '-0.01em',
              color: POST.red,
            }}
          >
            {status}
          </div>
        )}
        {/* timer line */}
        <div style={{position: 'absolute', left: blockW, bottom: 0, height: 6, width: (width - blockW) * timer, background: POST.red, opacity: 0.85}} />
      </div>
      {/* glitch ghost (red slice) on landing */}
      {glitch !== 0 && <div style={{position: 'absolute', left: -glitch * 1.6, top: h * 0.42, width, height: 26, background: POST.red, opacity: 0.55, mixBlendMode: 'screen'}} />}
      {/* the mono "error code" under the bar: tiny comic detail */}
      <div style={{position: 'absolute', left: 8, top: h + 12, fontFamily: FONTS.mono, fontWeight: 500, fontSize: 18, letterSpacing: '0.06em', color: 'rgba(255,255,255,0.75)', textShadow: '0 1px 6px rgba(0,0,0,0.6)', opacity: ramp(t, 10, 16)}}>
        ERR_SUNDAY_{String(Math.abs(Math.round(hash(subject.length * 7.3) * 900)) + 100)}
      </div>
    </div>
  );
};
