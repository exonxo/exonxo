import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {FONTS, POST} from '../../../brand/tokens';
import {EASE, ramp, shake} from '../../../lib/anim';
import {WordmarkWall} from '../../fx/BrandTexture';
import {Grain} from '../../fx/Grain';
import {R4GE_HANDLE} from '../R4GEOutro';
import {textWidth} from '../metrics';
import {HEAD, slam} from './common';

/**
 * Ep03 end card (post look; same layout as R4GEOutro look="post" / EndCardEp02, rebuilt here so every
 * text element carries data-rc): charcoal + wordmark wall, logo PNG (never typeset), "THE [wordmark]
 * CODE" kicker, @r4ge.crew pill, tagline.
 *
 *   0          CONTROL     (white)  rises
 *   4          BEFORE      (white)  rises
 *   bAt        SPEED.      (red)    SLAMS (hit SFX here; card shakes a touch)
 *   outAt      the block lifts and fades (8 f)
 *   logoHit    logo + kicker settle (sting lands here)
 *   handleAt   @r4ge.crew pill + "We grow together, RAGE together."
 * Defaults for duration 150: bAt 10, outAt 66, logoHit 76, handleAt 92. Block centred on x 540,
 * 740 px measure, top 520 → ends ≈ 1000 (clear of the caption band).
 */
export type EndCard3Beats = {bAt: number; outAt: number; logoHit: number; handleAt: number};
export const END3_BEATS: EndCard3Beats = {bAt: 10, outAt: 66, logoHit: 76, handleAt: 92};

const MEASURE = 740;
const CX = 540;

export const EndCard3: React.FC<{
  frame: number;
  beats?: Partial<EndCard3Beats>;
  lines?: [string, string, string];
  /** kept for API symmetry with EndCardEp02 (unused: the card does not time-scale) */
  duration?: number;
  /** art shown behind the slogan only (e.g. the crew photo freeze, pre-dimmed) */
  backdrop?: React.ReactNode;
  /** the backdrop is already on screen when the card starts: no fade-in from the charcoal */
  backdropHard?: boolean;
  handle?: string;
  tagline?: string;
}> = ({frame: f, beats, lines = ['CONTROL', 'BEFORE', 'SPEED.'], backdrop, backdropHard = false, handle = R4GE_HANDLE, tagline = 'We grow together, RAGE together.'}) => {
  const b = {...END3_BEATS, ...beats};
  const outK = ramp(f, b.outAt, b.outAt + 8, EASE.in);
  const sh = shake(f, b.bAt, 10, 3, 2);
  const ats = [0, 4, b.bAt];
  let top = 520;
  const lf = f - b.logoHit;
  const logoK = ramp(lf, 0, 14, EASE.out);
  const handleK = ramp(f, b.handleAt, b.handleAt + 12, EASE.out);
  const logoW = 680;
  const logoH = (logoW * 1000) / 3654;
  const logoCy = 820;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: POST.charcoal, overflow: 'hidden'}}>
        <WordmarkWall />
      </AbsoluteFill>
      {backdrop && outK < 1 ? <AbsoluteFill style={{opacity: (backdropHard ? 1 : ramp(f, 0, 8, EASE.out)) * (1 - outK)}}>{backdrop}</AbsoluteFill> : null}
      {lf >= 0 && (
        <>
          <div style={{position: 'absolute', left: 0, width: 1080, top: logoCy - logoH / 2 - 46 - 58, height: 46, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, opacity: logoK, ...HEAD, fontSize: 26, letterSpacing: '0.14em', color: POST.white, lineHeight: 1}}>
            <span data-rc="end3-kicker-the">THE</span>
            <Img src={staticFile('brand/r4ge-wordmark-red.png')} style={{width: (46 * 0.62 * 3654) / 699, display: 'block'}} />
            <span data-rc="end3-kicker-code" style={{marginRight: '-0.14em'}}>CODE</span>
          </div>
          <div style={{position: 'absolute', left: CX - logoW / 2, top: logoCy - logoH / 2, width: logoW, opacity: logoK, transform: `scale(${(1.04 - 0.04 * logoK).toFixed(4)})`}}>
            <Img src={staticFile('brand/r4ge-logo-white.png')} style={{width: '100%', display: 'block'}} />
          </div>
        </>
      )}
      {handleK > 0 && (
        <div style={{position: 'absolute', left: 0, width: 1080, top: logoCy + logoH / 2 + 80, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: handleK, transform: `translateY(${((1 - handleK) * 12).toFixed(1)}px)`}}>
          <div data-rc="end3-handle" style={{display: 'inline-flex', alignItems: 'center', gap: 18, padding: '14px 30px', borderRadius: 999, border: '2px solid rgba(245,245,245,0.22)', fontFamily: FONTS.post, fontWeight: 600, fontSize: 40, color: POST.white, whiteSpace: 'nowrap'}}>
            <svg width={40} height={40} viewBox="0 0 24 24" fill="none" stroke={POST.white} strokeWidth={2}>
              <rect x={3} y={3} width={18} height={18} rx={5.5} />
              <circle cx={12} cy={12} r={4.2} />
              <circle cx={17.4} cy={6.6} r={0.9} fill={POST.white} stroke="none" />
            </svg>
            <span>@{handle}</span>
          </div>
          {tagline ? (
            <div data-rc="end3-tagline" style={{marginTop: 40, fontFamily: FONTS.post, fontWeight: 500, fontSize: 34, color: POST.muted, whiteSpace: 'nowrap'}}>
              {tagline}
            </div>
          ) : null}
        </div>
      )}
      <Grain frame={f} opacity={0.05} />
      {outK < 1 && (
        <div style={{position: 'absolute', left: CX - MEASURE / 2, top: 0, width: MEASURE, opacity: 1 - outK, transform: `translate(${sh.x.toFixed(1)}px, ${(sh.y - outK * 24).toFixed(1)}px)`}}>
          {lines.map((l, i) => {
            const dot = l.endsWith('.');
            const size = MEASURE / (textWidth(l, 'headline', 1, -0.01) + (dot ? 0.06 : 0));
            const y0 = top;
            top += size * 0.9 + 14;
            const t = f - ats[i];
            if (t < 0) return null;
            const last = i === lines.length - 1;
            const k = ramp(t, 0, 7, EASE.out);
            return (
              <div
                key={i}
                data-rc={`end3-line-${i}`}
                style={{
                  ...HEAD,
                  position: 'absolute',
                  left: 0,
                  top: y0,
                  width: MEASURE,
                  fontSize: size,
                  lineHeight: 0.9,
                  color: last ? POST.red : POST.white,
                  opacity: last ? Math.min(1, 0.4 + t * 0.3) : k,
                  transformOrigin: '50% 60%',
                  transform: last ? `scale(${slam(t, 1.4, 3).toFixed(4)})` : `translateY(${((1 - k) * 28).toFixed(1)}px)`,
                }}
              >
                {dot ? (
                  <>
                    {l.slice(0, -1)}
                    <span style={{marginLeft: '0.06em'}}>.</span>
                  </>
                ) : (
                  l
                )}
              </div>
            );
          })}
        </div>
      )}
    </AbsoluteFill>
  );
};
