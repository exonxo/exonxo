import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C4, T, pk} from '../../../components/edu4/kit';
import {KolkataMeetPoint, MEETPOINT} from '../../../components/env/KolkataMeetPoint';
import {EASE, ramp} from '../../../lib/anim';
import {Stamp} from './Chat';
import {Focus, FrameSvg, Parked, Stander, bt, mix, useSF, type Act, type Who} from './common';

/* ---------- the meetup point, Sunday 6 AM ---------- */
export const RX: Partial<Record<Who, number>> = {HUNTER: 130, CREATOR: 295, LATIF: 450, CAPTAIN: 625, PLAN: 815};
const ORDER: Who[] = ['HUNTER', 'CREATOR', 'LATIF', 'CAPTAIN', 'PLAN'];
const SLOT: Partial<Record<Who, number>> = {LATIF: 0, CAPTAIN: 1, PLAN: 2, HUNTER: 3, CREATOR: 4};
const ry = (who: Who) => 1520 + (ORDER.indexOf(who) % 2) * 24;
export const headY = (who: Who) => ry(who) - 150 * MEETPOINT.scaleAt(ry(who));
type Acts = Partial<Record<Who, Act>>;
export const Crew: React.FC<{f: number; who: Who[]; bikes: Who[]; acts?: Acts; light?: number; mid?: React.ReactNode; children?: React.ReactNode}> = ({f, who, bikes, acts = {}, light = 0.35, mid, children}) => (
  <KolkataMeetPoint frame={f} light={light} noTaxi>
    {bikes.map((b) => { const s = MEETPOINT.bikeSlots[SLOT[b]!]; return <Parked key={b} who={b} f={f} x={s.x} y={s.y} s={s.s} />; })}
    {mid}
    {ORDER.filter((p) => who.includes(p)).map((p, i) => <Stander key={p} who={p} f={f + i * 7} x={RX[p]!} y={ry(p)} s={MEETPOINT.scaleAt(ry(p))} a={acts[p]} />)}
    {children}
  </KolkataMeetPoint>
);
/** all five wait: the two silent riders in the background of every later meetup shot */
const IDLE: Acts = {HUNTER: {pose: 'idle', turn: 0.5}, CREATOR: {pose: 'crossed', turn: 0.4}, LATIF: {pose: 'idle', turn: 0.3}};

export const ALL: Who[] = ['HUNTER', 'CREATOR', 'LATIF', 'CAPTAIN', 'PLAN'];
/* ---------- 2. Sunday, 6 AM: 25 confirmed, 5 arrived ---------- */
export const STAMP_REAL = 12;
export const Reality: React.FC = () => {
  const f = useSF();
  const H = bt('reality', 'h04_pachees'), P = bt('reality', 'h05_paanch');
  if (f < H.from) return (
    <AbsoluteFill>
      <Focus s={mix(1.12, 1.2, ramp(f, 0, H.from, EASE.out))} px={520} py={1250} cy={1140}><Crew f={f} who={ALL} bikes={ALL} acts={{...IDLE, CAPTAIN: {pose: 'watch', pitch: 0.5, tic: false}, PLAN: {pose: 'crossed', turn: mix(-0.9, 0.9, ramp(f, 8, 34, EASE.inOut)), tic: false}}} /></Focus>
      <FrameSvg><Stamp a="25 CONFIRMED" b="5 ARRIVED" k={pk(f, STAMP_REAL, 5)} y={410} strike={ramp(f, STAMP_REAL + 8, STAMP_REAL + 14)} /></FrameSvg>
    </AbsoluteFill>
  );
  if (f < P.from - 8) return (
    <Focus s={mix(2.0, 2.08, ramp(f, H.from, P.from))} px={RX.CAPTAIN!} py={1150} cy={900}><Crew f={f} who={ALL} bikes={ALL} acts={{...IDLE, CAPTAIN: {pose: 'phone', pitch: 0.5, tic: false}, PLAN: {pose: 'crossed', turn: -0.7, tic: false}}} /></Focus>
  );
  return <ClassicShot f={f} from={P.from - 8} line={P.from} zoom={0.16} />;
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

/* ---------- the Captain's patience: one short answer after each excuse, and a meter that only goes down ---------- */
/** `from` -> `to` in per cent, dropping at frame `at`; sits under the top safe line */
export const Patience: React.FC<{f: number; at: number; from: number; to: number; k?: number}> = ({f, at, from, to, k = 1}) => {
  const v = mix(from, to, ramp(f, at, at + 12, EASE.inOut));
  const shake = f >= at && f < at + 14 ? 6 * Math.sin(f * 2.7) * (1 - (f - at) / 14) : 0;
  const c = v > 60 ? '#3CC46B' : v > 25 ? '#F5A623' : '#FF3B30';
  return k <= 0.01 ? null : (
    <g opacity={Math.min(1, k)} transform={`translate(${shake.toFixed(1)} 0)`}>
      <rect x={120} y={262} width={840} height={176} rx={24} fill={C4.ink} />
      <T x={160} y={326} t="CAPTAIN'S PATIENCE" size={42} face="head" anchor="start" fill="#FFFFFF" maxW={600} rc="pt-l" /><T x={920} y={326} t={`${Math.round(v)}%`} size={48} face="head" anchor="end" fill={c} maxW={170} rc="pt-v" />
      <rect x={160} y={356} width={760} height={46} rx={23} fill="#3A3A40" /><rect x={160} y={356} width={Math.max(0, 760 * v / 100)} height={46} rx={23} fill={c} />
    </g>
  );
};
/** the Captain answers, closer and stiffer each time; `level` 1 = polite, 2 = holding on */
export const CaptainAnswers: React.FC<{f: number; from: number; line: number; end: number; level: 1 | 2}> = ({f, from, line, end, level}) => {
  const up = ramp(f, line - 8, line, EASE.inOut);
  const tremble = level === 2 ? 0.9 * Math.sin(f * 2.3) * ramp(f, line, line + 10) : 0;
  return (
    <AbsoluteFill>
      <Focus s={level === 1 ? mix(1.9, 1.96, ramp(f, from, end)) : mix(2.25, 2.6, ramp(f, from, end, EASE.out))} px={RX.CAPTAIN! - 3} py={level === 1 ? 1150 : 1120} cy={920}>
        <Crew f={f} who={ALL} bikes={ALL} acts={{...IDLE, LATIF: {pose: 'idle', turn: 0.8, tic: false}, PLAN: {pose: 'crossed', turn: -0.75, tic: false},
          CAPTAIN: level === 1 ? {pose: 'phone', pitch: 0.5 * (1 - up), tilt: 4 * up, tic: false} : {pose: 'handsOnHips', from: 'phone', k: up, pitch: 0.5 * (1 - up) + 0.12 * up, tilt: tremble, tic: false, mood: 'angry', emote: f >= line ? {kind: 'anger', at: line + 18, dur: 60} : undefined}}} />
      </Focus>
      <FrameSvg><Patience f={f} at={line} from={level === 1 ? 100 : 66} to={level === 1 ? 66 : 25} /></FrameSvg>
    </AbsoluteFill>
  );
};
