import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {HighwaySide, HIGHWAY} from '../../../components/env/HighwaySide';
import {MotoRider} from '../../../components/moto';
import {BRO, CAPTAIN} from '../../../components/characters/looks';
import {Speedometer, SpeedLimitSign, VILLAGE} from '../../../components/roadkit';
import {RuleList, TeachTitle} from '../../../components/hud/Teach';
import {CinematicTransition} from '../../../components/hud/CinematicTransition';
import {COLORS} from '../../../brand/tokens';
import {EASE, ramp} from '../../../lib/anim';
import {local, voWordOf} from '../timeline';
import {HeadlineScrim, Place} from './common';

const L = (g: number) => local('pace', g);
const ID = 'e1_s3_pace';

/**
 * Scene 3 "Keep a steady, legal pace that everyone can comfortably follow. It's a breakfast ride,
 * not a qualifying lap." Three road conditions, one rule: the pace follows the limit, the road and
 * the slowest rider. All km/h values are ILLUSTRATIVE (tagged on screen).
 */
const STEADY = L(voWordOf(ID, 'STEADY'));
const LEGAL = L(voWordOf(ID, 'LEGAL'));
const EVERYONE = L(voWordOf(ID, 'EVERYONE'));
const COMFORT = L(voWordOf(ID, 'COMFORTABLY'));
const BREAKFAST = L(voWordOf(ID, 'BREAKFAST'));
const QUALIFYING = L(voWordOf(ID, 'QUALIFYING'));

/** Beats (local frames) — shared with the sound map. */
export const S3 = {
  /** Bro eases off to the group pace */
  settle: STEADY + 2,
  village: EVERYONE - 8,
  fog: COMFORT - 4,
  punch: BREAKFAST - 6,
  not: L(voWordOf(ID, 'NOT')),
  lap: QUALIFYING,
  speedoTicks: [] as number[],
};
S3.speedoTicks.push(S3.settle, S3.village + 6, S3.fog + 6);

type Cond = 'highway' | 'village' | 'fog';
const condAt = (f: number): Cond => (f < S3.village ? 'highway' : f < S3.fog ? 'village' : 'fog');

/** Bro's speed (illustrative): starts over the limit, settles to the group pace, then follows the road. */
const SPEED_KEYS = [
  {at: 0, kmh: 94},
  {at: S3.settle, kmh: 94},
  {at: S3.settle + 26, kmh: 80},
  {at: S3.village + 2, kmh: 80},
  {at: S3.village + 22, kmh: 40},
  {at: S3.fog + 2, kmh: 40},
  {at: S3.fog + 24, kmh: 30},
];
const LIMIT: Record<Cond, number> = {highway: 80, village: 40, fog: 80};
const CAPTION: Record<Cond, string> = {highway: 'OPEN HIGHWAY', village: 'VILLAGE ROAD', fog: 'LOW VISIBILITY'};

/** Side-view rider scale (as in scene 1): smaller than the lane's true scale so two bikes fit in frame. */
const SV = 2.4;
const Road: React.FC<{f: number; cond: Cond}> = ({f, cond}) => {
  const spd = cond === 'highway' ? 80 : cond === 'village' ? 40 : 30;
  if (cond === 'village') {
    const {laneY} = VILLAGE;
    return (
      <HighwaySide frame={f + 300} scroll={(f + 300) * 34} condition="village" speedBlur={0.5}>
        <Place x={560} y={laneY.far} s={SV * 0.94}>
          <MotoRider variant="ronin" look={CAPTAIN} frame={f} speed={spd} motionBlur />
        </Place>
        <Place x={20} y={laneY.near} s={SV}>
          <MotoRider variant="sport" look={BRO} frame={f} speed={spd} motionBlur />
        </Place>
      </HighwaySide>
    );
  }
  const {laneY} = HIGHWAY;
  // Highway: Bro arrives too fast (closing on the Captain), eases off and drops back to a steady gap.
  const close = ramp(f, 0, S3.settle, EASE.out);
  const back = ramp(f, S3.settle, S3.settle + 30, EASE.inOut);
  const broX = cond === 'highway' ? -300 + 420 * close - 140 * back : -60;
  return (
    <HighwaySide
      frame={f}
      scroll={f * (cond === 'highway' ? 68 : 26)}
      dhabaSign={false}
      condition={cond === 'fog' ? 'fog' : 'highway'}
      fogDensity={cond === 'fog' ? 0.75 : undefined}
      speedBlur={cond === 'highway' ? 1 : 0.4}
    >
      <Place x={cond === 'fog' ? 600 : 560} y={laneY.far} s={SV * 0.92}>
        <MotoRider variant="ronin" look={CAPTAIN} frame={f} speed={spd} motionBlur />
      </Place>
      <Place x={broX} y={laneY.near} s={SV}>
        <MotoRider variant="sport" look={BRO} frame={f} speed={spd} motionBlur headTilt={cond === 'highway' && back < 0.5 ? -4 : 2} />
      </Place>
    </HighwaySide>
  );
};

export const S3Pace: React.FC = () => {
  const f = useCurrentFrame();
  const cond = condAt(f);
  const limit = LIMIT[cond];
  const hudOut = S3.punch - 2;
  const hudK = 1 - ramp(f, hudOut, hudOut + 8, EASE.in);
  const active = f < S3.village ? 0 : f < COMFORT ? 1 : 2;
  return (
    <AbsoluteFill style={{background: COLORS.bg}}>
      <Road f={f} cond={cond} />
      <HeadlineScrim k={ramp(f, 2, 10)} top={250} height={560} />

      {/* HUD: Bro's speedo + the posted limit (left), the rule (right) */}
      {hudK > 0.001 && (
        <div style={{position: 'absolute', left: 70, top: 270, width: 330, opacity: hudK * ramp(f, 4, 12)}}>
          <Speedometer keys={SPEED_KEYS} frame={f} width={330} limit={limit} caption={CAPTION[cond]} tag="ILLUSTRATIVE EXAMPLE" />
        </div>
      )}
      {hudK > 0.001 && (
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: hudK * ramp(f, LEGAL - 4, LEGAL + 4)}}>
          <g transform="translate(318 300)">
            <SpeedLimitSign limit={limit} size={96} standalone />
          </g>
        </svg>
      )}
      <RuleList
        frame={f - (LEGAL - 6)}
        title="MATCH THE PACE TO:"
        items={['Speed limit', 'Road conditions', 'Rider ability']}
        itemAt={[4, S3.village - LEGAL + 10, COMFORT - LEGAL + 2]}
        x={440}
        y={300}
        w={460}
        active={active}
        exitAt={hudOut - (LEGAL - 6)}
      />

      {/* Punchline */}
      <TeachTitle frame={f - S3.punch} kicker="IT'S A" kickerColor={COLORS.white} lines={['BREAKFAST RIDE,']} colors={[COLORS.green]} y={290} maxSize={96} />
      <TeachTitle frame={f - (S3.not - 2)} lines={['NOT A', 'QUALIFYING LAP.']} colors={[COLORS.red, COLORS.red]} y={450} maxSize={88} />

      <CinematicTransition frame={f - (S3.village - 4)} type="whip" duration={8} />
      <CinematicTransition frame={f - (S3.fog - 4)} type="whip" duration={8} />
    </AbsoluteFill>
  );
};
