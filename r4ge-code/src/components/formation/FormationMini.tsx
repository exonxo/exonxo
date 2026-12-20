/**
 * FormationMini: compact inset card (300 x 420 px at scale 1) showing the 4-rider formation in one of
 * 'staggered' | 'single' | 'slowing' | 'stopped', morphing between states. Built to sit next to a
 * hand-signal demo.
 *
 * UNITS: card px (top-left origin; placed at screen x, y; `scale` multiplies everything).
 * Inside the card our lane is 180 px wide (left lane, centre line on its right). Riders are simplified
 * 40 px glyphs (bike colour + the rider's helmet/jacket colours from looks.ts: the detailed MotoTopDown art
 * turns to mush at inset size), and following time is drawn at MINI_SECOND_PX = 40 px per second, front
 * wheel to front wheel (same model and drop-back-then-line-up choreography as FormationDiagram), so even a
 * 1 s gap leaves clear asphalt between glyphs.
 * - staggered: leader right third, alternate; 1 s offset, 2 s same track.
 * - single:    one line, 2 s between riders.
 * - slowing:   keeps the current formation and gaps, brake lights on, road slows.
 * - stopped:   keeps the formation, brake lights on, road stopped, stop line ahead.
 * Pass either a fixed `state`, or a `sequence` of {at, state} keys (frames) for frame-driven morphs.
 * Road dash motion is integrated frame by frame from the sequence, so it is deterministic.
 */
import React from 'react';
import {COLORS, FONTS} from '../../brand/tokens';
import {EASE, ramp} from '../../lib/anim';
import {BIKE} from '../moto';
import {useSvgId} from '../env/common';
import {DEFAULT_RIDERS, FormationRider, morphPhases} from './layout';

export type MiniState = 'staggered' | 'single' | 'slowing' | 'stopped';

const CW = 300;
const CH = 420;
const LANE = {x0: 30, x1: 210, top: 80, bottom: 384};
const MINI_SECOND_PX = 40;
const GLYPH_L = 40;

/** Top-down rider glyph, front tip at (0, 0), bike extends to +y (rides UP). */
const MiniBike: React.FC<{rider: FormationRider; brake: number}> = ({rider, brake}) => {
  const col = BIKE[rider.variant].color;
  const look = rider.look;
  return (
    <g>
      <ellipse cx={2} cy={22} rx={11} ry={21} fill="#000" opacity={0.28} />
      <rect x={-3} y={0} width={6} height={11} rx={3} fill="#0E0E10" />
      <rect x={-3.5} y={29} width={7} height={11} rx={3.5} fill="#0E0E10" />
      <rect x={-7} y={6} width={14} height={27} rx={6} fill={col} stroke="rgba(255,255,255,0.55)" strokeWidth={1.2} />
      <line x1={-12} y1={11} x2={12} y2={11} stroke="#0E0E10" strokeWidth={3} strokeLinecap="round" />
      {look && <ellipse cx={0} cy={20} rx={9} ry={6} fill={look.jacket.base} stroke="rgba(255,255,255,0.35)" strokeWidth={0.8} />}
      {look && <circle cx={0} cy={17} r={6} fill={look.helmet.base} stroke="rgba(255,255,255,0.6)" strokeWidth={1} />}
      <circle cx={0} cy={1.5} r={2} fill="#FFF6D8" />
      {brake > 0.01 && <rect x={-6} y={39.5} width={12} height={4} rx={2} fill={COLORS.red} opacity={brake} />}
    </g>
  );
};

const TITLES: Record<MiniState, string> = {staggered: 'STAGGERED', single: 'SINGLE FILE', slowing: 'SLOWING', stopped: 'STOPPED'};
const HINTS: Record<MiniState, string> = {
  staggered: '1 s OFFSET · 2 s SAME TRACK',
  single: '2 s+ BETWEEN RIDERS',
  slowing: 'BRAKE EARLY · KEEP SPACING',
  stopped: 'STOP IN YOUR POSITION',
};
const SPEED: Record<MiniState, number> = {staggered: 1, single: 1, slowing: 0.35, stopped: 0};

type Params = {single: number; speed: number; brake: number; stop: number};

const paramsOf = (s: MiniState, formSingle: number): Params => ({
  single: s === 'staggered' ? 0 : s === 'single' ? 1 : formSingle,
  speed: SPEED[s],
  brake: s === 'slowing' || s === 'stopped' ? 1 : 0,
  stop: s === 'stopped' ? 1 : 0,
});

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Resolve a sequence at frame f: params + which state titles are crossfading. */
const resolve = (seq: {at: number; state: MiniState}[], f: number, morph: number) => {
  const keys = [...seq].sort((a, b) => a.at - b.at);
  // formation each key settles into (slowing / stopped inherit the previous formation)
  let form = 0;
  const settled = keys.map((k) => {
    const p = paramsOf(k.state, form);
    form = p.single;
    return p;
  });
  let idx = 0;
  for (let i = 0; i < keys.length; i++) if (f >= keys[i].at) idx = i;
  const cur = settled[idx];
  if (idx === 0 || f < keys[0].at) return {p: settled[0], state: keys[0].state, prev: keys[0].state, t: 1};
  const prev = settled[idx - 1];
  // a staggered<->single change takes longer (drop back, then line up)
  const len = prev.single !== cur.single ? morph * 2 : morph;
  const t = ramp(f, keys[idx].at, keys[idx].at + len, (x) => x);
  const te = EASE.inOut(t);
  return {
    p: {
      single: lerp(prev.single, cur.single, t), // choreography easing happens in morphPhases
      speed: lerp(prev.speed, cur.speed, te),
      brake: lerp(prev.brake, cur.brake, Math.min(1, t * 4)),
      stop: lerp(prev.stop, cur.stop, te),
    },
    state: keys[idx].state,
    prev: keys[idx - 1].state,
    t,
  };
};

export const FormationMini: React.FC<{
  frame: number;
  state?: MiniState;
  sequence?: {at: number; state: MiniState}[];
  /** frames per state change (staggered <-> single takes twice as long) */
  morphFrames?: number;
  /** top-left in screen px */
  x?: number;
  y?: number;
  scale?: number;
  /** 0..1 card entrance */
  enter?: number;
  riders?: FormationRider[];
  title?: string;
  hints?: Partial<Record<MiniState, string>>;
  showHint?: boolean;
}> = ({frame, state = 'staggered', sequence, morphFrames = 18, x = 90, y = 300, scale = 1, enter = 1, riders = DEFAULT_RIDERS, title = 'FORMATION', hints = {}, showHint = true}) => {
  const seq = sequence && sequence.length ? sequence : [{at: 0, state}];
  const {p, state: cur, prev, t} = resolve(seq, frame, morphFrames);

  // integrate road speed for the dashes (deterministic, frame by frame)
  let dist = 0;
  for (let g = 0; g < frame; g++) dist += resolve(seq, g, morphFrames).p.speed * 7;

  // rider layout (same model as the big diagram)
  const n = riders.length;
  const {drop, lateral} = morphPhases(p.single);
  const gaps = riders.map((_, i) => lerp(i, i * 2, drop));
  const extent = gaps[n - 1] * MINI_SECOND_PX + GLYPH_L;
  const stopRoom = 22 * EASE.inOut(Math.min(1, p.stop * 1.5));
  const top = LANE.top + (LANE.bottom - LANE.top - extent - stopRoom) / 2 + stopRoom;
  const stagger = 0.14;
  const laneW = LANE.x1 - LANE.x0;
  const pos = riders.map((_, i) => {
    const lp = EASE.inOut(Math.max(0, Math.min(1, (lateral - i * stagger) / (1 - stagger * (n - 1)))));
    const frac = lerp(i % 2 === 0 ? 0.75 : 0.25, 0.5, lp);
    const front = top + gaps[i] * MINI_SECOND_PX;
    return {x: LANE.x0 + laneW * frac, front};
  });
  const dash = {len: 30, gap: 26};
  const per = dash.len + dash.gap;
  const off = ((dist % per) + per) % per;
  const dashes: number[] = [];
  for (let yy = LANE.top - per + off; yy < LANE.bottom + per; yy += per) dashes.push(yy);
  const stopY = pos[0].front - 13;

  const titleOf = (s: MiniState) => TITLES[s];
  const hintOf = (s: MiniState) => hints[s] ?? HINTS[s];
  const tf = ramp(t, 0, 0.5);
  const e = EASE.out(enter);
  const id = useSvgId('fmini');
  const clipId = `${id}-clip`;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: CW,
        height: CH,
        transformOrigin: '0 0',
        transform: `scale(${scale}) translateY(${((1 - e) * 24).toFixed(1)}px)`,
        opacity: e,
      }}
    >
      <svg width={CW} height={CH} viewBox={`0 0 ${CW} ${CH}`} style={{overflow: 'visible'}}>
        <defs>
          <clipPath id={clipId}>
            <rect x={14} y={LANE.top - 8} width={CW - 28} height={LANE.bottom - LANE.top + 16} rx={12} />
          </clipPath>
          <linearGradient id={`${id}-fade`} x1={0} y1={0} x2={0} y2={1}>
            <stop offset={0} stopColor="#141518" stopOpacity={1} />
            <stop offset={0.05} stopColor="#141518" stopOpacity={0} />
            <stop offset={0.95} stopColor="#141518" stopOpacity={0} />
            <stop offset={1} stopColor="#141518" stopOpacity={1} />
          </linearGradient>
        </defs>
        <rect x={3} y={8} width={CW} height={CH} rx={24} fill="rgba(0,0,0,0.35)" />
        <rect x={0} y={0} width={CW} height={CH} rx={24} fill="#141518" stroke="rgba(255,255,255,0.14)" strokeWidth={1.5} />
        {/* header */}
        <text x={22} y={34} fontFamily={FONTS.mono} fontWeight={500} fontSize={15} letterSpacing={2.5} fill={COLORS.grey}>
          {title}
        </text>
        <g fontFamily={FONTS.headline} fontWeight={900} fontSize={30} fill={COLORS.white} style={{fontStretch: FONTS.headlineStretch}}>
          {prev !== cur && tf < 1 && (
            <text x={22} y={68} opacity={1 - tf}>
              {titleOf(prev)}
            </text>
          )}
          <text x={22} y={68} opacity={prev !== cur ? tf : 1}>
            {titleOf(cur)}
          </text>
        </g>
        {/* road */}
        <g clipPath={`url(#${clipId})`}>
          <rect x={0} y={LANE.top - 10} width={CW} height={LANE.bottom - LANE.top + 20} fill="#2C2E33" />
          <rect x={0} y={LANE.top - 10} width={LANE.x0 - 8} height={LANE.bottom - LANE.top + 20} fill="#3D4047" />
          <rect x={LANE.x0 - 4} y={LANE.top - 10} width={5} height={LANE.bottom - LANE.top + 20} fill="#F2F2F0" />
          {dashes.map((yy, i) => (
            <rect key={i} x={LANE.x1 - 2.5} y={yy} width={5} height={dash.len} fill="#F2F2F0" />
          ))}
          {/* oncoming lane slightly dimmed */}
          <rect x={LANE.x1 + 3} y={LANE.top - 10} width={CW} height={LANE.bottom - LANE.top + 20} fill="#000" opacity={0.18} />
          {p.stop > 0.01 && <rect x={LANE.x0 + 2} y={stopY - 5} width={laneW - 4} height={9} fill="#F2F2F0" opacity={p.stop} />}
          {pos.map((q, i) => (
            <g key={i} transform={`translate(${q.x.toFixed(2)} ${q.front.toFixed(2)})`}>
              <MiniBike rider={riders[i]} brake={p.brake} />
            </g>
          ))}
          <rect x={0} y={LANE.top - 10} width={CW} height={LANE.bottom - LANE.top + 20} fill={`url(#${id}-fade)`} />
        </g>
        {/* hint */}
        {showHint && (
          <g fontFamily={FONTS.mono} fontWeight={700} fontSize={14.5} fill={COLORS.green}>
            {prev !== cur && tf < 1 && (
              <text x={CW / 2} y={CH - 20} textAnchor="middle" opacity={1 - tf}>
                {hintOf(prev)}
              </text>
            )}
            <text x={CW / 2} y={CH - 20} textAnchor="middle" opacity={prev !== cur ? tf : 1}>
              {hintOf(cur)}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};
