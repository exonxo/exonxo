import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BrakeLeverCloseup, ClutchLeverCloseup, RearBrakePedalCloseup} from '../../../components/edu4/Closeups';
import {STOP_RUN, STOP_VIEW, controls, poseOf, type StopView} from '../../../components/edu4/ControlledStopDemonstration';
import {C4, T, faceWidth} from '../../../components/edu4/kit';
import {PracticeLane, type LaneCone} from '../../../components/env/ep03/PracticeLane';
import {VerdictMark} from '../../../components/hud/ep03/common';
import {POSE_HEAD_TILT} from '../../../components/moto/poses';
import {EASE, ramp} from '../../../lib/anim';
import {Inset} from '../../ep03b/scenes/b_insets';
import {runAt} from '../../ep03b/scenes/b_motion';
import {L, LaneRigNode, PX, camPt, frontPx, kmh, rigPt} from '../../ep03b/scenes/b_rig';
import {Cam} from '../../ep03b/scenes/common';
import {CLUTCH_BLUE, LOOK} from './common';

/**
 * Ep11's copy of Ep04's ControlledStopDemonstration (same run, same rider, same close-ups, same clock `sim`), changed
 * where this film's colour code and brief differ:
 *   - the brake gauges are red (hydraulic brakes) and the clutch gauge is CLUTCH_BLUE;
 *   - the rear pedal eases as the weight moves forward and the rear unloads (`rearOf`);
 *   - the first step reads CLOSE THE THROTTLE; the step strip starts below the app header (y 266);
 *   - no cue board and no painted stop box.
 */
const FRONT_REST = 9000;
/** Rear pedal 0..1: builds with the front brake, then eases as the load moves to the front tyre. */
export const rearOf = (sim: number, brake: number) => brake * 0.72 * (1 - 0.55 * ramp(sim, 7.5, 15, EASE.inOut));

/** Inset centres (x for right foot, left hand, right hand) and their row. */
export const INSET = {y: 568, r: 112, x: [204, 540, 876] as const};
export const STEP_NAMES = ['CLOSE THE THROTTLE', 'BOTH BRAKES', 'CLUTCH IN', 'STAY UPRIGHT'] as const;

export const TechniqueStop: React.FC<{
  f: number; sim: number; view?: StopView;
  /** close-ups: 0..1 pop each (right hand, right foot, left hand) */
  insets?: [number, number, number];
  /** step strip: 0..1 visibility */
  steps?: number;
}> = ({f, sim, view = STOP_VIEW, insets = [0, 0, 0], steps = 0}) => {
  const run = STOP_RUN;
  const v = 'ronin' as const;
  const c = controls(run, sim);
  const {m} = c;
  const rear = rearOf(sim, c.brake);
  const rest = runAt(run, 9999).x;
  const wx = FRONT_REST - frontPx(v) - rest + m.x;
  const {bx, cam} = view;
  const scroll = wx - bx;
  const pose = poseOf('CAPTAIN');
  const look = LOOK.CAPTAIN;
  const at = (p: [number, number]) => camPt(cam, rigPt(v, bx, L.laneY, PX, p, m.dive));
  const cones: LaneCone[] = Array.from({length: 26}, (_, i) => ({x: 400 + i * 420, row: 'far' as const}));
  const foot = m.stopped ? ramp(sim, run.stopAt + 2, run.stopAt + 9, EASE.inOut) : 0;
  const marks: [string, number, string][] = [
    [STEP_NAMES[0], 1 - c.throttle / 0.55, C4.steel],
    [STEP_NAMES[1], sim > 14 ? 1 : c.brake, C4.red],
    [STEP_NAMES[2], c.clutch, CLUTCH_BLUE],
    [STEP_NAMES[3], m.stopped ? 1 : 0, C4.good],
  ];
  const {y: iy, r, x: ix} = INSET;
  return (
    <AbsoluteFill>
      <Cam {...cam}>
        <PracticeLane frame={f} surface="asphalt" scroll={scroll} cones={cones}>
          <LaneRigNode f={f} b={{who: 'CAPTAIN', x: bx, dist: m.x, dive: m.dive, load: 0.35 * m.load, speed: kmh(m.v) * 0.3, pose, headTilt: POSE_HEAD_TILT.seatedRelaxed, brake: m.braking, farFoot: foot}} />
        </PracticeLane>
      </Cam>
      <AbsoluteFill>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <Inset cx={ix[0]} cy={iy} r={r} k={insets[1]} anchor={at([64, -31])} gauge={rear} gaugeColor={C4.red}>
            <RearBrakePedalCloseup look={look} reach={c.foot} press={rear} />
          </Inset>
          <Inset cx={ix[1]} cy={iy} r={r} k={insets[2]} anchor={at([pose.hand[0] - 3, pose.hand[1] - 2])} gauge={c.clutch} gaugeColor={CLUTCH_BLUE}>
            <ClutchLeverCloseup look={look} reach={c.clutchReach} pull={c.clutch} />
          </Inset>
          <Inset cx={ix[2]} cy={iy} r={r} k={insets[0]} anchor={at([pose.hand[0] + 3, pose.hand[1] + 1])} gauge={c.brake} gaugeColor={C4.red}>
            <BrakeLeverCloseup look={look} throttle={c.throttle} reach={c.reach} squeeze={c.brake} />
          </Inset>
          {(['RIGHT HAND', 'RIGHT FOOT', 'LEFT HAND'] as const).map((t, i) => {
            const x = [ix[2], ix[0], ix[1]][i];
            const k = Math.min(1, insets[i]);
            const w = faceWidth(t, 'label', 28) + 30;
            return k > 0.01 ? <g key={t} opacity={k}><rect x={x - w / 2} y={iy + r + 22} width={w} height={46} rx={10} fill={i === 2 ? '#1F4E7A' : 'rgba(22,21,22,0.92)'} /><T x={x} y={iy + r + 55} t={t} size={28} fill="#FFFFFF" rc={`tq-in${i}`} /></g> : null;
          })}
          {steps > 0.01 ? (
            <g opacity={steps}>
              {marks.map(([t, k, col], i) => {
                const x = 72 + (i % 2) * 474;
                const y = 266 + Math.floor(i / 2) * 76;
                const on = k > 0.5;
                return (
                  <g key={t}>
                    <rect x={x} y={y} width={462} height={66} rx={14} fill="rgba(22,21,22,0.92)" />
                    <rect x={x} y={y + 58} width={462 * Math.min(1, k)} height={8} rx={4} fill={col} />
                    <T x={x + 66} y={y + 44} t={t} size={34} anchor="start" fill={on ? '#FFFFFF' : '#B8BCC2'} rc={`tq-m${i}`} maxW={384} />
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
