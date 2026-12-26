import React from 'react';
import {AbsoluteFill} from 'remotion';
import {POST} from '../../../brand/tokens';
import {EASE, ramp, shake} from '../../../lib/anim';
import {Halftone} from '../../fx/BrandTexture';
import {Grain} from '../../fx/Grain';
import {textWidth} from '../metrics';
import {SeriesTag} from '../ep02/common';
import {HEAD, slam} from './common';

/**
 * Ep03 title over the live scene (bookends Ep02's TitleCard): a red halftone band drops from the top,
 * "OFF-ROADING" rises, "101" SLAMS in white on the first rhythmic hit (`hitAt`), then an ink tape
 * "SKILL BEFORE CC." slams across the band's foot on the second hit (`subAt`). Series tag
 * "THE [wordmark PNG] CODE · EP. 03" settles under it (static PNG, no logo animation). The band covers
 * y 0..BAND_H; the scene stays visible below. `outAt` lifts the band away (9 f).
 *
 * Beats (LOCAL frames, 0 = band starts dropping): band in 0–8, OFF-ROADING 3–9, hitAt 9 (101 slam,
 * band shake), subAt 21 (tape slam), tagAt 28.
 */
export const TITLE3_BEATS = {hitAt: 9, subAt: 21, tagAt: 28};
export const TITLE3_BAND_H = 980;

const MEASURE = 800;
const CX = 540;

export const TitleCard3: React.FC<{
  frame: number;
  hitAt?: number;
  subAt?: number;
  tagAt?: number;
  outAt?: number;
  title?: string;
  hero?: string;
  sub?: string;
  ep?: string;
  /** show the series tag (static wordmark PNG). Default true. */
  tag?: boolean;
}> = ({frame: f, hitAt = TITLE3_BEATS.hitAt, subAt = TITLE3_BEATS.subAt, tagAt = TITLE3_BEATS.tagAt, outAt, title = 'OFF-ROADING', hero = '101', sub = 'SKILL BEFORE CC.', ep = 'EP. 03', tag = true}) => {
  if (f < 0) return null;
  const H = TITLE3_BAND_H;
  const inK = ramp(f, 0, 8, EASE.out);
  const outK = outAt === undefined ? 0 : ramp(f, outAt, outAt + 9, EASE.in);
  if (outK >= 1) return null;
  const y = -H * (1 - inK) - (H + 200) * outK;
  const sh1 = shake(f, hitAt, 14, 3.2, 5);
  const sh2 = shake(f, subAt, 10, 3, 9);
  const sh = {x: sh1.x + sh2.x, y: sh1.y + sh2.y};
  const titleSize = MEASURE / textWidth(title, 'headline', 1, -0.01);
  const heroSize = Math.min(330, MEASURE / textWidth(hero, 'headline', 1, -0.03));
  const subSize = Math.min(78, (MEASURE - 70) / textWidth(sub, 'headline', 1, 0));
  const k1 = ramp(f, 3, 9, EASE.out);
  const heroT = f - hitAt;
  const subT = f - subAt;
  const tagK = ramp(f, tagAt, tagAt + 7, EASE.out);
  const subK = ramp(subT, 0, 3, EASE.out);
  // "CC." in red on the ink tape
  const lastSpace = sub.lastIndexOf(' ');
  const subA = lastSpace > 0 ? sub.slice(0, lastSpace) : sub;
  const subB = lastSpace > 0 ? sub.slice(lastSpace + 1) : '';
  const titleTop = 300;
  const heroTop = titleTop + titleSize * 0.92 + 18;
  const tapeTop = heroTop + heroSize * 0.8 + 30;
  const tapeH = subSize * 0.92 + 44;
  const tagTop = tapeTop + tapeH + 44;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: H, transform: `translate(${sh.x.toFixed(1)}px, ${(y + sh.y).toFixed(1)}px)`}}>
        <div style={{position: 'absolute', inset: 0, background: POST.red, overflow: 'hidden', boxShadow: '0 24px 70px rgba(0,0,0,0.4)'}}>
          <Halftone pitch={12} at="100% 0%" reach="110% 80%" />
          <Halftone pitch={12} at="0% 100%" reach="70% 50%" />
          <Grain frame={f} opacity={0.05} />
        </div>
        {/* ink foot rule */}
        <div style={{position: 'absolute', left: 0, right: 0, bottom: -10, height: 10, background: POST.ink}} />
        <div
          data-rc="title3-title"
          style={{...HEAD, position: 'absolute', left: CX - MEASURE / 2, top: titleTop, width: MEASURE, fontSize: titleSize, color: POST.ink, opacity: k1, transform: `translateY(${((1 - k1) * 26).toFixed(1)}px)`}}
        >
          {title}
        </div>
        {heroT >= 0 && (
          <div
            data-rc="title3-hero"
            style={{
              ...HEAD,
              position: 'absolute',
              left: CX - MEASURE / 2,
              top: heroTop,
              width: MEASURE,
              textAlign: 'center',
              fontSize: heroSize,
              lineHeight: 0.8,
              letterSpacing: '-0.03em',
              color: POST.white,
              transformOrigin: '50% 55%',
              transform: `scale(${slam(heroT, 1.55, 3).toFixed(4)})`,
              opacity: Math.min(1, 0.35 + heroT * 0.3),
              textShadow: '0 10px 0 rgba(22,21,22,0.18)',
            }}
          >
            {hero}
          </div>
        )}
        {subT >= 0 && (
          <div
            style={{
              position: 'absolute',
              left: CX - MEASURE / 2 - 10,
              top: tapeTop,
              width: MEASURE + 20,
              height: tapeH,
              background: POST.ink,
              transformOrigin: '50% 50%',
              transform: `rotate(-2deg) scale(${slam(subT, 1.35, 3).toFixed(4)})`,
              opacity: subK,
              boxShadow: '0 14px 30px rgba(0,0,0,0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div data-rc="title3-sub" style={{...HEAD, fontSize: subSize, letterSpacing: '0.01em', color: POST.white, lineHeight: 1}}>
              {subA} {subB && <span style={{color: POST.red}}>{subB}</span>}
            </div>
          </div>
        )}
        {tag && tagK > 0.001 && (
          <div style={{position: 'absolute', left: 0, width: 1080, top: tagTop, display: 'flex', justifyContent: 'center', opacity: tagK}}>
            <div data-rc="title3-tag" style={{display: 'inline-flex'}}>
              <SeriesTag size={26} ep={ep} />
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
