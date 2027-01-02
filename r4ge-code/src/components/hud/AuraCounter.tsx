import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS, FONTS} from '../../brand/tokens';
import {EASE, hash, ramp} from '../../lib/anim';
import {ComicAccent} from '../fx/ComicAccents';
import {SAFE_X0, SAFE_W, inkText, lerp} from './metrics';

/**
 * Fighting-game style AURA meter (fictional, comedic).
 *  -1000: panel damage flash, chromatic split (3 f), number punch 1.45→1 + float, bar drains in
 *         ~5 f with a red ghost bar that lags 9 f then drains; red edge flash on screen.
 *         Hit-stop look: everything is frozen for the first AURA_HITSTOP frames (apply the same
 *         `hitStop(frame,[hit],AURA_HITSTOP)` to your scene layers for a global freeze).
 *  +1000: green fill races a preview chunk, "ACHIEVEMENT UNLOCKED" chip, sparkles.
 * frame: local, 0 = hit. x,y: panel top-left (default: centred in safe area, y 300).
 */
export const AURA_HITSTOP = 2;
const PANEL_W = 640;

const Icon: React.FC<{kind: 'aura' | 'trophy'; color: string; size: number}> = ({kind, color, size}) => (
  <svg width={size} height={size} viewBox="-20 -20 40 40" style={{display: 'block'}}>
    {kind === 'aura' ? (
      <g>
        <path d="M0,-16 L13,0 L0,16 L-13,0Z" fill={color} stroke={COLORS.ink} strokeWidth={2.5} />
        <path d="M0,-8 L6,0 L0,8 L-6,0Z" fill={COLORS.white} />
      </g>
    ) : (
      <g stroke={COLORS.ink} strokeWidth={2.5} strokeLinejoin="round">
        <path d="M-10,-14 H10 V-4 C10,5 5,9 0,9 C-5,9 -10,5 -10,-4Z" fill={color} />
        <path d="M-10,-10 H-15 C-15,-2 -12,1 -8,1 M10,-10 H15 C15,-2 12,1 8,1" fill="none" stroke={color} strokeWidth={3} />
        <rect x={-3} y={9} width={6} height={5} fill={color} />
        <rect x={-8} y={14} width={16} height={4} fill={color} />
      </g>
    )}
  </svg>
);

export const AuraCounter: React.FC<{
  frame: number;
  delta: -1000 | 1000;
  from?: number;
  to?: number;
  x?: number;
  y?: number;
  /** frames the big delta number stays before fading (default 42) */
  hold?: number;
  /** status line under the bar */
  status?: string;
  /** achievement chip text (+1000 only) */
  achievement?: string;
  /** red edge flash over the whole frame on -1000 (default true) */
  screenFlash?: boolean;
  /** frame at which the whole widget exits */
  exitAt?: number;
}> = ({
  frame,
  delta,
  from,
  to,
  x = SAFE_X0 + (SAFE_W - PANEL_W) / 2,
  y = 300,
  hold = 42,
  status,
  achievement = 'SAFE GAP · 2 SECONDS',
  screenFlash = true,
  exitAt,
}) => {
  const neg = delta < 0;
  const a0 = from ?? (neg ? 0.86 : 0.2);
  const a1 = to ?? (neg ? 0.2 : 0.88);
  const accent = neg ? COLORS.red : COLORS.green;
  const intro = ramp(frame, -8, 0, EASE.out); // panel slides in during the 8 f before the hit
  if (frame < -8) return null;
  const exitK = exitAt === undefined ? 0 : ramp(frame, exitAt, exitAt + 7, EASE.in);
  if (exitK >= 1) return null;
  const t = Math.max(0, frame - AURA_HITSTOP); // hit-stopped time

  // bar values
  let main: number;
  let ghost: number;
  if (neg) {
    main = lerp(a0, a1, ramp(t, 0, 5, EASE.out));
    ghost = lerp(a0, a1, ramp(t, 9, 24, EASE.inOut));
  } else {
    ghost = lerp(a0, a1, ramp(t, 0, 4, EASE.out)); // preview chunk leads
    main = lerp(a0, a1, ramp(t, 3, 22, EASE.inOut));
  }
  const scaleVal = 1000 / Math.abs(a0 - a1);
  const value = Math.round(main * scaleVal);

  // hit reactions
  const flash = frame >= 0 && frame < 3 ? 1 - frame / 3 : 0;
  const shakeK = neg && frame >= 0 ? 12 * Math.exp(-frame / 3.5) : 0;
  const sx = shakeK > 0.3 ? hash(frame * 3.7) * shakeK : 0;
  const sy = shakeK > 0.3 ? hash(frame * 5.3 + 2) * shakeK * 0.6 : 0;

  // big number
  const numT = frame - 0;
  const numScale = numT < 0 ? 0 : 1 + 0.45 * Math.exp(-Math.max(0, numT - AURA_HITSTOP) / 2.2);
  const numFloat = -ramp(numT, AURA_HITSTOP, hold + 14, EASE.out) * 46 - ramp(numT, hold, hold + 14, EASE.in) * 40;
  const numOp = numT < 0 ? 0 : 1 - ramp(numT, hold, hold + 12);
  const split = numT >= 0 && numT < 3;
  const deltaTxt = neg ? '−1000' : '+1000';
  const stat = status ?? (neg ? 'CRITICAL HIT · TAILGATING' : 'RESPECT RESTORED');

  const barW = PANEL_W - 56;
  const statusOn = frame >= 4 + (neg ? 0 : 6);

  const numStyle: React.CSSProperties = {
    fontFamily: FONTS.headline,
    fontStretch: FONTS.headlineStretch,
    fontWeight: 900,
    fontSize: 124,
    lineHeight: 1,
    letterSpacing: '-0.03em',
    whiteSpace: 'nowrap',
  };

  const chipK = neg ? 0 : ramp(frame, 8, 16, EASE.snap);

  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: 1 - exitK}}>
      {neg && screenFlash && frame >= 0 && frame < 10 && (
        <AbsoluteFill style={{boxShadow: `inset 0 0 ${180}px ${60}px ${COLORS.red}`, opacity: 0.6 * (1 - frame / 10)}} />
      )}
      <div
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width: PANEL_W,
          transform: `translate(${(sx + (1 - intro) * -60 + exitK * -40).toFixed(2)}px, ${sy.toFixed(2)}px)`,
          opacity: intro,
        }}
      >
        {/* panel */}
        <div
          style={{
            position: 'relative',
            background: flash > 0 ? (neg ? COLORS.white : COLORS.white) : 'rgba(13,13,13,0.9)',
            border: `4px solid ${COLORS.ink}`,
            outline: `3px solid ${flash > 0 ? accent : 'rgba(245,245,245,0.85)'}`,
            outlineOffset: -10,
            clipPath: 'polygon(0 0, calc(100% - 34px) 0, 100% 34px, 100% 100%, 34px 100%, 0 calc(100% - 34px))',
            padding: '24px 28px 22px',
            boxSizing: 'border-box',
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 12, fontFamily: FONTS.mono, fontWeight: 700, color: flash > 0 ? COLORS.ink : COLORS.white}}>
            <Icon kind="aura" color={accent} size={40} />
            <span style={{fontSize: 40, letterSpacing: '0.12em'}}>AURA</span>
            <span style={{fontSize: 28, color: flash > 0 ? COLORS.ink : COLORS.grey, marginLeft: 6, letterSpacing: '0.04em'}}>BRO · LVL 07</span>
            <span style={{marginLeft: 'auto', fontSize: 40, color: flash > 0 ? COLORS.ink : accent, fontVariantNumeric: 'tabular-nums'}}>{value.toString().padStart(4, '0')}</span>
          </div>
          {/* bar */}
          <div style={{position: 'relative', marginTop: 16, width: barW, height: 40, background: COLORS.asphaltDark, border: `3px solid ${COLORS.white}`, boxSizing: 'border-box', transform: 'skewX(-14deg)', overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${(neg ? ghost : ghost) * 100}%`, background: neg ? COLORS.red : 'rgba(53,208,127,0.38)'}} />
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: `${main * 100}%`,
                background: neg ? (flash > 0 ? COLORS.red : COLORS.white) : COLORS.green,
                boxShadow: !neg && main < a1 - 0.005 ? `inset -10px 0 0 ${COLORS.white}` : undefined,
              }}
            />
            {/* segment ticks */}
            {Array.from({length: 9}, (_, i) => (
              <div key={i} style={{position: 'absolute', top: 0, bottom: 0, left: `${(i + 1) * 10}%`, width: 3, background: 'rgba(13,13,13,0.55)'}} />
            ))}
            <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 45%)'}} />
          </div>
          <div style={{marginTop: 14, height: 34, fontFamily: FONTS.mono, fontWeight: 700, fontSize: 30, letterSpacing: '0.04em', color: accent, opacity: statusOn ? 1 : 0, whiteSpace: 'nowrap'}}>
            {statusOn ? `> ${stat.slice(0, Math.min(stat.length, Math.floor((frame - 4) * 2.2)))}` : ''}
            {statusOn && Math.floor(frame / 8) % 2 === 0 ? '_' : ''}
          </div>
        </div>

        {/* achievement chip (+1000) */}
        {!neg && chipK > 0 && (
          <div
            style={{
              position: 'absolute',
              top: '100%',
              left: 24,
              marginTop: 18,
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              padding: '12px 26px 12px 14px',
              background: COLORS.white,
              border: `4px solid ${COLORS.ink}`,
              boxShadow: `8px 8px 0 ${COLORS.ink}`,
              borderRadius: 999,
              transform: `scale(${chipK.toFixed(4)})`,
              transformOrigin: '10% 50%',
            }}
          >
            <div style={{width: 64, height: 64, borderRadius: 999, background: COLORS.green, border: `4px solid ${COLORS.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Icon kind="trophy" color={COLORS.white} size={46} />
            </div>
            <div style={{fontFamily: FONTS.mono, color: COLORS.ink, lineHeight: 1.05}}>
              <div style={{fontSize: 32, fontWeight: 700, letterSpacing: '0.02em'}}>ACHIEVEMENT UNLOCKED</div>
              <div style={{fontSize: 26, fontWeight: 500, color: COLORS.asphalt}}>{achievement}</div>
            </div>
          </div>
        )}

        {/* big delta number */}
        {numT >= 0 && numOp > 0 && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              width: PANEL_W,
              top: neg ? '100%' : 'calc(100% + 128px)',
              marginTop: 22,
              display: 'flex',
              justifyContent: 'center',
              transform: `translateY(${numFloat.toFixed(2)}px) rotate(${neg ? -4 : -3}deg) scale(${numScale.toFixed(4)})`,
              opacity: numOp,
            }}
          >
            <div style={{position: 'relative', display: 'flex', alignItems: 'baseline', gap: 18}}>
              {split &&
                [
                  {dx: -12, c: COLORS.red},
                  {dx: 12, c: COLORS.visorBlue},
                ].map((s, i) => (
                  <div key={i} style={{position: 'absolute', left: s.dx, top: i ? 4 : -4, display: 'flex', alignItems: 'baseline', gap: 18, opacity: 0.8}}>
                    <span style={{...numStyle, color: s.c}}>{deltaTxt}</span>
                    <span style={{...numStyle, fontSize: 54, color: s.c}}>AURA</span>
                  </div>
                ))}
              <span style={{...numStyle, position: 'relative', color: split ? COLORS.white : accent, ...inkText(12), textShadow: `8px 9px 0 ${COLORS.ink}`}}>{deltaTxt}</span>
              <span style={{...numStyle, position: 'relative', fontSize: 54, color: COLORS.white, ...inkText(9), textShadow: `5px 6px 0 ${COLORS.ink}`}}>AURA</span>
            </div>
          </div>
        )}
        {/* sparkles for +1000 */}
        {!neg &&
          [
            {x: -34, y: 360, at: 6, s: 70},
            {x: PANEL_W + 24, y: 330, at: 9, s: 90},
            {x: PANEL_W - 40, y: 540, at: 13, s: 56},
            {x: 70, y: 545, at: 16, s: 48},
            {x: PANEL_W + 10, y: 20, at: 4, s: 60},
          ].map((sp, i) => <ComicAccent key={i} kind="sparkle" frame={frame - sp.at} x={sp.x} y={sp.y} size={sp.s} color={i % 2 ? COLORS.green : COLORS.white} out={hold + 10} />)}
      </div>
    </AbsoluteFill>
  );
};
