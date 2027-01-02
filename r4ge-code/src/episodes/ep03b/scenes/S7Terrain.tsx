import React from 'react';
import {AbsoluteFill} from 'remotion';
import {RiderFront} from '../../../components/characters';
import {RiderRear} from '../../../components/signals/RiderRear';
import {ROUGH_ROAD, RoughRoadShowcase, TrailChase, type ChaseHazard} from '../../../components/env/ep03';
import {POSE_HEAD_TILT, seatedRelaxed} from '../../../components/moto/poses';
import {riderRearAnchors} from '../../../components/signals/RiderRear';
import {E, VerdictMark, drawOn, popK} from '../../../components/hud/ep03/common';
import {EASE, ramp} from '../../../lib/anim';
import {lWordOf} from '../timeline';
import {LOOK, Place, bt, useSF} from './common';
import {CamAt, Chip, GazeLine, Label, Over, Phrase, camMix, camPt, camTo, type CamP, type V2} from './a_helpers';
import {integrate, runAt} from './b_motion';
import {BrakeDust, laneCam} from './b_rig';
import {ActRig, GravelPatch, GroundLine, chasePt, kmhOf, stopRun, tyreFront, type ChaseView} from './c_helpers';

/**
 * 7. READ THE ROAD (local frames, 332 f). No boards: everything is on the real trail.
 *  A  reveal, READ THE ROAD AHEAD   low chase behind Plan, rolling at walking pace; his eyes go far
 *                                   ahead (green gaze line on AHEAD)
 *  B  LOOSE GRAVEL / RUTS / POTHOLES  over his shoulder: each hazard, on the ground, gets its callout on
 *                                   its word; PICK: the ✗ line runs straight on through the worst of it;
 *                                   THE FIRMER LINE: the green line draws between them ✓
 *     choose                        same shot: Plan rides the green line, slowly, past all three
 *  C  NOT SURE? STOP / AND LOOK     side-on: Plan rolls up to a rougher section and stops on STOP; the
 *                                   Captain shades his visor and looks it over on LOOK
 *     NO GOOD LINE                  pan along it: loose rocks, soft sand, NOT YET ✗
 *  D  TURN BACK / hold              Plan has turned round and rides back out, U-turn arrow ✓, the
 *                                   Captain's thumbs-up; DON'T FORCE IT.
 */
const S = 'terrain' as const;
const W = (w: string) => lWordOf(S, 'e3_c10_read', w);
const X = (w: string) => lWordOf(S, 'e3_c11_stop', w);
export const D7 = {
  ahead: W('AHEAD'),
  gravel: W('LOOSE'),
  ruts: W('RUTS'),
  potholes: W('POTHOLES'),
  pick: W('PICK'),
  firmer: W('FIRMER'),
  line: W('LINE'),
  choose: bt(S, 'choose'),
  not: X('NOT'),
  stop: X('STOP'),
  look: X('LOOK'),
  no: X('NO'),
  good: X('GOOD'),
  turn: X('TURN'),
  back: X('BACK'),
  hold: bt(S, 'hold'),
  end: bt(S, 'hold').from + bt(S, 'hold').len,
};
const CLOSE_IN = D7.gravel - 8;
const STOP_IN = D7.choose.from + D7.choose.len + 4;
const PAN_AT = X('GOOD') - 12;
const NOTYET_AT = X('GOOD') + 6;
const BACK_IN = D7.turn - 3;
const FORCE_AT = D7.hold.from + 1;
const RED_AT = D7.pick - 10;
const GREEN_AT = D7.pick + 1;
const OK_AT = D7.line + 1;

/* ============================================================================================
 * A + B: behind Plan
 * ========================================================================================== */
const CURVE = 0.4;
const D0 = 5200;
/** cm/frame: rolling → walking pace while he reads → rides the line */
const vChase = (i: number) => 7.4 - 3 * ramp(i, CLOSE_IN - 8, CLOSE_IN + 8) + 6 * ramp(i, D7.line - 8, D7.line + 10, EASE.inOut);
const tab = integrate(0, 260, vChase);
const distAt = (f: number) => D0 + tab.at(f) - tab.at(CLOSE_IN);
const HZ: ChaseHazard[] = [
  {d: D0 + 1010, off: -86, kind: 'gravel', w: 200, seed: 3},
  {d: D0 + 1390, off: 84, kind: 'rut', w: 520, seed: 5},
  {d: D0 + 1290, off: -46, kind: 'pothole', w: 78, seed: 8},
  {d: D0 + 1470, off: -78, kind: 'pothole', w: 60, seed: 2},
];
const PLAN_OFF = -66;
/** Plan's line: straight on until he picks, then across to the packed strip between the hazards */
const lineOff = (d: number) => PLAN_OFF + 84 * ramp(d, D0 + 730, D0 + 1090, EASE.inOut);

const Behind: React.FC<{f: number}> = ({f}) => {
  const dist = distAt(f);
  const v: ChaseView = {dist, curve: CURVE};
  const wide = f < CLOSE_IN;
  const Z = wide ? 400 : 330 + 90 * ramp(f, D7.line, STOP_IN, EASE.inOut);
  const d = dist + Z;
  const off = lineOff(d);
  const p = chasePt(v, d, off);
  // a small, slow lean into the change of line
  const slope = (lineOff(d + 20) - lineOff(d - 20)) / 40;
  const slope2 = (lineOff(d + 60) - 2 * lineOff(d) + lineOff(d - 60)) / 3600;
  const rot = Math.max(-4, Math.min(4, slope2 * 1600)) + slope * 5;
  const cam: CamP = wide
    ? camTo(1.3 + 0.05 * ramp(f, 0, CLOSE_IN), [470, p.y], [400, 1262])
    : camMix(
        camTo(1.62 + 0.06 * ramp(f, CLOSE_IN, D7.pick, EASE.inOut), [chasePt(v, dist + 330, PLAN_OFF).x, 880 + 135000 / 330], [222, 1258]),
        camTo(1.72, [p.x, p.y], [430, 1258]),
        ramp(f, D7.line - 6, STOP_IN - 6, EASE.inOut),
      );
  const at = (dd: number, o: number): V2 => {
    const q = chasePt(v, dd, o);
    return camPt(cam, [q.x, q.y]);
  };
  const [gravel, rut, hole] = HZ;
  const out = RED_AT - 4;
  const anc = riderRearAnchors({frame: f, pose: 'grip', look: LOOK.PLAN, bike: 'classic'} as Parameters<typeof riderRearAnchors>[0]);
  const eye = camPt(cam, [p.x + anc.helmet[0] * p.s, p.y + anc.helmet[1] * p.s]);
  const redK = ramp(f, RED_AT, RED_AT + 11, EASE.out);
  const greenK = ramp(f, GREEN_AT, OK_AT, EASE.inOut);
  const redDim = 1 - ramp(f, D7.line, D7.line + 9);
  const front = d + 172;
  const from = distAt(GREEN_AT) + 370 - 5 * Math.max(0, dist - distAt(GREEN_AT)); // starts hidden behind the bike; stays on the ground once he has ridden over it
  const badEnd = at(D0 + 1290, PLAN_OFF);
  const label = (from: ChaseHazard, dd: number, dx = 0) => at((from.d ?? 0) + dd, from.off + dx);
  return (
    <AbsoluteFill>
      <CamAt c={cam}>
        <TrailChase frame={f + 40} distance={dist} curve={CURVE} sway={0} rough={0.35} hazards={HZ.slice(1)}>
          <GravelPatch v={v} d={gravel.d ?? 0} off={gravel.off} len={200} rb={46} seed={3} />
          <GroundLine v={v} off={() => PLAN_OFF} d0={Math.min(front, D0 + 900)} d1={D0 + 1240} k={redK} w={9} color={E.bad} opacity={redDim} />
          <GroundLine v={v} off={lineOff} d0={from} d1={D0 + 1900} k={greenK} w={11} color={E.good} />
          <Place x={p.x} y={p.y} s={p.s} rot={rot}>
            <RiderRear frame={f} pose="grip" bike="classic" look={LOOK.PLAN} patch={false} mood="focused" dust={0.5} gaze={[wide ? 0.05 : 0.18 * (1 - ramp(f, D7.line, D7.line + 12)) + 0.1, wide ? 0 : 0.1]} />
          </Place>
        </TrailChase>
      </CamAt>
      {wide && (
        <Over>
          <GazeLine a={[eye[0] + 26, eye[1] - 6]} b={at(dist + 3000, 10)} k={ramp(f, D7.ahead - 8, D7.ahead + 2, EASE.out)} color={E.good} ring />
        </Over>
      )}
      {!wide && (
        <>
          <Label f={f} at={D7.gravel - 6} exitAt={out} anchor={label(gravel, -20)} label={[520, 1120]} text="LOOSE GRAVEL" kind="bad" rc="s7-gravel" size={40} side="right" />
          <Label f={f} at={D7.ruts - 6} exitAt={out} anchor={label(rut, -40)} label={[720, 700]} text="RUTS" kind="bad" rc="s7-ruts" size={40} side="right" />
          <Label f={f} at={D7.potholes - 6} exitAt={out} anchor={label(hole, 0)} label={[400, 560]} text="POTHOLES" kind="bad" rc="s7-potholes" size={40} side="right" />
          <Over>
            <g opacity={redDim}>
              <VerdictMark x={badEnd[0]} y={badEnd[1] - 58} r={42} kind="bad" k={popK(f, RED_AT + 9, 9)} />
            </g>
          </Over>
          <Chip f={f} at={OK_AT} exitAt={STOP_IN - 8} x={700} y={330} text="FIRMER LINE" kind="good" rc="s7-firmer" size={48} />
        </>
      )}
    </AbsoluteFill>
  );
};

/* ============================================================================================
 * C + D: not sure? stop and look; no good line, turn back
 * ========================================================================================== */
const R = ROUGH_ROAD;
const PXC = R.pxPerCm;
const ROCKS_X = R.zoneX('rocks')[0];
const PLAN_REST = ROCKS_X - 70 - tyreFront('PLAN', PXC); // front tyre short of the first rocks
const run = stopRun({t0: STOP_IN - 20, v0: 12, brakeAt: STOP_IN + 1, stopAt: D7.stop + 1, len: 160, diveCm: 4, rise: 12});
const RUN_END = runAt(run, 9999).x;
const planWx = (f: number) => PLAN_REST - RUN_END + runAt(run, f).x;
export const TERRAIN_STOP = run.stopAt;

const StopLook: React.FC<{f: number}> = ({f}) => {
  const m = runAt(run, f);
  const pan = ramp(f, PAN_AT, NOTYET_AT + 4, EASE.inOut);
  const scroll = PLAN_REST - 190 + 830 * pan - 40 * (1 - ramp(f, STOP_IN, D7.stop + 4, EASE.out));
  const px = planWx(f) - scroll;
  const foot = ramp(f, run.stopAt + 2, run.stopAt + 10, EASE.inOut);
  const cam = laneCam(1.12 + 0.05 * ramp(f, STOP_IN, PAN_AT, EASE.inOut), 540, 1262);
  const yC = R.laneY - 62;
  const cap = R.toScreen(ROCKS_X + 60, scroll, yC);
  const look = ramp(f, D7.look - 8, D7.look + 2, EASE.inOut);
  const shake = Math.sin(ramp(f, D7.no, D7.no + 26, (u) => u) * Math.PI * 4) * 0.22 * (f > D7.no ? 1 : 0);
  return (
    <AbsoluteFill>
      <CamAt c={cam}>
        <RoughRoadShowcase frame={f} scroll={scroll} notYet="rocks" notYetAmount={0.35 + 0.65 * pan}>
          <Place x={cap.x} y={cap.y} s={cap.s}>
            <RiderFront look={LOOK.CAPTAIN} frame={f} pose="assess" poseFrom="handsOnHips" poseMix={look} headTurn={0.55 + shake} mood="focused" />
          </Place>
          <BrakeDust f={f} wxAt={planWx} vAt={(t) => runAt(run, t).v} from={STOP_IN + 1} to={run.stopAt} scroll={scroll} wheelbasePx={139 * PXC} y={R.laneY} amount={0.8} />
          <ActRig who="PLAN" x={px} y={R.laneY} s={PXC} frame={f} dist={m.x} dive={m.dive} load={m.load} speed={kmhOf(m.v)} pose={seatedRelaxed('classic')} headTilt={POSE_HEAD_TILT.seatedRelaxed} brake={m.braking || f > run.stopAt} farFoot={foot} act={{mood: 'worried', dust: 0.6, gaze: [0, 0.1]}} emote={{kind: 'question', at: D7.not - 1, dur: 30, side: 1}} dusty={0.5} />
        </RoughRoadShowcase>
      </CamAt>
      <Chip f={f} at={D7.stop} exitAt={PAN_AT - 4} x={540} y={520} text="STOP AND LOOK" kind="good" rc="s7-stoplook" size={54} />
      <Chip f={f} at={NOTYET_AT} x={620} y={520} text="NOT YET" kind="bad" rc="s7-notyet" size={60} />
    </AbsoluteFill>
  );
};

const V_BACK = 9;
const TurnBack: React.FC<{f: number}> = ({f}) => {
  const t = f - BACK_IN;
  const scroll = ROCKS_X - 800;
  const x = 860 - V_BACK * t;
  const cam = laneCam(1.14 + 0.04 * ramp(f, BACK_IN, D7.end), 540, 1262);
  const cap = R.toScreen(ROCKS_X + 80, scroll, R.laneY - 62);
  const th = ramp(f, BACK_IN + 4, BACK_IN + 13, EASE.out);
  const k = ramp(f, BACK_IN + 1, BACK_IN + 12, EASE.inOut);
  const out = ramp(f, FORCE_AT - 4, FORCE_AT + 1);
  return (
    <AbsoluteFill>
      <CamAt c={cam}>
        <RoughRoadShowcase frame={f} scroll={scroll} notYet="rocks" notYetAmount={1}>
          <Place x={cap.x} y={cap.y} s={cap.s}>
            <RiderFront look={LOOK.CAPTAIN} frame={f} pose="thumbsUp" poseFrom="handsOnHips" poseMix={th} headTurn={-0.45} headPitch={0.25 * Math.sin(Math.PI * ramp(f, D7.back, D7.back + 14))} mood="happy" moodAmount={0.6} />
          </Place>
          <BrakeDust f={f} wxAt={(q) => ROCKS_X + 60 - V_BACK * (q - BACK_IN)} vAt={() => V_BACK * 0.5} from={BACK_IN - 14} to={D7.end} scroll={scroll} wheelbasePx={-139 * PXC} y={R.laneY} amount={0.7} every={3} />
          <ActRig who="PLAN" flip x={x} y={R.laneY} s={PXC} frame={f} dist={V_BACK * (t + 60)} speed={kmhOf(V_BACK)} pose={seatedRelaxed('classic')} headTilt={POSE_HEAD_TILT.seatedRelaxed} act={{mood: 'happy', dust: 0.6}} dusty={0.5} />
        </RoughRoadShowcase>
      </CamAt>
      <Over>
        <g opacity={1 - out} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {[{c: '#161516', w: 42}, {c: E.good, w: 26}].map(({c, w}) => (
            <g key={c} stroke={c} strokeWidth={w}>
              <path d="M 330 620 L 660 620 A 90 90 0 0 0 660 440 L 420 440" {...drawOn(k)} />
              <path d="M 470 384 L 410 440 L 470 496" opacity={ramp(f, BACK_IN + 10, BACK_IN + 13)} />
            </g>
          ))}
        </g>
      </Over>
      <Chip f={f} at={D7.turn + 1} exitAt={FORCE_AT - 4} x={540} y={296} text="TURN BACK" kind="good" rc="s7-turnback" size={58} />
      <Phrase f={f} items={[{text: "DON'T FORCE IT.", at: FORCE_AT, kind: 'none'}]} y={470} rc="s7-force" max={100} />
    </AbsoluteFill>
  );
};

export const S7Terrain: React.FC = () => {
  const f = useSF(S);
  if (f < STOP_IN)
    return (
      <AbsoluteFill>
        <Behind f={f} />
        {f < CLOSE_IN && <Phrase f={f} items={[{text: 'READ THE ROAD.', at: 2, kind: 'none'}]} exitAt={CLOSE_IN - 9} y={330} rc="s7-read" max={96} />}
      </AbsoluteFill>
    );
  if (f < BACK_IN) return <StopLook f={f} />;
  return <TurnBack f={f} />;
};

export const D7_SHOTS = {CLOSE_IN, STOP_IN, PAN_AT, NOTYET_AT, BACK_IN, FORCE_AT, RED_AT, GREEN_AT, OK_AT, STOP: run.stopAt};
