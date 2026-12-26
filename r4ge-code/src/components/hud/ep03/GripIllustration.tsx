import React, {useId} from 'react';
import {AbsoluteFill} from 'remotion';
import {EASE, ramp} from '../../../lib/anim';
import {svgId} from '../metrics';
import {E, Tag, VerdictMark, popK} from './common';
import {PadSurface, Surface, padShadow} from './topdown';

/**
 * Grip budget, qualitative. Each column: a brake LEVER (side view) above the tyre's CONTACT PATCH
 * seen from above, ringed by its GRIP BUDGET (the white ring = all the grip the surface gives).
 * Braking demand fills the ring from the patch outward:
 *   SMOOTH SQUEEZE (left)  lever eases in → the fill grows progressively and settles INSIDE the
 *                          ring, green, ✓
 *   SUDDEN GRAB  (right)   lever snaps → the fill spikes PAST the ring, the ring breaks red, the
 *                          tyre patch smears into a skid streak, ✗
 * The ring is big on pavement and small on loose dirt: `surface` sets it; `shrinkAt` animates
 * pavement → dirt (the ground cross-fades and both rings shrink, so the same squeeze must be gentler).
 *
 * Beats (LOCAL frames): at = panel; smoothAt (default at+12) squeeze starts (fills over 30 f);
 * grabAt (default smoothAt+40) grab (spikes in 4 f, breaks at grabAt+4); marks at smoothAt+32 /
 * grabAt+8 (override with smoothMarkAt / grabMarkAt). exitAt fades.
 * columns 'both' | 'smooth' | 'grab'. Panel 936×1000 at (72, 270) → ends 1270.
 */
const PW = 936;
const PH = 1000;
const RC = 560; // ring centre y
const R_PAVED = 165;
const R_DIRT = 118;

const Lever: React.FC<{cx: number; y: number; press: number; color: string}> = ({cx, y, press, color}) => {
  const ang = -16 * (1 - press);
  return (
    <g transform={`translate(${cx} ${y})`}>
      {/* bar + grip */}
      <rect x={-190} y={-14} width={320} height={28} rx={14} fill="#26272B" stroke={E.ink} strokeWidth={3} />
      <rect x={-150} y={-22} width={170} height={44} rx={20} fill="#3A3B40" stroke={E.ink} strokeWidth={3} />
      {Array.from({length: 7}, (_, i) => (
        <line key={i} x1={-136 + i * 22} x2={-136 + i * 22} y1={-16} y2={16} stroke="#2A2B2F" strokeWidth={4} strokeLinecap="round" />
      ))}
      {/* master cylinder + pivot */}
      <rect x={30} y={-46} width={78} height={44} rx={10} fill="#4A4C52" stroke={E.ink} strokeWidth={3} />
      {/* lever blade */}
      <g transform={`translate(70 22) rotate(${ang})`}>
        <path d="M0 -8 L-196 -2 Q-210 6 -196 14 L0 12 Z" fill={color} stroke={E.ink} strokeWidth={3} strokeLinejoin="round" />
      </g>
      <circle cx={70} cy={22} r={9} fill="#9A9DA4" stroke={E.ink} strokeWidth={3} />
      {/* squeeze arc */}
      {press > 0.05 ? <path d={`M-150 ${60} Q-160 ${40 - press * 10} -150 ${30 - press * 6}`} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" opacity={0.85} /> : null}
    </g>
  );
};

export const GripIllustration: React.FC<{
  frame: number;
  at?: number;
  smoothAt?: number;
  grabAt?: number;
  smoothMarkAt?: number;
  grabMarkAt?: number;
  surface?: Surface;
  shrinkAt?: number;
  columns?: 'both' | 'smooth' | 'grab';
  exitAt?: number;
  labels?: [string, string];
  x?: number;
  y?: number;
  scale?: number;
}> = ({frame: f, at = 0, smoothAt, grabAt, smoothMarkAt, grabMarkAt, surface = 'paved', shrinkAt, columns = 'both', exitAt, labels = ['SMOOTH SQUEEZE', 'SUDDEN GRAB'], x = 72, y = 270, scale = 1}) => {
  const uid = svgId(useId(), 'grip');
  if (f < at) return null;
  const out = exitAt === undefined ? 0 : ramp(f, exitAt, exitAt + 9, EASE.in);
  if (out >= 1) return null;
  const inK = ramp(f, at, at + 10, EASE.out);
  const sAt = smoothAt ?? at + 12;
  const gAt = grabAt ?? sAt + 40;
  const sMark = smoothMarkAt ?? sAt + 32;
  const gMark = grabMarkAt ?? gAt + 8;
  const dirtK = shrinkAt !== undefined ? ramp(f, shrinkAt, shrinkAt + 16, EASE.inOut) : surface === 'dirt' ? 1 : 0;
  const R = R_PAVED + (R_DIRT - R_PAVED) * dirtK;
  const cols: {cx: number; kind: 'good' | 'bad'}[] =
    columns === 'both' ? [{cx: 240, kind: "good"}, {cx: 696, kind: "bad"}] : [{cx: PW / 2, kind: columns === 'smooth' ? 'good' : 'bad'}];
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: 1 - out}}>
      <div style={{position: 'absolute', left: x, top: y, width: PW, height: PH, transformOrigin: '0 0', transform: `translateY(${((1 - inK) * 40).toFixed(1)}px) scale(${scale})`, opacity: inK}}>
        <div style={{position: 'absolute', inset: 0, ...padShadow}} />
        <svg width={PW} height={PH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <defs>
            <clipPath id={uid + 'p'}>
              <rect width={PW} height={PH} rx={30} />
            </clipPath>
            <radialGradient id={uid + 'gf'}>
              <stop offset="0.6" stopColor={E.good} stopOpacity={0.55} />
              <stop offset="1" stopColor={E.good} stopOpacity={0.85} />
            </radialGradient>
            <radialGradient id={uid + 'bf'}>
              <stop offset="0.6" stopColor={E.bad} stopOpacity={0.55} />
              <stop offset="1" stopColor={E.bad} stopOpacity={0.9} />
            </radialGradient>
          </defs>
          <PadSurface w={PW} h={PH} surface="paved" seed={31} />
          {dirtK > 0 ? (
            <g opacity={dirtK}>
              <PadSurface w={PW} h={PH} surface="dirt" seed={32} />
            </g>
          ) : null}
          {/* lever band */}
          <g clipPath={`url(#${uid}p)`}>
            <rect x={0} y={0} width={PW} height={300} fill={E.charcoal} opacity={0.92} />
          </g>
          {columns === 'both' ? <line x1={PW / 2} x2={PW / 2} y1={20} y2={PH - 20} stroke="rgba(255,255,255,0.2)" strokeWidth={3} strokeDasharray="12 12" /> : null}
          {cols.map((c, i) => {
            const good = c.kind === 'good';
            const t0 = good ? sAt : gAt;
            const t = f - t0;
            // lever press + braking demand (fraction of the ring)
            const press = good ? ramp(t, 0, 30, EASE.inOut) : ramp(t, 0, 3, EASE.out);
            const demand = good ? 0.8 * ramp(t, 0, 30, EASE.inOut) : t < 0 ? 0 : t < 4 ? 1.45 * (t / 4) : 1.45 + 0.08 * Math.sin((t - 4) * 0.9) * Math.exp(-(t - 4) / 8);
            const over = !good && t >= 3;
            const brk = over ? ramp(t, 3, 9, EASE.out) : 0;
            const col = good ? E.good : E.bad;
            // tyre patch (top view): smears into a skid when over the limit
            const skid = over ? ramp(t, 3, 16, EASE.out) : 0;
            const jit = over && t < 18 ? Math.sin(t * 2.7) * 4 * (1 - t / 18) : 0;
            return (
              <g key={i}>
                <g transform={`translate(${c.cx} 150) scale(1.3) translate(${-c.cx} -150)`}>
                  <Lever cx={c.cx + 30} y={150} press={press} color={t >= 0 ? col : '#8C8F96'} />
                </g>
                {/* grip budget ring */}
                <circle cx={c.cx} cy={RC} r={R + 10} fill="rgba(0,0,0,0.18)" />
                {demand > 0 ? <circle cx={c.cx} cy={RC} r={Math.max(0, R * Math.min(demand, over ? 1.02 : demand))} fill={`url(#${uid}${good ? 'gf' : 'bf'})`} /> : null}
                {brk > 0 ? (
                  // the demand bursts past the broken ring: a jagged spill
                  <path
                    d={
                      Array.from({length: 28}, (_, k) => {
                        const a = (k / 28) * Math.PI * 2;
                        const rr = R * (k % 2 ? 1.08 + 0.1 * brk : 1.2 + 0.2 * brk * (0.7 + 0.3 * Math.sin(k * 2.3)));
                        return `${k ? 'L' : 'M'}${(c.cx + Math.cos(a) * rr).toFixed(1)} ${(RC + Math.sin(a) * rr).toFixed(1)}`;
                      }).join(' ') + 'Z'
                    }
                    fill={E.bad}
                    opacity={0.5 + 0.3 * brk}
                    stroke={E.ink}
                    strokeWidth={3}
                    strokeLinejoin="round"
                  />
                ) : null}
                <circle cx={c.cx} cy={RC} r={R} fill="none" stroke={E.ink} strokeWidth={14} />
                <circle cx={c.cx} cy={RC} r={R} fill="none" stroke={brk > 0.2 ? E.bad : '#F2F0EA'} strokeWidth={8} strokeDasharray={brk > 0.2 ? `${(2 * Math.PI * R) / 7 - 34 * brk} ${34 * brk}` : undefined} />
                {/* contact patch + skid streak */}
                {skid > 0 ? (
                  <rect x={c.cx - 22 + jit} y={RC - 40} width={44} height={40 + 150 * skid} rx={20} fill="#0B0B0C" opacity={0.55} />
                ) : null}
                <rect x={c.cx - 24 + jit} y={RC - 42} width={48} height={84} rx={22} fill={E.rubber} stroke={E.ink} strokeWidth={3} />
                {[-26, -10, 6, 22].map((dy) => (
                  <line key={dy} x1={c.cx - 14 + jit} x2={c.cx + 14 + jit} y1={RC + dy} y2={RC + dy + 6} stroke="#3B3C42" strokeWidth={4} strokeLinecap="round" />
                ))}
                <VerdictMark x={c.cx + R * 0.72} y={RC - R * 0.72} r={36} kind={c.kind} k={popK(f, good ? sMark : gMark, 10)} />
              </g>
            );
          })}
        </svg>
        {cols.map((c, i) => (
          <Tag
            key={i}
            text={c.kind === 'good' ? labels[0] : labels[1]}
            x={c.cx}
            y={PH - 70}
            size={32}
            rc={`grip-tag-${i}`}
            k={ramp(f, (c.kind === 'good' ? sAt : gAt) - 4, (c.kind === 'good' ? sAt : gAt) + 4, EASE.out)}
            bg={c.kind === 'good' ? E.good : E.bad}
          />
        ))}
      </div>
    </AbsoluteFill>
  );
};
