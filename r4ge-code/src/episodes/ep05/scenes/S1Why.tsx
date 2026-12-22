import React from 'react';
import {AbsoluteFill} from 'remotion';
import {RiderFront} from '../../../components/characters';
import {Emote} from '../../../components/characters/v3/Emote';
import {frontAnchors} from '../../../components/characters/RiderFront';
import {C4, Pill, pk} from '../../../components/edu4/kit';
import {poseOf} from '../../../components/edu4/ControlledStopDemonstration';
import {DownshiftDemonstration} from '../../../components/edu5/DownshiftDemonstration';
import {MISMATCH} from '../../../components/edu5/rev';
import {EASE, ramp, shake} from '../../../lib/anim';
import {laneCam, mixCam} from '../../ep03b/scenes/b_rig';
import {PadPair} from '../../ep04/scenes/PadPair';
import {WHY, whyT} from '../maps';
import {Flash, FrameSvg, LOOK, bt, useSF} from './common';

const r01 = bt('why', 'r01_what');
const c01 = bt('why', 'c01_smooth');

export const S1Why: React.FC = () => {
  const f = useSF();
  if (f < WHY.DEMO) {
    const ask = ramp(f, r01.from + 4, r01.from + 14, EASE.inOut);
    return <PadPair f={f} cam={mixCam(laneCam(1.24, 520, 1262), laneCam(1.6, 270, 1262), ramp(f, 0, 40, EASE.inOut))}
      chap={{pose: 'shrug', poseFrom: 'handsOnHips', mix: ask, turn: 0.4, tilt: -4, mood: 'neutral', emote: {kind: 'question', at: r01.from + 4, dur: r01.len + 20, side: -1, size: 1.15}}}
      cap={{pose: 'crossed', turn: -0.5, mood: 'deadpan'}} />;
  }
  const frozen = f >= WHY.FREEZE;
  const ff = Math.min(f, WHY.FREEZE);
  const k = ramp(f, WHY.IN, WHY.IN + 9, EASE.out);
  const j = f >= WHY.JERK && !frozen ? shake(f, WHY.JERK, 10, 5, 4) : {x: 0, y: 0};
  const s = 9.4;
  const head = poseOf('CHAPRII').head;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `translate(${j.x.toFixed(1)}px, ${j.y.toFixed(1)}px) scale(1.02)`, filter: frozen ? `grayscale(1) contrast(1.12) brightness(${1 - 0.18 * k}) blur(${(3 * k).toFixed(1)}px)` : undefined}}>
        <DownshiftDemonstration f={ff} t={whyT(ff)} spec={MISMATCH} who="CHAPRII" tone={f >= WHY.JERK ? C4.red : C4.amber} dash={1} roll={0.4}
          emote={<Emote kind="exclaim" frame={ff} at={WHY.JERK + 1} dur={60} x={head[0]} y={head[1] - 20} side={-1} size={1.3} />} />
      </AbsoluteFill>
      <FrameSvg>{k < 0.5 ? <Pill x={540} y={420} t="JERK!" size={92} face="head" bg={C4.red} k={pk(f, WHY.JERK + 2, 8)} rc="s1-jerk" /> : null}</FrameSvg>
      {frozen && f < WHY.FREEZE + 4 ? <Flash k={0.6 * (1 - (f - WHY.FREEZE) / 4)} /> : null}
      {k > 0 ? (
        <FrameSvg>
          <g transform={`translate(${540 + 520 * (1 - k)} ${760 - frontAnchors(LOOK.CAPTAIN).head[1] * s}) scale(${s})`}>
            <RiderFront look={LOOK.CAPTAIN} frame={f} pose="crossed" headTurn={-0.5 * (1 - ramp(f, c01.from + 22, c01.from + 34, EASE.inOut))} headTilt={4 * Math.sin(Math.PI * ramp(f, c01.from + 14, c01.from + 40))} mood="deadpan" />
          </g>
        </FrameSvg>
      ) : null}
    </AbsoluteFill>
  );
};
