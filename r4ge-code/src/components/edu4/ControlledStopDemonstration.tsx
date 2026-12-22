import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BIKE_OF, Cam, LOOK, Place, type Who} from '../../episodes/ep03b/scenes/common';
import {L, LaneRigNode, PX, camPt, frontPx, kmh, laneCam, rigPt, type CamSpec} from '../../episodes/ep03b/scenes/b_rig';
import {brakeRun, runAt, type BrakeRun} from '../../episodes/ep03b/scenes/b_motion';
import {Inset} from '../../episodes/ep03b/scenes/b_insets';
import {EASE, ramp} from '../../lib/anim';
import {PracticeLane, type LaneCone} from '../env/ep03/PracticeLane';
import {VerdictMark} from '../hud/ep03/common';
import {BIKE, type BikePose} from '../moto';
import {POSE_HEAD_TILT, seatedRelaxed} from '../moto/poses';
import {BrakeLeverCloseup, ClutchLeverCloseup, RearBrakePedalCloseup} from './Closeups';
import {CueBoard} from './StoppingDistanceDiagram';
import {C4, T, faceWidth} from './kit';

/**
 * One coordinated emergency stop on the closed training pad. A single simulation time `sim` (frames of
 * real time) drives EVERYTHING: throttle, front lever, rear pedal, clutch, fork, wheels, distance.
 *   sim 0–4   throttle closes          sim 1–15  both brakes build progressively
 *   sim 4–12  clutch comes in (after the brakes have started, never delaying them)
 * Play it at any rate (freeze, slow motion, real time) and the actions stay in sync.
 */
export const STOP_RUN: BrakeRun = brakeRun({t0: -200, v0: 38, brakeAt: 1, rise: 14, dist: 860, len: 420, diveCm: 5.4});
export const PRACTICE_RUN: BrakeRun = brakeRun({t0: -300, v0: 13, brakeAt: 1, rise: 14, dist: 300, len: 520, diveCm: 4.2});
export const controls = (run: BrakeRun, sim: number) => {
  const m = runAt(run, sim);
  return {m, throttle: 0.55 * (1 - ramp(sim, 0, 4, EASE.inOut)), reach: ramp(sim, -1, 3, EASE.inOut), brake: Math.min(1, m.p / 0.78), foot: ramp(sim, -1, 3, EASE.inOut), clutchReach: ramp(sim, 2, 6, EASE.inOut), clutch: ramp(sim, 5, 12, EASE.inOut)};
};
/** px from the lane origin of the front tyre at rest. */
const FRONT_REST = 9000;

export type StopView = {bx: number; cam: CamSpec};
export const STOP_VIEW: StopView = {bx: 250, cam: laneCam(1.3, 480, 1228)};

export const poseOf = (who: Who): BikePose => (who === 'CAPTAIN' ? seatedRelaxed('ronin') : BIKE[BIKE_OF[who].variant].pose);

export const ControlledStopDemonstration: React.FC<{
  f: number; sim: number; run?: BrakeRun; who?: Who; view?: StopView; cueOn: number;
  /** close-ups: 0..1 pop each (right hand, right foot, left hand) */
  insets?: [number, number, number];
  /** step strip: 0..1 visibility */
  steps?: number;
  extra?: (scroll: number) => React.ReactNode;
  emote?: React.ReactNode;
  /** px from the resting front tyre to the cue board */
  cueDx?: number;
  /** false = no painted stop box (its line runs behind burned-in captions) */
  stopBox?: boolean;
}> = ({f, sim, run = STOP_RUN, who = 'CAPTAIN', view = STOP_VIEW, cueOn, insets = [0, 0, 0], steps = 0, extra, emote, cueDx = 210, stopBox = true}) => {
  const v = BIKE_OF[who].variant;
  const c = controls(run, sim);
  const {m} = c;
  const rest = runAt(run, 9999).x;
  const wx = FRONT_REST - frontPx(v) - rest + m.x;
  const {bx, cam} = view;
  const scroll = wx - bx;
  const pose = poseOf(who);
  const look = LOOK[who];
  const at = (p: [number, number]) => camPt(cam, rigPt(v, bx, L.laneY, PX, p, m.dive));
  const cones: LaneCone[] = Array.from({length: 26}, (_, i) => ({x: 400 + i * 420, row: 'far' as const}));
  const foot = m.stopped ? ramp(sim, run.stopAt + 2, run.stopAt + 9, EASE.inOut) : 0;
  const cue = L.toScreen(FRONT_REST + cueDx, scroll, L.laneTop - 22);
  const marks: [string, number][] = [['THROTTLE OFF', 1 - c.throttle / 0.55], ['BOTH BRAKES', sim > 14 ? 1 : c.brake], ['CLUTCH IN', c.clutch], ['STAY UPRIGHT', m.stopped ? 1 : 0]];
  return (
    <AbsoluteFill>
      <Cam {...cam}>
        <PracticeLane frame={f} surface="asphalt" scroll={scroll} cones={cones} markers={stopBox ? {stopBox: [FRONT_REST - 330, FRONT_REST + 60]} : undefined}>
          {extra?.(scroll)}
          <Place x={cue.x} y={cue.y} s={1.25}><CueBoard x={0} y={0} on={cueOn} /></Place>
          <LaneRigNode f={f} b={{who, x: bx, dist: m.x, dive: m.dive, load: 0.35 * m.load, speed: kmh(m.v) * 0.3, pose, headTilt: who === 'CAPTAIN' ? POSE_HEAD_TILT.seatedRelaxed : 0, brake: m.braking, farFoot: foot}}>{emote}</LaneRigNode>
        </PracticeLane>
      </Cam>
      <AbsoluteFill>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <Inset cx={204} cy={556} r={118} k={insets[1]} anchor={at([64, -31])} gauge={c.brake * 0.62} gaugeColor={C4.good}>
            <RearBrakePedalCloseup look={look} reach={c.foot} press={c.brake * 0.7} />
          </Inset>
          <Inset cx={540} cy={556} r={118} k={insets[2]} anchor={at([pose.hand[0] - 3, pose.hand[1] - 2])} gauge={c.clutch} gaugeColor="#7FB4FF">
            <ClutchLeverCloseup look={look} reach={c.clutchReach} pull={c.clutch} />
          </Inset>
          <Inset cx={876} cy={556} r={118} k={insets[0]} anchor={at([pose.hand[0] + 3, pose.hand[1] + 1])} gauge={c.brake} gaugeColor={C4.good}>
            <BrakeLeverCloseup look={look} throttle={c.throttle} reach={c.reach} squeeze={c.brake} />
          </Inset>
          {(['RIGHT HAND', 'RIGHT FOOT', 'LEFT HAND'] as const).map((t, i) => {
            const x = [876, 204, 540][i];
            const k = Math.min(1, insets[i]);
            const w = faceWidth(t, 'label', 28) + 30;
            return k > 0.01 ? <g key={t} opacity={k}><rect x={x - w / 2} y={692} width={w} height={46} rx={10} fill="rgba(22,21,22,0.92)" /><T x={x} y={725} t={t} size={28} fill="#FFFFFF" rc={`cs-${i}`} /></g> : null;
          })}
          {steps > 0.01 ? (
            <g opacity={steps}>
              {marks.map(([t, k], i) => {
                const x = 72 + (i % 2) * 474;
                const y = 250 + Math.floor(i / 2) * 76;
                const on = k > 0.5;
                return (
                  <g key={t}>
                    <rect x={x} y={y} width={462} height={66} rx={14} fill="rgba(22,21,22,0.92)" />
                    <rect x={x} y={y + 58} width={462 * Math.min(1, k)} height={8} rx={4} fill={C4.good} />
                    <T x={x + 66} y={y + 45} t={t} size={36} anchor="start" fill={on ? '#FFFFFF' : '#B8BCC2'} rc={`cs-m${i}`} maxW={380} />
                    <circle cx={x + 35} cy={y + 32} r={17} fill="none" stroke="#6A6E76" strokeWidth={4} />
                    <VerdictMark x={x + 35} y={y + 32} r={19} kind="good" k={ramp(k, 0.5, 0.85)} />
                  </g>
                );
              })}
            </g>
          ) : null}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** The four actions on one clock: they overlap, they are not a queue. */
export const OverlapTimeline: React.FC<{f: number; at: number; playTo: number}> = ({f, at, playTo}) => {
  const rows: [string, number, number, string][] = [['THROTTLE OFF', 0, 0.12, C4.steel], ['BOTH BRAKES', 0.03, 1, C4.red], ['CLUTCH IN', 0.12, 1, '#7FB4FF'], ['STAY UPRIGHT', 0, 1, C4.good]];
  const X = 420;
  const W = 588;
  const p = ramp(f, at + 6, playTo, (x) => x);
  return (
    <g>
      {rows.map(([t, a, b, col], i) => {
        const y = 480 + i * 128;
        const w = Math.max(0, Math.min(p, b) - a) * W;
        return (
          <g key={t}>
            <T x={72} y={y + 53} t={t} size={38} anchor="start" rc={`ot-${i}`} maxW={320} k={ramp(f, at + i * 2, at + i * 2 + 7)} />
            <rect x={X} y={y} width={W} height={76} rx={12} fill="#E2DCCF" />
            {w > 2 ? <rect x={X + a * W} y={y} width={w} height={76} rx={12} fill={col} stroke={C4.ink} strokeWidth={5} /> : null}
          </g>
        );
      })}
      <path d={`M ${X + p * W} 456 V 956`} stroke={C4.ink} strokeWidth={7} />
      <circle cx={X + p * W} cy={452} r={14} fill={C4.ink} />
    </g>
  );
};
