import React from 'react';
import {COLORS, FONTS, VIDEO} from '../../brand/tokens';
import {EASE, ramp} from '../../lib/anim';
import {fitSize} from './metrics';

/**
 * Instructional overlay kit (ep01 v2: "80% education"). Calm, editorial motion: rise + fade in
 * ~10 f, no slams, no bursts. All blocks are centred on the FRAME centre (x 540) unless x is given,
 * and widths are capped so they clear the Reels action rail (x > 920).
 * `frame` is always LOCAL to the element (0 = starts entering). `exitAt` is local too.
 */

const CX = VIDEO.width / 2;
const MAX_W = 760; // centred block half-width 380 -> right edge x 920

const inOut = (frame: number, exitAt?: number, dur = 10) => {
  const i = ramp(frame, 0, dur, EASE.out);
  const o = exitAt === undefined ? 0 : ramp(frame, exitAt, exitAt + 8, EASE.in);
  return {i, o, k: i * (1 - o)};
};

const shadow = '0 4px 22px rgba(0,0,0,0.55), 0 2px 4px rgba(0,0,0,0.5)';

/** Big section title: optional kicker (small, tracked) over 1–2 headline lines. */
export const TeachTitle: React.FC<{
  frame: number;
  lines: string[];
  /** per-line colour (default white) */
  colors?: string[];
  kicker?: string;
  kickerColor?: string;
  y: number;
  maxSize?: number;
  exitAt?: number;
  x?: number;
  maxW?: number;
}> = ({frame, lines, colors = [], kicker, kickerColor = COLORS.red, y, maxSize = 104, exitAt, x = CX, maxW = MAX_W - 40}) => {
  if (frame < 0) return null;
  const {i, o, k} = inOut(frame, exitAt);
  if (k <= 0.001) return null;
  const size = Math.min(...lines.map((l) => fitSize(l, 'headline', maxW, maxSize, -0.01)));
  return (
    <div style={{position: 'absolute', left: x - MAX_W / 2, width: MAX_W, top: y, textAlign: 'center', opacity: k, transform: `translateY(${((1 - i) * 26 - o * 10).toFixed(1)}px)`}}>
      {kicker && (
        <div style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: Math.min(28, (MAX_W - 40) / (kicker.length * 0.94)), letterSpacing: '0.26em', color: kickerColor, marginBottom: 14, textShadow: shadow, marginRight: '-0.26em', whiteSpace: 'nowrap'}}>{kicker}</div>
      )}
      {lines.map((l, n) => (
        <div
          key={n}
          style={{
            fontFamily: FONTS.headline,
            fontStretch: FONTS.headlineStretch,
            fontWeight: 900,
            fontSize: size,
            lineHeight: 1.02,
            letterSpacing: '-0.01em',
            color: colors[n] ?? COLORS.white,
            whiteSpace: 'nowrap',
            textShadow: shadow,
            opacity: ramp(frame, n * 3, n * 3 + 8),
          }}
        >
          {l}
        </div>
      ))}
    </div>
  );
};

/** Role / definition card: accent bar + TITLE + subtitle, optional leader line to a target point. */
export const RoleTag: React.FC<{
  frame: number;
  title: string;
  sub?: string;
  x: number;
  y: number;
  w?: number;
  accent?: string;
  /** leader line target in frame px */
  target?: {x: number; y: number};
  /** card anchor for the leader line: which side of the card it leaves from */
  from?: 'left' | 'right' | 'bottom' | 'top';
  exitAt?: number;
  titleSize?: number;
}> = ({frame, title, sub, x, y, w = 360, accent = COLORS.red, target, from = 'bottom', exitAt, titleSize = 40}) => {
  if (frame < 0) return null;
  const {i, o, k} = inOut(frame, exitAt);
  if (k <= 0.001) return null;
  const h = sub ? titleSize + 58 : titleSize + 30;
  const anchor =
    from === 'left' ? {x, y: y + h / 2} : from === 'right' ? {x: x + w, y: y + h / 2} : from === 'top' ? {x: x + w / 2, y} : {x: x + w / 2, y: y + h};
  const line = ramp(frame, 4, 14, EASE.inOut);
  return (
    <>
      {target && (
        <svg width={VIDEO.width} height={VIDEO.height} style={{position: 'absolute', left: 0, top: 0, opacity: k, overflow: 'visible'}}>
          <line x1={anchor.x} y1={anchor.y} x2={anchor.x + (target.x - anchor.x) * line} y2={anchor.y + (target.y - anchor.y) * line} stroke={accent} strokeWidth={3} />
          <circle cx={target.x} cy={target.y} r={9 * line} fill={accent} stroke={COLORS.white} strokeWidth={3} />
        </svg>
      )}
      <div
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width: w,
          height: h,
          boxSizing: 'border-box',
          opacity: k,
          transform: `translateY(${((1 - i) * 18 - o * 8).toFixed(1)}px)`,
          background: 'rgba(13,13,13,0.86)',
          borderLeft: `8px solid ${accent}`,
          borderRadius: 6,
          padding: '12px 20px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
        }}
      >
        <div style={{fontFamily: FONTS.body, fontWeight: 900, fontSize: titleSize, lineHeight: 1.05, color: COLORS.white, letterSpacing: '0.01em', whiteSpace: 'nowrap'}}>{title}</div>
        {sub && <div style={{fontFamily: FONTS.body, fontWeight: 500, fontSize: 28, lineHeight: 1.2, color: 'rgba(245,245,245,0.78)', marginTop: 6, whiteSpace: 'nowrap'}}>{sub}</div>}
      </div>
    </>
  );
};

/** Checklist card: items tick (green) at their own local frames. */
export const Checklist: React.FC<{
  frame: number;
  title: string;
  items: string[];
  /** local frame at which each item ticks */
  tickAt: number[];
  x: number;
  y: number;
  w?: number;
  exitAt?: number;
  /** items per row (default 1) */
  columns?: number;
}> = ({frame, title, items, tickAt, x, y, w = 420, exitAt, columns = 1}) => {
  if (frame < 0) return null;
  const {i, o, k} = inOut(frame, exitAt);
  if (k <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', opacity: k, transform: `translateY(${((1 - i) * 18 - o * 8).toFixed(1)}px)`, background: 'rgba(13,13,13,0.88)', borderRadius: 10, padding: '18px 24px 12px', boxShadow: '0 10px 30px rgba(0,0,0,0.35)', border: '2px solid rgba(245,245,245,0.12)'}}>
      <div style={{fontFamily: FONTS.mono, fontWeight: 700, fontSize: 24, letterSpacing: '0.12em', color: COLORS.red, marginBottom: 8}}>{title}</div>
      <div style={{display: 'grid', gridTemplateColumns: `repeat(${columns}, 1fr)`, columnGap: 18}}>
      {items.map((it, n) => {
        const t = ramp(frame, tickAt[n] ?? 0, (tickAt[n] ?? 0) + 6, EASE.out);
        const show = ramp(frame, 2 + n * 2, 10 + n * 2);
        return (
          <div key={n} style={{display: 'flex', alignItems: 'center', gap: 16, height: 52, opacity: show}}>
            <svg width={34} height={34} viewBox="0 0 34 34" style={{flexShrink: 0}}>
              <rect x={2} y={2} width={30} height={30} rx={6} fill={t > 0 ? COLORS.green : 'none'} fillOpacity={t} stroke={t > 0.5 ? COLORS.green : 'rgba(245,245,245,0.5)'} strokeWidth={3} />
              <path d="M9 17.5 L15 23 L25.5 11" fill="none" stroke={COLORS.bg} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={30} strokeDashoffset={30 * (1 - t)} />
            </svg>
            <span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 32, color: t > 0.5 ? COLORS.white : 'rgba(245,245,245,0.72)', whiteSpace: 'nowrap'}}>{it}</span>
          </div>
        );
      })}
      </div>
    </div>
  );
};

/** Bulleted rule list ("MATCH THE PACE TO:" …), items reveal at their own local frames. */
export const RuleList: React.FC<{
  frame: number;
  title: string;
  items: string[];
  itemAt: number[];
  x: number;
  y: number;
  w?: number;
  accent?: string;
  exitAt?: number;
  /** index of the item to emphasise (others dim slightly) */
  active?: number;
}> = ({frame, title, items, itemAt, x, y, w = 470, accent = COLORS.green, exitAt, active}) => {
  if (frame < 0) return null;
  const {i, o, k} = inOut(frame, exitAt);
  if (k <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', opacity: k, transform: `translateY(${((1 - i) * 18 - o * 8).toFixed(1)}px)`, background: 'rgba(13,13,13,0.86)', borderRadius: 10, padding: '18px 24px 14px', boxShadow: '0 10px 30px rgba(0,0,0,0.35)'}}>
      <div style={{fontFamily: FONTS.body, fontWeight: 900, fontSize: 30, letterSpacing: '0.06em', color: COLORS.white, marginBottom: 6}}>{title}</div>
      {items.map((it, n) => {
        const s = ramp(frame, itemAt[n] ?? 0, (itemAt[n] ?? 0) + 8, EASE.out);
        const dim = active === undefined || active === n ? 1 : 0.55;
        return (
          <div key={n} style={{display: 'flex', alignItems: 'center', gap: 14, height: 50, opacity: s * dim, transform: `translateX(${((1 - s) * -16).toFixed(1)}px)`}}>
            <div style={{width: 12, height: 12, borderRadius: 3, background: accent, flexShrink: 0}} />
            <span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 34, color: COLORS.white, whiteSpace: 'nowrap'}}>{it}</span>
          </div>
        );
      })}
    </div>
  );
};

/** Small qualification / footnote line (e.g. "Minimum intervals in favourable conditions."). */
export const Note: React.FC<{frame: number; text: string; x?: number; y: number; w?: number; exitAt?: number; align?: 'center' | 'left'; color?: string}> = ({
  frame,
  text,
  x,
  y,
  w = MAX_W,
  exitAt,
  align = 'center',
  color = 'rgba(245,245,245,0.82)',
}) => {
  if (frame < 0) return null;
  const {k} = inOut(frame, exitAt);
  if (k <= 0.001) return null;
  const left = x ?? CX - w / 2;
  return (
    <div style={{position: 'absolute', left, top: y, width: w, textAlign: align, opacity: k}}>
      <span style={{display: 'inline-block', fontFamily: FONTS.body, fontWeight: 600, fontSize: 26, lineHeight: 1.3, color, background: 'rgba(13,13,13,0.72)', padding: '6px 14px', borderRadius: 6}}>{text}</span>
    </div>
  );
};

/** Big "✗" / "✓" verdict stamp (calm scale-in, no burst). */
export const Verdict: React.FC<{frame: number; ok: boolean; x: number; y: number; size?: number; exitAt?: number; label?: string}> = ({frame, ok, x, y, size = 150, exitAt, label}) => {
  if (frame < 0) return null;
  const {i, k} = inOut(frame, exitAt, 8);
  if (k <= 0.001) return null;
  const c = ok ? COLORS.green : COLORS.red;
  const s = 0.85 + 0.15 * i;
  return (
    <div style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, opacity: k, transform: `scale(${s.toFixed(3)})`, textAlign: 'center'}}>
      <svg width={size} height={size} viewBox="0 0 100 100">
        <circle cx={50} cy={50} r={44} fill="rgba(13,13,13,0.78)" stroke={c} strokeWidth={7} />
        {ok ? (
          <path d="M28 52 L44 67 L72 35" fill="none" stroke={c} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <path d="M32 32 L68 68 M68 32 L32 68" fill="none" stroke={c} strokeWidth={10} strokeLinecap="round" />
        )}
      </svg>
      {label && <div style={{marginTop: 8, fontFamily: FONTS.body, fontWeight: 900, fontSize: 34, color: c, whiteSpace: 'nowrap', marginLeft: -200, marginRight: -200, textShadow: shadow}}>{label}</div>}
    </div>
  );
};
