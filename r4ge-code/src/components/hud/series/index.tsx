import React from 'react';
import {AbsoluteFill} from 'remotion';
import {EASE, ramp} from '../../../lib/anim';
import {C4, T} from '../../edu4/kit';
import {BW_FILTER} from '../../fx/BrandTexture';
import {R4GEOutro} from '../R4GEOutro';
import {SeriesTag} from '../ep02/common';

/**
 * THE SERIES FRAME: the one intro and the one outro of every episode (docs/DESIGN-SYSTEM.md section 3).
 * Change them here only, so all episodes stay the same.
 */

/** Red band over the running picture from frame 1: series tag, then the title in one or two lines. `out` = frame it slides away (omit = it stays for the shot). */
export const SeriesIntro: React.FC<{f: number; ep: string; title: string[]; out?: number}> = ({f, ep, title, out}) => {
  const h = title.length > 1 ? 500 : 420;
  const k = out === undefined ? 0 : ramp(f, out, out + 9, EASE.in);
  if (k >= 1) return null;
  return (
    <AbsoluteFill style={{transform: `translateY(${(-k * (h + 10)).toFixed(1)}px)`}}>
      <AbsoluteFill style={{background: C4.red, height: h}} />
      <SeriesTag size={30} ink="#FFFFFF" wordmark="white" ep={ep} style={{position: 'absolute', left: 72, top: 262}} />
      <AbsoluteFill><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        {title.map((t, i) => <T key={t} x={72} y={384 + i * 84} t={t} size={78} face="head" anchor="start" fill="#FFFFFF" maxW={900} rc={`si-${i}`} />)}
      </svg></AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * EPISODE 1's OUTRO, for every episode (client: "take outro from episode 1 always"). Two pages on charcoal:
 *   1. the episode's closing words (white line, red line) over a dimmed black-and-white frame of the episode
 *   2. THE R4GE CODE, the logo (with the R4GE sting), JOIN US., LINK IN BIO, @r4ge.crew, the tagline
 * Only the two closing lines and the backdrop change between episodes. A long white line may be given as two rows
 * (three strings: white, white, red), so the type stays large; two strings behave exactly as before.
 */
export const OUTRO = {LEN: 132, PAGE1_OUT: 42, LOGO: 50, JOIN: 58, LINK: 72} as const;
export const SeriesOutro: React.FC<{f: number; lines: [string, string] | [string, string, string]; backdrop?: React.ReactNode}> = ({f, lines, backdrop}) => (
  <R4GEOutro
    frame={f + 3}
    duration={OUTRO.LEN}
    logo="white"
    ctaBackdrop={backdrop ? <AbsoluteFill style={{opacity: 0.42, filter: BW_FILTER}}>{backdrop}</AbsoluteFill> : undefined}
    cta={lines.map((text, i) => (i === lines.length - 1 ? {text, red: true} : {text}))}
    ctaY={760}
    ctaOutAt={OUTRO.PAGE1_OUT}
    logoHit={OUTRO.LOGO}
    handleAt={OUTRO.LINK + 4}
    seriesKicker
    tagline="We grow together, RAGE together."
    join={{title: 'JOIN US.', sub: 'LINK IN BIO', at: OUTRO.JOIN, subAt: OUTRO.LINK}}
    look="post"
  />
);
