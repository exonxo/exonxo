import React from 'react';
import {Anchor, CONTOUR, Contact, DETAIL, HAIR, P9, S, Stitches, shade, tint} from './style';

/**
 * Microfibre cleaning cloth (about 30 cm square).
 *  'folded'  folded in four, a neat pad: origin = centre of the pad
 *  'wiping'  bunched up flat under a palm: origin = centre (put the palm on it)
 *  'hanging' pinched at one corner, draping down: origin = the pinch point
 * `frame` gives the hanging cloth a small sway and the wiping cloth a tiny squash; omit for a still.
 */
export const CleaningCloth: React.FC<{state?: 'folded' | 'wiping' | 'hanging'; color?: string; edge?: string; frame?: number; shadow?: boolean}> = ({state = 'folded', color = P9.cloth, edge = P9.clothEdge, frame = 0, shadow = false}) => {
  const sh = shade(color, 0.32);
  const lit = tint(color, 0.35);
  // terry pile: a sparse field of short flecks, fixed positions
  const pile = (pts: [number, number][], o = 0.32) => pts.map(([x, y], i) => <path key={i} d={`M ${x} ${y} l 0.7 0.25`} stroke={sh} strokeWidth={0.34} opacity={o} strokeLinecap="round" />);
  if (state === 'wiping') {
    const q = Math.sin(frame * 0.6) * 0.25;
    return (
      <g {...S}>
        <path d={`M -7.4 -1.2 C -8 -3.6 -5 -5.2 -2.2 -4.6 C -0.6 -6 2.6 -5.8 3.8 -4.4 C 6.4 -5 8.6 -3.2 7.6 -1 C 9.2 0.4 8.4 3.2 6 3.4 C 4.8 5.2 1.4 5.2 0.2 4 C -2 5.4 -5.4 4.8 -5.8 3 C -8.4 2.8 -9 0.2 -7.4 ${-1.2 + q} Z`} fill={color} strokeWidth={CONTOUR} />
        <path d="M -7.4 -1.2 C -9 0.2 -8.4 2.8 -5.8 3 C -5.4 4.8 -2 5.4 0.2 4 C -1.6 3 -3.4 1.4 -4 -0.6 C -5 -1.4 -6.4 -1.6 -7.4 -1.2 Z" fill={sh} stroke="none" opacity={0.8} />
        {/* creases running in to where the palm presses */}
        <path d="M -5.6 -2.6 C -3.6 -1.8 -2.4 -0.8 -1.4 0.4 M 5.6 -2.8 C 3.8 -1.8 2.6 -0.8 1.8 0.4 M 4.6 2.6 C 3.2 1.8 2.2 1.2 1.4 0.8 M -3.8 3 C -2.8 2.2 -2 1.6 -1.2 1.2 M 0.4 -4.6 C 0.4 -3 0.3 -1.8 0.2 -0.8" fill="none" strokeWidth={DETAIL} opacity={0.6} />
        <Stitches d="M -6.6 -1.4 C -7 -3.2 -4.8 -4.4 -2.4 -3.8 M 4 -3.6 C 6 -4 7.6 -2.8 6.8 -1.2 M 5.6 2.6 C 4.4 4 1.8 4.2 0.6 3.2" color={edge} w={0.5} dash="0.9 0.7" />
        <path d="M 3.4 -4 C 5.6 -4.4 7.6 -3.2 7 -1.4" fill="none" stroke={lit} strokeWidth={0.6} />
        {pile([[-3, -3], [2, -2.6], [5, 0.6], [-5, 0.8], [2.6, 3], [-1.4, 2.4]])}
      </g>
    );
  }
  if (state === 'hanging') {
    const sw = Math.sin(frame * 0.11) * 0.9;
    const sw2 = Math.sin(frame * 0.11 - 0.8) * 1.3;
    return (
      <g {...S}>
        {shadow && <Contact w={14} y={28} />}
        {/* a square held by one corner: the two side corners droop, the far corner hangs lowest */}
        {(() => {
          const L = [-8.8 + sw, 12.6];
          const R = [8.2 + sw, 13.4];
          const B = [-0.4 + sw2, 27.6];
          const outline = `M 0 0 C -2.8 2.6 -6.6 7.4 ${L[0]} ${L[1]} C ${L[0] + 0.5} ${L[1] + 2.2} ${L[0] + 2} ${L[1] + 4} ${L[0] + 2.8} ${L[1] + 5.2} C -3.6 21.6 -1.8 24.6 ${B[0]} ${B[1]} C ${B[0] + 2} 24.4 4 21.4 ${R[0] - 2.4} ${R[1] + 4.8} C ${R[0] - 1.2} ${R[1] + 3.4} ${R[0] + 0.1} ${R[1] + 1.8} ${R[0]} ${R[1]} C 6.2 8 2.8 3 0 0 Z`;
          return (
            <g>
              <path d={outline} fill={color} strokeWidth={CONTOUR} />
              {/* the half that turns away from the light */}
              <path d={`M 0 0 C 0.8 8 ${0.6 + sw} 18 ${B[0]} ${B[1]} C ${B[0] + 2} 24.4 4 21.4 ${R[0] - 2.4} ${R[1] + 4.8} C ${R[0] - 1.2} ${R[1] + 3.4} ${R[0] + 0.1} ${R[1] + 1.8} ${R[0]} ${R[1]} C 6.2 8 2.8 3 0 0 Z`} fill={sh} stroke="none" opacity={0.75} />
              {/* drape folds fanning from the pinch */}
              <path d={`M -0.4 1.6 C -2.2 7 ${-4.6 + sw} 13 ${-4.8 + sw} 18 M 0.2 2 C 0.6 9 ${0.4 + sw} 18 ${B[0] + 0.2} ${B[1] - 2.2} M 0.9 1.8 C 2.6 6.6 ${4.6 + sw} 12 ${4.6 + sw} 17.6`} fill="none" strokeWidth={DETAIL} opacity={0.6} />
              <path d={`M -1.2 2.6 C -3.4 6 -5.8 9.6 ${L[0] + 1.6} ${L[1] + 0.6}`} fill="none" stroke={lit} strokeWidth={0.6} opacity={0.9} />
              {/* stitched hem on the two lower edges */}
              <Stitches d={`M ${L[0] + 1} ${L[1] + 1} C ${L[0] + 1.4} ${L[1] + 2.6} ${L[0] + 2.6} ${L[1] + 4.2} ${L[0] + 3.4} ${L[1] + 5} C -3 21 -1.4 23.8 ${B[0]} ${B[1] - 1.5}`} color={edge} w={0.55} dash="0.9 0.7" />
              <Stitches d={`M ${B[0] + 0.3} ${B[1] - 1.5} C ${B[0] + 2} 23.6 3.6 20.8 ${R[0] - 3} ${R[1] + 4.4} C ${R[0] - 1.8} ${R[1] + 3.2} ${R[0] - 0.8} ${R[1] + 2} ${R[0] - 0.8} ${R[1] + 0.8}`} color={edge} w={0.55} dash="0.9 0.7" />
              {/* blank care tag on the side corner */}
              <path d={`M ${R[0] - 0.2} ${R[1] + 1.4} l 2.3 1.1 l -0.8 1.8 l -2.3 -1.1 Z`} fill="#F7F5EF" strokeWidth={0.35} />
              {pile([[-3.6, 9], [-1.6, 14], [-4.4 + sw, 16.6], [-2.4, 20.6], [-1, 6]])}
            </g>
          );
        })()}
      </g>
    );
  }
  // folded in four
  const top = 'M -7.2 -5 C -4 -5.7 4 -5.7 7 -5.2 C 7.7 -2 7.7 2 7.3 4.5 C 4 5.3 -4 5.5 -7.4 4.8 C -8 2 -7.9 -2 -7.2 -5 Z';
  return (
    <g {...S}>
      {shadow && <Contact w={18} y={7.2} />}
      {/* the layers under the top one, showing at the near and lit edges */}
      <path d={top} fill={sh} strokeWidth={CONTOUR} transform="translate(0.9 2.1)" />
      <path d={top} fill={shade(color, 0.16)} strokeWidth={DETAIL} transform="translate(0.45 1.05)" />
      <path d={top} fill={color} strokeWidth={CONTOUR} />
      <path d="M -7.2 -5 C -7.9 -2 -8 2 -7.4 4.8 C -5.6 5.2 -3.8 5.3 -2 5.3 C -3.4 2 -3.8 -2 -3.2 -5.5 C -4.8 -5.4 -6.2 -5.2 -7.2 -5 Z" fill={sh} stroke="none" opacity={0.55} />
      {/* overlocked edge */}
      <Stitches d="M -6.5 -4.2 C -3.6 -4.9 3.6 -4.9 6.3 -4.4 C 6.9 -1.8 6.9 1.6 6.6 3.8 C 3.6 4.5 -3.6 4.7 -6.6 4.1 C -7.1 1.8 -7.1 -1.8 -6.5 -4.2 Z" color={edge} w={0.55} dash="0.9 0.7" />
      {/* the fold */}
      <path d="M -7.3 4.3 C -4 5 4 4.8 7.3 4" fill="none" stroke={lit} strokeWidth={0.5} opacity={0.9} />
      <path d="M 6.4 -4.6 C 7 -2 7 1.6 6.7 3.6" fill="none" stroke={lit} strokeWidth={0.6} />
      {pile([[-4, -2.6], [-1, -3], [2.4, -2.4], [4.6, -0.4], [-5, 0.4], [-2, 0.2], [1.2, 0.8], [3.8, 2.4], [-3.6, 2.8], [-0.4, 3]])}
      {/* blank care tag at the corner */}
      <path d="M 6.9 3.2 l 2.6 0.5 l -0.3 1.9 l -2.6 -0.5 Z" fill="#F7F5EF" strokeWidth={0.35} />
      <path d="M 7.5 4 l 1.4 0.3" stroke={P9.steelDark} strokeWidth={HAIR} />
    </g>
  );
};

/**
 * Trigger spray bottle (about 23 cm), nozzle pointing to +x. No brand: the label is a droplet and two bars.
 * anchor 'base' = bottom centre; 'grip' = the neck, where a fist closes with a finger on the trigger.
 * `spray` 0..1 draws a puff of mist leaving the nozzle (drive it from the shot).
 */
export const SprayBottle: React.FC<{anchor?: Anchor; spray?: number; liquid?: string; shadow?: boolean}> = ({anchor = 'base', spray = 0, liquid = P9.sprayLiquid, shadow = false}) => {
  const k = Math.max(0, Math.min(1, spray));
  return (
    <g {...S} transform={anchor === 'grip' ? 'translate(0 15.4)' : undefined}>
      {shadow && <Contact w={11} />}
      {/* bottle */}
      <path d="M -3.8 -1 C -3.8 -0.2 -3.2 0 -2.6 0 L 2.6 0 C 3.2 0 3.8 -0.2 3.8 -1 L 3.8 -11.6 C 3.8 -13.6 1.7 -14 1.5 -16 L -1.5 -16 C -1.7 -14 -3.8 -13.6 -3.8 -11.6 Z" fill={P9.sprayBottle} strokeWidth={CONTOUR} />
      {/* liquid, with the dip tube */}
      <path d="M -3.3 -9 L 3.3 -9 L 3.3 -1.2 C 3.3 -0.7 3 -0.5 2.5 -0.5 L -2.5 -0.5 C -3 -0.5 -3.3 -0.7 -3.3 -1.2 Z" fill={liquid} stroke="none" opacity={0.9} />
      <path d="M -3.3 -9 L 3.3 -9" stroke={tint(liquid, 0.55)} strokeWidth={0.5} />
      <path d="M 0.2 -16 L -0.6 -1.6" stroke="#FFFFFF" strokeWidth={0.5} opacity={0.7} />
      <path d="M -3.8 -11.6 L -3.8 -1 C -3.8 -0.2 -3.2 0 -2.6 0 L -1.6 0 L -1.6 -13.6 C -2.8 -13 -3.8 -12.6 -3.8 -11.6 Z" fill={shade(P9.sprayBottle, 0.4)} stroke="none" opacity={0.45} />
      {/* label: a droplet and two bars, nothing to read */}
      <rect x={-2.9} y={-8} width={5.8} height={5.4} rx={0.5} fill="#FFFFFF" strokeWidth={DETAIL} />
      <path d="M -1.2 -6.9 C -0.4 -5.9 -0.2 -5.3 -0.2 -4.8 C -0.2 -4.1 -0.7 -3.7 -1.2 -3.7 C -1.7 -3.7 -2.2 -4.1 -2.2 -4.8 C -2.2 -5.3 -2 -5.9 -1.2 -6.9 Z" fill={liquid} stroke="none" />
      <path d="M 0.5 -6.2 L 2.2 -6.2 M 0.5 -4.8 L 1.8 -4.8" stroke={P9.steelDark} strokeWidth={0.6} />
      <path d="M 3 -11 L 3 -1.4" stroke="#FFFFFF" strokeWidth={0.6} opacity={0.85} />
      {/* collar */}
      <rect x={-2.1} y={-17.4} width={4.2} height={2} rx={0.4} fill={P9.sprayHead} strokeWidth={DETAIL} />
      <path d="M -1.3 -17.4 L -1.3 -15.4 M 0 -17.4 L 0 -15.4 M 1.3 -17.4 L 1.3 -15.4" stroke={P9.steelDark} strokeWidth={HAIR} />
      {/* trigger */}
      <path d="M 2 -18.6 C 4.6 -18.4 5.6 -16.4 5.4 -13.6 L 4.2 -13.4 C 4.2 -15.4 3.6 -16.6 1.8 -16.8 Z" fill={P9.sprayTrigger} strokeWidth={DETAIL} />
      <path d="M 4.9 -16.8 C 5.2 -15.8 5.2 -14.8 5.1 -14" fill="none" stroke={tint(P9.sprayTrigger, 0.5)} strokeWidth={0.35} />
      {/* head and nozzle */}
      <path d="M -3 -17.4 C -3.4 -20.4 -2 -22.6 1 -22.8 L 5.6 -22.6 L 5.6 -20 L 2.6 -19.6 C 2.4 -18.6 2.2 -18 2 -17.4 Z" fill={P9.sprayHead} strokeWidth={CONTOUR} />
      <path d="M -3 -17.4 C -3.4 -20.4 -2 -22.6 1 -22.8 L 1.6 -22.8 C -0.8 -22 -1.6 -20 -1.4 -17.4 Z" fill={shade(P9.sprayHead, 0.3)} stroke="none" opacity={0.6} />
      <rect x={5.4} y={-22.9} width={1.7} height={3.2} rx={0.4} fill={P9.sprayTrigger} strokeWidth={DETAIL} />
      <path d="M -0.6 -22.2 L 4.8 -22" stroke="#FFFFFF" strokeWidth={0.5} opacity={0.9} />
      {k > 0 && (
        <g stroke="none" opacity={Math.sin(Math.PI * Math.min(1, k)) * 0.9 + 0.1 * (1 - k)}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const a = (i - 3) * 0.16;
            const r = 4 + k * (9 + (i % 3) * 3);
            return <circle key={i} cx={7.4 + Math.cos(a) * r} cy={-21.3 + Math.sin(a) * r} r={0.5 + k * (0.9 + (i % 2) * 0.5)} fill="#FFFFFF" opacity={0.75 - k * 0.45} />;
          })}
          <path d={`M 7.2 -21.3 L ${9 + k * 10} ${-24 - k * 3} L ${9 + k * 10} ${-18.6 + k * 3} Z`} fill="#FFFFFF" opacity={0.2 * (1 - k)} />
        </g>
      )}
    </g>
  );
};
