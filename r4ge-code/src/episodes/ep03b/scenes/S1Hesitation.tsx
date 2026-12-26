import React from 'react';
import {AbsoluteFill} from 'remotion';
import {TRAIL_ENTRANCE, TrailEntrance} from '../../../components/env/ep03/TrailEntrance';
import {BIKE, MotoRider, type BikePose} from '../../../components/moto';
import {POSE_HEAD_TILT, blendPose, footDab, seatedRelaxed, standing} from '../../../components/moto/poses';
import {CaptainToCamera, RiderFront, type ArmPose} from '../../../components/characters';
import {frontAnchors} from '../../../components/characters/RiderFront';
import type {Mood} from '../../../components/characters/looks';
import type {RideEmote} from '../../../components/characters/v3ride';
import {HEAD, slam} from '../../../components/hud/ep03/common';
import {POST} from '../../../brand/tokens';
import {EASE, ramp, shake} from '../../../lib/anim';
import {lWordOf} from '../timeline';
import {TEASER, TIP} from '../cues';
import {Blurred, LOOK, Place, bt, useSF} from './common';
import {CamAt, DustPuff, Over, camMix, camTo, camZoom, rig, type CamP, type V2} from './a_helpers';
import {TIP_REST, TipOver, leanPt, type TipActing} from './a_HimaFront';

/**
 * 1. THE HESITATION (0..582) — v2: cold open + the ADV joke as setup → reversal, told by the picture.
 *  T  teaser: COLD OPEN on the Creator's ADV, front view, already past the point of no return: it lays
 *     itself down on its crash guard at walking pace, he steps clear. "THIS IS HOW NOT TO START."
 *     Rewind (the fall runs backwards, whip) into…
 *  A  open + p01: Plan brakes and stops with his front tyre on the broken edge of the road
 *     (A1 push-in → A2 his road tyre at the edge on "ADV" → A3 his 4th-wall "no").
 *  K  k00: SETUP — "Should've bought an ADV, bhai!" the Creator rolls past, up on his pegs, into the dirt.
 *  U  uturn: REVERSAL — the same tip-over, in context: full-lock wobble, foot dab, too heavy, steps
 *     clear, the bike settles on its guard (thud on cues.TIP, the groove stops dead).
 *  K1 k01: beside the fallen bike, palms up. "Wait… why is it so heavy when it's slow?"
 *  C1 c01: the Captain, deadpan, arms crossed; behind him the Creator kills the engine and lifts it.
 *  P  p01b: Plan gives in (hands off the bars, a nod); the Creator's thumbs-up beside the upright ADV.
 *  C2 c02 + title: the Captain points at Plan's Classic; the image holds under the title band.
 */
const T = TRAIL_ENTRANCE;
const YN = T.laneY.near;
const YF = T.laneY.far;
const SN = T.scaleAt(YN);
const SF_ = T.scaleAt(YF);
const PLAN_STOP_X = T.stopRearX(BIKE.classic.frontX, YN);
const OPEN = TEASER.open; // local frame the story starts (after the cold open)
const STOP_F = OPEN + 12; // Plan's Classic stops at the broken edge

// the Creator's pass (k00) and the spot on the dirt where the ADV lies down
const YC = 1346;
const SC = T.scaleAt(YC);
const SITE: V2 = [905, 1322];
const SS = T.scaleAt(SITE[1]);
const TIP_L = TIP; // scene starts at global 0, so local == global
const CAP_FG = {x: 138, y: 1572}; // the Captain, dismounted, on the near verge (c02 / title)

/** hands off the bars, palms out at chest height: "okay, okay" (bike stopped, foot down) */
const okayPose = (k: number): BikePose => {
  const base = footDab('classic', 1);
  const up: BikePose = {...base, hand: [base.shoulder[0] + 30, base.shoulder[1] + 10], elbow: [base.shoulder[0] + 9, base.shoulder[1] + 25]};
  return blendPose(base, up, k);
};

type EntranceProps = {
  f: number;
  planTilt?: number;
  planPose?: BikePose;
  /** the Captain: on his Ronin (default) or dismounted on the near verge */
  captain?: 'bike' | 'none' | {pose: ArmPose; poseFrom?: ArmPose; mix?: number; turn?: number; pitch?: number; tilt?: number};
  /** the Creator riding past (rear-axle x on his line) */
  pass?: {x: number; speed: number; pose: BikePose; tilt: number} | null;
  /** the tip-over / fallen / lifted ADV on the dirt */
  tip?: React.ReactNode;
  planLight?: boolean;
  planEmote?: RideEmote;
  planMood?: Mood;
  passEmote?: RideEmote;
  children?: React.ReactNode;
};
const Entrance: React.FC<EntranceProps> = ({f, planTilt = 0, planPose, captain = 'bike', pass = null, tip = null, planLight = true, planEmote, planMood = 'worried', passEmote, children}) => {
  const a = f - OPEN;
  const u = Math.max(0, Math.min(1, a / (STOP_F - OPEN)));
  const v = 16 * (1 - u);
  const planX = PLAN_STOP_X - 190 * (1 - u) * (1 - u);
  // braking dive, then a small rebound at the stop
  const dive = f < STOP_F ? 2.4 * ramp(a, 0, 6) : 2.4 * Math.exp(-(f - STOP_F) / 4) * Math.cos((f - STOP_F) * 0.7);
  const dab = ramp(f, STOP_F + 1, STOP_F + 9, EASE.out);
  const pose = planPose ?? (dab > 0 ? footDab('classic', dab) : seatedRelaxed('classic'));
  // the Captain rolls up on the far lane and stops a bike-length back
  const cK = ramp(a, -4, 26, EASE.out);
  const capX = 6 - 380 * (1 - cK);
  const onBike = captain === 'bike';
  return (
    <TrailEntrance frame={f}>
      <Place x={capX} y={YF} s={SF_}>
        <MotoRider variant="ronin" look={onBike ? LOOK.CAPTAIN : null} frame={f + 5} speed={12 * (1 - cK)} pose={seatedRelaxed('ronin')} headTilt={-2} brakeLight={cK < 0.98 && a > 2} headlight={onBike} />
      </Place>
      {tip && (
        <Place x={SITE[0]} y={SITE[1]} s={SS}>
          {tip}
        </Place>
      )}
      {pass && (
        <Place x={pass.x} y={YC} s={SC}>
          <MotoRider variant="himalayan" livery="hanle-black" look={LOOK.CREATOR} frame={f} speed={pass.speed} pose={pass.pose} headTilt={pass.tilt} act={{mood: 'proud'}} emote={passEmote} />
        </Place>
      )}
      <Place x={planX} y={YN} s={SN}>
        <MotoRider variant="classic" livery="halcyon-green" look={LOOK.PLAN} frame={f} speed={v} lean={dive} brakeLight={f < STOP_F + 8} headlight={planLight} pose={pose} headTilt={planTilt} act={{stop: ramp(f, STOP_F + 10, STOP_F + 22), mood: planMood}} emote={planEmote} />
      </Place>
      {/* little dust kiss where the tyre stops on the edge */}
      <DustPuff f={f} at={STOP_F - 1} x={PLAN_STOP_X + BIKE.classic.wheelbase * SN} y={YN} s={SN * 0.7} />
      {captain !== 'bike' && captain !== 'none' && (
        <Place x={CAP_FG.x} y={CAP_FG.y} s={T.scaleAt(CAP_FG.y)}>
          <RiderFront look={LOOK.CAPTAIN} frame={f} pose={captain.pose} poseFrom={captain.poseFrom} poseMix={captain.mix} headTurn={captain.turn ?? 0} headPitch={captain.pitch ?? 0} headTilt={captain.tilt ?? 0} />
        </Place>
      )}
      {children}
    </TrailEntrance>
  );
};


// ── cameras ────────────────────────────────────────────────────────────────────────────────────
/** the tip-over framing: the dirt beyond the road end; the Classic's front wheel peeks in on the left */
const CAM_TIP = camTo(1.9, SITE, [770, 1240]);
const CAM_TEASER = camTo(1.9, SITE, [800, 1440]);

/** dust where the crash guard and the bar end touch down (world px on the set) */
const TipDust: React.FC<{f: number; at: number}> = ({f, at}) => {
  const g = leanPt(TIP_REST, [-36, -52]);
  const b = leanPt(TIP_REST, [-47, -118]);
  return (
    <g>
      <DustPuff f={f} at={at} x={SITE[0] + g[0] * SS} y={SITE[1]} s={SS * 1.05} n={9} spread={1.3} dur={30} />
      <DustPuff f={f} at={at + 1} x={SITE[0] + b[0] * SS * 0.8} y={SITE[1] + 2} s={SS * 0.7} n={5} dur={24} />
    </g>
  );
};

/** cold-open type: THIS IS HOW / NOT / TO START. */
const TeaserType: React.FC<{f: number}> = ({f}) => {
  const out = ramp(f, TEASER.rewind + 2, TEASER.rewind + 7, EASE.in);
  if (out >= 1) return null;
  const sh = shake(f, TEASER.tip, 10, 3, 5);
  const line = (text: string, at: number, size: number, color: string, rc: string, from = 1.5) => {
    const t = f - at;
    if (t < 0) return null;
    return (
      <div data-rc={rc} style={{...HEAD, fontSize: size, color, transform: `scale(${slam(t, from, 3).toFixed(4)})`, opacity: Math.min(1, 0.35 + t * 0.4), textShadow: '0 6px 0 rgba(22,21,22,0.9), 0 14px 36px rgba(0,0,0,0.55)'}}>
        {text}
      </div>
    );
  };
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{height: 760, background: 'linear-gradient(180deg, rgba(13,13,13,0.72) 0%, rgba(13,13,13,0.5) 60%, rgba(13,13,13,0) 100%)', opacity: ramp(f, 0, 4) * (1 - out)}} />
      <div style={{position: 'absolute', left: 84, top: 196, width: 912, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 14, transform: `translate(${(sh.x - 1300 * out).toFixed(1)}px, ${sh.y.toFixed(1)}px) rotate(-2deg)`}}>
        {line('THIS IS HOW', 1, 104, POST.white, 's1-teaser-a')}
        {line('NOT', TEASER.tip, 250, POST.red, 's1-teaser-not', 1.9)}
        {line('TO START.', TEASER.tip + 4, 104, POST.white, 's1-teaser-b')}
      </div>
    </AbsoluteFill>
  );
};

export const S1Hesitation: React.FC = () => {
  const f = useSF('hesitation');
  const k00 = bt('hesitation', 'k00_bought');
  const uturn = bt('hesitation', 'uturn');
  const k01 = bt('hesitation', 'k01_heavy');
  const c01 = bt('hesitation', 'c01_skills');
  const p01b = bt('hesitation', 'p01b_point');
  const c02 = bt('hesitation', 'c02_start');
  const title = bt('hesitation', 'title');
  const w = (id: string, word: string, after = 0) => lWordOf('hesitation', id, word, after);
  const wADV = w('e3_p01_notadv', 'ADV');
  const wIM = w('e3_p01_notadv', "I'M");
  const wSLOW = w('e3_k01_heavy', 'SLOW');
  const wSKILLS = w('e3_c01_skills', 'SKILLS');
  const wPOINT = w('e3_p01b_point', 'POINT');
  const wBIKE = w('e3_c02_start', 'BIKE');

  // the Creator after the fall: palms up → kills the engine → lifts it (c01) → on the stand, thumbs-up (p01b)
  const LIFT0 = c01.from + 8;
  const LIFT1 = c01.from + 56;
  const PARK1 = LIFT1 + 12;
  const lift = ramp(f, LIFT0, LIFT1, (u) => u);
  const park = ramp(f, LIFT1 + 2, PARK1, EASE.inOut);
  const creatorAct = (): TipActing => {
    if (f < LIFT0) {
      const look = 1 - ramp(f, wSLOW - 4, wSLOW + 6, EASE.inOut); // looks at the bike, then up: "…when it's slow?"
      const give = ramp(f, k01.from + k01.len + 2, LIFT0, EASE.inOut); // lets the arms drop, steps in
      return {pose: give > 0 ? 'idle' : 'shrug', poseFrom: give > 0 ? 'shrug' : 'calmDown', poseMix: give > 0 ? give : ramp(f, TIP_L + 8, TIP_L + 14), headTurn: 0.55 * look + 0.3 * give, headPitch: 0.4 * look + 0.3 * give, headTilt: -5 * (1 - look) * (1 - give), shrug: 0.5 * (1 - give), mood: 'surprised'};
    }
    if (f < PARK1) return {pose: 'calmDown', headTurn: 0.5, headPitch: 0.45, shrug: 0.6};
    const th = ramp(f, PARK1 + 4, PARK1 + 12, EASE.out);
    return {pose: 'thumbsUp', poseFrom: 'idle', poseMix: th, headTurn: -0.25 * th, headTilt: -3 * th, mood: 'proud'};
  };
  const tipNode = (t: number, emotes = true) => (
    <TipOver
      look={LOOK.CREATOR}
      t={t}
      frame={f}
      lift={lift}
      park={park}
      act={creatorAct()}
      headlight={f < k01.from + 22 && t < 40}
      emotes={emotes ? [{kind: 'exclaim', at: TIP_L - 15, dur: 15}, {kind: 'dizzy', at: TIP_L + 4, dur: 34}] : []}
    />
  );

  // ── C2 + title: the Captain points at Plan's Classic ────────────────────────────────────────
  if (f >= c02.from - 4) {
    const t0 = c02.from - 4;
    const a: CamP = camTo(1.42, [0, 1398], [0, 1292]);
    const b: CamP = {s: 1.6, fx: 0, fy: 1120};
    const c = camMix(a, b, ramp(f, wBIKE - 8, title.from + 4, EASE.inOut));
    const pt = ramp(f, c02.from + 2, c02.from + 12, EASE.out);
    const ready = ramp(f, title.from - 2, title.from + 10, EASE.inOut); // Plan: foot up, hands on the bars
    const nod = Math.sin(Math.PI * ramp(f, title.from + 8, title.from + 22));
    return (
      <CamAt c={c}>
        <Entrance
          f={f}
          captain={{pose: 'pointDown', poseFrom: 'handsOnHips', mix: pt, turn: 0.12, tilt: 2}}
          planPose={blendPose(footDab('classic', 1), seatedRelaxed('classic'), ready)}
          planTilt={8 * (1 - ready) + 9 * nod + (f - t0 < 14 ? 4 : 0)}
          planLight
          planMood={ready > 0.5 ? 'happy' : 'neutral'}
        />
      </CamAt>
    );
  }

  // ── P: "Okay, okay. Point taken." ───────────────────────────────────────────────────────────
  if (f >= p01b.from - 4) {
    const wide: CamP = camTo(1.23, [1080, 1398], [1080, 1285]);
    const two: CamP = camTo(1.85, [330, 1398], [470, 1290]);
    const c = camMix(wide, two, ramp(f, wPOINT - 14, wPOINT + 6, EASE.inOut));
    const up = ramp(f, p01b.from, p01b.from + 7, EASE.out) * (1 - ramp(f, wPOINT - 2, wPOINT + 8, EASE.inOut));
    const nod = Math.sin(Math.PI * ramp(f, wPOINT, wPOINT + 14)) + 0.6 * Math.sin(Math.PI * ramp(f, p01b.from + 20, p01b.from + 30));
    const pose = okayPose(up);
    return (
      <CamAt c={c}>
        <Entrance f={f} planPose={pose} planTilt={4 + 10 * nod} captain="none" tip={tipNode(f - TIP_L, false)} planEmote={{kind: 'sweat', at: p01b.from + 1, dur: 32, side: -1, size: 1.4}} />
      </CamAt>
    );
  }

  // ── C1: the Captain, deadpan; behind him the Creator picks the ADV back up ─────────────────────
  if (f >= c01.from - 6) {
    const t0 = c01.from - 6;
    const c = camMix(camTo(1.3, [1080, SITE[1]], [1080, 1150]), camTo(1.38, [1080, SITE[1]], [1080, 1140]), ramp(f, t0, p01b.from - 4));
    const turn = 1 - ramp(f, c01.from + 2, c01.from + 14, EASE.inOut); // watching the bike → turns to the lens
    const tilt = ramp(f, wSKILLS - 2, wSKILLS + 8, EASE.inOut);
    const push = 10.4 * (1 + 0.04 * ramp(f, t0, p01b.from - 4));
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{filter: 'blur(1.6px)'}}>
          <CamAt c={c}>
            <Entrance f={f} captain="none" planPose={footDab('classic', 1)} planTilt={6} tip={tipNode(f - TIP_L, false)} />
          </CamAt>
        </AbsoluteFill>
        <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(10,10,12,0.28) 0%, rgba(10,10,12,0) 55%)'}} />
        <Over>
          <g transform={`translate(${300 - 40 * (1 - ramp(f, t0, t0 + 8, EASE.out))} ${770 - frontAnchors(LOOK.CAPTAIN).head[1] * 10.4}) scale(${push})`}>
            <RiderFront look={LOOK.CAPTAIN} frame={f} pose="crossed" headTurn={0.75 * turn} headTilt={7 * tilt} headPitch={0.1 * turn} shrug={0.12 * Math.sin(Math.PI * ramp(f, wSKILLS + 6, wSKILLS + 22))} mood="deadpan" emote={{kind: 'dots', at: c01.from - 5, dur: 30, size: 0.8}} />
          </g>
        </Over>
      </AbsoluteFill>
    );
  }

  // ── U + K1: the tip-over, then "why is it so heavy when it's slow?" ───────────────────────────
  if (f >= uturn.from) {
    const sh = shake(f, TIP_L, 9, 3.2, 7);
    const base = f < k01.from ? CAM_TIP : camMix(camTo(2.0, [1080, SITE[1]], [1080, 1250]), camTo(2.12, [1080, SITE[1]], [1100, 1256]), ramp(f, k01.from, c01.from));
    const c: CamP = {...base, x: (base.x ?? 0) + sh.x, y: (base.y ?? 0) + sh.y};
    return (
      <CamAt c={c}>
        <Entrance f={f} planPose={footDab('classic', 1)} planTilt={-4} tip={tipNode(f - TIP_L)}>
          <TipDust f={f} at={TIP_L} />
        </Entrance>
      </CamAt>
    );
  }

  // ── K: "Should've bought an ADV, bhai!" — the Creator rolls past, up on the pegs, into the dirt ──
  if (f >= k00.from - 6) {
    const t0 = k00.from - 6;
    const u = ramp(f, t0, uturn.from + 2, (x) => 1 - (1 - x) ** 1.6);
    const x = -210 + 900 * u;
    const speed = 13 * (1 - 0.75 * u);
    const up = ramp(f, k00.from + 10, k00.from + 17, EASE.inOut) * (1 - ramp(f, uturn.from - 10, uturn.from - 3, EASE.inOut));
    const pose = blendPose(seatedRelaxed('himalayan'), standing('himalayan', 0.45), up);
    const c = camMix(camTo(1.3, [0, YN], [0, 1290]), camTo(1.3, [1080, YN], [1080, 1290]), ramp(f, t0 + 4, uturn.from - 8, EASE.inOut));
    const planPose = footDab('classic', 1);
    return (
      <CamAt c={c}>
        <Entrance f={f} planPose={planPose} planTilt={-6 * ramp(f, k00.from + 8, k00.from + 20)} pass={{x, speed, pose, tilt: POSE_HEAD_TILT.seatedRelaxed - 8 * up - 4}} passEmote={{kind: 'sparkle', at: k00.from + 8, dur: 34, side: -1, size: 1.6}} />
      </CamAt>
    );
  }

  // ── A3: Plan's 4th-wall "no" on "I'm not taking it in there." ──────────────────────────────────
  if (f >= wIM - 2) {
    const t0 = wIM - 2;
    return (
      <AbsoluteFill>
        <Blurred blur={16} dim={0.25}>
          <Entrance f={f} />
        </Blurred>
        <CaptainToCamera frame={f - t0} duration={k00.from - 6 - t0} look={LOOK.PLAN} pose="crossed" variant="done" turnFrom={1} turnAt={2} shakeAt={24} background="transparent" push={0.07} mood="worried" />
      </AbsoluteFill>
    );
  }

  // ── A2: on "ADV" — his road tyre at the broken edge, the dirt beyond ───────────────────────────
  if (f >= wADV - 2) {
    const k = ramp(f, wADV - 2, wIM - 2, EASE.inOut);
    const c: CamP = {s: 2.6 + 0.25 * k, fx: 683 + 20 * k, fy: 1534};
    return (
      <CamAt c={c}>
        <Entrance f={f} planTilt={16} />
      </CamAt>
    );
  }

  // ── A1: the hook — brake, stop at the edge, push in ───────────────────────────────────────────
  if (f >= OPEN - 2) {
    const wide: CamP = {s: 1.22, fx: 300, fy: 1561, y: -70};
    const hit: CamP = {s: 1.6, fx: 300, fy: 1561, y: -70};
    const two: CamP = {s: 1.9, fx: 243, fy: 1562, y: -40};
    const base = f < STOP_F + 6 ? camMix(wide, hit, ramp(f, STOP_F, STOP_F + 5, EASE.out)) : camMix(hit, two, ramp(f, STOP_F + 6, wADV - 6, EASE.inOut));
    const whip = 1 - ramp(f, OPEN - 2, OPEN + 3, EASE.out);
    const c: CamP = camZoom(base, 1 + 0.5 * whip);
    return (
      <AbsoluteFill style={{background: '#101012'}}>
        <AbsoluteFill style={{filter: whip > 0.02 ? `blur(${(12 * whip).toFixed(1)}px)` : undefined}}>
          <CamAt c={c}>
            <Entrance f={f} planTilt={f > STOP_F + 4 ? 5 + 7 * ramp(f, STOP_F + 20, wADV - 4) : 0} planEmote={{kind: 'sweat', at: STOP_F + 3, dur: 36, side: -1, size: 1.4}} />
          </CamAt>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // ── T: the cold open, then the rewind ──────────────────────────────────────────────────────────
  const rew = Math.max(0, f - TEASER.rewind);
  const tt = f < TEASER.rewind ? f - TEASER.tip : TEASER.rewind - TEASER.tip - rew * 5.5; // runs backwards on the rewind
  const sh = shake(f, TEASER.tip, 9, 3.2, 3);
  const whip = ramp(f, TEASER.rewind + 1, OPEN - 2, EASE.in);
  const zc = camZoom(CAM_TEASER, 1 + 0.6 * whip);
  const c: CamP = {...zc, x: (zc.x ?? 0) + sh.x, y: (zc.y ?? 0) + sh.y};
  return (
    <AbsoluteFill style={{background: '#101012'}}>
      <AbsoluteFill style={{filter: rew > 0 ? `blur(${(2 + 12 * whip).toFixed(1)}px) saturate(0.8)` : undefined}}>
        <CamAt c={c}>
          <TrailEntrance frame={f}>
            <Place x={SITE[0]} y={SITE[1]} s={SS}>
              <TipOver look={LOOK.CREATOR} t={tt} frame={f} act={{pose: 'shrug', poseFrom: 'calmDown', poseMix: ramp(tt, 6, 11), headTurn: 0.55, headPitch: 0.4, shrug: 0.5}} />
            </Place>
            {rew <= 0 && <TipDust f={f} at={TEASER.tip} />}
          </TrailEntrance>
        </CamAt>
      </AbsoluteFill>
      {/* rewind streaks */}
      {rew > 0 && (
        <Over>
          {[310, 640, 905, 1190, 1500, 1730].map((y, i) => (
            <rect key={i} x={-40} y={y + ((f * 37 + i * 53) % 60)} width={1160} height={i % 2 ? 5 : 9} fill="#FFFFFF" opacity={0.2 + 0.1 * (i % 3)} />
          ))}
        </Over>
      )}
      <TeaserType f={f} />
    </AbsoluteFill>
  );
};
