import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {HighwaySide, HIGHWAY} from '../../../components/env/HighwaySide';
import {MotoRider, BIKE} from '../../../components/moto';
import {BRO, CAPTAIN, RIDER_ADV, RIDER_TOUR} from '../../../components/characters/looks';
import {BroCam} from '../../../components/hud/BroCam';
import {TeachTitle} from '../../../components/hud/Teach';
import {CinematicTransition} from '../../../components/hud/CinematicTransition';
import {COLORS, FONTS} from '../../../brand/tokens';
import {EASE, noise1, ramp} from '../../../lib/anim';
import {local, voWordOf, SCENES} from '../timeline';
import {HeadlineScrim, Place, toPx} from './common';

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

/** THE [R4GE wordmark PNG] CODE • EP. 01 — the brand mark is never typeset. */
const SeriesTag: React.FC<{frame: number; exitAt: number; y: number}> = ({frame, exitAt, y}) => {
  if (frame < 0) return null;
  const k = ramp(frame, 0, 10, EASE.out) * (1 - ramp(frame, exitAt, exitAt + 8, EASE.in));
  if (k <= 0) return null;
  const h = 30;
  return (
    <div style={{position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', opacity: k}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '10px 20px', background: 'rgba(13,13,13,0.82)', borderRadius: 6, fontFamily: FONTS.mono, fontWeight: 700, fontSize: 26, letterSpacing: '0.1em', color: COLORS.white}}>
        <span>THE</span>
        <Img src={staticFile('brand/r4ge-wordmark-red.png')} style={{height: h * 0.72, width: (h * 0.72 * 3654) / 699, display: 'block'}} />
        <span>CODE</span>
        <span style={{color: COLORS.red}}>•</span>
        <span>EP. 01</span>
      </div>
    </div>
  );
};

export const S1Hook: React.FC = () => {
  const f = useCurrentFrame();
  const t = Math.min(f, S1.freeze);
  const head = toPx(broX(S1.freeze), G, S, BIKE.sport.pose.head as [number, number]);
  const scrim = ramp(f, S1.title - 4, S1.title + 4) * (1 - ramp(f, S1.titleOut, S1.titleOut + 8));
  return (
    <AbsoluteFill style={{background: COLORS.bg}}>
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
      <HeadlineScrim k={scrim} top={250} height={470} />
      <TeachTitle frame={f - S1.title} lines={['GROUP RIDING', '101']} colors={[COLORS.white, COLORS.red]} y={330} maxSize={124} exitAt={S1.titleOut - S1.title} />
      <SeriesTag frame={f - S1.title - 6} exitAt={S1.titleOut - S1.title - 6} y={612} />
      <CinematicTransition frame={f - S1.whip} type="whip" duration={10} />
    </AbsoluteFill>
  );
};
