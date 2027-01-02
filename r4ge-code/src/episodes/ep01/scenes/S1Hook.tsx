import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {HighwaySide, HIGHWAY} from '../../../components/env/HighwaySide';
import {MotoRider, BIKE} from '../../../components/moto';
import {BRO, CAPTAIN, RIDER_ADV, RIDER_TOUR} from '../../../components/characters/looks';
import {BroCam} from '../../../components/hud/BroCam';
import {CinematicTransition} from '../../../components/hud/CinematicTransition';
import {COLORS, FONTS, POST} from '../../../brand/tokens';
import {Halftone} from '../../../components/fx/BrandTexture';
import {Grain} from '../../../components/fx/Grain';
import {fitSize} from '../../../components/hud/metrics';
import {EASE, noise1, ramp} from '../../../lib/anim';
import {local, voWordOf, SCENES} from '../timeline';
import {Place, toPx} from './common';

const L = (g: number) => local('hook', g);
const ID = 'e1_s1_hook';
/** Beats (local frames) — shared with the sound map. */
export const S1 = {
  title: 10, // "GROUP RIDING 101" on "First group ride?" (inside the first second)
  titleOut: L(voWordOf(ID, 'WITHOUT')) - 4,
  freeze: L(voWordOf(ID, 'THAT')) - 3, // freeze + BRO CAM on "that one guy"
  whip: SCENES.hook.dur - 10, // whip into the briefing
} as const;

const S = 2.25; // px per cm (wider shot than the HighwaySide default so the gap reads)
const G = HIGHWAY.laneY.near;
const GF = HIGHWAY.laneY.far;
const AHEAD_X = 590; // rider ahead (near track)
/** Bro closes the gap: rear axle x over time (crowding the rider ahead). */
const broX = (t: number) => -260 + 300 * ramp(t, 0, S1.freeze, EASE.inOut);

const Shot: React.FC<{t: number}> = ({t}) => {
  const close = ramp(t, 20, S1.freeze, EASE.in);
  return (
    <HighwaySide frame={t + 120} scroll={(t + 120) * 95} time="morning" dhabaSign={false}>
      {/* far track: Captain leading, sweep-side rider behind — properly spaced */}
      <Place x={760} y={GF} s={S * HIGHWAY.farScale}>
        <MotoRider variant="ronin" look={CAPTAIN} frame={t} speed={60} motionBlur />
      </Place>
      <Place x={120} y={GF} s={S * HIGHWAY.farScale}>
        <MotoRider variant="himalayan" look={RIDER_ADV} frame={t} speed={60} motionBlur />
      </Place>
      {/* near track: the rider ahead glances back; Bro crowds him */}
      <Place x={AHEAD_X} y={G} s={S}>
        <MotoRider variant="ktm390adv" look={RIDER_TOUR} frame={t} speed={60} motionBlur headTilt={-4 - close * 10 + Math.sin(t / 5) * 2 * close} />
      </Place>
      <Place x={broX(t)} y={G} s={S}>
        <MotoRider variant="sport" look={BRO} frame={t} speed={60} motionBlur headTilt={6 + close * 8 + noise1(t / 6, 3) * 2} />
      </Place>
    </HighwaySide>
  );
};

/**
 * Title band in the R4GE post look (style sheet "MEET THE CREW"): red ground, halftone from the
 * top-right, ink type, the series tag built around the wordmark PNG (never typeset). It wipes down
 * over the first frames, the headline lands, "101" slams on the bass hit (title + 4), and the band
 * lifts away at titleOut, when the riding shot takes its colour back.
 */
const BAND_H = 800;
const TitleBand: React.FC<{f: number}> = ({f}) => {
  const inK = ramp(f, 0, 8, EASE.out);
  const outK = ramp(f, S1.titleOut, S1.titleOut + 9, EASE.in);
  if (outK >= 1) return null;
  const y = -BAND_H * (1 - inK) - BAND_H * outK;
  const head = 'GROUP RIDING';
  const headSize = Math.min(104, fitSize(head, 'headline', 860, 104, -0.01));
  const headK = ramp(f, S1.title - 2, S1.title + 4, EASE.out);
  const slam = f - (S1.title + 4);
  const bigK = ramp(slam, 0, 4, EASE.out);
  const bigScale = slam < 0 ? 0 : 1.14 - 0.14 * ramp(slam, 0, 6, EASE.out);
  const tagK = ramp(f, S1.title + 8, S1.title + 14, EASE.out);
  const tagH = 30;
  const type: React.CSSProperties = {fontFamily: FONTS.headline, fontStretch: FONTS.headlineStretch, fontWeight: 900, color: POST.ink, whiteSpace: 'nowrap', textTransform: 'uppercase'};
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: BAND_H, transform: `translateY(${y.toFixed(1)}px)`, background: POST.red, overflow: 'hidden'}}>
      <Halftone pitch={12} at="100% 0%" reach="110% 80%" />
      <div style={{position: 'absolute', left: 0, width: 1080, top: 296, textAlign: 'center', opacity: headK, transform: `translateY(${((1 - headK) * 24).toFixed(1)}px)`}}>
        <div style={{...type, fontSize: headSize, lineHeight: 1, letterSpacing: '-0.01em'}}>{head}</div>
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 404, textAlign: 'center', opacity: bigK, transform: `scale(${bigScale.toFixed(4)})`, transformOrigin: '540px 150px'}}>
        <div style={{...type, fontSize: 300, lineHeight: 0.9, letterSpacing: '-0.02em'}}>101</div>
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 700, display: 'flex', justifyContent: 'center', opacity: tagK}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, ...type, fontSize: 24, letterSpacing: '0.14em'}}>
          <span>THE</span>
          <Img src={staticFile('brand/r4ge-wordmark-black.png')} style={{height: tagH * 0.78, width: (tagH * 0.78 * 3654) / 699, display: 'block'}} />
          <span>CODE</span>
          <span style={{width: 10, height: 10, background: POST.ink, display: 'inline-block'}} />
          <span style={{marginRight: '-0.14em'}}>EP. 01</span>
        </div>
      </div>
      <Grain frame={f} opacity={0.05} />
    </div>
  );
};

export const S1Hook: React.FC = () => {
  const f = useCurrentFrame();
  const t = Math.min(f, S1.freeze);
  const head = toPx(broX(S1.freeze), G, S, BIKE.sport.pose.head as [number, number]);
  // B&W riding shot under the band (the posts' black-and-white riders); colour returns as it lifts
  const bw = 1 - ramp(f, S1.titleOut, S1.titleOut + 9, EASE.inOut);
  const filter = bw > 0.001 ? `grayscale(${bw.toFixed(3)}) contrast(${(1 + 0.25 * bw).toFixed(3)}) brightness(${(1 - 0.05 * bw).toFixed(3)})` : undefined;
  return (
    <AbsoluteFill style={{background: COLORS.bg}}>
      <AbsoluteFill style={{filter}}>
        {f < S1.freeze ? (
          <Shot t={t} />
        ) : (
          <BroCam
            frame={f - S1.freeze}
            target={head}
            zoomTo={1.9}
            targetSize={150}
            focus={{x: 470, y: 980}}
            readouts={['GAP AHEAD: 0.4 s', 'NEEDED: 2 s+']}
            timecodeStart={S1.freeze}
          >
            <Shot t={t} />
          </BroCam>
        )}
      </AbsoluteFill>
      <TitleBand f={f} />
      <CinematicTransition frame={f - S1.whip} type="whip" duration={10} />
    </AbsoluteFill>
  );
};
