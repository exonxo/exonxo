import React from 'react';
import {Img, staticFile} from 'remotion';
import {COLORS, FONTS} from '../../brand/tokens';
import {EASE, ramp} from '../../lib/anim';
import {SAFE_X0, SAFE_Y0} from './metrics';

/**
 * Small series tag: [EP 01] THE <R4GE logo PNG> CODE  (+ optional episode title).
 * frame: local, 0 = enters. Defaults to the top-left of the safe area.
 */
export const EpisodeCard: React.FC<{frame: number; episode?: string; title?: string; x?: number; y?: number; exitAt?: number}> = ({
  frame,
  episode = '01',
  title,
  x = SAFE_X0 + 6,
  y = SAFE_Y0 + 14,
  exitAt,
}) => {
  if (frame < 0) return null;
  const inK = ramp(frame, 0, 10, EASE.out);
  const outK = exitAt === undefined ? 0 : ramp(frame, exitAt, exitAt + 8, EASE.in);
  if (outK >= 1) return null;
  const wipe = ramp(frame, 3, 14, EASE.out);
  const logoH = 34;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translateX(${((1 - inK) * -40 - outK * 40).toFixed(1)}px)`, opacity: inK * (1 - outK)}}>
      <div style={{display: 'flex', width: 'fit-content', alignItems: 'stretch', height: 60, border: `3px solid ${COLORS.ink}`, boxShadow: `5px 5px 0 ${COLORS.ink}`, clipPath: `inset(-10px ${(1 - wipe) * 100}% -10px -10px)`}}>
        <div style={{background: COLORS.red, color: COLORS.white, fontFamily: FONTS.mono, fontWeight: 700, fontSize: 30, padding: '0 16px', display: 'flex', alignItems: 'center', letterSpacing: '0.04em'}}>EP {episode}</div>
        <div style={{background: 'rgba(13,13,13,0.92)', display: 'flex', alignItems: 'center', gap: 12, padding: '0 18px'}}>
          <span style={{fontFamily: FONTS.mono, fontWeight: 700, fontSize: 28, color: COLORS.white, letterSpacing: '0.08em'}}>THE</span>
          <Img src={staticFile('brand/r4ge-logo-white.png')} style={{height: logoH, width: (logoH * 3654) / 1000, flexShrink: 0, display: 'block'}} />
          <span style={{fontFamily: FONTS.mono, fontWeight: 700, fontSize: 28, color: COLORS.white, letterSpacing: '0.08em'}}>CODE</span>
        </div>
      </div>
      {title && (
        <div style={{marginTop: 12, fontFamily: FONTS.body, fontWeight: 800, fontSize: 32, color: COLORS.white, textShadow: `0 3px 0 ${COLORS.ink}, 0 0 14px rgba(13,13,13,0.6)`, opacity: ramp(frame, 8, 16)}}>{title}</div>
      )}
    </div>
  );
};
