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
import {ChaiGlass} from '../../../components/characters/parts/props';
import {Halftone} from '../../../components/fx/BrandTexture';
import {SeriesTag} from '../../../components/hud/ep02/common';
import {ORDER_GOOD} from '../group';
import {B} from '../timeline';
import {BIKE_OF, Cam, Flash, FrameSvg, LOOK, NAME, Pin, Place, bt, useSF, w, type Who} from './common';
import {MirrorRide, PULLED, Redemption, RuleHead, RULES, RulesRide} from './Ride';
import {REST, RestArea} from '../../../components/env/RestArea';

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
/** NAME CARD: the R15 rider presents him, the picture freezes on red. Everything behind him is his own red bike. */
export const CARD_AT = w('volunteer', 'r05_intro', 'FIRST') - 3;
const NameCard: React.FC<{f: number}> = ({f}) => {
  const k = pk(f, 0, 6);
  const push = 1 + 0.0009 * f;
  return (
    <AbsoluteFill style={{background: C4.red, overflow: 'hidden'}}>
      <Halftone pitch={14} at="100% 0%" reach="120% 70%" />
      <FrameSvg>
        <rect x={0} y={1590} width={1080} height={330} fill={C4.ink} />
        <g transform={`translate(${((1 - k) * 420).toFixed(1)} 0) translate(540 1600) scale(${push.toFixed(4)}) translate(-540 -1600)`}>
          <Parked who="HUNTER" f={0} x={250} y={1640} s={4.9} />
        </g>
        <g transform={`translate(${((1 - k) * -300).toFixed(1)} 0) translate(540 1600) scale(${(push * 1.004).toFixed(4)}) translate(-540 -1600)`}>
          <Stander who="HUNTER" f={14} x={300} y={1690} s={5.5} a={{pose: 'wave', mood: 'happy', tic: false, tilt: 4}} />
        </g>
        <T x={72} y={430} t="NEWBIE" size={196} face="head" anchor="start" maxW={936} fill="#FFFFFF" rc="nc-1" />
        <g opacity={pk(f, 5, 5)}><T x={76} y={520} t="RED HUNTER 350" size={62} face="head" anchor="start" maxW={900} fill={C4.ink} rc="nc-2" /></g>
        <g transform={`rotate(-3 640 1752) scale(${1})`}><Pill x={560} y={1752} t="FIRST GROUP RIDE" size={72} face="head" bg="#FFFFFF" fg={C4.ink} k={pk(f, 14, 6)} rc="nc-3" /></g>
      </FrameSvg>
      <SeriesTag size={30} ink="#FFFFFF" wordmark="white" ep="EP. 07" style={{position: 'absolute', left: 76, top: 240}} />
      <Flash k={0.8 * (1 - ramp(f, 0, 5))} />
    </AbsoluteFill>
  );
};
/** Four quick looks at gear that has never seen dust. `at` = the point of the rider (cm from his feet) in the middle of the frame. */
const GEAR = [
  {t: 'NEW HELMET', at: [0, -160], s: 21, bg: '#F1EDE4'},
  {t: 'NEW GLOVES', at: [0, -96], s: 19, bg: C4.red},
  {t: 'NEW BOOTS', at: [0, -18], s: 23, bg: '#F1EDE4'},
  {t: 'NEW BIKE', at: [70, -62], s: 7.4, bg: C4.red},
] as const;
export const GEAR_LEN = 25;
const GearLook: React.FC<{f: number}> = ({f}) => {
  const i = Math.min(3, Math.floor(f / GEAR_LEN));
  const l = f - i * GEAR_LEN;
  const g = GEAR[i];
  const s = g.s * (1 + 0.0035 * l);
  const x = 540 - g.at[0] * s + (1 - pk(l, 0, 6)) * (i % 2 ? -160 : 160);
  const y = 860 - g.at[1] * s;
  return (
    <AbsoluteFill style={{background: g.bg, overflow: 'hidden'}}>
      <Halftone pitch={14} at={i % 2 ? '0% 100%' : '100% 0%'} reach="110% 60%" />
      <FrameSvg>
        {i < 3 ? <Stander who="HUNTER" f={40 + l} x={x} y={y} s={s} a={{turn: i === 0 ? mix(-0.45, 0.25, ramp(l, 3, 20, EASE.inOut)) : 0, tic: false}} /> : <Parked who="HUNTER" f={l} x={x} y={y} s={s} />}
        <Pill x={540} y={1470} t={g.t} size={84} face="head" bg={C4.ink} k={pk(l, 3, 5)} rc={`g-${i}`} />
      </FrameSvg>
    </AbsoluteFill>
  );
};
/** The sweep checks him over without being asked: chin strap, then tyre pressure. */
const CHECK_CUT = 42;
const CHECK_X = 520;
const Check: React.FC<{f: number}> = ({f}) => {
  const tick = (t: string, on: number, rc: string) => <Pill x={540} y={1470} t={`${t}: OK`} size={64} face="head" bg={C4.good} k={pk(f, on, 6)} rc={rc} />;
  if (f < CHECK_CUT) {
    const reach = ramp(f, 4, 14, EASE.out);
    return (
      <AbsoluteFill>
        <Focus s={3.5} px={610} py={1060} cy={880}>
          <KolkataMeetPoint frame={f} time="sunrise">
            <Parked who="HUNTER" f={f} x={620} y={1390} s={2.4} />
            <Stander who="HUNTER" f={f + 20} x={690} y={1470} s={2.66} a={{turn: -0.35, pitch: -0.35 * reach, tic: false}} />
            <Stander who="PLAN" f={f} x={CHECK_X} y={1476} s={2.72} a={{pose: 'tap', from: 'idle', k: reach, turn: 0.75, pitch: 0.15, tic: false}} />
          </KolkataMeetPoint>
        </Focus>
        <FrameSvg>{tick('CHIN STRAP', 20, 'ck-1')}</FrameSvg>
      </AbsoluteFill>
    );
  }
  const l = f - CHECK_CUT;
  const psi = ramp(l, 3, 18, EASE.out);
  const a = ((150 + 150 * psi + 3 * Math.sin(l * 1.4) * (1 - ramp(l, 14, 24))) * Math.PI) / 180;
  const [gx, gy, R] = [770, 700, 190];
  return (
    <AbsoluteFill style={{background: '#CFC6B4', overflow: 'hidden'}}>
      <FrameSvg>
        <rect x={0} y={1330} width={1080} height={590} fill="#8C8678" />
        <Parked who="HUNTER" f={0} x={390 - 137 * 11} y={1370} s={11} />
        <path d={`M ${gx - 120} ${gy + 150} C ${gx - 200} ${gy + 300} 560 1120 468 1172`} fill="none" stroke={C4.ink} strokeWidth={34} strokeLinecap="round" />
        <path d={`M ${gx - 120} ${gy + 150} C ${gx - 200} ${gy + 300} 560 1120 468 1172`} fill="none" stroke="#3A3D43" strokeWidth={20} strokeLinecap="round" />
        <circle cx={gx} cy={gy} r={R + 20} fill={C4.ink} /><circle cx={gx} cy={gy} r={R} fill="#F7F4EC" />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => { const q = ((150 + i * 30) * Math.PI) / 180; return <path key={i} d={`M ${gx + Math.cos(q) * (R - 14)} ${gy + Math.sin(q) * (R - 14)} L ${gx + Math.cos(q) * (R - 48)} ${gy + Math.sin(q) * (R - 48)}`} stroke={i === 5 ? C4.good : C4.ink} strokeWidth={i === 5 ? 20 : 9} />; })}
        <path d={`M ${gx} ${gy} L ${gx + Math.cos(a) * (R - 56)} ${gy + Math.sin(a) * (R - 56)}`} stroke={C4.red} strokeWidth={14} strokeLinecap="round" />
        <circle cx={gx} cy={gy} r={20} fill={C4.ink} />
        {tick('TYRES', CHECK_CUT + 16, 'ck-2')}
      </FrameSvg>
    </AbsoluteFill>
  );
};
export const Volunteer: React.FC = () => {
  const f = useSF();
  const I = bt('volunteer', 'r05_intro');
  const G = bt('volunteer', 'gear');
  const H = bt('volunteer', 'h03_sleep');
  const N = bt('volunteer', 'p06_notgood');
  const K = bt('volunteer', 'check');
  const R = bt('volunteer', 'r01_leave');
  const V = bt('volunteer', 'h04_promise');
  const TURN = bt('volunteer', 'turn').from;
  const STARE = bt('volunteer', 'stare').from;
  const P = bt('volunteer', 'p01_sake');
  const WATCH = bt('volunteer', 'watch').from;
  if (f >= CARD_AT && f < G.from) return <NameCard f={f - CARD_AT} />;
  if (f >= G.from && f < G.end) return <GearLook f={f - G.from} />;
  if (f >= K.from && f < K.end) return <Check f={f - K.from} />;
  const acts: Partial<Record<Who, Act>> = {
    HUNTER: {pose: 'wave', mood: 'happy', emote: {kind: 'sparkle', at: 6 + 28, dur: 44}},
    CAPTAIN: {pose: 'handsOnHips', turn: 0.15}, LATIF: {tic: false},
    CHAPRII: {pose: 'crossed'}, PLAN: {pose: 'crossed'}, CREATOR: {},
  };
  if (f >= I.from) acts.CHAPRII = {pose: 'wave', from: 'crossed', k: ramp(f, I.from - 4, I.from + 6, EASE.out), mood: 'proud', turn: mix(-0.6, 0.1, ramp(f, I.from + 18, I.from + 34))};
  if (f >= H.from - 5) {
    acts.HUNTER = {pose: 'thumbsUp', mood: 'happy', tilt: 5 * Math.sin((f - H.from) * 0.5), emote: {kind: 'sparkle', at: H.from + 34, dur: 40}};
    acts.CHAPRII = {pose: 'idle', turn: -0.4};
  }
  if (f >= N.from - 6) { acts.PLAN = {pose: 'crossed', turn: 0.8 - 0.8 * ramp(f, N.from + 26, N.from + 40, EASE.inOut), tic: false}; acts.HUNTER = {turn: -0.5, mood: 'happy'}; }
  if (f >= R.from - 4) {
    acts.CHAPRII = {pose: 'thumbsUp', mood: 'proud', turn: -0.35 * (1 - ramp(f, TURN, TURN + 20))};
    acts.HUNTER = {pose: 'idle', turn: 0.55, mood: 'happy'};
  }
  if (f >= V.from - 3 && f < TURN) {
    // too many nods; the R15 rider is already looking somewhere else
    acts.HUNTER = {pose: 'thumbsUp', from: 'idle', k: ramp(f, V.from, V.from + 8, EASE.out), turn: 0.5, mood: 'happy', pitch: 0.55 * Math.abs(Math.sin((f - V.from) * 0.34)), tic: false, emote: {kind: 'sparkle', at: V.from + 32, dur: 40}};
    acts.CHAPRII = {pose: 'handsOnHips', turn: 0.85 * ramp(f, V.from, V.from + 12, EASE.inOut), tic: false};
  }
  if (f >= TURN) (['HUNTER', 'CAPTAIN', 'PLAN', 'LATIF', 'CREATOR'] as Who[]).forEach((who, i) => {
    const g = groupTurn(f, {at: TURN, index: i, selfX: meetX(who), targetX: meetX('CHAPRII'), stagger: 4, duration: 15, amount: 0.95});
    acts[who] = {...acts[who], turn: who === 'HUNTER' ? 0.55 + 0.35 * g.k : g.headTurn, tilt: g.headTilt, pitch: g.headPitch, pose: who === 'LATIF' ? 'idle' : acts[who]?.pose, tic: false};
  });
  let view: React.ReactNode;
  if (f < I.from) {
    const k = ramp(f, 0, I.from, EASE.inOut);
    view = <Focus s={mix(1.42, 1.56, k)} px={640} py={1290} cx={540} cy={1130}><Meet f={f} acts={acts} top="HUNTER" /></Focus>;
  } else if (f < CARD_AT) {
    view = <Focus s={2.1} px={820} py={1140} cx={560} cy={920}><Meet f={f} acts={acts} top="HUNTER" /></Focus>;
  } else if (f < N.from - 6) {
    view = <Focus s={mix(3.1, 3.4, ramp(f, H.from, N.from))} px={meetX('HUNTER')} py={1096} cx={540} cy={860}><Meet f={f} acts={acts} top="HUNTER" /></Focus>;
  } else if (f < K.from) {
    view = <Focus s={3.3} px={meetX('PLAN')} py={1096} cx={540} cy={860}><Meet f={f} acts={acts} top="PLAN" /></Focus>;
  } else if (f >= V.from - 3 && f < TURN) {
    view = <Focus s={2.7} px={800} py={1120} cx={540} cy={890}><Meet f={f} acts={acts} top="HUNTER" /></Focus>;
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
  return <AbsoluteFill>{view}<SeriesIntro f={f} ep="EP. 07" title={['THE WORST PLACE', 'FOR A NEW RIDER']} out={I.from - 10} /></AbsoluteFill>;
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
/** empty chai glasses in front of the R15 rider: the clock of this scene */
const Glasses: React.FC<{n: number; x: number; y: number}> = ({n, x, y}) => (
  <g>
    <path d={`M ${x - 84} ${y} H ${x + 84} L ${x + 74} ${y + 100} H ${x + 56} L ${x + 50} ${y + 24} H ${x - 50} L ${x - 56} ${y + 100} H ${x - 74} Z`} fill="#9A5B2C" stroke={C4.ink} strokeWidth={5} strokeLinejoin="round" />
    <rect x={x - 94} y={y - 14} width={188} height={24} rx={5} fill="#C27A3E" stroke={C4.ink} strokeWidth={5} />
    {Array.from({length: n}, (_, i) => { const row = i < 4 ? 0 : i < 7 ? 1 : 2; const col = i < 4 ? i : i < 7 ? i - 4 : i - 7; return <Place key={i} x={x - 63 + col * 42 + row * 21} y={y - 15 - row * 40} s={5}><ChaiGlass level={0.12} /></Place>; })}
  </g>
);
/** Everyone has arrived except two. The Captain asks, nobody answers, time passes, then Newbie and the sweep roll in. */
const Waiting: React.FC<{f: number}> = ({f}) => {
  const C = bt('excuses', 'c10_buddy');
  const S = bt('excuses', 'silence');
  const TM = bt('excuses', 'time');
  const RO = bt('excuses', 'roll');
  const four: Who[] = ['LATIF', 'CREATOR', 'CHAPRII', 'CAPTAIN'];
  const road = -0.95; // they came from the left, so that is where everybody looks
  const X: Record<Who, number> = {LATIF: 250, CREATOR: 430, CHAPRII: 650, CAPTAIN: 850, HUNTER: 0, PLAN: 0};
  const set = (acts: Partial<Record<Who, Act>>, n: number, extra?: React.ReactNode) => (
    <Dhaba frame={f}>
      {(['CREATOR', 'CHAPRII', 'CAPTAIN'] as Who[]).map((b, i) => <Parked key={b} who={b} f={f} x={[90, 420, 760][i]} y={1440} s={2.7} />)}
      {four.map((p, i) => <Stander key={p} who={p} f={f + i * 9} x={X[p]} y={1560 + (i % 2) * 12} s={DHABA.pxPerCm * 0.96} a={acts[p]} />)}
      {n > 0 ? <Glasses n={n} x={750} y={1545} /> : null}
      {extra}
    </Dhaba>
  );
  if (f < C.from - 4) {
    const acts: Partial<Record<Who, Act>> = {LATIF: {pose: 'chai', turn: road}, CREATOR: {turn: road, tic: false}, CHAPRII: {pose: 'chai', turn: 0.2}, CAPTAIN: {pose: 'handsOnHips', turn: road, tic: false}};
    const label = <FrameSvg><Pill x={540} y={1650} t="THE AGREED BREAKFAST STOP" size={44} face="head" bg={C4.ink} k={pk(f, 2, 7)} rc="x-b" /></FrameSvg>;
    return <AbsoluteFill><Focus s={1.14} px={560} py={1200} cy={1130}>{set(acts, 1)}</Focus>{label}</AbsoluteFill>;
  }
  if (f < TM.from) {
    // the Captain turns from the road to him; he looks at the road, at his chai, anywhere but at the Captain
    const q = f - S.from;
    const away = f < S.from ? mix(0.2, 0.7, ramp(f, C.from, C.from + 8)) : mix(0.7, -0.9, ramp(q, 8, 20, EASE.inOut)) + 0.5 * ramp(q, 32, 42, EASE.inOut);
    const acts: Partial<Record<Who, Act>> = {
      LATIF: {turn: mix(road, 0.9, ramp(f, C.from + 6, C.from + 18, EASE.inOut)), tic: false}, CREATOR: {turn: mix(road, 0.9, ramp(f, C.from + 9, C.from + 21, EASE.inOut)), tic: false},
      CHAPRII: {pose: 'chai', turn: away, pitch: 0.4 * ramp(q, 32, 42), tic: false, emote: f >= S.from ? {kind: 'sweat', at: S.from + 6 + 18, dur: 60} : undefined},
      CAPTAIN: {pose: 'handsOnHips', turn: mix(road, -0.6, ramp(f, C.from - 4, C.from + 4, EASE.inOut)), tilt: -3, tic: false},
    };
    return <Focus s={mix(2.05, 2.25, ramp(f, C.from, TM.from))} px={735} py={1130} cy={880}>{set(acts, 1)}</Focus>;
  }
  if (f < RO.from) {
    // three jump cuts, same camera: nobody has moved, only the glasses
    const l = f - TM.from;
    const cut = Math.min(2, Math.floor(l / 28));
    const acts: Partial<Record<Who, Act>> = {
      LATIF: {pose: cut === 1 ? 'watch' : cut === 2 ? 'watchTap' : 'idle', turn: cut ? undefined : road, tic: false},
      CREATOR: {pose: cut === 2 ? 'crossed' : 'idle', turn: road, tic: false},
      CHAPRII: {pose: 'chai', turn: cut === 2 ? 0.1 : road, tic: false, emote: cut === 2 ? {kind: 'sweat', at: TM.from + 60 + 18, dur: 50} : undefined},
      CAPTAIN: {pose: cut === 0 ? 'handsOnHips' : 'crossed', turn: road, tic: false},
    };
    return (
      <AbsoluteFill>
        <Focus s={1.42} px={560} py={1320} cy={1110}>{set(acts, [3, 6, 9][cut])}</Focus>
        <FrameSvg><Pill x={540} y={330} t={['5 MINUTES', '10 MINUTES', '15 MINUTES'][cut]} size={74} face="head" bg={C4.ink} k={pk(l - cut * 28, 0, 4)} rc="x-t" /></FrameSvg>
      </AbsoluteFill>
    );
  }
  const l = f - RO.from;
  const k = ramp(l, 0, 72, EASE.out);
  const v = 16 * (1 - k);
  const look = mix(-0.95, -0.35, k);
  const acts: Partial<Record<Who, Act>> = {LATIF: {turn: look, tic: false}, CREATOR: {turn: look, tic: false}, CHAPRII: {pose: 'chai', turn: look, tic: false}, CAPTAIN: {pose: l > 40 ? 'wave' : 'crossed', from: 'crossed', k: ramp(l, 40, 50), turn: look, tic: false}};
  return (
    <Focus s={1.14} px={560} py={1200} cy={1110}>
      {set(acts, 9, (
        <g>
          <Place x={mix(-1350, 66, k)} y={1700} s={2.5}><MotoRider {...BIKE_OF.PLAN} look={LOOK.PLAN} frame={f} speed={v} brakeLight={k > 0.35} /></Place>
          <Place x={mix(-820, 580, k)} y={1745} s={2.62}><MotoRider {...BIKE_OF.HUNTER} look={LOOK.HUNTER} frame={f} speed={v} brakeLight={k > 0.35} /></Place>
        </g>
      ))}
    </Focus>
  );
};
export const Excuses: React.FC = () => {
  const f = useSF();
  const R = bt('excuses', 'r02_fast').from;
  const SLOW = bt('excuses', 'slowturn').from;
  const P = bt('excuses', 'p03_attention').from;
  const YOU = w('excuses', 'p03_attention', 'SPECIFICALLY');
  const CAMR = bt('excuses', 'camera').from;
  if (f < R) return <Waiting f={f} />;
  const turn = mix(-0.95, 0.95, ramp(f, SLOW, P - 2, EASE.inOut));
  const acts: Partial<Record<Who, Act>> = {
    LATIF: {pose: 'chai', turn: 0.3}, CAPTAIN: {pose: 'crossed', turn: -0.6}, HUNTER: {turn: 0.5, mood: 'worried', pitch: 0.2},
    PLAN: {pose: f >= YOU - 4 ? 'point' : 'crossed', from: 'crossed', k: ramp(f, YOU - 4, YOU + 6), turn, tic: false},
    CHAPRII: {pose: f < SLOW ? 'shrug' : 'idle', turn: -0.45, emote: f >= P ? {kind: 'sweat', at: P + 40 + 36, dur: 50} : undefined},
    CREATOR: {pose: f >= CAMR ? 'camera' : 'idle', from: 'idle', k: ramp(f, CAMR, CAMR + 8, EASE.out), turn: 0.7 * (1 - ramp(f, CAMR, CAMR + 8)), tic: false},
  };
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
const START: Record<Who, [number, number, number]> = {CAPTAIN: [COL, slotY(0), 0], HUNTER: [970, 1210, -38], PLAN: [150, 1190, 34], CHAPRII: [975, 655, -30], LATIF: [330, 990, 28], CREATOR: [975, 930, -34]};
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
        {ORDER_GOOD.map((who0, i) => { const who = who0 as Who; const in_ = f >= FIX_AT[who] + ROLL; return (
          <g key={who}>
            <rect x={COL - 76} y={slotY(i) - 91} width={152} height={182} rx={12} fill={in_ ? '#E4F3E8' : '#D7DBDF'} stroke={in_ ? C4.good : '#8D949C'} strokeWidth={6} strokeDasharray={in_ ? undefined : '18 12'} />
            <circle cx={COL - 124} cy={slotY(i)} r={34} fill={in_ ? C4.good : C4.ink} /><T x={COL - 124} y={slotY(i) + 16} t={`${i + 1}`} size={44} face="head" fill="#FFFFFF" rc={`f-${i}`} />
          </g>
        ); })}
        {ORDER_GOOD.map((who0, i) => { const who = who0 as Who;
          const [x0, y0, r0] = START[who];
          const k = who === 'CAPTAIN' ? 1 : ramp(f, FIX_AT[who], FIX_AT[who] + ROLL, EASE.inOut);
          const x = mix(x0, COL, k), y = mix(y0, slotY(i), k * k * (3 - 2 * k)) ;
          const r = mix(r0, 0, ramp(k, 0.5, 1));
          return <g key={who} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(0.84)`}><ellipse cx={8} cy={4} rx={40} ry={106} fill="rgba(0,0,0,0.2)" /><MotoTopDown {...BIKE_OF[who]} look={who === 'CAPTAIN' ? null : LOOK[who]} frame={f} headlight={false} /></g>;
        })}
        {ORDER_GOOD.map((who0, i) => { const who = who0 as Who; return <Pill key={who} x={COL + 214} y={slotY(i)} t={who === 'HUNTER' ? 'HUNTER' : NAME[who]} size={32} face="head" bg={who === 'HUNTER' ? C4.red : C4.ink} k={pk(f, FIX_AT[who] + ROLL - 4, 7)} rc={`f-n${i}`} />; })}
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
/** The closing message ends off the road: the four in front have stopped at a rest area and look back; the sweep is with the fifth. */
export const Mirror: React.FC = () => {
  const f = useSF();
  if (f < PULLED) return <MirrorRide f={f} />;
  const l = f - PULLED;
  const crew: Who[] = ['LATIF', 'HUNTER', 'CAPTAIN', 'CHAPRII'];
  const bikes: Who[] = ['LATIF', 'CHAPRII', 'HUNTER', 'CAPTAIN'];
  const SAFE = w('mirror', 'c13_pull', 'SOMEWHERE') - PULLED;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{filter: 'saturate(1.05) brightness(0.96)'}}>
        <Focus s={mix(1.12, 1.26, ramp(l, 0, 150))} px={540} py={1290} cy={1130}>
          <RestArea frame={f}>
            {bikes.map((who, i) => <Parked key={who} who={who} f={f} x={[60, 560, 40, 600][i]} y={i < 2 ? 1330 : 1450} s={REST.scaleAt(i < 2 ? 1330 : 1450)} />)}
            {crew.map((who, i) => <Stander key={who} who={who} f={f + i * 11} x={[170, 400, 640, 890][i]} y={1540 + (i % 2) * 14} s={REST.scaleAt(1540)} a={{pose: who === 'CAPTAIN' ? 'handsOnHips' : who === 'CHAPRII' ? 'point' : 'idle', turn: mix(0, -0.9, ramp(l, 6 + i * 4, 22 + i * 4, EASE.inOut)), tic: false}} />)}
          </RestArea>
        </Focus>
        <AbsoluteFill style={{background: 'linear-gradient(180deg, #FF9A4A 0%, #FFC48A 55%, #D98A5A 100%)', mixBlendMode: 'multiply', opacity: 0.62}} />
      </AbsoluteFill>
      <FrameSvg>
        <Pill x={540} y={400} t="EVERYONE STOPS" size={72} face="head" bg={C4.ink} k={pk(l, 8, 6)} rc="ms-1" />
        <Pill x={540} y={510} t="OFF THE ROAD, SOMEWHERE SAFE" size={38} face="head" bg={C4.good} k={pk(l, SAFE, 7)} rc="ms-2" />
        <Pill x={540} y={1650} t="LEFT BEHIND? DON'T CHASE." size={48} face="head" bg={C4.red} k={pk(l, SAFE + 26, 7)} rc="ms-3" />
      </FrameSvg>
    </AbsoluteFill>
  );
};
export const Outro: React.FC = () => <SeriesOutro f={useSF()} lines={['SEND THIS TO', 'YOUR RIDING GROUP.']} backdrop={<Redemption still={24} />} />;
