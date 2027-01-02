import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C4, T, faceWidth} from '../../../../components/edu4/kit';
import {PACK_ROWS} from './PackItems';

/**
 * Scene 3: the neat layout on the garage floor, seen from straight above. A groundsheet, three rows with one title each
 * (BIKE, YOU, PAPERS); the items themselves carry no labels (there is no time to read nineteen of them).
 * `rows`: 0..1 per row = the row being put down (each item drops into its place, one after the other).
 */
const INK = C4.ink;
const c01 = (v: number) => Math.max(0, Math.min(1, v));
const SHEET = {x0: 54, x1: 1026, y0: 268, y1: 1296} as const;
/** where each row sits: title line, item lines, items per line, item scale */
const ROWS = [
  {ty: 328, lines: [458, 602], per: 4, s: 1, x0: 100, x1: 984},
  {ty: 744, lines: [864], per: 6, s: 0.8, x0: 82, x1: 998},
  {ty: 994, lines: [1152], per: 5, s: 1, x0: 82, x1: 1000},
] as const;

/** where item i of row r lies (frame pixels) */
export const packSpot = (r: number, i: number): [number, number] => {
  const R = ROWS[r], col = i % R.per, line = Math.floor(i / R.per), w = (R.x1 - R.x0) / R.per;
  return [R.x0 + w * (col + 0.5), R.lines[line]];
};

export const PackLayout: React.FC<{rows?: [number, number, number]}> = ({rows = [1, 1, 1]}) => (
  <AbsoluteFill style={{background: '#8C8A86'}}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      {/* the garage floor from above: concrete slabs, the joints between them */}
      <rect width={1080} height={1920} fill="#8F8D89" />
      <path d="M 0 180 H 1080 M 0 760 H 1080 M 0 1340 H 1080 M 250 0 V 1920 M 830 0 V 1920" stroke="#7B7975" strokeWidth={6} fill="none" />
      <path d="M 0 186 H 1080 M 0 766 H 1080 M 0 1346 H 1080 M 256 0 V 1920 M 836 0 V 1920" stroke="#A19F9A" strokeWidth={2} fill="none" opacity={0.7} />
      {/* the groundsheet: a soft shadow, a hem, an eyelet in each corner */}
      <rect x={SHEET.x0 + 10} y={SHEET.y0 + 14} width={SHEET.x1 - SHEET.x0} height={SHEET.y1 - SHEET.y0} rx={26} fill="#161516" opacity={0.22} />
      <rect x={SHEET.x0} y={SHEET.y0} width={SHEET.x1 - SHEET.x0} height={SHEET.y1 - SHEET.y0} rx={26} fill="#E7E1D3" stroke={INK} strokeWidth={5} />
      <rect x={SHEET.x0 + 14} y={SHEET.y0 + 14} width={SHEET.x1 - SHEET.x0 - 28} height={SHEET.y1 - SHEET.y0 - 28} rx={16} fill="none" stroke="#C9C1AE" strokeWidth={3} strokeDasharray="14 10" />
      {[[SHEET.x0 + 30, SHEET.y0 + 30], [SHEET.x1 - 30, SHEET.y0 + 30], [SHEET.x0 + 30, SHEET.y1 - 30], [SHEET.x1 - 30, SHEET.y1 - 30]].map(([ex, ey]) => <g key={`${ex}${ey}`}><circle cx={ex} cy={ey} r={11} fill="#B9BEC4" stroke={INK} strokeWidth={3} /><circle cx={ex} cy={ey} r={4.4} fill="#8F8D89" stroke={INK} strokeWidth={2} /></g>)}
      {/* a faint fold between the rows */}
      {[690, 938].map((fy) => <path key={fy} d={`M ${SHEET.x0 + 30} ${fy} H ${SHEET.x1 - 30}`} stroke="#CFC7B4" strokeWidth={4} strokeLinecap="round" />)}
      {PACK_ROWS.map((row, r) => {
        const k = c01(rows[r]), n = row.items.length, R = ROWS[r];
        // the title pops first, then the items one by one
        const tk = c01(k * 4), tw = faceWidth(row.title, 'head', 50) + 56;
        return (
          <g key={row.title}>
            {tk > 0.01 ? (
              <g transform={`translate(${116 + tw / 2} ${R.ty}) scale(${(0.7 + 0.3 * (1 - (1 - tk) ** 3)).toFixed(3)})`} opacity={tk}>
                <rect x={-tw / 2} y={-38} width={tw} height={76} rx={18} fill={INK} />
                <T x={0} y={18} t={row.title} size={50} face="head" fill="#FFFFFF" rc={`pk-row${r}`} />
              </g>
            ) : null}
            {row.items.map((Item, i) => {
              const t = c01((k * (n + 2.4) - i * 0.9 - 0.6) / 2.4);
              if (t <= 0.01) return null;
              const [ix, iy] = packSpot(r, i), e = 1 - (1 - t) ** 3, sq = t < 1 ? 1 + 0.05 * Math.sin(Math.PI * t) : 1;
              return (
                <g key={i}>
                  <g transform={`translate(${ix} ${(iy - (1 - e) * 54).toFixed(1)}) scale(${(R.s * (1.22 - 0.22 * e) * sq).toFixed(3)})`} opacity={c01(t * 3)}><Item /></g>
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  </AbsoluteFill>
);
