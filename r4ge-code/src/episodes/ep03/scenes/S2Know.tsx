import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PRACTICE, PracticeGround} from '../../../components/env/ep03/PracticeGround';
import {ConeSide} from '../../../components/env/ep03/Cones';
import {BIKE, MotoRider} from '../../../components/moto';
import {seatedRelaxed} from '../../../components/moto/poses';
import {RiderFront, type ArmPose} from '../../../components/characters';
import {MotorcycleCapabilityComparison} from '../../../components/hud/ep03/MotorcycleCapabilityComparison';
import {GearCallouts, GEAR_DEFAULT} from '../../../components/hud/ep03/GearCallouts';
import {CheckList} from '../../../components/hud/ep03/CheckList';
import {EASE, ramp} from '../../../lib/anim';
import {lWordOf} from '../timeline';
import {BIKE_OF, Blurred, LOOK, Place, bt, useSF, type Who} from './common';
import {CamAt, Label, Phrase, camMix, camPt, type CamP} from './S1Hesitation';

/**
 * 2. KNOW YOUR MOTORCYCLE (526..1085), the practice ground.
 *  A  arrive: four stock bikes side by side (Classic, Ronin, Himalayan, Xpulse), each rider behind his own.
 *  B  "So… my Classic can actually do this?" — push in on Plan behind his Classic.
 *  C  "You don't need modifications…" — pull back over the four stock bikes: NO MODS NEEDED ✓.
 *  D  "…understand your TYRES, ground CLEARANCE and your bike's LIMITS" — the capability board,
 *     one metric per word (tyres → clearance → ergonomics/limits), over the blurred lineup.
 *  E  "Wear your riding GEAR." — gear callouts on Plan.
 *  F  "Find a SAFE PRACTICE AREA." — the open practice ground, the pad + the firm dirt.
 *  G  "Start on FIRM, FLAT GROUND." — Plan rolls off the pad onto the firm dirt, camera pans with him.
 *  H  check: CHECK YOUR TYRES / BRAKES / RIDING GEAR / LIMITS (a tick on each).
 */
const PG = PRACTICE;
/** the four stock bikes parked side by side (screen px at LINE_PAN), alternating depth so they tuck together */
const LINE_PAN = 120;
const LINE: {who: Who; x: number; y: number}[] = [
  {who: 'NOMAD', x: 820, y: 1268},
  {who: 'CAPTAIN', x: 300, y: 1268},
  {who: 'CREATOR', x: 540, y: 1332},
  {who: 'PLAN', x: 40, y: 1332},
];
/** rider standing just behind his parked bike (screen px at LINE_PAN) */
const behind = (who: Who) => {
  const b = LINE.find((l) => l.who === who)!;
  const y = b.y - 24;
  return {x: b.x + 66 * PG.scaleAt(b.y), y, s: PG.scaleAt(y)};
};

/** `shift` moves the camera along the lineup (a real dolly: the far layers parallax). */
const Lineup: React.FC<{f: number; shift?: number; poses?: Partial<Record<Who, ArmPose>>; turns?: Partial<Record<Who, {headTurn?: number; headPitch?: number}>>}> = ({f, shift = 0, poses = {}, turns = {}}) => (
  <PracticeGround frame={f} pan={LINE_PAN + shift}>
    {/* soft cones waiting on the dirt, behind the bikes */}
    {[
      [1240, 1150],
      [1420, 1170],
      [1600, 1190],
    ].map(([x, y], i) => (
      <Place key={i} x={x} y={y} s={PG.scaleAt(y)}>
        <ConeSide />
      </Place>
    ))}
    {LINE.map(({who, x, y}, i) => {
      const r = behind(who);
      return (
        <g key={who}>
          <Place x={r.x + LINE_PAN} y={r.y} s={r.s}>
            <RiderFront look={LOOK[who]} frame={f + i * 6} pose={poses[who] ?? 'idle'} {...(turns[who] ?? {})} />
          </Place>
          <Place x={x + LINE_PAN} y={y} s={PG.scaleAt(y)}>
            <MotoRider variant={BIKE_OF[who].variant} livery={BIKE_OF[who].livery} look={null} frame={f} speed={0} headlight={false} />
          </Place>
        </g>
      );
    })}
  </PracticeGround>
);

/** the open practice ground with the pad-only road bikes parked on the pad (F, G, H) */
const Ground: React.FC<{f: number; pan: number; plan?: {x: number; speed: number} | null}> = ({f, pan, plan = null}) => (
  <PracticeGround frame={f} pan={pan}>
    {/* road bikes stay on the paved pad */}
    <Place x={170} y={1180} s={PG.scaleAt(1180)}>
      <MotoRider variant={BIKE_OF.LATIF.variant} look={null} frame={f} speed={0} headlight={false} />
    </Place>
    <Place x={-10} y={1250} s={PG.scaleAt(1250)}>
      <MotoRider variant={BIKE_OF.CHAPRII.variant} look={null} frame={f} speed={0} headlight={false} />
    </Place>
    <Place x={470} y={1200} s={PG.scaleAt(1200)}>
      <RiderFront look={LOOK.LATIF} frame={f + 5} pose="crossed" headTurn={0.3} />
    </Place>
    <Place x={560} y={1215} s={PG.scaleAt(1215)}>
      <RiderFront look={LOOK.CHAPRII} frame={f + 11} pose="handsOnHips" headTurn={0.4} />
    </Place>
    {/* soft cones on the dirt */}
    {[
      [1640, 1120],
      [1800, 1150],
      [1960, 1125],
      [2080, 1160],
    ].map(([x, y], i) => (
      <Place key={i} x={x} y={y} s={PG.scaleAt(y)}>
        <ConeSide />
      </Place>
    ))}
    {plan && (
      <Place x={plan.x} y={RIDE_Y} s={PG.scaleAt(RIDE_Y)}>
        <MotoRider variant="classic" livery="halcyon-green" look={LOOK.PLAN} frame={f} speed={plan.speed} pose={seatedRelaxed('classic')} headTilt={-2} />
      </Place>
    )}
  </PracticeGround>
);
const RIDE_Y = 1340;
const PLAN_START = 300;
const PLAN_END = 1320;

export const S2Know: React.FC = () => {
  const f = useSF('know');
  const p02 = bt('know', 'p02_classic');
  const c03 = bt('know', 'c03_basics');
  const c04 = bt('know', 'c04_gearup');
  const check = bt('know', 'check');
  const w = (id: string, word: string, after = 0) => lWordOf('know', id, word, after);
  const wDO = w('e3_p02_classic', 'DO');
  const wMODS = w('e3_c03_basics', 'MODIFICATIONS');
  const wBUT = w('e3_c03_basics', 'BUT');
  const wTYRES = w('e3_c03_basics', 'TYRES');
  const wGROUND = w('e3_c03_basics', 'GROUND');
  const wBIKES = w('e3_c03_basics', "BIKE'S");
  const wLIMITS = w('e3_c03_basics', 'LIMITS');
  const wFIND = w('e3_c04_gearup', 'FIND');
  const wSAFE = w('e3_c04_gearup', 'SAFE');
  const wSTART = w('e3_c04_gearup', 'START');
  const wFIRM = w('e3_c04_gearup', 'FIRM');
  const boardAt = wBUT + 8;
  const checkAt = check.from - 10;
  const gearAt = c04.from - 15;

  // H — CHECK YOUR: tyres / brakes / riding gear / limits
  if (f >= checkAt) {
    const items = [
      {label: 'TYRES', at: checkAt + 12, icon: 'tyre' as const},
      {label: 'BRAKES', at: checkAt + 20, icon: 'brake' as const},
      {label: 'RIDING GEAR', at: checkAt + 28, icon: 'gear' as const},
      {label: 'LIMITS', at: checkAt + 36, icon: 'limit' as const},
    ];
    return (
      <AbsoluteFill>
        <Blurred blur={12} dim={0.3}>
          <Ground f={f} pan={PG.pan.dirt} plan={{x: PLAN_END, speed: 0}} />
        </Blurred>
        <CheckList frame={f} at={checkAt} items={items} y={360} />
      </AbsoluteFill>
    );
  }

  // G — "Start on firm, flat ground": Plan rolls off the pad onto the firm dirt, the camera pans with him
  if (f >= wSTART - 6) {
    const t0 = wSTART - 6;
    const k = ramp(f, t0, checkAt + 4, EASE.inOut);
    const x = PLAN_START + (PLAN_END - PLAN_START) * k;
    const pan = Math.max(0, Math.min(980, x - 330));
    const c: CamP = {s: 1.25, fx: 540, fy: 1900};
    const ground = camPt(c, [x + (BIKE.classic.frontX + 70) * PG.scaleAt(RIDE_Y) - pan, RIDE_Y + 6]);
    const speed = 8 * Math.sin(Math.PI * k);
    return (
      <AbsoluteFill>
        <CamAt c={c}>
          <Ground f={f} pan={pan} plan={{x, speed}} />
        </CamAt>
        <Label f={f} at={wFIRM - 12} anchor={ground} label={[Math.min(980, ground[0] + 30), 690]} text="FIRM, FLAT GROUND" kind="good" rc="s2-firm" side="left" size={42} />
      </AbsoluteFill>
    );
  }

  // F — "Find a safe practice area": the open ground, pad + firm dirt
  if (f >= wFIND) {
    const k = ramp(f, wFIND, wSTART - 6, EASE.inOut);
    const pan = 150 + 140 * k;
    const c: CamP = {s: 1.2 + 0.06 * k, fx: 540, fy: 1650};
    const board = camPt(c, [1030 - pan, PG.fenceY + 6 - 172 * PG.scaleAt(PG.fenceY + 6)]);
    return (
      <AbsoluteFill>
        <CamAt c={c}>
          <Ground f={f} pan={pan} plan={{x: PLAN_START, speed: 0}} />
        </CamAt>
        <Label f={f} at={wSAFE - 10} anchor={board} label={[board[0] - 30, 620]} text="SAFE PRACTICE AREA" kind="good" rc="s2-area" side="left" size={42} />
      </AbsoluteFill>
    );
  }

  // E — "Wear your riding gear": callouts on Plan
  if (f >= gearAt) {
    const items = GEAR_DEFAULT.map((it, i) => ({...it, at: gearAt + 4 + i * 6}));
    return (
      <AbsoluteFill>
        <Blurred blur={14} dim={0.3}>
          <Lineup f={f} />
        </Blurred>
        <GearCallouts frame={f} at={gearAt} items={items} look={LOOK.PLAN} rider={{x: 540, y: 1250, s: 5.0 + 0.15 * ramp(f, gearAt, wFIND)}} size={40} reach={176} />
      </AbsoluteFill>
    );
  }

  // D — the capability board, keyed to TYRES → CLEARANCE → LIMITS
  if (f >= boardAt) {
    return (
      <AbsoluteFill>
        <Blurred blur={14} dim={0.32}>
          <Lineup f={f} shift={-160 * ramp(f, boardAt, gearAt)} />
        </Blurred>
        {/* slow push on the board so the held reads never go static */}
        <AbsoluteFill style={{transform: `scale(${(1 + 0.022 * ramp(f, boardAt, gearAt)).toFixed(4)})`, transformOrigin: '540px 1268px'}}>
          <MotorcycleCapabilityComparison frame={f} at={boardAt} tyresAt={wTYRES - 2} clearanceAt={wGROUND - 2} ergoAt={Math.round((wBIKES + wLIMITS) / 2)} y={250} />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // A–C — the lineup: arrive → push in on Plan → dolly along the four stock bikes
  // camera = Cam zoom + a dolly along the row (shift, px); Cam focus stays inside the frame
  const planX = behind('PLAN').x;
  const wide = {c: {s: 1.05, fx: 540, fy: 1920} as CamP, shift: 0};
  const onPlan = {c: {s: 2.3, fx: 540, fy: 1391} as CamP, shift: planX + 20 - 540};
  const dolly = (cx: number) => ({c: {s: 1.5, fx: 540, fy: 1400} as CamP, shift: cx - 540});
  const mix = (a: typeof wide, b: typeof wide, t: number) => ({c: camMix(a.c, b.c, t), shift: a.shift + (b.shift - a.shift) * t});
  const cam =
    f < p02.from - 4
      ? mix({...wide, c: {...wide.c, s: 1.0}}, wide, ramp(f, 0, p02.from, EASE.out))
      : f < c03.from - 6
        ? mix(wide, onPlan, ramp(f, p02.from - 4, p02.from + 12, EASE.inOut))
        : f < c03.from + 14
          ? mix(onPlan, dolly(300), ramp(f, c03.from - 6, c03.from + 14, EASE.inOut))
          : dolly(300 + 540 * ramp(f, c03.from + 14, boardAt, EASE.inOut));
  const c = cam.c;
  const planPose: ArmPose = f >= wDO - 2 && f < c03.from + 10 ? 'shrug' : 'idle';
  return (
    <AbsoluteFill>
      <CamAt c={c}>
        <Lineup
          f={f}
          shift={cam.shift}
          poses={{PLAN: planPose, CAPTAIN: f >= c03.from ? 'handsOnHips' : 'idle', CREATOR: 'idle', NOMAD: 'crossed'}}
          turns={{
            PLAN: {headPitch: f < wDO - 2 ? 0.35 : 0, headTurn: f < wDO - 2 ? 0.2 : -0.1},
            CAPTAIN: {headTurn: -0.5},
            CREATOR: {headTurn: -0.4},
            NOMAD: {headTurn: -0.3},
          }}
        />
      </CamAt>
      <Phrase f={f} items={[{text: 'NO MODS NEEDED', at: wMODS + 4}]} exitAt={boardAt - 10} y={560} rc="s2-nomods" />
    </AbsoluteFill>
  );
};

