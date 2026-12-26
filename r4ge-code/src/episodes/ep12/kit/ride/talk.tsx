import React from 'react';
import {EASE, ramp} from '../../../../lib/anim';
import {B, at, lWordOf, officerMouth} from '../../timeline';
import {HEAD_CM, MARKS, Stage, headShot, mixShot, type OfficerCast, type RiderCast, type Shot} from '../Stage';

/** c3 (its last words) to the stare: officer and R15 Guy at the checkpoint, on the shared stage. LOCAL frames of `earlier`. */
const b = B.earlier, w = (id: string, t: string) => lWordOf('earlier', id, t);
const C3 = b.e12_c3_signal, C4 = b.e12_c4_music, C5 = b.e12_c5_riding, C6 = b.e12_c6_bluetooth, C7 = b.e12_c7_who, STARE = b.stare;
const CUT4 = C4.from - 4, CUT5 = C5.from - 6, CUT6 = C6.from - 4, UNIT = w('e12_c6_bluetooth', 'BLUETOOTH') - 2, BACK = w('e12_c6_bluetooth', 'COMPLETELY') - 2, HANDS = w('e12_c6_bluetooth', 'HANDS-FREE'), CUT7 = C7.from - 3;
export const TALK = {unit: UNIT};
const lin = (t: number) => t;
const bump = (f: number, from: number, len: number) => Math.sin(Math.PI * ramp(f, from, from + len, lin));
const off = (s: Shot, dx: number, dy = 0): Shot => ({...s, x: s.x + dx, y: s.y + dy});
/** his unit, on the viewer's right of his helmet, in stage px */
const UNIT_PT = {x: MARKS.r15.x + 15 * MARKS.r15.s, y: MARKS.r15.y - (HEAD_CM.r15 - 5) * MARKS.r15.s};

export const CheckpointTalk: React.FC<{f: number}> = ({f}) => {
  const mouth = officerMouth(at('earlier', f)), g = mouth;
  // small, slow life in a man who stands and listens
  const sway = Math.sin(f / 23) * 0.8;
  let shot: Shot, officer: OfficerCast, r15: RiderCast = {pose: 'idle', headTurn: -0.45, headPitch: 0.15};
  if (f < CUT4) {
    // "...hear me?"
    const t = f - C3.from;
    shot = mixShot(off(headShot('officer', 2.55), 34), off(headShot('officer', 2.75), 34), ramp(t, 60, C3.len + 6, lin));
    officer = {pose: 'shout', mood: 'angry', mouth, headTurn: 0.5, headTilt: 3 + 3 * g, headPitch: -0.12 * g, lean: 4 + 2 * g};
  } else if (f < CUT5) {
    // "Sorry, sir": the hand goes up behind the helmet, the head goes down
    const k = ramp(f, C4.from - 2, C4.from + 12), rub = Math.sin(f * 0.42) * 1.6 * k, music = ramp(f, w('e12_c4_music', 'LISTENING'), w('e12_c4_music', 'LISTENING') + 8);
    shot = mixShot(off(headShot('r15', 2.15), -20, 14), off(headShot('r15', 2.35), -20, 10), ramp(f, CUT4, CUT5, lin));
    officer = {pose: 'hips', mood: 'stern', headTurn: 0.5};
    r15 = {pose: 'idle', mood: 'worried', shrug: 0.55 * k, headTurn: -0.3 + 0.12 * music, headPitch: 0.42 * k - 0.16 * music, headTilt: -5 * k + 3 * music + sway,
      reach: {a: {to: [-19 + rub * 0.6, -(HEAD_CM.r15 + 9) + rub], k, hand: 'flat', elbow: 1, z: -1}}};
  } else if (f < CUT6) {
    // a tiny pause, very close: "WHILE RIDING?"
    const t = ramp(f, C5.from - 2, C5.from + 5);
    shot = mixShot(off(headShot('officer', 5), 9, -5), off(headShot('officer', 5.5), 9, -4), ramp(f, CUT5, CUT6, lin));
    officer = {pose: 'stand', mood: 'angry', moodFrom: 'stern', moodMix: t, mouth, headTurn: 0.42, headTilt: 1 + 6 * t, headPitch: 0.16 - 0.1 * t, lean: 2 + 4 * t};
  } else if (f < CUT7) {
    // proud again: an open hand presents the unit and never touches it
    // before the hand opens out it first moves AWAY from the helmet
    const k = ramp(f, C6.from + 2, C6.from + 16) * (1 - ramp(f, HANDS - 7, HANDS + 4)), away = ramp(f, HANDS - 14, HANDS - 4), free = ramp(f, HANDS - 9, HANDS + 4), show = Math.sin(f * 0.3) * 0.8;
    const wide = mixShot(off(headShot('r15', 2.05), 20, 22), off(headShot('r15', 2.2), 20, 20), ramp(f, CUT6, CUT7, lin));
    const near = (z: number): Shot => ({x: UNIT_PT.x - 2, y: UNIT_PT.y + 300 / z, z});
    shot = f >= UNIT && f < BACK ? mixShot(near(6.6), near(7.4), ramp(f, UNIT, BACK, lin)) : wide;
    officer = {pose: 'hips', mood: 'stern', headTurn: 0.5};
    r15 = {pose: 'shrug', poseFrom: 'idle', poseMix: free, mood: 'proud', headTurn: -0.42 + 0.16 * free, headPitch: -0.22 + 0.2 * bump(f, C6.from, 12), headTilt: 4 * k - 3 * free + sway,
      reach: {b: {to: [37 + show + 11 * away, -(HEAD_CM.r15 - 18) + show * 0.6 + 18 * away], k, hand: 'open', habs: 142 + show * 2 - 230 * away, hs: 1.05, elbow: -1}}};
  } else {
    // he straightens, hands on his belt; then both look at each other
    const k = ramp(f, C7.from - 4, C7.from + 10), st = f >= STARE.from, two: Shot = {x: (MARKS.officer.x + MARKS.r15.x) / 2, y: 900, z: 1.58};
    shot = st ? mixShot(two, {...two, y: 876, z: 1.78}, ramp(f, STARE.from, STARE.from + STARE.len + 6, EASE.inOut)) : mixShot(off(headShot('officer', 1.9), 24, 30), off(headShot('officer', 2.1), 24, 26), ramp(f, CUT7, STARE.from, lin));
    officer = {pose: 'hips', poseFrom: 'stand', poseMix: k, mood: 'stern', mouth, headTurn: 0.5 + 0.2 * (st ? 1 : 0), headTilt: 2 - 3 * k + 3 * bump(f, w('e12_c7_who', 'LEGAL'), 14), headPitch: 0.1 * (1 - k) - 0.1 * k, lean: 4 * (1 - k) - 1.5 * k};
    r15 = {pose: 'idle', mood: 'proud', moodAmount: 1 - 0.7 * ramp(f, STARE.from, STARE.from + 20), headTurn: -0.6, headTilt: -2 * ramp(f, STARE.from + 6, STARE.from + 20), headPitch: 0.02};
  }
  return <Stage frame={f} shot={shot} cast={{officer, r15, classic: {pose: 'idle', headTurn: -0.35}, captain: {pose: 'crossed', headTurn: -0.35}}} />;
};
