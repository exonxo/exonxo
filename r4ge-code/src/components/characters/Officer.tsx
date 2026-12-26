import React, {useId} from 'react';
import {cleanId, lerp, rot} from './parts/geom';
import {ForeArm, Legs, SleeveArm, Torso, Vest, solve} from './officer/Body';
import {HeadBack, HeadFront} from './officer/Head';
import {MOOD, mixMood, mixPose, poseOf, reachArm} from './officer/poses';
import {clamp, smooth} from './officer/shade';

/**
 * THE TRAFFIC OFFICER (Ep12; fictional): white half-face helmet, dark goggles, a thick moustache, face visible below
 * the goggles. No name plate, no badge, no crest, no lettering. Same units as RiderFront: cm, origin between the
 * feet, y up is negative. INTERFACE IS FIXED (scenes are built on it). The parts are
 * drawn in ./officer: Head (a turned solid, so the fake turn holds), Body, Hand, and poses.ts (poses and moods as numbers that blend).
 */
export type OfficerPose =
  | 'stand' // arms relaxed, whistle on its cord
  | 'shout' // leaning in, one arm thrown out towards the other person (viewer's right), other hand on the belt
  | 'point' // pointing at the helmet of the person on the viewer's right
  | 'stop' // the traffic STOP signal: one flat open palm raised to the front (never a fist)
  | 'wave' // waving a vehicle to the kerb: arm sweeping to the viewer's left
  | 'explain' // calm, one open hand in front at chest height
  | 'count' // calm, counting a point on the fingers
  | 'hips' // both hands on the belt
  | 'smirk'; // turned away, a fist held in front of the moustache to hide a smile
export type OfficerProps = {
  frame: number;
  pose: OfficerPose;
  /** blend source; poseMix 0 = poseFrom, 1 = pose */
  poseFrom?: OfficerPose;
  poseMix?: number;
  /** 0..1 how far the mouth is open (use officerMouth(globalFrame)) */
  mouth?: number;
  /** face and body language (eyes stay hidden behind the goggles: brows, moustache, mouth, neck, shoulders act) */
  mood?: 'angry' | 'stern' | 'calm' | 'amused';
  moodFrom?: 'angry' | 'stern' | 'calm' | 'amused';
  moodMix?: number;
  /** -1..1, + = towards the viewer's right */
  headTurn?: number;
  /** deg, + = towards the viewer's right */
  headTilt?: number;
  /** -1..1, + = down */
  headPitch?: number;
  /** deg, whole upper body, + = towards the viewer's right */
  lean?: number;
  /** 'front' or seen from behind */
  view?: 'front' | 'back';
  shadow?: boolean;
  /** optional: steer the arm on the viewer's right (the talking, pointing one) to a wrist position, on top of the pose. cm from his feet; `elbow` 1 above/outside .. -1 below, `dir` = where the fingers point (deg, 0 = viewer's right, -90 = up), `k` 0..1 blend */
  reach?: {to: readonly [number, number]; elbow?: number; dir?: number; k?: number};
};
/** cm: use for framing close-ups */
export const OFFICER = {height: 178, headY: -161, mouthY: -150, chestY: -125, beltY: -96} as const;

export const Officer: React.FC<OfficerProps> = ({frame, pose, poseFrom, poseMix = 1, mouth = 0, mood = 'stern', moodFrom, moodMix = 1, headTurn = 0, headTilt = 0, headPitch = 0, lean = 0, view = 'front', shadow = true, reach}) => {
  const uid = cleanId(useId());
  const back = view === 'back';
  const m = clamp(mouth);
  const k = smooth(poseMix);
  const to = poseOf(pose, frame, m);
  const P0 = poseFrom && k < 1 ? mixPose(poseOf(poseFrom, frame, m), to, k) : to;
  const P = reach ? {...P0, b: reachArm(1, P0.b, reach)} : P0;
  const M = moodFrom && moodMix < 1 ? mixMood(MOOD[moodFrom], MOOD[mood], smooth(moodMix)) : MOOD[mood];
  const breath = 0.5 + 0.5 * Math.sin((frame * 2 * Math.PI) / lerp(104, 62, M.tense));
  const sy = -(P.sh + M.sh) * 1.7 - breath * 0.45;
  const yaw = clamp(P.yaw, -1, 1);
  const bodyLean = lean + P.lean + M.fwd * 1.2 * Math.sign(P.turn + headTurn);
  // the shoulders turn with the chest: the far one comes in
  const at = (s: 1 | -1): [number, number] => [s * (20 - Math.abs(yaw) * 2.6) + yaw * 3, -139.6 + sy];
  const rigs = [solve(-1, at(-1), P.a), solve(1, at(1), P.b)];
  const order = [...rigs].sort((a, b) => a.p.z - b.p.z);
  const behind = back ? order.filter((r) => r.p.z >= 3) : [];
  const front = order.filter((r) => !behind.includes(r));
  const turn = clamp(P.turn + headTurn, -1, 1), pitch = clamp(P.pitch + headPitch - m * 0.1, -1, 1);
  const tilt = P.tilt + headTilt;
  const hs = 1 + M.fwd * 0.03;
  const hy = -161 + sy * 0.35 + M.fwd * 1.1 - m * 0.4;
  // sleeves come out from under the vest; bare forearms and hands go over everything, the nearer one last
  const sleeves = (list: typeof rigs) => list.map((r) => <SleeveArm key={`s${r.s}`} r={r} uid={uid} />);
  const fores = (list: typeof rigs) => list.map((r) => <ForeArm key={`f${r.s}`} r={r} back={back} />);
  const body = {sy, br: breath, yaw, tense: M.tense, back, swing: Math.sin(frame / 14) * 0.35 + bodyLean * -0.08, uid};
  const pivot = rot([0, 14], tilt);
  return (
    <g>
      {shadow && <ellipse cx={0} cy={1.2} rx={27} ry={3.6} fill="#1B1A22" opacity={0.3} />}
      <Legs hip={P.hip} back={back} uid={uid} />
      <g transform={`translate(${P.hip} 0) rotate(${bodyLean.toFixed(3)} 0 -94)`}>
        {sleeves(behind)}{fores(behind)}
        <Torso {...body} />
        {sleeves(front)}
        <Vest {...body} />
        <g transform={`translate(${(yaw * 5 + turn * 1.2 - pivot[0]).toFixed(2)} ${(hy + 14 - pivot[1]).toFixed(2)}) rotate(${tilt.toFixed(3)}) scale(${hs.toFixed(4)})`}>
          {back ? <HeadBack turn={turn} pitch={pitch} uid={uid} /> : <HeadFront turn={turn} pitch={pitch} mouth={m} mood={M} uid={uid} />}
        </g>
        {fores(front)}
      </g>
    </g>
  );
};
