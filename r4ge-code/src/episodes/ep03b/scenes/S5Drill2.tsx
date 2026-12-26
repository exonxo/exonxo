import React, {useId} from 'react';
import {AbsoluteFill} from 'remotion';
import {CaptainToCamera, RiderFront} from '../../../components/characters';
import {frontAnchors} from '../../../components/characters/RiderFront';
import {Emote} from '../../../components/characters/v3/Emote';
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
import {brakeRun, runAt} from './b_motion';
import {L, LaneRigNode, PX, kmh, laneCam} from './b_rig';

/**
 * 5. DRILL 02 — FIGURE EIGHTS (local frames, 420 f)
 *  A  0..        drone shot of the dirt practice ground: two cones far apart, Plan rolls up to start
 *                the 8; DRILL 02 slab over the action
 *  B  WIDE       FigureEightPath 'good': the wide 8 draws on "WIDE FIGURE EIGHTS", the bike rides it
 *                with a green gaze cone; LOOK THROUGH THE TURN on LOOK, ✗ NOT AT THE CONE on NOT
 *  C  fixate     drone: the Creator's helmet swings onto the cone (gaze goes red), his line bends to it…
 *  D             …side view, walking pace: he rolls into the soft cone; it tips over
 *  E  c08        Captain beyond the lane, arms crossed: "What were you looking at?"
 *  F  k02        Creator to camera, cheerful: "The cone!"
 *  G  c08b       Captain to camera, deadpan: "And what did you hit?"
 *     realise    Creator: a full second of nothing (dots), the helmet sinks toward the cone…
 *     k02b       …"The cone."  You hit what you stare at: the joke is the lesson.
 *  H  planTurn   drone: Plan's wide, controlled turn, looking through it ✓; START WIDE. / LOOK THROUGH THE TURN.
 */
const S = 'drill2' as const;
const W = (word: string) => lWordOf(S, 'e3_c07_drill2', word);
export const D2 = {
  c07: bt(S, 'c07_drill2'),
  wide: W('WIDE'),
  look: W('LOOK'),
  not: W('NOT'),
  cone: W('CONE'),
  fixate: bt(S, 'fixate'),
  c08: bt(S, 'c08_looking'),
  looking: lWordOf(S, 'e3_c08_looking', 'LOOKING'),
  k02: bt(S, 'k02_cone'),
  c08b: bt(S, 'c08b_hit'),
  realise: bt(S, 'realise'),
  k02b: bt(S, 'k02b_cone'),
  planTurn: bt(S, 'planTurn'),
};
const FIG_IN = D2.wide - 6; // cut to the figure-8
const FIG_AT = FIG_IN;
const DRONE_IN = D2.fixate.from - 2; // Creator's turn from above
const SIDE_IN = D2.fixate.from + 17; // cut to the side view
const KNOCK = D2.fixate.from + 32; // front tyre touches the cone
const LOCATED_IN = D2.fixate.from + D2.fixate.len + 2;
const TURN_OK = D2.planTurn.from + 32;

/* =============================================================================== drone (overhead) */
const DRONE_PX = 1.55; // px per cm
type DroneBike = {who: Who; x: number; y: number; heading: number; headYaw?: number; brake?: boolean};
type DroneCone = {x: number; y: number; fall?: number; heading?: number};
const rnd = (i: number, k: number) => {
  const a = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return a - Math.floor(a);
};

/** Hard-packed dirt practice ground from straight above: mottled earth, old tyre arcs, pebbles, grass at the edges. */
const DroneGround: React.FC = () => (
  <g>
    <rect width={1080} height={1920} fill="#C9A273" />
    {Array.from({length: 70}, (_, i) => (
      <ellipse key={i} cx={rnd(i, 1) * 1080} cy={rnd(i, 2) * 1920} rx={50 + rnd(i, 3) * 110} ry={30 + rnd(i, 4) * 60} fill={i % 3 === 0 ? '#D6B487' : i % 3 === 1 ? '#BC935F' : '#C29A69'} opacity={0.4} transform={`rotate(${(rnd(i, 5) * 60 - 30).toFixed(0)} ${(rnd(i, 1) * 1080).toFixed(0)} ${(rnd(i, 2) * 1920).toFixed(0)})`} />
    ))}
    {/* old tyre arcs from earlier practice */}
    <ellipse cx={540} cy={1000} rx={430} ry={430} fill="none" stroke="#9B7447" strokeWidth={16} opacity={0.2} />
    <ellipse cx={520} cy={1040} rx={380} ry={400} fill="none" stroke="#9B7447" strokeWidth={10} opacity={0.18} />
    <path d="M -20 1500 C 300 1380, 700 1560, 1100 1420" fill="none" stroke="#9B7447" strokeWidth={14} opacity={0.16} />
    {/* pebbles */}
    {Array.from({length: 46}, (_, i) => (
      <g key={`p${i}`}>
        <ellipse cx={rnd(i, 7) * 1080 + 2} cy={rnd(i, 8) * 1920 + 3} rx={5 + rnd(i, 9) * 6} ry={4 + rnd(i, 9) * 4} fill="#7A5A36" opacity={0.35} />
        <ellipse cx={rnd(i, 7) * 1080} cy={rnd(i, 8) * 1920} rx={5 + rnd(i, 9) * 6} ry={4 + rnd(i, 9) * 4} fill={i % 2 ? '#A9A39A' : '#8E877C'} stroke="#161516" strokeWidth={1.4} />
      </g>
    ))}
    {/* grass tufts creeping in from the edges */}
    {Array.from({length: 30}, (_, i) => {
      const left = i % 2 === 0;
      const x = left ? rnd(i, 11) * 90 : 1080 - rnd(i, 11) * 90;
      const y = rnd(i, 12) * 1920;
      return (
        <g key={`g${i}`} transform={`translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${(rnd(i, 13) * 360).toFixed(0)})`}>
          <path d="M 0 0 L -14 -30 L -3 -12 L 2 -40 L 6 -12 L 18 -28 Z" fill={i % 3 ? '#5E9A3C' : '#7BB24A'} stroke="#161516" strokeWidth={2} strokeLinejoin="round" />
        </g>
      );
    })}
  </g>
);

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
        <DroneGround />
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
const Chalk: React.FC<{d: string; o?: number}> = ({d, o = 0.75}) => <path d={d} fill="none" stroke="#F4F1EA" strokeWidth={9} strokeDasharray="26 20" strokeLinecap="round" opacity={o} />;

/* A — opening drone: the two cones far apart, Plan rolls up the left side to start the 8 */
const CONES_8: DroneCone[] = [
  {x: 540, y: 760},
  {x: 540, y: 1480},
];
const EIGHT_D = 'M 540 1120 C 140 860, 140 360, 540 360 C 940 360, 940 860, 540 1120 C 140 1380, 140 1880, 540 1880 C 940 1880, 940 1380, 540 1120 Z';
const ShotOpen: React.FC<{f: number}> = ({f}) => {
  const d = 6 * (f + 12);
  const x = 250 + d * Math.sin((8 * Math.PI) / 180);
  const y = 1700 - d * Math.cos((8 * Math.PI) / 180);
  const z = 1 + 0.06 * ramp(f, 0, FIG_IN, EASE.inOut);
  return (
    <Drone f={f} z={z} fy={1200} cones={CONES_8} bikes={[{who: 'PLAN', x, y, heading: 8, headYaw: 10}]}>
      <Chalk d={EIGHT_D} o={0.6} />
    </Drone>
  );
};

/* C — Creator's turn from above: looks AT the cone, his line bends into it */
const FIX = {cx: 540, cy: 1000, r: 420, th0: 214, rate: 1.15};
const FIX_CONE = {x: 540, y: 1000 - 420 + 150}; // the cone sits inside the top of the turn
const FIX_LOOK = DRONE_IN + 5; // helmet swings onto the cone
const FIX_T0 = DRONE_IN - 10;
/** simulated drone path: rides the wide arc, then steers toward the cone it stares at */
const fixState = (f: number) => {
  let th = FIX.th0;
  let p = onCircle(FIX.cx, FIX.cy, FIX.r, th);
  let hd = cwHeading(th);
  const v = (FIX.r * FIX.rate * Math.PI) / 180;
  for (let fr = FIX_T0; fr < f; fr++) {
    if (fr < FIX_LOOK + 4) {
      th += FIX.rate;
      p = onCircle(FIX.cx, FIX.cy, FIX.r, th);
      hd = cwHeading(th);
    } else {
      // steer toward the stared-at cone (target fixation), limited yaw rate
      const want = (Math.atan2(FIX_CONE.x - p.x, -(FIX_CONE.y - p.y)) * 180) / Math.PI;
      let dh = ((want - hd + 540) % 360) - 180;
      dh = Math.max(-2.6, Math.min(2.6, dh));
      hd += dh;
      p = {x: p.x + v * Math.sin((hd * Math.PI) / 180), y: p.y - v * Math.cos((hd * Math.PI) / 180)};
    }
  }
  return {p, hd};
};
const ShotFixDrone: React.FC<{f: number}> = ({f}) => {
  const uid = useId().replace(/:/g, '');
  const {p, hd} = fixState(f);
  const lookK = ramp(f, FIX_LOOK - 3, FIX_LOOK + 4, EASE.inOut);
  // where he SHOULD look (well ahead on the arc) vs the cone
  const thNow = FIX.th0 + FIX.rate * (f - FIX_T0);
  const ahead = onCircle(FIX.cx, FIX.cy, FIX.r, thNow + 55);
  const tgt = {x: ahead.x + (FIX_CONE.x - ahead.x) * lookK, y: ahead.y + (FIX_CONE.y - ahead.y) * lookK};
  const head = {x: p.x + Math.sin((hd * Math.PI) / 180) * 20, y: p.y - Math.cos((hd * Math.PI) / 180) * 20};
  const gaze = (Math.atan2(tgt.x - head.x, -(tgt.y - head.y)) * 180) / Math.PI;
  const yaw = Math.max(-80, Math.min(80, ((gaze - hd + 540) % 360) - 180));
  const L0 = Math.hypot(tgt.x - head.x, tgt.y - head.y) - 30;
  const z = 1.12 + 0.12 * ramp(f, DRONE_IN, SIDE_IN, EASE.inOut);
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
      <Chalk d={arcD(FIX.cx, FIX.cy, FIX.r, 150, 390)} />
    </Drone>
  );
};

/* H — Plan's wide, controlled turn from above (clockwise round the top of the 8 and out) */
const TURN = {cx: 470, cy: 1100, r: 430, th0: 284, th1: 362};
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
  const doneK = popK(f, TURN_OK, 9);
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
          <VerdictMark x={TURN.cx + 110} y={TURN.cy - 60} r={62} kind="good" k={doneK} />
        </>
      }
    >
      <Chalk d={arcD(TURN.cx, TURN.cy, TURN.r, 200, 400)} o={0.6} />
      <path d={arcD(TURN.cx, TURN.cy, TURN.r, TURN.th0 - 40, traceTh)} fill="none" stroke="#161516" strokeWidth={22} strokeLinecap="round" opacity={0.35} />
      <path d={arcD(TURN.cx, TURN.cy, TURN.r, TURN.th0 - 40, traceTh)} fill="none" stroke={E.good} strokeWidth={14} strokeLinecap="round" />
    </Drone>
  );
};

/* =============================================================================== side view */
// Creator's Himalayan, walking pace, eyes locked on the soft cone in his lane: tyre nudges it, it tips.
// the tyre's leading edge at ~20 cm up meets the cone's flank (≈ 9 cm from its axis)
const HIMA_REACH = (BIKE.himalayan.wheelbase + Math.sqrt(BIKE.himalayan.frontR ** 2 - (BIKE.himalayan.frontR - 20) ** 2)) * PX;
const CONE_WX = 3000; // world x of the cone centre (on the tyre line)
const CONE_HIT_WX = CONE_WX - 9 * PX;
// already rolling when the shot starts; brakes as the tyre meets the cone (soft nudge, short roll)
const knockRun = brakeRun({t0: SIDE_IN - 14, v0: 7.5, brakeAt: KNOCK - 2, rise: 5, dist: 46, len: 140, diveCm: 3.4});
const KNOCK_X0 = CONE_HIT_WX - HIMA_REACH - runAt(knockRun, KNOCK).x;
const knockX = (f: number) => KNOCK_X0 + runAt(knockRun, f).x;
const CAPT_WX = CONE_WX + 330; // the Captain stands just past the fallen cone, beyond the lane
const CAPT_Y = L.laneTop - 30;
const HEAD = seatedRelaxed('himalayan').head;

const SideScene: React.FC<{f: number; c: {s: number; fx: number; fy: number}; scroll: number; captain?: boolean; capTilt?: number; dab?: number; headTilt?: number; emotes?: boolean}> = ({
  f,
  c,
  scroll,
  captain,
  capTilt = 0,
  dab = 0,
  headTilt,
  emotes = false,
}) => {
  const m = runAt(knockRun, f);
  const fall = coneFall(f, KNOCK, 1);
  const cs = {x: CONE_WX - scroll, y: L.laneY + 1, s: PX};
  const pose = dab > 0 ? footDab('himalayan', dab) : seatedRelaxed('himalayan');
  const cap = L.toScreen(CAPT_WX, scroll, CAPT_Y);
  return (
    <Cam {...c}>
      <PracticeLane frame={f} surface="dirt" scroll={scroll} cones={[{x: CONE_WX - 900, row: 'far'}, {x: CONE_WX + 900, row: 'far'}]}>
        {captain && (
          <Place x={cap.x} y={cap.y} s={cap.s}>
            <RiderFront look={LOOK.CAPTAIN} frame={f} pose="crossed" headTilt={capTilt} headTurn={0} />
            {emotes && <Emote kind="dots" frame={f} at={LOCATED_IN + 1} dur={24} x={15} y={-188} side={1} size={1.3} />}
          </Place>
        )}
        <LaneRigNode f={f} b={{who: 'CREATOR', x: knockX(f) - scroll, dist: m.x, dive: m.dive, load: m.load, speed: kmh(m.v), pose, headTilt: headTilt ?? 20, brake: m.braking && !m.stopped}}>
          {emotes && <Emote kind="exclaim" frame={f} at={KNOCK + 1} dur={16} x={HEAD[0] - 6} y={HEAD[1] - 18} side={-1} size={1.4} />}
        </LaneRigNode>
        <Place x={cs.x} y={cs.y} s={cs.s}>
          <ConeSide angle={fall.angle} lift={fall.lift} dx={fall.dx} squash={fall.squash} dir={1} />
        </Place>
      </PracticeLane>
    </Cam>
  );
};
const ShotKnock: React.FC<{f: number}> = ({f}) => {
  // camera tracks the Creator until just before contact, then holds on the cone
  const scroll = knockX(Math.min(f, KNOCK - 5)) - 260;
  const c = laneCam(1.3 + 0.08 * ramp(f, KNOCK, KNOCK + 18, EASE.out), 700);
  const dab = ramp(f, KNOCK + 9, KNOCK + 17, EASE.inOut);
  return <SideScene f={f} c={c} scroll={scroll} dab={dab} emotes headTilt={f < KNOCK + 6 ? 22 : 22 - 6 * ramp(f, KNOCK + 6, KNOCK + 14)} />;
};
const ShotLocated: React.FC<{f: number}> = ({f}) => {
  const scroll = knockX(KNOCK - 5) - 160;
  // wide two-shot, then a slow push onto the Captain as he asks
  const k = 0.8 * ramp(f, LOCATED_IN + 4, D2.looking + 6, EASE.inOut) + 0.2 * ramp(f, D2.looking + 6, D2.k02.from, (x) => x);
  const cap = L.toScreen(CAPT_WX, scroll, CAPT_Y);
  const wide = laneCam(1.18, 640);
  const tight = {s: 1.75, fx: cap.x, fy: (1290 - CAPT_Y * 1.75) / (1 - 1.75)};
  const c = {s: wide.s + (tight.s - wide.s) * k, fx: wide.fx + (tight.fx - wide.fx) * k, fy: wide.fy + (tight.fy - wide.fy) * k};
  const tilt = 7 * ramp(f, D2.looking + 8, D2.looking + 18, EASE.inOut);
  // the Creator looks from the cone up to the Captain as the line lands
  const look = ramp(f, D2.looking, D2.looking + 12, EASE.inOut);
  return <SideScene f={f} c={c} scroll={scroll} captain emotes dab={1} headTilt={14 - 18 * look} capTilt={tilt} />;
};

/* =============================================================================== main */
const LaneBlur: React.FC<{f: number}> = ({f}) => (
  <Blurred blur={14} dim={0.3}>
    <SideScene f={f} c={laneCam(1.3, 640)} scroll={knockX(KNOCK - 5) - 120} captain dab={1} headTilt={10} />
  </Blurred>
);
/** Creator to camera, both answers: chirpy "The cone!", then the slow realisation and "…The cone." */
const CreatorClose: React.FC<{f: number}> = ({f}) => {
  const late = f >= D2.realise.from;
  const t0 = late ? D2.realise.from : D2.k02.from;
  const end = late ? D2.planTurn.from : D2.c08b.from;
  const s = 8.6 * (1 + (late ? 0.09 : 0.03) * ramp(f, t0, end, (x) => x));
  const head = frontAnchors(LOOK.CREATOR).head;
  // chirpy: a little bob up on the word. Late: still, a glance toward the cone (viewer's right), then the helmet sinks
  const bob = late ? 0 : Math.sin(Math.PI * ramp(f, t0, t0 + 11));
  const glance = late ? ramp(f, t0 + 11, t0 + 18, EASE.inOut) * (1 - ramp(f, D2.k02b.from - 7, D2.k02b.from, EASE.inOut)) : 0;
  const sink = late ? ramp(f, D2.k02b.from + 4, D2.k02b.from + 22, EASE.inOut) : 0;
  return (
    <AbsoluteFill>
      <LaneBlur f={f} />
      <AbsoluteFill>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <g transform={`translate(${(540 - head[0] * s).toFixed(1)} ${(700 - head[1] * s - 16 * bob + 26 * sink).toFixed(1)}) scale(${s.toFixed(3)})`}>
            <RiderFront
              look={LOOK.CREATOR}
              frame={f - t0}
              pose={late ? 'idle' : 'thumbsUp'}
              headTilt={late ? 5 * glance - 3 * sink : -5}
              headTurn={0.75 * glance}
              headPitch={late ? 0.35 * glance + 0.9 * sink : -0.2 * bob}
              shrug={0.35 * (late ? 1 - sink : 0)}
              tic={false}
              emote={late ? (f < D2.k02b.from ? {kind: 'dots', at: 3, dur: D2.realise.len - 5, side: 1, size: 1} : {kind: 'sweat', at: D2.k02b.from - t0 + 6, dur: 40, side: -1, size: 1}) : {kind: 'sparkle', at: 1, dur: 22, side: -1, size: 0.9}}
            />
          </g>
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const GroundPlate: React.FC = () => (
  <Blurred blur={10} dim={0.38}>
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <DroneGround />
      </svg>
    </AbsoluteFill>
  </Blurred>
);

export const S5Drill2: React.FC = () => {
  const f = useSF(S);
  let shot: React.ReactNode;
  let over: React.ReactNode = null;
  const lowerCone = [72 + FIG8.cones[1][0], 250 + FIG8.cones[1][1]] as [number, number];

  if (f < FIG_IN) shot = <ShotOpen f={f} />;
  else if (f < DRONE_IN) {
    shot = (
      <AbsoluteFill>
        <GroundPlate />
        <FigureEightPath frame={f} at={FIG_AT} drawDur={26} rideAt={FIG_AT + 20} lapDur={190} surface="dirt" label="LOOK THROUGH THE TURN" labelAt={D2.look} y={250} />
        <TechniqueLabel frame={f} at={D2.not - 8} anchor={[lowerCone[0] - 18, lowerCone[1] + 10]} label={[590, 1186]} side="right" text="NOT AT THE CONE" kind="bad" size={34} rc="d2-notcone" />
      </AbsoluteFill>
    );
  } else if (f < SIDE_IN) shot = <ShotFixDrone f={f} />;
  else if (f < LOCATED_IN) shot = <ShotKnock f={f} />;
  else if (f < D2.k02.from) shot = <ShotLocated f={f} />;
  else if (f < D2.c08b.from) shot = <CreatorClose f={f} />;
  else if (f < D2.realise.from) {
    shot = (
      <AbsoluteFill>
        <LaneBlur f={f} />
        <CaptainToCamera frame={f - D2.c08b.from + 6} duration={D2.c08b.len + 10} variant="deadpan" tiltAt={16} background="transparent" push={0.1} />
      </AbsoluteFill>
    );
  } else if (f < D2.planTurn.from) shot = <CreatorClose f={f} />;
  else shot = <ShotPlanTurn f={f} />;

  if (f < FIG_IN + 2) over = <DrillCard frame={f} no="02" title="FIGURE EIGHTS" at={0} exitAt={FIG_IN - 10} y={440} />;
  if (f >= D2.planTurn.from) {
    const a = D2.planTurn.from;
    over = <DrillCard frame={f} no="02" title="FIGURE EIGHTS" takeaways={['START WIDE.', 'LOOK THROUGH THE TURN.']} at={a} takeawayAt={a + 1} takeaway2At={a + 16} y={410} />;
  }
  return (
    <AbsoluteFill>
      {shot}
      {over}
    </AbsoluteFill>
  );
};

export const D2_SHOTS = {FIG_IN, FIG_AT, DRONE_IN, FIX_LOOK, SIDE_IN, KNOCK, LOCATED_IN, TURN_OK};
