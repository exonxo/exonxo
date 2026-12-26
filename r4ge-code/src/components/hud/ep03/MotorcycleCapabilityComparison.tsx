import React from 'react';
import {AbsoluteFill} from 'remotion';
import {EASE, ramp} from '../../../lib/anim';
import {Motorcycle} from '../../moto/Motorcycle';
import {BIKE, BikeVariant} from '../../moto/geometry';
import {fitSize} from '../metrics';
import {ClearanceBracket, ClearanceGauge, ClearanceLevel, CLEARANCE_WORD, ErgoKind, ErgoTriangle, TreadPattern, TREAD_WORD, TyreTread} from './BikeParts';
import {CARD_SHADOW, E, HEAD, LABEL, popK} from './common';

/**
 * "Know your motorcycle": a daylight spec board with the four crew bikes (side view, no riders) in
 * rows, and ONE qualitative metric at a time on the right, switching on the narrator's words:
 *   tyresAt      TYRES:            tread close-up per bike (ROAD / DUAL-PURPOSE / KNOBBY), rolling
 *   clearanceAt  GROUND CLEARANCE: gap bracket under each belly + 3-step gauge (LOW / MEDIUM / HIGH)
 *   ergoAt       ERGONOMICS:       seat–peg–bar triangle on each bike + SIT / STAND posture icons
 * Before the first metric the heading reads "EVERY BIKE IS DIFFERENT". No numbers; model names
 * without displacement figures. Rows reveal staggered (5 f apart) at each metric change.
 *
 * Board: x 72..1008, y `y` (default 270) .. y+1022 (ends ≈1292). Bike art is the real Motorcycle component.
 */
export type CapBike = {variant: BikeVariant; livery?: string; name: string; tread: TreadPattern; clearance: ClearanceLevel; ergo: ErgoKind; /** belly height above ground, cm (visual only) */ belly: number};

export const CAP_BIKES: CapBike[] = [
  {variant: 'classic', livery: 'halcyon-green', name: 'CLASSIC', tread: 'road', clearance: 'low', ergo: 'sit', belly: 17},
  {variant: 'ronin', name: 'RONIN', tread: 'road', clearance: 'medium', ergo: 'sit', belly: 19},
  {variant: 'himalayan', livery: 'hanle-black', name: 'HIMALAYAN', tread: 'dualPurpose', clearance: 'high', ergo: 'stand', belly: 24},
  {variant: 'xpulse210', name: 'XPULSE', tread: 'knobby', clearance: 'high', ergo: 'stand', belly: 23},
];

const W = 936;
const HEAD_H = 112;
const ROW_H = 220;
const S = 1.62; // px per cm
const RX = 520; // right column x (board-local)
const RW = W - RX - 36;

type Metric = 'none' | 'tyres' | 'clearance' | 'ergo';

/** Tiny posture pictogram (px): seated or standing rider on a peg line. */
const Posture: React.FC<{kind: ErgoKind; x: number; y: number; on: boolean}> = ({kind, x, y, on}) => {
  const c = on ? E.ink : 'rgba(22,21,22,0.22)';
  const sw = 7;
  return (
    <g transform={`translate(${x} ${y})`} stroke={c} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d="M-26 0 L30 0" strokeWidth={5} />
      {kind === 'sit' ? (
        <>
          <path d="M-6 -2 L0 -26 L-14 -30 L-10 -64" />
          <path d="M-10 -64 L16 -48 L28 -36" />
          <circle cx={-6} cy={-80} r={11} fill={c} stroke="none" />
        </>
      ) : (
        <>
          <path d="M-4 -2 L6 -30 L-2 -56 L2 -86" />
          <path d="M2 -86 L20 -70 L30 -60" />
          <circle cx={6} cy={-102} r={11} fill={c} stroke="none" />
        </>
      )}
    </g>
  );
};

export const MotorcycleCapabilityComparison: React.FC<{
  frame: number;
  at?: number;
  tyresAt?: number;
  clearanceAt?: number;
  ergoAt?: number;
  exitAt?: number;
  bikes?: CapBike[];
  y?: number;
  heading?: string;
}> = ({frame: f, at = 0, tyresAt, clearanceAt, ergoAt, exitAt, bikes = CAP_BIKES, y = 270, heading = 'EVERY BIKE IS DIFFERENT'}) => {
  if (f < at) return null;
  const out = exitAt === undefined ? 0 : ramp(f, exitAt, exitAt + 9, EASE.in);
  if (out >= 1) return null;
  const inK = ramp(f, at, at + 10, EASE.out);
  const beats: [Metric, number][] = (
    [
      ['none', at],
      ['tyres', tyresAt],
      ['clearance', clearanceAt],
      ['ergo', ergoAt],
    ] as [Metric, number | undefined][]
  )
    .filter((b): b is [Metric, number] => b[1] !== undefined)
    .sort((a, b) => a[1] - b[1]);
  let cur: [Metric, number] = beats[0];
  let prev: [Metric, number] | null = null;
  for (const b of beats) if (f >= b[1]) {
    prev = cur === b ? prev : cur;
    cur = b;
  }
  const [metric, mAt] = cur;
  const swapK = ramp(f, mAt, mAt + 8, EASE.out);
  const headText = metric === 'none' ? heading : metric === 'tyres' ? 'TYRES' : metric === 'clearance' ? 'GROUND CLEARANCE' : 'ERGONOMICS';
  const prevText = prev ? (prev[0] === 'none' ? heading : prev[0] === 'tyres' ? 'TYRES' : prev[0] === 'clearance' ? 'GROUND CLEARANCE' : 'ERGONOMICS') : null;
  const H = HEAD_H + bikes.length * ROW_H + 30;
  const headSize = (t: string) => fitSize(t, 'headline', W - 96, 72, -0.01);

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 72, top: y, width: W, height: H, opacity: inK * (1 - out), transform: `translateY(${((1 - inK) * 50).toFixed(1)}px)`}}>
        <div style={{position: 'absolute', inset: 0, background: '#F1EEE8', borderRadius: 30, boxShadow: CARD_SHADOW, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: HEAD_H, background: E.ink}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: HEAD_H, height: 8, background: E.bad}} />
        </div>
        {/* heading (cross-fades on metric change) */}
        {prevText && swapK < 1 && prevText !== headText ? (
          <div data-rc="cap-heading-prev" style={{...HEAD, position: 'absolute', left: 48, top: HEAD_H / 2, transform: `translateY(-50%) translateY(${(-swapK * 20).toFixed(1)}px)`, fontSize: headSize(prevText), color: E.paper, opacity: 1 - swapK}}>
            {prevText}
          </div>
        ) : null}
        <div data-rc="cap-heading" style={{...HEAD, position: 'absolute', left: 48, top: HEAD_H / 2, transform: `translateY(-50%) translateY(${((1 - swapK) * 20).toFixed(1)}px)`, fontSize: headSize(headText), color: E.paper, opacity: prevText && prevText !== headText ? swapK : 1}}>
          {headText}
        </div>
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          {bikes.map((b, i) => {
            const top = HEAD_H + 16 + i * ROW_H;
            const gy = top + ROW_H - 22;
            const spec = BIKE[b.variant];
            const bx = 262 - ((spec.rearX + spec.frontX) / 2) * S;
            const rowK = ramp(f, at + 4 + i * 4, at + 16 + i * 4, EASE.out);
            const mk = ramp(f, mAt + i * 5, mAt + i * 5 + 14, EASE.out);
            const belly = gy - b.belly * S;
            const bellyX = bx + spec.wheelbase * 0.52 * S;
            return (
              <g key={i} opacity={rowK} transform={`translate(${((1 - rowK) * -60).toFixed(1)} 0)`}>
                {i > 0 ? <line x1={36} x2={W - 36} y1={top - 8} y2={top - 8} stroke="rgba(22,21,22,0.1)" strokeWidth={2} /> : null}
                <rect x={24} y={gy} width={480} height={4} rx={2} fill="rgba(22,21,22,0.16)" />
                <g transform={`translate(${bx.toFixed(1)} ${gy}) scale(${S})`}>
                  <Motorcycle variant={b.variant} livery={b.livery} frame={f} headlight={false} />
                  {metric === 'ergo' ? <ErgoTriangle variant={b.variant} kind={b.ergo} k={mk} color={E.paper} pxPerCm={S} /> : null}
                </g>
                {metric === 'clearance' ? <ClearanceBracket x={bellyX} groundY={gy} bellyY={belly} k={mk} color={E.bad} halfW={58} /> : null}
                {metric === 'tyres' ? (
                  <g opacity={mk}>
                    <TyreTread pattern={b.tread} x={RX} y={top + 70} w={RW} h={ROW_H - 104} frame={f} roll={0.02} />
                  </g>
                ) : null}
                {metric === 'clearance' ? <ClearanceGauge x={RX + 6} y={gy - 8} level={b.clearance} k={mk} size={1.6} word={false} /> : null}
                {metric === 'ergo' ? (
                  <g opacity={mk}>
                    <Posture kind="sit" x={RX + 60} y={gy - 8} on={b.ergo === 'sit'} />
                    <Posture kind="stand" x={RX + 190} y={gy - 8} on={b.ergo === 'stand'} />
                  </g>
                ) : null}
              </g>
            );
          })}
        </svg>
        {/* names + value pills (HTML for crisp text) */}
        {bikes.map((b, i) => {
          const top = HEAD_H + 16 + i * ROW_H;
          const rowK = ramp(f, at + 4 + i * 4, at + 16 + i * 4, EASE.out);
          const pk = popK(f, mAt + i * 5 + 4, 9);
          const word = metric === 'tyres' ? TREAD_WORD[b.tread] : metric === 'clearance' ? CLEARANCE_WORD[b.clearance] : metric === 'ergo' ? (b.ergo === 'sit' ? 'SIT' : 'STAND') : null;
          return (
            <React.Fragment key={i}>
              <div data-rc={`cap-name-${i}`} style={{...LABEL, fontWeight: 900, position: 'absolute', left: 40, top: top + 4, fontSize: 30, color: E.ink, opacity: rowK}}>
                {b.name}
              </div>
              {word && pk > 0.001 ? (
                <div
                  data-rc={`cap-value-${i}`}
                  style={{...LABEL, fontWeight: 900, position: 'absolute', left: RX, top: top + 14, fontSize: 28, padding: '9px 14px', borderRadius: 10, background: E.ink, color: E.paper, transform: `scale(${pk.toFixed(3)})`, transformOrigin: '0% 50%'}}
                >
                  {word}
                </div>
              ) : null}
            </React.Fragment>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
