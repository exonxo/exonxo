import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FormationDiagram} from '../../../components/formation';
import {Note, TeachTitle} from '../../../components/hud/Teach';
import {CinematicTransition} from '../../../components/hud/CinematicTransition';
import {COLORS} from '../../../brand/tokens';
import {EASE, ramp} from '../../../lib/anim';
import {local, voWordOf} from '../timeline';
import {HeadlineScrim} from './common';

const L = (g: number) => local('stagger', g);
const ID = 'e1_s4_stagger';
/** Beats (local frames) — shared with the sound map. */
export const S4 = {
  title: L(voWordOf(ID, 'STAGGERED')) - 6,
  thirds: L(voWordOf(ID, 'STAGGERED')),
  alternate: L(voWordOf(ID, 'ALTERNATE')),
  sbsIn: L(voWordOf(ID, 'POSITIONS')) - 2, // brief bad example: never side by side
  sbsOut: L(voWordOf(ID, 'AT')) - 2,
  oneSec: L(voWordOf(ID, '1')),
  /** the km stone reaches the leader here; rider 2 crosses +30 f (1.0 s), rider 3 +60 f (2.0 s) */
  crossAt: L(voWordOf(ID, '2')) - 60,
  twoSec: L(voWordOf(ID, '2')),
  /** the safety note needs ~1.5 s to read before the cut: it follows the second crossing */
  note: L(voWordOf(ID, '2')) + 4,
} as const;

/**
 * Top-down staggered formation in ONE lane (India: leader in the right third, toward the centre line).
 * Time gaps are shown with a fixed roadside km stone and a stopwatch: the crossings are exact
 * (rider 2 is 30 f = 1.0 s behind the leader, rider 3 is 60 f = 2.0 s), and the second crossing
 * lands on the spoken "two".
 */
const CAM = {s: 1.15, fx: 360, fy: 520, x: 70};

export const S4Stagger: React.FC = () => {
  const f = useCurrentFrame();
  const sbs = ramp(f, S4.sbsIn, S4.sbsIn + 12, EASE.inOut) * (1 - ramp(f, S4.sbsOut - 4, S4.sbsOut + 10, EASE.inOut));
  const titleK = ramp(f, S4.title - 4, S4.title + 4);
  return (
    <AbsoluteFill style={{background: COLORS.bg}}>
      <FormationDiagram
        frame={f}
        secondPx={220}
        leaderY={520}
        bikeScale={0.95}
        camera={CAM}
        thirds={ramp(f, S4.thirds, S4.thirds + 14) * (1 - ramp(f, S4.oneSec - 8, S4.oneSec))}
        numbers={ramp(f, S4.alternate, S4.alternate + 12)}
        sideBySide={sbs}
        sideBySideText={['NEVER SIDE BY SIDE', 'NO ROOM TO SWERVE']}
        offsetDim={ramp(f, S4.oneSec, S4.oneSec + 18)}
        offsetLabel="1s+ OFFSET"
        sameTrackDim={ramp(f, S4.twoSec, S4.twoSec + 18)}
        sameTrackLabel="2s+ SAME TRACK"
        timing={{crossAt: S4.crossAt, progress: ramp(f, S4.crossAt - 18, S4.crossAt - 6), stopwatch: {x: 645, y: 498}}}
      />
      <HeadlineScrim k={titleK} top={236} height={270} />
      <TeachTitle frame={f - S4.title} lines={['STAGGERED', 'FORMATION']} kicker="CLEAR, STRAIGHT ROAD" kickerColor={COLORS.green} y={262} maxSize={78} exitAt={S4.note - S4.title - 6} />
      <Note frame={f - S4.note} text="Minimum intervals in favourable conditions. Allow more space when necessary." w={760} y={330} />
      <CinematicTransition frame={f + 5} type="whip" duration={10} />
    </AbsoluteFill>
  );
};
