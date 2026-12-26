import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {RaceFantasy, RACE} from '../../../components/env/RaceFantasy';
import {Dhaba, DHABA} from '../../../components/env/Dhaba';
import {MotoRider, Motorcycle} from '../../../components/moto';
import {RiderFront} from '../../../components/characters/RiderFront';
import {BRO, CAPTAIN} from '../../../components/characters/looks';
import {HudLabel} from '../../../components/hud/Label';
import {CinematicTransition} from '../../../components/hud/CinematicTransition';
import {SpeedLines} from '../../../components/fx/SpeedLines';
import {EASE, ramp} from '../../../lib/anim';
import {local, voEnd, voStart, voWord} from '../timeline';
import {Cam, Place} from './common';

const L = (g: number) => local('reality', g);
/** Beats (local frames). */
export const S2 = {
  scratch: 66, // record scratch: fantasy -> dhaba
  valentino: L(voWord('02_valentino', 1)), // Captain's helmet tilt lands on "Valentino"
  closeUp: L(voStart('03_parathas')) - 2, // cut to chai + parathas
  clink: L(voWord('03_parathas', 3)), // tea clink on "PARATHAS"
  backWide: L(voWord('03_parathas', 5)) - 4, // back to the deadpan wide for "podium finish"
  pluck: L(voEnd('03_parathas')) + 3, // comedic bass pluck right after "finish."
} as const;

const Fantasy: React.FC<{f: number}> = ({f}) => {
  const push = 1 + ramp(f, 0, S2.scratch, EASE.inOut) * 0.08;
  const s = RACE.pxPerCm;
  return (
    <Cam s={push} fx={540} fy={1200}>
      <RaceFantasy frame={f} confetti={1}>
        <Place x={540 - 75 * s} y={RACE.groundY} s={s}>
          <MotoRider variant="sport" look={BRO} frame={f} speed={140} motionBlur headTilt={Math.sin(f / 5) * 5 - 4} />
        </Place>
      </RaceFantasy>
      <SpeedLines frame={f} type="horizontal" speed={-80} opacity={0.35} band={[1150, 1650]} />
    </Cam>
  );
};

/** The dhaba wide: Captain beside his Ronin staring at Bro; Bro by his sportbike. */
const DhabaWide: React.FC<{f: number}> = ({f}) => {
  const s = DHABA.pxPerCm;
  const bs = DHABA.backPxPerCm;
  const tilt = ramp(f, S2.valentino - 2, S2.valentino + 8, EASE.out) * 7 - ramp(f, S2.closeUp - 10, S2.closeUp, EASE.inOut) * 3;
  const broPose = f >= S2.backWide ? 'facepalm' : f >= S2.valentino ? 'shrug' : 'idle';
  const broMix = f >= S2.backWide ? ramp(f, S2.backWide, S2.backWide + 8) : ramp(f, S2.valentino + 4, S2.valentino + 12);
  const push = 1 + ramp(f, S2.scratch, S2.closeUp, EASE.inOut) * 0.05;
  return (
    <Cam s={push} fx={700} fy={1150}>
      <Dhaba frame={f} variant="reality">
        {/* back row: Bro + his parked sportbike */}
        <Place x={300} y={DHABA.backGroundY} s={bs}>
          <Motorcycle variant="sport" frame={0} headlight={false} />
        </Place>
        <Place x={300 + 175 * bs} y={DHABA.backGroundY + 6} s={bs}>
          <RiderFront look={BRO} frame={f} pose={broPose} poseFrom={broPose === 'facepalm' ? 'shrug' : 'idle'} poseMix={broMix} headTurn={0.35} />
        </Place>
        {/* front: Captain's black Ronin + Captain */}
        <Place x={DHABA.parkingX[0] + 10} y={DHABA.groundY} s={s}>
          <Motorcycle variant="ronin" frame={0} headlight={false} />
        </Place>
        <Place x={845} y={DHABA.groundY} s={s}>
          <RiderFront look={CAPTAIN} frame={f} pose="crossed" headTilt={tilt} headTurn={-0.45} />
        </Place>
      </Dhaba>
    </Cam>
  );
};

export const S2Reality: React.FC = () => {
  const f = useCurrentFrame();
  const inFantasy = f < S2.scratch;
  const inClose = f >= S2.closeUp && f < S2.backWide;
  return (
    <AbsoluteFill style={{background: '#0D0D0D'}}>
      {inFantasy ? <Fantasy f={f} /> : inClose ? <Dhaba frame={f} variant="reality" foreground clinkAt={S2.clink} /> : <DhabaWide f={f} />}

      <HudLabel kind="expectation" text="EXPECTATION: WORLD CHAMPIONSHIP" frame={f - 6} y={300} exitAt={S2.scratch - 6} />
      <HudLabel kind="reality" text="REALITY: BREAKFAST RIDE" frame={f - S2.scratch - 4} y={640} />

      <CinematicTransition frame={f - (S2.scratch - 4)} type="glitch" duration={8} />
      <CinematicTransition frame={f - (S2.closeUp - 3)} type="whip" duration={6} />
      <CinematicTransition frame={f - (S2.backWide - 3)} type="whip" duration={6} direction={1} />
    </AbsoluteFill>
  );
};
