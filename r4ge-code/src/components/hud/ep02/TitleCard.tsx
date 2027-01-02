import React from 'react';
import {AbsoluteFill} from 'remotion';
import {POST} from '../../../brand/tokens';
import {EASE, ramp, shake} from '../../../lib/anim';
import {Halftone} from '../../fx/BrandTexture';
import {Grain} from '../../fx/Grain';
import {textWidth} from '../metrics';
import {DISPLAY, SeriesTag, slamScale} from './common';

/**
 * Episode title in the post look: a red halftone band drops from the top (as Ep01's TitleBand) with a
 * justified block of ink caps that climbs to the punchline: EVERY RIDING GROUP / HAS THESE / 5 GUYS
 * (each line fitted to the same 760 px measure, centred on x 540), the "5" in white. Series tag
 * "THE [wordmark PNG] CODE · EP. 02" under it.
 *
 * Beats (LOCAL frame, 0 = band starts dropping on the music cut): band in 8 f; lines at 3 / 5;
 * hero slam at TITLE_SLAM (9, SFX frame, band shakes); tag at 14; outAt = band lifts (9 f).
 * mode 'band' (default: band 0–860 over the scene, e.g. a B&W shot) or 'full' (full-frame red).
 */
export const TITLE_SLAM = 9;

const MEASURE = 760;

export const TitleCard: React.FC<{
  frame: number;
  outAt?: number;
  lines?: [string, string, string];
  ep?: string;
  mode?: 'band' | 'full';
}> = ({frame: f, outAt, lines = ['EVERY RIDING GROUP', 'HAS THESE', '5 GUYS'], ep = 'EP. 02', mode = 'band'}) => {
  if (f < 0) return null;
  const full = mode === 'full';
  const H = full ? 1920 : 860;
  const inK = ramp(f, 0, 8, EASE.out);
  const outK = outAt === undefined ? 0 : ramp(f, outAt, outAt + 9, EASE.in);
  if (outK >= 1) return null;
  const y = full ? 0 : -H * (1 - inK) - H * outK;
  const sizes = lines.map((l, i) => MEASURE / textWidth(l, 'headline', 1, i === 2 ? -0.02 : -0.01));
  const sh = shake(f, TITLE_SLAM, 14, 3.2, 5);
  const k1 = ramp(f, 3, 9, EASE.out);
  const k2 = ramp(f, 5, 11, EASE.out);
  const heroT = f - TITLE_SLAM;
  const tagK = ramp(f, 14, 20, EASE.out);
  const top = full ? 640 : 330;
  const [heroA, ...heroRest] = lines[2].split(' ');
  const gap = 10;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: full ? 1 - outK : 1}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: H, transform: `translate(${sh.x.toFixed(1)}px, ${(y + sh.y).toFixed(1)}px)`, background: POST.red, overflow: 'hidden', boxShadow: full ? undefined : '0 20px 60px rgba(0,0,0,0.35)'}}>
        <Halftone pitch={12} at="100% 0%" reach="110% 80%" />
        <div style={{position: 'absolute', left: 540 - MEASURE / 2, top, width: MEASURE}}>
          <div style={{...DISPLAY, fontSize: sizes[0], lineHeight: 0.92, letterSpacing: '-0.01em', color: POST.ink, opacity: k1, transform: `translateY(${((1 - k1) * 24).toFixed(1)}px)`}}>{lines[0]}</div>
          <div style={{...DISPLAY, fontSize: sizes[1], lineHeight: 0.92, letterSpacing: '-0.01em', color: POST.ink, marginTop: gap, opacity: k2, transform: `translateY(${((1 - k2) * 24).toFixed(1)}px)`}}>{lines[1]}</div>
          <div style={{height: sizes[2] * 0.92, marginTop: gap}}>
            {heroT >= 0 && (
              <div style={{...DISPLAY, fontSize: sizes[2], lineHeight: 0.92, letterSpacing: '-0.02em', color: POST.ink, transformOrigin: '50% 60%', transform: `scale(${slamScale(heroT, 1.5, 3).toFixed(4)})`, opacity: Math.min(1, 0.4 + heroT * 0.3)}}>
                <span style={{color: POST.white}}>{heroA}</span> {heroRest.join(' ')}
              </div>
            )}
          </div>
          <div style={{display: 'flex', justifyContent: 'center', marginTop: 46, opacity: tagK}}>
            <SeriesTag size={26} ep={ep} />
          </div>
        </div>
        <Grain frame={f} opacity={0.05} />
      </div>
    </AbsoluteFill>
  );
};
