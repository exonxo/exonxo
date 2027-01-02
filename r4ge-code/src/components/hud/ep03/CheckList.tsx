import React from 'react';
import {AbsoluteFill} from 'remotion';
import {POST} from '../../../brand/tokens';
import {EASE, ramp} from '../../../lib/anim';
import {fitSize} from '../metrics';
import {CARD_SHADOW, E, HEAD, drawOn, popK} from './common';

/**
 * "CHECK YOUR:" pre-ride list. The card rises at `at`; rows fade in staggered (dim, unchecked); each
 * row TICKS at its own frame (`items[i].at`): the box fills green, a ✓ draws on, the word turns white
 * and the icon tile warms up (soft tick; put the Foley "tick" on that frame).
 *
 * Default rows: TYRES, BRAKES, RIDING GEAR, LIMITS. Card: x 96..984, top `y` (default 330),
 * height = 150 + rows × 132 (4 rows → 678, so y 330 ends at 1008; keep it above the caption band).
 */
export type CheckIcon = 'tyre' | 'brake' | 'gear' | 'limit';
export type CheckItem = {label: string; at: number; icon?: CheckIcon};

export const CHECK_DEFAULT: CheckItem[] = [
  {label: 'TYRES', at: 24, icon: 'tyre'},
  {label: 'BRAKES', at: 40, icon: 'brake'},
  {label: 'RIDING GEAR', at: 56, icon: 'gear'},
  {label: 'LIMITS', at: 72, icon: 'limit'},
];

const ROW_H = 132;

const Icon: React.FC<{icon: CheckIcon; on: number}> = ({icon, on}) => {
  const ink = E.ink;
  const acc = on > 0.5 ? E.goodDeep : '#5B5B5B';
  const sw = 5;
  if (icon === 'tyre')
    return (
      <g>
        <circle cx={50} cy={50} r={34} fill="none" stroke={ink} strokeWidth={14} />
        {Array.from({length: 12}, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <line key={i} x1={50 + Math.cos(a) * 27} y1={50 + Math.sin(a) * 27} x2={50 + Math.cos(a) * 41} y2={50 + Math.sin(a) * 41} stroke={E.paper} strokeWidth={3} />;
        })}
        <circle cx={50} cy={50} r={17} fill="none" stroke={acc} strokeWidth={sw} />
        <circle cx={50} cy={50} r={5} fill={ink} />
      </g>
    );
  if (icon === 'brake')
    return (
      <g>
        <circle cx={46} cy={54} r={32} fill="none" stroke={ink} strokeWidth={sw} />
        {Array.from({length: 8}, (_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return <circle key={i} cx={46 + Math.cos(a) * 23} cy={54 + Math.sin(a) * 23} r={3.2} fill={ink} />;
        })}
        <circle cx={46} cy={54} r={11} fill={ink} />
        <path d="M66 18 Q88 26 88 50 L76 54 Q74 34 60 28 Z" fill={acc} stroke={ink} strokeWidth={4} strokeLinejoin="round" />
      </g>
    );
  if (icon === 'gear')
    return (
      <g>
        <path d="M20 62 C18 34 34 16 56 16 C76 16 88 32 88 52 L88 70 L52 76 L22 76 Z" fill={ink} />
        <path d="M50 40 L86 40 L86 58 L56 60 Q48 52 50 40 Z" fill={acc} />
        <path d="M24 82 L84 82" stroke={ink} strokeWidth={sw} strokeLinecap="round" />
      </g>
    );
  // limit: dial with a red zone, needle well below it
  return (
    <g>
      <path d="M16 66 A36 36 0 0 1 84 66" fill="none" stroke={ink} strokeWidth={sw * 1.6} strokeLinecap="round" />
      <path d="M74 38 A36 36 0 0 1 84 66" fill="none" stroke={E.bad} strokeWidth={sw * 1.6} strokeLinecap="round" />
      <line x1={50} y1={66} x2={36} y2={40} stroke={acc} strokeWidth={sw} strokeLinecap="round" />
      <circle cx={50} cy={66} r={7} fill={ink} />
    </g>
  );
};

export const CheckList: React.FC<{
  frame: number;
  at?: number;
  exitAt?: number;
  items?: CheckItem[];
  heading?: string;
  x?: number;
  y?: number;
  w?: number;
}> = ({frame: f, at = 0, exitAt, items = CHECK_DEFAULT, heading = 'CHECK YOUR:', x = 96, y = 330, w = 888}) => {
  const t = f - at;
  if (t < 0) return null;
  const outK = exitAt === undefined ? 0 : ramp(f, exitAt, exitAt + 9, EASE.in);
  if (outK >= 1) return null;
  const inK = ramp(t, 0, 9, EASE.out);
  const H = 150 + items.length * ROW_H;
  const headSize = fitSize(heading, 'headline', w - 120, 76, -0.01);
  const labelMax = w - 128 - 128 - 84 - 28;
  const labelSize = Math.min(...items.map((it) => fitSize(it.label, 'headline', labelMax, 62, -0.01)));
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width: w,
          height: H,
          opacity: inK * (1 - outK),
          transform: `translateY(${((1 - inK) * 60 - outK * 30).toFixed(1)}px)`,
        }}
      >
        <div style={{position: 'absolute', inset: 0, background: POST.charcoal, borderRadius: 30, boxShadow: CARD_SHADOW, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 14, background: POST.red}} />
        </div>
        <div data-rc="check-heading" style={{...HEAD, position: 'absolute', left: 64, top: 52, fontSize: headSize, color: POST.white}}>
          {heading}
        </div>
        {items.map((it, i) => {
          const rowK = ramp(t, 6 + i * 3, 14 + i * 3, EASE.out);
          const on = ramp(f, it.at, it.at + 6, EASE.out);
          const tickDraw = ramp(f, it.at + 2, it.at + 10, EASE.out);
          const pulse = popK(f, it.at, 10);
          const rowTop = 150 + i * ROW_H;
          const boxS = 84;
          return (
            <div key={i} style={{position: 'absolute', left: 64, top: rowTop, width: w - 128, height: ROW_H - 18, opacity: rowK, transform: `translateX(${((1 - rowK) * 40).toFixed(1)}px)`}}>
              {/* hairline */}
              {i > 0 && <div style={{position: 'absolute', left: 0, right: 0, top: -9, height: 2, background: 'rgba(255,255,255,0.08)'}} />}
              {/* icon tile */}
              <svg width={96} height={96} viewBox="0 0 100 100" style={{position: 'absolute', left: 0, top: (ROW_H - 18 - 96) / 2, borderRadius: 20, background: on > 0.5 ? E.paper : '#BDB8AE', boxShadow: '0 4px 10px rgba(0,0,0,0.3)'}}>
                <g transform="translate(10 10) scale(0.8)">
                  <Icon icon={it.icon ?? 'tyre'} on={on} />
                </g>
              </svg>
              <div
                data-rc={`check-item-${i}`}
                style={{...HEAD, position: 'absolute', left: 96 + 32, top: '50%', transform: 'translateY(-50%)', fontSize: labelSize, color: on > 0.5 ? POST.white : 'rgba(255,255,255,0.42)'}}
              >
                {it.label}
              </div>
              {/* check box */}
              <svg width={boxS} height={boxS} viewBox="0 0 100 100" style={{position: 'absolute', right: 0, top: (ROW_H - 18 - boxS) / 2, overflow: 'visible'}}>
                <g transform={`translate(50 50) scale(${(on > 0 ? 0.9 + 0.1 * pulse : 1).toFixed(3)}) translate(-50 -50)`}>
                  <rect x={6} y={6} width={88} height={88} rx={20} fill={on > 0 ? E.good : 'none'} fillOpacity={on} stroke={on > 0.5 ? E.good : 'rgba(255,255,255,0.45)'} strokeWidth={7} />
                  <path d="M27 52 L44 69 L74 33" fill="none" stroke={E.ink} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" {...drawOn(tickDraw)} />
                </g>
              </svg>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
