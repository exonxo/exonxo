import React, {useId} from 'react';
import {cleanId} from './geom';
import {CONTOUR, DETAIL, INK, RIM} from './ink';
import {shadowOf} from './color';

/**
 * Hand-held and two-handed props for the front-view rider. Prop colours are neutral/real-world
 * object colours (not character colours) and are fixed here so they never drift between scenes.
 */
export const PROP_COLORS = {
  phoneBody: '#1C1D21',
  phoneEdge: '#3A3C42',
  screenGlow: '#CFE6FF',
  steel: '#C9CDD2',
  steelDark: '#8D9298',
  bottle: '#D6E9F2',
  water: '#8FC3DD',
  bottleCap: '#2D5FA8',
  cigPaper: '#F4F1EA',
  cigFilter: '#D9A86A',
  ember: '#FF6A2A',
  chaiGlass: '#E8EEF0',
  chai: '#B9773A',
  chaiFoam: '#D9A46A',
  board: '#8B6B47',
  paper: '#F7F5EF',
  camBody: '#1E1F22',
  camGrip: '#2B2C30',
  lensGlass: '#22314A',
  watchFace: '#F2F2EE',
} as const;

export type HeldKind = 'phone' | 'bottle' | 'cigarette' | 'spanner' | 'chai' | 'watch' | 'lighter';
/** A prop held in one hand. x/y/r place it in hand-local space (wrist at origin, fingers along +y). */
export type HeldProp = {kind: HeldKind; x?: number; y?: number; r?: number; over?: boolean; s?: number};

const S = {stroke: INK, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

/** Phone seen from the BACK (screen faces the rider). Local: centre of the phone. */
const Phone: React.FC<{frame: number; uid: string}> = ({frame, uid}) => {
  const tap = Math.max(0, Math.sin(frame * 1.3)) * 1.6;
  return (
    <g {...S}>
      <defs>
        <radialGradient id={`${uid}-glow`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor={PROP_COLORS.screenGlow} stopOpacity={0.55} />
          <stop offset="100%" stopColor={PROP_COLORS.screenGlow} stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* screen light spilling past the edges toward the rider */}
      <ellipse cx={0} cy={-2} rx={11} ry={13} fill={`url(#${uid}-glow)`} stroke="none" />
      {/* thumb tip peeking over the edge (tapping) */}
      <path d={`M 4.6 ${-1 - tap} C 6.4 ${-2 - tap} 6.4 ${-5 - tap} 4.4 ${-5.6 - tap}`} fill="#2A2A2A" strokeWidth={DETAIL} />
      <rect x={-4} y={-8} width={8} height={16} rx={1.6} fill={PROP_COLORS.phoneBody} strokeWidth={CONTOUR} />
      <rect x={-3} y={-7} width={3.4} height={3.8} rx={0.9} fill={PROP_COLORS.phoneEdge} strokeWidth={DETAIL} />
      <circle cx={-1.9} cy={-6} r={0.7} fill="#0B0C0E" stroke="none" />
      <circle cx={-0.6} cy={-4.4} r={0.7} fill="#0B0C0E" stroke="none" />
      <path d="M 3.2 -7.2 L 3.2 6.6" stroke={RIM} strokeWidth={0.5} opacity={0.5} />
      {/* screen rim glow on the top edge */}
      <path d="M -3.6 -8.2 L 3.6 -8.2" stroke={PROP_COLORS.screenGlow} strokeWidth={0.7} opacity={0.9} />
    </g>
  );
};

/** Water bottle, axis along local −y (cap at the top). Local origin = grip centre. */
const Bottle: React.FC = () => (
  <g {...S}>
    <path d="M -3.6 -10 C -3.6 -13 -1.8 -14 -1.6 -15.6 L 1.6 -15.6 C 1.8 -14 3.6 -13 3.6 -10 L 3.6 9 C 3.6 10.6 2.6 11.4 1 11.4 L -1 11.4 C -2.6 11.4 -3.6 10.6 -3.6 9 Z" fill={PROP_COLORS.bottle} strokeWidth={CONTOUR} />
    <path d="M -3.6 -4 L 3.6 -4 L 3.6 9 C 3.6 10.6 2.6 11.4 1 11.4 L -1 11.4 C -2.6 11.4 -3.6 10.6 -3.6 9 Z" fill={PROP_COLORS.water} stroke="none" opacity={0.85} />
    <path d="M -3.6 -2 L 3.6 -2 M -3.6 3 L 3.6 3" stroke={INK} strokeWidth={DETAIL} opacity={0.5} />
    <rect x={-1.9} y={-18.4} width={3.8} height={3} rx={0.6} fill={PROP_COLORS.bottleCap} strokeWidth={DETAIL} />
    <path d="M 2.4 -11 L 2.4 9" stroke="#FFFFFF" strokeWidth={0.8} opacity={0.8} />
  </g>
);

/** Tiny cigarette (no brand), axis along local +x, lit end at +x (point it UP: the faint wisp continues along +x). */
const Cigarette: React.FC<{frame: number}> = ({frame}) => {
  const w = Math.sin(frame * 0.12) * 0.5;
  return (
    <g>
      <rect x={-1.4} y={-0.38} width={1.3} height={0.76} fill={PROP_COLORS.cigFilter} stroke={INK} strokeWidth={0.2} />
      <rect x={-0.1} y={-0.38} width={2.9} height={0.76} fill={PROP_COLORS.cigPaper} stroke={INK} strokeWidth={0.2} />
      <rect x={2.8} y={-0.38} width={0.4} height={0.76} fill={PROP_COLORS.ember} stroke="none" />
      <circle cx={3.1} cy={0} r={0.9} fill={PROP_COLORS.ember} opacity={0.25} />
      {/* faint wisp: ~0.35 cm wide stroke, very low opacity, short */}
      <path d={`M 3.3 0 C 4.4 ${w} 5.4 ${-0.6 - w} 6.6 ${w * 0.6} S 8.4 ${0.5 - w} 9 ${-0.3 + w}`} fill="none" stroke="#E8E8E8" strokeWidth={0.32} opacity={0.28} strokeLinecap="round" />
    </g>
  );
};

/** Combination spanner (generic), axis along local −y. Origin = grip centre. */
const Spanner: React.FC = () => (
  <g {...S}>
    <path d="M -1.3 -12 L 1.3 -12 L 1.5 10 L -1.5 10 Z" fill={PROP_COLORS.steel} strokeWidth={CONTOUR} />
    {/* open end (top) */}
    <path d="M -1.6 -11 C -4.4 -12 -4.6 -16 -3 -18.2 L -1.2 -16 L 1.2 -16 L 3 -18.2 C 4.6 -16 4.4 -12 1.6 -11 Z" fill={PROP_COLORS.steel} strokeWidth={CONTOUR} />
    {/* ring end (bottom) */}
    <circle cx={0} cy={11.6} r={3} fill={PROP_COLORS.steel} strokeWidth={CONTOUR} />
    <circle cx={0} cy={11.6} r={1.5} fill={shadowOf(PROP_COLORS.steelDark)} strokeWidth={DETAIL} />
    <path d="M 0.6 -10 L 0.6 8" stroke="#FFFFFF" strokeWidth={0.5} opacity={0.85} />
    <path d="M -0.9 -10 L -0.9 8" stroke={PROP_COLORS.steelDark} strokeWidth={0.6} />
  </g>
);

/** Cutting-chai glass (small ribbed tumbler). Origin = bottom centre, up = −y. */
export const ChaiGlass: React.FC<{level?: number}> = ({level = 0.8}) => (
  <g {...S}>
    <path d="M -2.8 -7.4 L 2.8 -7.4 L 2.2 0 L -2.2 0 Z" fill={PROP_COLORS.chaiGlass} strokeWidth={CONTOUR} />
    <path d={`M ${-2.2 - 0.6 * level} ${-7.4 * level} L ${2.2 + 0.6 * level} ${-7.4 * level} L 2.2 0 L -2.2 0 Z`} fill={PROP_COLORS.chai} stroke="none" />
    <path d={`M ${-2.2 - 0.6 * level} ${-7.4 * level} L ${2.2 + 0.6 * level} ${-7.4 * level}`} stroke={PROP_COLORS.chaiFoam} strokeWidth={0.7} />
    {[-1.2, 0, 1.2].map((x) => (
      <path key={x} d={`M ${x * 1.2} -6.6 L ${x} -0.6`} stroke="#FFFFFF" strokeWidth={0.35} opacity={0.6} />
    ))}
    <path d="M -2.8 -7.4 L 2.8 -7.4 L 2.2 0 L -2.2 0 Z" fill="none" strokeWidth={CONTOUR} />
  </g>
);

/** Wristwatch on the glove cuff, face turned to the viewer (comic licence). */
const Watch: React.FC = () => (
  <g {...S}>
    <rect x={-6.6} y={-1.6} width={13.2} height={3.2} rx={0.8} fill="#2A2A2C" strokeWidth={DETAIL} />
    <circle cx={0} cy={0} r={3.4} fill={PROP_COLORS.steel} strokeWidth={CONTOUR} />
    <circle cx={0} cy={0} r={2.5} fill={PROP_COLORS.watchFace} strokeWidth={DETAIL} />
    <path d="M 0 0 L 0 -1.9 M 0 0 L 1.3 0.4" stroke={INK} strokeWidth={0.45} />
    <circle cx={1.2} cy={-1.4} r={0.5} fill="#FFFFFF" stroke="none" opacity={0.9} />
  </g>
);

/** Plain disposable lighter (no brand), up = −y, tiny flame when lit. Origin = grip centre. */
const Lighter: React.FC<{frame: number; lit: boolean}> = ({frame, lit}) => {
  const fl = 1 + Math.sin(frame * 2.1) * 0.12;
  return (
    <g {...S}>
      <rect x={-1.6} y={-4.4} width={3.2} height={8} rx={0.8} fill="#5E6B78" strokeWidth={DETAIL} />
      <rect x={-1.4} y={-6.2} width={2.8} height={1.8} rx={0.3} fill={PROP_COLORS.steel} strokeWidth={0.35} />
      {lit && (
        <g transform={`translate(0 -6.4) scale(${fl} ${fl})`}>
          <path d="M 0 -3.2 C 1 -2 1 -0.6 0 0 C -1 -0.6 -1 -2 0 -3.2 Z" fill="#FFC24A" stroke="none" />
          <path d="M 0 -1.8 C 0.4 -1.2 0.4 -0.4 0 0 C -0.4 -0.4 -0.4 -1.2 0 -1.8 Z" fill="#FFF3C4" stroke="none" />
        </g>
      )}
    </g>
  );
};

export const HeldPropView: React.FC<{p: HeldProp; frame: number}> = ({p, frame}) => {
  const uid = cleanId(useId());
  const t = `translate(${p.x ?? 0} ${p.y ?? 0}) rotate(${p.r ?? 0}) scale(${p.s ?? 1})`;
  return (
    <g transform={t}>
      {p.kind === 'phone' && <Phone frame={frame} uid={uid} />}
      {p.kind === 'bottle' && <Bottle />}
      {p.kind === 'cigarette' && <Cigarette frame={frame} />}
      {p.kind === 'spanner' && <Spanner />}
      {p.kind === 'chai' && <ChaiGlass />}
      {p.kind === 'watch' && <Watch />}
      {p.kind === 'lighter' && <Lighter frame={frame} lit />}
    </g>
  );
};

// ───────────────────────────────────────────────── two-handed props (front view, rider cm space)

/** Clipboard geometry in STANDING rider space (cm, origin between the feet). The paper is plain. */
export const CLIPBOARD = {
  board: {x: -12.6, y: -140, w: 25.2, h: 34},
  /** the plain paper face: put the itinerary overlay exactly here */
  paper: {x: -11, y: -134.6, w: 22, h: 27.4},
} as const;

export const Clipboard: React.FC<{dy?: number}> = ({dy = 0}) => {
  const b = CLIPBOARD.board;
  const p = CLIPBOARD.paper;
  return (
    <g {...S} transform={`translate(0 ${dy})`}>
      <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={1.4} fill={PROP_COLORS.board} strokeWidth={CONTOUR} />
      <path d={`M ${b.x + b.w - 1.2} ${b.y + 2} L ${b.x + b.w - 1.2} ${b.y + b.h - 2}`} stroke={RIM} strokeWidth={0.6} opacity={0.5} />
      <rect x={p.x} y={p.y} width={p.w} height={p.h} fill={PROP_COLORS.paper} strokeWidth={DETAIL} />
      <path d={`M ${p.x} ${p.y + p.h} L ${p.x + p.w} ${p.y + p.h} L ${p.x + p.w} ${p.y}`} fill="none" stroke="#C9C3B6" strokeWidth={0.6} />
      {/* metal clip */}
      <path d={`M -5.4 ${b.y + 5.6} L 5.4 ${b.y + 5.6} L 4.4 ${b.y - 1.4} L -4.4 ${b.y - 1.4} Z`} fill={PROP_COLORS.steel} strokeWidth={CONTOUR} />
      <rect x={-2.2} y={b.y - 3.2} width={4.4} height={2.6} rx={1.2} fill="none" stroke={INK} strokeWidth={1.1} />
      <path d={`M -4 ${b.y + 0.6} L 4 ${b.y + 0.6}`} stroke="#FFFFFF" strokeWidth={0.6} opacity={0.8} />
    </g>
  );
};

/** DSLR seen from the front, lens at the viewer. Origin = lens centre. */
export const Dslr: React.FC<{frame: number; flash?: number}> = ({flash = 0}) => (
  <g {...S}>
    {/* body */}
    <path d="M -10.4 -5 L -4 -5 L -2.6 -8.4 L 3.4 -8.4 L 4.8 -5 L 9.6 -5 C 10.6 -5 11.2 -4.4 11.2 -3.4 L 11.2 5.2 C 11.2 6.2 10.6 6.8 9.6 6.8 L -10.4 6.8 C -11.4 6.8 -12 6.2 -12 5.2 L -12 -3.4 C -12 -4.4 -11.4 -5 -10.4 -5 Z" fill={PROP_COLORS.camBody} strokeWidth={CONTOUR} />
    {/* grip (camera's right = viewer's left) */}
    <path d="M -12 -3.6 L -7.4 -3.6 L -7.4 6.8 L -10.4 6.8 C -11.4 6.8 -12 6.2 -12 5.2 Z" fill={PROP_COLORS.camGrip} strokeWidth={DETAIL} />
    {/* prism hump highlight + hot shoe */}
    <path d="M -2 -8 L 3 -8" stroke="#55585E" strokeWidth={0.6} />
    <rect x={-0.9} y={-9.6} width={2.4} height={1.2} fill="#3A3C40" strokeWidth={0.3} />
    {/* lens */}
    <circle cx={0.6} cy={1} r={6.2} fill="#121316" strokeWidth={CONTOUR} />
    <circle cx={0.6} cy={1} r={4.8} fill="#2A2C31" strokeWidth={DETAIL} />
    <circle cx={0.6} cy={1} r={3.4} fill={PROP_COLORS.lensGlass} strokeWidth={DETAIL} />
    <path d="M -1.2 -0.8 A 2.6 2.6 0 0 1 2 -1.6" fill="none" stroke="#9FD0FF" strokeWidth={0.8} opacity={0.9} />
    <circle cx={2.2} cy={2.4} r={0.6} fill="#FFFFFF" stroke="none" opacity={0.5} />
    {/* shutter button + red dot */}
    <rect x={-10.4} y={-6.4} width={2.8} height={1.4} rx={0.5} fill="#3A3C40" strokeWidth={0.4} />
    <circle cx={8.6} cy={-3} r={0.45} fill="#FF3B2A" stroke="none" />
    <path d="M 9.8 -4.2 L 10.4 5.6" stroke={RIM} strokeWidth={0.45} opacity={0.5} />
    {flash > 0 && <circle cx={0.6} cy={1} r={16 * flash} fill="#FFFFFF" stroke="none" opacity={0.5 * flash} />}
  </g>
);
