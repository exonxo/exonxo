import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {HighwaySide, HIGHWAY} from '../../../components/env/HighwaySide';
import {MotoRider, BIKE} from '../../../components/moto';
import {BRO, CAPTAIN, RIDER_ADV} from '../../../components/characters/looks';
import {BroCam} from '../../../components/hud/BroCam';
import {Headline} from '../../../components/hud/Headline';
import {EpisodeCard} from '../../../components/hud/EpisodeCard';
import {ComicAccent} from '../../../components/fx/ComicAccents';
import {SpeedLines} from '../../../components/fx/SpeedLines';
import {ImpactFrame} from '../../../components/fx/ImpactFrame';
import {EASE, ramp, noise1} from '../../../lib/anim';
import {HeadlineScrim, Place, toPx} from './common';

/** Beats (local frames) — shared with the sound table. */
export const S1 = {
  // Council fix: the title must be on screen within the first second.
  rev: 4, // Bro blips the throttle
  lean: 8, // starts edging out
  freeze: 20, // FREEZE before the manoeuvre develops
  headline: 26, // headline slam + impact frame (0.87 s)
} as const;

const SPEED = 60; // km/h, legal group cruising
const BRO_X = 70;
const BRO_S = 3.6;

/** The frozen-able highway shot. `t` = animation time (stops at the freeze). */
const Shot: React.FC<{t: number}> = ({t}) => {
  const near = HIGHWAY.laneY.near;
  const far = HIGHWAY.laneY.far;
  const fs = HIGHWAY.pxPerCm * HIGHWAY.farScale;
  // Bro edges forward + outward (toward the centre line) before the freeze.
  const edge = ramp(t, S1.lean, S1.freeze + 10, EASE.in);
  const twitch = t >= S1.rev && t < S1.rev + 8 ? Math.sin((t - S1.rev) * 2.2) * 3 : 0;
  return (
    <HighwaySide frame={t} scroll={t * 95} time="morning" dhabaSign={false}>
      {/* far lane: group ahead (Captain leading), properly spaced */}
      <Place x={680} y={far} s={fs}>
        <MotoRider variant="ronin" look={CAPTAIN} frame={t} speed={SPEED} motionBlur />
      </Place>
      <Place x={-560} y={far} s={fs}>
        <MotoRider variant="himalayan" look={RIDER_ADV} frame={t} speed={SPEED} motionBlur />
      </Place>
      {/* near lane: Bro, impatient */}
      <g transform={`translate(${edge * 70 + twitch} ${-edge * 22})`}>
        <Place x={BRO_X} y={near} s={BRO_S}>
          <MotoRider
            variant="sport"
            look={BRO}
            frame={t}
            speed={SPEED + edge * 25}
            motionBlur
            headTilt={6 + edge * 10 + noise1(t / 6, 3) * 2}
            lean={-edge * 3}
          />
        </Place>
      </g>
    </HighwaySide>
  );
};

/** Bro's helmet in frame px at the freeze (BroCam target). */
const broHelmet = () => {
  const p = toPx(BRO_X, HIGHWAY.laneY.near, BRO_S, BIKE.sport.pose.head as [number, number]);
  const edge = ramp(S1.freeze, S1.lean, S1.freeze + 10, EASE.in);
  return {x: p.x + edge * 70, y: p.y - edge * 22};
};

export const S1Hook: React.FC = () => {
  const f = useCurrentFrame();
  const t = Math.min(f, S1.freeze);
  const target = broHelmet();
  return (
    <AbsoluteFill style={{background: '#0D0D0D'}}>
      {f < S1.freeze ? (
        <AbsoluteFill>
          <Shot t={t} />
          <SpeedLines frame={f} type="horizontal" speed={-60} opacity={0.25 + ramp(f, S1.lean, S1.freeze) * 0.45} />
          <ComicAccent kind="exclaim" frame={f - S1.rev} x={target.x + 120} y={target.y - 140} size={110} rotate={12} />
          <ComicAccent kind="puff" frame={f - S1.rev} x={BRO_X - 40} y={HIGHWAY.laneY.near - 90} size={120} />
        </AbsoluteFill>
      ) : (
        <BroCam
          frame={f - S1.freeze}
          target={target}
          zoomTo={2.5}
          targetSize={150}
          focus={{x: 520, y: 900}}
          readouts={['EGO: 9000', 'MODE: MAIN CHARACTER']}
          timecodeStart={S1.freeze}
        >
          <Shot t={t} />
        </BroCam>
      )}
      <HeadlineScrim k={ramp(f, S1.headline - 6, S1.headline)} top={210} height={560} />
      <Headline
        frame={f - S1.headline}
        lines={["BRO THINKS HE'S", 'THE MAIN', 'CHARACTER']}
        highlight={[2]}
        y={470}
        maxSize={128}
      />
      <ImpactFrame frame={f - S1.headline} cx={540} cy={470} inner={260} />
      <EpisodeCard frame={f} episode="01" exitAt={S1.headline - 6} />
    </AbsoluteFill>
  );
};
