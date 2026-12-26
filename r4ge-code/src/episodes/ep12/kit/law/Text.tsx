import React from 'react';
import {continueRender, delayRender} from 'remotion';
import {C4, T, faceWidth} from '../../../../components/edu4/kit';
import {FONTS} from '../../../../brand/tokens';
import {EASE, ramp} from '../../../../lib/anim';

/**
 * Ep12, the law cards: our own typeset cards (never an imitation of an official page: no emblem, no seal, no letterhead).
 * Quoted words are exact, from research/ep12/intercom-law.json; an ellipsis marks every place where text is left out.
 */

// the rupee sign lives in another font file than the letters: load it before the first frame is drawn
if (typeof document !== 'undefined') {
  const h = delayRender('Loading the rupee sign');
  Promise.all([document.fonts.load('900 100px "Archivo Variable"', '₹'), document.fonts.load('800 100px Inter', '₹')]).then(() => continueRender(h)).catch(() => continueRender(h));
}

/** A piece of a quoted line. `mark` = [from, to]: the marker runs under it between these two frames. */
export type Seg = {t: string; mark?: [number, number]; tone?: string};
/** Quoted text in set lines (SVG space, `y` = top of the first line). The marker sits exactly under the letters because the browser lays the line out itself. */
export const QuoteText: React.FC<{f: number; x: number; y: number; w: number; size: number; lh: number; lines: Seg[][]; fill?: string; rc: string}> = ({f, x, y, w, size, lh, lines, fill = C4.ink, rc}) => (
  <foreignObject x={x} y={y} width={w} height={lines.length * lh + 12}>
    <div data-rc={rc} style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: size, lineHeight: `${lh}px`, letterSpacing: '-0.005em', color: fill, whiteSpace: 'pre'}}>
      {lines.map((segs, i) => (
        <div key={i} style={{height: lh}}>
          {segs.map((s, j) => {
            const k = s.mark ? ramp(f, s.mark[0], s.mark[1], EASE.inOut) : 0;
            const tone = s.tone ?? C4.red;
            return <span key={j} style={k > 0 ? {backgroundImage: `linear-gradient(${tone},${tone})`, backgroundRepeat: 'no-repeat', backgroundPosition: '0 96%', backgroundSize: `${(k * 100).toFixed(2)}% ${(size * 0.17).toFixed(1)}px`, paddingBottom: size * 0.06} : undefined}>{s.t}</span>;
          })}
        </div>
      ))}
    </div>
  </foreignObject>
);

/** White card with a dark title bar that names its source. `h` = full height, bar included; children are drawn in frame coordinates. */
export const TAB_H = 84;
export const LawCard: React.FC<{x?: number; y: number; w?: number; h: number; title: string; rc: string; children?: React.ReactNode}> = ({x = 72, y, w = 936, h, title, rc, children}) => (
  <g>
    <rect x={x} y={y + 7} width={w} height={h} rx={20} fill="rgba(22,21,22,0.18)" />
    <rect x={x} y={y} width={w} height={h} rx={20} fill="#FFFFFF" stroke={C4.ink} strokeWidth={5} />
    {h > TAB_H + 24
      ? <path d={`M ${x} ${y + 20} a 20 20 0 0 1 20 -20 H ${x + w - 20} a 20 20 0 0 1 20 20 V ${y + TAB_H} H ${x} Z`} fill={C4.ink} stroke={C4.ink} strokeWidth={5} />
      : <rect x={x} y={y} width={w} height={h} rx={20} fill={C4.ink} stroke={C4.ink} strokeWidth={5} />}
    <T x={x + 32} y={y + 58} t={title} size={46} face="head" anchor="start" fill="#FFFFFF" maxW={w - 64} rc={`${rc}-tab`} />
    {children}
  </g>
);

/** The section number, with an optional quieter addition on the same line. */
export const SectionNo: React.FC<{x: number; y: number; t: string; more?: string; size?: number; rc: string}> = ({x, y, t, more, size = 62, rc}) => (
  <g>
    <T x={x} y={y} t={t} size={size} face="head" anchor="start" fill={C4.ink} rc={`${rc}-no`} />
    {more ? <T x={x + faceWidth(t, 'head', size) + 18} y={y} t={more} size={size * 0.52} anchor="start" fill={C4.muted} rc={`${rc}-more`} /> : null}
  </g>
);

/** Dark band with one line of headline type. */
export const Band: React.FC<{y: number; h: number; t: string; k: number; rc: string; bg?: string; fg?: string; size?: number; bar?: string}> = ({y, h, t, k, rc, bg = C4.ink, fg = '#FFFFFF', size = 60, bar}) =>
  k <= 0.01 ? null : (
    <g opacity={Math.min(1, k)} transform={`translate(0 ${((1 - k) * 22).toFixed(1)})`}>
      <rect x={72} y={y} width={936} height={h} rx={18} fill={bg} stroke={C4.ink} strokeWidth={5} />
      {bar ? <rect x={72} y={y} width={16} height={h} rx={7} fill={bar} /> : null}
      <T x={bar ? 548 : 540} y={y + h / 2 + size * 0.35} t={t} size={size} face="head" fill={fg} maxW={872} rc={rc} />
    </g>
  );
