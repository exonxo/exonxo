import React from 'react';
import {interpolate} from 'remotion';
import {COLORS, FONTS} from '../../brand/tokens';
import {EASE} from '../../lib/anim';

/**
 * Motorsport-style speed HUD: 240-degree arc gauge, big monospace read-out, "km/h", optional
 * speed-limit marker and a small tag badge (e.g. "ILLUSTRATIVE EXAMPLE"). Flat, no glow.
 *
 * Drive it either with a plain `kmh` number (you animate it) or with `keys` + `frame`, in which
 * case the value eases between keyframes (EASE.inOut) and the arc/needle follow.
 * Renders an absolutely sized <div> (width = `width`, height ~ 0.92 * width); place it yourself.
 */
export type SpeedKey = {at: number; kmh: number};

export type SpeedometerProps = {
  /** current speed (used when `keys` is not given) */
  kmh?: number;
  /** keyframes [{at: frame, kmh}] eased with EASE.inOut; needs `frame` */
  keys?: SpeedKey[];
  frame?: number;
  /** full-scale of the dial (default 120) */
  max?: number;
  /** px width (default 360) */
  width?: number;
  /** arc + accent colour (default brand green) */
  accent?: string;
  /** draws a marker at this speed on the dial; over it the arc + digits turn `overColor` */
  limit?: number;
  overColor?: string;
  /** small badge under the dial, e.g. "ILLUSTRATIVE EXAMPLE" */
  tag?: string;
  /** small caption under the dial (above the tag if both), e.g. "VILLAGE ROAD" */
  caption?: string;
  /** 0..1 overall opacity (default 1) */
  opacity?: number;
  style?: React.CSSProperties;
};

/** Eased value at `frame` through keyframes. */
export const speedAt = (keys: SpeedKey[], frame: number) => {
  if (keys.length === 0) return 0;
  if (frame <= keys[0].at) return keys[0].kmh;
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1];
    const b = keys[i];
    if (frame <= b.at) {
      return interpolate(frame, [a.at, b.at], [a.kmh, b.kmh], {easing: EASE.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    }
  }
  return keys[keys.length - 1].kmh;
};

const SWEEP = 240;
const START = 90 + (360 - SWEEP) / 2; // degrees, SVG angle (0 = +x, clockwise), 150 = lower left

const polar = (cx: number, cy: number, r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as const;
};

const arc = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  if (a1 - a0 < 0.05) return '';
  const [x0, y0] = polar(cx, cy, r, a0);
  const [x1, y1] = polar(cx, cy, r, a1);
  return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
};

export const Speedometer: React.FC<SpeedometerProps> = ({
  kmh = 0,
  keys,
  frame = 0,
  max = 120,
  width = 360,
  accent = COLORS.green,
  limit,
  overColor = COLORS.red,
  tag,
  caption,
  opacity = 1,
  style,
}) => {
  const v = Math.max(0, keys ? speedAt(keys, frame) : kmh);
  const W = 360; // design units; scaled to `width`
  const H = 330;
  const cx = W / 2;
  const cy = 186;
  const r = 140;
  const over = limit !== undefined && v > limit + 0.5;
  const col = over ? overColor : accent;
  const angOf = (s: number) => START + (Math.min(max, Math.max(0, s)) / max) * SWEEP;
  const a = angOf(v);
  const shown = Math.round(v);
  const digits = String(shown).padStart(3, '0');
  const lead = digits.length - String(shown).length; // dim leading zeros
  const ticks: React.ReactNode[] = [];
  for (let s = 0; s <= max; s += 10) {
    const major = s % 20 === 0;
    const ang = angOf(s);
    const [x0, y0] = polar(cx, cy, r - 16, ang);
    const [x1, y1] = polar(cx, cy, r - (major ? 30 : 23), ang);
    ticks.push(<line key={`t${s}`} x1={x0} y1={y0} x2={x1} y2={y1} stroke={s <= v ? '#F5F5F5' : 'rgba(245,245,245,0.38)'} strokeWidth={major ? 3 : 2} strokeLinecap="round" />);
    if (major) {
      const [tx, ty] = polar(cx, cy, r - 46, ang);
      ticks.push(
        <text key={`n${s}`} x={tx} y={ty + 5} textAnchor="middle" fontFamily={FONTS.mono} fontWeight={500} fontSize={14} fill="rgba(245,245,245,0.55)">
          {s}
        </text>,
      );
    }
  }
  const [nx0, ny0] = polar(cx, cy, r - 34, a);
  const [nx1, ny1] = polar(cx, cy, r + 9, a);
  const lim = limit !== undefined ? angOf(limit) : null;
  return (
    <div style={{width, height: (width * H) / W, opacity, position: 'relative', ...style}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={width} height={(width * H) / W} style={{display: 'block', overflow: 'visible'}}>
        {/* plate */}
        <rect x={0} y={0} width={W} height={H} rx={30} fill="rgba(13,13,13,0.78)" />
        <rect x={0.75} y={0.75} width={W - 1.5} height={H - 1.5} rx={29.25} fill="none" stroke="rgba(245,245,245,0.14)" strokeWidth={1.5} />
        {/* track + value arc */}
        <path d={arc(cx, cy, r, START, START + SWEEP)} fill="none" stroke="rgba(245,245,245,0.13)" strokeWidth={10} strokeLinecap="butt" />
        <path d={arc(cx, cy, r, START, a)} fill="none" stroke={col} strokeWidth={10} strokeLinecap="butt" />
        {/* limit marker: notch across the track + small label */}
        {lim !== null && (
          <g>
            {(() => {
              const [x0, y0] = polar(cx, cy, r - 9, lim);
              const [x1, y1] = polar(cx, cy, r + 13, lim);
              const [tx, ty] = polar(cx, cy, r + 27, lim);
              return (
                <g>
                  <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={overColor} strokeWidth={4} strokeLinecap="butt" />
                  <text x={tx} y={ty + 5} textAnchor="middle" fontFamily={FONTS.mono} fontWeight={700} fontSize={14} fill={overColor}>
                    {limit}
                  </text>
                </g>
              );
            })()}
          </g>
        )}
        {ticks}
        {/* needle: short blade riding on the arc */}
        <line x1={nx0} y1={ny0} x2={nx1} y2={ny1} stroke="#F5F5F5" strokeWidth={4} strokeLinecap="round" />
        {/* tag badge */}
        {tag && (
          <g>
            {(() => {
              const fs = 12.5;
              const tw = tag.length * fs * 0.62 + 22;
              return (
                <g transform={`translate(${cx} ${H - 46})`}>
                  <rect x={-tw / 2} y={0} width={tw} height={24} rx={12} fill="none" stroke={accent} strokeWidth={1.5} />
                  <text x={0} y={16.5} textAnchor="middle" fontFamily={FONTS.mono} fontWeight={700} fontSize={fs} letterSpacing={0.6} fill={accent}>
                    {tag}
                  </text>
                </g>
              );
            })()}
          </g>
        )}
        {/* read-out */}
        <text x={cx} y={cy + 26} textAnchor="middle" fontFamily={FONTS.mono} fontWeight={700} fontSize={82} letterSpacing={-2} fill={over ? overColor : '#F5F5F5'}>
          {digits.split('').map((d, i) => (
            <tspan key={i} fillOpacity={i < lead ? 0.22 : 1}>
              {d}
            </tspan>
          ))}
        </text>
        <text x={cx} y={cy + 58} textAnchor="middle" fontFamily={FONTS.mono} fontWeight={500} fontSize={20} letterSpacing={3} fill="rgba(245,245,245,0.7)">
          km/h
        </text>
        {caption && (
          <text x={cx} y={tag ? H - 56 : H - 30} textAnchor="middle" fontFamily={FONTS.body} fontWeight={800} fontSize={15} letterSpacing={2.5} fill="rgba(245,245,245,0.8)">
            {caption}
          </text>
        )}
      </svg>
    </div>
  );
};
