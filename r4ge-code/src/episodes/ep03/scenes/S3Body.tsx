import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PracticeGround} from '../../../components/env/ep03/PracticeGround';
import {PRACTICE_LANE, PracticeLane} from '../../../components/env/ep03/PracticeLane';
import {EASY_TRAIL, EasyTrail, type TrailBump} from '../../../components/env/ep03/EasyTrail';
import {BIKE, MotoRider, type BikePose, type BikeVariant} from '../../../components/moto';
import {POSE_HEAD_TILT, blendPose, bumpAbsorb, seatedRelaxed, seatedStiff, standing} from '../../../components/moto/poses';
import {MotoRiderAbsorb} from '../../../components/characters/ep03/AbsorbRider';
import {BODY_PANEL, BodyPositionComparison} from '../../../components/hud/ep03/BodyPositionComparison';
import {E, VerdictMark, popK} from '../../../components/hud/ep03/common';
import {EASE, ramp} from '../../../lib/anim';
import {lWordOf} from '../timeline';
import {Blurred, LOOK, Place, bt, useSF} from './common';
import {CamAt, Label, Phrase, camPt, type CamP} from './S1Hesitation';

/**
 * 3. BODY POSITION (1085..1502). RIDER3's real presets throughout (seatedStiff / seatedRelaxed,
 * standing / bumpAbsorb), never the EDU3 stand-ins.
 *  A  "RELAX your ARMS and LOOK AHEAD." — ✗ stiff (locked arms, eyes on the front wheel) vs
 *     ✓ relaxed (bent elbows, eyes ahead): Plan on his Classic.
 *  B  "SIT comfortably on SMOOTH terrain." — the Captain seated, relaxed, on the Ronin, smooth lane.
 *  C  "IF YOUR BIKE ALLOWS IT," — Plan's Classic stays seated; the Creator's Himalayan lets him stand.
 *  D  "STAND on the pegs over UNEVEN ground," — the Creator standing on the easy trail.
 *  E  "…with your KNEES and ELBOWS bent." — callouts on his knees and elbows.
 *  F  bump: a small hump — ✓ the knees and elbows soak it up, the helmet stays level.
 *  G  hold: RELAX · LOOK AHEAD · STAY BALANCED (one phrase at a time).
 */
type V2 = [number, number];
const ET = EASY_TRAIL;
const PX = ET.pxPerCm;

/** rotate a cm point on a bike placed at (x,y,s,rot deg) → px */
const onBike = (x: number, y: number, s: number, rot: number, p: readonly number[] | V2): V2 => {
  const r = (rot * Math.PI) / 180;
  const px = p[0] * s;
  const py = p[1] * s;
  return [x + px * Math.cos(r) - py * Math.sin(r), y + px * Math.sin(r) + py * Math.cos(r)];
};

// ── A: ✗ / ✓ seated panels (Plan on the Classic) ──────────────────────────────────────────────
const PS = 2.4;
const PXo = 125;
const PP = (c: readonly number[]): [number, number] => [PXo + c[0] * PS, BODY_PANEL.groundY + c[1] * PS];
/** panel art: the rider + his gaze (red dashed to the front wheel / green dashed well ahead) */
const panelArt = (pose: BikePose, f: number, tilt: number, gaze: 'wheel' | 'ahead', k: number) => {
  const eye = PP([pose.head[0] + 9, pose.head[1] + 1]);
  const to: [number, number] = gaze === 'wheel' ? PP([BIKE.classic.wheelbase + 6, -26]) : [BODY_PANEL.w - 20, eye[1] - 6];
  const ex = eye[0] + (to[0] - eye[0]) * k;
  const ey = eye[1] + (to[1] - eye[1]) * k;
  const col = gaze === 'wheel' ? E.bad : E.good;
  return (
    <g>
      <g transform={`translate(${PXo} ${BODY_PANEL.groundY}) scale(${PS})`}>
        <MotoRider variant="classic" livery="halcyon-green" look={LOOK.PLAN} frame={f} speed={6} pose={pose} headTilt={tilt} />
      </g>
      {k > 0 && (
        <g>
          <line x1={eye[0]} y1={eye[1]} x2={ex} y2={ey} stroke="rgba(0,0,0,0.35)" strokeWidth={9} strokeLinecap="round" strokeDasharray="2 16" />
          <line x1={eye[0]} y1={eye[1]} x2={ex} y2={ey} stroke={col} strokeWidth={6} strokeLinecap="round" strokeDasharray="2 16" />
          {gaze === 'wheel' && k >= 1 && <circle cx={to[0]} cy={to[1]} r={22} fill="none" stroke={col} strokeWidth={5} />}
        </g>
      )}
    </g>
  );
};

// ── B: smooth lane, the Captain seated ─────────────────────────────────────────────────────────
const L = PRACTICE_LANE;

// ── C–F: the easy trail ───────────────────────────────────────────────────────────────────────
const SPEED_PX = 11.1; // ≈ 5 km/h at 2.4 px/cm
type TrailRider = {variant: BikeVariant; livery?: string; who: 'PLAN' | 'CREATOR'; sx: number; dy?: number; k?: number; pose: BikePose; tilt: number};
const TrailShot: React.FC<{f: number; scroll: number; riders: TrailRider[]; bumps?: TrailBump[]}> = ({f, scroll, riders, bumps = []}) => (
  <EasyTrail frame={f} scroll={scroll} bumps={bumps}>
    {riders.map((r, i) => {
      const wx = r.sx + scroll;
      const p = ET.bikeOn(wx, BIKE[r.variant].wheelbase, bumps);
      const k = r.k ?? 1;
      return (
        <Place key={i} x={r.sx} y={p.y + (r.dy ?? 0)} s={PX * k} rot={p.rot}>
          <MotoRider variant={r.variant} livery={r.livery} look={LOOK[r.who]} frame={f + i * 7} speed={5} pose={r.pose} headTilt={r.tilt} />
        </Place>
      );
    })}
  </EasyTrail>
);

const CRE_SX = 300;

export const S3Body: React.FC = () => {
  const f = useSF('body');
  const c05 = bt('body', 'c05_body');
  const bump = bt('body', 'bump');
  const hold = bt('body', 'hold');
  const w = (word: string, after = 0) => lWordOf('body', 'e3_c05_body', word, after);
  const wARMS = w('ARMS');
  const wLOOK = w('LOOK');
  const wSIT = w('SIT');
  const wSMOOTH = w('SMOOTH');
  const wIF = w('IF');
  const wALLOWS = w('ALLOWS');
  const wSTAND = w('STAND');
  const wUNEVEN = w('UNEVEN');
  const wWITH = w('WITH');
  const wKNEES = w('KNEES');
  const wELBOWS = w('ELBOWS');
  const end = hold.from + hold.len;

  // F + G — the bump (✓ knees + elbows absorb it, the helmet holds its level), then the takeaway
  if (f >= bump.from - 4) {
    const t0 = bump.from - 4;
    const hitAt = bump.from + 1; // front tyre starts to climb
    const pose = standing('himalayan', 0.5);
    const b = bumpAbsorb(f, hitAt, 10, 'himalayan', 5);
    const scroll = 4000 + (f - t0) * SPEED_PX;
    // the hump starts under the front tyre at hitAt (45 cm long = what bumpAbsorb assumes)
    const frontOff = BIKE.himalayan.wheelbase * PX;
    const bumpX = CRE_SX + 4000 + (hitAt - t0) * SPEED_PX + frontOff + 54;
    // the ground under the bike WITHOUT the hump (bumpAbsorb lifts / pitches the bike itself)
    const base = ET.bikeOn(CRE_SX + scroll, BIKE.himalayan.wheelbase);
    const c: CamP = {s: 1.45, fx: 560, fy: 1250};
    const headY = base.y + (pose.head[1] - 4) * PX; // the level the helmet holds
    const lineK = ramp(f, hitAt - 2, hitAt + 6, EASE.out) * (1 - ramp(f, end - 14, end - 4));
    const hy = camPt(c, [0, headY])[1];
    // the hump, drawn on the riding line (screen px inside the set)
    const hx = bumpX - scroll;
    const gy = ET.trailY(bumpX);
    const humpH = 10 * PX;
    const hump = Array.from({length: 25}, (_, i) => {
      const u = i / 24;
      return `${(hx - 54 + 108 * u).toFixed(1)} ${(gy - humpH * 0.5 * (1 - Math.cos(2 * Math.PI * u))).toFixed(1)}`;
    });
    // joints flex: green rings on the knee + elbow while the suspension works
    const flex = Math.min(1, b.compress / 2.5 + Math.max(b.front, b.rear) / 10);
    const knee = camPt(c, onBike(CRE_SX, base.y, PX, base.rot, pose.knee));
    const elbow = camPt(c, onBike(CRE_SX, base.y, PX, base.rot, pose.elbow));
    const markK = popK(f, hitAt + 5, 10);
    return (
      <AbsoluteFill>
        <CamAt c={c}>
          <EasyTrail frame={f} scroll={scroll}>
            <path d={`M ${hump.join(' L ')} L ${hx + 60} ${gy + 8} L ${hx - 60} ${gy + 8} Z`} fill="#B58A5C" />
            <path d={`M ${hump.slice(0, 13).join(' L ')}`} fill="none" stroke="#D6B285" strokeWidth={4} strokeLinecap="round" />
            <Place x={CRE_SX} y={base.y} s={PX} rot={base.rot}>
              <MotoRiderAbsorb variant="himalayan" livery="hanle-black" look={LOOK.CREATOR} frame={f} pose={pose} bikePitch={b.bikePitch} bikeLift={b.bikeLift} compress={b.compress} jolt={b.jolt} absorb={1} speed={5} headTilt={POSE_HEAD_TILT.standing} />
            </Place>
          </EasyTrail>
        </CamAt>
        <AbsoluteFill>
          <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{overflow: 'visible'}}>
            {lineK > 0 && <line x1={80} x2={1000} y1={hy} y2={hy} stroke={E.good} strokeWidth={6} strokeDasharray="22 16" strokeLinecap="round" opacity={0.95 * lineK} />}
            {[knee, elbow].map((j, i) => (
              <g key={i} opacity={ramp(f, hitAt, hitAt + 4) * (1 - ramp(f, end - 14, end - 4))}>
                <circle cx={j[0]} cy={j[1]} r={30 + 14 * flex} fill="none" stroke={E.good} strokeWidth={7} opacity={0.35 + 0.65 * flex} />
                <circle cx={j[0]} cy={j[1]} r={9} fill={E.good} />
              </g>
            ))}
            <VerdictMark x={knee[0] - 170} y={knee[1] - 60} r={58} kind="good" k={markK} />
          </svg>
        </AbsoluteFill>
        <Phrase
          f={f}
          y={470}
          rc="s3-takeaway"
          dots
          max={110}
          items={[
            {text: 'RELAX', at: hitAt + 13},
            {text: 'LOOK AHEAD', at: hitAt + 29},
            {text: 'STAY BALANCED', at: hitAt + 45},
          ]}
        />
      </AbsoluteFill>
    );
  }

  // E — "…with your knees and elbows bent": tight on the Creator, standing
  if (f >= wWITH - 6) {
    const scroll = 2600 + (f - wSTAND) * SPEED_PX;
    const pose = standing('himalayan', 0.5);
    const base = ET.bikeOn(CRE_SX + scroll, BIKE.himalayan.wheelbase);
    const k = ramp(f, wWITH - 6, bump.from - 4, EASE.inOut);
    const c: CamP = {s: 1.75 + 0.12 * k, fx: 520, fy: 1180};
    const knee = camPt(c, onBike(CRE_SX, base.y, PX, base.rot, pose.knee));
    const elbow = camPt(c, onBike(CRE_SX, base.y, PX, base.rot, pose.elbow));
    return (
      <AbsoluteFill>
        <CamAt c={c}>
          <TrailShot f={f} scroll={scroll} riders={[{variant: 'himalayan', livery: 'hanle-black', who: 'CREATOR', sx: CRE_SX, pose, tilt: POSE_HEAD_TILT.standing}]} />
        </CamAt>
        <Label f={f} at={wKNEES - 12} anchor={knee} label={[504, 500]} text="BENT KNEES" kind="good" rc="s3-knees" side="left" size={46} />
        <Label f={f} at={wELBOWS - 12} anchor={elbow} label={[600, 360]} text="BENT ELBOWS" kind="good" rc="s3-elbows" side="left" size={46} />
      </AbsoluteFill>
    );
  }

  // C + D — "If your bike allows it, stand on the pegs over uneven ground"
  if (f >= wIF - 4) {
    const scroll = 2600 + (f - wSTAND) * SPEED_PX;
    const up = ramp(f, wALLOWS + 4, wSTAND + 4, EASE.inOut);
    const crePose = blendPose(seatedRelaxed('himalayan'), standing('himalayan', 0.5), up);
    const creTilt = POSE_HEAD_TILT.seatedRelaxed + (POSE_HEAD_TILT.standing - POSE_HEAD_TILT.seatedRelaxed) * up;
    const solo = f >= wSTAND + 6; // D: Plan rides out of shot, push in on the standing Creator
    const k = ramp(f, wSTAND + 6, wWITH - 6, EASE.inOut);
    const two: CamP = {s: 1.12, fx: 540, fy: 1300};
    const one: CamP = {s: 1.5, fx: 500, fy: 1230};
    const c: CamP = solo ? {s: two.s + (one.s - two.s) * k, fx: two.fx + (one.fx - two.fx) * k, fy: two.fy + (one.fy - two.fy) * k} : two;
    const planSX = 40 - (solo ? 700 * k : 0);
    const planK = 0.86;
    const riders: TrailRider[] = [
      {variant: 'classic', livery: 'halcyon-green', who: 'PLAN', sx: planSX, dy: -46, k: planK, pose: seatedRelaxed('classic'), tilt: POSE_HEAD_TILT.seatedRelaxed},
      {variant: 'himalayan', livery: 'hanle-black', who: 'CREATOR', sx: solo ? CRE_SX : 560 + (CRE_SX - 560) * 0, pose: crePose, tilt: creTilt},
    ];
    const creSX = riders[1].sx;
    const pBase = ET.bikeOn(planSX + scroll, BIKE.classic.wheelbase);
    const cBase = ET.bikeOn(creSX + scroll, BIKE.himalayan.wheelbase);
    const planSeat = camPt(c, onBike(planSX, pBase.y - 46, PX * planK, pBase.rot, [40, -150]));
    const creHead = camPt(c, onBike(creSX, cBase.y, PX, cBase.rot, crePose.head));
    return (
      <AbsoluteFill>
        <CamAt c={c}>
          <TrailShot f={f} scroll={scroll} riders={riders} />
        </CamAt>
        {!solo && <Label f={f} at={wIF - 4} anchor={planSeat} label={[Math.max(100, planSeat[0] - 20), 560]} text="CLASSIC: STAY SEATED" kind="neutral" rc="s3-classic" side="right" size={38} />}
        {!solo && <Label f={f} at={wALLOWS} anchor={creHead} label={[creHead[0] + 20, 700]} text="CAN STAND" kind="good" rc="s3-canstand" side="left" size={38} />}
        {solo && <Phrase f={f} items={[{text: 'STAND ON THE PEGS', at: wUNEVEN - 8}]} exitAt={wWITH - 8} y={470} max={92} rc="s3-stand" />}
      </AbsoluteFill>
    );
  }

  // B — "Sit comfortably on smooth terrain": the Captain, seated and relaxed, on the smooth lane
  if (f >= wSIT - 2) {
    const t = f - (wSIT - 2);
    const scroll = 600 + t * SPEED_PX;
    const bx = 330;
    const c: CamP = {s: 1.4 + 0.06 * ramp(f, wSIT - 2, wIF - 4), fx: 520, fy: 1210};
    const pose = seatedRelaxed('ronin');
    const hip = camPt(c, [bx + pose.hip[0] * L.pxPerCm, L.laneY + pose.hip[1] * L.pxPerCm]);
    const ground = camPt(c, [bx + 215 * L.pxPerCm, L.laneY + 8]);
    return (
      <AbsoluteFill>
        <CamAt c={c}>
          <PracticeLane frame={f} surface="paved" scroll={scroll}>
            <Place x={bx} y={L.laneY} s={L.pxPerCm}>
              <MotoRider variant="ronin" look={LOOK.CAPTAIN} frame={f} speed={5} pose={pose} headTilt={POSE_HEAD_TILT.seatedRelaxed} />
            </Place>
          </PracticeLane>
        </CamAt>
        <Label f={f} at={wSIT} anchor={hip} label={[hip[0] + 40, 560]} text="SEATED, RELAXED" kind="good" rc="s3-seated" side="right" size={42} />
        <Label f={f} at={wSMOOTH - 6} anchor={ground} label={[ground[0] - 20, 820]} text="SMOOTH GROUND" kind="neutral" rc="s3-smooth" side="left" size={40} />
      </AbsoluteFill>
    );
  }

  // A — ✗ stiff vs ✓ relaxed (seated, Plan on the Classic)
  const stiff = seatedStiff('classic');
  const relaxed = seatedRelaxed('classic');
  const helmS = PP([stiff.head[0] + 6, stiff.head[1] - 4]);
  const helmR = PP([relaxed.head[0] + 6, relaxed.head[1] - 4]);
  return (
    <AbsoluteFill>
      <Blurred blur={14} dim={0.3}>
        <PracticeGround frame={f} focus="dirt" />
      </Blurred>
      <BodyPositionComparison
        frame={f}
        at={0}
        badMarkAt={10}
        goodAt={wARMS - 2}
        goodMarkAt={wARMS + 10}
        labelSize={32}
        bad={panelArt(stiff, f, POSE_HEAD_TILT.seatedStiff, 'wheel', ramp(f, 16, 26, EASE.out))}
        good={panelArt(relaxed, f, POSE_HEAD_TILT.seatedRelaxed, 'ahead', ramp(f, wLOOK, wLOOK + 12, EASE.out))}
        badLabels={[
          {text: 'LOCKED ARMS', anchor: PP(stiff.elbow), label: [590, 150], at: 10},
          {text: 'EYES ON FRONT WHEEL', anchor: helmS, label: [440, 52], at: 18},
        ]}
        goodLabels={[
          {text: 'BENT ELBOWS', anchor: PP(relaxed.elbow), label: [600, 215], at: wARMS + 4},
          {text: 'EYES AHEAD', anchor: helmR, label: [440, 125], at: wLOOK - 2},
        ]}
      />
    </AbsoluteFill>
  );
};


