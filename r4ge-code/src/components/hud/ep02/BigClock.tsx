import React from 'react';
import {POST} from '../../../brand/tokens';
import {EASE, ramp, shake} from '../../../lib/anim';
import {DISPLAY, SMALL, slamScale} from './common';

/**
 * Chunky clock for the Late Latif wait: 6:05 -> 6:20 -> 6:35 -> 6:45.
 * Charcoal slab, giant white digits on fixed-width slots (no reflow), red AM, a "REPORTING TIME"
 * line and a red LATE BY chip that re-slams on each jump. Changed digits ROLL (old up and out, new
 * up from below with overshoot) and the slab shakes on every jump. Ticks under the digits advance
 * one per half second (the ticking second indicator) and sweep fast on a jump.
 *
 * Beats (absolute): enterAt (slab pops in, 8 f), keys[i].at (jump i; key 0 is the starting time and
 * does not roll), exitAt (8 f). Default centre (540, 560), scale 1 (slab 760 x 440).
 */
export type ClockKey = {at: number; time: string};
export const LATIF_CLOCK: ClockKey[] = [
  {at: 0, time: '6:05'},
  {at: 45, time: '6:20'},
  {at: 80, time: '6:35'},
  {at: 115, time: '6:45'},
];

const ROLL = 9;
const toMin = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};

export const BigClock: React.FC<{
  frame: number;
  keys?: ClockKey[];
  enterAt?: number;
  exitAt?: number;
  meridiem?: string;
  /** reporting time; when set, shows "REPORTING TIME 6:00 AM" and a LATE BY chip */
  lateFrom?: string;
  label?: string;
  x?: number;
  y?: number;
  scale?: number;
}> = ({frame: f, keys = LATIF_CLOCK, enterAt, exitAt, meridiem = 'AM', lateFrom = '6:00', label = 'REPORTING TIME', x = 540, y = 560, scale = 1}) => {
  const start = enterAt ?? keys[0].at;
  if (f < start) return null;
  const inK = ramp(f, start, start + 8, EASE.snap);
  const outK = exitAt === undefined ? 0 : ramp(f, exitAt, exitAt + 8, EASE.in);
  if (outK >= 1) return null;

  // current + previous key
  let idx = 0;
  keys.forEach((k, i) => {
    if (f >= k.at) idx = i;
  });
  const cur = keys[idx];
  const prev = idx > 0 ? keys[idx - 1] : cur;
  const rollT = idx > 0 ? f - cur.at : 99;
  const slots = Math.max(...keys.map((k) => k.time.length));
  const pad = (s: string) => s.padStart(slots, ' ');
  const a = pad(prev.time);
  const c = pad(cur.time);

  let sh = {x: 0, y: 0, r: 0};
  keys.slice(1).forEach((k) => {
    const s = shake(f, k.at, 13, 3.4, k.at);
    sh = {x: sh.x + s.x, y: sh.y + s.y, r: sh.r + s.r};
  });

  const W = 760;
  const H = 440;
  const digitSize = 196;
  const slotW = digitSize * 0.8;
  const colonW = digitSize * 0.34;
  const late = lateFrom ? toMin(cur.time) - toMin(lateFrom) : 0;

  // ticks: 12 marks, one lit per 15 f; on a jump they sweep through quickly
  const tickN = 12;
  const lit = rollT < 12 ? Math.floor((rollT / 12) * tickN * 2) % tickN : Math.floor((f - start) / 15) % tickN;

  return (
    <div
      style={{
        position: 'absolute',
        left: x - W / 2,
        top: y - H / 2,
        width: W,
        height: H,
        transform: `translate(${sh.x.toFixed(1)}px, ${(sh.y + outK * -60).toFixed(1)}px) rotate(${(sh.r - 1.5).toFixed(3)}deg) scale(${(scale * (0.7 + 0.3 * inK)).toFixed(4)})`,
        opacity: Math.min(1, inK * 1.5) * (1 - outK),
      }}
    >
      <div style={{position: 'absolute', inset: 0, background: POST.charcoal, borderRadius: 30, boxShadow: '0 26px 60px rgba(0,0,0,0.5), inset 0 0 0 3px #2E2E2E'}} />
      {/* label row */}
      {lateFrom && (
        <div style={{position: 'absolute', left: 44, right: 44, top: 34, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <div style={{...SMALL, fontWeight: 600, fontSize: 24, letterSpacing: '0.16em', color: POST.muted}}>
            {label} <span style={{color: POST.white}}>{lateFrom} {meridiem}</span>
          </div>
          <div style={{width: 16, height: 16, borderRadius: 8, background: POST.red, opacity: Math.floor((f - start) / 15) % 2 === 0 ? 1 : 0.25}} />
        </div>
      )}
      {/* digits */}
      <div style={{position: 'absolute', left: 44, top: 90, height: digitSize * 0.94, display: 'flex', alignItems: 'flex-start'}}>
        {c.split('').map((ch, i) => {
          if (ch === ':') {
            return (
              <div key={i} style={{width: colonW, ...DISPLAY, fontSize: digitSize, lineHeight: 0.94, color: POST.white, textAlign: 'center', transform: 'translateY(-8px)'}}>
                :
              </div>
            );
          }
          const old = a[i];
          const changed = old !== ch && rollT < ROLL + 6;
          const u = changed ? ramp(rollT, 0, ROLL, EASE.snap) : 1;
          const cell: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: slotW, textAlign: 'center', ...DISPLAY, fontSize: digitSize, lineHeight: 0.94, color: POST.white};
          return (
            <div key={i} style={{position: 'relative', width: slotW, height: digitSize * 0.94, overflow: 'hidden'}}>
              {changed && <div style={{...cell, transform: `translateY(${(-u * 100).toFixed(2)}%)`, opacity: 1 - u * 0.6}}>{old.trim()}</div>}
              <div style={{...cell, transform: `translateY(${((1 - u) * 100).toFixed(2)}%)`}}>{ch.trim()}</div>
            </div>
          );
        })}
        <div style={{marginLeft: 16, marginTop: digitSize * 0.12, ...DISPLAY, fontSize: 58, color: POST.red, letterSpacing: '0.02em'}}>{meridiem}</div>
      </div>
      {/* ticks */}
      <div style={{position: 'absolute', left: 48, top: 84 + digitSize * 0.94 + 20, display: 'flex', gap: 10}}>
        {Array.from({length: tickN}).map((_, i) => (
          <div key={i} style={{width: 22, height: 8, borderRadius: 2, background: i === lit ? POST.red : i < lit ? '#5A5A5A' : '#3A3A3A'}} />
        ))}
      </div>
      {/* LATE BY chip */}
      {lateFrom && late > 0 && (
        <div
          style={{
            position: 'absolute',
            right: 40,
            bottom: 36,
            transformOrigin: '100% 50%',
            transform: `rotate(-3deg) scale(${(idx > 0 ? slamScale(rollT - 2, 1.5, 3) : 1).toFixed(4)})`,
            background: POST.red,
            borderRadius: 10,
            padding: '8px 18px 6px',
            display: 'flex',
            alignItems: 'baseline',
            gap: 12,
          }}
        >
          <span style={{...SMALL, fontWeight: 800, fontSize: 22, letterSpacing: '0.14em', color: POST.ink}}>LATE BY</span>
          <span style={{...DISPLAY, fontSize: 46, color: POST.ink, lineHeight: 1}}>{late} MIN</span>
        </div>
      )}
    </div>
  );
};
