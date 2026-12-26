import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {RiderFront, type ArmPose} from '../../../components/characters';
import type {OfficerPose} from '../../../components/characters/Officer';
import {EASE, ramp} from '../../../lib/anim';
import {CLASSIC_GUY} from '../kit/looks';
import {HEAD_CM, MARKS, Stage, mixShot, type OfficerCast, type RiderCast, type Shot} from '../kit/Stage';
import {FictionalTag} from '../kit/Tag';
import {B, SCENES, lWordOf} from '../timeline';
import {sc} from '../kit/stage/street';
import {SPOT, Stepping, arms, hipOf, mix, nods, stride, tr} from './Back';

const b = B.roast, M = MARKS;
const V6 = b.e12_v6_talk, GO = b.step.from, J2 = b.e12_j2_works, Q = b.silence, J3 = b.e12_j3_bhai;
const W = (id: string, p: string) => lWordOf('roast', `e12_${id}`, p);
/** hard cuts: the Captain, R15 Guy and Classic Guy for "three minutes"; all four; close on Classic Guy; all four, dead silence; the officer and the Captain, close enough to see the hidden smile on a phone; R15 Guy and Classic Guy */
const CUT = {four: GO - 2, close: J2.from - 6, group: Q.from, smile: Q.from + 10, bhai: J3.from - 17};
/** the silence: one thing at a time, local frames */
const GAG = {turn: Q.from + 11, hand: Q.from + 11, shake: Q.from + 20, sky: Q.from + 15, crow: Q.from + 24, look: CUT.bhai + 3};
/** Classic Guy's one step forward: past the front wheel of the R15 */
const FRONT = {x: M.classic.x + 14, y: 1342}, FRONT_S = (M.classic.s * sc(1342)) / sc(M.classic.y);

/** the shot that puts Classic Guy's head, where he stands after his step, at frame point (sx, sy) */
const headAt = (z: number, sx: number, sy: number): Shot => ({x: FRONT.x + (540 - sx) / z, y: FRONT.y - HEAD_CM.classic * FRONT_S + (960 - sy) / z, z});

/** the officer's face on the left, the Captain beside him looking at the sky */
const SMILE: Shot = {x: SPOT.officer.x + 140, y: SPOT.officer.y - HEAD_CM.officer * M.officer.s + 330 / 2.35, z: 2.35};

/** the Captain on the left, R15 Guy in the middle, Classic Guy on the right */
const TRIO: Shot = {x: (SPOT.captain.x + SPOT.classic.x) / 2 + 6, y: 905, z: 1.82};

/** Sounds this scene asks for, LOCAL frames; `kind` is mapped to a file in ../sound.ts. No music from the first word of the punchline. */
export const CUES: {at: number; kind: string}[] = [
  {at: GO + 8, kind: 'footstep'},
  {at: GO + 15, kind: 'footstep'},
  {at: Q.from + 6, kind: 'crickets'},
  {at: GAG.crow + 22, kind: 'crow'},
];

export const RoastScene: React.FC = () => {
  const f = useCurrentFrame();
  const t = SCENES.roast.from - SCENES.argue.from + f;

  /* -------------------------------------------------- the camera */
  const four: Shot = {x: 508, y: 985, z: 1.14};
  const shot: Shot =
    f < CUT.four ? mixShot(TRIO, {...TRIO, z: TRIO.z * 1.05}, ramp(f, 0, CUT.four, (x) => x))
    : f < CUT.close ? mixShot(four, {...four, z: 1.19}, ramp(f, CUT.four, CUT.close, (x) => x))
    : f < CUT.group ? headAt(2.7, 690, 700)
    : f < CUT.smile ? four
    : f < CUT.bhai ? mixShot(SMILE, {...SMILE, z: SMILE.z * 1.04}, ramp(f, CUT.smile, CUT.bhai, (x) => x))
    : mixShot(headAt(2.15, 800, 710), headAt(2.27, 806, 710), ramp(f, CUT.bhai, b.cut.from + b.cut.len, (x) => x));

  /* -------------------------------------------------- Classic Guy: one step forward, palms together, very sincere; then dead still */
  const s = mix(M.classic.s, FRONT_S, ramp(f, GO, GO + 16, EASE.inOut));
  const step = stride(f, GO, GO + 17, SPOT.classic, FRONT, 1, -1, s, 7);
  const still = f >= CUT.close;
  const tilt = tr(f, [[0, 0], [W('j2_works', 'HIS') + 3, 6.5, 9], [CUT.group - 1, 0, 1]]);
  const classic: RiderCast & {pose: ArmPose} = {
    ...arms<ArmPose>(f, [[0, 'crossed'], [GO - 1, 'clap', 14], [W('j1_confiscate', 'INTERCOM') + 10, 'idle', 14]]),
    energy: 0, tic: false, breathe: !still, mood: 'deadpan', moodAmount: 0,
    headTurn: tr(f, [[0, -0.1], [2, -0.72, 9], [GO - 6, -0.45, 10], [CUT.close - 1, -0.12, 1], [W('j2_works', 'HIS') + 3, -0.24, 9], [CUT.group - 1, -0.3, 1]]),
    headTilt: -tilt + tr(f, [[0, 0], [W('v6_talk', 'THREE') - 3, 5, 9], [GO - 4, 0, 10], [W('j1_confiscate', 'PLEASE') - 2, -6, 12], [CUT.close - 1, 0, 1]]),
    headPitch: nods(f, [W('v6_talk', 'MAN'), W('v6_talk', 'THREE'), W('j1_confiscate', 'SIR'), W('j1_confiscate', 'CONFISCATE'), W('j1_confiscate', 'INTERCOM')], 0.32, 12),
  };

  /* -------------------------------------------------- the officer: moved; then turns away and hides his smile behind a hand */
  const laugh = ramp(f, GAG.shake, GAG.shake + 6);
  const officer: OfficerCast & {pose: OfficerPose} = {
    ...arms<OfficerPose>(f, [[0, 'stand'], [GAG.hand, 'smirk', 12]]),
    moodFrom: 'calm', mood: 'amused', moodMix: ramp(f, GAG.turn - 2, GAG.turn + 8),
    headTurn: tr(f, [[0, 0.5], [GO + 6, 0.8, 10], [GAG.turn, -0.8, 11]]),
    headTilt: tr(f, [[0, 0], [W('j1_confiscate', 'PLEASE') + 6, 6, 12], [GAG.turn, -4, 11]]) + laugh * Math.sin(f * 1.25) * 1.3,
    headPitch: tr(f, [[0, 0.1], [GAG.turn + 2, 0.35, 10]]) + nods(f, [W('j1_confiscate', 'INTERCOM') + 9], 0.2, 14),
    lean: tr(f, [[0, 0], [GAG.turn + 1, -3, 11]]) + laugh * Math.sin(f * 1.25) * 0.8,
  };

  /* -------------------------------------------------- the Captain: looks at Classic Guy; then the sky is very interesting */
  const sky = ramp(f, GAG.sky, GAG.sky + 14, EASE.inOut);
  const captain: RiderCast & {pose: ArmPose} = {
    ...arms<ArmPose>(f, [[0, 'idle'], [W('v6_talk', 'MINUTES') + 4, 'crossed', 14], [CUT.close - 1, 'idle', 1]]), tic: false, energy: f >= CUT.group && f < GAG.sky ? 0 : 1, breathe: !(f >= CUT.group && f < GAG.sky),
    headTurn: tr(f, [[0, 0.1], [W('v6_talk', 'TALKED'), 0.85, 20], [GAG.sky, -0.42, 14]]),
    headPitch: -1 * sky + nods(f, [b.glance.from + 8], 0.3, 16), headTilt: 13 * sky, sway: {lean: 2 * sky},
  };

  /* -------------------------------------------------- R15 Guy: hopeful, insulted, then the slow turn */
  const drop = ramp(f, W('j3_bhai', 'BHAI') + 3, W('j3_bhai', 'BHAI') + 15, EASE.inOut);
  const r15: RiderCast & {pose: ArmPose} = {
    pose: 'slump', poseFrom: 'idle', poseMix: 0.6 * drop,
    tic: false, energy: f >= CUT.close ? 0 : 1, breathe: f < CUT.close,
    headTurn: tr(f, [[0, -0.55], [W('v6_talk', 'MAN'), 0.6, 11], [W('v6_talk', 'MINUTES') + 5, -0.6, 13], [GO + 10, 0.55, 14], [W('j1_confiscate', 'INTERCOM') + 6, -0.55, 12], [GAG.look, 0.72, 24]]),
    headPitch: tr(f, [[0, 0]]) + 0.1 * drop,
    headTilt: tr(f, [[0, 0], [GAG.look + 8, -2, 20]]) - 5 * drop,
    shrug: tr(f, [[0, 0], [GO, 0.34, 12]]) * (1 - drop) - 0.5 * drop,
  };

  return (
    <AbsoluteFill>
      <Stage frame={t} shot={shot} cast={{officer: {...officer, ...SPOT.officer}, captain: {...captain, ...SPOT.captain}, r15: {...r15, ...SPOT.r15, x: SPOT.r15.x - (f < CUT.bhai ? 0 : 26)}, classic: {hide: true}}}>
        <Stepping st={step} s={s} hipY={hipOf(CLASSIC_GUY)}><RiderFront {...classic} look={CLASSIC_GUY} frame={t} /></Stepping>
      </Stage>
      <FictionalTag />
    </AbsoluteFill>
  );
};
