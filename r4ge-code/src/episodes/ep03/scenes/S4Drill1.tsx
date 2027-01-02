import React from 'react';
import {AbsoluteFill} from 'remotion';
import {RiderFront, type ArmPose} from '../../../components/characters';
import {BIKE, MotoRider, type BikePose, type BikeVariant} from '../../../components/moto';
import {POSE_HEAD_TILT, blendPose, seatedRelaxed, seatedStiff} from '../../../components/moto/poses';
import {PRACTICE, PracticeGround} from '../../../components/env/ep03/PracticeGround';
import {PRACTICE_LANE, PracticeLane, type LaneCone} from '../../../components/env/ep03/PracticeLane';
import {ConeSide} from '../../../components/env/ep03/Cones';
import {DrillCard} from '../../../components/hud/ep03/DrillCard';
import {PracticeCones} from '../../../components/hud/ep03/PracticeCones';
import {TechniqueLabel} from '../../../components/hud/ep03/TechniqueLabel';
import {E} from '../../../components/hud/ep03/common';
import {EASE, ramp} from '../../../lib/anim';
import {lWordOf} from '../timeline';
import {BIKE_OF, Blurred, Cam, LOOK, Place, bt, useSF, type Who} from './common';

/* ============================================================================================
 * Shared side-view helpers for the three drill scenes (S4/S5/S6 import these).
 * ========================================================================================== */

export const L = PRACTICE_LANE;

/** A camera framing: scale s about the focus point (fx, fy), like <Cam>. */
export type CamSpec = {s: number; fx: number; fy: number};
/** Frame px of a point drawn inside <Cam {...c}> (for overlays such as TechniqueLabel). */
export const camPt = (c: CamSpec, p: [number, number]): [number, number] => [c.fx + (p[0] - c.fx) * c.s, c.fy + (p[1] - c.fy) * c.s];
/** Side-lane framing: zoom s about x = fx, with the tyre line landing at frame y `laneTo` (kept above the caption band). */
export const laneCam = (s: number, fx = 540, laneTo = 1272): CamSpec => ({s, fx, fy: Math.abs(s - 1) < 1e-4 ? 960 : (laneTo - L.laneY * s) / (1 - s)});
/** Screen px of a bike-space point (cm, origin = rear-axle ground point) for a bike placed at (x, y, s). */
export const bikePt = (x: number, y: number, s: number, p: [number, number], flip = false): [number, number] => [x + (flip ? -p[0] : p[0]) * s, y + p[1] * s];

export type LaneBike = {
  who: Who;
  /** screen x of the rear-axle ground point on the lane line */
  x: number;
  speed?: number;
  pose?: BikePose;
  headTilt?: number;
  brake?: boolean;
  lean?: number;
  flip?: boolean;
  rider?: boolean;
};
export const LaneBikeNode: React.FC<{f: number; b: LaneBike; y?: number; s?: number}> = ({f, b, y = L.laneY, s = L.pxPerCm}) => (
  <Place x={b.x} y={y} s={s} flip={b.flip}>
    <MotoRider
      variant={BIKE_OF[b.who].variant}
      livery={BIKE_OF[b.who].livery}
      look={b.rider === false ? null : LOOK[b.who]}
      frame={f}
      speed={b.speed ?? 0}
      pose={b.pose}
      headTilt={b.headTilt ?? 0}
      brakeLight={b.brake}
      lean={b.lean ?? 0}
    />
  </Place>
);

/** A rider standing on the far side of the lane (front view), world x on the lane line. */
export type LaneStander = {who: Who; wx: number; y: number; pose: ArmPose; headTurn?: number; headTilt?: number; headPitch?: number; poseFrom?: ArmPose; poseMix?: number};
export const LaneStanderNode: React.FC<{f: number; p: LaneStander; scroll: number}> = ({f, p, scroll}) => {
  const q = L.toScreen(p.wx, scroll, p.y);
  return (
    <Place x={q.x} y={q.y} s={q.s}>
      <RiderFront look={LOOK[p.who]} frame={f} pose={p.pose} headTurn={p.headTurn} headTilt={p.headTilt} headPitch={p.headPitch} poseFrom={p.poseFrom} poseMix={p.poseMix} />
    </Place>
  );
};

/** Corridor of soft cones along both lane edges, every `gap` px of world x. */
export const corridor = (x0: number, n: number, gap: number): LaneCone[] =>
  Array.from({length: n}, (_, i) => [
    {x: x0 + i * gap, row: 'far' as const},
    {x: x0 + i * gap, row: 'near' as const},
  ]).flat();

/** Distance travelled (px) at constant speed v after an ease-in of `ease` frames. */
export const rollDist = (t: number, v: number, ease = 10) => (t <= 0 ? 0 : t < ease ? (v * t * t) / (2 * ease) : v * (t - ease / 2));
/** Distance with a smooth constant-deceleration stop: rolls at v, starts braking at tb over a distance d. Returns {x, braking, stopped}. */
export const stopDist = (t: number, v: number, tb: number, d: number, ease = 10) => {
  const xb = rollDist(tb, v, ease);
  if (t <= tb) return {x: rollDist(t, v, ease), braking: false, stopped: false, v: t < ease ? (v * t) / ease : v};
  const T = (2 * d) / v;
  const tau = Math.min(T, t - tb);
  return {x: xb + v * tau - (v * tau * tau) / (2 * T), braking: true, stopped: t - tb >= T, v: v * (1 - tau / T)};
};

/** Blurred practice-ground plate behind the full-frame diagrams. */
export const DiagramPlate: React.FC<{f: number; focus?: 'paved' | 'dirt' | 'both'}> = ({f, focus = 'paved'}) => (
  <Blurred blur={16} dim={0.42}>
    <PracticeGround frame={f} focus={focus} />
  </Blurred>
);

/* ============================================================================================
 * 4. DRILL 01 — SLOW-SPEED CONTROL (local frames, 449 f)
 *  A  cones   0..54    Captain sets soft cones on the pad; DRILL 01 / SLOW-SPEED CONTROL slab.
 *  B  c06     54..     side lane: Plan rolls slowly up the cone corridor ("…in a STRAIGHT LINE" → green line)
 *  C          AND..    top-down corridor: SUDDEN (red) vs SMOOTH (green) inputs start to ride
 *  D          CLUTCH'S close-up on the clutch hand: FRICTION ZONE gauge (lever eases into the band)
 *  E          ..INPUTS back to the diagram: ✗ on "SUDDEN", ✓ on "INPUTS"
 *  F  tense            Plan rides it tense: locked arms, eyes on the front wheel, small surges
 *  G  relax            Captain: calm-down gesture
 *  H  smooth           Plan repeats relaxed: paved, then firm dirt, rolls into the stop box (chime)
 *  I  hold             SMOOTH INPUTS.
 * ========================================================================================== */

const S = 'drill1' as const;
const W = (word: string, after = 0) => lWordOf(S, 'e3_c06_slow', word, after);

export const D1 = (() => {
  const c06 = bt(S, 'c06_slow');
  return {
    cones: bt(S, 'cones'),
    c06,
    straight: W('STRAIGHT'),
    use: W('USE'),
    clutch: W("CLUTCH'S"),
    friction: W('FRICTION'),
    zone: W('ZONE'),
    no: W('NO'),
    sudden: W('SUDDEN'),
    inputs: W('INPUTS'),
    tense: bt(S, 'tense'),
    relax: bt(S, 'relax'),
    smooth: bt(S, 'smooth'),
    hold: bt(S, 'hold'),
  };
})();
/** shot boundaries */
const DIAG_IN = D1.use - 4; // top-down diagram
const HANDS_IN = D1.clutch - 6; // close-up on the clutch hand
const DIAG_BACK = D1.zone + 14; // back to the diagram for "No sudden inputs"
const DIRT_IN = D1.smooth.from + 30; // smooth repeat moves to firm dirt
/** diagram beats */
const CONES_RIDE = DIAG_IN + 10;
const CONES_DUR = D1.sudden - 6 - CONES_RIDE;
/** dirt stop (local frame of the stop) */
const DIRT_STOP = D1.hold.from - 8;
/** SMOOTH INPUTS. lands as Plan settles into the box (≈ 1.2 s of read before the cut) */
const TAKE_AT = DIRT_STOP - 6;
/** cone placements in the opening (local frames) */
const PLACE_AT = [18];

/* ---------------------------------------------------------------- A: placing the cones */
const PG = PRACTICE;
const CAPT_SPOT = {x: 640, y: 1404};
/** cones already set along the lane edges (world px on the pad, focus 'paved' → pan 0) */
const SET_CONES: {x: number; y: number}[] = [
  {x: 150, y: PG.lane.yFar},
  {x: 345, y: PG.lane.yFar},
  {x: 540, y: PG.lane.yFar},
  {x: 735, y: PG.lane.yFar},
  {x: 150, y: PG.lane.yNear},
  {x: 345, y: PG.lane.yNear},
  {x: 540, y: PG.lane.yNear},
];
/** the one set during the shot, by the Captain's right hand */
const NEW_CONE = {x: 735, y: PG.lane.yNear};

const ConeDrop: React.FC<{f: number; at: number; x: number; y: number}> = ({f, at, x, y}) => {
  if (f < at - 6) return null;
  const t = f - at;
  // lowered from the hand (-6 f), touches at `at`, small rubbery squash
  const lift = t < 0 ? 22 * (-t / 6) : 0;
  const squash = t >= 0 ? 1 - 0.08 * Math.exp(-t / 2.2) * Math.cos(t * 1.3) : 1;
  return (
    <Place x={x} y={y} s={PG.scaleAt(y)}>
      <ConeSide lift={lift} squash={squash} />
    </Place>
  );
};

const ShotCones: React.FC<{f: number}> = ({f}) => {
  // holding a cone → lowers it beside his right boot (pointDown) → straightens up, looks to the lane
  const a = PLACE_AT[0];
  const mix = ramp(f, a - 9, a - 2, EASE.inOut) * (1 - ramp(f, a + 8, a + 16, EASE.inOut));
  const holding = f < a;
  const z = 1.1 + 0.06 * ramp(f, 0, D1.cones.len, EASE.inOut);
  return (
    <Cam s={z} fx={600} fy={1330}>
      <PracticeGround frame={f} focus="paved">
        {/* Plan waits with the Classic behind the start line */}
        <Place x={-60} y={1262} s={PG.scaleAt(1262)}>
          <MotoRider variant="classic" livery="halcyon-green" look={LOOK.PLAN} frame={f} speed={0} pose={seatedRelaxed('classic')} headTilt={2} />
        </Place>
        {SET_CONES.map((c, i) => (
          <Place key={i} x={c.x} y={c.y} s={PG.scaleAt(c.y)}>
            <ConeSide />
          </Place>
        ))}
        <ConeDrop f={f} at={a} x={NEW_CONE.x} y={NEW_CONE.y} />
        <Place x={CAPT_SPOT.x} y={CAPT_SPOT.y} s={PG.scaleAt(CAPT_SPOT.y)}>
          <RiderFront look={LOOK.CAPTAIN} frame={f} pose={holding ? 'pointDown' : 'idle'} poseFrom={holding ? 'cone' : 'pointDown'} poseMix={holding ? mix : 1 - mix} headTurn={f < a + 14 ? 0.1 : -0.3 * ramp(f, a + 14, a + 24, EASE.inOut)} />
        </Place>
      </PracticeGround>
    </Cam>
  );
};

/* ---------------------------------------------------------------- side lane rides */
const LANE_CONES = corridor(700, 9, 420);
const LANE_X = 300; // Plan's screen x (rear axle) while the camera tracks him
const V_SLOW = 9; // px/frame on the lane line (walking pace ≈ 13)

/** B: Plan rolls up the corridor; on "STRAIGHT" a green line draws ahead of the front wheel. */
const ShotIntro: React.FC<{f: number}> = ({f}) => {
  const t = f - D1.c06.from;
  const scroll = 80 + rollDist(t + 14, V_SLOW);
  const lineK = ramp(f, D1.straight - 2, D1.straight + 12, EASE.out);
  const fx = LANE_X + 172 * L.pxPerCm + 10;
  const c = laneCam(1.18 + 0.08 * ramp(t, 0, DIAG_IN - D1.c06.from, EASE.inOut), 520);
  return (
    <Cam {...c}>
      <PracticeLane frame={f} surface="paved" scroll={scroll} cones={LANE_CONES} markers={{start: 260}}>
        {lineK > 0 && (
          <g>
            <line x1={fx} x2={fx + (1100 - fx) * lineK} y1={L.laneY + 4} y2={L.laneY + 4} stroke={E.good} strokeWidth={9} strokeLinecap="round" strokeDasharray="34 20" opacity={0.95} />
            {lineK > 0.9 && <path d={`M ${1040} ${L.laneY - 14} L ${1072} ${L.laneY + 4} L ${1040} ${L.laneY + 22}`} fill="none" stroke={E.good} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />}
          </g>
        )}
        <LaneBikeNode f={f} b={{who: 'PLAN', x: LANE_X, speed: 5, pose: seatedRelaxed('classic'), headTilt: POSE_HEAD_TILT.seatedRelaxed}} />
      </PracticeLane>
    </Cam>
  );
};

/** D: close-up on the clutch hand (shot from the bike's LEFT side, so the shot is mirrored). */
const HANDS_BX = 790; // rear axle (screen); the bike faces left
const handsCam = (f: number): CamSpec => ({s: 2.35 + 0.12 * ramp(f, HANDS_IN, DIAG_BACK, EASE.inOut), fx: 560, fy: 1060});
const ShotHands: React.FC<{f: number}> = ({f}) => {
  const t = f - HANDS_IN;
  const scroll = 2000 - rollDist(t + 30, 6); // riding LEFT: the world slides right
  return (
    <Cam {...handsCam(f)}>
      <PracticeLane frame={f} surface="paved" scroll={scroll} cones={[]}>
        <LaneBikeNode f={f} b={{who: 'PLAN', x: HANDS_BX, speed: 4, pose: seatedRelaxed('classic'), headTilt: -1, flip: true}} />
      </PracticeLane>
    </Cam>
  );
};

/**
 * Clutch-lever travel as a track: PULLED IN (left) → LET OUT (right). The knob eases out of "in" and
 * settles in the green FRICTION ZONE, feathering there; a leader ties the band to the clutch hand.
 */
const FrictionTrack: React.FC<{f: number; at: number; bandAt: number; exitAt: number; hand: [number, number]}> = ({f, at, bandAt, exitAt, hand}) => {
  const inK = ramp(f, at, at + 8, EASE.out) * (1 - ramp(f, exitAt - 6, exitAt, EASE.in));
  if (inK <= 0) return null;
  const X0 = 150;
  const X1 = 930;
  const Y = 520;
  const b0 = 470;
  const b1 = 650;
  const knobK = ramp(f, at + 4, bandAt + 2, EASE.out);
  const kx = X0 + 40 + (b0 + 60 - X0 - 40) * knobK + 12 * Math.sin((f - at) / 4.5) * ramp(f, bandAt, bandAt + 6);
  const bandK = ramp(f, bandAt - 2, bandAt + 6, EASE.out);
  const leadK = ramp(f, bandAt + 2, bandAt + 12, EASE.out);
  const lx = (b0 + b1) / 2;
  const ly = Y + 36;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: inK}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <rect x={X0 - 60} y={Y - 150} width={X1 - X0 + 120} height={250} rx={34} fill="rgba(22,21,22,0.84)" />
        {/* leader from the band to the clutch hand */}
        {leadK > 0 && (
          <g>
            <line x1={lx} y1={ly} x2={lx + (hand[0] - lx) * leadK} y2={ly + (hand[1] - ly) * leadK} stroke={E.good} strokeWidth={5} strokeDasharray="12 9" />
            {leadK > 0.95 && <circle cx={hand[0]} cy={hand[1]} r={13} fill={E.good} stroke={E.ink} strokeWidth={3} />}
          </g>
        )}
        <rect x={X0} y={Y - 16} width={X1 - X0} height={32} rx={16} fill="#4A4C52" />
        <rect x={b0} y={Y - 22} width={b1 - b0} height={44} rx={12} fill={E.good} opacity={0.3 + 0.7 * bandK} />
        {/* end ticks: lever pulled in / let out */}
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

/** F: tense — locked arms, eyes on the front wheel, small throttle surges. */
const surge = (t: number) => 0.5 + 0.5 * Math.cos(Math.max(0, t) * 0.42);
const TENSE_CAM = laneCam(1.6, 470);
const ShotTense: React.FC<{f: number}> = ({f}) => {
  const t = f - D1.tense.from;
  // speed pulses (snatchy throttle + grabby clutch): integrate a pulsing velocity
  let dist = 0;
  for (let i = 0; i < Math.max(0, t); i++) dist += 4 + 9 * Math.pow(surge(i), 3);
  const v = 4 + 9 * Math.pow(surge(t), 3);
  const dv = -9 * 3 * Math.pow(surge(t), 2) * 0.5 * 0.42 * Math.sin(t * 0.42);
  const scroll = 4200 + dist;
  const bx = 300 + 14 * (surge(t) - 0.5); // the camera lags each surge
  const lean = Math.max(-1.2, Math.min(1.4, -dv * 0.45));
  const c = TENSE_CAM;
  const pose = seatedStiff('classic');
  const elbow = camPt(c, bikePt(bx, L.laneY, L.pxPerCm, pose.elbow));
  const head = camPt(c, bikePt(bx, L.laneY, L.pxPerCm, [pose.head[0] + 8, pose.head[1] + 2]));
  return (
    <AbsoluteFill>
      <Cam {...c}>
        <PracticeLane frame={f} surface="paved" scroll={scroll} cones={LANE_CONES}>
          <LaneBikeNode f={f} b={{who: 'PLAN', x: bx, speed: v * 0.45, pose, headTilt: POSE_HEAD_TILT.seatedStiff, lean}} />
        </PracticeLane>
      </Cam>
      <TechniqueLabel frame={f} at={D1.tense.from + 3} anchor={head} label={[640, 420]} text="EYES DOWN" kind="bad" size={42} rc="d1-eyes" />
      <TechniqueLabel frame={f} at={D1.tense.from + 12} anchor={elbow} label={[548, 1170]} text="LOCKED ARMS" kind="bad" size={42} rc="d1-arms" />
    </AbsoluteFill>
  );
};

/** G: Captain, beside the lane: "relax" (palms down, slow double pat); Plan waits on the Classic. */
const ShotRelax: React.FC<{f: number}> = ({f}) => {
  const t = f - D1.relax.from;
  const z = 1.7 + 0.06 * ramp(t, 0, D1.relax.len, EASE.out);
  return (
    <Cam s={z} fx={560} fy={1250}>
      <PracticeGround frame={f} focus="paved">
        <Place x={250} y={PG.lane.rideY} s={PG.scaleAt(PG.lane.rideY)}>
          <MotoRider variant="classic" livery="halcyon-green" look={LOOK.PLAN} frame={f} speed={0} pose={blendPose(seatedStiff('classic'), seatedRelaxed('classic'), ramp(t, 8, 24, EASE.inOut))} headTilt={8 - 10 * ramp(t, 8, 24, EASE.inOut)} />
        </Place>
        <Place x={700} y={1490} s={PG.scaleAt(1490)}>
          <RiderFront look={LOOK.CAPTAIN} frame={t} pose="calmDown" headTurn={-0.4} headTilt={-3} />
        </Place>
      </PracticeGround>
    </Cam>
  );
};

/** H: the smooth repeat — paved, then firm dirt, rolling into the lime stop box. */
const DIRT_WX0 = 4600; // Plan's rear axle (world) when the dirt shot starts
const ShotSmooth: React.FC<{f: number}> = ({f}) => {
  const dirt = f >= DIRT_IN;
  const pose = seatedRelaxed('classic');
  if (!dirt) {
    const t = f - D1.smooth.from;
    const scroll = 1500 + rollDist(t + 20, V_SLOW);
    const c = laneCam(1.32, 500);
    const elbow = camPt(c, bikePt(LANE_X, L.laneY, L.pxPerCm, pose.elbow));
    const head = camPt(c, bikePt(LANE_X, L.laneY, L.pxPerCm, [pose.head[0] + 10, pose.head[1] - 2]));
    return (
      <AbsoluteFill>
        <Cam {...c}>
          <PracticeLane frame={f} surface="paved" scroll={scroll} cones={LANE_CONES}>
            <LaneBikeNode f={f} b={{who: 'PLAN', x: LANE_X, speed: 5, pose, headTilt: POSE_HEAD_TILT.seatedRelaxed}} />
          </PracticeLane>
        </Cam>
        <TechniqueLabel frame={f} at={D1.smooth.from + 1} anchor={head} label={[620, 520]} text="EYES UP" kind="good" size={42} rc="d1-eyesup" />
        <TechniqueLabel frame={f} at={D1.smooth.from + 8} anchor={elbow} label={[520, 1160]} text="RELAXED ARMS" kind="good" size={42} rc="d1-relaxed" />
      </AbsoluteFill>
    );
  }
  // firm dirt: the camera tracks, then settles; Plan rolls on and stops with the front wheel in the box
  const t = f - DIRT_IN;
  const tb = DIRT_STOP - DIRT_IN - 18;
  const d = 80;
  const m = stopDist(t + 10, V_SLOW, tb + 10, d);
  const wx = DIRT_WX0 + m.x;
  const camSettle = DIRT_WX0 + rollDist(Math.min(t, tb - 6) + 10, V_SLOW) + 60 * ramp(t, tb - 14, tb + 10, EASE.out);
  const scroll = camSettle - LANE_X;
  const stopWx = DIRT_WX0 + stopDist(999, V_SLOW, tb + 10, d).x;
  const front = stopWx + BIKE_FRONT_PX('classic');
  const c = laneCam(1.26, 560);
  return (
    <Cam {...c}>
      <PracticeLane frame={f} surface="dirt" scroll={scroll} cones={corridor(DIRT_WX0 + 120, 3, 420)} markers={{stopBox: [front - 150, front + 60]}}>
        <LaneBikeNode f={f} b={{who: 'PLAN', x: wx - scroll, speed: m.stopped ? 0 : Math.max(1, m.v * 0.55), pose, headTilt: POSE_HEAD_TILT.seatedRelaxed, brake: m.braking, lean: m.braking && !m.stopped ? 0.7 : 0}} />
      </PracticeLane>
    </Cam>
  );
};
/** px from the rear axle to the front tyre's front edge on the lane. */
export const BIKE_FRONT_PX = (v: BikeVariant) => (BIKE[v].wheelbase + BIKE[v].frontR) * L.pxPerCm;


export const S4Drill1: React.FC = () => {
  const f = useSF(S);
  let shot: React.ReactNode;
  let over: React.ReactNode = null;

  if (f < D1.c06.from) shot = <ShotCones f={f} />;
  else if (f < DIAG_IN) shot = <ShotIntro f={f} />;
  else if (f < HANDS_IN || (f >= DIAG_BACK && f < D1.tense.from)) {
    shot = (
      <AbsoluteFill>
        <DiagramPlate f={f} />
        {/* slow push on the panel so the diagram never sits still */}
        <Cam s={1 + 0.035 * ramp(f, DIAG_IN, D1.tense.from, (x) => x)} fx={540} fy={760}>
          <PracticeCones frame={f} at={DIAG_IN} mode="both" rideAt={CONES_RIDE} rideDur={CONES_DUR} markAt={D1.sudden} y={250} />
        </Cam>
      </AbsoluteFill>
    );
  } else if (f < DIAG_BACK) {
    const hand = camPt(handsCam(f), bikePt(HANDS_BX, L.laneY, L.pxPerCm, seatedRelaxed('classic').hand, true));
    shot = (
      <AbsoluteFill>
        <ShotHands f={f} />
        <FrictionTrack f={f} at={D1.clutch - 2} bandAt={D1.friction} exitAt={DIAG_BACK} hand={hand} />
      </AbsoluteFill>
    );
  } else if (f < D1.relax.from) shot = <ShotTense f={f} />;
  else if (f < D1.smooth.from) shot = <ShotRelax f={f} />;
  else shot = <ShotSmooth f={f} />;

  // drill slab: title in the opening, takeaway in the hold
  if (f < D1.c06.from) over = <DrillCard frame={f} no="01" title="SLOW-SPEED CONTROL" at={0} exitAt={D1.cones.len - 8} y={470} />;
  if (f >= TAKE_AT - 2) over = <DrillCard frame={f} no="01" title="SLOW-SPEED CONTROL" takeaways={['SMOOTH INPUTS.']} at={TAKE_AT - 2} takeawayAt={TAKE_AT} y={470} />;

  return (
    <AbsoluteFill>
      {shot}
      {over}
    </AbsoluteFill>
  );
};

export const D1_SHOTS = {TAKE_AT, DIAG_IN, HANDS_IN, DIAG_BACK, DIRT_IN, DIRT_STOP, PLACE_AT, CONES_RIDE, CONES_DUR};
