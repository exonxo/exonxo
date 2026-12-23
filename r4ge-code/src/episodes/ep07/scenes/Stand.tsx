import React from 'react';
import {AbsoluteFill} from 'remotion';
import {RiderFront, SeatedFront, groupTurn, type ArmPose} from '../../../components/characters';
import {C4, Pill, T, pk} from '../../../components/edu4/kit';
import {DHABA, Dhaba} from '../../../components/env/Dhaba';
import {DHABA_TABLE, DhabaTableBack, DhabaTableFront} from '../../../components/env/DhabaTable';
import {KolkataMeetPoint, MEETPOINT} from '../../../components/env/KolkataMeetPoint';
import {SeriesIntro, SeriesOutro} from '../../../components/hud/series';
import {MotoRider, MotoTopDown} from '../../../components/moto';
import {EASE, ramp} from '../../../lib/anim';
import {Inset} from '../../ep03b/scenes/b_insets';
import {ORDER_GOOD} from '../group';
import {B} from '../timeline';
import {BIKE_OF, Cam, FrameSvg, LOOK, NAME, Pin, Place, bt, useSF, w, type Who} from './common';
import {Redemption, RuleHead, RULES, RulesRide} from './Ride';

/** Zoom so that the point (px, py) of the set lands on (cx, cy) of the frame. */
const Focus: React.FC<{s: number; px: number; py: number; cx?: number; cy?: number; children: React.ReactNode}> = ({s, px, py, cx = 540, cy = 900, children}) => {
  // never show the edge of the painted set
  const x = Math.max(1080 - (1080 - px) * s, Math.min(px * s, cx));
  const y = Math.max(1920 - (1920 - py) * s, Math.min(py * s, cy));
  return <Cam s={s} fx={px} fy={py} x={x - px} y={y - py}>{children}</Cam>;
};
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
type Act = {pose?: ArmPose; from?: ArmPose; k?: number; turn?: number; tilt?: number; pitch?: number; mood?: 'happy' | 'worried' | 'angry' | 'proud' | 'neutral'; emote?: React.ComponentProps<typeof RiderFront>['emote']; tic?: boolean};
const Stander: React.FC<{who: Who; f: number; x: number; y: number; s: number; a?: Act}> = ({who, f, x, y, s, a = {}}) => (
  <Place x={x} y={y} s={s}>
    <RiderFront look={LOOK[who]} frame={f} pose={a.pose ?? 'idle'} poseFrom={a.from} poseMix={a.k} headTurn={a.turn ?? 0} headTilt={a.tilt ?? 0} headPitch={a.pitch ?? 0} mood={a.mood as never} emote={a.emote} tic={a.tic} />
  </Place>
);
const Parked: React.FC<{who: Who; f: number; x: number; y: number; s: number}> = ({who, f, x, y, s}) => (
  <Place x={x} y={y} s={s}><MotoRider {...BIKE_OF[who]} look={null} frame={f} speed={0} headlight={false} /></Place>
);

/* ---------- 1. the volunteer ---------- */
const MEET: Who[] = ['CREATOR', 'LATIF', 'PLAN', 'CAPTAIN', 'HUNTER', 'CHAPRII'];
const MEET_X = [110, 255, 405, 560, 712, 925]; // Newbie gets room to wave
const meetX = (who: Who) => MEET_X[MEET.indexOf(who)];
const Meet: React.FC<{f: number; acts: Partial<Record<Who, Act>>; /** drawn last, in front of his neighbours */ top?: Who}> = ({f, acts, top}) => (
  <KolkataMeetPoint frame={f} time="sunrise">
    {(['PLAN', 'CREATOR', 'LATIF', 'CAPTAIN', 'HUNTER', 'CHAPRII'] as Who[]).map((who, i) => { const b = MEETPOINT.bikeSlots[i]; return <Parked key={who} who={who} f={f} {...b} />; })}
    {MEET.map((who, i) => ({who, i})).sort((a, b) => Number(a.who === top) - Number(b.who === top)).map(({who, i}) => { const p = MEETPOINT.riderSlots[i]; return <Stander key={who} who={who} f={f + i * 7} x={MEET_X[i]} y={p.y} s={p.s} a={acts[who]} />; })}
  </KolkataMeetPoint>
);
export const Volunteer: React.FC = () => {
  const f = useSF();
  const R = bt('volunteer', 'r01_leave');
  const TURN = bt('volunteer', 'turn').from;
  const STARE = bt('volunteer', 'stare').from;
  const P = bt('volunteer', 'p01_sake');
  const WATCH = bt('volunteer', 'watch').from;
  const acts: Partial<Record<Who, Act>> = {
    HUNTER: {pose: 'wave', mood: 'happy', emote: {kind: 'sparkle', at: 6 + 28, dur: 44}},
    CAPTAIN: {pose: 'handsOnHips', turn: 0.15}, LATIF: {tic: false},
    CHAPRII: {pose: 'crossed'}, PLAN: {pose: 'crossed'}, CREATOR: {},
  };
  if (f >= R.from) {
    acts.CHAPRII = {pose: 'thumbsUp', mood: 'proud', turn: -0.35 * (1 - ramp(f, TURN, TURN + 20))};
    acts.HUNTER = {pose: 'idle', turn: 0.55, mood: 'happy'};
  }
  if (f >= TURN) (['HUNTER', 'CAPTAIN', 'PLAN', 'LATIF', 'CREATOR'] as Who[]).forEach((who, i) => {
    const g = groupTurn(f, {at: TURN, index: i, selfX: meetX(who), targetX: meetX('CHAPRII'), stagger: 4, duration: 15, amount: 0.95});
    acts[who] = {...acts[who], turn: who === 'HUNTER' ? 0.55 + 0.35 * g.k : g.headTurn, tilt: g.headTilt, pitch: g.headPitch, pose: who === 'LATIF' ? 'idle' : acts[who]?.pose, tic: false};
  });
  let view: React.ReactNode;
  if (f < R.from) {
    const k = ramp(f, 0, R.from, EASE.inOut);
    view = <Focus s={mix(1.42, 1.56, k)} px={640} py={1290} cx={540} cy={1130}><Meet f={f} acts={acts} top="HUNTER" /></Focus>;
  } else if (f < TURN) {
    view = <Focus s={2.42} px={925} py={1140} cx={715} cy={930}><Meet f={f} acts={acts} top="HUNTER" /></Focus>;
  } else if (f < STARE) {
    view = <Focus s={1.3} px={540} py={1290} cx={540} cy={1050}><Meet f={f} acts={acts} /></Focus>;
  } else if (f < WATCH) {
    const k = ramp(f, STARE, P.from + 6, EASE.inOut);
    // he looks back at us: nothing moves but the camera
    acts.PLAN = {pose: 'crossed', turn: mix(0.95, 0, ramp(f, STARE, STARE + 14, EASE.inOut)), tic: false, emote: f >= P.from ? {kind: 'anger', at: P.from + 2 + 14, dur: 60} : undefined};
    view = <Focus s={mix(2.0, 4.6, k)} px={meetX('PLAN')} py={mix(1130, 1092, k)} cx={540} cy={880}><Meet f={f} acts={acts} top="PLAN" /></Focus>;
  } else {
    acts.LATIF = {pose: 'watch', from: 'idle', k: ramp(f, WATCH - 6, WATCH + 4, EASE.out), tic: false};
    acts.PLAN = {pose: 'facepalm', tic: false};
    view = <Focus s={2.6} px={meetX('LATIF') + 40} py={1150} cx={540} cy={930}><Meet f={f} acts={acts} top="LATIF" /></Focus>;
  }
  return <AbsoluteFill>{view}<SeriesIntro f={f} ep="EP. 07" title={['THE WORST PLACE', 'FOR A NEW RIDER']} out={R.from - 10} /></AbsoluteFill>;
};

/* ---------- 3. the excuses, 6a close-ups, rule 4: the agreed breakfast stop ---------- */
const DX: Record<Who, number> = {CREATOR: 175, HUNTER: 350, PLAN: 520, CHAPRII: 700, CAPTAIN: 880, LATIF: 60};
const Stop: React.FC<{f: number; acts: Partial<Record<Who, Act>>; children?: React.ReactNode; who?: Who[]; bikes?: Who[]}> = ({f, acts, children, who = ['LATIF', 'CREATOR', 'HUNTER', 'PLAN', 'CHAPRII', 'CAPTAIN'], bikes = ['HUNTER', 'CHAPRII', 'CAPTAIN']}) => (
  <Dhaba frame={f}>
    {bikes.map((b, i) => <Parked key={b} who={b} f={f} x={[-60, 330, 730][i]} y={1440} s={2.75} />)}
    {who.map((p, i) => <Stander key={p} who={p} f={f + i * 9} x={DX[p]} y={1560 + (i % 2) * 14} s={DHABA.pxPerCm * 0.96} a={acts[p]} />)}
    {children}
  </Dhaba>
);
export const Excuses: React.FC = () => {
  const f = useSF();
  const R = bt('excuses', 'r02_fast').from;
  const SLOW = bt('excuses', 'slowturn').from;
  const P = bt('excuses', 'p03_attention').from;
  const YOU = w('excuses', 'p03_attention', 'SPECIFICALLY');
  const CAMR = bt('excuses', 'camera').from;
  const turn = mix(-0.95, 0.95, ramp(f, SLOW, P - 2, EASE.inOut));
  const acts: Partial<Record<Who, Act>> = {
    LATIF: {pose: 'chai', turn: 0.3}, CAPTAIN: {pose: 'crossed', turn: -0.6}, HUNTER: {turn: 0.5, mood: 'worried', pitch: 0.2},
    PLAN: {pose: f >= YOU - 4 ? 'point' : 'crossed', from: 'crossed', k: ramp(f, YOU - 4, YOU + 6), turn, tic: false},
    CHAPRII: {pose: f < SLOW ? 'shrug' : 'idle', turn: -0.45, emote: f >= P ? {kind: 'sweat', at: P + 40 + 36, dur: 50} : undefined},
    CREATOR: {pose: f >= CAMR ? 'camera' : 'idle', from: 'idle', k: ramp(f, CAMR, CAMR + 8, EASE.out), turn: 0.7 * (1 - ramp(f, CAMR, CAMR + 8)), tic: false},
  };
  if (f < R) return <Focus s={1.12} px={540} py={1200} cy={1130}><Stop f={f} acts={acts} /><FrameSvg><Pill x={540} y={1500} t="BREAKFAST STOP, AS AGREED" size={44} face="head" bg={C4.ink} k={pk(f, 2, 7)} rc="x-b" /></FrameSvg></Focus>;
  if (f >= CAMR) {
    const k = f - CAMR;
    return (
      <AbsoluteFill>
        <Focus s={3.15} px={DX.CREATOR + 8} py={1110} cy={900}><Stop f={f} acts={acts} /></Focus>
        <FrameSvg>
          {[[90, 260, 1, 1], [990, 260, -1, 1], [90, 1300, 1, -1], [990, 1300, -1, -1]].map(([x, y, a, b], i) => <path key={i} d={`M ${x} ${y + b * 90} V ${y} H ${x + a * 90}`} fill="none" stroke="#FFFFFF" strokeWidth={8} />)}
          <rect x={112} y={290} width={232} height={82} rx={14} fill="rgba(13,13,13,0.88)" />
          {k % 20 < 13 ? <circle cx={150} cy={331} r={17} fill={C4.red} /> : null}
          <T x={186} y={347} t="REC" size={46} face="head" anchor="start" fill="#FFFFFF" rc="x-r" />
        </FrameSvg>
      </AbsoluteFill>
    );
  }
  const onP = f >= SLOW;
  const k = onP ? ramp(f, SLOW, P + 50, EASE.inOut) : 0;
  return (
    <Focus s={onP ? mix(2.15, 2.75, k) : 1.95} px={onP ? DX.PLAN + 30 * (1 - k) : (DX.PLAN + DX.CHAPRII) / 2} py={1130} cy={880}><Stop f={f} acts={acts} /></Focus>
  );
};

/* ---------- 5. the apology ---------- */
const SEATS: Who[] = ['LATIF', 'CAPTAIN', 'HUNTER', 'PLAN', 'CHAPRII', 'CREATOR'];
const seat = (who: Who) => DHABA_TABLE.seatX[SEATS.indexOf(who)];
export const Apology: React.FC = () => {
  const f = useSF();
  const P = bt('apology', 'p04_nothing').from;
  const Q = bt('apology', 'quiet').from;
  const R = bt('apology', 'p05_remember').from;
  const A = bt('apology', 'after').from;
  const toHim = ramp(f, P - 8, P + 6, EASE.inOut);
  const toR15 = ramp(f, Q + 2, R - 4, EASE.inOut);
  const planTurn = mix(-0.65 * toHim, 0.95, toR15);
  const acts: Record<Who, Act> = {
    LATIF: {pose: 'chai', turn: 0.35}, CAPTAIN: {pose: 'table', turn: 0.4}, CREATOR: {pose: 'chai', turn: -0.4},
    HUNTER: {pose: 'table', pitch: 0.55 * (1 - ramp(f, P + 40, P + 60)), turn: 0.35, mood: 'worried', emote: {kind: 'sweat', at: 12 + 10, dur: 44}},
    PLAN: {pose: 'table', turn: planTurn, tilt: 3 * toR15},
    CHAPRII: {pose: 'chai', turn: f >= Q ? -0.35 * (1 - ramp(f, A, A + 8)) : -0.35, pitch: 0.6 * ramp(f, A, A + 9), emote: f >= A - 14 ? {kind: 'dots', at: A - 12 + 20, dur: 60} : undefined},
  };
  const s = f < Q ? mix(1.62, 1.72, ramp(f, 0, Q)) : mix(1.95, 2.25, ramp(f, Q, A + 16, EASE.inOut));
  const px = f < Q ? (seat('HUNTER') + seat('PLAN')) / 2 : (seat('PLAN') + seat('CHAPRII')) / 2;
  return (
    <Focus s={s} px={px} py={1100} cy={900}>
      <DhabaTableBack frame={f}>
        {SEATS.map((who, i) => <Place key={who} x={DHABA_TABLE.seatX[i]} y={DHABA_TABLE.floorY} s={DHABA_TABLE.pxPerCm}><SeatedFront look={LOOK[who]} frame={f + i * 5} pose={acts[who].pose ?? 'table'} headTurn={acts[who].turn} headTilt={acts[who].tilt} headPitch={acts[who].pitch} mood={acts[who].mood as never} emote={acts[who].emote} /></Place>)}
      </DhabaTableBack>
      <DhabaTableFront frame={f} food="full" />
    </Focus>
  );
};

/* ---------- 6a. fix the formation ---------- */
const slotY = (i: number) => 322 + i * 192;
const COL = 600;
const START: Record<Who, [number, number, number]> = {CAPTAIN: [COL, slotY(0), 0], HUNTER: [970, 1210, -38], PLAN: [150, 1190, 34], CHAPRII: [975, 560, -30], LATIF: [330, 990, 28], CREATOR: [975, 880, -34]};
export const FIX_AT: Record<Who, number> = {
  CAPTAIN: 0, HUNTER: w('fix', 'c03_order', 'HUNTER') + 2, PLAN: w('fix', 'c03_order', 'CLASSIC') + 2, CHAPRII: w('fix', 'c03_order', 'R15') + 2, LATIF: w('fix', 'c03_order', 'IN') + 4, CREATOR: w('fix', 'c03_order', 'MIDDLE') - 4,
};
/** frames a bike takes to roll into its place; the click lands at the end */
export const ROLL = 24;
export const Fix: React.FC = () => {
  const f = useSF();
  const R = bt('fix', 'r03_why').from;
  const C = bt('fix', 'c04_super').from;
  if (f >= R - 3) {
    const cap = f >= C;
    const acts: Partial<Record<Who, Act>> = {
      CHAPRII: {pose: 'shrug', turn: 0.35, emote: {kind: 'question', at: R + 36, dur: 30}}, CAPTAIN: {pose: 'handsOnHips', turn: -0.45 * (1 - ramp(f, bt('fix', 'stare').from, bt('fix', 'stare').from + 8)), tic: false, tilt: 4 * ramp(f, bt('fix', 'stare').from, bt('fix', 'stare').from + 8)},
      PLAN: {pose: 'crossed', turn: 0.6}, HUNTER: {turn: 0.6}, LATIF: {turn: 0.6}, CREATOR: {turn: 0.6},
    };
    return <Focus s={cap ? 2.75 : 2.4} px={cap ? DX.CAPTAIN : DX.CHAPRII} py={1130} cx={cap ? 580 : 540} cy={890}><Stop f={f} acts={acts} /></Focus>;
  }
  const said: ArmPose = f >= FIX_AT.CHAPRII ? 'scold' : 'point';
  return (
    <AbsoluteFill style={{background: '#C2C7CD'}}>
      <FrameSvg>
        <rect width={1080} height={1920} fill="#C9CDD2" />
        {Array.from({length: 14}, (_, i) => <path key={i} d={`M 0 ${i * 150} H 1080`} stroke="#B3B9C0" strokeWidth={4} />)}
        {Array.from({length: 8}, (_, i) => <path key={i} d={`M ${i * 150 + 30} 0 V 1920`} stroke="#B3B9C0" strokeWidth={4} />)}
        <rect x={COL - 92} y={slotY(0) - 106} width={184} height={192 * 6 + 20} rx={18} fill="#B7BDC4" />
        {ORDER_GOOD.map((who, i) => { const in_ = f >= FIX_AT[who] + ROLL; return (
          <g key={who}>
            <rect x={COL - 76} y={slotY(i) - 91} width={152} height={182} rx={12} fill={in_ ? '#E4F3E8' : '#D7DBDF'} stroke={in_ ? C4.good : '#8D949C'} strokeWidth={6} strokeDasharray={in_ ? undefined : '18 12'} />
            <circle cx={COL - 124} cy={slotY(i)} r={34} fill={in_ ? C4.good : C4.ink} /><T x={COL - 124} y={slotY(i) + 16} t={`${i + 1}`} size={44} face="head" fill="#FFFFFF" rc={`f-${i}`} />
          </g>
        ); })}
        {ORDER_GOOD.map((who, i) => {
          const [x0, y0, r0] = START[who];
          const k = who === 'CAPTAIN' ? 1 : ramp(f, FIX_AT[who], FIX_AT[who] + ROLL, EASE.inOut);
          const x = mix(x0, COL, k), y = mix(y0, slotY(i), k * k * (3 - 2 * k)) ;
          const r = mix(r0, 0, ramp(k, 0.5, 1));
          return <g key={who} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(0.84)`}><ellipse cx={8} cy={4} rx={40} ry={106} fill="rgba(0,0,0,0.2)" /><MotoTopDown {...BIKE_OF[who]} look={who === 'CAPTAIN' ? null : LOOK[who]} frame={f} headlight={false} /></g>;
        })}
        {ORDER_GOOD.map((who, i) => <Pill key={who} x={COL + 214} y={slotY(i)} t={who === 'HUNTER' ? 'HUNTER' : NAME[who]} size={32} face="head" bg={who === 'HUNTER' ? C4.red : C4.ink} k={pk(f, FIX_AT[who] + ROLL - 4, 7)} rc={`f-n${i}`} />)}
        <Inset cx={212} cy={540} r={172} k={pk(f, 0, 7)}>
          <rect x={-400} y={-400} width={800} height={800} fill="#E9D9B8" />
          <g transform="translate(0 350) scale(2.3)"><RiderFront look={LOOK.CAPTAIN} frame={f} pose={said} headTurn={0.55} tic={false} /></g>
        </Inset>
      </FrameSvg>
    </AbsoluteFill>
  );
};

/* ---------- 6b. the four rules ---------- */
export const Rules: React.FC = () => {
  const f = useSF();
  if (f < RULES.REGROUP) return <RulesRide f={f} />;
  const t = f - RULES.REGROUP;
  const len = B.rules.stop.from + B.rules.stop.len - RULES.REGROUP;
  const k = ramp(t, 0, len - 16, EASE.out);
  const x = mix(-420, 250, k);
  const v = 14 * (1 - k);
  return (
    <AbsoluteFill>
      <Focus s={1.12} px={560} py={1220} cy={1140}>
        <Stop f={f} acts={{CAPTAIN: {pose: 'wave', turn: -0.6}, CHAPRII: {pose: 'chai', turn: -0.6}, CREATOR: {pose: 'chai', turn: -0.4}, LATIF: {pose: 'chai', turn: -0.4}}} who={['CAPTAIN']} bikes={[]}>
          <Parked who="CAPTAIN" f={f} x={760} y={1420} s={2.6} />
          <Stander who="LATIF" f={f} x={560} y={1500} s={2.75} a={{pose: 'chai', turn: -0.6}} />
          <Stander who="CREATOR" f={f + 9} x={715} y={1500} s={2.75} a={{pose: 'chai', turn: -0.6}} />
          <Place x={x} y={1590} s={3.1}><MotoRider {...BIKE_OF.HUNTER} look={LOOK.HUNTER} frame={f} speed={v} brakeLight={k > 0.3} /></Place>
        </Stop>
      </Focus>
      <FrameSvg>
        <RuleHead n={4} t="REGROUP. NEVER CHASE." sub="AT THE STOP YOU AGREED BEFORE THE RIDE" k={1} />
        <Pin p={{x: 700, y: 640}} t="AGREED STOP" size={44} bg={C4.good} dy={-60} k={pk(t, 4, 8)} rc="rg" />
      </FrameSvg>
    </AbsoluteFill>
  );
};

/* ---------- 8. Episode 1's outro ---------- */
export const Outro: React.FC = () => <SeriesOutro f={useSF()} lines={['SEND THIS TO', 'YOUR RIDING GROUP.']} backdrop={<Redemption still={24} />} />;
