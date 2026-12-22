import React from 'react';
import {AbsoluteFill} from 'remotion';
import {RiderFront} from '../../../components/characters';
import {frontAnchors} from '../../../components/characters/RiderFront';
import {Emote} from '../../../components/characters/v3/Emote';
import {PracticeLane} from '../../../components/env/ep03/PracticeLane';
import {CueBoard} from '../../../components/edu4/StoppingDistanceDiagram';
import {poseOf} from '../../../components/edu4/ControlledStopDemonstration';
import {C4, Pill, pk} from '../../../components/edu4/kit';
import {VerdictMark} from '../../../components/hud/ep03/common';
import {EASE, ramp, shake} from '../../../lib/anim';
import {brakeRun, runAt} from '../../ep03b/scenes/b_motion';
import {L, LaneRigNode, contactPx, frontPx, laneCam, mixCam} from '../../ep03b/scenes/b_rig';
import {Cam, Flash, FrameSvg, LOOK, Place, bt, useSF, wd} from './common';
import {PadPair} from './PadPair';

const r01 = bt('reality', 'r01_easy');
const c01 = bt('reality', 'c01_visor');
const ex = bt('reality', 'exercise');
const fr = bt('reality', 'freeze');
const c02 = bt('reality', 'c02_right');

/* the exercise (t = frames since the cut): same speed, same cue; one brakes promptly, one late */
const CUE = 16;
const runC = brakeRun({t0: -10, v0: 16, brakeAt: CUE + 9, rise: 12, dist: 400, len: 200, diveCm: 5});
const runR = brakeRun({t0: -10, v0: 16, brakeAt: CUE + 33, rise: 6, dist: 420, len: 200, diveCm: 5.4});
export const REAL = {EX: ex.from, CUE: ex.from + CUE, C_STOP: ex.from + runC.stopAt, R_BRAKE: ex.from + CUE + 33, R_STOP: ex.from + runR.stopAt, FREEZE: fr.from, IN: c02.from - 8};
const YC = 1243;
const YR = 1342;

const Exercise: React.FC<{t: number; f: number}> = ({t, f}) => {
  const c = runAt(runC, t);
  const r = runAt(runR, t);
  const sx = 250 - 215 * ramp(t, 8, 90, EASE.inOut);
  const W0 = 2000;
  const scroll = W0 + c.x - sx;
  const rider = (who: 'CAPTAIN' | 'CHAPRII', m: typeof c, y: number, extra: number, child?: React.ReactNode) => {
    const p = L.toScreen(W0 + m.x, scroll, y);
    return <LaneRigNode f={f} b={{who, x: p.x, dist: m.x, dive: m.dive + extra, load: m.load, speed: 0, pose: poseOf(who), brake: m.braking, farFoot: m.stopped ? 1 : 0}} y={y} s={p.s}>{child}</LaneRigNode>;
  };
  // poor coordination: the late, uneven squeeze makes the fork and the rider bob (no lock, no skid)
  const wob = r.braking && !r.stopped ? 1.5 * Math.sin(t * 0.55) : 0;
  const line = W0 + runAt(runC, 999).x + frontPx('ronin') + 20;
  const board = L.toScreen(line + 210, scroll, L.laneTop - 26);
  const okP = L.toScreen(W0 + c.x + contactPx('ronin') / 2, scroll, YC);
  const lateP = L.toScreen(W0 + r.x + 170, scroll, YR);
  return (
    <Cam {...laneCam(1.07, 540, 1290)}>
      <PracticeLane frame={f} surface="asphalt" scroll={scroll} markers={{stopBox: [line - 170, line]}} cones={[-1, 0, 1, 2, 3, 4].map((i) => ({x: 1700 + i * 380, row: 'far' as const}))}>
        <Place x={board.x} y={board.y} s={1.3}><CueBoard x={0} y={0} on={ramp(t, CUE, CUE + 3)} /></Place>
        {rider('CAPTAIN', c, YC, 0)}
        {rider('CHAPRII', r, YR, wob, <Emote kind="exclaim" frame={t} at={CUE + 30} dur={40} x={poseOf('CHAPRII').head[0]} y={poseOf('CHAPRII').head[1] - 20} side={1} size={1.4} />)}
        <VerdictMark x={okP.x} y={okP.y - 430} r={46} kind="good" k={pk(t, runC.stopAt + 2, 9)} />
        <Pill x={lateP.x - 40} y={lateP.y - 520} t="LATE REACTION" size={36} bg={C4.amber} fg={C4.ink} k={pk(t, CUE + 36, 8)} rc="s1-late" />
      </PracticeLane>
    </Cam>
  );
};

export const S1Reality: React.FC = () => {
  const f = useSF();
  if (f < ex.from) {
    const wEasy = wd('reality', 'r01_easy', 'EASY');
    const cap = f >= c01.from - 4;
    const wide = laneCam(1.1, 540, 1262);
    const onR = laneCam(1.62, 250, 1262);
    const onC = laneCam(1.62, 830, 1262);
    const cam = cap ? mixCam(onC, laneCam(1.72, 830, 1270), ramp(f, c01.from, ex.from)) : mixCam(wide, onR, ramp(f, 0, r01.from + 46, EASE.inOut));
    const wVis = wd('reality', 'c01_visor', 'VISOR');
    const wNot = wd('reality', 'c01_visor', 'AUTOMATICALLY');
    return (
      <PadPair f={f} cam={cam}
        chap={{pose: f < wEasy - 6 ? 'thumbsUp' : 'shrug', poseFrom: f < wEasy - 6 ? 'handsOnHips' : 'thumbsUp', mix: f < wEasy - 6 ? ramp(f, r01.from + 20, r01.from + 32, EASE.inOut) : ramp(f, wEasy - 6, wEasy + 4, EASE.inOut), turn: 0.35, tilt: -4, mood: 'proud', emote: {kind: 'sparkle', at: r01.from + 26, dur: 40, side: -1, size: 1.1}}}
        cap={{pose: f >= wVis - 10 && f < wNot + 40 ? 'tap' : 'crossed', poseFrom: 'crossed', mix: ramp(f, wVis - 10, wVis, EASE.inOut) * (1 - ramp(f, wNot + 28, wNot + 40, EASE.inOut)), turn: -0.45 + 0.45 * ramp(f, wNot, wNot + 12, EASE.inOut), tilt: 4 * ramp(f, wNot, wNot + 12), mood: 'deadpan'}} />
    );
  }
  const t = Math.min(f, REAL.FREEZE) - ex.from;
  const frozen = f >= REAL.FREEZE;
  const k = ramp(f, REAL.IN, REAL.IN + 9, EASE.out);
  const sh = shake(f, REAL.FREEZE, 12, 3, 4);
  const s = 9.4;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={frozen ? {filter: `grayscale(1) contrast(1.15) brightness(0.82) blur(${(3 * k).toFixed(1)}px)`, transform: `translate(${sh.x.toFixed(1)}px, ${sh.y.toFixed(1)}px) scale(1.03)`} : undefined}>
        <Exercise t={t} f={frozen ? REAL.FREEZE : f} />
      </AbsoluteFill>
      {frozen && f < REAL.FREEZE + 4 ? <Flash k={0.7 * (1 - (f - REAL.FREEZE) / 4)} /> : null}
      {k > 0 ? (
        <FrameSvg>
          <g transform={`translate(${540 + 500 * (1 - k)} ${760 - frontAnchors(LOOK.CAPTAIN).head[1] * s}) scale(${s})`}>
            <RiderFront look={LOOK.CAPTAIN} frame={f} pose="crossed" headTurn={-0.5 * (1 - ramp(f, c02.from + 6, c02.from + 16, EASE.inOut))} headPitch={0.25 * Math.sin(Math.PI * ramp(f, c02.from, c02.from + 14))} mood="focused" />
          </g>
        </FrameSvg>
      ) : null}
    </AbsoluteFill>
  );
};
