import React, {useId} from 'react';
import {AbsoluteFill} from 'remotion';
import {BrakeLeverCloseup, ClutchLeverCloseup, RearBrakePedalCloseup} from '../../../components/edu4/Closeups';
import {STOP_VIEW, poseOf, type StopView} from '../../../components/edu4/ControlledStopDemonstration';
import {C4, T, faceWidth} from '../../../components/edu4/kit';
import {PracticeLane, type LaneCone} from '../../../components/env/ep03/PracticeLane';
import {R3} from '../../../components/env/ep03/rough';
import {VerdictMark} from '../../../components/hud/ep03/common';
import {POSE_HEAD_TILT} from '../../../components/moto/poses';
import {EASE, ramp} from '../../../lib/anim';
import {Inset} from '../../ep03b/scenes/b_insets';
import {brakeRun, runAt, type BrakeRun} from '../../ep03b/scenes/b_motion';
import {L, LaneRigNode, PX, camPt, frontPx, kmh, rigPt} from '../../ep03b/scenes/b_rig';
import {Cam} from '../../ep03b/scenes/common';
import {CLUTCH_BLUE, LOOK} from './common';

/**
 * Ep11's own version of Ep04's ControlledStopDemonstration: the same rider, bike, lane and close-ups, driven by one
 * simulation clock `sim` (frames of real time; the brakes begin at sim 0). What differs from Ep04:
 *   - its own run and its own control times (`stopControls`), spaced so that ONE constant slow-motion factor puts
 *     each action on its spoken word. The slow motion never changes rate between actions, so the road and the
 *     wheels can only slow down while the clutch comes in (the film's whole point);
 *   - the brake gauges are red (hydraulic brakes) and the clutch gauge is CLUTCH_BLUE;
 *   - the rear pedal eases as the weight moves forward and the rear unloads;
 *   - the step strip is ticked by the scene (brakes before clutch, upright from the start) and starts at y 266;
 *   - no cue board, no stop box, and the lane's near paint line and seam are covered with plain asphalt, because
 *     they would run behind the spoken captions.
 */
export const TQ_RUN: BrakeRun = brakeRun({t0: -200, v0: 38, brakeAt: 0, rise: 13, dist: 860, len: 420, diveCm: 5.4});

/** Every control of the stop at simulation time `sim`. In real time the whole sequence takes under half a second. */
export const stopControls = (sim: number) => {
  const m = runAt(TQ_RUN, sim);
  const brake = Math.min(1, m.p / 0.78);
  return {
    m,
    /** twist grip: rolled shut before the brakes begin */
    throttle: 0.55 * (1 - ramp(sim, -3.3, -1.2, EASE.inOut)),
    /** right fingers to the lever, right boot to the pedal */
    reach: ramp(sim, -1, 0.35, EASE.inOut),
    brake,
    /** rear pedal: builds with the front brake, then eases as the load moves onto the front tyre */
    rear: brake * 0.72 * (1 - 0.5 * ramp(sim, 6, 14.5, EASE.inOut)),
    /** left fingers to the clutch lever, then the pull: it starts after the brakes are on and never delays them */
    clutchReach: ramp(sim, 8.35, 9.25, EASE.inOut),
    clutch: ramp(sim, 9.1, 13.75, EASE.inOut),
  };
};

/** px from the lane origin of the front tyre at rest. */
const FRONT_REST = 9000;
/** Insets: centres (right foot, left hand, right hand) and radius. With the gauge ring they span x 81..999. */
export const INSET = {y: 562, r: 104, x: [222, 540, 858] as const};
export const STEP_NAMES = ['CLOSE THE THROTTLE', 'BOTH BRAKES', 'CLUTCH IN', 'STAY UPRIGHT'] as const;
/** Lane row from which the ground is repainted as plain asphalt (the near paint line is at 1486, a seam at 1471). */
const PLAIN_FROM = 1392;

export const TechniqueStop: React.FC<{
  f: number; sim: number; view?: StopView;
  /** close-ups: 0..1 pop each (right hand, right foot, left hand) */
  insets?: [number, number, number];
  /** step strip: 0..1 visibility */
  steps?: number;
  /** step strip ticks the scene times to the narration: BOTH BRAKES and STAY UPRIGHT (0..1 each) */
  brakesTick?: number;
  uprightTick?: number;
}> = ({f, sim, view = STOP_VIEW, insets = [0, 0, 0], steps = 0, brakesTick = 0, uprightTick = 0}) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const v = 'ronin' as const;
  const c = stopControls(sim);
  const {m} = c;
  const rest = runAt(TQ_RUN, 9999).x;
  const wx = FRONT_REST - frontPx(v) - rest + m.x;
  const {bx, cam} = view;
  const scroll = wx - bx;
  const pose = poseOf('CAPTAIN');
  const look = LOOK.CAPTAIN;
  const at = (p: [number, number]) => camPt(cam, rigPt(v, bx, L.laneY, PX, p, m.dive));
  const cones: LaneCone[] = Array.from({length: 26}, (_, i) => ({x: 400 + i * 420, row: 'far' as const}));
  const foot = m.stopped ? ramp(sim, TQ_RUN.stopAt + 2, TQ_RUN.stopAt + 9, EASE.inOut) : 0;
  const closed = 1 - c.throttle / 0.55;
  // [name, underline 0..1, tick 0..1, colour]
  const marks: [string, number, number, string][] = [
    [STEP_NAMES[0], closed, ramp(closed, 0.6, 0.95), C4.steel],
    [STEP_NAMES[1], c.brake, brakesTick, C4.red],
    [STEP_NAMES[2], c.clutch, ramp(c.clutch, 0.5, 0.85), CLUTCH_BLUE],
    [STEP_NAMES[3], uprightTick, uprightTick, C4.good],
  ];
  const {y: iy, r, x: ix} = INSET;
  return (
    <AbsoluteFill>
      <Cam {...cam}>
        <PracticeLane frame={f} surface="asphalt" scroll={scroll} cones={cones}>
          {/* plain asphalt over the near paint line and seam (the lane's own ground and air gradients, repeated) */}
          <defs>
            <linearGradient id={`${uid}g`} x1={0} y1={L.backY} x2={0} y2={1920} gradientUnits="userSpaceOnUse">
              <stop offset={0} stopColor="#6B6F76" />
              <stop offset={0.3} stopColor="#50535A" />
              <stop offset={1} stopColor="#3C3F45" />
            </linearGradient>
            <linearGradient id={`${uid}a`} x1={0} y1={L.backY} x2={0} y2={1920} gradientUnits="userSpaceOnUse">
              <stop offset={0} stopColor="#EAF2F8" stopOpacity={0.3} />
              <stop offset={0.25} stopColor="#EAF2F8" stopOpacity={0} />
              <stop offset={0.62} stopColor={R3.cut} stopOpacity={0} />
              <stop offset={1} stopColor={R3.cut} stopOpacity={0.2} />
            </linearGradient>
          </defs>
          <rect x={-20} y={PLAIN_FROM} width={1120} height={1920 - PLAIN_FROM} fill={`url(#${uid}g)`} />
          <rect x={-20} y={PLAIN_FROM} width={1120} height={1920 - PLAIN_FROM} fill={`url(#${uid}a)`} />
          <LaneRigNode f={f} b={{who: 'CAPTAIN', x: bx, dist: m.x, dive: m.dive, load: 0.35 * m.load, speed: kmh(m.v) * 0.3, pose, headTilt: POSE_HEAD_TILT.seatedRelaxed, brake: m.braking, farFoot: foot}} />
        </PracticeLane>
      </Cam>
      <AbsoluteFill>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <Inset cx={ix[0]} cy={iy} r={r} k={insets[1]} anchor={at([64, -31])} gauge={c.rear} gaugeColor={C4.red}>
            <RearBrakePedalCloseup look={look} reach={c.reach} press={c.rear} />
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
              {marks.map(([t, bar, tick, col], i) => {
                const x = 72 + (i % 2) * 474;
                const y = 266 + Math.floor(i / 2) * 76;
                return (
                  <g key={t}>
                    <rect x={x} y={y} width={462} height={66} rx={14} fill="rgba(22,21,22,0.92)" />
                    <rect x={x} y={y + 58} width={462 * Math.max(0, Math.min(1, bar))} height={8} rx={4} fill={col} />
                    <T x={x + 66} y={y + 44} t={t} size={34} anchor="start" fill={tick > 0.5 ? '#FFFFFF' : '#B8BCC2'} rc={`tq-m${i}`} maxW={384} />
                    <circle cx={x + 35} cy={y + 32} r={17} fill="none" stroke="#6A6E76" strokeWidth={4} />
                    <VerdictMark x={x + 35} y={y + 32} r={19} kind="good" k={tick} />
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
