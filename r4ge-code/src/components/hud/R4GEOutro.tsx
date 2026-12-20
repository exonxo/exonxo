import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {COLORS, FONTS} from '../../brand/tokens';
import {EASE, ramp} from '../../lib/anim';
import {Grain} from '../fx/Grain';
import {SAFE_CX, SAFE_W, SAFE_X0, fitSize} from './metrics';

/**
 * Outro v2: premium, minimal (client note: "too many elements"). Designed for 180 f; timings scale with `duration`.
 *   0–14    CTA block rises in as ONE unit (no word-by-word slams): SEND THIS TO / THAT ONE GUY / IN YOUR RIDING GROUP.
 *   76–88   CTA fades out
 *   92      LOGO: clean fade + 1.04→1 settle (bass hit lands here). No splat, flash, ring or shake.
 *   ≥106    logo fully static to the end (aesthetic rule R1)
 *   112–124 the Instagram handle (@r4ge.crew) fades in under it. Nothing else on screen (client: logo + handle).
 * The R4GE mark is ALWAYS the PNG.
 */
export const OUTRO_LOGO_HIT = 92; // at duration 180

const CTA: {text: string; red?: boolean; small?: boolean}[] = [
  {text: 'SEND THIS TO'},
  {text: 'THAT ONE GUY', red: true},
  {text: 'IN YOUR RIDING GROUP.', small: true},
];

/** Simple outline camera glyph (generic, not the Instagram logo artwork). */
const InstaGlyph: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={COLORS.white} strokeWidth={2}>
    <rect x={3} y={3} width={18} height={18} rx={5.5} />
    <circle cx={12} cy={12} r={4.2} />
    <circle cx={17.4} cy={6.6} r={0.9} fill={COLORS.white} stroke="none" />
  </svg>
);

export const R4GE_HANDLE = 'r4ge.crew';

export const R4GEOutro: React.FC<{frame: number; duration: number; logo?: 'white' | 'red'; handle?: string; /** art shown dimmed behind the CTA only */ ctaBackdrop?: React.ReactNode}> = ({frame, duration, logo = 'white', handle = R4GE_HANDLE, ctaBackdrop}) => {
  const k = Math.max(0.6, duration / 180);
  const T = (f: number) => Math.round(f * k);
  const f = frame;
  const maxW = SAFE_W - 60;
  const big = Math.min(...CTA.filter((l) => !l.small).map((l) => fitSize(l.text, 'headline', maxW, 132, -0.01)));
  const small = Math.round(big * 0.42);

  const ctaIn = ramp(f, 0, T(14), EASE.out);
  const ctaOut = ramp(f, T(76), T(88), EASE.in);
  const ctaK = ctaIn * (1 - ctaOut);

  const lf = f - T(OUTRO_LOGO_HIT);
  const logoK = ramp(lf, 0, 14, EASE.out);
  const logoScale = 1.04 - 0.04 * logoK;
  const tagK = ramp(f, T(112), T(124), EASE.out);
  const logoW = SAFE_W - 170;
  const logoCy = 820;
  const logoH = (logoW * 1000) / 3654;

  return (
    <AbsoluteFill style={{background: COLORS.bg, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 70% 42% at 50% 44%, #1B1B1D 0%, ${COLORS.bg} 72%)`}} />
      {ctaK > 0.001 && ctaBackdrop ? <AbsoluteFill style={{opacity: ctaK}}>{ctaBackdrop}</AbsoluteFill> : null}
      {ctaK > 0.001 && (
        <div style={{position: 'absolute', left: SAFE_X0 + 30, width: maxW, top: 640, textAlign: 'center', opacity: ctaK, transform: `translateY(${((1 - ctaIn) * 36 - ctaOut * 16).toFixed(1)}px)`}}>
          {CTA.map((l, i) => (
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
              }}
            >
              {l.text}
            </div>
          ))}
        </div>
      )}
      {lf >= 0 && (
        <div style={{position: 'absolute', left: SAFE_CX - logoW / 2, top: logoCy - logoH / 2, width: logoW, opacity: logoK, transform: `scale(${logoScale.toFixed(4)})`}}>
          <Img src={staticFile(`brand/r4ge-logo-${logo}.png`)} style={{width: '100%', display: 'block'}} />
        </div>
      )}
      {tagK > 0 && (
        <div style={{position: 'absolute', left: SAFE_X0, width: SAFE_W, top: logoCy + logoH / 2 + 80, textAlign: 'center', opacity: tagK, transform: `translateY(${((1 - tagK) * 12).toFixed(1)}px)`, whiteSpace: 'nowrap'}}>
          <div style={{display: 'inline-flex', alignItems: 'center', gap: 18, padding: '14px 30px', borderRadius: 999, border: '2px solid rgba(245,245,245,0.22)', fontFamily: FONTS.body, fontWeight: 600, fontSize: 40, letterSpacing: '0.02em', color: COLORS.white}}>
            <InstaGlyph size={40} />
            <span>@{handle}</span>
          </div>
        </div>
      )}
      <Grain frame={f} opacity={0.035} />
    </AbsoluteFill>
  );
};
