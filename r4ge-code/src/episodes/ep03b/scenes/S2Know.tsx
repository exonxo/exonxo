import React, {useId} from 'react';
import {AbsoluteFill} from 'remotion';
import {PRACTICE, PracticeGround} from '../../../components/env/ep03/PracticeGround';
import {PRACTICE_LANE, PracticeLane} from '../../../components/env/ep03/PracticeLane';
import {ROUGH_ROAD, RoughRoadShowcase} from '../../../components/env/ep03/RoughRoadShowcase';
import {BIKE, MotoRider} from '../../../components/moto';
import {POSE_HEAD_TILT, footDab, seatedRelaxed, blendPose} from '../../../components/moto/poses';
import {RiderFront, type ArmPose} from '../../../components/characters';
import {gearAnchors} from '../../../components/characters/RiderFront';
import type {Mood} from '../../../components/characters/looks';
import type {EmoteKind} from '../../../components/characters/v3/Emote';
import {TyreTread, type TreadPattern} from '../../../components/hud/ep03/BikeParts';
import {E, VerdictMark, drawOn, popK} from '../../../components/hud/ep03/common';
import {EASE, ramp} from '../../../lib/anim';
import {lWordOf} from '../timeline';
import {Blurred, LOOK, Place, bt, useSF} from './common';
import {CamAt, Chip, DustPuff, Label, Over, camMix, camPt, camTo, type CamP, type V2} from './a_helpers';

/**
 * 2. KNOW YOUR MOTORCYCLE (582..993) — v2: no spec board, everything is shown on the real bikes.
 *  A  arrive + p02: the practice ground (hard-packed dirt). The Classic and the Himalayan are parked
 *     nose to nose; Plan, behind his Classic: "So… my Classic can actually do this?"
 *  B  c03 "On easy trails, yes." — the Captain between the two bikes, one slow nod; "Just know
 *     your…" he points down at the tyres.
 *  C  "TYRES" — close on the two front tyres, a round tread inset over each: ROAD / DUAL-PURPOSE.
 *  D  "GROUND CLEARANCE" — low and wider: the gap under each belly with a bracket: LOW / HIGH.
 *  E  "LIMITS" — the Classic rolls up an easy trail and stops before a rut: ✓ EASY TRAILS behind
 *     him, ✗ NOT YET on the rocks and sand beyond.
 *  F  c04 "Wear full riding GEAR." — five quick ticks land on Plan (helmet, jacket, gloves, pants, boots).
 *  G  "Pick a SAFE PLACE." — the open practice ground: fenced, flat, no traffic.
 *  H  "FIRM, FLAT GROUND." — his front tyre rolling on hardpack: it does not sink (FIRM), a level
 *     line under it (FLAT).
 *  I  check: a fast three-tick recap over the rolling tyre: BIKE ✓ GEAR ✓ GROUND ✓.
 */
const PG = PRACTICE;
const PAN = 780; // world x = screen x + PAN (the dirt half of the ground)
const YB = 1390; // the two bikes' ground line
const SB = PG.scaleAt(YB);
const CX = 984 - PAN; // Classic rear axle (screen px), facing right
const HX = 1681 - PAN; // Himalayan rear axle, flipped: facing left
const MID = (CX + BIKE.classic.frontX * SB + HX - BIKE.himalayan.frontX * SB) / 2; // gap between the two noses
const PLAN_BEHIND = {x: CX + 52 * SB, y: YB - 26};
const CAP_MID = {x: MID, y: YB - 30};
const CRE_BEHIND = {x: HX - 34 * SB, y: YB - 26};
const C_AXLE: V2 = [CX + BIKE.classic.wheelbase * SB, YB - BIKE.classic.frontR * SB];
const H_AXLE: V2 = [HX - BIKE.himalayan.wheelbase * SB, YB - BIKE.himalayan.frontR * SB];

type Act = {pose: ArmPose; poseFrom?: ArmPose; mix?: number; turn?: number; pitch?: number; tilt?: number; mood?: Mood; emote?: {kind: EmoteKind; at: number; dur?: number; side?: -1 | 0 | 1; size?: number}};
const Lineup: React.FC<{f: number; plan: Act; cap: Act; cre?: Act; children?: React.ReactNode}> = ({f, plan, cap, cre = {pose: 'camera', turn: -0.2}, children}) => {
  const fig = (who: 'PLAN' | 'CAPTAIN' | 'CREATOR', p: {x: number; y: number}, a: Act, df: number) => (
    <Place x={p.x + PAN} y={p.y} s={PG.scaleAt(p.y)}>
      <RiderFront look={LOOK[who]} frame={f + df} pose={a.pose} poseFrom={a.poseFrom} poseMix={a.mix} headTurn={a.turn ?? 0} headPitch={a.pitch ?? 0} headTilt={a.tilt ?? 0} mood={a.mood} emote={a.emote} />
    </Place>
  );
  return (
    <PracticeGround frame={f} pan={PAN} marks={false}>
      {fig('CREATOR', CRE_BEHIND, cre, 13)}
      {fig('PLAN', PLAN_BEHIND, plan, 0)}
      {fig('CAPTAIN', CAP_MID, cap, 7)}
      <Place x={HX + PAN} y={YB} s={SB} flip>
        <MotoRider variant="himalayan" livery="hanle-black" look={null} frame={f} speed={0} headlight={false} />
      </Place>
      <Place x={CX + PAN} y={YB} s={SB}>
        <MotoRider variant="classic" livery="halcyon-green" look={null} frame={f} speed={0} headlight={false} />
      </Place>
      {children}
    </PracticeGround>
  );
};

/** round close-up of a tyre's tread face, with a ring and a leader to the tyre */
const TreadInset: React.FC<{f: number; at: number; exitAt: number; c: V2; r: number; to: V2; pattern: TreadPattern}> = ({f, at, exitAt, c, r, to, pattern}) => {
  const id = useId().replace(/:/g, '');
  const k = popK(f, at, 9) * (1 - ramp(f, exitAt, exitAt + 6, EASE.in));
  if (k <= 0.001) return null;
  const lineK = ramp(f, at + 2, at + 10, EASE.out);
  const dx = to[0] - c[0];
  const dy = to[1] - c[1];
  const L = Math.hypot(dx, dy) || 1;
  const from: V2 = [c[0] + (dx / L) * r, c[1] + (dy / L) * r];
  return (
    <g opacity={Math.min(1, k * 1.4)}>
      <path d={`M${from[0]} ${from[1]} L${to[0]} ${to[1]}`} fill="none" stroke="rgba(0,0,0,0.55)" strokeWidth={10} strokeLinecap="round" {...drawOn(lineK)} />
      <path d={`M${from[0]} ${from[1]} L${to[0]} ${to[1]}`} fill="none" stroke={E.paper} strokeWidth={5} strokeLinecap="round" {...drawOn(lineK)} />
      <circle cx={to[0]} cy={to[1]} r={11 * lineK} fill={E.paper} stroke={E.ink} strokeWidth={4} />
      <g transform={`translate(${c[0]} ${c[1]}) scale(${k.toFixed(3)})`}>
        <circle r={r + 10} fill="rgba(0,0,0,0.3)" cy={8} />
        <clipPath id={id}>
          <circle r={r} />
        </clipPath>
        <g clipPath={`url(#${id})`}>
          <rect x={-r} y={-r} width={2 * r} height={2 * r} fill="#0B0B0D" />
          <TyreTread pattern={pattern} x={-r * 0.74} y={-r * 1.25} w={r * 1.48} h={r * 2.5} frame={f} roll={0.02} />
          <rect x={-r} y={-r} width={r * 0.26} height={2 * r} fill="#000" opacity={0.6} />
          <rect x={r * 0.74} y={-r} width={r * 0.26} height={2 * r} fill="#000" opacity={0.6} />
        </g>
        <circle r={r} fill="none" stroke={E.paper} strokeWidth={9} />
        <circle r={r + 4.5} fill="none" stroke={E.ink} strokeWidth={2.5} opacity={0.5} />
      </g>
    </g>
  );
};

/** clearance bracket (screen px): ground → belly, drawn to k */
const Gap: React.FC<{x: number; groundY: number; bellyY: number; k: number; color: string}> = ({x, groundY, bellyY, k, color}) => {
  if (k <= 0.001) return null;
  const top = groundY - (groundY - bellyY) * k;
  const hw = 64;
  return (
    <g>
      <rect x={x - hw} y={top} width={hw * 2} height={groundY - top} fill={color} opacity={0.3} />
      {[top, groundY].map((y, i) => (
        <g key={i}>
          <line x1={x - hw} x2={x + hw} y1={y} y2={y} stroke="rgba(0,0,0,0.5)" strokeWidth={11} strokeLinecap="round" />
          <line x1={x - hw} x2={x + hw} y1={y} y2={y} stroke={color} strokeWidth={6} strokeLinecap="round" />
        </g>
      ))}
      <line x1={x} x2={x} y1={top} y2={groundY} stroke="rgba(0,0,0,0.5)" strokeWidth={11} />
      <line x1={x} x2={x} y1={top} y2={groundY} stroke={color} strokeWidth={6} />
    </g>
  );
};

// ── E: where the easy trail ends ──────────────────────────────────────────────────────────────
const RR = ROUGH_ROAD;
const L_SX = 175; // Classic rear axle on screen
const L_EDGE = 660; // screen x of the hardpack → ruts border when he has stopped
const L_STOP = RR.zoneX('ruts')[0] - L_EDGE; // scroll when stopped
const L_FRONT = L_SX + (BIKE.classic.wheelbase + BIKE.classic.frontR) * RR.pxPerCm; // front tyre's leading edge

// ── H: the lane close-up ──────────────────────────────────────────────────────────────────────
const LN = PRACTICE_LANE;

export const S2Know: React.FC = () => {
  const f = useSF('know');
  const p02 = bt('know', 'p02_classic');
  const c03 = bt('know', 'c03_know');
  const c04 = bt('know', 'c04_gear');
  const check = bt('know', 'check');
  const w = (id: string, word: string, after = 0) => lWordOf('know', id, word, after);
  const wDO = w('e3_p02_classic', 'DO');
  const wYES = w('e3_c03_know', 'YES');
  const wJUST = w('e3_c03_know', 'JUST');
  const wTYRES = w('e3_c03_know', 'TYRES');
  const wGROUND = w('e3_c03_know', 'GROUND');
  const wLIMITS = w('e3_c03_know', 'LIMITS');
  const wGEAR = w('e3_c04_gear', 'GEAR');
  const wPICK = w('e3_c04_gear', 'PICK');
  const wSAFE = w('e3_c04_gear', 'SAFE');
  const wFIRM = w('e3_c04_gear', 'FIRM');
  const wFLAT = w('e3_c04_gear', 'FLAT');
  const tyresAt = wTYRES - 12;
  const gapAt = wGROUND - 4;
  const limitsAt = wLIMITS - 14;
  const gearAt = c04.from - 4;
  const placeAt = wPICK - 3;
  const firmAt = wFIRM - 8;

  // ── H + I: firm, flat ground → recap ──────────────────────────────────────────────────────────
  if (f >= firmAt) {
    const scroll = 900 + (f - firmAt) * 9.5;
    const bx = 130;
    const c = camMix(camTo(2.25, [bx + 330, LN.laneY], [600, 1250]), camTo(2.45, [bx + 336, LN.laneY], [610, 1252]), ramp(f, firmAt, check.from + check.len));
    const contact = camPt(c, [bx + BIKE.classic.wheelbase * LN.pxPerCm, LN.laneY]);
    const lineK = ramp(f, wFLAT - 4, wFLAT + 10, EASE.out);
    const out = 1 - ramp(f, check.from - 5, check.from + 1);
    const rc = (i: number) => check.from + 2 + i * 6;
    return (
      <AbsoluteFill>
        <CamAt c={c}>
          <PracticeLane frame={f} surface="dirt" scroll={scroll} rough={0.35}>
            <Place x={bx} y={LN.laneY} s={LN.pxPerCm}>
              <MotoRider variant="classic" livery="halcyon-green" look={LOOK.PLAN} frame={f} speed={4} pose={seatedRelaxed('classic')} headTilt={POSE_HEAD_TILT.seatedRelaxed} />
            </Place>
          </PracticeLane>
        </CamAt>
        <Over>
          {/* FLAT: a level line under the tyre with a bubble level riding on it */}
          <g opacity={out}>
            <line x1={90} x2={90 + 900 * lineK} y1={contact[1] + 16} y2={contact[1] + 16} stroke="rgba(0,0,0,0.45)" strokeWidth={13} strokeLinecap="round" opacity={lineK > 0 ? 1 : 0} />
            <line x1={90} x2={90 + 900 * lineK} y1={contact[1] + 16} y2={contact[1] + 16} stroke={E.good} strokeWidth={7} strokeLinecap="round" opacity={lineK > 0 ? 1 : 0} />
            <g transform={`translate(870 ${contact[1] + 16}) scale(${popK(f, wFLAT + 4, 8).toFixed(3)})`}>
              <rect x={-74} y={-24} width={148} height={48} rx={14} fill={E.ink} />
              <rect x={-64} y={-15} width={128} height={30} rx={10} fill={E.good} />
              <rect x={-21} y={-15} width={2.5} height={30} fill={E.ink} opacity={0.6} />
              <rect x={18.5} y={-15} width={2.5} height={30} fill={E.ink} opacity={0.6} />
              <ellipse cx={2 * Math.sin(f * 0.21)} cy={0} rx={15} ry={10} fill="#EFFFF6" />
            </g>
          </g>
        </Over>
        <Label f={f} at={firmAt + 4} exitAt={check.from - 5} anchor={[contact[0] + 70, contact[1] - 2]} label={[740, 600]} text="FIRM" kind="good" rc="s2-firm" side="right" size={50} />
        <Chip f={f} at={wFLAT + 2} exitAt={check.from - 5} x={870} y={contact[1] - 70} text="FLAT" rc="s2-flat" size={50} />
        {/* three-tick recap */}
        {['BIKE', 'GEAR', 'GROUND'].map((t, i) => (
          <Chip key={t} f={f} at={rc(i)} x={800} y={420 + i * 104} text={t} rc={`s2-recap-${i}`} size={50} />
        ))}
      </AbsoluteFill>
    );
  }

  // ── G: "Pick a safe place" — the open practice ground ─────────────────────────────────────────
  if (f >= placeAt) {
    const k = ramp(f, placeAt, firmAt, EASE.inOut);
    const pan = 640 + 150 * k;
    const c: CamP = camTo(1.3 + 0.05 * k, [540, 1300], [540, 1255]);
    const px = 760 + 500 * ramp(f, placeAt, firmAt, (u) => u); // Plan trundles across the dirt
    const ground = camPt(c, [600, 1150]);
    return (
      <AbsoluteFill>
        <CamAt c={c}>
          <PracticeGround frame={f} pan={pan} marks={false}>
            <Place x={1500} y={1150} s={PG.scaleAt(1150)}>
              <MotoRider variant="ronin" look={null} frame={f} speed={0} headlight={false} />
            </Place>
            <Place x={1760} y={1170} s={PG.scaleAt(1170)}>
              <RiderFront look={LOOK.CAPTAIN} frame={f} pose="crossed" headTurn={-0.4} />
            </Place>
            <Place x={px} y={1330} s={PG.scaleAt(1330)}>
              <MotoRider variant="classic" livery="halcyon-green" look={LOOK.PLAN} frame={f} speed={5} pose={seatedRelaxed('classic')} headTilt={-2} />
            </Place>
          </PracticeGround>
        </CamAt>
        <Label f={f} at={wSAFE - 6} exitAt={firmAt - 4} anchor={ground} label={[ground[0] - 60, 560]} text="SAFE PLACE" kind="good" rc="s2-safe" side="left" size={50} />
      </AbsoluteFill>
    );
  }

  // ── F: "Wear full riding gear" — five quick ticks on Plan ────────────────────────────────────
  if (f >= gearAt) {
    const R = {x: 540, y: 1262, s: 5.0 + 0.2 * ramp(f, gearAt, placeAt)};
    const GA = gearAnchors(LOOK.PLAN);
    const order: (keyof typeof GA)[] = ['helmet', 'jacket', 'gloves', 'pants', 'boots'];
    const at = (i: number) => wGEAR - 22 + i * 5;
    const th = ramp(f, wGEAR + 2, wGEAR + 9, EASE.out);
    return (
      <AbsoluteFill>
        <Blurred blur={12} dim={0.22}>
          <PracticeGround frame={f} pan={700} marks={false} />
        </Blurred>
        <Over>
          <g transform={`translate(${R.x} ${R.y}) scale(${R.s})`}>
            <ellipse cx={0} cy={1} rx={30} ry={5} fill="#0D0D0D" opacity={0.25} />
            <RiderFront look={LOOK.PLAN} frame={f} pose="thumbsUp" poseFrom="idle" poseMix={th} headTilt={-3 * th} tic={false} mood="happy" moodAmount={th} />
          </g>
          {order.map((key, i) => {
            const a = GA[key];
            const side = i % 2 ? 1 : -1;
            const x = R.x + (a[0] + side * 30) * R.s;
            const y = R.y + a[1] * R.s;
            const k = popK(f, at(i), 8);
            return (
              <g key={key}>
                {k > 0 && <line x1={R.x + a[0] * R.s} y1={y} x2={x} y2={y} stroke={E.good} strokeWidth={6} strokeLinecap="round" opacity={0.9} />}
                {k > 0 && <circle cx={R.x + a[0] * R.s} cy={y} r={9} fill={E.good} stroke={E.ink} strokeWidth={3} />}
                <VerdictMark x={x} y={y} r={42} kind="good" k={k} />
              </g>
            );
          })}
        </Over>
        <Chip f={f} at={wGEAR + 1} exitAt={placeAt - 5} x={540} y={236} text="FULL RIDING GEAR" rc="s2-gear" size={54} />
      </AbsoluteFill>
    );
  }

  // ── E: "…and your LIMITS" — hard-packed dirt ✓, the ruts and rocks beyond ✗ ───────────────────
  if (f >= limitsAt) {
    const stopF = wLIMITS + 2;
    const u = ramp(f, limitsAt, stopF, (x) => 1 - (1 - x) * (1 - x));
    const scroll = L_STOP - 210 * (1 - u);
    const speed = 9 * (1 - u);
    const dive = f < stopF ? 2 * ramp(f, limitsAt + 2, stopF - 2) : 2 * Math.exp(-(f - stopF) / 4) * Math.cos((f - stopF) * 0.7);
    const dab = ramp(f, stopF, stopF + 7, EASE.out);
    const c: CamP = camTo(1.14 + 0.04 * ramp(f, limitsAt, gearAt), [540, RR.laneY], [540, 1262]);
    const rough = camPt(c, [L_EDGE + 210, RR.laneY + 10]);
    return (
      <AbsoluteFill>
        <CamAt c={c}>
          <RoughRoadShowcase frame={f} scroll={scroll} notYet="ruts" notYetAmount={ramp(f, wLIMITS - 4, wLIMITS + 8, EASE.out)}>
            <Place x={L_SX} y={RR.laneY} s={RR.pxPerCm}>
              <MotoRider variant="classic" livery="halcyon-green" look={LOOK.PLAN} frame={f} speed={speed} lean={dive} brakeLight={f < stopF + 10} pose={blendPose(seatedRelaxed('classic'), footDab('classic', 1), dab)} headTilt={4 + 8 * dab} />
            </Place>
            <DustPuff f={f} at={stopF - 1} x={L_FRONT - 30} y={RR.laneY} s={1.4} />
          </RoughRoadShowcase>
        </CamAt>
        <Chip f={f} at={wLIMITS - 6} x={330} y={640} text="EASY TRAILS" kind="good" rc="s2-easy" size={50} />
        <Chip f={f} at={wLIMITS + 6} x={Math.min(830, rough[0])} y={1010} text="NOT YET" kind="bad" rc="s2-notyet" size={50} />
      </AbsoluteFill>
    );
  }

  // ── D: "GROUND CLEARANCE" — the gap under each belly ─────────────────────────────────────────
  if (f >= gapAt) {
    const c = camMix(camTo(1.62, [MID, YB], [540, 1150]), camTo(1.7, [MID, YB], [540, 1154]), ramp(f, gapAt, limitsAt));
    const cl = camPt(c, [CX + 62 * SB, YB]);
    const hi = camPt(c, [HX - 70 * SB, YB]);
    const k1 = ramp(f, gapAt + 2, gapAt + 10, EASE.out);
    const k2 = ramp(f, gapAt + 8, gapAt + 16, EASE.out);
    return (
      <AbsoluteFill>
        <CamAt c={c}>
          <Lineup f={f} plan={{pose: 'idle', pitch: 0.4, turn: 0.2}} cap={{pose: 'handsOnHips', pitch: 0.2}} />
        </CamAt>
        <Over>
          <Gap x={cl[0]} groundY={cl[1]} bellyY={cl[1] - 15.5 * SB * c.s} k={k1} color={E.paper} />
          <Gap x={hi[0]} groundY={hi[1]} bellyY={hi[1] - 24.5 * SB * c.s} k={k2} color={E.good} />
        </Over>
        <Chip f={f} at={gapAt + 8} x={Math.max(170, cl[0])} y={cl[1] + 84} text="LOW" kind="neutral" rc="s2-low" size={50} />
        <Chip f={f} at={gapAt + 14} x={Math.min(900, hi[0])} y={hi[1] + 84} text="HIGH" kind="neutral" rc="s2-high" size={50} />
      </AbsoluteFill>
    );
  }

  // ── C: "TYRES" — the two front tyres, a tread inset each ─────────────────────────────────────
  if (f >= tyresAt) {
    const c = camMix(camTo(2.6, [MID, YB], [540, 1262]), camTo(2.72, [MID, YB], [540, 1266]), ramp(f, tyresAt, gapAt));
    const ct = camPt(c, [C_AXLE[0] - 30, C_AXLE[1] - 42]);
    const ht = camPt(c, [H_AXLE[0] + 30, H_AXLE[1] - 46]);
    const a1 = wTYRES - 6;
    const a2 = wTYRES + 2;
    return (
      <AbsoluteFill>
        <CamAt c={c}>
          <Lineup f={f} plan={{pose: 'idle', pitch: 0.4}} cap={{pose: 'pointDown', turn: 0.2}} />
        </CamAt>
        <Over>
          <TreadInset f={f} at={a1} exitAt={gapAt - 4} c={[256, 600]} r={168} to={ct} pattern="road" />
          <TreadInset f={f} at={a2} exitAt={gapAt - 4} c={[824, 600]} r={168} to={ht} pattern="dualPurpose" />
        </Over>
        <Chip f={f} at={a1 + 5} exitAt={gapAt - 4} x={256} y={826} text="ROAD" kind="neutral" rc="s2-road" size={48} />
        <Chip f={f} at={a2 + 5} exitAt={gapAt - 4} x={776} y={826} text="DUAL-PURPOSE" kind="neutral" rc="s2-dual" size={48} />
      </AbsoluteFill>
    );
  }

  // ── B: "On easy trails, yes." — the Captain between the bikes ────────────────────────────────
  if (f >= c03.from - 4) {
    const t0 = c03.from - 4;
    const c = camMix(camTo(1.75, [MID, YB], [540, 1262]), camTo(1.95, [MID, YB], [540, 1270]), ramp(f, t0, tyresAt, EASE.inOut));
    const nod = Math.sin(Math.PI * ramp(f, wYES - 2, wYES + 14));
    const pt = ramp(f, wJUST - 2, wJUST + 8, EASE.out);
    return (
      <CamAt c={c}>
        <Lineup f={f} plan={{pose: 'idle', turn: 0.55, pitch: 0.1}} cap={{pose: 'pointDown', poseFrom: 'crossed', mix: pt, turn: -0.35 * (1 - pt), pitch: 0.5 * nod}} />
      </CamAt>
    );
  }

  // ── A: arrive → Plan beside his Classic ──────────────────────────────────────────────────────
  const wide = camTo(1.26, [MID, YB], [540, 1262]);
  const onPlan = camTo(1.85, [PLAN_BEHIND.x + 60, YB], [540, 1262]);
  const c = camMix(camTo(1.34, [MID, YB], [540, 1266]), camMix(wide, onPlan, ramp(f, p02.from - 2, p02.from + 18, EASE.inOut)), ramp(f, 0, 12, EASE.out));
  const ask = ramp(f, wDO - 6, wDO + 2, EASE.out);
  return (
    <CamAt c={c}>
      <Lineup f={f} plan={{pose: 'shrug', poseFrom: 'idle', mix: ask, pitch: 0.45 * (1 - ask), turn: 0.15 + 0.3 * ask, mood: 'worried', emote: {kind: 'question', at: p02.from + 22, dur: 38, side: -1, size: 1.5}}} cap={{pose: 'crossed', turn: -0.4, mood: 'deadpan'}} />
    </CamAt>
  );
};
