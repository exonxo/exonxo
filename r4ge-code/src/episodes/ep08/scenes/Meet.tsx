import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS} from '../../../brand/tokens';
import {SeatedFront} from '../../../components/characters';
import {C4, Pill, T, pk} from '../../../components/edu4/kit';
import {Dhaba, DHABA} from '../../../components/env/Dhaba';
import {DHABA_TABLE, DhabaTableBack, DhabaTableFront} from '../../../components/env/DhabaTable';
import {KolkataMeetPoint, MEETPOINT} from '../../../components/env/KolkataMeetPoint';
import {MotoRider} from '../../../components/moto';
import {EASE, ramp} from '../../../lib/anim';
import {Stamp} from './Chat';
import {BIKE_OF, Flash, Focus, FrameSvg, LOOK, Parked, Place, Stander, bt, mix, useSF, type Act, type Who} from './common';

/* ---------- the meetup point, Sunday 6 AM ---------- */
export const RX: Partial<Record<Who, number>> = {HUNTER: 130, CREATOR: 295, LATIF: 450, CAPTAIN: 625, PLAN: 815};
const ORDER: Who[] = ['HUNTER', 'CREATOR', 'LATIF', 'CAPTAIN', 'PLAN'];
const SLOT: Partial<Record<Who, number>> = {LATIF: 0, CAPTAIN: 1, PLAN: 2, HUNTER: 3, CREATOR: 4};
const ry = (who: Who) => 1520 + (ORDER.indexOf(who) % 2) * 24;
export const headY = (who: Who) => ry(who) - 150 * MEETPOINT.scaleAt(ry(who));
type Acts = Partial<Record<Who, Act>>;
export const Crew: React.FC<{f: number; who: Who[]; bikes: Who[]; acts?: Acts; light?: number; children?: React.ReactNode}> = ({f, who, bikes, acts = {}, light = 0.35, children}) => (
  <KolkataMeetPoint frame={f} light={light} noTaxi>
    {bikes.map((b) => { const s = MEETPOINT.bikeSlots[SLOT[b]!]; return <Parked key={b} who={b} f={f} x={s.x} y={s.y} s={s.s} />; })}
    {ORDER.filter((p) => who.includes(p)).map((p, i) => <Stander key={p} who={p} f={f + i * 7} x={RX[p]!} y={ry(p)} s={MEETPOINT.scaleAt(ry(p))} a={acts[p]} />)}
    {children}
  </KolkataMeetPoint>
);
/** all five wait: the two silent riders in the background of every later meetup shot */
const IDLE: Acts = {HUNTER: {pose: 'idle', turn: 0.5}, CREATOR: {pose: 'crossed', turn: 0.4}, LATIF: {pose: 'idle', turn: 0.3}};

const ALL: Who[] = ['HUNTER', 'CREATOR', 'LATIF', 'CAPTAIN', 'PLAN'];
const THREE: Who[] = ['LATIF', 'CAPTAIN', 'PLAN'];
/* ---------- 2. Sunday morning reality ---------- */
export const TITLE_AT = bt('reality', 'title').from;
export const Reality: React.FC = () => {
  const f = useSF();
  const AR = bt('reality', 'arrive'), WA = bt('reality', 'watch'), C1 = bt('reality', 'c01_early'), L1 = bt('reality', 'l01_wrong'), LO = bt('reality', 'look'), TW = bt('reality', 'two'), TI = bt('reality', 'title');
  if (f < WA.from) {
    // wide: two riders, two bikes, an empty road; then one more engine
    const l = f - AR.from;
    const k = ramp(l, 0, 38, EASE.out);
    const s0 = MEETPOINT.bikeSlots[0];
    const turn = f < AR.from ? 0 : -0.85 * ramp(l, 4, 14, EASE.inOut);
    return (
      <AbsoluteFill>
        <Focus s={mix(1.14, 1.2, ramp(f, 0, WA.from))} px={540} py={1250} cy={1140}>
          <Crew f={f} who={['CAPTAIN', 'PLAN']} bikes={['CAPTAIN', 'PLAN']} acts={{CAPTAIN: {pose: f < AR.from ? 'watch' : 'handsOnHips', from: 'watch', k: ramp(l, 4, 12), pitch: f < AR.from ? 0.5 : 0, turn, tic: false}, PLAN: {pose: 'crossed', turn: f < AR.from ? 0.9 : mix(0.9, -0.85, ramp(l, 8, 20, EASE.inOut)), tic: false}}}>
            {f >= AR.from ? <Place x={mix(-900, s0.x, k)} y={s0.y} s={s0.s}><MotoRider {...BIKE_OF.LATIF} look={LOOK.LATIF} frame={f} speed={16 * (1 - k)} brakeLight={k > 0.4 && k < 0.99} headlight /></Place> : null}
          </Crew>
        </Focus>
        <FrameSvg><Pill x={540} y={336} t="SUNDAY, 6:00 AM" size={66} face="head" bg={C4.ink} k={pk(f, 3, 6)} rc="re-t" /></FrameSvg>
      </AbsoluteFill>
    );
  }
  if (f < LO.from) {
    // the watch, Latif, the watch again; then the two lines
    const l = f - WA.from;
    const toLatif = Math.max(ramp(l, 14, 20, EASE.inOut) * (1 - ramp(l, 26, 32, EASE.inOut)), ramp(f, C1.from - 5, C1.from + 2, EASE.inOut));
    const around = f < L1.from ? 0 : Math.sin(((f - L1.from) / L1.len) * Math.PI * 2.2) * 0.9;
    const acts: Acts = {
      CAPTAIN: {pose: f < C1.from - 5 ? (l > 30 ? 'watchTap' : 'watch') : 'watch', pitch: 0.55 * (1 - toLatif), turn: -0.85 * toLatif, tic: false, emote: f >= C1.from ? {kind: 'question', at: C1.from + 18, dur: 40} : undefined},
      LATIF: {pose: f < L1.from ? (l < 18 ? 'wave' : 'idle') : 'shrug', from: 'idle', k: f < L1.from ? 1 : ramp(f, L1.from, L1.from + 8), turn: f < L1.from ? 0.7 : around, tic: false, emote: f >= L1.from + 20 ? {kind: 'question', at: L1.from + 20 + 18, dur: 44} : undefined},
      PLAN: {pose: 'crossed', turn: -0.6, tic: false},
    };
    return <Focus s={mix(1.9, 2.0, ramp(f, WA.from, LO.from))} px={(RX.LATIF! + RX.CAPTAIN!) / 2} py={1170} cy={900}><Crew f={f} who={THREE} bikes={THREE} acts={acts} /></Focus>;
  }
  if (f < TW.from) {
    // the Classic rider looks one way down the empty road, then the other
    const l = f - LO.from;
    return <Focus s={2.35} px={RX.PLAN! - 30} py={1150} cy={900}><Crew f={f} who={THREE} bikes={THREE} acts={{PLAN: {pose: 'crossed', turn: mix(-0.95, 0.95, ramp(l, 6, 28, EASE.inOut)), tic: false}, CAPTAIN: {pose: 'watch', pitch: 0.5, tic: false}, LATIF: {turn: 0.6}}} /></Focus>;
  }
  // two more roll in: five of twenty-five
  const l = f - TW.from;
  if (f < TI.from) {
    const k = ramp(l, 0, 40, EASE.out);
    const v = 16 * (1 - k);
    const look = -0.9 * (1 - ramp(l, 34, 46));
    return (
      <AbsoluteFill>
        <Focus s={1.3} px={560} py={1250} cy={1050}>
          <Crew f={f} who={THREE} bikes={THREE} acts={{CAPTAIN: {pose: 'handsOnHips', turn: look, tic: false}, PLAN: {pose: 'crossed', turn: look, tic: false}, LATIF: {turn: look, tic: false}}}>
            <Place x={mix(-1350, 130, k)} y={1790} s={2.6}><MotoRider {...BIKE_OF.HUNTER} look={LOOK.HUNTER} frame={f} speed={v} brakeLight={k > 0.35 && k < 0.99} headlight /></Place>
            <Place x={mix(-820, 590, k)} y={1815} s={2.66}><MotoRider {...BIKE_OF.CREATOR} look={LOOK.CREATOR} frame={f} speed={v} brakeLight={k > 0.35 && k < 0.99} headlight /></Place>
          </Crew>
        </Focus>
        <FrameSvg><Stamp a="25 CONFIRMED" b="5 ARRIVED" k={pk(l, 16, 5)} y={410} strike={ramp(l, 24, 30)} /></FrameSvg>
      </AbsoluteFill>
    );
  }
  // all five, in a row, looking at you; the title lands on them
  const t = f - TI.from;
  return (
    <AbsoluteFill>
      <Focus s={mix(1.22, 1.27, ramp(t, 0, TI.len))} px={475} py={1250} cy={1070}>
        <Crew f={f} who={ALL} bikes={ALL} acts={{CAPTAIN: {pose: 'handsOnHips', tic: false}, PLAN: {pose: 'crossed', tic: false}, LATIF: {pose: 'idle', tic: false}, HUNTER: {pose: 'idle', tic: false}, CREATOR: {pose: 'crossed', tic: false}}} />
      </Focus>
      <FrameSvg>
        <g transform={`rotate(-3 540 420) translate(540 420) scale(${(1.3 - 0.3 * Math.min(1, pk(t, 0, 5))).toFixed(3)}) translate(-540 -420)`}>
          <rect x={60} y={292} width={960} height={270} rx={18} fill={COLORS.red} />
          <T x={540} y={410} t="100% COMING," size={104} face="head" fill="#FFFFFF" maxW={880} rc="ti-1" />
          <T x={540} y={520} t="BRO." size={104} face="head" fill={C4.ink} maxW={880} rc="ti-2" />
        </g>
      </FrameSvg>
      <Flash k={0.7 * (1 - ramp(t, 0, 5))} />
    </AbsoluteFill>
  );
};

/* ---------- cut-backs to the meetup: the Classic rider says what everyone thinks ---------- */
/** Close on the Classic rider with the Captain beside him. `stare` 0..1 = he turns to the camera; `phone` = phone in hand first. */
export const ClassicShot: React.FC<{f: number; from: number; line: number; zoom?: number; phone?: boolean; angry?: boolean}> = ({f, from, line, zoom = 0.0, phone, angry}) => {
  const l = f - from;
  const toCam = ramp(f, line - 14, line - 4, EASE.inOut);
  const acts: Acts = {
    ...IDLE,
    PLAN: {pose: phone && f < line - 12 ? 'phone' : angry ? 'handsOnHips' : 'crossed', from: phone ? 'phone' : 'crossed', k: phone ? ramp(f, line - 12, line - 4) : 1, pitch: phone ? 0.5 * (1 - toCam) : 0, turn: phone ? 0 : mix(-0.7, 0, toCam), tilt: f >= line ? 3 : 0, tic: false, mood: angry ? 'angry' : 'neutral', emote: angry && f >= line ? {kind: 'anger', at: line + 4 + 18, dur: 70} : undefined},
    CAPTAIN: {pose: 'phone', pitch: 0.5, tic: false},
  };
  const s = mix(2.2, 2.2 + zoom, ramp(l, 0, 120, EASE.out));
  return <Focus s={s} px={RX.PLAN! - 40} py={1150} cy={900}><Crew f={f} who={ALL} bikes={ALL} acts={acts} /></Focus>;
};
/** The Captain with his phone, close; the others behind him. */
export const CaptainShot: React.FC<{f: number; acts?: Acts; s?: number}> = ({f, acts = {}, s = 2.1}) => (
  <Focus s={s} px={RX.CAPTAIN! - 20} py={1150} cy={900}><Crew f={f} who={ALL} bikes={ALL} acts={{...IDLE, CAPTAIN: {pose: 'phone', pitch: 0.5, tic: false}, PLAN: {pose: 'crossed', turn: -0.7, tic: false}, ...acts}} /></Focus>
);

/* ---------- 6. the Captain has had enough (standing part) ---------- */
export const Leaving: React.FC<{f: number}> = ({f}) => {
  const WA = bt('enough', 'watch'), PO = bt('enough', 'pocket'), C3 = bt('enough', 'c03_leaving'), ST = bt('enough', 'start');
  if (f < PO.from) {
    // the Classic rider watches him type; Latif looks at his watch
    const l = f - WA.from;
    return <Focus s={1.62} px={(RX.LATIF! + RX.PLAN!) / 2} py={1190} cy={930}><Crew f={f} who={ALL} bikes={ALL} acts={{...IDLE, CAPTAIN: {pose: 'phone', pitch: 0.5, tic: false}, PLAN: {pose: 'crossed', turn: -0.8, tic: false, emote: {kind: 'dots', at: WA.from + 4 + 18, dur: 40}}, LATIF: {pose: l > 10 ? 'watchTap' : 'watch', pitch: 0.5, tic: false}}} /></Focus>;
  }
  if (f < ST.from) {
    // phone away, one short order
    const away = ramp(f, PO.from + 2, PO.from + 12, EASE.inOut);
    return <Focus s={mix(2.0, 2.1, ramp(f, PO.from, ST.from))} px={RX.CAPTAIN! - 10} py={1150} cy={900}><Crew f={f} who={ALL} bikes={ALL} acts={{...IDLE, CAPTAIN: {pose: f >= C3.from ? 'point' : 'handsOnHips', from: 'phone', k: f >= C3.from ? ramp(f, C3.from, C3.from + 6) : away, pitch: 0.5 * (1 - away), tic: false}, PLAN: {pose: 'crossed', turn: -0.6 * (1 - ramp(f, C3.from, C3.from + 8)), tic: false}, LATIF: {turn: 0.7}}} /></Focus>;
  }
  // five engines: they pull out to the right, one by one, in riding order
  const l = f - ST.from;
  const order: Who[] = ['CAPTAIN', 'HUNTER', 'LATIF', 'CREATOR', 'PLAN'];
  return (
    <AbsoluteFill>
      <Focus s={1.06} px={560} py={1250} cy={1210}>
        <KolkataMeetPoint frame={f} light={0.6} noTaxi>
          {[...order].reverse().map((who) => {
            const i = order.indexOf(who);
            const k = ramp(l, 4 + i * 6, 34 + i * 6, EASE.in);
            const x0 = [760, 420, 100, -260, -600][i];
            const y = 1500 + (i % 2) * 110;
            return <Place key={who} x={x0 + 1900 * k} y={y} s={MEETPOINT.scaleAt(y) * 0.95}><MotoRider {...BIKE_OF[who]} look={LOOK[who]} frame={f} speed={2 + 40 * k} headlight /></Place>;
          })}
        </KolkataMeetPoint>
      </Focus>
      <FrameSvg><Pill x={540} y={336} t="6:30. WHEELS ROLL." size={66} face="head" bg={C4.ink} k={pk(l, 4, 6)} rc="le-t" /></FrameSvg>
    </AbsoluteFill>
  );
};

/* ---------- 7. The R4GE Code: breakfast ---------- */
const SEATS: Who[] = ['HUNTER', 'LATIF', 'CAPTAIN', 'PLAN', 'CREATOR'];
const SX = [1, 2, 3, 4, 5].map((i) => (DHABA_TABLE.seatX[i - 1] + DHABA_TABLE.seatX[i]) / 2);
export const Code: React.FC = () => {
  const f = useSF();
  const D = bt('code', 'dhaba'), C = bt('code', 'c04_code'), N = bt('code', 'nod');
  if (f < D.len) {
    // five bikes outside the dhaba
    return (
      <AbsoluteFill>
        <Focus s={mix(1.1, 1.16, ramp(f, 0, D.len))} px={560} py={1200} cy={1130}>
          <Dhaba frame={f}>
            {(['HUNTER', 'CAPTAIN', 'PLAN', 'LATIF', 'CREATOR'] as Who[]).map((b, i) => <Parked key={b} who={b} f={f} x={[30, 390, 750, 170, 600][i]} y={i < 3 ? 1440 : 1625} s={(i < 3 ? 2.5 : 2.95) * (DHABA.pxPerCm / 3.2)} />)}
          </Dhaba>
        </Focus>
        <FrameSvg><Pill x={540} y={336} t="BREAKFAST. ALL FIVE." size={62} face="head" bg={C4.ink} k={pk(f, 3, 6)} rc="co-t" /></FrameSvg>
      </AbsoluteFill>
    );
  }
  const nod = f >= N.from ? Math.sin(Math.min(1, (f - N.from) / 20) * Math.PI * 2) * 0.35 : 0;
  const acts: Record<string, Act> = {
    HUNTER: {pose: 'chai', turn: 0.5}, LATIF: {pose: 'chai', turn: 0.4}, CREATOR: {pose: 'table', turn: -0.5},
    CAPTAIN: {pose: 'chai', turn: mix(0, 0.25, ramp(f, C.from, C.from + 20)), tic: false},
    PLAN: {pose: 'chai', turn: -0.5, pitch: Math.max(0, nod), tic: false},
  };
  return (
    <Focus s={mix(1.5, 1.72, ramp(f, D.len, N.end, EASE.out))} px={(SX[2] + SX[3]) / 2} py={1100} cy={900}>
      <DhabaTableBack frame={f}>
        {SEATS.map((who, i) => <Place key={who} x={SX[i]} y={DHABA_TABLE.floorY} s={DHABA_TABLE.pxPerCm}><SeatedFront look={LOOK[who]} frame={f + i * 5} pose={acts[who].pose ?? 'table'} headTurn={acts[who].turn} headPitch={acts[who].pitch} /></Place>)}
      </DhabaTableBack>
      <DhabaTableFront frame={f} food="full" />
    </Focus>
  );
};
