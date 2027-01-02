import React, {useId} from 'react';
import {AbsoluteFill, Freeze, useCurrentFrame} from 'remotion';
import {RiderFront, type ArmPose} from '../../../components/characters';
import {Officer, type OfficerPose} from '../../../components/characters/Officer';
import {cleanId} from '../../../components/characters/parts/geom';
import {skelOf} from '../../../components/characters/v3/build';
import {T, faceWidth} from '../../../components/edu4/kit';
import {BIKE, Motorcycle} from '../../../components/moto';
import {EASE, ramp} from '../../../lib/anim';
import {CLASS} from '../kit/classes';
import {CAP, CLASSIC_GUY, R15_GUY} from '../kit/looks';
import {HEAD_CM, MARKS, Stage, mixShot, type OfficerCast, type RiderCast, type Shot} from '../kit/Stage';
import {FictionalTag} from '../kit/Tag';
import {SideStand} from '../kit/stage/props';
import {sc} from '../kit/stage/street';
import {B, SCENES, lWordOf, officerMouth} from '../timeline';
import {ArgueScene} from './Argue';

/* ================================================================ acting helpers (Roast.tsx uses them too) ================================================================ */
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** a value track: at each key [t, v, d] the value eases to v over d frames (default 10) */
export const tr = (f: number, keys: [number, number, number?][]): number => {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) v = mix(v, keys[i][1], ramp(f, keys[i][0], keys[i][0] + (keys[i][2] ?? 10), EASE.inOut));
  return v;
};
/** a pose track: at t the arms start to move to `pose` and arrive d frames later (default 11). Leave d frames between two keys. */
export const arms = <P extends string>(f: number, keys: [number, P, number?][]): {pose: P; poseFrom?: P; poseMix: number} => {
  let i = 0;
  while (i + 1 < keys.length && f >= keys[i + 1][0]) i++;
  if (i === 0) return {pose: keys[0][1], poseMix: 1};
  return {pose: keys[i][1], poseFrom: keys[i - 1][1], poseMix: ramp(f, keys[i][0], keys[i][0] + (keys[i][2] ?? 11), EASE.inOut)};
};
/** small nods of the helmet on these frames (the stressed words) */
export const nods = (f: number, at: number[], amp = 0.3, len = 10) => at.reduce((s, t) => s + (f > t - 2 && f < t - 2 + len ? Math.sin(((f - t + 2) / len) * Math.PI) ** 2 * amp : 0), 0);

type Pt = {x: number; y: number};
type Foot = {dx: number; up: number};
export type Stride = Pt & {l: Foot; r: Foot; bob: number; on: boolean};
const REST: Foot = {dx: 0, up: 0};
const standing = (p: Pt): Stride => ({x: p.x, y: p.y, l: REST, r: REST, bob: 0, on: false});
/**
 * Real steps from p to q between frames a and b: n steps and one closing step. The standing foot never moves on the
 * ground, the other swings past it, the body travels over both. `lead` = which foot goes first (-1 = viewer's left). s = px per cm.
 */
export const stride = (f: number, a: number, b: number, p: Pt, q: Pt, n: number, lead: -1 | 1, s: number, high = 8): Stride => {
  if (f <= a) return {...p, l: REST, r: REST, bob: 0, on: false};
  if (f >= b) return {...q, l: REST, r: REST, bob: 0, on: false};
  const u = ((f - a) / (b - a)) * (n + 1), i = Math.min(n, Math.floor(u)), v = u - i;
  const slot = (j: number) => Math.max(0, Math.min(1, j / n));
  const e = 0.5 - 0.5 * Math.cos(Math.PI * v);
  const swing = mix(slot(i - 1), slot(i + 1), e), stand = slot(i);
  const body = mix((slot(i - 1) + stand) / 2, (slot(i + 1) + stand) / 2, v);
  const env = Math.min(1, u * 1.4, (n + 1 - u) * 1.4);
  const foot = (k: number, lift: number): Foot => ({dx: ((k - body) * (q.x - p.x)) / s, up: lift - ((k - body) * (q.y - p.y)) / s});
  const A = foot(swing, Math.sin(Math.PI * v) * high), Z = foot(stand, 0), left = (i % 2 ? -lead : lead) === -1;
  return {x: mix(p.x, q.x, body), y: mix(p.y, q.y, body), l: left ? A : Z, r: left ? Z : A, bob: (0.4 + 1.8 * (1 - Math.sin(Math.PI * v))) * env, on: true};
};
/**
 * A standing figure (cm, origin between the feet) whose feet step: the drawing is cut below the hips, each leg goes from
 * there to where its foot is (level sole, no sliding), the upper body rides on top. At rest it is the plain drawing.
 */
export const Stepping: React.FC<{st: Stride; s: number; hipY: number; children: React.ReactNode}> = ({st, s, hipY, children}) => {
  const id = cleanId(useId());
  const place = (c: React.ReactNode) => (
    <g transform={`translate(${st.x} ${st.y}) scale(${s})`}>
      {/* the same soft shadow as the stage gives everybody */}
      <g fill="#1E1812"><ellipse cx={-15} cy={2} rx={38} ry={4.6} opacity={0.13} /><ellipse cx={-6} cy={1} rx={25} ry={3} opacity={0.16} /></g>
      {c}
    </g>
  );
  if (!st.on) return place(children);
  const cut = hipY + 7;
  const leg = (ft: Foot) => {
    // x + c·y + e, a·y + b: nothing moves at the cut (but the bob), the sole lands at (dx, -up)
    const c = -ft.dx / cut, a = (cut + st.bob + ft.up) / cut;
    return `matrix(1 0 ${c.toFixed(5)} ${a.toFixed(5)} ${ft.dx.toFixed(3)} ${(-ft.up).toFixed(3)})`;
  };
  const side = (k: -1 | 1) => `M 0 ${cut - 0.4} L ${k * 25} ${cut - 0.4} L ${k * 25} -46 L ${k * 44} -46 L ${k * 44} 12 L 0 12 Z`;
  return place(
    <>
      <defs>
        <clipPath id={`${id}l`}><path d={side(-1)} /></clipPath>
        <clipPath id={`${id}r`}><path d={side(1)} /></clipPath>
        <clipPath id={`${id}u`}><path d={`M -160 -260 H 160 V -46 H 25 V ${cut + 0.4} H -25 V -46 H -160 Z`} /></clipPath>
      </defs>
      <g transform={leg(st.l)}><g clipPath={`url(#${id}l)`}>{children}</g></g>
      <g transform={leg(st.r)}><g clipPath={`url(#${id}r)`}>{children}</g></g>
      <g transform={`translate(0 ${st.bob.toFixed(3)})`}><g clipPath={`url(#${id}u)`}>{children}</g></g>
    </>,
  );
};
/** where the stage parks R15 Guy's bike: MUST equal R15_SPOT in kit/Stage.tsx (not exported there) */
const BIKE_AT = {x: 394, y: 1326};
/** his bike exactly as the stage draws it, for the shot in which the Captain walks between him and the bike */
const HisBike: React.FC = React.memo(() => (
  <g transform={`translate(${BIKE_AT.x - (BIKE.r15.wheelbase / 2) * sc(BIKE_AT.y)} ${BIKE_AT.y}) scale(${sc(BIKE_AT.y)})`}><SideStand /><Motorcycle variant="r15" frame={0} bob={0} speed={0} headlight={false} /></g>
));
HisBike.displayName = 'HisBike';
export const hipOf = (look: typeof CAP) => skelOf(look).hipY;
export const OFFICER_HIP = -92;

/** where everybody stands at the freeze of scene 1 (Argue.tsx) */
const START = {officer: {x: MARKS.officer.x - 32, y: MARKS.officer.y}, r15: {x: MARKS.r15.x, y: MARKS.r15.y}, classic: {x: MARKS.classic.x + 14, y: MARKS.classic.y}, captain: {x: MARKS.captain.x + 14, y: MARKS.captain.y}};
/* ================================================================ where they stand once the Captain is between them (Roast.tsx starts from here) ================================================================ */
const M = MARKS;
export const SPOT = {
  officer: START.officer,
  captain: {x: (M.officer.x + M.r15.x) / 2 + 50, y: M.r15.y - 8},
  r15: {x: M.r15.x + 92, y: M.r15.y},
  classic: {x: M.classic.x + 72, y: M.classic.y},
};

/** the shot that puts somebody's head at frame point (sx, sy) once they stand at SPOT */
export const onHead = (who: keyof typeof SPOT, z: number, sx: number, sy: number): Shot => ({x: SPOT[who].x + (540 - sx) / z, y: SPOT[who].y - HEAD_CM[who] * M[who].s + (960 - sy) / z, z});

/* ================================================================ the class labels ================================================================ */
type Row = {name: string; src: string; chip: string; color: string; ink: string; at: number; out: number};
const ROW_H = 88;
/** One row per label: dot in the class colour, the name, the class at the right, the source below. Rows stack at one fixed place, y 330 to 610. */
const Rows: React.FC<{f: number; rows: Row[]}> = ({f, rows}) => (
  <AbsoluteFill>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      {rows.map((r, i) => {
        const k = ramp(f, r.at - 1, r.at + 6, EASE.out);
        if (k <= 0 || f >= r.out) return null;
        const w = faceWidth(r.chip, 'head', 32) + 40, y = 330 + i * (ROW_H + 8);
        return (
          <g key={r.name} transform={`translate(${((1 - k) * -46).toFixed(2)} ${y})`} opacity={Math.min(1, k * 1.6)}>
            <rect x={72} y={0} width={936} height={ROW_H} rx={10} fill="#161516" opacity={0.93} />
            <rect x={72} y={0} width={10} height={ROW_H} rx={5} fill={r.color} />
            <circle cx={116} cy={31} r={15} fill={r.color} />
            <T x={146} y={44} t={r.name} size={38} face="head" anchor="start" fill="#FFFFFF" maxW={936 - 74 - w - 40} rc={`row-${i}`} />
            <T x={146} y={76} t={r.src} size={30} face="label" anchor="start" fill="#C9C7C2" maxW={600} rc={`src-${i}`} />
            <rect x={1008 - 18 - w} y={18} width={w} height={52} rx={8} fill={r.color} />
            <T x={1008 - 18 - w / 2} y={55.5} t={r.chip} size={32} face="head" fill={r.ink} rc={`chip-${i}`} />
          </g>
        );
      })}
    </svg>
  </AbsoluteFill>
);

/* ================================================================ timing ================================================================ */
const b = B.back;
const W = (id: string, p: string, after = 0) => lWordOf('back', `e12_${id}`, p, after);
const I1 = b.e12_i1_calm, CALM = b.calm, I3 = b.e12_i3_loud, I4 = b.e12_i4_itself, I5 = b.e12_i5_court, I6 = b.e12_i6_stop, I7 = b.e12_i7_sorry, V1 = b.e12_v1_verdict;
const end = (x: {from: number; len: number}) => x.from + x.len;
/** hard cuts: medium on the officer and the Captain ("Could we please …"), close on R15 Guy, close on the officer, wide */
const CUT = {medium: W('i1_calm', 'COULD') - 3, ask: I4.from - 8, officer: I5.from - 5, wide: I6.from - 5};
/** the Captain's walk */
const GO = 8, THERE = CUT.medium - 4;
/** the two others make room for him */
const ROOM: [number, number] = [THERE - 25, THERE - 5];
const L = (name: string, chip: string, src: string, c: keyof typeof CLASS, at: number, out: number): Row => ({name, chip, src, color: CLASS[c].color, ink: CLASS[c].ink, at, out});
const LOUD = [L('LOUD MUSIC', CLASS.red.label, 'DRIVING REGULATION 5(10)', 'red', W('i3_loud', 'MUSIC'), CUT.ask)];
const THREE = [
  L('OWNING', 'NO BAN FOUND', 'NOT THE SAME AS USING IT', 'green', W('i5_court', 'OWNING'), CUT.wide),
  L('EARPHONES', CLASS.red.label, 'WEST BENGAL RULE 218(2)', 'red', W('i5_court', 'EARPHONES'), CUT.wide),
  L('HELMET SPEAKER', CLASS.amber.label, 'NO COURT RULING FOUND', 'amber', W('i5_court', 'HELMET'), CUT.wide),
];
const SIGNAL = [L('STOP SIGNAL', 'MUST STOP', 'DRIVING REGULATION 13', 'red', W('i6_stop', 'SIGNAL'), V1.from - 4)];

/** Sounds this scene asks for, LOCAL frames; `kind` is mapped to a file in ../sound.ts. */
export const CUES: {at: number; kind: string}[] = [
  {at: 0, kind: 'whoosh'},
  ...[0, 1, 2, 3, 4].map((i) => ({at: Math.round(GO + ((THERE - GO) / 5) * (i + 1)) - 1, kind: 'footstep'})),
  ...[...LOUD, ...THREE, ...SIGNAL].map((r) => ({at: r.at, kind: 'tick'})),
];

export const BackScene: React.FC = () => {
  const f = useCurrentFrame();
  // the picture ran until the freeze of scene 1; it goes on from the same frame
  const t = B.argue.freeze.from + Math.max(0, f - 2);
  const grey = 1 - ramp(f, 1, GO, EASE.inOut);

  /* -------------------------------------------------- the camera */
  // scene 1 ends on R15 Guy's intercom (Argue.tsx, `unit`); from there back to all four, then slowly closer while the Captain walks
  const unit: Shot = {x: M.r15.x + 40, y: 919.8, z: 3.27};
  const all: Shot = {x: 545, y: 985, z: 1.06}, two: Shot = {x: mix(SPOT.officer.x, SPOT.r15.x, 0.5) + 28, y: 955, z: 1.3};
  const medL: Shot = {x: mix(SPOT.officer.x, SPOT.captain.x, 0.5), y: 930, z: 1.95};
  const medR: Shot = {x: mix(SPOT.captain.x, SPOT.r15.x, 0.52), y: 930, z: 1.95};
  const shot: Shot =
    f < CUT.medium ? mixShot(mixShot(unit, all, ramp(f, 2, 22, EASE.inOut)), two, ramp(f, 18, THERE + 8, EASE.inOut))
    : f < CUT.ask ? mixShot(medL, medR, ramp(f, I3.from - 6, I3.from + 14, EASE.inOut))
    : f < CUT.officer ? mixShot(onHead('r15', 2.5, 500, 690), onHead('r15', 2.62, 500, 690), ramp(f, CUT.ask, CUT.officer, (x) => x))
    : f < CUT.wide ? mixShot(onHead('officer', 3.0, 480, 835), onHead('officer', 3.25, 480, 845), ramp(f, CUT.officer, CUT.wide, (x) => x))
    : mixShot({...two, z: 1.36}, onHead('r15', 1.9, 610, 700), ramp(f, I7.from - 8, I7.from + 14, EASE.inOut));

  /* -------------------------------------------------- the Captain */
  const walk = stride(f, GO, THERE, START.captain, SPOT.captain, 4, -1, M.captain.s);
  // he speaks to the officer, never at him: helmet lowered, palms together on "please"; only then he turns to R15 Guy
  const capTurn = tr(f, [[0, -0.3], [GO, -0.85, 8], [THERE - 8, -0.7, 10], [I3.from - 8, 0.75, 12], [W('i3_loud', 'HIS') - 5, -0.7, 10], [W('i3_loud', 'SIGNAL') + 12, 0.55, 12], [CUT.wide - 1, -0.7, 1], [W('i6_stop', 'YOU') + 2, 0.6, 12], [V1.from + 4, 0.75, 10]]);
  const bow = tr(f, [[0, 0], [W('i1_calm', 'SORRY') - 4, 0.42, 12], [W('i1_calm', 'SHOUTING') + 14, 0.12, 12], [W('i1_calm', 'PLEASE') - 6, 0.5, 11], [CALM.from + 6, 0, 16]]);
  const capNod = nods(f, [W('i3_loud', 'R15') + 4, W('i3_loud', 'MUSIC'), W('i3_loud', 'LOUD'), W('i3_loud', 'MISSED'), W('i3_loud', 'SIGNAL'), W('i6_stop', 'STOP') + 6], 0.3) + nods(f, [W('v1_verdict', 'VERDICT') + 8], 0.3, 16);
  // one open palm asks R15 Guy to wait while he walks in; one points out the officer on "his signal"
  const handR = tr(f, [[0, 0], [THERE - 20, 1, 15], [CUT.medium - 1, 0, 1]]);
  const handL = tr(f, [[0, 0], [W('i3_loud', 'HIS') - 9, 1, 12], [W('i3_loud', 'SIGNAL') + 12, 0, 12]]);
  const captain: RiderCast & {pose: ArmPose} = {
    ...arms<ArmPose>(f, [[0, 'idle'], [CUT.medium - 8, 'clap', 12], [CALM.from + 4, 'idle', 14], [I4.from, 'crossed', 12]]),
    headTurn: capTurn, headPitch: capNod + bow + tr(f, [[0, 0.1], [GO, 0, 10]]), headTilt: tr(f, [[0, -4], [GO, 0, 12], [I3.from + 4, 3], [I4.from, 0]]), tic: false, mood: 'neutral', energy: f < I3.from ? 0 : 1,
    sway: {lean: walk.on ? -2 : -5 * bow},
    reach: {a: {to: [-37, -124], k: handL, hand: 'open', habs: 152, hs: 1.08, elbow: -1}, b: {to: [35, -131], k: handR, hand: 'open', habs: -166, hs: 1.08, elbow: -1}},
  };

  /* -------------------------------------------------- the officer */
  const calm = ramp(f, W('i1_calm', 'PLEASE'), end(CALM) - 4, EASE.inOut);
  const breath = Math.sin(ramp(f, CALM.from - 6, end(CALM) + 10, (x) => x) * Math.PI);
  const officer: OfficerCast & {pose: OfficerPose} = {
    ...arms<OfficerPose>(f, [[0, 'shout'], [THERE - 31, 'hips', 13], [CALM.from - 6, 'stand', 20], [I5.from - 6, 'explain', 12], [W('i5_court', 'EARPHONES') - 8, 'count', 12], [W('i5_court', 'SPEAKER') + 2, 'explain', 13], [CUT.wide - 14, 'stand', 12], [W('i6_stop', 'SIGNAL') - 13, 'stop', 12], [W('i7_sorry', 'SIR') + 2, 'stand', 14]]),
    mouth: officerMouth(SCENES.back.from + f),
    moodFrom: 'angry', mood: 'calm', moodMix: calm,
    headTurn: tr(f, [[0, 0.6], [THERE - 20, 0.75, 10], [CUT.officer - 1, 0.25, 1], [W('i5_court', 'EARPHONES') - 3, 0.05, 10], [W('i5_court', 'YOUR') - 3, 0.5, 11], [W('i5_court', 'FOR') - 4, 0.1, 12], [CUT.wide - 1, 0.6, 1]]),
    headTilt: tr(f, [[0, 3], [THERE - 31, 0, 12], [CALM.from, -3, 16], [CUT.officer - 1, 2, 1], [W('i5_court', 'SPEAKER'), 6, 12], [W('i5_court', 'FOR') - 2, -2, 12], [CUT.wide - 1, 0, 1]]),
    headPitch: 0.16 * calm - 0.3 * breath + nods(f, [W('i5_court', 'NOT'), W('i5_court', 'BANNED'), W('i5_court', 'COURT'), W('i5_court', 'NOT', 14), W('i5_court', 'ROADSIDE'), W('i6_stop', 'SIGNAL'), W('i6_stop', 'STOP'), W('i7_sorry', 'SORRY') + 6], 0.3) + nods(f, [CALM.from + 10], 0.34, 18),
    lean: tr(f, [[0, 5], [THERE - 31, 2, 13], [CALM.from - 8, 0, 20]]) - 1.6 * breath,
  };

  /* -------------------------------------------------- R15 Guy */
  const r15Step = stride(f, ROOM[0] + 3, ROOM[1] + 4, M.r15, SPOT.r15, 1, 1, M.r15.s, 5);
  const ground = tr(f, [[0, 0], [W('i3_loud', 'LOUD') + 7, 0.95, 13], [CUT.ask - 1, 0.1, 1]]);
  const sorry = tr(f, [[0, 0], [I7.from - 1, 1, 12], [V1.from - 8, 0, 12]]);
  const r15: RiderCast & {pose: ArmPose} = {
    ...arms<ArmPose>(f, [[0, 'handsOnHips'], [W('i3_loud', 'LOUD') + 5, 'idle', 14], [I7.from - 3, 'scolded', 12], [V1.from - 9, 'idle', 12]]),
    mood: 'neutral',
    headTurn: tr(f, [[0, -0.42], [THERE - 16, -0.8, 10], [I3.from + 8, -0.55, 10], [W('i3_loud', 'LOUD') + 7, 0.12, 14], [CUT.ask - 1, -0.42, 1], [CUT.wide - 1, -0.6, 1], [I7.from, -0.2, 12], [V1.from - 6, -0.62, 12]]),
    headPitch: ground + 0.6 * sorry + nods(f, [CALM.from + 9], 0.25, 22) + nods(f, [W('i4_itself', 'BUT'), W('i4_itself', 'INTERCOM'), W('i7_sorry', 'SIR'), W('i7_sorry', 'SORRY'), W('v1_verdict', 'FINAL'), W('v1_verdict', 'VERDICT')], 0.22),
    headTilt: tr(f, [[0, 2], [W('i3_loud', 'LOUD') + 9, 8, 14], [CUT.ask - 1, -2, 1], [W('i4_itself', 'ITSELF') - 2, 7, 10], [CUT.wide - 1, 0, 1], [W('v1_verdict', 'FINAL') - 4, 7, 11]]),
    shrug: tr(f, [[0, 0], [W('i3_loud', 'MISSED') + 5, -0.35, 14], [CUT.ask - 1, 0.1, 1], [I7.from, 0, 10], [W('v1_verdict', 'FINAL') - 6, 0.55, 10]]),
    tic: false, energy: f < I7.from ? 1 : 0.5,
    reach: {b: {to: [45, -128], k: tr(f, [[0, 0], [W('i4_itself', 'THE') - 8, 1, 13], [CUT.officer, 0, 1]]), hand: 'point', habs: 104, hs: 1.02, elbow: -1}},
  };

  const classic: RiderCast & {pose: ArmPose} = {
    ...arms<ArmPose>(f, [[0, 'crossed'], [CUT.medium - 6, 'idle', 14]]), tic: false,
    headTurn: tr(f, [[0, 0.7], [GO + 10, -0.45, 20]]), headTilt: tr(f, [[0, 7], [GO + 8, 0, 14]]), headPitch: tr(f, [[0, 0.2], [GO + 8, 0, 14]]),
  };

  // the first two frames ARE the last picture of scene 1
  if (f < 2) return <Freeze frame={SCENES.argue.dur - 1}><ArgueScene /></Freeze>;
  // the officer's open hand needs room: in his two shots the Captain stands a little further off
  const aside = f < CUT.officer ? 0 : f < CUT.wide ? 95 : 32;
  const labels = f < CUT.ask ? LOUD : f < CUT.wide ? THREE : SIGNAL;
  return (
    <AbsoluteFill>
      {f <= GO ? (
        <Stage frame={t} shot={shot} grey={grey} cast={{officer: {...officer, ...START.officer}, r15: {...r15, ...START.r15}, classic: {...classic, ...START.classic}, captain: {...captain, ...START.captain}}} />
      ) : f < CUT.medium ? (
        // the walk: the same stage, but the four are drawn here so that the Captain passes in front of the two riders and behind the bike
        <Stage frame={t} shot={shot} bike={false} cast={{officer: {hide: true}, r15: {hide: true}, classic: {hide: true}, captain: {hide: true}}}>
          <Stepping st={standing(START.classic)} s={M.classic.s} hipY={hipOf(CLASSIC_GUY)}><RiderFront {...classic} look={CLASSIC_GUY} frame={t} /></Stepping>
          <Stepping st={standing(START.officer)} s={M.officer.s} hipY={OFFICER_HIP}><Officer {...officer} frame={t} /></Stepping>
          <Stepping st={r15Step} s={M.r15.s} hipY={hipOf(R15_GUY)}><RiderFront {...r15} look={R15_GUY} frame={t} /></Stepping>
          <Stepping st={walk} s={M.captain.s} hipY={hipOf(CAP)}><RiderFront {...captain} look={CAP} frame={t} /></Stepping>
          <HisBike />
        </Stage>
      ) : (
        <Stage frame={t} shot={shot} cast={{classic: {...classic, ...SPOT.classic}, captain: {...captain, ...SPOT.captain, x: SPOT.captain.x + aside}, officer: {...officer, ...SPOT.officer}, r15: {...r15, ...SPOT.r15}}} />
      )}
      <Rows f={f} rows={labels} />
      <FictionalTag />
    </AbsoluteFill>
  );
};
