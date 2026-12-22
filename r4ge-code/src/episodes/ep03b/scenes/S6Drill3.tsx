import React, {useId} from 'react';
import {AbsoluteFill} from 'remotion';
import {RiderFront} from '../../../components/characters';
import {Emote} from '../../../components/characters/v3/Emote';
import {POSE_HEAD_TILT, seatedRelaxed} from '../../../components/moto/poses';
import {PracticeLane, type LaneMarkers} from '../../../components/env/ep03/PracticeLane';
import {DrillCard} from '../../../components/hud/ep03/DrillCard';
import {E, VerdictMark, popK} from '../../../components/hud/ep03/common';
import {EASE, ramp, shake} from '../../../lib/anim';
import {lWordOf} from '../timeline';
import {BIKE_OF, Cam, LOOK, Place, bt, useSF} from './common';
import {brakeRun, runAt, type BrakeRun} from './b_motion';
import {Pebbles, Tufts} from '../../../components/env/kit2';
import {BrakeDust, GhostFilter, L, LaneRigNode, PX, RigBike, camPt, contactPx, frontPx, kmh, laneCam, mixCam, rigPt, type CamSpec} from './b_rig';
import {Inset, LeverArt, PedalArt, TyreArt} from './b_insets';

/**
 * 6. DRILL 03 — CONTROLLED BRAKING, rebuilt side-on (local frames, 374 f)
 *
 *  A  c09_drill3  the Captain rolls in on the worn tarmac strip; DRILL 03 slab over the first second.
 *     BOTH BRAKES  two round insets pop over the bike: right hand → front lever, right boot → rear
 *                  pedal; fingers and toe cover the controls
 *     SQUEEZE      lever and pedal come in together and progressively (both ring gauges rise as one);
 *                  the forks dip, the brake light is on, he slows on an eased curve and stops with the
 *                  front tyre in the box; the fork settles back; ✓ on the stop itself
 *     DON'T GRAB   aside, insets only: the lever snaps, a tyre locks and leaves a short streak, ✗
 *  B  demo         push in on the clean stop: BOTH BRAKES. ✓ (left boot down, right foot still on the brake)
 *  C  p06          Plan at the dirt lane's start line, looking down it: "Same on dirt?"
 *  D  c09_room     split screen, one lane above the other (tarmac / dirt): two paper-ghost bikes brake
 *                  at the SAME marker; the dirt one rolls further (MORE ROOM bracket on "GRIPS LESS");
 *                  on "BRAKE EARLIER" the dirt marker and its run slide back: both stop on the line ✓
 *  E  …room/dirt   Plan does it for real on dirt: brakes at the earlier marker, nose dips, a little
 *                  dust, stops IN the box; only then the ✓ and BRAKE EARLIER ON DIRT.
 */
const S = 'drill3' as const;
const W3 = (w: string) => lWordOf(S, 'e3_c09_drill3', w);
const WR = (w: string) => lWordOf(S, 'e3_c09_room', w);
export const D3 = {
  c09: bt(S, 'c09_drill3'),
  both: W3('BOTH'),
  brakes: W3('BRAKES'),
  squeeze: W3('SQUEEZE'),
  dont: W3('DON'),
  grab: W3('GRAB'),
  demo: bt(S, 'demo'),
  p06: bt(S, 'p06_dirt'),
  room: bt(S, 'c09_room'),
  grips: WR('GRIPS'),
  less: WR('LESS'),
  brake: WR('BRAKE'),
  earlier: WR('EARLIER'),
  give: WR('GIVE'),
  roomW: WR('ROOM'),
  dirt: bt(S, 'dirt'),
  end: bt(S, 'dirt').from + bt(S, 'dirt').len,
};

/* ============================================================================================
 * A + B: the Captain's stop
 * ========================================================================================== */
const CAP = 'ronin' as const;
const CAP_POSE = seatedRelaxed(CAP);
/** the squeeze starts just ahead of the word, so the dive is building while he says it */
const CAP_BRAKE = D3.squeeze - 4;
const capRun: BrakeRun = brakeRun({t0: -30, v0: 16, brakeAt: CAP_BRAKE, rise: 18, dist: 280, len: 260, diveCm: 5.6});
const CAP_STOP = capRun.stopAt;
const CAP_SF = 3200; // world x of the front tyre's leading edge at rest
const CAP_REST = runAt(capRun, 9999).x;
const capWx = (f: number) => CAP_SF - frontPx(CAP) - CAP_REST + runAt(capRun, f).x;
const CAP_BOX: [number, number] = [CAP_SF - 150, CAP_SF + 92];
/** brake point: where the front tyre is when the squeeze starts */
const CAP_BM = capWx(CAP_BRAKE) + contactPx(CAP);
const CAP_MARKS: LaneMarkers = {brakeZone: [CAP_BM, CAP_BOX[0]], stopBox: CAP_BOX};

const INSETS_AT = D3.both; // both insets pop on "BOTH"
const COVER_AT = D3.both + 5; // fingers / toe move onto the controls
const INSETS_OUT = D3.dont - 3;
const GRAB_IN = D3.dont; // the ✗ aside
const SNAP_AT = D3.grab - 1; // the lever snaps
const GRAB_X = D3.grab + 4; // ✗ lands
const GRAB_OUT = D3.demo.from - 3;
const TAKE1_AT = D3.demo.from + 4; // BOTH BRAKES.
const P06_IN = D3.demo.from + D3.demo.len; // cut to Plan

/** screen x (inside the lane svg, before the camera) of the Captain's rear axle */
const capBx = (f: number) => 322 - 46 * ramp(f, CAP_BRAKE, CAP_STOP + 4, EASE.inOut);
const capCam = (f: number): CamSpec => {
  const a = laneCam(1.12 + 0.13 * ramp(f, 20, CAP_STOP, EASE.inOut), 540);
  const b = laneCam(1.42, 470, 1262);
  return mixCam(a, b, ramp(f, D3.demo.from - 2, D3.demo.from + 22, EASE.inOut));
};

const Tag: React.FC<{x: number; y: number; text: string; rc: string; k: number; color?: string; size?: number}> = ({x, y, text, rc, k, color = '#F4F1EA', size = 34}) => {
  if (k <= 0.01) return null;
  const w = text.length * size * 0.68 + 36;
  return (
    <g transform={`translate(${x} ${y}) scale(${k.toFixed(3)})`} opacity={Math.min(1, k)}>
      <rect x={-w / 2} y={-size * 0.78} width={w} height={size * 1.56} rx={size * 0.5} fill="rgba(22,21,22,0.9)" />
      <text data-rc={rc} x={0} y={size * 0.35} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={size} letterSpacing="0.04em" fill={color}>
        {text}
      </text>
    </g>
  );
};

const ShotCaptain: React.FC<{f: number}> = ({f}) => {
  const m = runAt(capRun, f);
  const wx = capWx(f);
  const bx = capBx(f);
  const scroll = wx - bx;
  const c = capCam(f);
  const stopped = f >= CAP_STOP;
  const foot = ramp(f, CAP_STOP + 3, CAP_STOP + 12, EASE.inOut);
  // --- insets (frame px)
  const hand = camPt(c, rigPt(CAP, bx, L.laneY, PX, [CAP_POSE.hand[0] + 2, CAP_POSE.hand[1] + 1], m.dive));
  const toe = camPt(c, rigPt(CAP, bx, L.laneY, PX, [64, -31], m.dive));
  const inK = (at: number) => popK(f, at, 9) * (1 - ramp(f, INSETS_OUT, INSETS_OUT + 5, EASE.in));
  const reach = ramp(f, COVER_AT, COVER_AT + 9, EASE.inOut);
  const reachFoot = ramp(f, COVER_AT + 3, COVER_AT + 12, EASE.inOut);
  const gauge = m.p;
  const sq = Math.min(1, m.p / 0.78);
  // --- the ✗ aside
  const grabK = popK(f, GRAB_IN, 9) * (1 - ramp(f, GRAB_OUT, GRAB_OUT + 5, EASE.in));
  const leverK = popK(f, GRAB_IN + 2, 9) * (1 - ramp(f, GRAB_OUT, GRAB_OUT + 5, EASE.in));
  const snap = ramp(f, SNAP_AT, SNAP_AT + 2, (x) => x);
  const locked = f >= SNAP_AT + 1;
  const ROLLV = 11;
  const rollT = Math.min(f, SNAP_AT + 1) - GRAB_IN;
  const slideT = Math.max(0, f - (SNAP_AT + 1));
  const slide = 62 * (1 - Math.exp(-slideT / 4.2));
  const sh = shake(f, SNAP_AT + 1, 7, 3, 5);
  const dim = 0.22 * Math.min(1, grabK);
  // --- ✓ on the stop itself
  const okK = popK(f, CAP_STOP + 1, 9) * (1 - ramp(f, GRAB_IN - 2, GRAB_IN + 3, EASE.in));
  const ok = camPt(c, [bx + frontPx(CAP) + 26, L.laneY - 150]);
  return (
    <AbsoluteFill>
      <Cam {...c}>
        <PracticeLane frame={f} surface="paved" scroll={scroll} markers={CAP_MARKS} cones={[{x: CAP_BOX[1] + 70, row: 'far'}]}>
          <BrakePole x={L.toScreen(CAP_BM, scroll, L.laneTop + 8).x} y={L.laneTop + 8} h={170} />
          <LaneRigNode f={f} b={{who: 'CAPTAIN', x: bx, dist: m.x, dive: m.dive, load: m.load, speed: kmh(m.v), pose: CAP_POSE, headTilt: POSE_HEAD_TILT.seatedRelaxed, brake: m.braking, farFoot: foot}} />
        </PracticeLane>
      </Cam>
      {dim > 0 && <AbsoluteFill style={{background: `rgba(13,13,13,${dim.toFixed(3)})`}} />}
      <AbsoluteFill>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          {/* BOTH BRAKES: rear pedal (left) + front lever (right), ring gauges rise together */}
          <Inset cx={262} cy={566} r={138} k={inK(INSETS_AT + 3)} anchor={toe} gauge={gauge}>
            <PedalArt look={LOOK.CAPTAIN} reach={reachFoot} press={sq} />
          </Inset>
          <Inset cx={806} cy={566} r={138} k={inK(INSETS_AT)} anchor={hand} gauge={gauge}>
            <LeverArt look={LOOK.CAPTAIN} reach={reach} squeeze={sq} />
          </Inset>
          <Tag x={262} y={366} text="REAR" rc="d3-rear" k={inK(INSETS_AT + 7)} />
          <Tag x={806} y={366} text="FRONT" rc="d3-front" k={inK(INSETS_AT + 4)} />
          <VerdictMark x={ok[0]} y={ok[1]} r={62} kind="good" k={okK} />
          {/* DON'T GRAB: the lever snaps → the tyre locks and skids a short streak */}
          <Inset cx={618} cy={548} r={196} k={grabK} gauge={snap} gaugeColor={E.bad} dx={sh.x} dy={sh.y}>
            <TyreArt roll={ROLLV * rollT} ground={ROLLV * rollT + slide} clamp={snap} />
          </Inset>
          <Inset cx={232} cy={420} r={112} k={leverK} gauge={snap} gaugeColor={E.bad} dx={sh.x * 0.6} dy={sh.y * 0.6}>
            <LeverArt look={LOOK.CAPTAIN} reach={1} squeeze={snap} hot={locked} />
          </Inset>
          <VerdictMark x={790} y={716} r={66} kind="bad" k={popK(f, GRAB_X, 9) * (grabK > 0.5 ? 1 : 0)} />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ============================================================================================
 * C: "Same on dirt?"
 * ========================================================================================== */
const PLAN = 'classic' as const;
const PLAN_POSE = seatedRelaxed(PLAN);
const P06_START = 1400; // world x of the lime start line
const ShotAsk: React.FC<{f: number}> = ({f}) => {
  const t = f - P06_IN;
  const bx = 250;
  const wx = P06_START - frontPx(PLAN) - 16;
  const scroll = wx - bx;
  const c = laneCam(1.2 + 0.1 * ramp(t, 0, 40, EASE.out), 330);
  // he looks down the lane, then tips his head: a question
  const look = ramp(t, 2, 12, EASE.inOut);
  const tilt = -3 - 5 * look + 4 * ramp(f, D3.p06.from + 12, D3.p06.from + 22, EASE.inOut);
  const cap = L.toScreen(P06_START + 236, scroll, L.laneTop - 34);
  return (
    <Cam {...c}>
      <PracticeLane frame={f} surface="dirt" scroll={scroll} markers={{start: P06_START, stopBox: [P06_START + 900, P06_START + 1140]}} cones={[{x: P06_START + 560, row: 'far'}]}>
        <Place x={cap.x} y={cap.y} s={cap.s}>
          <RiderFront look={LOOK.CAPTAIN} frame={f} pose="crossed" headTurn={-0.45} headTilt={-4 * ramp(f, D3.p06.from + 18, D3.p06.from + 28, EASE.inOut)} />
        </Place>
        <LaneRigNode f={f} b={{who: 'PLAN', x: bx, dist: 0, pose: PLAN_POSE, headTilt: tilt, farFoot: 1}}>
          <Emote kind="question" frame={f} at={D3.p06.from + 2} dur={30} x={PLAN_POSE.head[0] + 6} y={PLAN_POSE.head[1] - 19} side={1} size={1.35} />
        </LaneRigNode>
      </PracticeLane>
    </Cam>
  );
};

/* ============================================================================================
 * D: one lane above the other
 * ========================================================================================== */
const STACK_IN = D3.p06.from + D3.p06.len + 3;
const REAL_IN = D3.give - 5;
const PS = 1.05; // panel scale
const TOP_LANE = 610; // frame y of the tarmac lane's tyre line
const BOT_LANE = 1160; // frame y of the dirt lane's tyre line
const SPLIT_Y = 716;
const STOP_X = 800; // frame x of the line both should stop on (front tyre's leading edge)
const D_TAR = 232; // frame px from the brake marker to the stop on tarmac
const GAP = 142; // extra frame px the dirt run needs
const V_GHOST = 22; // frame px / frame
const G_BRAKE = STACK_IN + 8;
const ghostRun = (dist: number) => brakeRun({t0: STACK_IN - 4, v0: V_GHOST / PS, brakeAt: G_BRAKE, rise: 12, dist: dist / PS, len: 120, diveCm: 4.2});
const runTar = ghostRun(D_TAR);
const runDirt = ghostRun(D_TAR + GAP);
const BM_X = STOP_X - D_TAR; // shared brake marker (front tyre's leading edge when the squeeze starts)
const SLIDE_AT = Math.max(runDirt.stopAt + 4, D3.earlier + 1);
const SLIDE_END = SLIDE_AT + 12;
const BOTH_OK = SLIDE_END + 1;
/** frame x of a ghost's front tyre leading edge */
const ghostFront = (r: BrakeRun, f: number) => BM_X + (runAt(r, f).x - runAt(r, G_BRAKE).x) * PS;
const slideK = (f: number) => ramp(f, SLIDE_AT, SLIDE_END, EASE.inOut);

/** A lane strip of the real set inside a frame band: set point (x, laneY) → frame (540 + (x − 540)·PS, laneTo). */
const Panel: React.FC<{top: number; height: number; laneTo: number; children: React.ReactNode}> = ({top, height, laneTo, children}) => (
  <div style={{position: 'absolute', left: 0, top, width: 1080, height, overflow: 'hidden', background: '#B08656'}}>
    <div style={{position: 'absolute', left: 0, top: -top, width: 1080, height: 1920, transformOrigin: `540px ${L.laneY}px`, transform: `translate(0px, ${laneTo - L.laneY}px) scale(${PS})`}}>{children}</div>
  </div>
);
/** set x (inside a panel's lane svg) of a frame x */
const setX = (x: number) => 540 + (x - 540) / PS;

const Ghost: React.FC<{f: number; front: number; r: BrakeRun; extraDist?: number; fid: string}> = ({f, front, r, extraDist = 0, fid}) => {
  const m = runAt(r, f);
  const x = setX(front) - frontPx(PLAN);
  const tail = rigPt(PLAN, x, L.laneY, PX, [-42, -61.6], m.dive);
  return (
    <g>
      <g filter={`url(#${fid})`}>
        <Place x={x} y={L.laneY} s={PX}>
          <RigBike variant={PLAN} livery={BIKE_OF.PLAN.livery} look={LOOK.PLAN} frame={f} distCm={(m.x + extraDist) / PX} dive={m.dive} load={m.load} speed={kmh(m.v)} pose={PLAN_POSE} headTilt={POSE_HEAD_TILT.seatedRelaxed} headlight={false} />
        </Place>
      </g>
      {m.braking && (
        <g>
          <circle cx={tail[0]} cy={tail[1]} r={26} fill={E.bad} opacity={0.35} style={{filter: 'blur(6px)'}} />
          <circle cx={tail[0]} cy={tail[1]} r={9} fill="#FF4A3A" stroke="#161516" strokeWidth={2} />
        </g>
      )}
    </g>
  );
};

/** Orange brake-point pole with a pennant (frame px). */
const BrakePole: React.FC<{x: number; y: number; h?: number; k?: number; ghost?: boolean}> = ({x, y, h = 232, k = 1, ghost = false}) => (
  <g opacity={ghost ? 0.4 : 1} transform={`translate(${x.toFixed(1)} ${y})`}>
    <ellipse rx={16} ry={5} fill="#0D0D0D" opacity={0.25} />
    <line x1={0} y1={0} x2={0} y2={-h * k} stroke="#161516" strokeWidth={11} strokeLinecap="round" strokeDasharray={ghost ? '14 12' : undefined} />
    <line x1={0} y1={0} x2={0} y2={-h * k} stroke={E.cone} strokeWidth={6} strokeLinecap="round" strokeDasharray={ghost ? '14 12' : undefined} />
    {!ghost && k > 0.9 && <path d={`M 0 ${-h} L 62 ${-h + 19} L 0 ${-h + 38} Z`} fill={E.cone} stroke="#161516" strokeWidth={4} strokeLinejoin="round" />}
  </g>
);

const ShotStack: React.FC<{f: number}> = ({f}) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const fid = `${uid}gh`;
  const sk = slideK(f);
  const shift = -GAP * sk;
  const tarFront = ghostFront(runTar, f);
  const dirtFront = ghostFront(runDirt, f) + shift;
  const bmDirt = BM_X + shift;
  const poleK = ramp(f, STACK_IN, STACK_IN + 6, EASE.out);
  // MORE ROOM: the bracket grows with the dirt bike's front tyre once it has passed the line
  const over = Math.max(0, ghostFront(runDirt, f) - STOP_X);
  const brK = (over > 2 ? 1 : 0) * (1 - ramp(f, SLIDE_AT - 2, SLIDE_AT + 4, EASE.in));
  const roomAt = Math.max(runTar.stopAt + 6, D3.less - 2);
  const roomK = popK(f, roomAt, 8) * (1 - ramp(f, SLIDE_AT - 2, SLIDE_AT + 3, EASE.in));
  // when the marker slides back the same bracket reappears BEFORE the brake point: room moved to the front
  const earlyK = ramp(f, SLIDE_AT + 2, SLIDE_END, EASE.out);
  const dirtWx = (t: number) => setX(ghostFront(runDirt, t)) - frontPx(PLAN);
  return (
    <AbsoluteFill style={{background: '#161516'}}>
      <Panel top={0} height={SPLIT_Y - 7} laneTo={TOP_LANE}>
        <PracticeLane frame={f} surface="paved" scroll={5200} markers={{stopBox: [5200 + setX(STOP_X) - 150, 5200 + setX(STOP_X) + 92]}}>
          <defs>
            <GhostFilter id={fid} />
          </defs>
          <Ghost f={f} front={tarFront} r={runTar} fid={fid} />
        </PracticeLane>
      </Panel>
      <Panel top={SPLIT_Y + 7} height={1920 - SPLIT_Y - 7} laneTo={BOT_LANE}>
        <PracticeLane frame={f} surface="dirt" scroll={9100} markers={{stopBox: [9100 + setX(STOP_X) - 150, 9100 + setX(STOP_X) + 92]}}>
          <BrakeDust f={f} wxAt={(t) => dirtWx(t) + 9100} vAt={(t) => runAt(runDirt, t).v} from={G_BRAKE + 4} to={runDirt.stopAt} scroll={9100} wheelbasePx={contactPx(PLAN)} amount={1.3} />
          <Ghost f={f} front={dirtFront} r={runDirt} extraDist={shift / PS} fid={fid} />
        </PracticeLane>
      </Panel>
      <AbsoluteFill>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          {/* the lane set is shorter than this panel: carry its dirt down to the frame's bottom edge */}
          <defs>
            <linearGradient id={`${uid}gnd`} gradientUnits="userSpaceOnUse" x1="0" y1="1610" x2="0" y2="1920">
              <stop offset="0" stopColor="#D2A979" stopOpacity="0" />
              <stop offset="0.22" stopColor="#D2A979" stopOpacity="1" />
              <stop offset="1" stopColor="#BE9364" stopOpacity="1" />
            </linearGradient>
          </defs>
          <rect x={0} y={1610} width={1080} height={310} fill={`url(#${uid}gnd)`} />
          <Pebbles y0={1650} y1={1900} n={52} seed={31} light="#EBD3AC" dark="#94714A" s0={1.6} s1={6} />
          <Tufts y={1932} n={13} seed={12} h={64} color="#6F9A4C" hi="#A5C77C" />
          {/* divider */}
          <rect x={0} y={SPLIT_Y - 7} width={1080} height={14} fill="#161516" />
          <rect x={0} y={SPLIT_Y - 1.5} width={1080} height={3} fill="#F4F1EA" opacity={0.5} />
          {/* the line both should stop on */}
          {[TOP_LANE, BOT_LANE].map((y) => (
            <g key={y}>
              <line x1={STOP_X} y1={y + 24} x2={STOP_X} y2={y - 250} stroke="#161516" strokeWidth={10} strokeDasharray="18 14" opacity={0.5} />
              <line x1={STOP_X} y1={y + 24} x2={STOP_X} y2={y - 250} stroke="#F4F1EA" strokeWidth={5} strokeDasharray="18 14" />
            </g>
          ))}
          {/* brake markers: same point on both lanes… */}
          <BrakePole x={BM_X} y={TOP_LANE + 30} k={poleK} />
          {sk > 0.02 && <BrakePole x={BM_X} y={BOT_LANE + 30} ghost />}
          <BrakePole x={bmDirt} y={BOT_LANE + 30} k={poleK} />
          <Tag x={BM_X} y={TOP_LANE + 64} text="BRAKE" rc="d3-brake-top" k={ramp(f, STACK_IN + 3, STACK_IN + 9, EASE.out)} color={E.cone} size={32} />
          <Tag x={bmDirt} y={BOT_LANE + 92} text="BRAKE" rc="d3-brake-dirt" k={ramp(f, STACK_IN + 3, STACK_IN + 9, EASE.out)} color={E.cone} size={32} />
          {/* …the dirt run needs more room */}
          {brK > 0 && (
            <g opacity={brK}>
              <path d={`M ${STOP_X} ${BOT_LANE + 30} L ${STOP_X} ${BOT_LANE + 54} L ${STOP_X + over} ${BOT_LANE + 54} L ${STOP_X + over} ${BOT_LANE + 30}`} fill="none" stroke="#161516" strokeWidth={13} strokeLinejoin="round" strokeLinecap="round" />
              <path d={`M ${STOP_X} ${BOT_LANE + 30} L ${STOP_X} ${BOT_LANE + 54} L ${STOP_X + over} ${BOT_LANE + 54} L ${STOP_X + over} ${BOT_LANE + 30}`} fill="none" stroke={E.bad} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
            </g>
          )}
          <Tag x={STOP_X + GAP / 2 - 30} y={BOT_LANE + 98} text="MORE ROOM" rc="d3-room" k={roomK} size={38} />
          {earlyK > 0 && (
            <g opacity={earlyK}>
              <path d={`M ${BM_X} ${BOT_LANE + 30} L ${BM_X} ${BOT_LANE + 54} L ${bmDirt} ${BOT_LANE + 54} L ${bmDirt} ${BOT_LANE + 30}`} fill="none" stroke="#161516" strokeWidth={13} strokeLinejoin="round" strokeLinecap="round" />
              <path d={`M ${BM_X} ${BOT_LANE + 30} L ${BM_X} ${BOT_LANE + 54} L ${bmDirt} ${BOT_LANE + 54} L ${bmDirt} ${BOT_LANE + 30}`} fill="none" stroke={E.good} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
              <path d={`M ${BM_X - 16} ${BOT_LANE - 120} L ${bmDirt + 34} ${BOT_LANE - 120} m 22 -18 l -24 18 l 24 18`} fill="none" stroke="#161516" strokeWidth={13} strokeLinejoin="round" strokeLinecap="round" />
              <path d={`M ${BM_X - 16} ${BOT_LANE - 120} L ${bmDirt + 34} ${BOT_LANE - 120} m 22 -18 l -24 18 l 24 18`} fill="none" stroke={E.cone} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
            </g>
          )}
          {/* lane names */}
          <Tag x={900} y={176} text="TARMAC" rc="d3-tarmac" k={ramp(f, STACK_IN, STACK_IN + 6, EASE.out)} size={30} />
          <Tag x={938} y={SPLIT_Y + 56} text="DIRT" rc="d3-dirt" k={ramp(f, STACK_IN, STACK_IN + 6, EASE.out)} size={30} />
          <VerdictMark x={STOP_X + 96} y={TOP_LANE - 130} r={46} kind="good" k={popK(f, runTar.stopAt + 1, 9)} />
          <VerdictMark x={STOP_X + 96} y={BOT_LANE - 130} r={46} kind="good" k={popK(f, BOTH_OK, 9)} />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ============================================================================================
 * E: Plan, for real, on dirt
 * ========================================================================================== */
const REAL_BRAKE = REAL_IN + 13;
const planRun: BrakeRun = brakeRun({t0: REAL_IN - 20, v0: 14, brakeAt: REAL_BRAKE, rise: 18, dist: 300, len: 200, diveCm: 5});
const PLAN_STOP = planRun.stopAt;
const PLAN_SF = 7600;
const PLAN_REST = runAt(planRun, 9999).x;
const planWx = (f: number) => PLAN_SF - frontPx(PLAN) - PLAN_REST + runAt(planRun, f).x;
const PLAN_BOX: [number, number] = [PLAN_SF - 150, PLAN_SF + 92];
const PLAN_BM = planWx(REAL_BRAKE) + contactPx(PLAN);
/** where the tarmac marker would have been: too late for dirt */
const LATE_BM = PLAN_BM + GAP / PS * 0.9;
const TAKE2_AT = PLAN_STOP + 3;
const planBx = (f: number) => 300 - 40 * ramp(f, REAL_BRAKE, PLAN_STOP + 4, EASE.inOut);
const planCam = (f: number): CamSpec => {
  const a = laneCam(1.1 + 0.12 * ramp(f, REAL_IN, PLAN_STOP, EASE.inOut), 540);
  const b = laneCam(1.34, 500, 1264);
  return mixCam(a, b, ramp(f, PLAN_STOP + 2, D3.end, EASE.inOut));
};

const ShotReal: React.FC<{f: number}> = ({f}) => {
  const m = runAt(planRun, f);
  const wx = planWx(f);
  const bx = planBx(f);
  const scroll = wx - bx;
  const c = planCam(f);
  const foot = ramp(f, PLAN_STOP + 3, PLAN_STOP + 12, EASE.inOut);
  const cap = L.toScreen(PLAN_SF + 150, scroll, L.laneTop - 34);
  const pole = (x: number) => L.toScreen(x, scroll, L.laneTop + 8);
  const p1 = pole(PLAN_BM);
  const p2 = pole(LATE_BM);
  const ok = camPt(c, [bx + frontPx(PLAN) + 30, L.laneY - 150]);
  const nod = 5 * Math.sin(Math.PI * ramp(f, PLAN_STOP + 8, PLAN_STOP + 22, (x) => x));
  return (
    <AbsoluteFill>
      <Cam {...c}>
        <PracticeLane frame={f} surface="dirt" scroll={scroll} markers={{brakeZone: [PLAN_BM, PLAN_BOX[0]], stopBox: PLAN_BOX}} cones={[]}>
          {/* the earlier brake point (orange pole, as in the comparison) and where the tarmac one was */}
          <g transform={`translate(${p2.x} 0)`}>
            <BrakePole x={0} y={p2.y} h={150} ghost />
          </g>
          <BrakePole x={p1.x} y={p1.y} h={170} />
          <Place x={cap.x} y={cap.y} s={cap.s}>
            <RiderFront look={LOOK.CAPTAIN} frame={f} pose={f > PLAN_STOP + 6 ? 'thumbsUp' : 'crossed'} poseFrom="crossed" poseMix={ramp(f, PLAN_STOP + 6, PLAN_STOP + 14, EASE.inOut)} headTurn={-0.4} />
          </Place>
          <BrakeDust f={f} wxAt={planWx} vAt={(t) => runAt(planRun, t).v} from={REAL_BRAKE + 5} to={PLAN_STOP} scroll={scroll} wheelbasePx={contactPx(PLAN)} />
          <LaneRigNode f={f} b={{who: 'PLAN', x: bx, dist: m.x, dive: m.dive, load: m.load, speed: kmh(m.v), pose: PLAN_POSE, headTilt: POSE_HEAD_TILT.seatedRelaxed + nod, brake: m.braking, farFoot: foot}}>
            <Emote kind="idea" frame={f} at={REAL_IN + 3} dur={26} x={PLAN_POSE.head[0] + 6} y={PLAN_POSE.head[1] - 19} side={1} size={1.35} />
            <Emote kind="sparkle" frame={f} at={PLAN_STOP + 4} dur={32} x={PLAN_POSE.head[0] + 6} y={PLAN_POSE.head[1] - 19} side={1} size={1.35} />
          </LaneRigNode>
        </PracticeLane>
      </Cam>
      <AbsoluteFill>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <VerdictMark x={ok[0]} y={ok[1]} r={62} kind="good" k={popK(f, PLAN_STOP + 1, 9)} />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const S6Drill3: React.FC = () => {
  const f = useSF(S);
  let shot: React.ReactNode;
  let over: React.ReactNode = null;
  if (f < P06_IN) shot = <ShotCaptain f={f} />;
  else if (f < STACK_IN) shot = <ShotAsk f={f} />;
  else if (f < REAL_IN) shot = <ShotStack f={f} />;
  else shot = <ShotReal f={f} />;

  if (f < D3.both) over = <DrillCard frame={f} no="03" title="CONTROLLED BRAKING" at={0} exitAt={D3.both - 16} y={470} />;
  else if (f >= TAKE1_AT - 2 && f < P06_IN) over = <DrillCard frame={f} no="03" title="CONTROLLED BRAKING" takeaways={['BOTH BRAKES.']} at={TAKE1_AT - 2} takeawayAt={TAKE1_AT} y={480} />;
  else if (f >= TAKE2_AT - 2) over = <DrillCard frame={f} no="03" title="CONTROLLED BRAKING" takeaways={['BRAKE EARLIER ON DIRT.']} at={TAKE2_AT - 2} takeawayAt={TAKE2_AT} y={450} />;
  return (
    <AbsoluteFill>
      {shot}
      {over}
    </AbsoluteFill>
  );
};

export const D3_SHOTS = {
  CAP_BRAKE,
  CAP_STOP,
  INSETS_AT,
  GRAB_IN,
  SNAP_AT,
  GRAB_X,
  TAKE1_AT,
  P06_IN,
  STACK_IN,
  G_BRAKE,
  TAR_STOP: runTar.stopAt,
  DIRT_STOP: runDirt.stopAt,
  SLIDE_AT,
  BOTH_OK,
  REAL_IN,
  REAL_BRAKE,
  PLAN_STOP,
  TAKE2_AT,
};
