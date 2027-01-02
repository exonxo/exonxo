import React from 'react';
import {AbsoluteFill} from 'remotion';
import {TRAIL_ENTRANCE, TrailEntrance} from '../../../components/env/ep03/TrailEntrance';
import {PRACTICE, PracticeGround} from '../../../components/env/ep03/PracticeGround';
import {P3} from '../../../components/env/ep03/kit3';
import {BIKE, MotoRider, MotoTopDown} from '../../../components/moto';
import {POSE_HEAD_TILT, dabReach, footDab, seatedRelaxed} from '../../../components/moto/poses';
import {CaptainToCamera, RiderFront, type ArmPose} from '../../../components/characters';
import {Callout, E, HEAD, MarkDisc, popK, slam, type Kind} from '../../../components/hud/ep03/common';
import {fitSize} from '../../../components/hud/metrics';
import {WordmarkWall} from '../../../components/fx/BrandTexture';
import {POST} from '../../../brand/tokens';
import {EASE, hash, ramp, shake} from '../../../lib/anim';
import {lWordOf} from '../timeline';
import {BIKE_OF, Blurred, Cam, LOOK, Place, bt, type Who} from './common';
import {useSF} from './common';

/**
 * 1. THE HESITATION (0..526).
 *  A  hook (open): the crew rolls up the village road; Plan brakes and stops with his front tyre
 *     right on the dirt edge (comic hit). "Bhai, this is not an ADV…" — push-in on Plan, cut to his
 *     road tyre at the edge on "ADV", then his 4th-wall "no" on "I'm not taking it in there."
 *  B  cut: the adjacent practice pad from above — the Creator wobbles through a slow U-turn on his
 *     Himalayan ("why is it so heavy when it's slow?") …
 *  C  dab: side view, the foot slams down, the groove stops dead.
 *  D  "See that?" — the Captain, arms crossed. "Buying an adventure bike ✓ / doesn't come with
 *     adventure riding skills ✗" as callouts on the stalled Creator.
 *  E  "Let's start with the bike you've got." — Captain beside his Ronin, pointing at Plan's
 *     Classic; holds under the title band (band covers y 0..980, the people sit below it).
 */

// ── shared helpers (S2 / S3 import these) ─────────────────────────────────────────────────────
export type CamP = {s: number; fx: number; fy: number; x?: number; y?: number};
/** Screen point of a world point seen through <Cam s fx fy x y> (no rotation). */
export const camPt = (c: CamP, p: [number, number]): [number, number] => [c.fx + (p[0] - c.fx) * c.s + (c.x ?? 0), c.fy + (p[1] - c.fy) * c.s + (c.y ?? 0)];
/** Interpolate two camera states. */
export const camMix = (a: CamP, b: CamP, t: number): CamP => ({
  s: a.s + (b.s - a.s) * t,
  fx: a.fx + (b.fx - a.fx) * t,
  fy: a.fy + (b.fy - a.fy) * t,
  x: (a.x ?? 0) + ((b.x ?? 0) - (a.x ?? 0)) * t,
  y: (a.y ?? 0) + ((b.y ?? 0) - (a.y ?? 0)) * t,
});
export const CamAt: React.FC<{c: CamP; children: React.ReactNode}> = ({c, children}) => (
  <Cam s={c.s} fx={c.fx} fy={c.fy} x={c.x ?? 0} y={c.y ?? 0}>
    {children}
  </Cam>
);
/** A world-space point on a <Place x y s> rig (cm, origin at ground). */
export const rig = (x: number, y: number, s: number, p: readonly [number, number] | number[], flip = false): [number, number] => [x + (flip ? -p[0] : p[0]) * s, y + p[1] * s];

/** Callout in screen px (wraps the edu3 Callout in a full-frame layer). */
export const Label: React.FC<{f: number; at: number; exitAt?: number; anchor: [number, number]; label: [number, number]; text: string; kind?: Kind; rc: string; size?: number; side?: 'left' | 'right'}> = (p) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <Callout frame={p.f} at={p.at} exitAt={p.exitAt} anchor={p.anchor} label={p.label} text={p.text} kind={p.kind ?? 'good'} rc={p.rc} size={p.size ?? 40} side={p.side} />
  </AbsoluteFill>
);

/** Small dust puff (px, deterministic) from frame `at` at ground point (x, y). */
export const DustPuff: React.FC<{f: number; at: number; x: number; y: number; s?: number; color?: string}> = ({f, at, x, y, s = 1, color = '#D9C3A0'}) => {
  const t = f - at;
  if (t < 0 || t > 22) return null;
  const k = t / 22;
  return (
    <g opacity={(1 - k) * 0.85}>
      {[0, 1, 2, 3, 4].map((i) => {
        const dir = (i - 2) * 0.55 + hash(i * 3.1) * 0.2;
        const r = (6 + i * 1.5 + 18 * k) * s;
        return <circle key={i} cx={x + Math.sin(dir) * (10 + 46 * k) * s} cy={y - (4 + 18 * k * (1 - Math.abs(i - 2) * 0.2)) * s} r={r} fill={color} />;
      })}
    </g>
  );
};

/**
 * One takeaway phrase at a time on a tilted charcoal slab (R4GE post look, like the DrillCard
 * takeaway). `items` switch on their `at` frame (each slams in with its ✓); `dots` adds a quiet
 * progress row (no text) so a 3-part takeaway reads as a sequence. Text stays inside x 96..984.
 */
export type PhraseItem = {text: string; at: number; kind?: 'good' | 'bad' | 'none'; color?: string};
export const Phrase: React.FC<{f: number; items: PhraseItem[]; exitAt?: number; y: number; max?: number; dots?: boolean; rc: string}> = ({f, items, exitAt, y, max = 104, dots = false, rc}) => {
  if (!items.length || f < items[0].at) return null;
  const outK = exitAt === undefined ? 0 : ramp(f, exitAt, exitAt + 9, EASE.in);
  if (outK >= 1) return null;
  let idx = 0;
  items.forEach((it, i) => {
    if (f >= it.at) idx = i;
  });
  const it = items[idx];
  const lt = f - it.at;
  const inK = ramp(f, items[0].at, items[0].at + 7, EASE.out);
  const markW = it.kind === 'none' ? 0 : Math.min(104, max * 1.0);
  const size = fitSize(it.text, 'headline', 860 - markW - (markW ? 26 : 0), max, -0.01);
  const H = Math.max(size * 0.92, markW) + 96 + (dots ? 34 : 0);
  const sh = shake(f, it.at + 2, idx ? 7 : 9, 3, 3 + idx);
  const slabX = -1200 * (1 - inK) + 1200 * outK;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: -100, top: y - H / 2, width: 1280, height: H, transform: `translate(${(slabX + sh.x).toFixed(1)}px, ${sh.y.toFixed(1)}px) rotate(-2deg)`}}>
        <div style={{position: 'absolute', inset: 0, background: POST.charcoal, overflow: 'hidden', boxShadow: '0 26px 70px rgba(0,0,0,0.45)'}}>
          <WordmarkWall angle={-14} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: -14, height: 14, background: POST.red}} />
        <div style={{position: 'absolute', left: 100, top: 0, width: 1080, height: H - (dots ? 34 : 0), display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, transform: 'rotate(2deg)'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 26, transform: `scale(${slam(lt, 1.35, 3).toFixed(4)})`, opacity: Math.min(1, 0.3 + lt * 0.35)}}>
            {markW > 0 && <MarkDisc kind={it.kind === 'bad' ? 'bad' : 'good'} size={markW} k={popK(lt, 1, 9)} />}
            <div data-rc={`${rc}-${idx}`} style={{...HEAD, fontSize: size, color: it.color ?? POST.white}}>
              {it.text}
            </div>
          </div>
        </div>
        {dots && (
          <div style={{position: 'absolute', left: 100, width: 1080, bottom: 30, display: 'flex', justifyContent: 'center', gap: 18, transform: 'rotate(2deg)'}}>
            {items.map((_, i) => (
              <div key={i} style={{width: i === idx ? 54 : 16, height: 16, borderRadius: 8, background: i <= idx ? E.good : 'rgba(255,255,255,0.25)'}} />
            ))}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ── A: trail entrance ──────────────────────────────────────────────────────────────────────────
const T = TRAIL_ENTRANCE;
const YN = T.laneY.near;
const YF = T.laneY.far;
const SN = T.scaleAt(YN);
const SF_ = T.scaleAt(YF);
const PLAN_STOP_X = T.stopRearX(BIKE.classic.frontX, YN);
const STOP_F = 14;

/** constant deceleration from the frame edge to the stop at STOP_F (bike already in shot on frame 0) */
const planX = (f: number) => {
  const u = Math.max(0, Math.min(1, f / STOP_F));
  return PLAN_STOP_X - 170 * (1 - u) * (1 - u);
};

const Entrance: React.FC<{f: number; planTilt?: number; dab?: number}> = ({f, planTilt = 0, dab = 0}) => {
  const u = Math.max(0, Math.min(1, f / STOP_F));
  const v = 16 * (1 - u);
  // braking dive, then a small rebound at the stop
  const dive = f < STOP_F ? 2.2 * ramp(f, 0, 6) : 2.2 * Math.exp(-(f - STOP_F) / 4) * Math.cos((f - STOP_F) * 0.7);
  const pose = dab > 0 ? footDab('classic', dab) : seatedRelaxed('classic');
  // the Captain rolls up on the far lane and stops a bike-length back; Nomad arrives behind
  const cK = ramp(f, -4, STOP_F + 12, EASE.out);
  const capX = 10 - 360 * (1 - cK);
  const nK = ramp(f, 4, 60, EASE.out);
  const nomX = -470 - 420 * (1 - nK);
  return (
    <TrailEntrance frame={f}>
      <Place x={nomX} y={YF + 6} s={T.scaleAt(YF + 6)}>
        <MotoRider variant={BIKE_OF.NOMAD.variant} look={LOOK.NOMAD} frame={f + 11} speed={10 * (1 - nK)} />
      </Place>
      <Place x={capX} y={YF} s={SF_}>
        <MotoRider variant="ronin" look={LOOK.CAPTAIN} frame={f + 5} speed={12 * (1 - cK)} pose={seatedRelaxed('ronin')} headTilt={f > 40 ? -2 : 0} brakeLight={cK < 0.98 && f > 2} />
      </Place>
      <Place x={planX(f)} y={YN} s={SN}>
        <MotoRider variant="classic" livery="halcyon-green" look={LOOK.PLAN} frame={f} speed={v} lean={dive} brakeLight={f < STOP_F + 8} pose={pose} headTilt={planTilt} />
      </Place>
      {/* little dust kiss where the tyre stops on the edge */}
      <DustPuff f={f} at={STOP_F - 1} x={PLAN_STOP_X + BIKE.classic.wheelbase * SN} y={YN} s={SN * 0.7} />
    </TrailEntrance>
  );
};

// ── B: overhead practice pad (drone shot) ──────────────────────────────────────────────────────
const OS = 2.0; // px per cm overhead
/** Light-grey concrete pad seen from above, the firm dirt area on the right, painted marks. */
const OverheadPad: React.FC<{f: number; children?: React.ReactNode}> = ({children}) => {
  const slab = 350 * OS;
  const dirtX = 900;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{display: 'block', overflow: 'visible'}}>
        <defs>
          <linearGradient id="s1-pad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#D4D6D6" />
            <stop offset="1" stopColor={P3.concrete} />
          </linearGradient>
        </defs>
        <rect x={-400} y={-400} width={1880} height={2720} fill="url(#s1-pad)" />
        {/* slab joints */}
        {Array.from({length: 8}).map((_, i) => (
          <line key={`r${i}`} x1={-200} x2={dirtX} y1={-60 + i * slab} y2={-60 + i * slab} stroke="#A9ACAE" strokeWidth={3} />
        ))}
        {Array.from({length: 4}).map((_, i) => (
          <line key={`c${i}`} x1={-90 + i * slab} x2={-90 + i * slab} y1={-200} y2={2120} stroke="#A9ACAE" strokeWidth={3} />
        ))}
        {/* concrete mottling */}
        {Array.from({length: 140}).map((_, i) => (
          <circle key={i} cx={-100 + ((hash(i * 1.7) + 1) / 2) * 1000} cy={-100 + ((hash(i * 2.9) + 1) / 2) * 2100} r={2 + ((hash(i * 5.3) + 1) / 2) * 5} fill={i % 2 ? '#B3B6B8' : '#DADCDC'} opacity={0.6} />
        ))}
        {/* painted lane: white edge lines, start line, yellow stop box */}
        <rect x={86} y={-200} width={10} height={2320} fill="#F4F4EF" opacity={0.85} />
        <rect x={86} y={1560} width={250} height={12} fill="#F4F4EF" opacity={0.9} />
        <rect x={110} y={300} width={200} height={150} fill="none" stroke="#F2C230" strokeWidth={9} strokeDasharray="26 14" />
        {/* firm dirt area beyond the pad edge */}
        <path d={`M ${dirtX} -400 L 1500 -400 L 1500 2320 L ${dirtX} 2320 Z`} fill={P3.soil} />
        <path d={`M ${dirtX} -200 L ${dirtX + 14} -200 L ${dirtX + 14} 2120 L ${dirtX} 2120 Z`} fill={P3.soilShade} opacity={0.6} />
        {Array.from({length: 120}).map((_, i) => (
          <ellipse key={i} cx={dirtX + 20 + ((hash(i * 3.3) + 1) / 2) * 200} cy={-100 + ((hash(i * 7.1) + 1) / 2) * 2100} rx={2 + ((hash(i * 1.1) + 1) / 2) * 4} ry={1.5 + ((hash(i * 4.4) + 1) / 2) * 3} fill={i % 3 ? P3.gravelLight : P3.soilShade} opacity={0.8} />
        ))}
        {/* soft cones parked at the side of the pad */}
        {[
          [120, 520],
          [840, 520],
          [120, 1580],
          [840, 1580],
        ].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(1.5)`}>
            <ellipse cx={10} cy={10} rx={26} ry={26} fill="#000" opacity={0.15} />
            <rect x={-24} y={-24} width={48} height={48} rx={8} fill={E.cone} />
            <circle r={17} fill={E.coneDark} />
            <circle r={13} fill="#FFFFFF" />
            <circle r={8} fill={E.cone} />
          </g>
        ))}
        {children}
      </svg>
    </AbsoluteFill>
  );
};

/** U-turn path (overhead px): up the left side, round the top, down the right. u = 0..1. */
const UT = {x0: 250, y0: 1520, yTurn: 880, r: 290};
const uLen = (() => {
  const a = UT.y0 - UT.yTurn;
  const b = Math.PI * UT.r;
  return {a, b, total: a + b + 300};
})();
const uPoint = (d: number) => {
  const {a, b} = uLen;
  if (d <= a) return {x: UT.x0, y: UT.y0 - d, h: 0};
  if (d <= a + b) {
    const th = (d - a) / UT.r; // 0..π
    return {x: UT.x0 + UT.r - UT.r * Math.cos(th), y: UT.yTurn - UT.r * Math.sin(th), h: (th * 180) / Math.PI};
  }
  return {x: UT.x0 + 2 * UT.r, y: UT.yTurn + (d - a - b), h: 180};
};
/** distance along the path at local frame t of the overhead shot (slowing as the wobble grows) */
const uDist = (t: number, dur: number) => {
  const u = Math.min(1, t / dur);
  // slowing down as it gets heavier: speed falls to ~45 % by the end
  return 120 + 1100 * (u - 0.28 * u * u);
};
/** wobble: lateral offset px and heading wiggle deg, growing as speed drops */
const wob = (t: number, dur: number) => {
  const g = 0.35 + 0.9 * Math.min(1, t / dur);
  return {off: g * (9 * Math.sin(t * 0.42) + 5 * Math.sin(t * 0.91 + 1)), dh: g * (6 * Math.sin(t * 0.42 + 0.9) + 3.5 * Math.sin(t * 0.77))};
};

const UTurn: React.FC<{f: number; t: number; dur: number}> = ({f, t, dur}) => {
  // trace of the wobbly line ridden so far
  const pts: string[] = [];
  for (let k = 0; k <= t; k += 1) {
    const d = uDist(k, dur);
    const p = uPoint(d);
    const w = wob(k, dur);
    const hr = (p.h * Math.PI) / 180;
    pts.push(`${(p.x + Math.cos(hr) * w.off).toFixed(1)} ${(p.y + Math.sin(hr) * w.off).toFixed(1)}`);
  }
  const d = uDist(t, dur);
  const p = uPoint(d);
  const w = wob(t, dur);
  const hr = (p.h * Math.PI) / 180;
  const x = p.x + Math.cos(hr) * w.off;
  const y = p.y + Math.sin(hr) * w.off;
  // the bike's rear axle trails the path point; MotoTopDown is drawn heading UP with origin at the rear axle?
  return (
    <g>
      {/* intended line, faint */}
      <path d={`M ${UT.x0} ${UT.y0 + 200} L ${UT.x0} ${UT.yTurn} A ${UT.r} ${UT.r} 0 0 1 ${UT.x0 + 2 * UT.r} ${UT.yTurn} L ${UT.x0 + 2 * UT.r} ${UT.y0}`} fill="none" stroke="#FFFFFF" strokeWidth={6} strokeDasharray="4 22" strokeLinecap="round" opacity={0.55} />
      {pts.length > 1 && (
        <>
          <polyline points={pts.join(' ')} fill="none" stroke="#2A2B2F" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" opacity={0.16} />
          <polyline points={pts.join(' ')} fill="none" stroke="#2A2B2F" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" opacity={0.3} />
        </>
      )}
      <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(p.h + w.dh).toFixed(2)}) scale(${OS})`}>
        <MotoTopDown variant="himalayan" livery="hanle-black" look={LOOK.CREATOR} frame={f} headlight={false} headYaw={-w.dh * 2} />
      </g>
    </g>
  );
};

// ── C/D: practice pad, side view ───────────────────────────────────────────────────────────────
const PG = PRACTICE;
const CRE = {x: 380, y: 1330}; // Creator's Himalayan rear axle (world px, paved focus, facing right)
const CRE_S = PG.scaleAt(CRE.y);

const PadSide: React.FC<{f: number; dab: number; captain?: {pose: ArmPose; turn: number} | null; tilt?: number}> = ({f, dab, captain = null, tilt}) => (
  <PracticeGround frame={f} focus="paved">
    {/* background crew on the pad */}
    <Place x={760} y={1130} s={PG.scaleAt(1130)}>
      <MotoRider variant={BIKE_OF.LATIF.variant} look={null} frame={f} speed={0} headlight={false} />
    </Place>
    <Place x={1000} y={1150} s={PG.scaleAt(1150)}>
      <RiderFront look={LOOK.LATIF} frame={f + 7} pose="crossed" headTurn={-0.5} />
    </Place>
    <Place x={CRE.x} y={CRE.y} s={CRE_S}>
      <MotoRider variant="himalayan" livery="hanle-black" look={LOOK.CREATOR} frame={f} speed={0} pose={footDab('himalayan', dab)} headTilt={tilt ?? POSE_HEAD_TILT.footDab * dab} />
    </Place>
    {captain && (
      <Place x={800} y={1760} s={PG.scaleAt(1760)}>
        <RiderFront look={LOOK.CAPTAIN} frame={f} pose={captain.pose} headTurn={captain.turn} />
      </Place>
    )}
  </PracticeGround>
);

// ── E: Captain beside his Ronin, Plan with his Classic (practice ground, paved focus) ───────────
const RON = {x: 40, y: 1400};
const CAP_SPOT = {x: 360, y: 1560};
const PLAN_SPOT = {x: 800, y: 1560};
const CLA = {x: 470, y: 1690};

const Start: React.FC<{f: number; capPose: ArmPose; planPose: ArmPose; capTurn?: number; planTurn?: number}> = ({f, capPose, planPose, capTurn = 0.45, planTurn = -0.3}) => (
  <PracticeGround frame={f} focus="paved" pan={-60}>
    <Place x={RON.x} y={RON.y} s={PG.scaleAt(RON.y)}>
      <MotoRider variant="ronin" look={null} frame={f} speed={0} headlight={false} />
    </Place>
    <Place x={CAP_SPOT.x} y={CAP_SPOT.y} s={PG.scaleAt(CAP_SPOT.y)}>
      <RiderFront look={LOOK.CAPTAIN} frame={f} pose={capPose} headTurn={capTurn} headPitch={capPose === 'pointDown' ? 0.15 : 0} />
    </Place>
    <Place x={PLAN_SPOT.x} y={PLAN_SPOT.y} s={PG.scaleAt(PLAN_SPOT.y)}>
      <RiderFront look={LOOK.PLAN} frame={f + 9} pose={planPose} headTurn={planTurn} />
    </Place>
    <Place x={CLA.x} y={CLA.y} s={PG.scaleAt(CLA.y)}>
      <MotoRider variant="classic" livery="halcyon-green" look={null} frame={f} speed={0} headlight={false} />
    </Place>
  </PracticeGround>
);

export const S1Hesitation: React.FC = () => {
  const f = useSF('hesitation');
  const p01 = bt('hesitation', 'p01_notadv');
  const cut = bt('hesitation', 'cut');
  const dab = bt('hesitation', 'dab');
  const c01 = bt('hesitation', 'c01_see');
  const c02 = bt('hesitation', 'c02_start');
  const title = bt('hesitation', 'title');
  const wADV = lWordOf('hesitation', 'e3_p01_notadv', 'ADV');
  const wIM = lWordOf('hesitation', 'e3_p01_notadv', "I'M");
  const wBIKE = lWordOf('hesitation', 'e3_c01_see', 'BIKE');
  const wBUY = lWordOf('hesitation', 'e3_c01_see', 'BUYING');
  const wRIDING = lWordOf('hesitation', 'e3_c01_see', 'RIDING');
  const c01End = c01.from + c01.len;

  // E — c02 (Captain beside his Ronin, gesturing at Plan's Classic) → title (the group shot)
  if (f >= c01End) {
    const inTitle = f >= title.from - 2;
    const pointing = f >= c02.from + 4 && f < title.from + 20;
    const c: CamP = inTitle
      ? {s: 1.2 + 0.05 * ramp(f, title.from, title.from + title.len, EASE.inOut), fx: 520, fy: 1560}
      : {s: 1.55 + 0.06 * ramp(f, c01End, title.from, EASE.inOut), fx: 520, fy: 1500};
    return (
      <CamAt c={c}>
        <Start
          f={f}
          capPose={pointing ? 'pointDown' : f >= title.from + 20 ? 'thumbsUp' : 'handsOnHips'}
          planPose={f >= title.from + 12 ? 'thumbsUp' : f >= c02.from + 16 ? 'shrug' : 'idle'}
          capTurn={pointing ? 0.4 : 0.15}
          planTurn={f >= title.from + 12 ? -0.15 : -0.45}
        />
      </CamAt>
    );
  }

  // D — "See that?" the Captain, arms crossed, the Creator stalled behind him
  if (f >= c01.from && f < wBUY + 10) {
    const c: CamP = {s: 1.32 + 0.05 * ramp(f, c01.from, wBUY + 10), fx: 760, fy: 1760};
    return (
      <CamAt c={c}>
        <PadSide f={f} dab={1} tilt={10} captain={{pose: 'crossed', turn: -0.6}} />
      </CamAt>
    );
  }

  // D' — "…an adventure bike ✓ doesn't come with adventure riding skills ✗"
  if (f >= wBUY + 10 && f < c01End) {
    const c: CamP = {s: 1.75 + 0.08 * ramp(f, wBUY + 10, c01End, EASE.inOut), fx: 380, fy: 1430};
    const tankA = camPt(c, rig(CRE.x, CRE.y, CRE_S, [98, -88]));
    const helmA = camPt(c, rig(CRE.x, CRE.y, CRE_S, footDab('himalayan', 1).head));
    return (
      <AbsoluteFill>
        <CamAt c={c}>
          <PadSide f={f} dab={1} tilt={6 + 4 * Math.sin(f * 0.25) * ramp(f, wRIDING, wRIDING + 6)} />
        </CamAt>
        <Label f={f} at={wBIKE - 12} anchor={tankA} label={[tankA[0] - 24, 430]} text="ADVENTURE BIKE" kind="good" rc="s1-advbike" side="left" size={42} />
        <Label f={f} at={wRIDING - 10} anchor={helmA} label={[helmA[0] - 24, 590]} text="RIDING SKILLS" kind="bad" rc="s1-skills" side="left" size={42} />
      </AbsoluteFill>
    );
  }

  // C — the foot dab (the groove stops dead)
  if (f >= dab.from) {
    const r = dabReach(f, dab.from - 4, 5, 400, 10);
    const sh = shake(f, dab.from + 1, 12, 3.5, 7);
    const c: CamP = {s: 2.05, fx: 470, fy: 1420, x: sh.x, y: sh.y};
    const foot = camPt(c, rig(CRE.x, CRE.y, CRE_S, [BIKE.himalayan.pose.foot[0] + 8, 0]));
    return (
      <AbsoluteFill>
        <CamAt c={c}>
          <PadSide f={f} dab={r} />
        </CamAt>
        <AbsoluteFill>
          <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
            <DustPuff f={f} at={dab.from + 1} x={foot[0]} y={foot[1]} s={2.6} color="#E6E6E2" />
          </svg>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // B — overhead: the slow, wobbly U-turn
  if (f >= cut.from) {
    const t = f - cut.from;
    const dur = dab.from - cut.from;
    const z = 1.0 + 0.08 * ramp(t, 0, dur, EASE.inOut);
    const bp = uPoint(uDist(t, dur));
    return (
      <AbsoluteFill>
        <Cam s={z} fx={540} fy={900} x={(540 - bp.x) * 0.3} y={(900 - bp.y) * 0.4}>
          <OverheadPad f={f}>
            <UTurn f={f} t={t} dur={dur} />
          </OverheadPad>
        </Cam>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.3) 100%)'}} />
      </AbsoluteFill>
    );
  }

  // A3 — Plan's 4th-wall "no" on "I'm not taking it in there."
  if (f >= wIM) {
    return (
      <AbsoluteFill>
        <Blurred blur={16} dim={0.25}>
          <Entrance f={f} dab={1} />
        </Blurred>
        <CaptainToCamera frame={f - wIM} duration={cut.from - wIM} look={LOOK.PLAN} pose="crossed" variant="done" turnFrom={1} turnAt={2} shakeAt={30} background="transparent" push={0.07} />
      </AbsoluteFill>
    );
  }

  // A2 — on "ADV": his road tyre at the dirt edge, the trail beyond
  if (f >= wADV) {
    const k = ramp(f, wADV, wIM, EASE.inOut);
    const c: CamP = {s: 2.6 + 0.25 * k, fx: 683 + 20 * k, fy: 1534};
    return (
      <CamAt c={c}>
        <Entrance f={f} dab={1} planTilt={16} />
      </CamAt>
    );
  }

  // A1 — the hook: roll up, brake, stop at the edge; push in on Plan for his line
  // wide on the crew → crash-zoom on the stop (comic hit) → slow push to the two-shot
  const wide: CamP = {s: 1.22, fx: 300, fy: 1561};
  const hit: CamP = {s: 1.6, fx: 300, fy: 1561};
  const two: CamP = {s: 1.9, fx: 243, fy: 1562};
  const c = f < p01.from ? camMix(wide, hit, ramp(f, STOP_F, STOP_F + 5, EASE.out)) : camMix(hit, two, ramp(f, p01.from, wADV - 4, EASE.inOut));
  const dabK = ramp(f, STOP_F + 2, STOP_F + 10, EASE.out);
  return (
    <CamAt c={c}>
      <Entrance f={f} dab={dabK} planTilt={f > STOP_F + 6 ? 6 + 6 * ramp(f, p01.from + 20, wADV) : 0} />
    </CamAt>
  );
};
