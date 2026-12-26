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
const J1 = b.e12_j1_confiscate, J2 = b.e12_j2_works, Q = b.silence, J3 = b.e12_j3_bhai;
const W = (id: string, p: string) => lWordOf('roast', `e12_${id}`, p);
/** hard cuts: close on Classic Guy; all four, dead silence; R15 Guy and Classic Guy */
const CUT = {close: J2.from - 6, group: Q.from, bhai: J3.from - 2};
/** the silence: one thing at a time, local frames */
const GAG = {turn: Q.from + 9, hand: Q.from + 13, shake: Q.from + 25, sky: Q.from + 20, crow: Q.from + 24, look: Q.from + 30};
/** Classic Guy's one step forward: past the front wheel of the R15 */
const FRONT = {x: M.classic.x + 14, y: 1342}, FRONT_S = (M.classic.s * sc(1342)) / sc(M.classic.y);

/** the shot that puts Classic Guy's head, where he stands after his step, at frame point (sx, sy) */
const headAt = (z: number, sx: number, sy: number): Shot => ({x: FRONT.x + (540 - sx) / z, y: FRONT.y - HEAD_CM.classic * FRONT_S + (960 - sy) / z, z});

/** Sounds this scene asks for, LOCAL frames; `kind` is mapped to a file in ../sound.ts. No music from the first word of the punchline. */
export const CUES: {at: number; kind: string}[] = [
  {at: 8, kind: 'footstep'},
  {at: 15, kind: 'footstep'},
  {at: Q.from + 6, kind: 'crickets'},
  {at: GAG.crow + 22, kind: 'crow'},
];

const INK = '#161516';
/** A Kolkata house crow (cm, origin on the ground between its feet, facing right): grey neck, black wings, a big beak. */
const Crow: React.FC<{f: number; hops: number[]}> = ({f, hops}) => {
  const u = hops.map((h) => ramp(f, h, h + 8, (x) => x));
  const up = u.reduce((m, x) => Math.max(m, Math.sin(x * Math.PI)), 0), k = u.reduce((m, x) => m + x, 0);
  const cock = tr(f, [[0, 0], [hops[hops.length - 1] + 9, -18, 4]]);
  return (
    <g transform={`translate(${(k * 33).toFixed(2)} ${(-up * 9).toFixed(2)})`} stroke={INK} strokeWidth={1} strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx={0} cy={up * 9 + 0.6} rx={13} ry={1.8} fill="#1E1812" stroke="none" opacity={0.25} />
      <path d="M -1 -9 L -2 -1 M -2 -1 l 4 0.6 M -2 -1 l 3 1.6 M 4 -9 L 4 -1 M 4 -1 l 4 0.6 M 4 -1 l 3 1.6" fill="none" strokeWidth={1.3} />
      <path d="M -26 -8 L -12 -15 L -8 -9 L -24 -4 Z" fill="#232329" />
      <path d="M -15 -12 C -13 -21 -2 -26 8 -25 C 14 -22 13 -12 6 -8 C -2 -5 -12 -6 -15 -12 Z" fill="#2B2B32" />
      <path d="M -18 -9 C -12 -19 -2 -21 5 -17 C 2 -10 -8 -7 -18 -9 Z" fill="#1B1B20" strokeWidth={0.7} />
      <path d="M -12 -11 C -7 -15 -2 -16 2 -15" fill="none" stroke="#5B5F6C" strokeWidth={0.8} />
      <g transform={`rotate(${cock} 9 -25)`}>
        <path d="M 3 -23 C 3 -30 9 -34 14 -32 C 17 -28 15 -20 10 -17 C 6 -17 3 -19 3 -23 Z" fill="#8D8A8C" />
        <path d="M 7 -31 C 9 -36 17 -36 19 -31 C 19 -27 13 -26 9 -28 Z" fill="#232329" />
        <path d="M 18 -33 L 28 -29.6 L 18 -28.4 Z" fill="#17171B" />
        <circle cx={15} cy={-31.4} r={1} fill="#F4F1EA" stroke="none" />
      </g>
    </g>
  );
};

export const RoastScene: React.FC = () => {
  const f = useCurrentFrame();
  const t = SCENES.roast.from - SCENES.argue.from + f;

  /* -------------------------------------------------- the camera */
  const four: Shot = {x: 508, y: 985, z: 1.14};
  const shot: Shot =
    f < CUT.close ? mixShot(four, {...four, z: 1.19}, ramp(f, 0, CUT.close, (x) => x))
    : f < CUT.group ? headAt(2.7, 690, 700)
    : f < CUT.bhai ? four
    : mixShot(headAt(2.15, 800, 710), headAt(2.27, 806, 710), ramp(f, CUT.bhai, 291, (x) => x));

  /* -------------------------------------------------- Classic Guy: one step forward, palms together, very sincere; then dead still */
  const s = mix(M.classic.s, FRONT_S, ramp(f, 0, 16, EASE.inOut));
  const step = stride(f, 0, 17, SPOT.classic, FRONT, 1, -1, s, 7);
  const still = f >= CUT.close;
  const tilt = tr(f, [[0, 0], [W('j2_works', 'HIS') + 3, 6.5, 9], [CUT.group - 1, 0, 1]]);
  const classic: RiderCast & {pose: ArmPose} = {
    ...arms<ArmPose>(f, [[0, 'idle'], [2, 'clap', 13], [W('j1_confiscate', 'INTERCOM') + 10, 'idle', 14]]),
    energy: 0, tic: false, breathe: !still, mood: 'deadpan', moodAmount: 0,
    headTurn: tr(f, [[0, -0.45], [CUT.close - 1, -0.12, 1], [W('j2_works', 'HIS') + 3, -0.24, 9], [CUT.group - 1, -0.3, 1]]),
    headTilt: -tilt + tr(f, [[0, 0], [W('j1_confiscate', 'PLEASE') - 2, -6, 12], [CUT.close - 1, 0, 1]]),
    headPitch: nods(f, [W('j1_confiscate', 'SIR'), W('j1_confiscate', 'CONFISCATE'), W('j1_confiscate', 'INTERCOM')], 0.32, 12),
  };

  /* -------------------------------------------------- the officer: moved; then turns away and hides his smile behind a hand */
  const laugh = ramp(f, GAG.shake, GAG.shake + 6);
  const officer: OfficerCast & {pose: OfficerPose} = {
    ...arms<OfficerPose>(f, [[0, 'stand'], [GAG.hand, 'smirk', 12]]),
    moodFrom: 'calm', mood: 'amused', moodMix: ramp(f, GAG.turn - 2, GAG.turn + 8),
    headTurn: tr(f, [[0, 0.3], [6, 0.8, 10], [GAG.turn, -0.8, 11]]),
    headTilt: tr(f, [[0, 0], [W('j1_confiscate', 'PLEASE') + 6, 6, 12], [GAG.turn, -4, 11]]) + laugh * Math.sin(f * 1.25) * 1.3,
    headPitch: tr(f, [[0, 0.1], [GAG.turn + 2, 0.35, 10]]) + nods(f, [W('j1_confiscate', 'INTERCOM') + 9], 0.2, 14),
    lean: tr(f, [[0, 0], [GAG.turn + 1, -3, 11]]) + laugh * Math.sin(f * 1.25) * 0.8,
  };

  /* -------------------------------------------------- the Captain: looks at Classic Guy; then the sky is very interesting */
  const sky = ramp(f, GAG.sky, GAG.sky + 14, EASE.inOut);
  const captain: RiderCast = {
    pose: 'idle', tic: false, energy: f >= CUT.group && f < GAG.sky ? 0 : 1, breathe: !(f >= CUT.group && f < GAG.sky),
    headTurn: tr(f, [[0, -0.5], [10, 0.7, 12], [GAG.sky, -0.42, 14]]),
    headPitch: -1 * sky, headTilt: -13 * sky, sway: {lean: -2 * sky},
  };

  /* -------------------------------------------------- R15 Guy: hopeful, insulted, then the slow turn */
  const drop = ramp(f, W('j3_bhai', 'BHAI') + 3, W('j3_bhai', 'BHAI') + 15, EASE.inOut);
  const r15: RiderCast & {pose: ArmPose} = {
    pose: 'slump', poseFrom: 'idle', poseMix: 0.6 * drop,
    tic: false, energy: f >= CUT.close ? 0 : 1, breathe: f < CUT.close,
    headTurn: tr(f, [[0, -0.6], [12, 0.55, 14], [W('j1_confiscate', 'INTERCOM') + 6, -0.55, 12], [GAG.look, 0.72, 30]]),
    headPitch: tr(f, [[0, 0.25], [12, 0, 12]]) + 0.1 * drop,
    headTilt: tr(f, [[0, 0], [GAG.look + 8, -2, 20]]) - 5 * drop,
    shrug: 0.34 * (1 - drop) - 0.5 * drop,
  };

  return (
    <AbsoluteFill>
      <Stage frame={t} shot={shot} cast={{officer: {...officer, ...SPOT.officer}, captain: {...captain, ...SPOT.captain}, r15: {...r15, ...SPOT.r15, x: SPOT.r15.x - (f < CUT.bhai ? 0 : 26)}, classic: {hide: true}}}>
        <Stepping st={step} s={s} hipY={hipOf(CLASSIC_GUY)}><RiderFront {...classic} look={CLASSIC_GUY} frame={t} /></Stepping>
        {f >= GAG.crow && f < CUT.bhai && <g transform="translate(-30 1430) scale(3.1)"><Crow f={f} hops={[GAG.crow, GAG.crow + 12]} /></g>}
      </Stage>
      <FictionalTag />
    </AbsoluteFill>
  );
};
