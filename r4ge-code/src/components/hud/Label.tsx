import React from 'react';
import {COLORS, FONTS} from '../../brand/tokens';
import {EASE, pop, ramp} from '../../lib/anim';
import {ComicAccent} from '../fx/ComicAccents';
import {SAFE_CX, SAFE_W, fitSize, inkText} from './metrics';

/**
 * Chips / tags.
 *  expectation — glam: ink plate, gold frame, sheen sweep, sparkles, headline face
 *  reality     — deadpan: paper card, ink outline, hard shadow, slight tilt, no flourish (hard cut)
 *  good / bad / info — mono HUD chips (green ✓ / red ✕ / grey i)
 * Text "PREFIX: MAIN" is split into a small kicker and the main line.
 * frame: local, 0 = appears. x,y = anchor (top-left for HUD chips; top-centre for the two big
 * cards, default centred in safe area).
 */
export type LabelKind = 'expectation' | 'reality' | 'info' | 'good' | 'bad';

const split = (text: string) => {
  const i = text.indexOf(':');
  return i < 0 ? {kicker: '', main: text} : {kicker: text.slice(0, i + 1).trim(), main: text.slice(i + 1).trim()};
};

const GOLD = `linear-gradient(100deg, #B7832A 0%, ${COLORS.gold} 30%, #F2C45A 50%, ${COLORS.gold} 70%, #B7832A 100%)`;

export const HudLabel: React.FC<{
  kind: LabelKind;
  text: string;
  frame: number;
  x?: number;
  y?: number;
  /** frame at which it leaves */
  exitAt?: number;
  /** HUD chips: font size (default 34) */
  size?: number;
}> = ({kind, text, frame, x, y, exitAt, size = 34}) => {
  if (frame < 0) return null;
  const exitK = exitAt === undefined ? 0 : ramp(frame, exitAt, exitAt + 5, EASE.in);
  if (exitK >= 1) return null;
  const {kicker, main} = split(text.toUpperCase());

  if (kind === 'expectation') {
    const maxW = SAFE_W - 90;
    const fs = fitSize(main, 'headline', maxW - 150, 78);
    const inK = ramp(frame, 0, 9, EASE.out);
    const skew = (1 - inK) * -18;
    const sheen = ramp(frame, 6, 22, EASE.inOut);
    const w = Math.min(maxW, fs * 0 + maxW);
    const cx = x ?? SAFE_CX;
    return (
      <div style={{position: 'absolute', left: cx - w / 2, top: y ?? 330, width: w, transform: `translateX(${((1 - inK) * -500 + exitK * 600).toFixed(1)}px) skewX(${skew.toFixed(2)}deg)`, opacity: inK * (1 - exitK)}}>
        <div style={{padding: 5, background: GOLD, clipPath: 'polygon(22px 0, 100% 0, calc(100% - 22px) 100%, 0 100%)'}}>
          <div style={{position: 'relative', overflow: 'hidden', background: COLORS.ink, clipPath: 'polygon(20px 0, 100% 0, calc(100% - 20px) 100%, 0 100%)', padding: '18px 40px 22px', textAlign: 'center'}}>
            <div style={{fontFamily: FONTS.mono, fontWeight: 700, fontSize: 32, letterSpacing: '0.32em', color: COLORS.gold}}>{kicker || 'EXPECTATION:'}</div>
            <div
              style={{
                fontFamily: FONTS.headline,
                fontStretch: FONTS.headlineStretch,
                fontWeight: 900,
                fontSize: fs,
                lineHeight: 1.05,
                letterSpacing: '-0.01em',
                whiteSpace: 'nowrap',
                backgroundImage: `linear-gradient(180deg, ${COLORS.white} 0%, ${COLORS.white} 52%, #F2C45A 53%, ${COLORS.gold} 100%)`,
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
              }}
            >
              {main}
            </div>
            <div style={{position: 'absolute', top: -40, bottom: -40, width: 90, left: `${-20 + sheen * 120}%`, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)', transform: 'skewX(-20deg)', opacity: sheen > 0 && sheen < 1 ? 1 : 0}} />
          </div>
        </div>
        <ComicAccent kind="sparkle" frame={frame - 8} x={w - 18} y={-6} size={58} color={COLORS.white} />
        <ComicAccent kind="sparkle" frame={frame - 12} x={24} y={128} size={40} color={COLORS.gold} />
      </div>
    );
  }

  if (kind === 'reality') {
    const maxW = SAFE_W - 120;
    const fs = fitSize(main, 'inter900', maxW - 70, 84, -0.01);
    const cx = x ?? SAFE_CX;
    // deadpan: hard cut in, a 2-frame tiny drop, nothing else
    const drop = frame < 2 ? (2 - frame) * 6 : 0;
    return (
      <div style={{position: 'absolute', left: cx - maxW / 2, top: (y ?? 330) - drop, width: maxW, display: 'flex', justifyContent: 'center', opacity: 1 - exitK}}>
        <div
          style={{
            background: COLORS.paper,
            border: `5px solid ${COLORS.ink}`,
            boxShadow: `10px 10px 0 ${COLORS.ink}`,
            padding: '14px 34px 18px',
            transform: 'rotate(-2deg)',
            textAlign: 'left',
          }}
        >
          <div style={{fontFamily: FONTS.mono, fontWeight: 700, fontSize: 32, letterSpacing: '0.18em', color: COLORS.asphalt}}>{kicker || 'REALITY:'}</div>
          <div style={{fontFamily: FONTS.body, fontWeight: 900, fontSize: fs, lineHeight: 1.04, letterSpacing: '-0.01em', color: COLORS.ink, whiteSpace: 'nowrap'}}>{main}</div>
        </div>
      </div>
    );
  }

  const accent = kind === 'good' ? COLORS.green : kind === 'bad' ? COLORS.red : COLORS.grey;
  const p = pop(frame, 0, 13, 260, 0.5);
  const typed = Math.min(text.length, Math.floor(frame * 2.2) + 1);
  const glyph = kind === 'good' ? '✓' : kind === 'bad' ? '✕' : 'i';
  const h = size * 1.75;
  return (
    <div
      style={{
        position: 'absolute',
        left: x ?? SAFE_CX - 200,
        top: y ?? 400,
        display: 'flex',
        alignItems: 'stretch',
        height: h,
        border: `4px solid ${COLORS.ink}`,
        boxShadow: `6px 6px 0 ${COLORS.ink}`,
        transform: `scale(${(0.6 + 0.4 * p) * (1 - exitK * 0.3)})`,
        transformOrigin: '0 50%',
        opacity: Math.min(1, frame / 2) * (1 - exitK),
        whiteSpace: 'nowrap',
      }}
    >
      <div style={{width: h, background: accent, display: 'flex', alignItems: 'center', justifyContent: 'center', color: kind === 'info' ? COLORS.white : COLORS.ink, fontFamily: FONTS.body, fontWeight: 900, fontSize: size * 1.05}}>{glyph}</div>
      <div style={{display: 'flex', alignItems: 'center', padding: `0 ${size * 0.6}px`, background: 'rgba(13,13,13,0.92)', color: COLORS.white, fontFamily: FONTS.mono, fontWeight: 700, fontSize: size, letterSpacing: '0.03em'}}>
        {kicker && <span style={{color: accent, marginRight: size * 0.4}}>{kicker}</span>}
        <span>{(kicker ? main : text.toUpperCase()).slice(0, Math.max(0, typed - kicker.length))}</span>
      </div>
    </div>
  );
};
