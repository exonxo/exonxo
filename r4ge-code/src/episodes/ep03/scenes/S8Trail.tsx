import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BIKE, MotoRider} from '../../../components/moto';
import {POSE_HEAD_TILT, seatedRelaxed} from '../../../components/moto/poses';
import {CaptainToCamera, RiderFront, type ArmPose} from '../../../components/characters';
import {RiderRear} from '../../../components/signals/RiderRear';
import {EASY_TRAIL, EasyTrail} from '../../../components/env/ep03/EasyTrail';
import {TRAIL_CHASE, TrailChase} from '../../../components/env/ep03/TrailChase';
import {TechniqueLabel} from '../../../components/hud/ep03/TechniqueLabel';
import {E} from '../../../components/hud/ep03/common';
import {EASE, ramp} from '../../../lib/anim';
import {lWordOf} from '../timeline';
import {BIKE_OF, Blurred, Cam, Flash, LOOK, Place, bt, toPx, useSF, type Who} from './common';

/**
 * 8. THE FIRST TRAIL (3398..4007; 'end' is covered by the end card).
 *  A  ride   — rear chase: Captain leads on the Ronin, Plan follows on his Classic, slow and easy.
 *  B  ride   — side tracking shot on the easy trail: Plan seated, relaxed, eyes up (✓ EYES UP,
 *              ✓ RELAXED ARMS); Captain stops first, Plan rolls to a stop beside him ('stop' =
 *              the build's downbeat).
 *  C  p03    — Plan to camera, helmet on: "Arre! That wasn't so difficult." (palms up).
 *  D  c12    — tight on the Classic ("Same motorcycle."), the camera eases out to Plan standing
 *              proud beside it and the Captain's thumbs-up ("Better rider.").
 *  E  cheer  — pull back: the crew (Creator, Nomad, Latif, Chaprii) closes in clapping.
 *  F  k03    — Creator to camera, camera up: "Hold that! One photo!"
 *  G  snap   — his viewfinder on the posed crew → shutter flash → freeze (TrailFreeze, also the
 *              end card's backdrop).
 */
const S = 'trail' as const;
const T = EASY_TRAIL;

const STOP = bt(S, 'stop');
const P03 = bt(S, 'e3_p03_arre');
const C12 = bt(S, 'e3_c12_better');
const CHEER = bt(S, 'cheer');
const K03 = bt(S, 'e3_k03_hold');
const SNAP = bt(S, 'snap');
const W_BETTER = lWordOf(S, 'e3_c12_better', 'BETTER');
const W_ONE = lWordOf(S, 'e3_k03_hold', 'ONE');

export const TRAIL_SHOTS = {
  side: 60, // chase → side tracking shot
  toCam: P03.from, // Plan to camera
  classic: P03.from + P03.len + 6, // tight on the Classic (Captain's line)
  cheer: CHEER.from,
  creator: K03.from,
  finder: W_ONE, // his viewfinder on "ONE PHOTO"
  snap: SNAP.from + 1,
} as const;

/** SFX sync points (LOCAL frames): the ✓ of each ride label lands 14 f after it starts. */
const LABEL_AT = [TRAIL_SHOTS.side + 12, TRAIL_SHOTS.side + 26] as const;
export const TRAIL_BEATS = {ticks: LABEL_AT.map((a) => a + 14), better: W_BETTER} as const;

// ── B: the side ride and the stop ────────────────────────────────────────────────────────────────
/** px/frame on the riding line (≈ 7 km/h: slow, walking-to-cycling pace) */
const V = 15;
const kmh = (pxPerFrame: number) => (pxPerFrame / T.pxPerCm) * 30 * 0.036;
/** world x of a rider that cruises at V and brakes evenly from `b0` to a stop at `b1` */
const travel = (f: number, x0: number, b0: number, b1: number) => {
  if (f <= b0) return {x: x0 + V * f, v: V};
  const t = Math.min(f, b1) - b0;
  const d = b1 - b0;
  return {x: x0 + V * b0 + V * t - (V * t * t) / (2 * d), v: f >= b1 ? 0 : V * (1 - t / d)};
};
const PLAN_BRAKE = [STOP.from - 28, STOP.from] as const;
const CAPT_BRAKE = [STOP.from - 44, STOP.from - 16] as const;
const PLAN_SCREEN = 230;
const CAPT_LEAD = 400;
const FAR_DY = -26;
const FAR_S = 2.28;
const sideAt = (f: number) => {
  const p = travel(f, 0, PLAN_BRAKE[0], PLAN_BRAKE[1]);
  const c = travel(f, CAPT_LEAD, CAPT_BRAKE[0], CAPT_BRAKE[1]);
  return {p, c, scroll: p.x - PLAN_SCREEN};
};
/** where the camera parks (the stop) — every later shot on the trail uses it */
const PARK_SCROLL = sideAt(STOP.from).scroll + 400;

const PLAN_POSE = seatedRelaxed('classic');
const PLAN_TILT = POSE_HEAD_TILT.seatedRelaxed;

const SideRide: React.FC<{f: number}> = ({f}) => {
  const {p, c, scroll} = sideAt(f);
  const pb = T.bikeOn(p.x, BIKE.classic.wheelbase);
  const cb = T.bikeOn(c.x, BIKE.ronin.wheelbase);
  const px = p.x - scroll;
  const cxs = c.x - scroll;
  const z = 1.24 + 0.05 * ramp(f, TRAIL_SHOTS.side, STOP.from + 10, EASE.inOut);
  const fx = 430;
  const fy = 1180;
  const cam = (q: {x: number; y: number}): [number, number] => [fx + (q.x - fx) * z, fy + (q.y - fy) * z];
  const head = toPx(px, pb.y, T.pxPerCm, PLAN_POSE.head);
  const elbow = toPx(px, pb.y, T.pxPerCm, PLAN_POSE.elbow);
  return (
    <AbsoluteFill>
      <Cam s={z} fx={fx} fy={fy}>
        <EasyTrail frame={f} scroll={scroll}>
          <Place x={cxs} y={cb.y + FAR_DY} s={FAR_S} rot={cb.rot}>
            <MotoRider variant="ronin" look={LOOK.CAPTAIN} frame={f + 5} speed={kmh(c.v)} brakeLight={f >= CAPT_BRAKE[0] && c.v > 0} pose={seatedRelaxed('ronin')} headTilt={POSE_HEAD_TILT.seatedRelaxed} />
          </Place>
          <Place x={px} y={pb.y} s={T.pxPerCm} rot={pb.rot}>
            <MotoRider variant="classic" livery={BIKE_OF.PLAN.livery} look={LOOK.PLAN} frame={f} speed={kmh(p.v)} brakeLight={f >= PLAN_BRAKE[0] && p.v > 0} pose={PLAN_POSE} headTilt={PLAN_TILT} />
          </Place>
        </EasyTrail>
      </Cam>
      <TechniqueLabel frame={f} at={LABEL_AT[0]} exitAt={PLAN_BRAKE[0] - 2} anchor={cam(head)} label={[170, 600]} text="EYES UP" kind="good" size={42} side="right" rc="trail-eyes" />
      <TechniqueLabel frame={f} at={LABEL_AT[1]} exitAt={PLAN_BRAKE[0] - 2} anchor={cam(elbow)} label={[520, 690]} text="RELAXED" kind="good" size={42} side="right" rc="trail-relaxed" />
    </AbsoluteFill>
  );
};

// ── A: rear chase ────────────────────────────────────────────────────────────────────────────────
const C = TRAIL_CHASE;
const Chase: React.FC<{f: number}> = ({f}) => {
  const dist = C.distance(f + 240, 9);
  const at = (Z: number, off: number) => C.project(C.centerX(Z, dist) + off, Z);
  const lead = at(820, 30);
  const fol = at(330, -24);
  const z = 1.34 - 0.06 * ramp(f, 0, TRAIL_SHOTS.side, EASE.inOut);
  return (
    <Cam s={z} fx={540} fy={1060}>
      <TrailChase frame={f + 240} distance={dist} sway={0.4}>
        <Place x={lead.x} y={lead.y} s={lead.s}>
          <RiderRear frame={f + 9} pose="grip" look={LOOK.CAPTAIN} bike="ronin" />
        </Place>
        <Place x={fol.x} y={fol.y} s={fol.s}>
          <RiderRear frame={f} pose="grip" look={LOOK.PLAN} bike="classic" patch={false} />
        </Place>
      </TrailChase>
    </Cam>
  );
};

// ── D–G: parked at the end of the trail ──────────────────────────────────────────────────────────
type Stand = {who: Who; x: number; y: number; s: number; pose: ArmPose; turn?: number; tilt?: number};
/** the two bikes, parked on the trail (Classic in front, the Ronin on the far side) */
const CLASSIC_X = 150;
const RONIN_X = 610;
const ParkedBikes: React.FC<{f: number}> = ({f}) => {
  const pb = T.bikeOn(CLASSIC_X + PARK_SCROLL, BIKE.classic.wheelbase);
  const rb = T.bikeOn(RONIN_X + PARK_SCROLL, BIKE.ronin.wheelbase);
  return (
    <>
      <Place x={RONIN_X} y={rb.y + FAR_DY} s={FAR_S} rot={rb.rot}>
        <MotoRider variant="ronin" look={null} frame={f} speed={0} headlight={false} />
      </Place>
      <Place x={CLASSIC_X} y={pb.y} s={T.pxPerCm} rot={pb.rot}>
        <MotoRider variant="classic" livery={BIKE_OF.PLAN.livery} look={null} frame={f} speed={0} headlight={false} />
      </Place>
    </>
  );
};

const People: React.FC<{f: number; list: Stand[]}> = ({f, list}) => (
  <>
    {[...list]
      .sort((a, b) => a.y - b.y)
      .map((p, i) => (
        <Place key={p.who} x={p.x} y={p.y} s={p.s}>
          <RiderFront look={LOOK[p.who]} frame={f + i * 4} pose={p.pose} headTurn={p.turn} headTilt={p.tilt} />
        </Place>
      ))}
  </>
);

/** Plan beside his Classic + the Captain (the Captain's line). */
const DUO = (f: number): Stand[] => [
  {who: 'PLAN', x: 640, y: 1372, s: 2.55, pose: 'handsOnHips', turn: f >= W_BETTER ? 0.25 : 0, tilt: -3},
  {who: 'CAPTAIN', x: 880, y: 1386, s: 2.6, pose: f >= W_BETTER ? 'thumbsUp' : 'crossed', turn: -0.35},
];
/** the crew closes in, clapping */
const CREW_IN: {who: Who; x: number; y: number; s: number; from: number}[] = [
  {who: 'NOMAD', x: 380, y: 1380, s: 2.55, from: -200},
  {who: 'LATIF', x: 95, y: 1450, s: 2.75, from: -220},
  {who: 'CREATOR', x: 990, y: 1470, s: 2.75, from: 200},
  {who: 'CHAPRII', x: 250, y: 1560, s: 3.0, from: -280},
];

const TrailEnd: React.FC<{f: number; children: React.ReactNode}> = ({f, children}) => (
  <EasyTrail frame={f} scroll={PARK_SCROLL}>
    <ParkedBikes f={f} />
    {children}
  </EasyTrail>
);

const CheerSet: React.FC<{f: number}> = ({f}) => {
  const t = f - CHEER.from;
  const crew: Stand[] = CREW_IN.map((c, i) => {
    const k = ramp(t, i * 2, 14 + i * 2, EASE.out);
    const step = k < 1 ? Math.abs(Math.sin(k * Math.PI * 3)) * 8 : 0;
    return {who: c.who, x: c.x + c.from * (1 - k), y: c.y - step, s: c.s, pose: 'clap' as ArmPose, turn: c.x < 640 ? 0.35 : -0.35};
  });
  const duo: Stand[] = [
    {who: 'PLAN', x: 640, y: 1372, s: 2.55, pose: 'thumbsUp', turn: 0, tilt: -4},
    {who: 'CAPTAIN', x: 815, y: 1386, s: 2.6, pose: 'clap', turn: -0.4},
  ];
  return (
    <TrailEnd f={f}>
      <People f={f} list={[...duo, ...crew]} />
    </TrailEnd>
  );
};

/** The crew photo (Creator's shot): everyone facing the lens in front of the two bikes. */
const PHOTO: Stand[] = [
  {who: 'NOMAD', x: 395, y: 1392, s: 2.55, pose: 'thumbsUp', turn: 0.06, tilt: 3},
  {who: 'CAPTAIN', x: 700, y: 1392, s: 2.55, pose: 'thumbsUp', turn: -0.06, tilt: -3},
  {who: 'LATIF', x: 235, y: 1466, s: 2.8, pose: 'wave', turn: 0.1, tilt: -3},
  {who: 'CHAPRII', x: 860, y: 1466, s: 2.8, pose: 'clap', turn: -0.1, tilt: 4},
  {who: 'PLAN', x: 548, y: 1478, s: 2.85, pose: 'thumbsUp', turn: 0, tilt: -4},
];
const FREEZE_F = 40;
const PhotoSet: React.FC<{f: number}> = ({f}) => (
  <Cam s={1.3} fx={548} fy={1300} y={90}>
    <TrailEnd f={f}>
      <People f={f} list={PHOTO} />
    </TrailEnd>
  </Cam>
);

/** The crew photo freeze used behind the end card (and as the snap's frozen frame). */
export const TrailFreeze: React.FC = () => <PhotoSet f={FREEZE_F} />;

/** Camera viewfinder over the POV: corner brackets + a focus box that locks green. */
const Viewfinder: React.FC<{f: number; at: number; lockAt: number}> = ({f, at, lockAt}) => {
  const k = ramp(f, at, at + 5, EASE.out);
  const lock = f >= lockAt;
  const m = 90;
  const L = 110;
  const y0 = 300;
  const y1 = 1640;
  const c = 'rgba(255,255,255,0.92)';
  const fb = lock ? E.good : c;
  const fs = lock ? 1 : 1.25 - 0.25 * ramp(f, at, lockAt, EASE.out);
  return (
    <AbsoluteFill style={{opacity: k}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <g fill="none" stroke={c} strokeWidth={7} strokeLinecap="round">
          <path d={`M${m} ${y0 + L} V${y0} H${m + L}`} />
          <path d={`M${1080 - m - L} ${y0} H${1080 - m} V${y0 + L}`} />
          <path d={`M${m} ${y1 - L} V${y1} H${m + L}`} />
          <path d={`M${1080 - m - L} ${y1} H${1080 - m} V${y1 - L}`} />
        </g>
        <g transform={`translate(540 1060) scale(${fs.toFixed(3)})`} fill="none" stroke={fb} strokeWidth={5}>
          <path d="M-70 -40 V-70 H-40 M40 -70 H70 V-40 M70 40 V70 H40 M-40 70 H-70 V40" />
        </g>
        <circle cx={1080 - m - 20} cy={y0 + 40} r={14} fill={E.bad} opacity={0.5 + 0.5 * Math.round((Math.sin(f / 4) + 1) / 2)} />
      </svg>
    </AbsoluteFill>
  );
};

/** Plan, helmet on, to camera: "Arre! That wasn't so difficult." — palms up, then a thumbs-up. */
const W_DIFFICULT = lWordOf(S, 'e3_p03_arre', 'DIFFICULT') - P03.from;
const PlanToCamera: React.FC<{f: number; dur: number}> = ({f, dur}) => {
  const push = ramp(f, 0, dur, (t) => t);
  const s = 7.2 * (1 + 0.05 * push);
  const mix = ramp(f, W_DIFFICULT - 2, W_DIFFICULT + 8, EASE.inOut);
  const lift = ramp(f, 0, 8, EASE.out);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <Place x={540} y={1900 + 260 + 30 * (1 - lift)} s={s}>
          <RiderFront look={LOOK.PLAN} frame={f} pose="thumbsUp" poseFrom="shrug" poseMix={mix} headTilt={-5 + 3 * mix} headPitch={-0.08} />
        </Place>
      </svg>
    </AbsoluteFill>
  );
};

/** White photo-print border that lands with the freeze. */
const PrintBorder: React.FC<{k: number}> = ({k}) =>
  k <= 0 ? null : <AbsoluteFill style={{border: `${Math.round(26 * k)}px solid #F4F1EA`, boxShadow: 'inset 0 0 0 3px rgba(0,0,0,0.12)'}} />;

export const S8Trail: React.FC = () => {
  const f = useSF(S);
  const SH = TRAIL_SHOTS;

  // G — the snap: flash → freeze (the end card takes over at 'end')
  if (f >= SH.snap) {
    const t = f - SH.snap;
    const sc = 1.035 - 0.035 * ramp(t, 0, 10, EASE.out);
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{transform: `scale(${sc.toFixed(4)})`}}>
          <TrailFreeze />
        </AbsoluteFill>
        <PrintBorder k={ramp(t, 2, 8, EASE.out)} />
        <Flash k={1 - ramp(t, 0, 9, EASE.out)} />
      </AbsoluteFill>
    );
  }

  // G — his viewfinder: the crew poses
  if (f >= SH.finder) {
    const z = 1.05 - 0.05 * ramp(f, SH.finder, SH.snap, EASE.out);
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{transform: `scale(${z.toFixed(4)})`}}>
          <PhotoSet f={f} />
        </AbsoluteFill>
        <Viewfinder f={f} at={SH.finder} lockAt={SH.snap - 8} />
      </AbsoluteFill>
    );
  }

  // F — Creator: "Hold that! One photo!"
  if (f >= SH.creator) {
    return (
      <AbsoluteFill>
        <Blurred>
          <CheerSet f={f} />
        </Blurred>
        <CaptainToCamera frame={f - SH.creator} duration={SH.finder - SH.creator} look={LOOK.CREATOR} pose="camera" variant="deadpan" background="transparent" tiltAt={6} push={0.06} />
      </AbsoluteFill>
    );
  }

  // E — the crew closes in, clapping
  if (f >= SH.cheer) {
    const k = ramp(f, SH.cheer, SH.cheer + 14, EASE.inOut);
    const z = 1.22 - 0.16 * k;
    return (
      <Cam s={z} fx={700 - 160 * k} fy={1200 + 60 * k}>
        <CheerSet f={f} />
      </Cam>
    );
  }

  // D — Same motorcycle (tight on the Classic) → Better rider (ease out to Plan + Captain)
  if (f >= SH.classic) {
    const k = ramp(f, W_BETTER - 4, W_BETTER + 12, EASE.inOut);
    const z = 1.5 - 0.3 * k + 0.04 * ramp(f, SH.classic, W_BETTER - 4);
    const fx = 300 + 360 * k;
    return (
      <Cam s={z} fx={fx} fy={1200} x={150 * (1 - k)}>
        <TrailEnd f={f}>
          <People f={f} list={DUO(f)} />
        </TrailEnd>
      </Cam>
    );
  }

  // C — Plan to camera
  if (f >= SH.toCam) {
    return (
      <AbsoluteFill>
        <Blurred>
          <TrailEnd f={f}>
            <People f={f} list={DUO(0)} />
          </TrailEnd>
        </Blurred>
        <PlanToCamera f={f - SH.toCam} dur={SH.classic - SH.toCam} />
      </AbsoluteFill>
    );
  }

  // B — side tracking shot, the stop
  if (f >= SH.side) return <SideRide f={f} />;

  // A — chase
  return <Chase f={f} />;
};

export const TRAIL_FREEZE_FRAME = FREEZE_F;
