import React from 'react';
import {RiderLook} from '../looks';
import {CONTOUR, DETAIL, HT, INK, RIM} from './ink';
import {isDark, lightOf, shadowOf} from './color';

export type HandType = 'fist' | 'point' | 'open' | 'palmUp' | 'flat' | 'thumb' | 'pointFwd';

/**
 * Front-view gloved hand. Local frame: wrist at the origin, fingers extend toward +y
 * (callers rotate so +y follows the forearm). 'thumb' is drawn upright (fist above the wrist).
 */
export const HandFront: React.FC<{look: RiderLook; type: HandType}> = ({look, type}) => {
  const g0 = look.gloves;
  const g = {...g0, base: isDark(g0.base) ? lightOf(g0.base, 0.1) : g0.base};
  const sh = shadowOf(g0.base);
  const rim = isDark(g.base) ? lightOf(g.base, 0.4) : RIM;
  const htOp = isDark(g.base) ? 0.4 : 0.8;
  const s = {stroke: INK, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
  const finger = (x1: number, y1: number, x2: number, y2: number, w = 3, k = '') => (
    <g key={k}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={w + CONTOUR * 2} strokeLinecap="round" />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={g.base} strokeWidth={w} strokeLinecap="round" />
    </g>
  );
  const cuff = <path d="M -6.6 -6.4 L 6.6 -6.4 L 5.6 2 L -5.6 2 Z" fill={g.base} {...s} strokeWidth={CONTOUR} />;
  const cuffShade = <path d="M -6.6 -6.4 L -2 -6.4 L -2 2 L -5.6 2 Z" fill={sh} />;
  // v4: wrist strap with a small buckle instead of a plain line
  const cuffLine = (
    <g>
      <path d="M -6.3 -4.3 L 6.3 -4.3 L 6.05 -2 L -6.05 -2 Z" fill={sh} stroke={INK} strokeWidth={DETAIL} strokeLinejoin="round" />
      <line x1={-5.6} y1={-3.7} x2={5.6} y2={-3.7} stroke={rim} strokeWidth={0.35} opacity={0.7} />
      <rect x={1.6} y={-4.5} width={2.6} height={2.7} rx={0.5} fill="#B9BEC5" stroke={INK} strokeWidth={0.35} />
    </g>
  );

  if (type === 'thumb') {
    // Thumbs-up: a SHORT, FAT thumb with a wide base and a tip that bends back, over a side-on fist of four
    // stacked finger rolls. (A thin straight digit over the fist reads as a raised finger, never do that.)
    const thumb = 'M -7 -8 C -7.4 -12.4 -7 -14.4 -6.6 -16 C -6.4 -17.4 -7.6 -18.6 -7.8 -20 C -8 -22.8 -3.4 -24 -1.6 -21.2 C -0.2 -18.8 0.4 -16.2 2.2 -14.2 C 3.6 -12.8 4.4 -11.4 4.4 -8 Z';
    return (
      <g>
        <path d="M -5.6 -1 L 5.6 -1 L 6.4 6 L -6.4 6 Z" fill={g.base} {...s} strokeWidth={CONTOUR} />
        {/* back of the hand */}
        <path d="M -7.2 -10.6 C -8 -6 -7.2 -1.4 -4.8 0.4 L 4 0.4 L 4 -12 L -4 -12 C -6 -12 -7 -11.6 -7.2 -10.6 Z" fill={g.base} {...s} strokeWidth={CONTOUR} />
        <path d={thumb} fill={g.base} {...s} strokeWidth={CONTOUR} />
        <path d="M -7 -8 C -7.4 -12.4 -7 -14.4 -6.6 -16 C -6.4 -17.4 -7.6 -18.6 -7.8 -20 C -7.6 -21 -7 -21.8 -6 -22.2 C -5.4 -18 -4.6 -13 -4.2 0 L -4.8 0.4 C -7.2 -1.4 -7.8 -5 -7 -8 Z" fill={sh} />
        {/* thumb joint crease + lit edge */}
        <path d="M -5.2 -15.8 C -3.8 -16.6 -2.4 -16.6 -1.2 -16" fill="none" stroke={INK} strokeWidth={DETAIL} strokeLinecap="round" />
        <path d="M -2.6 -20.8 C -1.6 -18.6 -0.8 -16.4 0.8 -14.4" fill="none" stroke={rim} strokeWidth={0.9} strokeLinecap="round" />
        {/* four curled fingers, stacked, tips tucked into the palm */}
        {[-11.8, -8.7, -5.6, -2.6].map((y, i) => (
          <g key={y}>
            <rect x={-2.6 + i * 0.25} y={y} width={10.4 - i * 0.6} height={3.5} rx={1.75} fill={g.base} {...s} strokeWidth={DETAIL + 0.35} />
            <rect x={4.4 - i * 0.2} y={y + 0.7} width={2.2} height={2.1} rx={0.8} fill={g.knuckle} />
          </g>
        ))}
      </g>
    );
  }
  if (type === 'pointFwd') {
    // upright: fist above the wrist, index finger aimed straight at the viewer
    return (
      <g>
        <path d="M -5.6 -1 L 5.6 -1 L 6.6 6 L -6.6 6 Z" fill={g.base} {...s} strokeWidth={CONTOUR} />
        <path d="M -5.6 -1 L -1.6 -1 L -1.6 6 L -6.6 6 Z" fill={sh} />
        <path d="M -7.2 -12.6 C -8 -6 -7 -1.8 -4.6 -0.4 L 5 -0.4 C 7.6 -1.8 8.2 -6 7.6 -12.6 C 6.8 -15.4 -6.4 -15.4 -7.2 -12.6 Z" fill={g.base} {...s} strokeWidth={CONTOUR} />
        <path d="M -7.2 -12.6 C -8 -6 -7 -1.8 -4.6 -0.4 L -2 -0.4 L -2.6 -14.6 C -4.8 -14.4 -6.8 -13.8 -7.2 -12.6 Z" fill={sh} />
        <path d="M -7.2 -12.6 C -8 -6 -7 -1.8 -4.6 -0.4 L -2 -0.4 L -2.6 -14.6 C -4.8 -14.4 -6.8 -13.8 -7.2 -12.6 Z" fill={HT} opacity={htOp} />
        {/* curled fingers */}
        <path d="M -6.6 -5.4 C -3 -4.4 2 -4.4 7.4 -5.4 M -6.8 -2.6 C -3 -1.8 2 -1.8 7 -2.6" fill="none" stroke={INK} strokeWidth={DETAIL} />
        {/* knuckle armour across the top */}
        <path d="M -6.4 -13.4 C -2 -15 3 -15 7 -13.4 L 7.2 -11 C 3 -12.4 -2 -12.4 -6.6 -11 Z" fill={g.knuckle} {...s} strokeWidth={DETAIL} />
        {/* index finger, foreshortened toward the viewer (short shaft + big fingertip pad) */}
        <path d="M 3.5 -10.3 L -1.9 -2.4 A 3 3 0 0 1 -6.5 -6.4 L 0.5 -12.9 Z" fill={g.base} {...s} strokeWidth={CONTOUR} />
        <ellipse cx={-4.4} cy={-4.6} rx={1.9} ry={1.6} fill={sh} transform="rotate(-40 -4.4 -4.6)" />
        <line x1={2.9} y1={-11.6} x2={-2.6} y2={-5.2} stroke={rim} strokeWidth={0.8} strokeLinecap="round" />
        {/* thumb tucked along the side */}
        <path d="M 7.4 -9.6 C 9 -7 8 -4.6 4.6 -4.4" fill={g.base} {...s} strokeWidth={DETAIL} />
        {/* emphasis ticks */}
        <path d="M -7.6 -19 L -9.4 -22.4 M -0.6 -19.6 L -0.6 -23.4 M 6.4 -19 L 8.2 -22.4" stroke={INK} strokeWidth={1.2} />
      </g>
    );
  }
  if (type === 'open') {
    return (
      <g>
        {cuff}
        {cuffShade}
        {finger(-4.6, 4, -10, 8.6, 3.4)}
        {finger(-3.6, 8, -5.4, 16.4, 2.9, 'a')}
        {finger(-1.2, 8, -1.6, 18, 2.9, 'b')}
        {finger(1.4, 8, 2, 17.6, 2.9, 'c')}
        {finger(3.8, 8, 5.8, 15.4, 2.7, 'd')}
        <path d="M -5.4 1 C -6 4.6 -5.6 8 -4 10 L 4.6 10 C 5.8 8 6 4.6 5.4 1 Z" fill={g.base} {...s} strokeWidth={CONTOUR} />
        <path d="M -5.4 1 C -6 4.6 -5.6 8 -4 10 L -0.8 10 L -0.8 1 Z" fill={sh} />
        <path d="M -3 3.4 C -1 2.6 2 2.6 3.6 3.4" fill="none" stroke={INK} strokeWidth={DETAIL} />
        <line x1={2.6} y1={9.2} x2={3} y2={16} stroke={rim} strokeWidth={0.7} />
      </g>
    );
  }
  if (type === 'palmUp' || type === 'flat') {
    const back = type === 'flat';
    return (
      <g>
        {cuff}
        {cuffShade}
        {cuffLine}
        {finger(back ? 5 : -5, 3.6, back ? 9.4 : -9.4, 9.4, 3.4)}
        {/* v4: four separate fingers held together, not a mitt */}
        {finger(-3.9, 9, -4.1, 15.6, 2.4, 'a')}
        {finger(-1.3, 9, -1.4, 17.5, 2.5, 'b')}
        {finger(1.3, 9, 1.4, 17.2, 2.5, 'c')}
        {finger(3.9, 9, 4.1, 15, 2.3, 'd')}
        <path d="M -5.4 1 C -6 4.6 -5.8 8.4 -5 10.6 L 5.2 10.6 C 5.9 8.4 6 4.6 5.4 1 Z" fill={g.base} {...s} strokeWidth={CONTOUR} />
        <path d="M -5.4 1 C -6 4.6 -5.8 8.4 -5 10.6 L -0.8 10.6 L -0.8 1 Z" fill={sh} />
        <path d="M -5.4 1 C -6 4.6 -5.8 8.4 -5 10.6 L -0.8 10.6 L -0.8 1 Z" fill={HT} opacity={htOp} />
        {[-2.6, 0, 2.6].map((x) => (
          <line key={x} x1={x} y1={9.4} x2={x} y2={11} stroke={INK} strokeWidth={DETAIL} />
        ))}
        {back && <path d="M -4.6 6.6 C -2 5.6 2 5.6 4.8 6.6 L 4.8 9.4 C 2 8.6 -2 8.6 -4.8 9.4 Z" fill={g.knuckle} {...s} strokeWidth={DETAIL} />}
        {back && <path d="M -3.6 6.9 C -1.4 6.2 1.6 6.2 3.8 6.9" fill="none" stroke={rim} strokeWidth={0.45} opacity={0.85} />}
        {back && [-2.7, 0, 2.7].map((x) => <rect key={x} x={x - 0.75} y={12} width={1.5} height={2.2} rx={0.5} fill={g.knuckle} stroke={INK} strokeWidth={0.3} />)}
        {!back && <path d="M -3.2 4.4 C -1 5.6 1.6 5.6 3.6 4.4 M -3.6 7.4 C -1 8.4 1.8 8.4 4 7.4" fill="none" stroke={INK} strokeWidth={DETAIL} />}
        <line x1={4.6} y1={3} x2={4.8} y2={9.6} stroke={rim} strokeWidth={0.8} />
      </g>
    );
  }
  // fist / point
  return (
    <g>
      {cuff}
      {cuffShade}
      {cuffLine}
      {type === 'point' && finger(1.6, 8, 1.8, 19.4, 3.2)}
      <path d="M -5.2 1 C -5.8 5 -5.6 9.4 -3.6 11.4 C -1 12.8 2 12.8 4.2 11.4 C 6 9.4 6 5 5.2 1 Z" fill={g.base} {...s} strokeWidth={CONTOUR} />
      <path d="M -5.2 1 C -5.8 5 -5.6 9.4 -3.6 11.4 C -2.4 12.2 -1.4 12.6 -0.6 12.6 L -0.6 1 Z" fill={sh} />
      <path d="M -5.2 1 C -5.8 5 -5.6 9.4 -3.6 11.4 C -2.4 12.2 -1.4 12.6 -0.6 12.6 L -0.6 1 Z" fill={HT} opacity={htOp} />
      <path d="M -4.8 5.6 C -2 4.6 2 4.6 5 5.6 L 5 8.6 C 2 7.8 -2 7.8 -5 8.6 Z" fill={g.knuckle} {...s} strokeWidth={DETAIL} />
      <path d="M -5 3 C -7.4 5 -7 8.6 -4.4 9.6" fill={g.base} {...s} strokeWidth={DETAIL} />
      {/* v4: four finger rolls under the knuckle bar, lit edge on the armour */}
      <path d={type === 'fist' ? 'M -2.5 8.2 L -2.2 12 M 0.1 8 L 0.2 12.6 M 2.7 8.2 L 2.5 12.1' : 'M -2.5 8.2 L -2.2 12 M 0.1 8 L 0.2 12.4'} stroke={INK} strokeWidth={DETAIL} />
      <path d="M -3.8 5.8 C -1.6 5.1 1.8 5.1 4 5.8" fill="none" stroke={rim} strokeWidth={0.45} opacity={0.85} />
      <line x1={4.6} y1={2} x2={4.8} y2={9} stroke={rim} strokeWidth={0.8} />
    </g>
  );
};
