import React from 'react';
import {AbsoluteFill} from 'remotion';
import {RiderFront} from '../../../components/characters';
import {RiderRear} from '../../../components/signals/RiderRear';
import {POSE_HEAD_TILT, seatedRelaxed} from '../../../components/moto/poses';
import {PRACTICE, PracticeGround} from '../../../components/env/ep03/PracticeGround';
import {PracticeLane, type LaneMarkers} from '../../../components/env/ep03/PracticeLane';
import {DrillCard} from '../../../components/hud/ep03/DrillCard';
import {BrakingDemonstration} from '../../../components/hud/ep03/BrakingDemonstration';
import {GripIllustration} from '../../../components/hud/ep03/GripIllustration';
import {TechniqueLabel} from '../../../components/hud/ep03/TechniqueLabel';
import {E} from '../../../components/hud/ep03/common';
import {EASE, ramp} from '../../../lib/anim';
import {lWordOf} from '../timeline';
import {Cam, LOOK, Place, bt, useSF, type Who} from './common';
import {BIKE_FRONT_PX, DiagramPlate, L, LaneBikeNode, camPt, corridor, laneCam, rollDist, stopDist, type CamSpec} from './S4Drill1';

/**
 * 6. DRILL 03 — CONTROLLED BRAKING (local frames, 417 f)
 *  A  card     side lane: Captain waits on the Ronin at the start line; DRILL 03 / CONTROLLED BRAKING
 *  B  c09      he rolls off; the camera runs ahead: start line → braking zone → stop box ("controlled STOPS")
 *  C  UPRIGHT  rear view on the pad: bike and rider dead upright (plumb line), STAY UPRIGHT ✓
 *  D  BOTH     BrakingDemonstration: both bikes squeeze at the BRAKE line on "BOTH"; pavement ✓ near
 *              "PROGRESSIVELY", firm dirt ✓ on "LOOSE SURFACES" (MORE ROOM)
 *  E  LESS     GripIllustration: the grip ring shrinks pavement → dirt on "LESS PREDICTABLE GRIP",
 *              smooth squeeze ✓, SUDDEN grab ✗ on "SUDDEN BRAKING"
 *  F  demo     Captain's smooth stop in the box (brake light, upright), then Plan repeats on firm dirt
 *  G  hold     BOTH BRAKES. / SMOOTH APPLICATION.
 */
const S = 'drill3' as const;
const W = (word: string) => lWordOf(S, 'e3_c09_brake', word);
export const D3 = {
  card: bt(S, 'card'),
  c09: bt(S, 'c09_brake'),
  stops: W('STOPS'),
  stay: W('STAY'),
  upright: W('UPRIGHT'),
  apply: W('APPLY'),
  both: W('BOTH'),
  progressively: W('PROGRESSIVELY'),
  loose: W('LOOSE'),
  less: W('LESS'),
  grip: W('GRIP'),
  sudden: W('SUDDEN'),
  braking: W('BRAKING'),
  demo: bt(S, 'demo'),
  hold: bt(S, 'hold'),
};
const REAR_IN = D3.stay - 9;
const BRAKE_IN = D3.apply - 13;
const GRIP_IN = D3.less - 6;
const PLAN_IN = D3.demo.from + 32;
/** takeaways: BOTH BRAKES. as Plan squeezes on the dirt, SMOOTH APPLICATION. as he settles (≈ 1 s read) */
const TAKE_AT = PLAN_IN + 2;
const TAKE2_AT = PLAN_IN + 20;
/** diagram beats */
const BD = {at: BRAKE_IN, rideAt: BRAKE_IN + 4, brakeAt: D3.both + 3};
const GR = {at: GRIP_IN, shrinkAt: D3.less + 2, smoothAt: D3.less + 14, smoothMarkAt: D3.grip + 16, grabAt: D3.sudden - 2, grabMarkAt: D3.braking - 2};

/* ---------------------------------------------------------------- side lane (Captain) */
// world layout of the braking lane: start line, hatched braking zone, stop box
const START_WX = 900;
const CAP_FRONT_STOP = 1980;
const ZONE: [number, number] = [CAP_FRONT_STOP - 260, CAP_FRONT_STOP - 120];
const BOX: [number, number] = [CAP_FRONT_STOP - 120, CAP_FRONT_STOP + 80];
const MARKS: LaneMarkers = {start: START_WX, brakeZone: ZONE, stopBox: BOX};
const RONIN_FRONT = BIKE_FRONT_PX('ronin');
const CAP_X0 = START_WX - RONIN_FRONT - 20; // rear axle at the start (front tyre just behind the line)
const ROLL_AT = 34; // rolls off in the card beat

/**
 * A rolling stop: the bike rolls at v, starts a smooth constant-deceleration stop at frame `brakeAt`
 * over `d` px, and comes to rest with its front tyre at world x `frontStop`.
 */
export const stopRun = (frontStop: number, front: number, brakeAt: number, v: number, d: number) => {
  const T0 = brakeAt - 80;
  const rest = stopDist(1e4, v, 80, d).x;
  const x0 = frontStop - front - rest;
  return (f: number) => {
    const m = stopDist(f - T0, v, 80, d);
    return {wx: x0 + m.x, m, stopAt: brakeAt + Math.round((2 * d) / v)};
  };
};
/** intro: rolls off the start line at walking pace (no stop in this shot) */
const capIntro = (f: number) => {
  const m = stopDist(f - ROLL_AT, 9, 1e4, 1);
  return {wx: CAP_X0 + m.x, m};
};
/** demo: already in the zone, brakes from the start of the beat, front tyre stops in the box */
const CAP_BRAKE_AT = D3.demo.from - 15; // enters the shot mid-squeeze, brake light on
const capDemo = stopRun(CAP_FRONT_STOP, RONIN_FRONT, CAP_BRAKE_AT, 9, 180);
const CAP_STOP = capDemo(0).stopAt;
const capAt = (f: number) => (f < D3.demo.from ? capIntro(f) : capDemo(f));

const LaneCaptain: React.FC<{f: number; c: CamSpec; scroll: number}> = ({f, c, scroll}) => {
  const {wx, m} = capAt(f);
  const rolling = f > ROLL_AT && !m.stopped;
  return (
    <Cam {...c}>
      <PracticeLane frame={f} surface="paved" scroll={scroll} markers={MARKS} cones={[...corridor(START_WX - 60, 1, 1), {x: BOX[1] + 60, row: 'far'}, {x: BOX[1] + 60, row: 'near'}]}>
        <LaneBikeNode
          f={f}
          b={{who: 'CAPTAIN', x: wx - scroll, speed: rolling ? Math.max(1, m.v * 0.5) : 0, pose: seatedRelaxed('ronin'), headTilt: POSE_HEAD_TILT.seatedRelaxed, brake: m.braking && f < CAP_STOP + 30, lean: m.braking && !m.stopped ? 0.9 : 0}}
        />
      </PracticeLane>
    </Cam>
  );
};

/** A + B: waiting at the start → rolls off; the camera drifts ahead to reveal the zone and the box. */
const ShotLaneIntro: React.FC<{f: number}> = ({f}) => {
  const {wx} = capAt(f);
  // camera: holds on him, then runs ahead of him (bike drifts left in frame) so the box enters on "STOPS"
  const lead = 175 * ramp(f, D3.c09.from + 4, D3.stops + 8, EASE.inOut);
  const scroll = wx - 330 + lead;
  const c = laneCam(1.22 - 0.1 * ramp(f, D3.c09.from, D3.stops, EASE.inOut), 420);
  return <LaneCaptain f={f} c={c} scroll={scroll} />;
};

/** F (first half): Captain brakes smoothly in the zone and stops with the front wheel in the box. */
const ShotCapStop: React.FC<{f: number}> = ({f}) => {
  const stopWx = capDemo(9999).wx;
  const {wx} = capAt(f);
  // camera tracks, then settles a little ahead of where he stops
  const settle = ramp(f, D3.demo.from - 2, CAP_STOP + 4, EASE.out);
  const scroll = (wx - 330) * (1 - settle) + (stopWx - 380) * settle;
  const c = laneCam(1.3, 560);
  return <LaneCaptain f={f} c={c} scroll={scroll} />;
};

/* ---------------------------------------------------------------- C: rear view, STAY UPRIGHT */
const REAR = {x: 560, y0: 1318, y1: 1290};
const ShotUpright: React.FC<{f: number}> = ({f}) => {
  const t = f - REAR_IN;
  const y = REAR.y0 + (REAR.y1 - REAR.y0) * ramp(t, 0, BRAKE_IN - REAR_IN + 6, (x) => x);
  const s = PRACTICE.scaleAt(y);
  const c: CamSpec = {s: 2.0, fx: REAR.x, fy: 1310};
  const top = camPt(c, [REAR.x - 12 * s, y - 196 * s]);
  const bottom = camPt(c, [REAR.x - 12 * s, y + 4]);
  const lineK = ramp(f, D3.upright - 4, D3.upright + 8, EASE.out);
  return (
    <AbsoluteFill>
      <Cam {...c}>
        <PracticeGround frame={f} focus="paved">
          <Place x={REAR.x} y={y} s={s}>
            <RiderRear frame={f} pose="grip" look={LOOK.CAPTAIN} bike="ronin" view="rear" ride />
          </Place>
        </PracticeGround>
      </Cam>
      {lineK > 0 && (
        <AbsoluteFill>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920">
            <line x1={bottom[0]} y1={bottom[1]} x2={bottom[0]} y2={bottom[1] + (top[1] - bottom[1]) * lineK} stroke={E.good} strokeWidth={8} strokeDasharray="26 16" strokeLinecap="round" />
            <circle cx={bottom[0]} cy={bottom[1]} r={12} fill={E.good} stroke={E.ink} strokeWidth={3} />
          </svg>
        </AbsoluteFill>
      )}
      <TechniqueLabel frame={f} at={D3.upright - 2} anchor={[top[0], top[1] + 30]} label={[top[0] + 70, top[1] - 70]} side="right" text="STAY UPRIGHT" kind="good" size={38} rc="d3-upright" />
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- F (second half): Plan on firm dirt */
const PLAN_FRONT_STOP = 6600;
const PLAN_D = 125;
const planAt = stopRun(PLAN_FRONT_STOP, BIKE_FRONT_PX('classic'), PLAN_IN + 3, 9, PLAN_D);
const ShotPlanStop: React.FC<{f: number}> = ({f}) => {
  const {wx, m} = planAt(f);
  const stopWx = planAt(9999).wx;
  const front = PLAN_FRONT_STOP;
  const settle = ramp(f, PLAN_IN, PLAN_IN + 26, EASE.out);
  const scroll = (wx - 300) * (1 - settle) + (stopWx - 340) * settle;
  const c = laneCam(1.28, 560);
  const t = f - PLAN_IN;
  return (
    <Cam {...c}>
      <PracticeLane frame={f} surface="dirt" scroll={scroll} markers={{brakeZone: [front - 240, front - 110], stopBox: [front - 110, front + 80]}} cones={[{x: front - 520, row: 'far'}, {x: front - 520, row: 'near'}]}>
        {/* the Captain watches from beyond the lane */}
        <Place x={L.toScreen(front + 190, scroll, L.laneTop - 30).x} y={L.laneTop - 30} s={L.toScreen(0, 0, L.laneTop - 30).s}>
          <RiderFront look={LOOK.CAPTAIN} frame={f} pose={t > 34 ? 'thumbsUp' : 'crossed'} headTurn={-0.35} />
        </Place>
        <LaneBikeNode
          f={f}
          b={{who: 'PLAN' as Who, x: wx - scroll, speed: m.stopped ? 0 : Math.max(1, m.v * 0.5), pose: seatedRelaxed('classic'), headTilt: POSE_HEAD_TILT.seatedRelaxed, brake: m.braking, lean: m.braking && !m.stopped ? 0.7 : 0}}
        />
      </PracticeLane>
    </Cam>
  );
};

export const S6Drill3: React.FC = () => {
  const f = useSF(S);
  let shot: React.ReactNode;
  let over: React.ReactNode = null;
  if (f < REAR_IN) shot = <ShotLaneIntro f={f} />;
  else if (f < BRAKE_IN) shot = <ShotUpright f={f} />;
  else if (f < GRIP_IN) {
    shot = (
      <AbsoluteFill>
        <DiagramPlate f={f} focus="both" />
        <Cam s={1 + 0.03 * ramp(f, BRAKE_IN, GRIP_IN, (x) => x)} fx={540} fy={760}>
          <BrakingDemonstration frame={f} {...BD} note="MORE ROOM" y={250} />
        </Cam>
      </AbsoluteFill>
    );
  } else if (f < D3.demo.from) {
    shot = (
      <AbsoluteFill>
        <DiagramPlate f={f} focus="dirt" />
        {/* slow push while the ring shrinks and fills, so the panel never sits still */}
        <Cam s={1 + 0.05 * ramp(f, GRIP_IN, D3.demo.from, (x) => x)} fx={540} fy={800}>
          <GripIllustration frame={f} {...GR} y={250} />
        </Cam>
      </AbsoluteFill>
    );
  } else if (f < PLAN_IN) shot = <ShotCapStop f={f} />;
  else shot = <ShotPlanStop f={f} />;

  if (f < D3.c09.from) over = <DrillCard frame={f} no="03" title="CONTROLLED BRAKING" at={0} exitAt={D3.card.len - 8} y={440} />;
  if (f >= TAKE_AT - 2) over = <DrillCard frame={f} no="03" title="CONTROLLED BRAKING" takeaways={['BOTH BRAKES.', 'SMOOTH APPLICATION.']} at={TAKE_AT - 2} takeawayAt={TAKE_AT} takeaway2At={TAKE2_AT} y={420} />;
  return (
    <AbsoluteFill>
      {shot}
      {over}
    </AbsoluteFill>
  );
};

export const D3_SHOTS = {TAKE_AT, TAKE2_AT, REAR_IN, BRAKE_IN, GRIP_IN, PLAN_IN, BD, GR, CAP_STOP, PLAN_STOP: planAt(0).stopAt, ROLL_AT, rollDist};
