import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CaptainToCamera, RiderFront} from '../../../components/characters';
import {Emote} from '../../../components/characters/v3/Emote';
import {POSE_HEAD_TILT, blendPose, seatedRelaxed, seatedStiff} from '../../../components/moto/poses';
import {PracticeLane} from '../../../components/env/ep03/PracticeLane';
import {ConeSide} from '../../../components/env/ep03/Cones';
import {DrillCard} from '../../../components/hud/ep03/DrillCard';
import {E, VerdictMark, popK} from '../../../components/hud/ep03/common';
import {EASE, ramp} from '../../../lib/anim';
import {lWordOf} from '../timeline';
import {Blurred, Cam, LOOK, Place, bt, useSF} from './common';
import {brakeRun, integrate, runAt} from './b_motion';
import {Beads, L, LaneRigNode, PX, camPt, contactPx, corridor, frontPx, kmh, laneCam, rigPt, type CamSpec} from './b_rig';

/**
 * 4. DRILL 01 — SLOW-SPEED CONTROL (local frames, 389 f). No boards: every idea is on the real bike.
 *  A  0..        side lane, already in motion: the Captain sets the last soft cone, Plan rolls into the
 *                corridor; DRILL 01 slab over the first second. "A SLOW, STRAIGHT LINE": a green line
 *                draws ahead of his front tyre on STRAIGHT
 *  B  GENTLE     close on the right hand: a small arc gauge around the twist grip rolls on a few degrees
 *  C  FEATHER    close on the clutch hand (other side of the bike): the lever feathers in the FRICTION ZONE
 *  D  tense      Plan rides it stiff: the bike surges and pitches, uneven red time-beads behind him, ✗
 *  E  RELAX      the Captain's calm-down hands; on SMOOTH Plan's shoulders drop
 *  F  NO SUDDEN… the smooth repeat: steady pace, evenly spaced green beads, ✓ on INPUTS
 *  G  smooth     on firm dirt: rolls into the lime box and stops, ✓ + chime
 *  H  p05        Plan, pleased: "Okay… that was easier."  SMOOTH INPUTS. lands under the line
 */
const S = 'drill1' as const;
const W = (w: string) => lWordOf(S, 'e3_c06_drill1', w);
const WR = (w: string) => lWordOf(S, 'e3_c06_relax', w);
export const D1 = {
  c06: bt(S, 'c06_drill1'),
  slow: W('SLOW'),
  straight: W('STRAIGHT'),
  gentle: W('GENTLE'),
  throttle: W('THROTTLE'),
  feather: W('FEATHER'),
  clutch: W('CLUTCH'),
  tense: bt(S, 'tense'),
  relax: bt(S, 'c06_relax'),
  smoothW: WR('SMOOTH'),
  no: WR('NO'),
  inputs: WR('INPUTS'),
  smooth: bt(S, 'smooth'),
  p05: bt(S, 'p05_easier'),
  easier: lWordOf(S, 'e3_p05_easier', 'EASIER'),
  that: lWordOf(S, 'e3_p05_easier', 'THAT'),
};
const THROTTLE_IN = D1.gentle - 4;
const CLUTCH_IN = D1.feather - 4;
const REPEAT_IN = D1.no - 6;
const DIRT_IN = D1.smooth.from + 2;
const BUST_IN = D1.p05.from - 2;
const PLACE_AT = 15; // the cone touches the ground
const BAD_AT = D1.tense.from + 17; // ✗ on the surging run
const GOOD_AT = D1.inputs + 2; // ✓ on the smooth repeat
const TAKE_AT = D1.that - 6; // SMOOTH INPUTS.

const V = 'classic' as const;
const RELAXED = seatedRelaxed(V);
const STIFF = seatedStiff(V);
const V_SLOW = 9; // px/frame on the lane line (walking pace ≈ 13)
const LANE_X = 290;
const CONES = corridor(700, 12, 420);

/* ---------------------------------------------------------------- A: into the corridor */
const NEW_CONE_WX = 700 + 840; // the far-row cone the Captain sets as the shot opens
const ShotIntro: React.FC<{f: number}> = ({f}) => {
  const dist = V_SLOW * (f + 40);
  const wx = 150 + dist;
  const bx = 110 + 150 * ramp(f, 0, 70, EASE.inOut);
  const scroll = wx - bx;
  const c = laneCam(1.06 + 0.12 * ramp(f, 0, THROTTLE_IN, EASE.inOut), 540) /* ≥1.06: below that the ground ends above the frame's bottom edge */;
  const lineK = ramp(f, D1.straight - 2, D1.straight + 12, EASE.out);
  const fx = bx + frontPx(V) + 10;
  // the Captain lowers the cone, straightens up and watches Plan go by
  const mix = ramp(f, PLACE_AT - 9, PLACE_AT - 2, EASE.inOut) * (1 - ramp(f, PLACE_AT + 6, PLACE_AT + 14, EASE.inOut));
  const holding = f < PLACE_AT;
  const cy = L.laneTop - 26;
  const cap = L.toScreen(NEW_CONE_WX + 70, scroll, cy);
  const cone = L.toScreen(NEW_CONE_WX, scroll, L.laneTop + 6);
  const t = f - PLACE_AT;
  const lift = t < 0 ? 26 * Math.min(1, -t / 6) : 0;
  const squash = t >= 0 ? 1 - 0.08 * Math.exp(-t / 2.2) * Math.cos(t * 1.3) : 1;
  return (
    <Cam {...c}>
      <PracticeLane frame={f} surface="paved" scroll={scroll} cones={CONES.filter((k) => !(k.x === NEW_CONE_WX && k.row === 'far'))} markers={{start: 560}}>
        {f >= PLACE_AT - 6 && (
          <Place x={cone.x} y={cone.y} s={cone.s}>
            <ConeSide lift={lift} squash={squash} />
          </Place>
        )}
        <Place x={cap.x} y={cap.y} s={cap.s}>
          <RiderFront look={LOOK.CAPTAIN} frame={f} pose={holding ? 'pointDown' : 'crossed'} poseFrom={holding ? 'cone' : 'pointDown'} poseMix={holding ? mix : ramp(f, PLACE_AT + 6, PLACE_AT + 16, EASE.inOut)} headTurn={-0.35 * ramp(f, PLACE_AT + 8, PLACE_AT + 20, EASE.inOut)} />
        </Place>
        {lineK > 0 && (
          <g>
            <line x1={fx} x2={fx + (1040 - fx) * lineK} y1={L.laneY + 4} y2={L.laneY + 4} stroke="#161516" strokeWidth={15} strokeLinecap="round" strokeDasharray="34 22" opacity={0.35} />
            <line x1={fx} x2={fx + (1040 - fx) * lineK} y1={L.laneY + 4} y2={L.laneY + 4} stroke={E.good} strokeWidth={9} strokeLinecap="round" strokeDasharray="34 22" />
          </g>
        )}
        <LaneRigNode f={f} b={{who: 'PLAN', x: bx, dist, speed: kmh(V_SLOW), pose: RELAXED, headTilt: POSE_HEAD_TILT.seatedRelaxed}} />
      </PracticeLane>
    </Cam>
  );
};

/* ---------------------------------------------------------------- B: gentle throttle */
/** Arc gauge around the twist grip: closed at 12 o'clock, rolling on = anticlockwise (toward the rider). */
const ThrottleArc: React.FC<{x: number; y: number; r: number; v: number; k: number; bad?: boolean; w?: number}> = ({x, y, r, v, k, bad = false, w = 20}) => {
  if (k <= 0.01) return null;
  const SPAN = 96; // deg of full travel
  const pt = (deg: number, rr = r) => [x + rr * Math.cos(((-90 - deg) * Math.PI) / 180), y + rr * Math.sin(((-90 - deg) * Math.PI) / 180)];
  const arc = (a0: number, a1: number) => {
    const p = pt(a0);
    const q = pt(a1);
    return `M ${p[0].toFixed(1)} ${p[1].toFixed(1)} A ${r} ${r} 0 0 0 ${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
  };
  const a = Math.max(0, Math.min(1, v)) * SPAN;
  const kn = pt(a);
  const col = bad ? E.bad : E.good;
  return (
    <g opacity={Math.min(1, k)}>
      <path d={arc(-3, SPAN + 3)} fill="none" stroke="#161516" strokeWidth={w + 10} strokeLinecap="round" />
      <path d={arc(0, SPAN)} fill="none" stroke="#4A4C52" strokeWidth={w} strokeLinecap="round" />
      {/* the gentle zone */}
      <path d={arc(0, SPAN * 0.3)} fill="none" stroke={E.good} strokeWidth={w} strokeLinecap="round" opacity={bad ? 0.35 : 0.5} />
      {a > 0.5 && <path d={arc(0, a)} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" />}
      <line x1={x} y1={y} x2={kn[0]} y2={kn[1]} stroke="#161516" strokeWidth={w * 0.5} strokeLinecap="round" opacity={0.55} />
      <line x1={x} y1={y} x2={kn[0]} y2={kn[1]} stroke="#F4F1EA" strokeWidth={w * 0.22} strokeLinecap="round" />
      <circle cx={kn[0]} cy={kn[1]} r={w * 0.9} fill="#F4F1EA" stroke="#161516" strokeWidth={w * 0.2} />
      <circle cx={x} cy={y} r={w * 0.5} fill={col} stroke="#161516" strokeWidth={w * 0.2} />
    </g>
  );
};

/** Riding shots: the gauge floats ahead of the rider, tied to his hand by a leader (never over his body). */
const GAUGE_DX = 150;
const GAUGE_DY = -205;
const FloatGauge: React.FC<{grip: number[]; v: number; bad?: boolean; mark: number}> = ({grip, v, bad = false, mark}) => {
  const x = grip[0] + GAUGE_DX;
  const y = grip[1] + GAUGE_DY;
  return (
    <g>
      <path d={`M ${x} ${y} L ${grip[0]} ${grip[1]}`} stroke="#161516" strokeWidth={9} strokeLinecap="round" />
      <path d={`M ${x} ${y} L ${grip[0]} ${grip[1]}`} stroke="#F4F1EA" strokeWidth={4} strokeLinecap="round" />
      <circle cx={grip[0]} cy={grip[1]} r={9} fill="#F4F1EA" stroke="#161516" strokeWidth={4} />
      <ThrottleArc x={x} y={y} r={120} v={v} k={1} bad={bad} w={16} />
      <VerdictMark x={x} y={y + 6} r={46} kind={bad ? 'bad' : 'good'} k={mark} />
    </g>
  );
};

const HAND_CAM: CamSpec = {s: 2.4, fx: 560, fy: 1153};
const ShotThrottle: React.FC<{f: number}> = ({f}) => {
  const t = f - THROTTLE_IN;
  const dist = V_SLOW * (f + 200) - 3 * t + 0.02 * t * t; // easing on: a touch quicker as he rolls it on
  const bx = 560 - RELAXED.hand[0] * PX;
  const scroll = 2600 + dist - bx;
  const c: CamSpec = {...HAND_CAM, s: 2.4 + 0.12 * ramp(t, 0, CLUTCH_IN - THROTTLE_IN, EASE.inOut)};
  const grip = camPt(c, rigPt(V, bx, L.laneY, PX, RELAXED.hand));
  const v = 0.05 + 0.15 * ramp(f, D1.gentle + 2, D1.throttle + 6, EASE.inOut) + 0.02 * Math.sin(Math.max(0, f - D1.throttle) / 5);
  return (
    <AbsoluteFill>
      <Cam {...c}>
        <PracticeLane frame={f} surface="paved" scroll={scroll} cones={CONES}>
          <LaneRigNode f={f} b={{who: 'PLAN', x: bx, dist, speed: kmh(V_SLOW), pose: RELAXED, headTilt: -1}} />
        </PracticeLane>
      </Cam>
      <AbsoluteFill>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <ThrottleArc x={grip[0]} y={grip[1]} r={150} v={v} k={ramp(f, THROTTLE_IN + 2, THROTTLE_IN + 9, EASE.out)} w={26} />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- C: feather the clutch */
const HANDS_BX = 790; // rear axle (screen); the bike faces left: we are on its clutch side
const clutchCam = (f: number): CamSpec => ({s: 2.35 + 0.12 * ramp(f, CLUTCH_IN, D1.tense.from, EASE.inOut), fx: 560, fy: 1060});
const ShotClutch: React.FC<{f: number}> = ({f}) => {
  const dist = 6 * (f + 60);
  const scroll = 5200 - dist; // riding LEFT: the world slides right
  return (
    <Cam {...clutchCam(f)}>
      <PracticeLane frame={f} surface="paved" scroll={scroll} cones={[]}>
        <LaneRigNode f={f} b={{who: 'PLAN', x: HANDS_BX, dist, speed: kmh(6), pose: RELAXED, headTilt: -1, flip: true}} />
      </PracticeLane>
    </Cam>
  );
};
/**
 * Clutch-lever travel as a track: IN (pulled) → OUT (released). The knob eases out and settles in
 * the green FRICTION ZONE, feathering there; a leader ties the band to the clutch hand.
 */
const FrictionTrack: React.FC<{f: number; at: number; bandAt: number; exitAt: number; hand: [number, number]}> = ({f, at, bandAt, exitAt, hand}) => {
  const inK = ramp(f, at, at + 7, EASE.out) * (1 - ramp(f, exitAt - 5, exitAt, EASE.in));
  if (inK <= 0) return null;
  const X0 = 150;
  const X1 = 930;
  const Y = 520;
  const b0 = 470;
  const b1 = 650;
  const knobK = ramp(f, at + 3, bandAt + 2, EASE.out);
  const kx = X0 + 40 + (b0 + 60 - X0 - 40) * knobK + 14 * Math.sin((f - at) / 3.6) * ramp(f, bandAt, bandAt + 5);
  const bandK = ramp(f, bandAt - 2, bandAt + 5, EASE.out);
  const leadK = ramp(f, bandAt, bandAt + 8, EASE.out);
  const lx = (b0 + b1) / 2;
  const ly = Y + 36;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: inK}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <rect x={X0 - 60} y={Y - 150} width={X1 - X0 + 120} height={250} rx={34} fill="rgba(22,21,22,0.86)" />
        {leadK > 0 && (
          <g>
            <line x1={lx} y1={ly} x2={lx + (hand[0] - lx) * leadK} y2={ly + (hand[1] - ly) * leadK} stroke={E.good} strokeWidth={5} strokeDasharray="12 9" />
            {leadK > 0.95 && <circle cx={hand[0]} cy={hand[1]} r={13} fill={E.good} stroke={E.ink} strokeWidth={3} />}
          </g>
        )}
        <rect x={X0} y={Y - 16} width={X1 - X0} height={32} rx={16} fill="#4A4C52" />
        <rect x={b0} y={Y - 22} width={b1 - b0} height={44} rx={12} fill={E.good} opacity={0.3 + 0.7 * bandK} />
        <path d={`M ${X0 + 4} ${Y - 40} L ${X0 + 4} ${Y + 40}`} stroke="#9A9DA4" strokeWidth={6} strokeLinecap="round" />
        <path d={`M ${X1 - 4} ${Y - 40} L ${X1 - 4} ${Y + 40}`} stroke="#9A9DA4" strokeWidth={6} strokeLinecap="round" />
        <circle cx={kx} cy={Y} r={30} fill={E.paper} stroke={E.ink} strokeWidth={4} />
        <text data-rc="d1-clutch-in" x={X0} y={Y + 82} textAnchor="start" fontFamily="Inter" fontWeight={900} fontSize={30} fill="#B8BAC0">
          IN
        </text>
        <text data-rc="d1-clutch-out" x={X1} y={Y + 82} textAnchor="end" fontFamily="Inter" fontWeight={900} fontSize={30} fill="#B8BAC0">
          OUT
        </text>
        <text data-rc="d1-friction" x={(b0 + b1) / 2} y={Y - 62} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={46} fill={bandK > 0.5 ? E.good : '#B8BAC0'}>
          FRICTION ZONE
        </text>
      </svg>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- D: tense, surging */
const surge = (i: number) => 0.5 + 0.5 * Math.cos(Math.max(0, i) * 0.42 + 0.6);
const tenseV = (i: number) => 3.5 + 11 * Math.pow(surge(i), 3);
const TENSE_T0 = D1.tense.from - 12;
const tenseTab = integrate(TENSE_T0, 80, tenseV);
const TENSE_W0 = 4200;
const tenseWx = (t: number) => TENSE_W0 + tenseTab.at(t);
const ShotTense: React.FC<{f: number}> = ({f}) => {
  const i = f - TENSE_T0;
  const v = tenseV(i);
  const dv = tenseV(i + 0.5) - tenseV(i - 0.5);
  // nose lifts on each snatch of throttle, dips as he shuts it
  const dive = Math.max(-2.2, Math.min(3.4, -dv * 1.7));
  // the camera cannot keep up with the surges
  const camWx = TENSE_W0 + 7.2 * i + 14;
  const bx = 590 + (tenseWx(f) - camWx) * 0.75;
  const scroll = tenseWx(f) - bx;
  const c = laneCam(1.14, 540);
  const grip = camPt(c, rigPt(V, bx, L.laneY, PX, STIFF.hand, dive));
  const head = STIFF.head;
  return (
    <AbsoluteFill>
      <Cam {...c}>
        <PracticeLane frame={f} surface="paved" scroll={scroll} cones={CONES.map((k) => ({...k, x: k.x + 3360}))}>
          <Beads f={f} wxAt={tenseWx} from={TENSE_T0} every={4} scroll={scroll} color={E.bad} r={14} />
          <LaneRigNode f={f} b={{who: 'PLAN', x: bx, dist: tenseTab.at(f), dive, speed: kmh(v), pose: STIFF, headTilt: POSE_HEAD_TILT.seatedStiff}}>
            <Emote kind="sweat" frame={f} at={D1.tense.from + 3} dur={30} x={head[0] - 4} y={head[1] - 17} side={-1} size={1.35} />
          </LaneRigNode>
        </PracticeLane>
      </Cam>
      <AbsoluteFill>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <FloatGauge grip={grip} v={0.08 + 0.8 * Math.pow(surge(i + 2), 3)} bad mark={popK(f, BAD_AT, 9)} />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- E: relax */
const ShotRelax: React.FC<{f: number}> = ({f}) => {
  const t = f - D1.relax.from;
  const bx = 190;
  const scroll = 6400;
  const c = laneCam(1.22 + 0.1 * ramp(t, 0, REPEAT_IN - D1.relax.from, EASE.out), 470);
  // shoulders drop on "SMOOTH"
  const k = ramp(f, D1.smoothW - 4, D1.smoothW + 12, EASE.inOut);
  const pose = blendPose(STIFF, RELAXED, k);
  const cap = L.toScreen(scroll + 770, scroll, L.laneBottom + 44);
  return (
    <Cam {...c}>
      <PracticeLane frame={f} surface="paved" scroll={scroll} cones={[{x: scroll - 40, row: 'far'}, {x: scroll + 380, row: 'far'}, {x: scroll + 800, row: 'far'}]}>
        <LaneRigNode f={f} b={{who: 'PLAN', x: bx, dist: 0, pose, headTilt: 14 - 16 * k - 6 * ramp(t, 2, 12, EASE.inOut) * (1 - k), farFoot: 1}} />
        <Place x={cap.x} y={cap.y} s={cap.s}>
          <RiderFront look={LOOK.CAPTAIN} frame={t} pose="calmDown" headTurn={-0.4} headTilt={-3} />
        </Place>
      </PracticeLane>
    </Cam>
  );
};

/* ---------------------------------------------------------------- F: the smooth repeat */
const REP_W0 = 8000;
const repWx = (t: number) => REP_W0 + V_SLOW * (t - REPEAT_IN + 30);
const ShotRepeat: React.FC<{f: number}> = ({f}) => {
  const bx = 590;
  const scroll = repWx(f) - bx;
  const c = laneCam(1.14 + 0.05 * ramp(f, REPEAT_IN, DIRT_IN, EASE.inOut), 540);
  const grip = camPt(c, rigPt(V, bx, L.laneY, PX, RELAXED.hand));
  return (
    <AbsoluteFill>
      <Cam {...c}>
        <PracticeLane frame={f} surface="paved" scroll={scroll} cones={CONES.map((k) => ({...k, x: k.x + 7140}))}>
          <Beads f={f} wxAt={repWx} from={REPEAT_IN - 80} every={4} scroll={scroll} color={E.good} r={14} />
          <LaneRigNode f={f} b={{who: 'PLAN', x: bx, dist: repWx(f), speed: kmh(V_SLOW), pose: RELAXED, headTilt: POSE_HEAD_TILT.seatedRelaxed}} />
        </PracticeLane>
      </Cam>
      <AbsoluteFill>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <FloatGauge grip={grip} v={0.2 + 0.015 * Math.sin(f / 6)} mark={popK(f, GOOD_AT, 9)} />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- G: firm dirt, into the box */
const dirtRun = brakeRun({t0: DIRT_IN - 20, v0: V_SLOW, brakeAt: DIRT_IN + 8, rise: 12, dist: 118, len: 160, diveCm: 2.6, pMax: 0.5});
const DIRT_STOP = dirtRun.stopAt;
const DIRT_SF = 11000;
const dirtWx = (f: number) => DIRT_SF - frontPx(V) - runAt(dirtRun, 9999).x + runAt(dirtRun, f).x;
const DIRT_BOX: [number, number] = [DIRT_SF - 150, DIRT_SF + 92];
const DirtLane: React.FC<{f: number; c: CamSpec}> = ({f, c}) => {
  const m = runAt(dirtRun, f);
  const bx = 300 - 30 * ramp(f, DIRT_IN + 8, DIRT_STOP + 4, EASE.inOut);
  const scroll = dirtWx(f) - bx;
  const mark = camPt(c, [bx + frontPx(V) + 30, L.laneY - 150]);
  return (
    <AbsoluteFill>
      <Cam {...c}>
        <PracticeLane frame={f} surface="dirt" scroll={scroll} markers={{stopBox: DIRT_BOX}} cones={corridor(DIRT_BOX[0] - 560, 2, 420).filter((k) => k.row === 'far')}>
          <LaneRigNode f={f} b={{who: 'PLAN', x: bx, dist: m.x, dive: m.dive, load: m.load * 0.6, speed: kmh(m.v), pose: RELAXED, headTilt: POSE_HEAD_TILT.seatedRelaxed, brake: m.braking, farFoot: ramp(f, DIRT_STOP + 3, DIRT_STOP + 11, EASE.inOut)}} />
        </PracticeLane>
      </Cam>
      <AbsoluteFill>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <VerdictMark x={mark[0]} y={mark[1]} r={62} kind="good" k={popK(f, DIRT_STOP + 1, 9)} />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const dirtCam = (f: number) => laneCam(1.2 + 0.1 * ramp(f, DIRT_IN, BUST_IN, EASE.inOut), 540);

export const S4Drill1: React.FC = () => {
  const f = useSF(S);
  let shot: React.ReactNode;
  let over: React.ReactNode = null;

  if (f < THROTTLE_IN) shot = <ShotIntro f={f} />;
  else if (f < CLUTCH_IN) shot = <ShotThrottle f={f} />;
  else if (f < D1.tense.from) {
    const hand = camPt(clutchCam(f), [HANDS_BX - RELAXED.hand[0] * PX, L.laneY + RELAXED.hand[1] * PX]);
    shot = (
      <AbsoluteFill>
        <ShotClutch f={f} />
        <FrictionTrack f={f} at={CLUTCH_IN + 1} bandAt={D1.clutch - 6} exitAt={D1.tense.from} hand={hand} />
      </AbsoluteFill>
    );
  } else if (f < D1.relax.from) shot = <ShotTense f={f} />;
  else if (f < REPEAT_IN) shot = <ShotRelax f={f} />;
  else if (f < DIRT_IN) shot = <ShotRepeat f={f} />;
  else if (f < BUST_IN) shot = <DirtLane f={f} c={dirtCam(f)} />;
  else {
    const t = f - BUST_IN;
    shot = (
      <AbsoluteFill>
        <Blurred blur={14} dim={0.22}>
          <DirtLane f={BUST_IN} c={laneCam(1.3, 540)} />
        </Blurred>
        <AbsoluteFill style={{transform: 'translateY(190px)'}}>
        <CaptainToCamera frame={t} duration={D1.p05.len + 4} look={LOOK.PLAN} pose="thumbsUp" variant="deadpan" tiltAt={D1.that - BUST_IN} background="transparent" push={0.06} />
        </AbsoluteFill>
        <AbsoluteFill>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920">
            <g transform="translate(900 700) scale(6)">
              <Emote kind="note" frame={f} at={D1.easier - 6} dur={34} side={1} size={1} />
            </g>
          </svg>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  if (f < D1.slow + 4) over = <DrillCard frame={f} no="01" title="SLOW-SPEED CONTROL" at={0} exitAt={D1.slow - 12} y={470} />;
  if (f >= TAKE_AT - 2) over = <DrillCard frame={f} no="01" title="SLOW-SPEED CONTROL" takeaways={['SMOOTH INPUTS.']} at={TAKE_AT - 2} takeawayAt={TAKE_AT} y={340} />;

  return (
    <AbsoluteFill>
      {shot}
      {over}
    </AbsoluteFill>
  );
};

export const D1_SHOTS = {THROTTLE_IN, CLUTCH_IN, REPEAT_IN, DIRT_IN, DIRT_STOP, BUST_IN, PLACE_AT, BAD_AT, GOOD_AT, TAKE_AT};
void contactPx;
