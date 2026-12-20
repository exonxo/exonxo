import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {R4GEOutro} from '../../../components/hud/R4GEOutro';
import {BroCam} from '../../../components/hud/BroCam';
import {MotoRider, BIKE} from '../../../components/moto';
import {RiderFront} from '../../../components/characters/RiderFront';
import {BRO, CAPTAIN} from '../../../components/characters/looks';
import {COLORS, POST} from '../../../brand/tokens';
import {BW_FILTER} from '../../../components/fx/BrandTexture';
import {ramp} from '../../../lib/anim';
import {SCENES, local, voWordOf} from '../timeline';
import {FormationDiagram} from '../../../components/formation';
import {FrameSvg, Place, toPx} from './common';
import {Bay, BAY} from './Bay';

const L = (g: number) => local('outro', g);
const ID = 'e1_s8_outro';
/** Beats (local frames) — shared with the sound map. */
export const S8 = {
  broCam: 2, // BRO CAM callback (shutter)
  cta: L(voWordOf(ID, 'SEND')) - 4, // "Send this to that one guy…"
  ctaOut: L(voWordOf(ID, 'WANT')) - 12,
  crew: L(voWordOf(ID, 'WANT')) - 4, // "Want a crew that rides like this?" over the formation
  logo: L(voWordOf(ID, 'JOIN')) - 2, // logo + R4GE sting + "JOIN US."
  join: L(voWordOf(ID, 'JOIN')),
  link: L(voWordOf(ID, 'LINK')), // "LINK IN BIO" pill + music resolve
} as const;

/** "A crew that rides like this": the staggered formation from scene 4, rolling. */
const CrewFormation: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill style={{background: COLORS.bg}}>
    <FormationDiagram
      frame={f + 200}
      secondPx={220}
      leaderY={560}
      bikeScale={0.95}
      camera={{s: 1.15, fx: 360, fy: 560, x: 70}}
      numbers={0}
      offsetDim={1}
      offsetLabel="1s+"
      sameTrackDim={1}
      sameTrackLabel="2s+"
    />
  </AbsoluteFill>
);

const BRO_X = 330;
const S = BAY.pxPerCm;
const CAPT_X = 700;

/** Bro (parked at the regroup bay) looks over to the Captain. */
const Callback: React.FC<{f: number}> = ({f}) => (
  <Bay frame={f + 300}>
    <Place x={BRO_X} y={BAY.ground} s={S}>
      <MotoRider variant="sport" look={BRO} frame={f} speed={0} headTilt={-6} />
    </Place>
    <Place x={CAPT_X} y={BAY.standY} s={BAY.scaleAt(BAY.standY)}>
      <RiderFront look={CAPTAIN} frame={f} pose="crossed" headTurn={-0.5} headTilt={4} />
    </Place>
  </Bay>
);

const broHead = () => BAY.toScreen(toPx(BRO_X, BAY.ground, S, BIKE.sport.pose.head as [number, number]));

/** Dimmed callback frame behind the CTA, Bro kept in his BRO CAM bracket. */
const Backdrop: React.FC<{f: number}> = ({f}) => {
  const h = broHead();
  const b = 70;
  const c = 26;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: 0.42, filter: BW_FILTER}}>
        <Callback f={f} />
      </AbsoluteFill>
      <FrameSvg>
        {[
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ].map(([sx, sy], i) => (
          <path key={i} d={`M${h.x + sx * b} ${h.y + sy * b - sy * c} L${h.x + sx * b} ${h.y + sy * b} L${h.x + sx * b - sx * c} ${h.y + sy * b}`} fill="none" stroke={POST.red} strokeWidth={5} />
        ))}
      </FrameSvg>
    </AbsoluteFill>
  );
};

export const S8Outro: React.FC = () => {
  const f = useCurrentFrame();
  if (f < S8.cta) {
    return (
      <AbsoluteFill style={{background: COLORS.bg}}>
        <BroCam frame={f - S8.broCam} target={broHead()} zoomTo={1.35} targetSize={160} focus={{x: 540, y: 1000}} readouts={['GAP: 2 s ✓', 'REGROUPED: ✓']} timecodeStart={SCENES.outro.from}>
          <Callback f={f} />
        </BroCam>
      </AbsoluteFill>
    );
  }
  const o = f - S8.cta;
  const crewK = ramp(f, S8.crew - 2, S8.crew + 4) * (1 - ramp(f, S8.logo - 6, S8.logo));
  return (
    <AbsoluteFill style={{background: COLORS.bg, opacity: ramp(o, 0, 4)}}>
      <R4GEOutro
        frame={o}
        duration={SCENES.outro.dur - S8.cta}
        logo="white"
        ctaBackdrop={<Backdrop f={f} />}
        cta={[{text: 'SEND THIS TO'}, {text: 'THAT ONE GUY.', red: true}, {text: 'who disappears after the first toll plaza.', small: true}]}
        ctaY={760}
        ctaOutAt={S8.ctaOut - S8.cta}
        logoHit={S8.logo - S8.cta}
        handleAt={S8.link - S8.cta + 4}
        seriesKicker
        tagline="We grow together, RAGE together."
        join={{title: 'JOIN US.', sub: 'LINK IN BIO', at: S8.join - S8.cta, subAt: S8.link - S8.cta}}
        look="post"
      />
      {crewK > 0.001 && (
        <AbsoluteFill style={{opacity: crewK, filter: BW_FILTER}}>
          <CrewFormation f={f} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
