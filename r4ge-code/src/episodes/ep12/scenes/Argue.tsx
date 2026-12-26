import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';

import type {OfficerProps} from '../../../components/characters/Officer';
import {EASE, ramp, shake} from '../../../lib/anim';
import {MARKS, HEAD_CM, Stage, mixShot, type OfficerCast, type RiderCast, type Shot} from '../kit/Stage';
import {OfficerShoulder, RiderShoulder} from '../kit/stage/shoulder';
import {FictionalTag} from '../kit/Tag';
import {R15_GUY} from '../kit/looks';
import {B, VO_TIMINGS, at, lWordOf, officerMouth} from '../timeline';

/**
 * Scene 1, the cold open: the shouting match across the parked R15. Every cut lands on the first word of a line; in the
 * close shots the other man stands large and soft at the edge of the frame. Then Classic Guy's one line, and the freeze:
 * all colour goes except the intercom.
 */
const S = 'argue' as const;
const b = (id: string) => ({...B[S][id], end: B[S][id].from + B[S][id].len});
const A1 = b('e12_a1_switch'), A2 = b('e12_a2_why'), A3 = b('e12_a3_phone'), A4 = b('e12_a4_show'), A5 = b('e12_a5_law'), A6 = b('e12_a6_allday'), FZ = b('freeze');
const w = (id: string, p: string) => lWordOf(S, id, p);
const SWITCH = w('e12_a1_switch', 'SWITCH'), SHOW = w('e12_a4_show', 'SHOW'), WHERE = w('e12_a4_show', 'WHERE'), UNIT = w('e12_a4_show', 'INTERCOMS'), ILLEGAL = w('e12_a4_show', 'ILLEGAL');
const PHONE = w('e12_a2_why', 'PHONE'), WERE = w('e12_a6_allday', "WE'RE"), ALL = w('e12_a6_allday', 'ALL');
/** the last loud syllable of a shouted line, from the loudness of the take (the hit of "OFF!" and of "LAW!") */
const lastHit = (l: {from: number; len: number}) => { let k = l.len; while (k > 0 && officerMouth(at(S, l.from + k)) < 0.95) k--; return l.from + k - 2; };
const OFF = lastHit(A1), LAW = lastHit(A5);
/** the wider shot of all four opens in the silence before "Bro" */
const FOUR = A5.end + 3;
const CUT = {a2: A2.from, a3: A3.from, a4: A4.from, a5: A5.from, four: FOUR, two: WERE - 1, freeze: FZ.from};

/** Sounds this scene asks for, LOCAL frames; `kind` is mapped to a file in ../sound.ts. */
export const CUES: {at: number; kind: string}[] = [
  {at: OFF, kind: 'thud'}, {at: SHOW, kind: 'whoosh'}, {at: LAW, kind: 'thud'}, {at: CUT.freeze, kind: 'freeze'}, {at: CUT.freeze + 8, kind: 'blip'},
];

/** a value track: at each key [t, v, d] the value eases to v over d frames */
const tr = (f: number, keys: [number, number, number?][]) => {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) v += (keys[i][1] - v) * ramp(f, keys[i][0], keys[i][0] + (keys[i][2] ?? 8), EASE.inOut);
  return v;
};
/** the head moves with the words: 0..1 inside each spoken word, and which side it leans to */
const talk = (id: string, f: number) => {
  const l = f - B[S][id].from;
  const ws = VO_TIMINGS[id].words, i = ws.findIndex((x) => l >= x.startSec * 30 && l < x.endSec * 30);
  if (i < 0) return {nod: 0, side: 0};
  const u = (l - ws[i].startSec * 30) / Math.max(4, (ws[i].endSec - ws[i].startSec) * 30), nod = Math.max(0, Math.sin(Math.PI * Math.min(1, u)));
  return {nod, side: (i % 2 ? 1 : -1) * nod};
};
/** a shot that puts a person's head at frame point (sx, sy) */
const on = (who: keyof typeof MARKS, z: number, sx: number, sy: number): Shot => ({x: MARKS[who].x + (540 - sx) / z, y: MARKS[who].y - HEAD_CM[who] * MARKS[who].s + (960 - sy) / z, z});
const push = (a: Shot, c: Shot, f: number, t0: number, t1: number, e = EASE.inOut) => mixShot(a, c, ramp(f, t0, t1, e));
const rock = (s: Shot, f: number, hits: [number, number][]): Shot => hits.reduce((q, [t, amp], i) => { const k = shake(f, t, amp, 4, i + 2); return {...q, x: q.x + k.x / q.z, y: q.y + k.y / q.z, rot: (q.rot ?? 0) + k.r * 0.6}; }, s);
type Mood = OfficerProps['mood'];

export const ArgueScene: React.FC = () => {
  const raw = useCurrentFrame();
  const f = Math.min(raw, CUT.freeze); // everything stops at the freeze; only the camera and the colour go on
  const mouth = Math.max(officerMouth(at(S, f)), f < 5 ? 0.8 - f * 0.05 : 0);
  const t1 = talk('e12_a1_switch', f), t2 = talk('e12_a2_why', f), t3 = talk('e12_a3_phone', f), t4 = talk('e12_a4_show', f), t5 = talk('e12_a5_law', f), t6 = talk('e12_a6_allday', f);

  /* ---- the officer ---- */
  const mood: Mood = f >= A3.from && f < A4.from ? 'stern' : 'angry';
  const officer: OfficerCast = {
    ...(f < A2.from ? {pose: 'point', poseFrom: 'shout', poseMix: ramp(f, SWITCH - 9, SWITCH + 2, EASE.inOut)}
      : f < A3.from ? {pose: 'point'}
      : f < A5.from ? {pose: 'hips', poseFrom: 'point', poseMix: ramp(f, A3.from - 6, A3.from + 6, EASE.inOut)}
      : {pose: 'shout', poseFrom: 'hips', poseMix: ramp(f, A5.from - 7, A5.from + 5, EASE.inOut)}),
    mood, mouth, x: MARKS.officer.x - (f >= FOUR ? 32 : 0), // clear air between his hand and R15 Guy when both are in the picture
    headTurn: tr(f, [[0, 0.55], [A3.from, 0.4], [A5.from - 2, 0.6, 5]]),
    headTilt: tr(f, [[0, 3], [A3.from + 2, -5, 26], [A5.from - 2, 3, 5]]) + (t1.side + t5.side) * 2.4,
    headPitch: tr(f, [[0, 0], [A3.from, 0.22, 40], [A5.from - 2, 0, 5]]) + (t1.nod + t5.nod) * 0.16 + t3.nod * 0.1,
    lean: tr(f, [[0, 5], [1, 10, 5], [12, 6, 8], [OFF - 3, 11, 5], [OFF + 6, 7, 10], [A3.from - 4, 3, 6], [A3.from + 4, 13, 46], [A5.from - 5, 5, 4], [A5.from, 12, 5], [LAW - 5, 8, 4], [LAW, 14, 5], [FOUR - 1, 5, 6]]) + (t1.nod + t5.nod) * 1.4,
  };

  /* ---- R15 Guy: both palms up; then the arm goes out ---- */
  const flung = ramp(f, A4.from - 5, A4.from + 4, EASE.inOut) * (1 - ramp(f, A5.from - 2, A5.from + 12, EASE.inOut));
  const P = (keys: [number, number, number, number?][]): readonly [number, number] => [tr(f, keys.map(([t, x, , d]) => [t, x, d])), tr(f, keys.map(([t, , y, d]) => [t, y, d]))];
  // the arm on the officer's side is the one that is thrown out (there is only air and the bike there); the other stays palm up
  const armA = P([[0, -28, -98], [SHOW - 6, -20, -104, 5], [SHOW, -50, -122, 6], [WHERE + 8, -42, -106, 12], [UNIT - 4, -36, -116, 9], [UNIT + 10, -40, -108, 9], [ILLEGAL - 6, -22, -104, 5], [ILLEGAL, -52, -120, 6]]);
  const lift = ramp(f, A2.from + 26, A2.from + 34, EASE.inOut) * (1 - ramp(f, PHONE - 12, PHONE - 5, EASE.inOut)) * 0.5;
  const r15: RiderCast = {
    // from the officer's last line on: hands on the hips, a stand-off (the change happens while he is only seen from behind)
    ...(f >= A5.from + 2 ? {pose: 'handsOnHips' as const, poseFrom: 'shrug' as const, poseMix: ramp(f, A5.from + 2, A5.from + 16, EASE.inOut)} : {pose: 'shrug' as const, poseFrom: 'idle' as const, poseMix: Math.min(tr(f, [[0, 0.12], [A2.from - 7, 1, 11]]), 1) - lift * (f < A3.from ? 0.35 : 0) - 0.45 * ramp(f, A3.from + 6, A3.from + 26, EASE.inOut) * (1 - ramp(f, A4.from - 6, A4.from + 4, EASE.inOut)), propAt: 0.06}),
    tic: false, mood: 'neutral',
    reach: flung > 0 ? {a: {to: armA, k: flung, hand: 'palmUp', hs: 1.14, elbow: -1, fs: 0.92}} : undefined,
    headTurn: tr(f, [[0, -0.5], [A2.from - 2, -0.42], [SHOW, -0.6, 7], [WHERE + 4, -0.35, 9], [ILLEGAL, -0.55, 6], [CUT.freeze - 12, -0.42]]),
    headTilt: tr(f, [[0, 2], [A2.from, -4], [A3.from, 3, 20], [A4.from, -3], [ILLEGAL, 5, 6], [A5.from, 2]]) + (t2.side + t4.side) * 3,
    headPitch: tr(f, [[0, -0.08], [A3.from + 8, -0.24, 30], [A4.from, -0.05]]) + (t2.nod + t4.nod) * 0.26,
    shrug: (t2.nod + t4.nod) * 0.16 + 0.35 * ramp(f, PHONE - 4, PHONE + 3) * (1 - ramp(f, A3.from, A3.from + 14)),
    sway: {lean: tr(f, [[0, 3], [A2.from, -4], [A3.from + 4, 5, 40], [A4.from, -6, 7], [ILLEGAL, -9, 6], [A5.from, 3, 6], [FOUR, 0, 12]]), hip: 0, crouch: 0},
  };

  /* ---- the two behind ---- */
  const BRO = A6.from;
  // in the close shots of R15 Guy the two stand a step further off, clear of his hands
  const off = f < A5.from ? 66 : 14;
  const classic: RiderCast = {
    pose: 'crossed', tic: false, x: MARKS.classic.x + off,
    headTurn: tr(f, [[0, -0.55], [A4.from + 10, -0.3, 10], [A5.from, -0.6, 8], [BRO - 6, 0.85, 24], [WERE + 22, 0.7, 12]]),
    headTilt: tr(f, [[0, 0], [BRO - 2, 4, 20], [ALL, 7, 8]]) + t6.side * 2, headPitch: t6.nod * 0.2 + tr(f, [[0, 0.05], [ALL - 2, 0.2, 8]]), shrug: t6.nod * 0.1,
  };
  const captain: RiderCast = {
    pose: 'idle', tic: false, mood: 'neutral', x: MARKS.captain.x + off,
    headTurn: tr(f, [[0, -0.45], [A4.from + 20, -0.6, 10], [WERE + 8, -0.95, 14], [ALL + 10, -0.3, 10]]),
    headTilt: tr(f, [[0, 0], [WERE + 10, -4, 14]]), headPitch: tr(f, [[0, 0], [ALL + 8, 0.42, 7], [ALL + 17, 0.1, 9]]),
  };

  /* ---- the shots ---- */
  // over the shoulder: whoever stands large in front is left out of the set behind
  const over = f < CUT.four ? (f < CUT.a2 || (f >= CUT.a3 && f < CUT.a4) || f >= CUT.a5 ? 'r15' : 'officer') : null;
  const cast = {officer: over === 'officer' ? {hide: true} : officer, r15: over === 'r15' ? {hide: true} : r15, classic, captain};
  const tag = <FictionalTag />;
  if (raw >= CUT.freeze) {
    const g = raw - CUT.freeze, grey = ramp(g, 2, 9);
    const unit: Shot = {x: MARKS.r15.x + 42, y: 850, z: 3.3};
    const from: Shot = {x: 520, y: 925, z: 2.05};
    return <AbsoluteFill><Stage frame={f} shot={push(from, {...unit, y: unit.y + 230 / unit.z}, g, 5, FZ.len + 4, EASE.inOut)} cast={cast} grey={grey} />{tag}</AbsoluteFill>;
  }
  let shot: Shot, fore: React.ReactNode = null;
  const wob = (a: number) => Math.sin(f / 11) * a;
  if (f < CUT.a2) {
    // face first; as the finger comes up the shot jumps back so that finger and helmet are both in it
    const back = ramp(f, SWITCH - 7, SWITCH + 1, EASE.inOut);
    shot = rock(push(push(on('officer', 2.7, 345, 650), on('officer', 2.8, 345, 650), f, 0, SWITCH), push(on('officer', 1.95, 205, 640), on('officer', 2.08, 190, 640), f, SWITCH, A2.from), back, 0, 1, (t) => t), f, [[0, 9], [OFF, 13]]);
    fore = <RiderShoulder look={R15_GUY} frame={f} x={1006 + wob(3) + back * 26} y={1010 - ramp(f, OFF, OFF + 5) * 10 - back * 60} s={11 - back * 1.4} turn={-0.5} tilt={tr(f, [[0, 2], [1, 7, 5], [OFF, 10, 5]])} lean={tr(f, [[0, 0], [OFF, 3, 5]])} />;
  } else if (f < CUT.a3) {
    shot = push(on('r15', 2.45, 610, 650), on('r15', 2.6, 610, 650), f, A2.from, A3.from);
    fore = <OfficerShoulder frame={f} pose="hips" x={86 - ramp(f, A2.from, A3.from) * 14} y={900 + wob(3)} s={10.5} headTurn={-0.2} headTilt={tr(f, [[0, 0], [A2.from + 30, 4, 10]])} />;
  } else if (f < CUT.a4) {
    shot = push(on('officer', 2.75, 400, 630), on('officer', 3.35, 430, 640), f, A3.from, A4.from, (t) => t);
    fore = <RiderShoulder look={R15_GUY} frame={f} x={1030 + ramp(f, A3.from + 6, A4.from) * 26} y={1010} s={11} turn={-0.4} tilt={tr(f, [[0, 4], [A3.from + 8, 9, 40]])} />;
  } else if (f < CUT.a5) {
    shot = rock(push(on('r15', 2.25, 640, 660), on('r15', 2.4, 640, 660), f, A4.from, A5.from), f, [[ILLEGAL, 8]]);
    fore = <OfficerShoulder frame={f} pose="hips" x={20} y={980 + wob(3)} s={10} headTurn={-0.2} headTilt={tr(f, [[0, 0], [SHOW, -4, 8], [UNIT, 3, 14]])} />;
  } else if (f < CUT.four) {
    shot = rock(push(on('officer', 2.95, 410, 630), on('officer', 3.15, 410, 630), f, A5.from, A5.end), f, [[A5.from, 9], [LAW, 14]]);
    fore = <RiderShoulder look={R15_GUY} frame={f} x={1040} y={1010} s={11} turn={-0.4} tilt={tr(f, [[0, 5], [LAW, 11, 5]])} lean={tr(f, [[0, 0], [LAW, 4, 5]])} />;
  } else if (f < CUT.two) shot = push({x: 577, y: 1000, z: 1.05}, {x: 584, y: 995, z: 1.1}, f, FOUR, CUT.two, (t) => t);
  else shot = push({x: 868, y: 955, z: 2}, {x: 872, y: 950, z: 2.12}, f, CUT.two, A6.end);
  return <AbsoluteFill><Stage frame={f} shot={shot} cast={cast} />{fore}{tag}</AbsoluteFill>;
};
