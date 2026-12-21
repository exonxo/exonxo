import React, {useId} from 'react';
import {AbsoluteFill} from 'remotion';
import {CaptainToCamera} from '../../../components/characters';
import {BIKE, MotoTopDown} from '../../../components/moto';
import {footDab, seatedRelaxed} from '../../../components/moto/poses';
import {PracticeLane} from '../../../components/env/ep03/PracticeLane';
import {ConeSide, ConeTop, coneFall} from '../../../components/env/ep03/Cones';
import {DrillCard} from '../../../components/hud/ep03/DrillCard';
import {FigureEightPath, FIG8} from '../../../components/hud/ep03/FigureEightPath';
import {TechniqueLabel} from '../../../components/hud/ep03/TechniqueLabel';
import {E, GazeCone, VerdictMark, popK} from '../../../components/hud/ep03/common';
import {EASE, ramp} from '../../../lib/anim';
import {lWordOf} from '../timeline';
import {BIKE_OF, Blurred, Cam, LOOK, Place, bt, useSF, type Who} from './common';
import {DiagramPlate, L, LaneBikeNode, LaneStanderNode, laneCam, rollDist, stopDist} from './S4Drill1';

/**
 * 5. DRILL 02 — FIGURE EIGHTS (local frames, 560 f)
 *  A  card      drone shot of the pad: two cones far apart, Plan rolls up to start the 8; DRILL 02 slab
 *  B  c07       FigureEightPath 'good': the wide 8 draws on "WIDE FIGURE EIGHTS", bike slows into the
 *               ends ("SLOW DOWN BEFORE TURNING"), green gaze cone; "LOOK THROUGH THE CORNER" on LOOK,
 *               ✗ "NOT AT THE CONE" on NOT
 *  C  path      drone: Creator's turn; his helmet swings onto the cone (red gaze), his line bends to it
 *  D  fixate    side view, walking pace: he rolls into the soft cone; it tips over (cone_fall)
 *  E  c08       Captain beyond the lane, arms crossed, deadpan: "Excellent. You've successfully located the cone."
 *  F  k02       Creator to camera, shrug: "The cone moved, bro."
 *  G  look      Captain to camera: the disappointed look
 *  H  planTurn  drone: Plan's wide, controlled turn, looking through it ✓; START WIDE. / LOOK THROUGH THE TURN.
 */
const S = 'drill2' as const;
const W = (word: string) => lWordOf(S, 'e3_c07_eights', word);
export const D2 = {
  card: bt(S, 'card'),
  c07: bt(S, 'c07_eights'),
  wide: W('WIDE'),
  slow: W('SLOW'),
  look: W('LOOK'),
  not: W('NOT'),
  cone: W('CONE'),
  path: bt(S, 'path'),
  fixate: bt(S, 'fixate'),
  c08: bt(S, 'c08_located'),
  located: lWordOf(S, 'e3_c08_located', 'LOCATED'),
  k02: bt(S, 'k02_moved'),
  lookB: bt(S, 'look'),
  planTurn: bt(S, 'planTurn'),
};
const SIDE_IN = D2.fixate.from - 4; // cut from the drone to the side view
const KNOCK = D2.fixate.from + 16; // front tyre touches the cone
const FIG_AT = D2.c07.from + 2;

/* =============================================================================== drone (overhead) */
const DRONE_PX = 1.55; // px per cm
type DroneBike = {who: Who; x: number; y: number; heading: number; headYaw?: number; brake?: boolean};
type DroneCone = {x: number; y: number; fall?: number; heading?: number};

/** Light concrete practice pad seen from straight above (slab joints, faint old tyre arcs, cone spots). */
const DronePad: React.FC = () => {
  const joints: number[] = [];
  for (let i = -1; i < 9; i++) joints.push(i * 300 + 60);
  return (
    <g>
      <rect width={1080} height={1920} fill="#BFC2C3" />
      {joints.map((x, i) => (
        <line key={`v${i}`} x1={x} x2={x} y1={0} y2={1920} stroke="#9EA3A5" strokeWidth={3} opacity={0.55} />
      ))}
      {Array.from({length: 8}, (_, i) => (
        <line key={`h${i}`} x1={0} x2={1080} y1={i * 300 + 20} y2={i * 300 + 20} stroke="#9EA3A5" strokeWidth={3} opacity={0.55} />
      ))}
      {/* concrete mottling */}
      {Array.from({length: 90}, (_, i) => {
        const a = Math.sin(i * 12.9898) * 43758.5453;
        const b = Math.sin(i * 78.233) * 12543.21;
        const x = (a - Math.floor(a)) * 1080;
        const y = (b - Math.floor(b)) * 1920;
        return <ellipse key={i} cx={x} cy={y} rx={40 + (i % 5) * 18} ry={24 + (i % 3) * 14} fill={i % 2 ? '#C9CCCD' : '#B5B9BA'} opacity={0.35} />;
      })}
      {/* faint rubber arcs from earlier practice */}
      <ellipse cx={540} cy={1000} rx={420} ry={420} fill="none" stroke="#8E9396" strokeWidth={10} opacity={0.12} />
      <ellipse cx={560} cy={1010} rx={380} ry={396} fill="none" stroke="#8E9396" strokeWidth={6} opacity={0.1} />
    </g>
  );
};

const Drone: React.FC<{f: number; bikes: DroneBike[]; cones: DroneCone[]; children?: React.ReactNode; over?: React.ReactNode; z?: number; fx?: number; fy?: number; px?: number}> = ({
  f,
  px = DRONE_PX,
  bikes,
  cones,
  children,
  over,
  z = 1,
  fx = 540,
  fy = 960,
}) => (
  <Cam s={z} fx={fx} fy={fy}>
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <DronePad />
        {children}
        {cones.map((c, i) => (
          <Place key={i} x={c.x} y={c.y} s={px}>
            <ConeTop fall={c.fall ?? 0} heading={c.heading ?? 90} scale={1.3} />
          </Place>
        ))}
        {bikes.map((b, i) => (
          <g key={b.who + i} transform={`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${b.heading.toFixed(2)}) scale(${px})`}>
            <MotoTopDown variant={BIKE_OF[b.who].variant} livery={BIKE_OF[b.who].livery} look={LOOK[b.who]} frame={f} headYaw={b.headYaw ?? 0} brakeLight={b.brake} headlight={false} />
          </g>
        ))}
        {over}
      </svg>
    </AbsoluteFill>
  </Cam>
);

/** Point on a circle (screen coords, y down; θ in degrees increasing = clockwise on screen). */
const onCircle = (cx: number, cy: number, r: number, th: number) => ({x: cx + r * Math.cos((th * Math.PI) / 180), y: cy + r * Math.sin((th * Math.PI) / 180)});
/** Heading (deg, 0 = up, clockwise) of motion along a clockwise circle at θ. */
const cwHeading = (th: number) => th + 180;
const arcD = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const p = onCircle(cx, cy, r, a0);
  const q = onCircle(cx, cy, r, a1);
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  return `M ${p.x.toFixed(1)} ${p.y.toFixed(1)} A ${r} ${r} 0 ${large} ${a1 > a0 ? 1 : 0} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
};

/* A — opening drone: the two cones far apart, Plan rolls up the left side to start the 8 */
const CONES_8: DroneCone[] = [
  {x: 540, y: 760},
  {x: 540, y: 1480},
];
const ShotOpen: React.FC<{f: number}> = ({f}) => {
  const t = f;
  const d = rollDist(t + 12, 6);
  const x = 250 + d * Math.sin((8 * Math.PI) / 180);
  const y = 1700 - d * Math.cos((8 * Math.PI) / 180);
  const z = 1 + 0.05 * ramp(f, 0, D2.card.len, EASE.inOut);
  return (
    <Drone f={f} z={z} fy={1200} cones={CONES_8} bikes={[{who: 'PLAN', x, y, heading: 8, headYaw: 10}]}>
      {/* chalked wide 8, faint */}
      <path d={`M 540 1120 C 140 860, 140 360, 540 360 C 940 360, 940 860, 540 1120 C 140 1380, 140 1880, 540 1880 C 940 1880, 940 1380, 540 1120 Z`} fill="none" stroke="#F4F4F0" strokeWidth={8} strokeDasharray="26 22" opacity={0.6} />
    </Drone>
  );
};

/* C — Creator's turn from above: looks AT the cone, his line bends into it */
const FIX = {cx: 540, cy: 1000, r: 420, th0: 196, rate: 1.15};
const FIX_CONE = {x: 540, y: 1000 - 420 + 150}; // the cone sits inside the top of the turn
const FIX_LOOK = D2.path.from + 10; // helmet swings onto the cone
/** simulated drone path: rides the wide arc, then steers toward the cone it stares at */
const fixState = (f: number) => {
  let th = FIX.th0;
  let p = onCircle(FIX.cx, FIX.cy, FIX.r, th);
  let hd = cwHeading(th);
  const v = (FIX.r * FIX.rate * Math.PI) / 180;
  for (let fr = D2.path.from - 10; fr < f; fr++) {
    if (fr < FIX_LOOK + 6) {
      th += FIX.rate;
      p = onCircle(FIX.cx, FIX.cy, FIX.r, th);
      hd = cwHeading(th);
    } else {
      // steer toward the stared-at cone (target fixation), limited yaw rate
      const want = (Math.atan2(FIX_CONE.x - p.x, -(FIX_CONE.y - p.y)) * 180) / Math.PI;
      let dh = ((want - hd + 540) % 360) - 180;
      dh = Math.max(-2.2, Math.min(2.2, dh));
      hd += dh;
      p = {x: p.x + v * Math.sin((hd * Math.PI) / 180), y: p.y - v * Math.cos((hd * Math.PI) / 180)};
    }
  }
  return {p, hd};
};
const ShotFixDrone: React.FC<{f: number}> = ({f}) => {
  const uid = useId().replace(/:/g, '');
  const {p, hd} = fixState(f);
  const lookK = ramp(f, FIX_LOOK - 4, FIX_LOOK + 6, EASE.inOut);
  // where he SHOULD look (well ahead on the arc) vs the cone
  const thNow = FIX.th0 + FIX.rate * (f - D2.path.from + 10);
  const ahead = onCircle(FIX.cx, FIX.cy, FIX.r, thNow + 55);
  const tgt = {x: ahead.x + (FIX_CONE.x - ahead.x) * lookK, y: ahead.y + (FIX_CONE.y - ahead.y) * lookK};
  const head = {x: p.x + Math.sin((hd * Math.PI) / 180) * 20, y: p.y - Math.cos((hd * Math.PI) / 180) * 20};
  const gaze = (Math.atan2(tgt.x - head.x, -(tgt.y - head.y)) * 180) / Math.PI;
  const yaw = Math.max(-80, Math.min(80, ((gaze - hd + 540) % 360) - 180));
  const L0 = Math.hypot(tgt.x - head.x, tgt.y - head.y) - 30;
  const z = 1.08 + 0.1 * ramp(f, D2.path.from, SIDE_IN, EASE.inOut);
  return (
    <Drone
      f={f}
      z={z}
      fx={540}
      fy={820}
      cones={[{x: FIX_CONE.x, y: FIX_CONE.y}]}
      bikes={[{who: 'CREATOR', x: p.x, y: p.y, heading: hd, headYaw: yaw}]}
      over={<GazeCone x={head.x} y={head.y} heading={gaze} L={Math.max(120, L0)} half={13} color={lookK > 0.5 ? E.bad : E.good} k={1} id={`${uid}g`} />}
    >
      {/* the wide line he meant to ride */}
      <path d={arcD(FIX.cx, FIX.cy, FIX.r, 150, 390)} fill="none" stroke="#F4F4F0" strokeWidth={9} strokeDasharray="26 20" opacity={0.75} />
    </Drone>
  );
};

/* H — Plan's wide, controlled turn from above (clockwise round the top of the 8 and out) */
const TURN = {cx: 470, cy: 1040, r: 430, th0: 284, th1: 362};
const ShotPlanTurn: React.FC<{f: number}> = ({f}) => {
  const uid = useId().replace(/:/g, '');
  const t = f - D2.planTurn.from;
  const len = D2.planTurn.len;
  // slow in (already slowed before the turn), smooth constant arc, gently on the gas at the exit
  const u = ramp(t, -4, len + 6, (x) => x * (0.82 + 0.18 * x));
  const th = TURN.th0 + (TURN.th1 - TURN.th0) * u;
  const p = onCircle(TURN.cx, TURN.cy, TURN.r, th);
  const hd = cwHeading(th);
  const ahead = onCircle(TURN.cx, TURN.cy, TURN.r, th + 58);
  const head = {x: p.x + Math.sin((hd * Math.PI) / 180) * 20, y: p.y - Math.cos((hd * Math.PI) / 180) * 20};
  const gaze = (Math.atan2(ahead.x - head.x, -(ahead.y - head.y)) * 180) / Math.PI;
  const yaw = Math.max(-80, Math.min(80, ((gaze - hd + 540) % 360) - 180));
  const traceTh = Math.max(TURN.th0 - 40, th);
  const doneK = popK(f, D2.planTurn.from + 36, 10);
  const exit = onCircle(TURN.cx, TURN.cy, TURN.r, TURN.th1 + 6);
  return (
    <Drone
      f={f}
      z={1.02 + 0.04 * ramp(t, 0, len, EASE.inOut)}
      fx={540}
      fy={1100}
      px={1.25}
      cones={[{x: TURN.cx, y: TURN.cy}]}
      bikes={[{who: 'PLAN', x: p.x, y: p.y, heading: hd, headYaw: yaw}]}
      over={
        <>
          <GazeCone x={head.x} y={head.y} heading={gaze} L={Math.min(360, Math.hypot(ahead.x - head.x, ahead.y - head.y))} half={13} color={E.good} k={ramp(t, 0, 6)} id={`${uid}g`} />
          <VerdictMark x={Math.min(960, exit.x)} y={exit.y + 170} r={46} kind="good" k={doneK} />
        </>
      }
    >
      <path d={arcD(TURN.cx, TURN.cy, TURN.r, 200, 400)} fill="none" stroke="#F4F4F0" strokeWidth={9} strokeDasharray="26 20" opacity={0.6} />
      <path d={arcD(TURN.cx, TURN.cy, TURN.r, TURN.th0 - 40, traceTh)} fill="none" stroke={E.good} strokeWidth={14} strokeLinecap="round" opacity={0.9} />
    </Drone>
  );
};

/* =============================================================================== side view */
// Creator's Himalayan, walking pace, eyes locked on the soft cone in his lane: tyre nudges it, it tips.
// the tyre's leading edge at ~20 cm up meets the cone's flank (≈ 9 cm from its axis)
const HIMA_REACH = (BIKE.himalayan.wheelbase + Math.sqrt(BIKE.himalayan.frontR ** 2 - (BIKE.himalayan.frontR - 20) ** 2)) * L.pxPerCm;
const CONE_WX = 3000; // world x of the cone centre (on the tyre line)
const CONE_HIT_WX = CONE_WX - 9 * L.pxPerCm;
const V_KNOCK = 7;
/** Creator's rear-axle world x; the tyre reaches the cone at KNOCK, then a short, soft stop */
const knockX = (f: number) => {
  const T0 = SIDE_IN - 14; // already rolling when the shot starts
  const tb = KNOCK - T0 - 1; // brakes as the tyre meets the cone (soft nudge, short roll)
  const mv = (fr: number) => stopDist(fr - T0, V_KNOCK, tb, 52);
  const x0 = CONE_HIT_WX - HIMA_REACH - mv(KNOCK).x;
  const m = mv(f);
  return {x: x0 + m.x, m};
};
const SideScene: React.FC<{f: number; c: {s: number; fx: number; fy: number}; scroll: number; captain?: boolean; capPose?: 'crossed' | 'handsOnHips'; capTilt?: number; dab?: number; headTilt?: number}> = ({
  f,
  c,
  scroll,
  captain,
  capPose = 'crossed',
  capTilt = 0,
  dab = 0,
  headTilt,
}) => {
  const {x, m} = knockX(f);
  const fall = coneFall(f, KNOCK, 1);
  const cs = {x: CONE_WX - scroll, y: L.laneY + 1, s: L.pxPerCm};
  const pose = dab > 0 ? footDab('himalayan', dab) : seatedRelaxed('himalayan');
  return (
    <Cam {...c}>
      <PracticeLane frame={f} surface="paved" scroll={scroll} cones={[{x: CONE_WX - 900, row: 'far'}, {x: CONE_WX - 900, row: 'near'}, {x: CONE_WX + 900, row: 'far'}]}>
        {captain && <LaneStanderNode f={f} scroll={scroll} p={{who: 'CAPTAIN', wx: CAPT_WX, y: CAPT_Y, pose: capPose, headTilt: capTilt, headTurn: 0}} />}
        <LaneBikeNode f={f} b={{who: 'CREATOR', x: x - scroll, speed: m.stopped ? 0 : m.v * 0.6, pose, headTilt: headTilt ?? 20, brake: m.braking, lean: m.braking && !m.stopped ? 0.8 : 0}} />
        <Place x={cs.x} y={cs.y} s={cs.s}>
          <ConeSide angle={fall.angle} lift={fall.lift} dx={fall.dx} squash={fall.squash} dir={1} />
        </Place>
      </PracticeLane>
    </Cam>
  );
};
const ShotKnock: React.FC<{f: number}> = ({f}) => {
  // camera tracks Creator until just before contact, then holds on the cone
  const {x} = knockX(Math.min(f, KNOCK - 6));
  const scroll = x - 260;
  const c = laneCam(1.3 + 0.08 * ramp(f, KNOCK, KNOCK + 20, EASE.out), 700);
  const dab = ramp(f, KNOCK + 12, KNOCK + 20, EASE.inOut);
  return <SideScene f={f} c={c} scroll={scroll} dab={dab} headTilt={f < KNOCK + 8 ? 22 : 22 - 6 * ramp(f, KNOCK + 8, KNOCK + 16)} />;
};
const CAPT_WX = CONE_WX + 300; // the Captain stands just past the fallen cone, beyond the lane
const CAPT_Y = L.laneTop - 30;
const ShotLocated: React.FC<{f: number}> = ({f}) => {
  const {x} = knockX(KNOCK - 6);
  const scroll = x - 160;
  const t0 = D2.fixate.from + D2.fixate.len + 4;
  // wide two-shot, then a slow push onto the Captain as he says "located"
  const k = 0.8 * ramp(f, t0 + 10, D2.located + 6, EASE.inOut) + 0.2 * ramp(f, D2.located + 6, D2.k02.from, (x) => x);
  const cap = L.toScreen(CAPT_WX, scroll, CAPT_Y);
  const wide = laneCam(1.18, 640);
  const tight = {s: 1.75, fx: cap.x, fy: (1290 - CAPT_Y * 1.75) / (1 - 1.75)};
  const c = {s: wide.s + (tight.s - wide.s) * k, fx: wide.fx + (tight.fx - wide.fx) * k, fy: wide.fy + (tight.fy - wide.fy) * k};
  const tilt = 7 * ramp(f, D2.located + 8, D2.located + 18, EASE.inOut);
  // Creator looks from the cone up to the Captain as the line lands
  const look = ramp(f, D2.located, D2.located + 12, EASE.inOut);
  return <SideScene f={f} c={c} scroll={scroll} captain dab={1} headTilt={14 - 18 * look} capTilt={tilt} />;
};

/* =============================================================================== main */
const LaneBlur: React.FC<{f: number}> = ({f}) => {
  const {x} = knockX(KNOCK - 6);
  return (
    <Blurred blur={14} dim={0.3}>
      <SideScene f={f} c={laneCam(1.3, 640)} scroll={x - 120} captain dab={1} headTilt={10} />
    </Blurred>
  );
};

export const S5Drill2: React.FC = () => {
  const f = useSF(S);
  let shot: React.ReactNode;
  let over: React.ReactNode = null;
  const lowerCone = [72 + FIG8.cones[1][0], 250 + FIG8.cones[1][1]] as [number, number];

  if (f < D2.c07.from) shot = <ShotOpen f={f} />;
  else if (f < D2.path.from) {
    shot = (
      <AbsoluteFill>
        <DiagramPlate f={f} />
        <FigureEightPath frame={f} at={FIG_AT} drawDur={34} rideAt={FIG_AT + 42} lapDur={210} label="LOOK THROUGH THE CORNER" labelAt={D2.look} y={250} />
        <TechniqueLabel frame={f} at={D2.not - 2} anchor={[lowerCone[0] - 18, lowerCone[1] + 10]} label={[590, 1186]} side="right" text="NOT AT THE CONE" kind="bad" size={34} rc="d2-notcone" />
      </AbsoluteFill>
    );
  } else if (f < SIDE_IN) shot = <ShotFixDrone f={f} />;
  else if (f < D2.fixate.from + D2.fixate.len + 4) shot = <ShotKnock f={f} />;
  else if (f < D2.k02.from) shot = <ShotLocated f={f} />;
  else if (f < D2.lookB.from) {
    shot = (
      <AbsoluteFill>
        <LaneBlur f={f} />
        <CaptainToCamera frame={f - D2.k02.from} duration={D2.k02.len} look={LOOK.CREATOR} pose="shrug" variant="deadpan" tiltAt={10} background="transparent" push={0.05} />
      </AbsoluteFill>
    );
  } else if (f < D2.planTurn.from) {
    shot = (
      <AbsoluteFill>
        <LaneBlur f={f} />
        <CaptainToCamera frame={f - D2.lookB.from + 6} duration={D2.lookB.len + 10} variant="deadpan" tiltAt={10} background="transparent" push={0.1} />
      </AbsoluteFill>
    );
  } else shot = <ShotPlanTurn f={f} />;

  if (f < D2.c07.from) over = <DrillCard frame={f} no="02" title="FIGURE EIGHTS" at={0} exitAt={D2.card.len - 8} y={440} />;
  if (f >= D2.planTurn.from) {
    const a = D2.planTurn.from;
    over = <DrillCard frame={f} no="02" title="FIGURE EIGHTS" takeaways={['START WIDE.', 'LOOK THROUGH THE TURN.']} at={a} takeawayAt={a + 3} takeaway2At={a + 26} y={410} />;
  }
  return (
    <AbsoluteFill>
      {shot}
      {over}
    </AbsoluteFill>
  );
};

export const D2_SHOTS = {SIDE_IN, KNOCK, FIG_AT, FIX_LOOK};
