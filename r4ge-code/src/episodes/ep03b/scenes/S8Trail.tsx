import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BIKE} from '../../../components/moto';
import {POSE_HEAD_TILT, seatedRelaxed} from '../../../components/moto/poses';
import {RiderFront, type ArmPose} from '../../../components/characters';
import {ConeSide} from '../../../components/env/ep03/Cones';
import {frontAnchors} from '../../../components/characters/RiderFront';
import type {Mood} from '../../../components/characters/looks';
import {RiderRear} from '../../../components/signals/RiderRear';
import {EASY_TRAIL, EasyTrail, TRAIL_ENTRANCE, TrailChase, TrailEntrance, type ChaseHazard, type TrailBump, type TrailHazard} from '../../../components/env/ep03';
import {E} from '../../../components/hud/ep03/common';
import {EASE, ramp} from '../../../lib/anim';
import {lWordOf} from '../timeline';
import {Blurred, Flash, LOOK, Place, bt, useSF, type Who} from './common';
import {CamAt, DustPuff, Over, camMix, camTo, camZoom, type CamP} from './a_helpers';
import {integrate, runAt} from './b_motion';
import {BrakeDust} from './b_rig';
import {ActRig, camIn, chasePt, kmhOf, stopRun, type ChaseView} from './c_helpers';

/**
 * 8. THE FIRST TRAIL (local frames; 'end' (362..) is covered by the end card).
 *  A  ride   callback: S1's exact stop at the broken edge, same framing. This time Plan rolls on, over
 *            the lip and into the dirt, the Captain ahead
 *  B  ride   rear chase: washboard and gravel; Plan steers round a pothole on the line the Captain took
 *  C  ride   side-on over a small hump, then a smooth stop on the music's downbeat (beat 'stop'), the
 *            Creator filming on foot; push in on Plan: "Arre!" (exclaim)
 *  D  p03    Plan to camera, the same framing as his "no" in S1: "…wasn't so difficult."
 *  E  c12    SAME MOTORCYCLE: tight on the dusty Classic; BETTER RIDER: eases out to Plan and the Captain
 *  F  cheer  the crew closes in, clapping
 *  G  k03    medium shot of the Creator: "Hold that!" (palms out) → camera up
 *  H  snap   his viewfinder on ONE PHOTO → flash → freeze (TrailFreeze = the end card's backdrop)
 */
const S = 'trail' as const;
const STOP = bt(S, 'stop');
const P03 = bt(S, 'p03_arre');
const C12 = bt(S, 'c12_better');
const CHEER = bt(S, 'cheer');
const K03 = bt(S, 'k03_hold');
const SNAP = bt(S, 'snap');
const W_THAT = lWordOf(S, 'e3_p03_arre', 'THAT');
const W_DIFF = lWordOf(S, 'e3_p03_arre', 'DIFFICULT');
const W_BETTER = lWordOf(S, 'e3_c12_better', 'BETTER');
const W_ONE = lWordOf(S, 'e3_k03_hold', 'ONE');

export const D8 = {
  chase: 33,
  side: 62,
  stop: STOP.from,
  arre: P03.from,
  toCam: W_THAT - 2,
  classic: C12.from - 5,
  better: W_BETTER,
  cheer: CHEER.from,
  creator: K03.from,
  finder: W_ONE + 6,
  lock: SNAP.from - 6,
  snap: SNAP.from + 1,
} as const;

/* ================================================================== A: the broken edge again */
const N = TRAIL_ENTRANCE;
const YN = N.laneY.near;
const YF = N.laneY.far;
const SN = N.scaleAt(YN);
const SF = N.scaleAt(YF);
const PLAN_STOP_X = N.stopRearX(BIKE.classic.frontX, YN); // where he refused to go on in S1
/** S1Hesitation's framing on the frame he stops at the edge */
const CAM_S1: CamP = {s: 1.22, fx: 300, fy: 1561, y: -70};
const inTab = integrate(0, 60, (i) => 8 + 8 * ramp(i, 0, 22, EASE.inOut));
/** frames the front / rear tyre drops off the broken tarmac */
const firstAt = (dx: number) => {
  let t = 0;
  while (t < 60 && PLAN_STOP_X - 14 + inTab.at(t) + dx < N.dirtX(YN)) t++;
  return t;
};
export const D8_EDGE = {front: firstAt(BIKE.classic.wheelbase * SN), rear: firstAt(0)};
const kick = (t: number) => (t < 0 ? 0 : Math.exp(-t / 4.5) * Math.sin(t * 0.75));
const Edge: React.FC<{f: number}> = ({f}) => {
  const x = PLAN_STOP_X - 14 + inTab.at(f);
  const v = 8 + 8 * ramp(f, 0, 22, EASE.inOut);
  const {front: tF, rear: tR} = D8_EDGE;
  const lip = N.dirtX(YN);
  const dive = 3.2 * kick(f - tF) - 2.2 * kick(f - tR);
  const capX = 330 + 15 * f;
  const c = camMix(CAM_S1, camTo(1.34, [x + 150, YN], [400, 1262]), ramp(f, 4, D8.chase + 8, EASE.inOut));
  return (
    <CamAt c={camIn(c)}>
      <TrailEntrance frame={f}>
        <ActRig who="CAPTAIN" x={capX} y={YF} s={SF} frame={f + 5} dist={15 * f} speed={9} pose={seatedRelaxed('ronin')} headTilt={POSE_HEAD_TILT.seatedRelaxed} act={{dust: 0.2}} />
        <ActRig who="PLAN" x={x} y={YN} s={SN} frame={f} dist={inTab.at(f)} dive={dive} speed={kmhOf(v, SN)} pose={seatedRelaxed('classic')} headTilt={POSE_HEAD_TILT.seatedRelaxed - 2} act={{mood: 'focused'}} />
        <DustPuff f={f} at={tF} x={lip} y={YN} s={SN * 0.8} />
        <DustPuff f={f} at={tR} x={lip} y={YN} s={SN * 0.9} />
      </TrailEntrance>
    </CamAt>
  );
};

/* ================================================================== B: rear chase, round the pothole */
const CH0 = 9300;
const V_CH = 11; // cm/frame ≈ 12 km/h
const CURVE = 0.6;
const HOLE = CH0 + 640;
const CH_HZ: ChaseHazard[] = [
  {d: HOLE, off: -22, kind: 'pothole', w: 74, seed: 4},
  {d: HOLE + 380, off: 84, kind: 'rocks', w: 90, seed: 7},
  {d: HOLE + 420, off: 0, kind: 'washboard', w: 200, seed: 2},
  {d: HOLE + 190, off: 92, kind: 'gravel', w: 150, seed: 6},
];
const chLine = (d: number) => -14 + 58 * ramp(d, HOLE - 230, HOLE - 50, EASE.inOut) - 130 * ramp(d, HOLE + 75, HOLE + 150, EASE.inOut);
const Chase: React.FC<{f: number}> = ({f}) => {
  const dist = CH0 + V_CH * (f - D8.chase);
  const v: ChaseView = {dist, curve: CURVE};
  const rider = (Z: number) => {
    const d = dist + Z;
    const bend = (chLine(d + 60) - 2 * chLine(d) + chLine(d - 60)) / 3600;
    return {...chasePt(v, d, chLine(d)), rot: Math.max(-4, Math.min(4, bend * 900))};
  };
  const lead = rider(780);
  const fol = rider(390);
  const c = camTo(1.5 + 0.05 * ramp(f, D8.chase, D8.side), [fol.x * 0.5 + 270, 880 + 135000 / 390], [500, 1262]);
  return (
    <CamAt c={camIn(c)}>
      <TrailChase frame={f} distance={dist} curve={CURVE} sway={0.35} rough={0.9} hazards={CH_HZ}>
        <Place x={lead.x} y={lead.y} s={lead.s} rot={lead.rot}>
          <RiderRear frame={f + 9} pose="grip" look={LOOK.CAPTAIN} bike="ronin" dust={0.4} />
        </Place>
        <Place x={fol.x} y={fol.y} s={fol.s} rot={fol.rot}>
          <RiderRear frame={f} pose="grip" look={LOOK.PLAN} bike="classic" patch={false} mood="focused" dust={0.6} />
        </Place>
      </TrailChase>
    </CamAt>
  );
};

/* ================================================================== C: side-on, the stop on the downbeat */
const T = EASY_TRAIL;
const PX = T.pxPerCm;
const FAR_DY = -30;
const FAR_S = 2.26;
const run = stopRun({t0: D8.side - 20, v0: 15, brakeAt: D8.stop - 21, stopAt: D8.stop, len: 160, diveCm: 4.4, rise: 12});
const REST = 6000; // world x of Plan's rear axle at rest
const REST_D = runAt(run, 9999).x;
const planWx = (f: number) => REST - REST_D + runAt(run, f).x;
const LEAD = 420;
const capRun = stopRun({t0: D8.side - 20, v0: 15, brakeAt: D8.stop - 27, stopAt: D8.stop - 5, len: 160, diveCm: 3.6, rise: 12});
const CAP_D = runAt(capRun, 9999).x;
const capWx = (f: number) => REST + LEAD - CAP_D + runAt(capRun, f).x;
const PARK = REST - 150; // scroll of the parked set
const HUMP: TrailBump[] = [{x: planWx(D8.side + 7) + BIKE.classic.wheelbase * PX, h: 6, w: 80}];
const SIDE_HZ: TrailHazard[] = [
  {x: PARK + 560, kind: 'gravel', off: 44, w: 190},
  {x: PARK + 60, kind: 'pothole', off: 42, w: 62},
  {x: PARK - 330, kind: 'washboard', w: 200},
  {x: PARK + 1010, kind: 'rocks', off: 48, w: 90},
  {x: PARK - 760, kind: 'rut', off: 40, w: 300},
];
const bikeAt = (wx: number, wb: number) => T.bikeOn(wx, wb, HUMP);

const SideRide: React.FC<{f: number}> = ({f}) => {
  const m = runAt(run, f);
  const cm = runAt(capRun, f);
  const wx = planWx(f);
  const cwx = capWx(f);
  const scroll = wx - 150;
  const pb = bikeAt(wx, BIKE.classic.wheelbase);
  const cb = bikeAt(cwx, BIKE.ronin.wheelbase);
  const push = ramp(f, D8.arre - 9, D8.arre + 6, EASE.inOut);
  const c = camMix(camTo(1.08, [540, 1300], [540, 1262]), camTo(1.95, [150 + 60 * PX, 1300], [470, 1262]), push);
  const foot = ramp(f, D8.stop + 2, D8.stop + 10, EASE.inOut);
  const nod = 8 * Math.sin(Math.PI * ramp(f, D8.arre, D8.arre + 10));
  return (
    <CamAt c={camIn(c)}>
      <EasyTrail frame={f} scroll={scroll} bumps={HUMP} hazards={SIDE_HZ}>
        <Place x={PARK + 890 - scroll} y={1236} s={2.06}>
          <PackCone />
          <RiderFront look={LOOK.CREATOR} frame={f} pose={f < D8.stop + 6 ? 'camera' : 'thumbsUp'} poseFrom="camera" poseMix={f < D8.stop + 6 ? 1 : ramp(f, D8.stop + 6, D8.stop + 14, EASE.inOut)} headTurn={-0.5} mood="happy" />
        </Place>
        <ActRig who="CAPTAIN" x={cwx - scroll} y={cb.y + FAR_DY} s={FAR_S} rot={cb.rot} frame={f + 5} dist={cm.x} dive={cm.dive} load={cm.load} speed={kmhOf(cm.v)} brake={cm.braking} pose={seatedRelaxed('ronin')} headTilt={POSE_HEAD_TILT.seatedRelaxed} farFoot={ramp(f, D8.stop - 3, D8.stop + 5, EASE.inOut)} act={{dust: 0.4}} dusty={0.5} />
        <BrakeDust f={f} wxAt={planWx} vAt={(t) => runAt(run, t).v} from={D8.side - 12} to={D8.stop} scroll={scroll} wheelbasePx={BIKE.classic.wheelbase * PX} y={T.baseY} amount={0.9} />
        <ActRig who="PLAN" x={wx - scroll} y={pb.y} s={PX} rot={pb.rot} frame={f} dist={m.x} dive={m.dive} load={m.load} speed={kmhOf(m.v)} brake={m.braking} pose={seatedRelaxed('classic')} headTilt={POSE_HEAD_TILT.seatedRelaxed - nod} farFoot={foot} act={{mood: f < D8.arre - 2 ? 'focused' : 'happy', dust: 0.8}} dusty={0.8} emote={{kind: 'exclaim', at: D8.arre, dur: 30, side: 1, size: 1.1}} />
      </EasyTrail>
    </CamAt>
  );
};

/* ================================================================== E–H: parked at the end of the trail */
type Stand = {who: Who; x: number; y: number; s: number; pose: ArmPose; from?: ArmPose; mix?: number; turn?: number; tilt?: number; mood?: Mood; pitch?: number; tic?: boolean};
const CLASSIC_X = 150;
const RONIN_X = CLASSIC_X + LEAD;
const TrailEnd: React.FC<{f: number; list: Stand[]}> = ({f, list}) => {
  const pb = bikeAt(PARK + CLASSIC_X, BIKE.classic.wheelbase);
  const cb = bikeAt(PARK + RONIN_X, BIKE.ronin.wheelbase);
  return (
    <EasyTrail frame={f} scroll={PARK} bumps={HUMP} hazards={SIDE_HZ}>
      <ActRig who="CAPTAIN" rider={false} x={RONIN_X} y={cb.y + FAR_DY} s={FAR_S} rot={cb.rot} frame={0} dist={CAP_D} headlight={false} dusty={0.5} />
      <ActRig who="PLAN" rider={false} x={CLASSIC_X} y={pb.y} s={PX} rot={pb.rot} frame={0} dist={REST_D} headlight={false} dusty={0.8} />
      {[...list]
        .sort((a, b) => a.y - b.y)
        .map((p) => (
          <Place key={p.who} x={p.x} y={p.y} s={p.s}>
            <RiderFront look={LOOK[p.who]} frame={f} pose={p.pose} poseFrom={p.from} poseMix={p.mix} headTurn={p.turn} headTilt={p.tilt} headPitch={p.pitch} mood={p.mood} tic={p.tic} />
          </Place>
        ))}
    </EasyTrail>
  );
};

const duo = (f: number): Stand[] => {
  const k = ramp(f, W_BETTER + 2, W_BETTER + 12, EASE.inOut);
  const nod = Math.sin(Math.PI * ramp(f, W_BETTER, W_BETTER + 14));
  return [
    {who: 'PLAN', x: 700, y: 1366, s: 2.55, pose: 'handsOnHips', turn: 0.35 * k, tilt: -3 * k, mood: 'proud'},
    {who: 'CAPTAIN', x: 925, y: 1372, s: 2.55, pose: 'thumbsUp', from: 'crossed', mix: k, turn: -0.4, pitch: 0.3 * nod},
  ];
};
/** the crew walks in from both sides, clapping */
const CREW: {who: Who; x: number; y: number; s: number; from: number}[] = [
  {who: 'NOMAD', x: 390, y: 1376, s: 2.55, from: -230},
  {who: 'LATIF', x: 130, y: 1420, s: 2.68, from: -230},
  {who: 'CHAPRII', x: 275, y: 1486, s: 2.86, from: -330},
];
const cheerList = (f: number): Stand[] => {
  const t = f - D8.cheer;
  return [
    {who: 'PLAN', x: 700, y: 1366, s: 2.55, pose: 'thumbsUp', from: 'handsOnHips', mix: ramp(t, 2, 10, EASE.inOut), tilt: -4, mood: 'happy'},
    {who: 'CAPTAIN', x: 925, y: 1372, s: 2.55, pose: 'clap', turn: -0.4},
    ...CREW.map((c, i): Stand => {
      const k = ramp(t, -6 + i * 2, 12 + i * 2, EASE.out);
      return {who: c.who, x: c.x + c.from * (1 - k), y: c.y - (k < 1 ? Math.abs(Math.sin(k * Math.PI * 3)) * 8 : 0), s: c.s, pose: 'clap', turn: 0.35, mood: 'happy'};
    }),
  ];
};
const Cheer: React.FC<{f: number}> = ({f}) => (
  <CamAt c={camIn(camMix(camTo(1.3, [700, 1366], [560, 1285]), camTo(1.09, [540, 1366], [540, 1300]), ramp(f, D8.cheer, D8.cheer + 13, EASE.inOut)))}>
    <TrailEnd f={f} list={cheerList(f)} />
  </CamAt>
);

/** The crew photo (the Creator's shot): everyone faces the lens in front of the two dusty bikes. */
const PHOTO: Stand[] = [
  {who: 'NOMAD', x: 372, y: 1376, s: 2.55, pose: 'thumbsUp', turn: 0.06, tilt: 3, tic: false},
  {who: 'CAPTAIN', x: 715, y: 1376, s: 2.55, pose: 'thumbsUp', turn: -0.06, tilt: -3, tic: false},
  {who: 'LATIF', x: 190, y: 1440, s: 2.75, pose: 'thumbsUp', turn: 0.1, tilt: -3, tic: false},
  {who: 'CHAPRII', x: 885, y: 1440, s: 2.75, pose: 'handsOnHips', turn: -0.1, tilt: 4, mood: 'proud', tic: false},
  {who: 'PLAN', x: 545, y: 1456, s: 2.85, pose: 'thumbsUp', turn: 0, tilt: -4, mood: 'happy', tic: false},
];
const FREEZE_F = 40;
const PhotoSet: React.FC<{f: number}> = ({f}) => (
  <CamAt c={camTo(1.15, [545, 1456], [540, 1410])}>
    <TrailEnd f={f} list={PHOTO} />
  </CamAt>
);

/** The crew photo freeze used behind the end card (and as the snap's frozen frame). */
export const TrailFreeze: React.FC = () => <PhotoSet f={FREEZE_F} />;
export const TRAIL_FREEZE_FRAME = FREEZE_F;

const Viewfinder: React.FC<{f: number}> = ({f}) => {
  const k = ramp(f, D8.finder, D8.finder + 4, EASE.out);
  const lock = f >= D8.lock;
  const c = 'rgba(255,255,255,0.92)';
  const fs = lock ? 1 : 1.3 - 0.3 * ramp(f, D8.finder, D8.lock, EASE.out);
  const [m, l, y0, y1] = [90, 110, 330, 1600];
  return (
    <Over>
      <g opacity={k} fill="none" strokeLinecap="round">
        <path d={`M${m} ${y0 + l} V${y0} H${m + l} M${1080 - m - l} ${y0} H${1080 - m} V${y0 + l} M${m} ${y1 - l} V${y1} H${m + l} M${1080 - m - l} ${y1} H${1080 - m} V${y1 - l}`} stroke={c} strokeWidth={7} />
        <g transform={`translate(540 960) scale(${fs.toFixed(3)})`} stroke={lock ? E.good : c} strokeWidth={6}>
          <path d="M-80 -46 V-80 H-46 M46 -80 H80 V-46 M80 46 V80 H46 M-46 80 H-80 V46" />
        </g>
        <circle cx={1080 - m - 30} cy={y0 + 44} r={14} fill={E.bad} />
      </g>
    </Over>
  );
};

/** Running gag: since Drill 02 the Creator carries THE cone, strapped to his backpack. Rider cm, drawn behind him. */
const PackCone: React.FC = () => (
  <g transform="translate(-19 -163) rotate(-11)">
    <ConeSide shadow={false} scale={0.9} />
  </g>
);

/* ================================================================== G: the Creator, medium shot */
const CreatorMedium: React.FC<{f: number}> = ({f}) => {
  const t = f - D8.creator;
  const s = 8.6 * (1 + 0.05 * ramp(t, 0, D8.finder - D8.creator, (u) => u));
  const head = frontAnchors(LOOK.CREATOR).head;
  const up = ramp(f, W_ONE - 9, W_ONE, EASE.inOut);
  const hop = t < 6 ? 14 * (1 - ramp(t, 0, 6, EASE.out)) : 0;
  return (
    <AbsoluteFill>
      <Blurred blur={9} dim={0.12}>
        <CamAt c={camIn(camZoom(camTo(1.2, [540, 1366], [300, 1300]), 1.1))}>
          <EasyTrail frame={f} scroll={PARK + 900} hazards={SIDE_HZ} />
        </CamAt>
      </Blurred>
      <Over>
        <g transform={`translate(${(540 - head[0] * s).toFixed(1)} ${(640 - head[1] * s + hop).toFixed(1)}) scale(${s.toFixed(3)})`}>
          <PackCone />
          <RiderFront look={LOOK.CREATOR} frame={t} pose={up > 0 ? 'camera' : 'wave'} poseFrom="wave" poseMix={up > 0 ? up : 1} mood="happy" headTilt={-4 * (1 - up)} tic={false} emote={{kind: 'exclaim', at: 1, dur: 24, side: 0, size: 0.9}} />
        </g>
      </Over>
    </AbsoluteFill>
  );
};

export const S8Trail: React.FC = () => {
  const f = useSF(S);
  if (f >= D8.snap) {
    const t = f - D8.snap;
    const b = ramp(t, 2, 8, EASE.out) * (1 - ramp(f, SNAP.from + SNAP.len - 5, SNAP.from + SNAP.len));
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{transform: `scale(${(1.035 - 0.035 * ramp(t, 0, 10, EASE.out)).toFixed(4)})`}}>
          <TrailFreeze />
        </AbsoluteFill>
        {b > 0 && <AbsoluteFill style={{border: `${Math.round(26 * b)}px solid #F4F1EA`}} />}
        <Flash k={1 - ramp(t, 0, 9, EASE.out)} />
      </AbsoluteFill>
    );
  }
  if (f >= D8.finder)
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{transform: `scale(${(1.08 - 0.045 * ramp(f, D8.finder, D8.snap, EASE.out)).toFixed(4)})`}}>
          <PhotoSet f={f} />
        </AbsoluteFill>
        <Viewfinder f={f} />
      </AbsoluteFill>
    );
  if (f >= D8.creator) return <CreatorMedium f={f} />;
  if (f >= D8.cheer) return <Cheer f={f} />;
  if (f >= D8.classic) {
    const tight = camTo(1.95 + 0.08 * ramp(f, D8.classic, W_BETTER), [CLASSIC_X + 70 * PX, 1300], [540, 1240]);
    const c = camMix(tight, camTo(1.42, [800, 1366], [600, 1290]), ramp(f, W_BETTER - 6, W_BETTER + 8, EASE.inOut));
    return (
      <CamAt c={camIn(c)}>
        <TrailEnd f={f} list={duo(f)} />
      </CamAt>
    );
  }
  if (f >= D8.toCam) {
    const t = f - D8.toCam;
    const s = 9.7 * (1 + 0.06 * ramp(f, D8.toCam, D8.classic, (u) => u));
    const head = frontAnchors(LOOK.PLAN).head;
    return (
      <AbsoluteFill>
        <Blurred blur={12} dim={0.18}>
          <CamAt c={camTo(1.15, [540, 1300], [540, 1262])}>
            <TrailEnd f={f} list={[]} />
          </CamAt>
        </Blurred>
        <Over>
          <g transform={`translate(${(540 - head[0] * s).toFixed(1)} ${(640 - head[1] * s).toFixed(1)}) scale(${s.toFixed(3)})`}>
            <RiderFront look={LOOK.PLAN} frame={t} pose="thumbsUp" poseFrom="shrug" poseMix={ramp(f, W_DIFF - 4, W_DIFF + 5, EASE.inOut)} headTilt={-5 + 9 * ramp(f, W_DIFF - 2, W_DIFF + 8, EASE.inOut)} headPitch={0.22 * Math.sin(Math.PI * ramp(f, W_DIFF + 4, W_DIFF + 18))} mood="happy" tic={false} />
          </g>
        </Over>
      </AbsoluteFill>
    );
  }
  if (f >= D8.side) return <SideRide f={f} />;
  if (f >= D8.chase) return <Chase f={f} />;
  return <Edge f={f} />;
};
