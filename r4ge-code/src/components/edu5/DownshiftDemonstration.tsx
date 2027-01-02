import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BIKE_OF, Cam, LOOK, Place, type Who} from '../../episodes/ep03b/scenes/common';
import {L, LaneRigNode, PX, camPt, laneCam, rigPt, type CamSpec} from '../../episodes/ep03b/scenes/b_rig';
import {Inset} from '../../episodes/ep03b/scenes/b_insets';
import {ramp} from '../../lib/anim';
import {PracticeLane, type LaneCone} from '../env/ep03/PracticeLane';
import {VerdictMark} from '../hud/ep03/common';
import {POSE_HEAD_TILT} from '../moto/poses';
import {poseOf} from '../edu4/ControlledStopDemonstration';
import {C4, T, faceWidth} from '../edu4/kit';
import {diveOf, revAt, type ShiftSpec} from './rev';
import {AnimatedGearIndicator, BLUE, ClutchEngagement, ClutchHandAnimation, GearLeverFootAnimation, Tachometer, ThrottleHandAnimation} from './instruments';

/** left foot: presses the lever around the shift, then releases */
export const footPress = (s: ShiftSpec, t: number) => ramp(t, s.shiftAt - 0.1, s.shiftAt) * (1 - ramp(t, s.shiftAt + 0.05, s.shiftAt + 0.16));
/** shaft angles for the clutch art: integrate rpm (engine) and target (gearbox) over the same clock */
export const shaftAngles = (s: ShiftSpec, t: number, slow = 0.05) => {
  let e = 0;
  let g = 0;
  const h = 0.02;
  for (let q = 0; q < t; q += h) { const r = revAt(s, q); const d = Math.min(h, t - q); e += r.rpm * 6 * d; g += r.target * 6 * d; }
  if (t < 0) { e = 3000 * 6 * t; g = e; }
  return {e: e * slow, g: g * slow};
};

export type RideView = {bx: number; cam: CamSpec};
export const RIDE_VIEW: RideView = {bx: 176, cam: laneCam(1.115, 540, 1230)};

/**
 * One downshift on the closed training lane, driven by a single time `t` (seconds). Hands, foot, tachometer,
 * gear, clutch plates and bike pitch are all read from the same simulated state (see rev.ts).
 */
export const DownshiftDemonstration: React.FC<{
  f: number; t: number; spec: ShiftSpec; who?: Who; view?: RideView; tone?: string;
  /** 0..1 pops: left hand, left foot, right hand */
  insets?: [number, number, number];
  /** 0..1 tachometer + gear */
  dash?: number;
  plates?: number;
  targetK?: number;
  steps?: number;
  /** world scroll per metre travelled (1 = true speed; lower = calmer background) */
  roll?: number;
  extra?: (scroll: number) => React.ReactNode;
  emote?: React.ReactNode;
}> = ({f, t, spec, who = 'CAPTAIN', view = RIDE_VIEW, tone = C4.amber, insets = [0, 0, 0], dash = 0, plates = 0, targetK = 0, steps = 0, roll = 1, extra, emote}) => {
  const v = BIKE_OF[who].variant;
  const s = revAt(spec, t);
  const {bx, cam} = view;
  const dist = s.dist * PX * roll;
  const scroll = 4000 + dist;
  const dive = diveOf(s.g);
  const pose = poseOf(who);
  const look = LOOK[who];
  const at = (p: [number, number]) => camPt(cam, rigPt(v, bx, L.laneY, PX, p, dive));
  const cones: LaneCone[] = Array.from({length: 40}, (_, i) => ({x: 200 + i * 470, row: 'far' as const}));
  const foot = footPress(spec, t);
  const blipped = spec.blip ? ramp(t, spec.blip[0], (spec.blip[0] + spec.blip[1]) / 2) : 0;
  const marks: [string, number][] = [['CLUTCH IN', t < spec.release[0] ? s.clutch : 1], ['DOWNSHIFT', t >= spec.shiftAt ? 1 : foot * 0.4], ['SMALL THROTTLE BLIP', blipped], ['SMOOTH CLUTCH RELEASE', ramp(t, spec.release[0], spec.release[1])]];
  const {e, g} = plates > 0.01 ? shaftAngles(spec, t) : {e: 0, g: 0};
  const slip = Math.min(1, Math.abs(s.target - s.rpm) / 900) * (1 - s.clutch) * (s.clutch > 0.02 ? 1 : 0);
  return (
    <AbsoluteFill>
      <Cam {...cam}>
        <PracticeLane frame={f} surface="asphalt" scroll={scroll} cones={cones}>
          {extra?.(scroll)}
          <LaneRigNode f={f} b={{who, x: bx, dist, dive, load: Math.max(0, Math.min(0.6, (s.g - 0.28) * 1.4)), speed: 8, pose, headTilt: who === 'CAPTAIN' ? POSE_HEAD_TILT.seatedRelaxed : 0}}>{emote}</LaneRigNode>
        </PracticeLane>
      </Cam>
      <AbsoluteFill>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <Inset cx={204} cy={516} r={110} k={insets[0]} anchor={at([pose.hand[0] - 4, pose.hand[1] - 2])} gauge={s.clutch} gaugeColor={BLUE}><ClutchHandAnimation look={look} pull={s.clutch} reach={ramp(t, spec.clutchIn - 0.12, spec.clutchIn)} /></Inset>
          <Inset cx={540} cy={516} r={110} k={insets[1]} anchor={at([pose.foot[0] + 8, pose.foot[1]])} gauge={foot} gaugeColor={C4.amber}><GearLeverFootAnimation look={look} press={foot} /></Inset>
          <Inset cx={876} cy={516} r={110} k={insets[2]} anchor={at([pose.hand[0] + 3, pose.hand[1] + 1])} gauge={s.throttle} gaugeColor={C4.good}><ThrottleHandAnimation look={look} open={s.throttle} /></Inset>
          {(['LEFT HAND', 'LEFT FOOT', 'RIGHT HAND'] as const).map((q, i) => {
            const x = [204, 540, 876][i];
            const k = Math.min(1, insets[i]);
            const w = faceWidth(q, 'label', 28) + 30;
            return k > 0.01 ? <g key={q} opacity={k}><rect x={x - w / 2} y={636} width={w} height={46} rx={10} fill="rgba(22,21,22,0.92)" /><T x={x} y={669} t={q} size={28} fill="#FFFFFF" rc={`ds-${i}`} /></g> : null;
          })}
          {plates > 0.01 ? (
            <g opacity={Math.min(1, plates)}>
              <rect x={668} y={984} width={344} height={176} rx={20} fill="rgba(244,241,234,0.95)" stroke={C4.ink} strokeWidth={5} />
              <ClutchEngagement x={840} y={1060} s={0.6} aE={e} aG={g} gap={s.clutch} hot={slip} labels={false} rc="ds-c" />
              <T x={840} y={1148} t={s.clutch > 0.5 ? 'CLUTCH OPEN' : 'CLUTCH CLOSED'} size={24} rc="ds-ct" />
            </g>
          ) : null}
          <Tachometer cx={896} cy={838} r={116} rpm={s.rpm} target={s.target} targetK={targetK} tone={tone} k={dash} rc="ds-t" />
          <AnimatedGearIndicator x={712} y={838} s={0.88} gear={s.gear} since={t >= spec.shiftAt ? (t - spec.shiftAt) * 60 : -1} k={dash} rc="ds" />
          {steps > 0.01 ? (
            <g opacity={steps}>
              {marks.map(([q, k], i) => {
                const x = 72 + (i % 2) * 474;
                const y = 238 + Math.floor(i / 2) * 76;
                return (
                  <g key={q}>
                    <rect x={x} y={y} width={462} height={66} rx={14} fill="rgba(22,21,22,0.92)" />
                    <rect x={x} y={y + 58} width={462 * Math.min(1, k)} height={8} rx={4} fill={C4.good} />
                    <T x={x + 66} y={y + 45} t={q} size={36} anchor="start" fill={k > 0.5 ? '#FFFFFF' : '#B8BCC2'} rc={`ds-m${i}`} maxW={380} />
                    <T x={x + 34} y={y + 43} t={`0${i + 1}`} size={30} face="mono" fill={C4.amber} rc={`ds-n${i}`} k={k > 0.55 ? 0 : 1} />
                    <VerdictMark x={x + 35} y={y + 32} r={19} kind="good" k={ramp(k, 0.55, 0.95)} />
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
export {Place};
