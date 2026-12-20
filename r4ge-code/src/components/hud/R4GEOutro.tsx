import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {COLORS, FONTS, VIDEO} from '../../brand/tokens';
import {EASE, ramp} from '../../lib/anim';
import {Grain} from '../fx/Grain';
import {SAFE_X1, fitSize} from './metrics';

/**
 * End screen. Everything is centred on the FRAME centre (x 540), not the Instagram safe-area centre
 * (x 495): the 45 px offset made the end card look off-balance (client note). Widths are capped so a
 * centred block still clears the right-hand action rail (x > 920): half-width <= SAFE_X1 - 540 = 380.
 *
 * Beats (frames, at the 180 f reference duration; all scale with `duration` unless given explicitly):
 *   0–14        CTA block rises in as ONE unit
 *   ctaOut      CTA fades (12 f)
 *   logoHit     logo fades + settles 1.04 -> 1 (bass/sting lands here); optional "THE [R4GE] CODE" kicker above
 *   handleAt    Instagram handle pill (+ optional tagline) fades in under it
 * The R4GE mark is ALWAYS the PNG, never typeset.
 */
export const OUTRO_LOGO_HIT = 92; // v1 default at duration 180

export type CtaLine = {text: string; red?: boolean; small?: boolean};
const V1_CTA: CtaLine[] = [
  {text: 'SEND THIS TO'},
  {text: 'THAT ONE GUY', red: true},
  {text: 'IN YOUR RIDING GROUP.', small: true},
];

const CX = VIDEO.width / 2;
const HALF_MAX = SAFE_X1 - CX; // 380

/** Simple outline camera glyph (generic, not the Instagram logo artwork). */
const InstaGlyph: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={COLORS.white} strokeWidth={2}>
    <rect x={3} y={3} width={18} height={18} rx={5.5} />
    <circle cx={12} cy={12} r={4.2} />
    <circle cx={17.4} cy={6.6} r={0.9} fill={COLORS.white} stroke="none" />
  </svg>
);

export const R4GE_HANDLE = 'r4ge.crew';

/** A centred block of absolutely positioned content (full-width row, text centred on x 540). */
const Row: React.FC<{top: number; children: React.ReactNode; style?: React.CSSProperties}> = ({top, children, style}) => (
  <div style={{position: 'absolute', left: 0, width: VIDEO.width, top, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', ...style}}>
    {children}
  </div>
);

export const R4GEOutro: React.FC<{
  frame: number;
  duration: number;
  logo?: 'white' | 'red';
  handle?: string;
  /** art shown dimmed behind the CTA only */
  ctaBackdrop?: React.ReactNode;
  cta?: CtaLine[];
  /** CTA vertical centre (px) */
  ctaY?: number;
  /** explicit beat frames (override the scaled v1 defaults) */
  ctaOutAt?: number;
  logoHit?: number;
  handleAt?: number;
  /** "THE [R4GE] CODE" kicker above the logo */
  seriesKicker?: boolean;
  tagline?: string;
  /** join CTA under the logo (v2): big title (red) at `at`, then a red "link in bio" pill at `subAt`.
   *  With it, the logo block moves up so title, pill, handle and tagline all sit above y ≈1300. */
  join?: {title: string; sub: string; at: number; subAt: number};
}> = ({frame, duration, logo = 'white', handle = R4GE_HANDLE, ctaBackdrop, cta = V1_CTA, ctaY = 800, ctaOutAt, logoHit, handleAt, seriesKicker, tagline, join}) => {
  const k = Math.max(0.6, duration / 180);
  const T = (f: number) => Math.round(f * k);
  const f = frame;
  const maxW = HALF_MAX * 2 - 40; // 720
  const big = Math.min(...cta.filter((l) => !l.small).map((l) => fitSize(l.text, 'headline', maxW, 132, -0.01)));
  const small = Math.round(big * 0.42);

  const outAt = ctaOutAt ?? T(76);
  const hit = logoHit ?? T(OUTRO_LOGO_HIT);
  const hAt = handleAt ?? T(112);
  const ctaIn = ramp(f, 0, T(14), EASE.out);
  const ctaOut = ramp(f, outAt, outAt + 12, EASE.in);
  const ctaK = ctaIn * (1 - ctaOut);

  const lf = f - hit;
  const logoK = ramp(lf, 0, 14, EASE.out);
  const logoScale = 1.04 - 0.04 * logoK;
  const tagK = ramp(f, hAt, hAt + 12, EASE.out);
  const logoW = 680;
  const logoH = (logoW * 1000) / 3654;
  const logoCy = join ? 730 : 820;
  const joinTop = logoCy + logoH / 2 + 58;
  const joinSize = 104;
  const pillTop = joinTop + joinSize * 1.05 + 22;
  const handleTop = join ? pillTop + 66 + 46 : logoCy + logoH / 2 + 80;
  const ctaH = cta.reduce((h, l) => h + (l.small ? small * 1.08 + 34 : big * 1.08), 0);
  const kickerH = 46;
  const wordmarkW = (kickerH * 0.62 * 3654) / 699;

  return (
    <AbsoluteFill style={{background: COLORS.bg, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 70% 42% at 50% 44%, #1B1B1D 0%, ${COLORS.bg} 72%)`}} />
      {ctaK > 0.001 && ctaBackdrop ? <AbsoluteFill style={{opacity: ctaK}}>{ctaBackdrop}</AbsoluteFill> : null}
      {ctaK > 0.001 && (
        <Row top={ctaY - ctaH / 2} style={{opacity: ctaK, transform: `translateY(${((1 - ctaIn) * 36 - ctaOut * 16).toFixed(1)}px)`}}>
          {cta.map((l, i) => (
            <div
              key={i}
              style={{
                fontFamily: l.small ? FONTS.body : FONTS.headline,
                fontStretch: l.small ? undefined : FONTS.headlineStretch,
                fontWeight: l.small ? 600 : 900,
                fontSize: l.small ? small : big,
                lineHeight: 1.08,
                letterSpacing: l.small ? '0.18em' : '-0.01em',
                color: l.red ? COLORS.red : l.small ? 'rgba(245,245,245,0.72)' : COLORS.white,
                marginTop: l.small ? 34 : 0,
                whiteSpace: 'nowrap',
                textShadow: '0 4px 24px rgba(0,0,0,0.6)',
              }}
            >
              {l.text}
            </div>
          ))}
        </Row>
      )}
      {lf >= 0 && (
        <>
          {seriesKicker && (
            <Row top={logoCy - logoH / 2 - kickerH - 58} style={{opacity: logoK}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 16, height: kickerH, fontFamily: FONTS.body, fontWeight: 700, fontSize: 30, letterSpacing: '0.32em', color: 'rgba(245,245,245,0.78)'}}>
                <span>THE</span>
                <Img src={staticFile('brand/r4ge-wordmark-red.png')} style={{width: wordmarkW, display: 'block'}} />
                <span style={{marginRight: '-0.32em'}}>CODE</span>
              </div>
            </Row>
          )}
          <div style={{position: 'absolute', left: CX - logoW / 2, top: logoCy - logoH / 2, width: logoW, opacity: logoK, transform: `scale(${logoScale.toFixed(4)})`}}>
            <Img src={staticFile(`brand/r4ge-logo-${logo}.png`)} style={{width: '100%', display: 'block'}} />
          </div>
        </>
      )}
      {join && f >= join.at && (
        <Row top={joinTop} style={{opacity: ramp(f, join.at, join.at + 8, EASE.out), transform: `translateY(${((1 - ramp(f, join.at, join.at + 10, EASE.out)) * 20).toFixed(1)}px)`}}>
          <div style={{fontFamily: FONTS.headline, fontStretch: FONTS.headlineStretch, fontWeight: 900, fontSize: joinSize, lineHeight: 1.05, letterSpacing: '-0.01em', color: COLORS.red, whiteSpace: 'nowrap', textShadow: '0 4px 24px rgba(0,0,0,0.6)'}}>{join.title}</div>
        </Row>
      )}
      {join && f >= join.subAt && (
        <Row top={pillTop} style={{opacity: ramp(f, join.subAt, join.subAt + 6, EASE.out), transform: `scale(${(0.94 + 0.06 * ramp(f, join.subAt, join.subAt + 8, EASE.out)).toFixed(3)})`}}>
          <div style={{display: 'inline-flex', alignItems: 'center', gap: 14, height: 66, padding: '0 34px', borderRadius: 999, background: COLORS.red, fontFamily: FONTS.body, fontWeight: 800, fontSize: 36, letterSpacing: '0.16em', color: COLORS.white, whiteSpace: 'nowrap'}}>
            <span style={{marginRight: '-0.16em'}}>{join.sub}</span>
          </div>
        </Row>
      )}
      {tagK > 0 && (
        <Row top={handleTop} style={{opacity: tagK, transform: `translateY(${((1 - tagK) * 12).toFixed(1)}px)`, whiteSpace: 'nowrap'}}>
          <div style={{display: 'inline-flex', alignItems: 'center', gap: 18, padding: '14px 30px', borderRadius: 999, border: '2px solid rgba(245,245,245,0.22)', fontFamily: FONTS.body, fontWeight: 600, fontSize: 40, letterSpacing: '0.02em', color: COLORS.white}}>
            <InstaGlyph size={40} />
            <span>@{handle}</span>
          </div>
          {tagline && (
            <div style={{marginTop: 44, fontFamily: FONTS.body, fontWeight: 500, fontStyle: 'italic', fontSize: 34, letterSpacing: '0.01em', color: 'rgba(245,245,245,0.7)'}}>{tagline}</div>
          )}
        </Row>
      )}
      <Grain frame={f} opacity={0.035} />
    </AbsoluteFill>
  );
};
