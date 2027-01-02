import React from 'react';
import {AbsoluteFill} from 'remotion';
import {POST} from '../../../brand/tokens';
import {EASE, ramp} from '../../../lib/anim';
import {R4GEOutro} from '../R4GEOutro';
import {textWidth} from '../metrics';
import {DISPLAY, slamScale} from './common';

/**
 * Ep02 end card (post look), built on R4GEOutro look="post" (charcoal + wordmark wall, logo PNG,
 * "THE [R4GE] CODE" kicker, @r4ge.crew pill, tagline) with a staged two-page CTA on top, set as
 * justified blocks like the TitleCard (bookends):
 *   page A  EVERY GROUP / HAS THESE / GUYS.          (white, GUYS. red)   at 0
 *   page B  TAG YOUR / CREW.                          (white)             at bAt
 *           START THE / ARGUMENT.                     (red)               at cAt
 *   logo + kicker at logoHit, handle + tagline at handleAt.
 * All text is centred on x 540 within a 740 px measure (clears the action rail) and above y 1180.
 *
 * Beats (LOCAL frame, 0 = card starts). Defaults for duration 180:
 *   bAt 42, cAt 58, outAt 108 (CTA fades), logoHit 118, handleAt 132.
 */
export type EndCardBeats = {bAt: number; cAt: number; outAt: number; logoHit: number; handleAt: number};
export const END_CARD_BEATS: EndCardBeats = {bAt: 42, cAt: 58, outAt: 108, logoHit: 118, handleAt: 132};

const MEASURE = 740;
const CX = 540;

type L = {text: string; color: string; at: number; gapBefore?: number};

const Block: React.FC<{f: number; lines: L[]; top: number; outAt: number; slamLast?: boolean}> = ({f, lines, top, outAt, slamLast}) => {
  const outK = ramp(f, outAt, outAt + 8, EASE.in);
  if (outK >= 1 || f < lines[0].at) return null;
  return (
    <div style={{position: 'absolute', left: CX - MEASURE / 2, top, width: MEASURE, opacity: 1 - outK, transform: `translateY(${(-outK * 24).toFixed(1)}px)`}}>
      {lines.map((l, i) => {
        const size = MEASURE / (textWidth(l.text, 'headline', 1, -0.01) + (l.text.endsWith('.') ? 0.06 : 0));
        const t = f - l.at;
        const k = ramp(t, 0, 7, EASE.out);
        const slam = slamLast && i === lines.length - 1;
        return (
          <div key={i} style={{height: size * 0.9, marginTop: i ? 12 + (l.gapBefore ?? 0) : 0}}>
            {t >= 0 && (
              <div
                style={{
                  ...DISPLAY,
                  fontSize: size,
                  lineHeight: 0.9,
                  letterSpacing: '-0.01em',
                  color: l.color,
                  opacity: slam ? Math.min(1, 0.4 + t * 0.3) : k,
                  transformOrigin: '50% 60%',
                  transform: slam ? `scale(${slamScale(t, 1.4, 3).toFixed(4)})` : `translateY(${((1 - k) * 28).toFixed(1)}px)`,
                }}
              >
                {/* the face kerns "W." into a collision: give a final period a hair of air */}
                {l.text.endsWith('.') ? (
                  <>
                    {l.text.slice(0, -1)}
                    <span style={{marginLeft: '0.06em'}}>.</span>
                  </>
                ) : (
                  l.text
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export const EndCardEp02: React.FC<{
  frame: number;
  duration?: number;
  beats?: Partial<EndCardBeats>;
  /** art shown dimmed behind the CTA pages only (e.g. the B&W freeze of the crew laughing) */
  backdrop?: React.ReactNode;
  handle?: string;
  tagline?: string;
  /** optional Ep01-style JOIN block under the logo */
  join?: {title: string; sub: string; at: number; subAt: number};
}> = ({frame: f, duration = 180, beats, backdrop, handle, tagline = 'We grow together, RAGE together.', join}) => {
  const b = {...END_CARD_BEATS, ...beats};
  const aLines: L[] = [
    {text: 'EVERY GROUP', color: POST.white, at: 0},
    {text: 'HAS THESE', color: POST.white, at: 4},
    {text: 'GUYS.', color: POST.red, at: 9},
  ];
  const bLines: L[] = [
    {text: 'TAG YOUR', color: POST.white, at: b.bAt},
    {text: 'CREW.', color: POST.white, at: b.bAt + 3},
    {text: 'START THE', color: POST.red, at: b.cAt, gapBefore: 26},
    {text: 'ARGUMENT.', color: POST.red, at: b.cAt + 3},
  ];
  return (
    <AbsoluteFill>
      <R4GEOutro
        frame={f}
        duration={duration}
        logo="white"
        look="post"
        cta={[]}
        ctaBackdrop={backdrop}
        ctaOutAt={b.outAt}
        logoHit={b.logoHit}
        handleAt={b.handleAt}
        seriesKicker
        handle={handle}
        tagline={tagline}
        join={join}
      />
      <Block f={f} lines={aLines} top={540} outAt={b.bAt - 6} slamLast />
      <Block f={f} lines={bLines} top={460} outAt={b.outAt} />
    </AbsoluteFill>
  );
};
