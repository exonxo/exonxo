import React from 'react';
import {AbsoluteFill} from 'remotion';
import {RiderFront} from '../../../components/characters';
import {C4, Pill, T, faceWidth, pk} from '../../../components/edu4/kit';
import {VerdictMark} from '../../../components/hud/ep03/common';
import {DownshiftDemonstration} from '../../../components/edu5/DownshiftDemonstration';
import {ClutchHandAnimation, ThrottleHandAnimation} from '../../../components/edu5/instruments';
import {PracticeLane} from '../../../components/env/ep03/PracticeLane';
import {poseOf} from '../../../components/edu4/ControlledStopDemonstration';
import {EASE, ramp} from '../../../lib/anim';
import {Inset} from '../../ep03b/scenes/b_insets';
import {L, LaneRigNode, PX, laneCam, mixCam} from '../../ep03b/scenes/b_rig';
import {PadPair} from '../../ep04/scenes/PadPair';
import {EASY, PRA, praT} from '../maps';
import {Cam, FrameSvg, LOOK, Place, bt, useSF} from './common';

const r02 = bt('practice', 'r02_arre');
const c15 = bt('practice', 'c15_congrats');

/** engine-off rehearsal on a paddock stand */
const Rehearsal: React.FC<{f: number}> = ({f}) => {
  const cyc = (f % 52) / 52;
  const pull = ramp(cyc, 0.05, 0.22, EASE.inOut) * (1 - ramp(cyc, 0.6, 0.92, EASE.inOut));
  const blip = Math.sin(Math.PI * ramp(cyc, 0.32, 0.56));
  const cam = laneCam(1.24, 520, 1228);
  const x = 230;
  return (
    <AbsoluteFill>
      <Cam {...cam}>
        <PracticeLane frame={f} surface="asphalt" scroll={300} cones={[{x: 420, row: 'far'}, {x: 1240, row: 'far'}]}>
          <Place x={880} y={L.laneTop + 10} s={2.3}><RiderFront look={LOOK.CAPTAIN} frame={f} pose="crossed" headTurn={-0.5} mood="focused" /></Place>
          <LaneRigNode f={f} b={{who: 'CHAPRII', x, dist: 0, speed: 0, pose: poseOf('CHAPRII'), headlight: false}} />
          <Place x={x} y={L.laneY} s={PX}><path d="M -34 1 L 0 -30 L 26 1 Z M -40 1 H 32" fill="none" stroke="#161516" strokeWidth={7} strokeLinejoin="round" /><path d="M -34 1 L 0 -30 L 26 1 Z M -40 1 H 32" fill="none" stroke={C4.red} strokeWidth={4} strokeLinejoin="round" /></Place>
        </PracticeLane>
      </Cam>
      <FrameSvg>
        <Pill x={540} y={322} t="REHEARSE: ENGINE OFF" size={50} face="head" k={pk(f, 3, 9)} rc="s7-r" />
        <Pill x={540} y={414} t="ON A STAND. DON'T FORCE THE GEAR LEVER." size={33} bg={C4.amber} fg={C4.ink} k={pk(f, 14, 9)} rc="s7-r2" />
        {([['CLUTCH HAND', 300, <ClutchHandAnimation key="c" look={LOOK.CHAPRII} pull={pull} />, pull], ['THROTTLE HAND', 780, <ThrottleHandAnimation key="t" look={LOOK.CHAPRII} open={0.45 * blip} />, 0.45 * blip]] as const).map(([t, cx, art, g]) => (
          <g key={t}>
            <Inset cx={cx} cy={604} r={114} k={pk(f, 8, 9)} gauge={g} gaugeColor={C4.good}>{art}</Inset>
            <g opacity={ramp(f, 10, 16)}><rect x={cx - faceWidth(t, 'label', 28) / 2 - 15} y={740} width={faceWidth(t, 'label', 28) + 30} height={46} rx={10} fill="rgba(22,21,22,0.92)" /><T x={cx} y={773} t={t} size={28} fill="#FFFFFF" rc={`s7-i${cx}`} /></g>
          </g>
        ))}
      </FrameSvg>
    </AbsoluteFill>
  );
};

export const S7Practice: React.FC = () => {
  const f = useSF();
  if (f < PRA.RIDE) return <Rehearsal f={f} />;
  if (f >= PRA.TALK) {
    const wide = laneCam(1.24, 540, 1262);
    const cam = f < c15.from - 4 ? laneCam(1.55, 300, 1262) : mixCam(laneCam(1.55, 800, 1262), wide, ramp(f, c15.from + 24, c15.from + 44, EASE.inOut));
    return <PadPair f={f} cam={cam}
      chap={{pose: 'thumbsUp', poseFrom: 'shrug', mix: ramp(f, r02.from + 12, r02.from + 24, EASE.inOut), turn: 0.35, mood: 'happy', emote: {kind: 'sparkle', at: r02.from + 2, dur: 90, side: -1, size: 1.2}}}
      cap={{pose: 'clap', poseFrom: 'crossed', mix: ramp(f, c15.from - 2, c15.from + 8, EASE.inOut) * (1 - ramp(f, c15.from + 34, c15.from + 46, EASE.inOut)), turn: -0.45, mood: 'happy'}} />;
  }
  const t = praT(f);
  const doing = f >= PRA.DO;
  return (
    <AbsoluteFill>
      <DownshiftDemonstration f={f} t={t} spec={EASY} who="CHAPRII" roll={0.42} tone={C4.good} dash={ramp(f, PRA.RIDE + 4, PRA.RIDE + 12)} targetK={t > 0.56 ? 1 : 0}
        insets={doing ? [pk(f, PRA.DO, 9), pk(f, PRA.DO + 2, 9), pk(f, PRA.DO + 4, 9)] : [0, 0, 0]} steps={ramp(f, PRA.DO, PRA.DO + 7)}
        extra={() => <Place x={580} y={L.laneTop - 10} s={2.0}><RiderFront look={LOOK.CAPTAIN} frame={f} pose={f > PRA.OK ? 'thumbsUp' : 'crossed'} poseFrom="crossed" poseMix={ramp(f, PRA.OK, PRA.OK + 9, EASE.inOut)} headTurn={-0.5} mood="focused" /></Place>} />
      <FrameSvg>
        {!doing ? <g opacity={1 - ramp(f, PRA.DO - 7, PRA.DO - 1)}>
          <Pill x={540} y={322} t="LOW SPEED, CLOSED AREA" size={48} face="head" k={pk(f, PRA.RIDE + 3, 9)} rc="s7-1" />
          <Pill x={540} y={424} t="EXPERIENCED SUPERVISION" size={44} face="head" k={pk(f, PRA.RIDE + 30, 9)} rc="s7-2" />
          <Pill x={540} y={526} t="PRACTICE BEFORE PERFORMANCE." size={40} face="head" bg={C4.good} fg={C4.ink} k={pk(f, PRA.SMO, 9)} rc="s7-3" />
        </g> : null}
        <VerdictMark x={840} y={1060} r={54} kind="good" k={pk(f, PRA.OK, 9)} />
      </FrameSvg>
    </AbsoluteFill>
  );
};
