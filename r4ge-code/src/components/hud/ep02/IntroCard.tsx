import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {POST} from '../../../brand/tokens';
import {EASE, ramp, shake} from '../../../lib/anim';
import {Halftone, WordmarkWall} from '../../fx/BrandTexture';
import {Grain} from '../../fx/Grain';
import {textWidth} from '../metrics';
import {CREW, CrewKey, DISPLAY, SMALL, slamScale} from './common';

/**
 * Character introduction over the freeze-frame (the episode turns the frozen scene B&W with BW_FILTER).
 * One system, varied per guy: a tilted slab (red + halftone, or charcoal + wordmark wall) wipes in,
 * the hero name SLAMS, then the bike chip and two stat rows. A stripe in the character's accent runs
 * along the slab's lower edge. Optional white shutter flash on the freeze.
 *
 * Beats (absolute frames): at = slab wipes in (5 f), at+3 = name slam (INTRO_SLAM, SFX frame),
 * bike at+7, stats at+9 / at+12, exitAt (default at+60 ≈ 2 s) = wipes off (8 f).
 * Default: slab centre y 620 (height follows the content, ≈ 600–700 px), text left-aligned at x 92 (align 'right': right edge 900).
 */
export const INTRO_SLAM = 3;

export type IntroData = {
  key: CrewKey;
  /** name lines; the LAST line is the giant hero line */
  name: string[];
  bike: string;
  stats: [string, string][];
  ground: 'red' | 'charcoal';
  no: number;
};

/** Brief data (docs/EP02-BRIEF.md). Bike lines use model names only (no maker marks/logos). */
export const INTRO: Record<'LATIF' | 'CHAPRII' | 'CREATOR' | 'PLAN' | 'NOMAD', IntroData> = {
  LATIF: {key: 'LATIF', name: ['THE LATE', 'LATIF'], bike: 'CB350RS · black & yellow', stats: [['ETA', 'Always 5 minutes'], ['Punctuality', 'Unavailable']], ground: 'red', no: 1},
  CHAPRII: {key: 'CHAPRII', name: ['THE', 'CHAPRII'], bike: 'R15 · black & blue', stats: [['MotoGP contract', 'Imaginary'], ['Confidence', 'Excessive']], ground: 'charcoal', no: 2},
  CREATOR: {key: 'CREATOR', name: ['THE CONTENT', 'CREATOR'], bike: 'Himalayan 450 · Hanle black', stats: [['Camera storage', 'Full'], ['Photo delivery', 'Pending since 2023']], ground: 'red', no: 3},
  PLAN: {key: 'PLAN', name: ['THE MAN', 'WITH A PLAN'], bike: 'Classic 350 · halcyon green', stats: [['Preparedness', '100%'], ['Patience', 'Limited']], ground: 'charcoal', no: 4},
  NOMAD: {key: 'NOMAD', name: ['THE NICOTINE', 'NOMAD'], bike: 'Xpulse 210 · blue', stats: [['Break interval', '50 km'], ['Last cigarette', 'Allegedly']], ground: 'red', no: 5},
};

const TEXT_W = 808; // x 92 .. 900

export const IntroCard: React.FC<{
  frame: number;
  at?: number;
  exitAt?: number;
  data: IntroData;
  /** override the ground (default from data) */
  ground?: 'red' | 'charcoal';
  align?: 'left' | 'right';
  /** slab vertical centre */
  y?: number;
  /** white shutter flash on the freeze (default true) */
  flash?: boolean;
  total?: number;
}> = ({frame: f, at = 0, exitAt, data, ground, align = 'left', y = 620, flash = true, total = 5}) => {
  const end = exitAt ?? at + 60;
  if (f < at || f >= end + 8) return null;
  const t = f - at;
  const red = (ground ?? data.ground) === 'red';
  const right = align === 'right';
  const dir = right ? 1 : -1;
  const accent = CREW[data.key].accent;
  const inK = ramp(t, 0, 5, EASE.out);
  const outK = ramp(f, end, end + 8, EASE.in);
  const slabX = dir * (1 - inK) * 1300 - dir * outK * 1300;
  const tilt = right ? 3 : -3;
  const sh = shake(f, at + INTRO_SLAM, 16, 3.2, at);

  const ink = red ? POST.ink : POST.white;
  const lead = red ? POST.white : POST.red;
  const sub = red ? 'rgba(22,21,22,0.72)' : POST.muted;
  const hero = data.name[data.name.length - 1];
  const leadLines = data.name.slice(0, -1);
  const heroSize = Math.min(220, TEXT_W / textWidth(hero, 'headline', 1, -0.02));
  const leadSize = Math.min(84, TEXT_W / Math.max(...leadLines.map((l) => textWidth(l, 'headline', 1, -0.01)), 1));
  const heroT = t - INTRO_SLAM;
  // slab height follows the content (top pad 54 + kicker 40 + 26 + lead + hero + 30 + chip 54 + 26 + stats + bottom pad 46)
  const SLAB_H = Math.round(54 + 40 + 26 + leadLines.length * leadSize * 0.95 + 4 + heroSize * 0.9 + 30 + 54 + 26 + data.stats.length * 66 + 46);
  const stagger = (d: number) => ramp(t, d, d + 6, EASE.out);
  const slide = (k: number) => `translateX(${(dir * (1 - k) * 60).toFixed(1)}px)`;
  const ta: React.CSSProperties['textAlign'] = right ? 'right' : 'left';
  const rowJustify = right ? 'flex-end' : 'flex-start';

  const flashK = flash ? 1 - ramp(t, 0, 5, EASE.out) : 0;

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {flashK > 0.01 && <AbsoluteFill style={{background: '#FFFFFF', opacity: 0.7 * flashK}} />}
      <div style={{position: 'absolute', left: -120, top: y - SLAB_H / 2, width: 1320, height: SLAB_H, transform: `translate(${(slabX + sh.x).toFixed(1)}px, ${sh.y.toFixed(1)}px) rotate(${(tilt + sh.r).toFixed(3)}deg)`}}>
        {/* slab */}
        <div style={{position: 'absolute', inset: 0, background: red ? POST.red : POST.charcoal, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.45)'}}>
          {red ? <Halftone pitch={13} at={right ? '0% 100%' : '100% 0%'} reach="90% 110%" /> : <WordmarkWall angle={-16 - tilt} />}
          <Grain frame={f} opacity={0.05} />
        </div>
        {/* accent stripe */}
        <div style={{position: 'absolute', left: 0, right: 0, bottom: -22, height: 22, background: accent}} />
        <div style={{position: 'absolute', left: 0, right: 0, bottom: -30, height: 8, background: POST.ink}} />
        {/* content (undo the slab's left offset so x is frame x) */}
        <div style={{position: 'absolute', left: 120 + 92, top: 54, width: TEXT_W, textAlign: ta}}>
          {/* kicker */}
          <div style={{display: 'flex', alignItems: 'center', justifyContent: rowJustify, gap: 18, height: 40, opacity: stagger(1), transform: slide(stagger(1))}}>
            <Img src={staticFile(`brand/r4ge-logo-${red ? 'black' : 'white'}.png`)} style={{height: 34, width: (34 * 3654) / 1000, display: 'block'}} />
            <div style={{width: 3, height: 30, background: ink, opacity: 0.5}} />
            <div style={{...SMALL, fontWeight: 600, fontSize: 24, letterSpacing: '0.18em', color: sub}}>
              CREW FILE {String(data.no).padStart(2, '0')}/{String(total).padStart(2, '0')}
            </div>
          </div>
          {/* lead name lines */}
          <div style={{marginTop: 26, opacity: stagger(1), transform: slide(stagger(1))}}>
            {leadLines.map((l, i) => (
              <div key={i} style={{...DISPLAY, fontSize: leadSize, lineHeight: 0.95, letterSpacing: '-0.01em', color: lead}}>
                {l}
              </div>
            ))}
          </div>
          {/* hero (slam) */}
          <div style={{height: heroSize * 0.9, marginTop: 4}}>
            {heroT >= 0 && (
              <div
                style={{
                  ...DISPLAY,
                  fontSize: heroSize,
                  lineHeight: 0.9,
                  letterSpacing: '-0.02em',
                  color: ink,
                  transformOrigin: right ? '100% 60%' : '0% 60%',
                  transform: `scale(${slamScale(heroT, 1.45, 3).toFixed(4)})`,
                  opacity: Math.min(1, 0.4 + heroT * 0.3),
                }}
              >
                {hero}
              </div>
            )}
          </div>
          {/* bike chip */}
          <div style={{display: 'flex', justifyContent: rowJustify, marginTop: 30, opacity: stagger(7), transform: slide(stagger(7))}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 14, height: 54, padding: '0 24px 0 18px', borderRadius: 27, background: red ? POST.ink : POST.white}}>
              <div style={{width: 18, height: 18, borderRadius: 9, background: accent, boxShadow: `0 0 0 3px ${red ? POST.ink : POST.white}`}} />
              <div style={{...SMALL, fontWeight: 800, fontSize: 21, letterSpacing: '0.16em', color: red ? POST.red : POST.charcoal}}>RIDES</div>
              <div style={{...SMALL, fontWeight: 600, fontSize: 27, color: red ? POST.white : POST.ink}}>{data.bike}</div>
            </div>
          </div>
          {/* stats */}
          <div style={{marginTop: 26}}>
            {data.stats.map(([label, value], i) => {
              const k = stagger(9 + i * 3);
              return (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    justifyContent: rowJustify,
                    alignItems: 'center',
                    gap: 22,
                    height: 66,
                    borderTop: `2px solid ${red ? 'rgba(22,21,22,0.35)' : 'rgba(255,255,255,0.22)'}`,
                    paddingTop: 2,
                    boxSizing: 'border-box',
                    opacity: k,
                    transform: slide(k),
                  }}
                >
                  <div style={{...SMALL, fontWeight: 600, fontSize: 22, letterSpacing: '0.16em', color: sub, textTransform: 'uppercase', minWidth: right ? undefined : 290}}>{label}</div>
                  <div style={{...SMALL, fontWeight: 800, fontSize: 40, lineHeight: 1.1, color: ink}}>{value}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
