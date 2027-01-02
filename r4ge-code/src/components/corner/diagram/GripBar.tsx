import React from 'react';
import {C4, T, Pill, faceWidth} from '../../edu4/kit';

/**
 * Ep06 shots 3.2 / 7.1: the grip budget as ONE bar, no numbers. Red grows from the left as the bike leans,
 * amber (optional) grows from the right as the brakes go on; what is left in the middle is free.
 * If the two meet, the overlap is hatched and the outline goes red (`pulse` 0..1 lets the caller throb it).
 * Pure function of its props. `variant="inset"` is a compact dark card for a corner of a camera shot.
 */
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export type GripBarProps = {
  /** 0..1 share used for leaning */
  lean: number;
  /** 0..1 share used for braking; omit for the plain "what is left" picture */
  brake?: number;
  /** 0..1 throb of the red outline while lean + brake is more than the bar */
  pulse?: number;
  variant?: 'full' | 'inset';
  /** full: left edge / top of the bar. inset: top-left of the card */
  x?: number;
  y?: number;
  w?: number;
  /** 0..1 fade/pop-in of the whole piece */
  k?: number;
  /** show the wording (full variant). Default true */
  labels?: boolean;
  id?: string;
};

export const GripBar: React.FC<GripBarProps> = ({lean, brake, pulse = 1, variant = 'full', x, y, w, k = 1, labels = true, id = 'grip'}) => {
  if (k <= 0.01) return null;
  const inset = variant === 'inset';
  const X = x ?? (inset ? 600 : 72);
  const Y = y ?? (inset ? 380 : 760);
  const W = w ?? (inset ? 408 : 936);
  const H = inset ? 58 : 124;
  const bx = inset ? X + 24 : X;
  const by = inset ? Y + 84 : Y;
  const bw = inset ? W - 48 : W;
  const le = clamp(lean, 0, 1);
  const br = clamp(brake ?? 0, 0, 1);
  const over = le + br > 1.001;
  const xl = bx + bw * le;
  const xb = bx + bw * (1 - br);
  const rx = inset ? 14 : 22;
  const clipId = `${id}-clip`;
  const hatchId = `${id}-hatch`;
  const free0 = Math.min(xl, xb);
  const free1 = Math.max(xl, xb);
  const freeW = over ? 0 : free1 - free0;
  const stroke = over ? C4.red : C4.ink;
  const sw = (inset ? 5 : 7) + (over ? (inset ? 4 : 7) * clamp(pulse, 0, 1) : 0);

  const bar = (
    <g>
      <defs>
        <clipPath id={clipId}>
          <rect x={bx} y={by} width={bw} height={H} rx={rx} />
        </clipPath>
        <pattern id={hatchId} width={18} height={18} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={18} height={18} fill={C4.red} />
          <rect width={8} height={18} fill={C4.ink} />
        </pattern>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect x={bx} y={by} width={bw} height={H} fill={C4.good} />
        {/* free part: light diagonal sheen so it reads as "spare", not as a third quantity */}
        <rect x={bx} y={by} width={bw} height={H * 0.36} fill="#FFFFFF" opacity={0.2} />
        {le > 0.002 ? <rect x={bx} y={by} width={bw * le} height={H} fill={C4.red} /> : null}
        {br > 0.002 ? <rect x={xb} y={by} width={bw * br} height={H} fill={C4.amber} /> : null}
        {over ? <rect x={xb} y={by} width={xl - xb} height={H} fill={`url(#${hatchId})`} /> : null}
        {le > 0.002 ? <rect x={xl - 3} y={by} width={6} height={H} fill={C4.ink} /> : null}
        {br > 0.002 ? <rect x={xb - 3} y={by} width={6} height={H} fill={C4.ink} /> : null}
      </g>
      <rect x={bx} y={by} width={bw} height={H} rx={rx} fill="none" stroke={stroke} strokeWidth={sw} />
    </g>
  );

  if (inset) {
    return (
      <g opacity={Math.min(1, k)} transform={`translate(${X + W / 2} ${Y + 84}) scale(${(0.9 + 0.1 * Math.min(1, k)).toFixed(3)}) translate(${-(X + W / 2)} ${-(Y + 84)})`}>
        <rect x={X} y={Y} width={W} height={168} rx={24} fill="rgba(22,21,22,0.94)" stroke={over ? C4.red : '#FFFFFF'} strokeOpacity={over ? 1 : 0.25} strokeWidth={over ? 5 : 3} />
        <T x={X + 26} y={Y + 60} t="GRIP" size={46} face="head" anchor="start" fill="#FFFFFF" rc={`${id}-t`} />
        {/* legend dots instead of words: the caller's caption names them */}
        <circle cx={X + W - 104} cy={Y + 44} r={13} fill={C4.red} stroke="#FFFFFF" strokeWidth={3} />
        <circle cx={X + W - 68} cy={Y + 44} r={13} fill={C4.good} stroke="#FFFFFF" strokeWidth={3} />
        <circle cx={X + W - 32} cy={Y + 44} r={13} fill={C4.amber} stroke="#FFFFFF" strokeWidth={3} />
        {bar}
      </g>
    );
  }

  const size = 40;
  const leanT = 'USED FOR LEANING';
  const freeT = 'AVAILABLE FOR BRAKING';
  const brakeT = 'BRAKING';
  const pillW = (t: string) => faceWidth(t, 'label', size) + size * 1.1;
  const leanK = clamp((le - 0.03) / 0.08, 0, 1);
  const brakeK = clamp((br - 0.03) / 0.08, 0, 1);
  const freeK = over ? 0 : clamp(freeW / (bw * 0.12), 0, 1);
  // pills sit under / over the middle of their section, kept inside the bar's width
  const place = (mid: number, t: string) => clamp(mid, bx + pillW(t) / 2, bx + bw - pillW(t) / 2);
  const freeMid = (free0 + free1) / 2;
  const leanMid = bx + (bw * le) / 2;
  const brakeMid = xb + (bw * br) / 2;
  // the two lower pills never overlap: if they would, the leaning one goes hard left and the braking one moves right
  let leanX = place(leanMid, leanT);
  let brakeX = place(brakeMid, brakeT);
  if (leanK > 0.01 && brakeK > 0.01 && leanX + pillW(leanT) / 2 + 14 > brakeX - pillW(brakeT) / 2) {
    leanX = bx + pillW(leanT) / 2;
    brakeX = Math.max(brakeX, leanX + pillW(leanT) / 2 + 14 + pillW(brakeT) / 2);
  }
  return (
    <g opacity={Math.min(1, k)}>
      <T x={bx} y={by - 122} t="GRIP" size={72} face="head" anchor="start" rc={`${id}-t`} />
      {bar}
      {labels ? (
        <g>
          <Pill x={place(freeMid, freeT)} y={by - 68} t={freeT} size={size} bg={C4.good} fg={C4.ink} k={freeK} rc={`${id}-free`} />
          <Pill x={leanX} y={by + H + 68} t={leanT} size={size} bg={C4.red} k={leanK} rc={`${id}-lean`} />
          <Pill x={brakeX} y={by + H + 68} t={brakeT} size={size} bg={C4.amber} fg={C4.ink} k={brakeK} rc={`${id}-brake`} />
        </g>
      ) : null}
    </g>
  );
};
