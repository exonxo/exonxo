import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PRACTICE_LANE, PracticeLane} from '../../../components/env/ep03/PracticeLane';
import {EASY_TRAIL, EasyTrail, type TrailBump} from '../../../components/env/ep03/EasyTrail';
import {BIKE, MotoRider, type BikePose} from '../../../components/moto';
import {POSE_HEAD_TILT, blendPose, bumpAbsorb, seatedRelaxed, seatedStiff, standing} from '../../../components/moto/poses';
import {MotoRiderAbsorb} from '../../../components/characters/ep03/AbsorbRider';
import {ridePose, rideHelmetTop} from '../../../components/characters/v3ride';
import {E, VerdictMark, popK} from '../../../components/hud/ep03/common';
import {EASE, ramp} from '../../../lib/anim';
import {lWordOf} from '../timeline';
import {LOOK, Place, bt, useSF} from './common';
import {CamAt, Chip, GazeLine, Label, Over, camMix, camPt, camTo, onRig, rig, type CamP, type V2} from './a_helpers';

/**
 * 3. BODY POSITION (993..1281) — v2: Plan's question drives it.
 *  A  c05_loose "Arms loose. Eyes up, far ahead." — ONE shot of Plan rolling on the hardpack:
 *     ✗ locked arms, helmet down, a red gaze line to his own front wheel → on "LOOSE" the elbows
 *     drop and bend (✓ LOOSE ARMS) → on "EYES UP" the helmet lifts and the gaze line swings up, turns
 *     green and runs out of frame: ✓ FAR AHEAD (the camera eases back to give it room).
 *  B  p04 "Do I stand up like him?" — the easy trail: Plan seated behind, looking up at the Creator
 *     who is up on the pegs of the Himalayan, chin high.
 *  C  c05_stand "Only if your bike allows it." — same two-shot: STAY SEATED on the Classic,
 *     ✓ CAN STAND on the Himalayan.
 *  D  "Knees and elbows bent." — tight on the Creator: rings + BENT KNEES / BENT ELBOWS.
 *     "They soak up the bumps." — pull back; a ripple passes under him, a level line sits on his helmet.
 *  E  bump — a visible hump at walking pace: the bike rises under him, knees and elbows fold, the
 *     helmet stays on the line. ✓
 */
const L = PRACTICE_LANE;
const ET = EASY_TRAIL;
const PX = 2.4;
const mixV = (a: V2, b: V2, t: number): V2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

const A_BX = 150; // Plan's rear axle on the lane (screen px of the set)
const TR_V = 13.3; // px per frame on the trail ≈ 6 km/h
const CRE_SX = 330; // Creator's rear axle on the trail set (D + E)

/** ring + dot on a joint (screen px) */
const Joint: React.FC<{p: V2; color: string; k: number; pulse?: number}> = ({p, color, k, pulse = 0}) =>
  k <= 0.001 ? null : (
    <g opacity={Math.min(1, k * 1.5)}>
      <circle cx={p[0]} cy={p[1]} r={(34 + 12 * pulse) * (0.6 + 0.4 * k)} fill="none" stroke="rgba(0,0,0,0.4)" strokeWidth={12} />
      <circle cx={p[0]} cy={p[1]} r={(34 + 12 * pulse) * (0.6 + 0.4 * k)} fill="none" stroke={color} strokeWidth={7} />
      <circle cx={p[0]} cy={p[1]} r={9} fill={color} stroke={E.ink} strokeWidth={3} />
    </g>
  );

const addBump = (a: ReturnType<typeof bumpAbsorb>, b: ReturnType<typeof bumpAbsorb>) => ({
  bikePitch: a.bikePitch + b.bikePitch,
  bikeLift: a.bikeLift + b.bikeLift,
  compress: a.compress + b.compress,
  jolt: a.jolt + b.jolt,
  front: a.front + b.front,
  rear: a.rear + b.rear,
});

export const S3Body: React.FC = () => {
  const f = useSF('body');
  const p04 = bt('body', 'p04_stand');
  const c05s = bt('body', 'c05_stand');
  const bump = bt('body', 'bump');
  const w = (id: string, word: string, after = 0) => lWordOf('body', id, word, after);
  const wLOOSE = w('e3_c05_loose', 'LOOSE');
  const wEYES = w('e3_c05_loose', 'EYES');
  const wFAR = w('e3_c05_loose', 'FAR');
  const wSTAND = w('e3_p04_stand', 'STAND');
  const wHIM = w('e3_p04_stand', 'HIM');
  const wALLOWS = w('e3_c05_stand', 'ALLOWS');
  const wKNEES = w('e3_c05_stand', 'KNEES');
  const wELBOWS = w('e3_c05_stand', 'ELBOWS');
  const wSOAK = w('e3_c05_stand', 'SOAK');
  const end = bump.from + bump.len;
  const twoAt = p04.from - 4;
  const tightAt = wKNEES - 8;

  // ── D + E: knees and elbows bent → they soak up the bumps → the bump ─────────────────────────
  if (f >= tightAt) {
    const pose = standing('himalayan', 0.5);
    const scroll = 5200 + (f - tightAt) * TR_V;
    const kmh = 6;
    const rippleAt = wSOAK + 2; // a small ripple on "soak up"
    const hitAt = bump.from + 1; // the real one
    const b = addBump(bumpAbsorb(f, rippleAt, 5, 'himalayan', kmh), bumpAbsorb(f, hitAt, 14, 'himalayan', kmh));
    const base = ET.bikeOn(CRE_SX + scroll, BIKE.himalayan.wheelbase);
    const tight = camTo(1.75, [CRE_SX + 150, ET.baseY], [430, 1262]);
    const wide = camTo(1.42, [CRE_SX + 200, ET.baseY], [520, 1262]);
    const c = camMix(tight, wide, ramp(f, wSOAK - 12, wSOAK + 4, EASE.inOut));
    const rp = ridePose(LOOK.CREATOR, pose);
    const knee = camPt(c, onRig(CRE_SX, base.y, PX, base.rot, rp.knee));
    const elbow = camPt(c, onRig(CRE_SX, base.y, PX, base.rot, rp.elbow));
    const flex = Math.min(1, b.compress / 2.5 + Math.max(b.front, b.rear) / 9);
    const ringK = ramp(f, wKNEES - 4, wKNEES + 3);
    const ringK2 = ramp(f, wELBOWS - 4, wELBOWS + 3);
    // the humps on the riding line (set px): drawn where bumpAbsorb lifts the tyres (45 cm long)
    const frontOff = BIKE.himalayan.wheelbase * PX;
    const humpAt = (at: number, h: number) => {
      const x0 = CRE_SX + frontOff + (at - f) * TR_V; // screen x of the hump's leading edge
      const wPx = 45 * PX;
      const gy = ET.trailY(x0 + scroll + wPx / 2);
      const pts = Array.from({length: 25}, (_, i) => {
        const u = i / 24;
        return `${(x0 + wPx * u).toFixed(1)} ${(gy - h * PX * 0.5 * (1 - Math.cos(2 * Math.PI * u))).toFixed(1)}`;
      });
      return (
        <g>
          <ellipse cx={x0 + wPx / 2} cy={gy + 5} rx={wPx * 0.62} ry={7} fill="#6E5234" opacity={0.3} />
          <path d={`M ${pts.join(' L ')} L ${x0 + wPx + 6} ${gy + 8} L ${x0 - 6} ${gy + 8} Z`} fill="#B58A5C" stroke="#8C6A45" strokeWidth={2} strokeLinejoin="round" />
          <path d={`M ${pts.slice(3, 13).join(' L ')}`} fill="none" stroke="#DDBB8E" strokeWidth={4} strokeLinecap="round" />
        </g>
      );
    };
    const headY = camPt(c, [0, base.y + (rideHelmetTop(LOOK.CREATOR, pose)[1] - 3) * PX])[1]; // the level the helmet top holds
    const lineK = ramp(f, wSOAK - 2, wSOAK + 10, EASE.out);
    const markK = popK(f, hitAt + 16, 10);
    const labelsOut = wSOAK - 12;
    return (
      <AbsoluteFill>
        <CamAt c={c}>
          <EasyTrail frame={f} scroll={scroll}>
            {humpAt(rippleAt, 5)}
            {humpAt(hitAt, 14)}
            <Place x={CRE_SX} y={base.y} s={PX} rot={base.rot}>
              <MotoRiderAbsorb variant="himalayan" livery="hanle-black" look={LOOK.CREATOR} frame={f} pose={pose} bikePitch={b.bikePitch} bikeLift={b.bikeLift} compress={b.compress} jolt={b.jolt} absorb={1} speed={kmh} headTilt={POSE_HEAD_TILT.standing} act={{mood: 'focused'}} />
            </Place>
          </EasyTrail>
        </CamAt>
        <Over>
          {lineK > 0 && (
            <g>
              <line x1={70} x2={70 + 940 * lineK} y1={headY} y2={headY} stroke="rgba(0,0,0,0.4)" strokeWidth={11} strokeDasharray="24 16" strokeLinecap="round" />
              <line x1={70} x2={70 + 940 * lineK} y1={headY} y2={headY} stroke={E.good} strokeWidth={6} strokeDasharray="24 16" strokeLinecap="round" />
            </g>
          )}
          <Joint p={knee} color={E.good} k={ringK} pulse={flex} />
          <Joint p={elbow} color={E.good} k={ringK2} pulse={flex} />
          <VerdictMark x={880} y={headY - 96} r={62} kind="good" k={markK} />
        </Over>
        <Label f={f} at={wKNEES - 5} exitAt={labelsOut} anchor={[knee[0] + 30, knee[1] + 16]} label={[Math.min(560, knee[0] + 170), knee[1] + 110]} text="BENT KNEES" kind="good" rc="s3-knees" side="right" size={46} />
        <Label f={f} at={wELBOWS - 5} exitAt={labelsOut} anchor={[elbow[0] + 30, elbow[1] - 8]} label={[Math.min(535, elbow[0] + 190), elbow[1] - 6]} text="BENT ELBOWS" kind="good" rc="s3-elbows" side="right" size={46} />
        <Chip f={f} at={wSOAK + 8} exitAt={end - 8} x={330} y={headY - 64} text="HEAD STAYS LEVEL" kind="neutral" rc="s3-level" size={42} />
      </AbsoluteFill>
    );
  }

  // ── B + C: "Do I stand up like him?" / "Only if your bike allows it." ─────────────────────────
  if (f >= twoAt) {
    const scroll = 3000 + (f - twoAt) * TR_V;
    const c = camMix(camTo(1.07, [540, ET.baseY], [540, 1262]), camTo(1.13, [560, ET.baseY], [540, 1262]), ramp(f, twoAt, tightAt, EASE.inOut));
    const planSX = 46;
    const planK = 0.86;
    const creSX = 560;
    const planPose = seatedRelaxed('classic');
    const crePose = standing('himalayan', 0.42);
    const pB = ET.bikeOn(planSX + scroll, BIKE.classic.wheelbase * planK);
    const cB = ET.bikeOn(creSX + scroll, BIKE.himalayan.wheelbase);
    const planY = pB.y - 46;
    const lookUp = ramp(f, p04.from, p04.from + 8, EASE.out) * (1 - 0.6 * ramp(f, c05s.from, c05s.from + 10, EASE.inOut));
    const nod = Math.sin(Math.PI * ramp(f, c05s.from + 26, c05s.from + 38)); // "…allows it." — fair enough
    const pR = ridePose(LOOK.PLAN, planPose);
    const cR = ridePose(LOOK.CREATOR, crePose);
    const planSeat = camPt(c, onRig(planSX, planY, PX * planK, pB.rot, [pR.hip[0] - 6, pR.hip[1] + 4]));
    const creHip = camPt(c, onRig(creSX, cB.y, PX, cB.rot, [cR.hip[0] - 4, cR.hip[1]]));
    return (
      <AbsoluteFill>
        <CamAt c={c}>
          <EasyTrail frame={f} scroll={scroll}>
            <Place x={planSX} y={planY} s={PX * planK} rot={pB.rot}>
              <MotoRider variant="classic" livery="halcyon-green" look={LOOK.PLAN} frame={f} speed={6} pose={planPose} headTilt={POSE_HEAD_TILT.seatedRelaxed - 9 * lookUp + 8 * nod} act={{mood: 'neutral'}} emote={{kind: 'question', at: wSTAND - 4, dur: 34, side: -1, size: 1.6}} />
            </Place>
            <Place x={creSX} y={cB.y} s={PX} rot={cB.rot}>
              <MotoRider variant="himalayan" livery="hanle-black" look={LOOK.CREATOR} frame={f + 7} speed={6} pose={crePose} headTilt={POSE_HEAD_TILT.standing - 3} act={{mood: 'proud'}} emote={{kind: 'sparkle', at: wHIM - 6, dur: 30, side: 1, size: 1.5}} />
            </Place>
          </EasyTrail>
        </CamAt>
        <Label f={f} at={c05s.from + 2} anchor={planSeat} label={[96, 760]} text="STAY SEATED" kind="neutral" rc="s3-classic" side="right" size={44} />
        <Label f={f} at={wALLOWS - 4} anchor={creHip} label={[Math.min(610, creHip[0] - 40), 560]} text="CAN STAND" kind="good" rc="s3-canstand" side="right" size={46} />
      </AbsoluteFill>
    );
  }

  // ── A: "Arms loose. Eyes up, far ahead." — one shot, the fix happens on him ───────────────────
  const scroll = 2400 + f * 11;
  const loose = ramp(f, wLOOSE - 4, wLOOSE + 7, EASE.inOut);
  const up = ramp(f, wEYES - 2, wEYES + 10, EASE.inOut);
  const far = ramp(f, wFAR - 6, wFAR + 8, EASE.inOut);
  const pose: BikePose = blendPose(seatedStiff('classic'), seatedRelaxed('classic'), loose);
  const tilt = POSE_HEAD_TILT.seatedStiff + (POSE_HEAD_TILT.seatedRelaxed - 3 - POSE_HEAD_TILT.seatedStiff) * up;
  const c: CamP = camMix(camTo(1.6, [A_BX + 150, L.laneY], [400, 1262]), camTo(1.22, [A_BX + 150, L.laneY], [330, 1262]), far);
  const P = (p: readonly number[]): V2 => camPt(c, rig(A_BX, L.laneY, PX, p));
  const aR = ridePose(LOOK.PLAN, pose);
  const eye = P([aR.head[0] + 10, aR.head[1] + 1 + 4 * (1 - up)]);
  const wheel = P([BIKE.classic.wheelbase + 4, -24]);
  const ahead: V2 = [1010, eye[1] - 14];
  const gazeTo = mixV(wheel, ahead, up);
  const elbow = P(aR.elbow);
  const bad = up < 0.5;
  return (
    <AbsoluteFill>
      <CamAt c={c}>
        <PracticeLane frame={f} surface="dirt" scroll={scroll} rough={0.35}>
          <Place x={A_BX} y={L.laneY} s={PX}>
            <MotoRider variant="classic" livery="halcyon-green" look={LOOK.PLAN} frame={f} speed={5} pose={pose} headTilt={tilt} act={{mood: loose < 0.5 ? 'worried' : 'neutral', idle: 0.4 + 0.6 * loose}} emote={{kind: 'idea', at: wLOOSE + 5, dur: 32, side: -1, size: 1.5}} />
          </Place>
        </PracticeLane>
      </CamAt>
      <Over>
        <GazeLine a={eye} b={gazeTo} k={ramp(f, 2, 9, EASE.out)} color={bad ? E.bad : E.good} ring={up < 0.02} />
        <Joint p={elbow} color={loose < 0.5 ? E.bad : E.good} k={ramp(f, 3, 9)} pulse={Math.sin(Math.PI * ramp(f, wLOOSE - 2, wLOOSE + 12))} />
      </Over>
      <Chip f={f} at={4} exitAt={wLOOSE - 5} x={700} y={540} text="LOCKED ARMS" kind="bad" rc="s3-locked" size={46} />
      <Chip f={f} at={wLOOSE + 2} x={700} y={540} text="LOOSE ARMS" kind="good" rc="s3-loose" size={46} />
      <Chip f={f} at={wFAR - 2} x={700} y={640} text="EYES FAR AHEAD" kind="good" rc="s3-far" size={46} />
    </AbsoluteFill>
  );
};
