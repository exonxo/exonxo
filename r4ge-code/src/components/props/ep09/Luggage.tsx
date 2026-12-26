import React from 'react';
import {Anchor, CONTOUR, Contact, DETAIL, HAIR, INK, P9, S, Stitches, shade, tint} from './style';

/**
 * The Classic rider's luggage, which he ends up carrying himself: a waxed-canvas tail bag with leather
 * straps, a rolled sleeping mat, a bungee net and two tie-down straps. Separate pieces he can juggle,
 * and `LuggageArmful`, the whole lot held against his chest.
 */

/** Tail bag (about 38 × 25 cm from the front). Origin: 'base' = bottom centre, 'grip' = the top handle. */
export const TailBag: React.FC<{anchor?: Anchor; shadow?: boolean}> = ({anchor = 'base', shadow = false}) => {
  const c = P9.canvas;
  return (
    <g {...S} transform={anchor === 'grip' ? 'translate(0 27.6)' : undefined}>
      {shadow && <Contact w={44} />}
      {/* side pockets, behind */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M ${s * 17} -17 C ${s * 21.6} -17 ${s * 22} -13 ${s * 22} -9 L ${s * 22} -3 C ${s * 22} -1 ${s * 20.6} -0.4 ${s * 17} -0.4 Z`} fill={s < 0 ? P9.canvasDark : c} strokeWidth={CONTOUR} />
          <path d={`M ${s * 18} -13 L ${s * 21.4} -12.6`} stroke={INK} strokeWidth={0.9} />
          <path d={`M ${s * 18} -13 L ${s * 21.4} -12.6`} stroke={P9.brass} strokeWidth={0.4} strokeDasharray="0.5 0.6" />
        </g>
      ))}
      {/* body */}
      <path d="M -17.4 -20 C -17.4 -23.6 -15 -25 -12 -25 L 12 -25 C 15 -25 17.4 -23.6 17.4 -20 L 18 -2.6 C 18 -0.8 17 0 15 0 L -15 0 C -17 0 -18 -0.8 -18 -2.6 Z" fill={c} strokeWidth={CONTOUR * 1.3} />
      <path d="M -17.4 -20 C -17.4 -23.6 -15 -25 -12 -25 L -9 -25 C -10.6 -17 -10.6 -8 -9.4 0 L -15 0 C -17 0 -18 -0.8 -18 -2.6 Z" fill={P9.canvasDark} stroke="none" opacity={0.8} />
      <path d="M -18 -5 L 18 -5 L 18 -2.6 C 18 -0.8 17 0 15 0 L -15 0 C -17 0 -18 -0.8 -18 -2.6 Z" fill={shade(P9.leather, 0.3)} strokeWidth={DETAIL} />
      {/* the flap that folds over the front */}
      <path d="M -17.4 -20 C -17.4 -23.6 -15 -25 -12 -25 L 12 -25 C 15 -25 17.4 -23.6 17.4 -20 L 17.2 -13.4 C 10 -10.6 -10 -10.6 -17.2 -13.4 Z" fill={tint(c, 0.1)} strokeWidth={CONTOUR} />
      <Stitches d="M -16 -14.2 C -9 -11.8 9 -11.8 16 -14.2" color="#C9C39A" />
      <path d="M -17.4 -20 C -17.4 -23.6 -15 -25 -12 -25 L -9.6 -25 C -10.4 -20.6 -10.6 -16 -10.4 -11.8 C -13 -12.2 -15.4 -12.8 -17.2 -13.4 Z" fill={P9.canvasDark} stroke="none" opacity={0.6} />
      {/* two leather straps with brass buckles */}
      {[-8.4, 8.4].map((x) => (
        <g key={x}>
          <path d={`M ${x - 1.7} -25 L ${x + 1.7} -25 L ${x + 1.6} -3.4 L ${x} -1.8 L ${x - 1.6} -3.4 Z`} fill={P9.leather} strokeWidth={DETAIL} />
          <Stitches d={`M ${x - 1} -24.4 L ${x - 1} -4 M ${x + 1} -24.4 L ${x + 1} -4`} color="#E6C89A" opacity={0.7} />
          <rect x={x - 2.5} y={-10.4} width={5} height={3.6} rx={0.6} fill={P9.brass} strokeWidth={DETAIL} />
          <rect x={x - 1.5} y={-9.6} width={3} height={2} rx={0.3} fill={P9.leather} strokeWidth={0.3} />
          <path d={`M ${x} -10.2 L ${x} -7.2`} stroke={INK} strokeWidth={0.5} />
          <path d={`M ${x - 2} -10 L ${x + 1.6} -10`} stroke="#FFFFFF" strokeWidth={0.3} opacity={0.8} />
          {[-6, -4.8].map((y) => (
            <circle key={y} cx={x} cy={y} r={0.3} fill={INK} stroke="none" />
          ))}
        </g>
      ))}
      {/* handle, corner rings, canvas weave, lit edge */}
      <path d="M -5.6 -25 C -5.6 -29.4 5.6 -29.4 5.6 -25" fill="none" stroke={INK} strokeWidth={3.4} />
      <path d="M -5.6 -25 C -5.6 -29.4 5.6 -29.4 5.6 -25" fill="none" stroke={P9.leather} strokeWidth={2} />
      {[-1, 1].map((s) => (
        <g key={s}>
          <rect x={s * 15.4 - 1} y={-3.6} width={2} height={1.6} fill={P9.leather} strokeWidth={0.3} />
          <circle cx={s * 15.4} cy={-0.8} r={1.3} fill="none" stroke={INK} strokeWidth={1.2} />
          <circle cx={s * 15.4} cy={-0.8} r={1.3} fill="none" stroke={P9.brass} strokeWidth={0.6} />
        </g>
      ))}
      <path d="M -3 -19 l 2.6 0.3 M 2 -21 l 2.4 0.2 M 11.6 -18.6 l 2.4 0.2 M -14 -9 l 2.4 0.3 M 12 -8 l 2.6 0.2 M -1 -8.4 l 2.4 0.2 M -13.6 -17.6 l 2 0.2" stroke={shade(c, 0.45)} strokeWidth={HAIR} opacity={0.7} />
      <path d="M 12 -24.2 C 14.6 -24 16.4 -22.8 16.6 -20.4" fill="none" stroke="#FFFFFF" strokeWidth={0.5} opacity={0.4} />
      <path d="M 17.1 -18 L 17.5 -6" stroke="#FFFFFF" strokeWidth={0.4} opacity={0.3} />
    </g>
  );
};

/** Rolled foam mat lying on its side (about 52 cm long, 15 cm across), two straps. Origin: 'base' = under its middle, 'grip' = its centre. */
export const RolledMat: React.FC<{anchor?: Anchor; shadow?: boolean}> = ({anchor = 'base', shadow = false}) => {
  const c = P9.mat;
  return (
    <g {...S} transform={anchor === 'grip' ? 'translate(0 7.5)' : undefined}>
      {shadow && <Contact w={56} />}
      <path d="M -24 -15 L 23 -15 C 25.4 -15 26.6 -11.6 26.6 -7.5 C 26.6 -3.4 25.4 0 23 0 L -24 0 C -26.4 0 -27 -3.4 -27 -7.5 C -27 -11.6 -26.4 -15 -24 -15 Z" fill={c} strokeWidth={CONTOUR * 1.3} />
      <path d="M -24 -5 L 23 -5 L 23 0 L -24 0 C -26.4 0 -27 -3 -26.9 -5 Z" fill={shade(c, 0.4)} stroke="none" opacity={0.7} />
      {/* the loose edge of the mat along the roll */}
      <path d="M -25.6 -10.6 C -10 -11.4 8 -11.2 20 -10.8" fill="none" strokeWidth={DETAIL} opacity={0.7} />
      <path d="M -24 -14 L 20 -14" stroke={tint(c, 0.45)} strokeWidth={0.6} opacity={0.9} />
      {/* dimples of the foam */}
      {Array.from({length: 22}).map((_, i) => (
        <circle key={i} cx={-22 + (i % 11) * 4 + (i > 10 ? 2 : 0)} cy={i > 10 ? -4 : -8} r={0.42} fill={shade(c, 0.4)} stroke="none" opacity={0.6} />
      ))}
      {/* the end you can see into: a spiral of foam */}
      <ellipse cx={23} cy={-7.5} rx={3.6} ry={7.5} fill={P9.matFoam} strokeWidth={CONTOUR} />
      <path d="M 23 -7.5 C 23.8 -8.6 24.4 -7 23.4 -6 C 22 -5 21.4 -8 22.6 -9.8 C 24.2 -11.6 25.6 -8 24.8 -5 C 23.8 -2.4 20.8 -4 20.9 -8 C 21 -11.6 23 -13.6 24.6 -12.6" fill="none" stroke={shade(c, 0.2)} strokeWidth={0.5} />
      {/* straps with side-release buckles */}
      {[-14, 9].map((x) => (
        <g key={x}>
          <path d={`M ${x - 1.4} -15.3 C ${x - 2.2} -10 ${x - 2.2} -5 ${x - 1.4} 0.3 L ${x + 1.4} 0.3 C ${x + 0.6} -5 ${x + 0.6} -10 ${x + 1.4} -15.3 Z`} fill={P9.strap2} strokeWidth={DETAIL} />
          <rect x={x - 2.3} y={-10.4} width={3.8} height={4.6} rx={0.6} fill="#3E4147" strokeWidth={DETAIL} />
          <path d={`M ${x - 1.5} -8.2 L ${x + 0.7} -8.2`} stroke="#8A9099" strokeWidth={0.4} />
        </g>
      ))}
    </g>
  );
};

/** hook of a bungee: local origin at the cord end, opening along +y */
const Hook: React.FC = () => (
  <g>
    <path d="M 0 0 L 0 1.6 C 0 3.6 2.6 3.6 2.6 1.8" fill="none" stroke={INK} strokeWidth={1.5} strokeLinecap="round" />
    <path d="M 0 0 L 0 1.6 C 0 3.6 2.6 3.6 2.6 1.8" fill="none" stroke={P9.hook} strokeWidth={0.75} strokeLinecap="round" />
  </g>
);

/**
 * Bungee cargo net with six hooks. 'flat' = spread out (about 34 cm across); 'bunched' = a springy
 * handful. Origin = centre. `frame` makes the loose hooks swing.
 */
export const BungeeNet: React.FC<{state?: 'flat' | 'bunched'; frame?: number; shadow?: boolean}> = ({state = 'flat', frame = 0, shadow = false}) => {
  const c = P9.net;
  const cord = (d: string, w = 0.9) => (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth={w + 0.75} />
      <path d={d} fill="none" stroke={c} strokeWidth={w} />
      <path d={d} fill="none" stroke={tint(c, 0.5)} strokeWidth={w * 0.3} strokeDasharray="0.9 1.3" />
    </g>
  );
  if (state === 'bunched') {
    const sw = Math.sin(frame * 0.16) * 6;
    return (
      <g {...S}>
        {shadow && <Contact w={24} y={7} />}
        {cord('M -9 -3 C -6 -7 -2 -6 0 -2 C 2 2 6 3 9 -1 C 11 -4 8 -7 5 -5 C 1 -2 -1 4 -5 5 C -9 6 -11 1 -9 -3 Z')}
        {cord('M -7 2 C -4 -3 2 -5 6 -1 C 8 2 4 6 0 4 C -3 2 -4 -3 -1 -5 C 2 -7 6 -5 7 -3')}
        {cord('M -10 0 C -6 3 -2 -4 2 0 C 5 3 8 1 10 -2', 0.8)}
        {/* loose hooks */}
        <g transform={`translate(-9.4 4.6) rotate(${14 + sw})`}>
          {cord('M 0 0 L 0 5', 0.8)}
          <g transform="translate(0 5)">
            <Hook />
          </g>
        </g>
        <g transform={`translate(9.6 2) rotate(${-10 + sw * 0.8})`}>
          {cord('M 0 0 L 0 7', 0.8)}
          <g transform="translate(0 7)">
            <Hook />
          </g>
        </g>
        <g transform="translate(4 -6) rotate(196)">
          <Hook />
        </g>
      </g>
    );
  }
  const R = 15;
  // a diamond mesh inside a square border: two families of diagonal cords
  const mesh: string[] = [];
  for (const c of [-20, -10, 0, 10, 20]) {
    mesh.push(c >= 0 ? `M ${c - R} ${-R} L ${R} ${R - c}` : `M ${-R} ${-R - c} L ${R + c} ${R}`);
    mesh.push(c >= 0 ? `M ${c - R} ${R} L ${R} ${c - R}` : `M ${-R} ${c + R} L ${c + R} ${-R}`);
  }
  return (
    <g {...S}>
      {shadow && <Contact w={38} h={5} y={15} />}
      {mesh.map((d, i) => (
        <g key={i}>{cord(d, 0.8)}</g>
      ))}
      {cord(`M ${-R} ${-R} L ${R} ${-R} L ${R} ${R} L ${-R} ${R} Z`, 1.1)}
      {/* knots where the cords cross the border */}
      {[-10, 0, 10].flatMap((t) => [[t, -R], [t, R], [-R, t], [R, t]]).map(([x, y], i) => (
        <circle key={'n' + i} cx={x} cy={y} r={0.9} fill={shade(c, 0.3)} stroke={INK} strokeWidth={0.3} />
      ))}
      {/* six hooks round the edge */}
      {[[-R, -R, 135], [R, -R, -135], [-R, R, 45], [R, R, -45], [-R, 0, 90], [R, 0, -90]].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <Hook />
        </g>
      ))}
    </g>
  );
};

/**
 * Tie-down strap with a cam buckle. 'coiled' = rolled up tight (origin = centre of the roll);
 * 'loose' = hanging from the origin and swinging with `frame`, buckle at the bottom.
 */
export const TieStrap: React.FC<{state?: 'coiled' | 'loose'; color?: string; frame?: number; len?: number; shadow?: boolean}> = ({state = 'coiled', color = P9.strap, frame = 0, len = 34, shadow = false}) => {
  if (state === 'loose') {
    const a = Math.sin(frame * 0.14) * 3.4;
    const b = Math.sin(frame * 0.14 - 1.1) * 5;
    const d = `M 0 0 C ${a * 0.4} ${len * 0.3} ${-a} ${len * 0.6} ${b} ${len}`;
    return (
      <g {...S}>
        <path d={d} fill="none" stroke={INK} strokeWidth={3.5} />
        <path d={d} fill="none" stroke={color} strokeWidth={2.4} />
        <path d={d} fill="none" stroke={shade(color, 0.4)} strokeWidth={0.4} strokeDasharray="1 1" />
        <g transform={`translate(${b} ${len}) rotate(${b * 2.4})`}>
          <rect x={-2.2} y={-0.6} width={4.4} height={5.4} rx={0.7} fill={P9.hook} strokeWidth={DETAIL} />
          <rect x={-1.3} y={0.5} width={2.6} height={1.5} rx={0.3} fill="#5A5D63" strokeWidth={0.3} />
          <path d="M -1.6 3.4 L 1.6 3.4" stroke="#5A5D63" strokeWidth={0.5} />
          <path d="M 1.6 -0.2 L 1.6 4.2" stroke="#FFFFFF" strokeWidth={0.35} opacity={0.8} />
        </g>
      </g>
    );
  }
  return (
    <g {...S}>
      {shadow && <Contact w={11} y={4.6} />}
      {/* the roll, seen from its side: rings of webbing */}
      <ellipse cx={0} cy={0} rx={4.6} ry={4.2} fill={color} strokeWidth={CONTOUR} />
      <path d="M -4.6 0 C -4.6 2.6 -2.6 4.2 0 4.2 C -1.4 3 -2 1.6 -2 0 C -2 -1.6 -1.4 -3 0 -4.2 C -2.6 -4.2 -4.6 -2.6 -4.6 0 Z" fill={shade(color, 0.36)} stroke="none" opacity={0.7} />
      <ellipse cx={0} cy={0} rx={3.3} ry={3} fill="none" strokeWidth={HAIR} />
      <ellipse cx={0} cy={0} rx={2.1} ry={1.9} fill="none" strokeWidth={HAIR} />
      <ellipse cx={0} cy={0} rx={0.9} ry={0.8} fill={shade(color, 0.5)} strokeWidth={HAIR} />
      {/* the tail and the cam buckle */}
      <path d="M 3.4 2.8 C 5 4 6.4 4.2 8 3.8" fill="none" stroke={INK} strokeWidth={3} />
      <path d="M 3.4 2.8 C 5 4 6.4 4.2 8 3.8" fill="none" stroke={color} strokeWidth={2} />
      <g transform="translate(9 3.4) rotate(-14)">
        <rect x={-1.6} y={-2.2} width={4.6} height={4.4} rx={0.6} fill={P9.hook} strokeWidth={DETAIL} />
        <rect x={-0.6} y={-1.2} width={2.4} height={1.3} rx={0.3} fill="#5A5D63" strokeWidth={0.3} />
        <path d="M -0.8 1.2 L 2.2 1.2" stroke="#5A5D63" strokeWidth={0.5} />
      </g>
      <path d="M 1.6 -3.6 C 3 -2.8 3.9 -1.6 4 -0.2" fill="none" stroke={tint(color, 0.55)} strokeWidth={0.5} />
    </g>
  );
};

/** How far apart the two arms sit when they hug the pile, and how tall it stands (cm). */
export const ARMFUL = {w: 44, h: 47} as const;

/**
 * The whole pile hugged against the chest: tail bag at the bottom, the mat across the top, the net
 * dragged over them with hooks swinging, one strap rolled and wedged in, the other hanging loose.
 * Origin = bottom centre of the pile (where the lower arm takes the weight).
 * `frame` drives the wobble; `wobble` 0..1 scales it (0 = a still pile); `slip` 0..1 slides the mat
 * toward falling off (drive it for a beat where he nearly loses it).
 */
export const LuggageArmful: React.FC<{frame?: number; wobble?: number; slip?: number}> = ({frame = 0, wobble = 1, slip = 0}) => {
  const k = Math.max(0, wobble);
  const a = Math.sin(frame * 0.19) * k;
  const b = Math.sin(frame * 0.19 - 0.9) * k;
  const c = Math.sin(frame * 0.27 + 0.6) * k;
  return (
    <g>
      {/* the strap that got away, hanging behind everything */}
      <g transform={`translate(${13 + b} -8) rotate(${-6 + b * 2})`}>
        <TieStrap state="loose" frame={frame} len={30} color={P9.strap2} />
      </g>
      <g transform={`translate(${a * 0.6} 0) rotate(${-5 + a * 1.2})`}>
        <TailBag />
      </g>
      <g transform={`translate(${-1 + b * 1.6 + slip * 9} ${-24.6 - Math.abs(b) * 0.5 + slip * 2}) rotate(${9 + b * 2.4 + slip * 13})`}>
        <RolledMat />
      </g>
      <g transform={`translate(${-7 + c * 0.8} ${-22 + c * 0.4}) rotate(${-12 + c * 3}) scale(1.18)`}>
        <BungeeNet state="bunched" frame={frame} />
      </g>
      <g transform={`translate(${12.6 + a * 1.2} ${-42.6 - Math.abs(c) * 0.8 + slip * 3}) rotate(${a * 9})`}>
        <TieStrap state="coiled" />
      </g>
    </g>
  );
};
