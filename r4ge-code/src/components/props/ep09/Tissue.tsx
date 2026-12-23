import React from 'react';
import {Anchor, CONTOUR, Contact, DETAIL, HAIR, P9, S, shade, tint} from './style';

/**
 * Pocket pack of tissues (about 10.5 × 5.5 cm), soft printed wrap with a resealable flap, one tissue
 * showing. The print is dots and a leaf: nothing to read. Origin: 'grip' = centre, 'base' = bottom edge.
 */
export const TissuePack: React.FC<{anchor?: Anchor; open?: boolean; shadow?: boolean}> = ({anchor = 'grip', open = true, shadow = false}) => (
  <g {...S} transform={anchor === 'base' ? 'translate(0 -3.1)' : undefined}>
    {shadow && <Contact w={12} y={3.3} />}
    {/* wrap with crimped ends */}
    <path d="M -5.6 -2.6 l 0.5 -0.5 l 0.5 0.5 l 0.5 -0.5 L 4.1 -3.1 l 0.5 0.5 l 0.5 -0.5 l 0.5 0.5 C 6 -1 6 1 5.6 2.6 l -0.5 0.5 l -0.5 -0.5 l -0.5 0.5 L -4.1 3.1 l -0.5 -0.5 l -0.5 0.5 l -0.5 -0.5 C -6 1 -6 -1 -5.6 -2.6 Z" fill={P9.packWrap} strokeWidth={CONTOUR} />
    <path d="M -5.6 -2.6 C -6 -1 -6 1 -5.6 2.6 l 0.5 0.5 l 0.5 -0.5 l 0.5 0.5 L -2.6 3.1 C -3.4 1 -3.4 -1 -2.8 -3.1 L -4.1 -3.1 l -0.5 0.5 l -0.5 -0.5 Z" fill={P9.packWrapDark} stroke="none" opacity={0.6} />
    {/* print */}
    {[[-4.4, -1.6], [-4.2, 1.4], [4.5, -1.4], [4.3, 1.5], [-3, 0]].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={0.45} fill="#FFFFFF" stroke="none" opacity={0.8} />
    ))}
    <path d="M 3 0.4 C 3.6 -0.8 4.6 -0.8 4.6 0.2 C 4.2 1 3.6 1 3 0.4 Z" fill={P9.packWrapDark} stroke="none" />
    {/* the flap, peeled half open, and the tissue under it */}
    <path d="M -2.6 -1.7 L 2.6 -1.7 C 3.2 -1.7 3.2 1.7 2.6 1.7 L -2.6 1.7 C -3.2 1.7 -3.2 -1.7 -2.6 -1.7 Z" fill={P9.tissue} strokeWidth={DETAIL} />
    <path d="M -2.2 -0.6 C -1 -0.2 1 -0.2 2.2 -0.6 M -2.2 0.6 C -1 1 1 1 2.2 0.6" fill="none" stroke={P9.tissueShade} strokeWidth={HAIR} />
    {open ? (
      <g>
        <path d="M -2.9 -1.9 L 0.4 -1.9 C -0.4 -0.6 -0.4 0.6 0.4 1.9 L -2.9 1.9 C -3.5 1.9 -3.5 -1.9 -2.9 -1.9 Z" fill="#FFFFFF" strokeWidth={DETAIL} opacity={0.96} />
        <path d="M 0.4 -1.9 C 1.6 -2.6 2.4 -2.2 2.4 -1.2 C 1.4 -1.4 0.6 -0.8 0.1 0 C -0.2 -0.8 0 -1.4 0.4 -1.9 Z" fill={P9.packWrapDark} strokeWidth={DETAIL} />
      </g>
    ) : (
      <g>
        <path d="M -2.9 -1.9 L 2.9 -1.9 C 3.5 -1.9 3.5 1.9 2.9 1.9 L -2.9 1.9 C -3.5 1.9 -3.5 -1.9 -2.9 -1.9 Z" fill="#FFFFFF" strokeWidth={DETAIL} opacity={0.96} />
        <path d="M 2.6 -0.9 L 3.9 0 L 2.6 0.9 Z" fill={P9.packWrapDark} strokeWidth={0.3} />
      </g>
    )}
    <path d="M -4.6 -2.5 L 4.4 -2.5" stroke="#FFFFFF" strokeWidth={0.4} opacity={0.75} />
  </g>
);

/**
 * One paper napkin, folded. 'square' lies flat; 'held' droops from a pinch at the top (origin = the
 * pinch). Embossed border, one corner lifting.
 */
export const Napkin: React.FC<{state?: 'square' | 'held'; frame?: number; shadow?: boolean}> = ({state = 'square', frame = 0, shadow = false}) => {
  if (state === 'held') {
    const sw = Math.sin(frame * 0.13) * 0.7;
    return (
      <g {...S}>
        <path d={`M 0 0 C 3 1.4 5.6 4.6 ${6.4 + sw} 9 L ${1 + sw} 13.6 Z`} fill={P9.tissueShade} strokeWidth={CONTOUR} />
        <path d={`M 0 0 C -2.6 2 -5.2 5.4 ${-6 + sw} 9.4 L ${0.6 + sw} 14.4 L ${3.4 + sw} 11.6 C 2.8 7 1.8 3 0 0 Z`} fill={P9.tissue} strokeWidth={CONTOUR} />
        <path d={`M -0.6 2 C -1.6 5 ${-1.6 + sw} 9 ${0.2 + sw} 13`} fill="none" stroke={P9.tissueShade} strokeWidth={DETAIL} />
        <path d={`M ${-4.9 + sw} 9.2 L ${0.6 + sw} 13.3 L ${2.6 + sw} 11.3`} fill="none" stroke={P9.tissueShade} strokeWidth={HAIR} strokeDasharray="0.5 0.6" />
      </g>
    );
  }
  return (
    <g {...S}>
      {shadow && <Contact w={15} y={4.9} />}
      <path d="M -6.6 -3.6 L 6.2 -4.2 L 6.9 3.6 L -6 4.4 Z" fill={P9.tissueShade} strokeWidth={DETAIL} transform="translate(0.5 0.7)" />
      <path d="M -6.6 -3.6 L 6.2 -4.2 L 6.9 3.6 L -6 4.4 Z" fill={P9.tissue} strokeWidth={CONTOUR} />
      <path d="M -5.7 -2.9 L 5.4 -3.4 L 6 2.9 L -5.2 3.6 Z" fill="none" stroke={P9.tissueShade} strokeWidth={HAIR} strokeDasharray="0.5 0.6" />
      <path d="M -6.3 0.4 L 6.6 -0.3" stroke={P9.tissueShade} strokeWidth={DETAIL} opacity={0.8} />
      {/* lifted corner */}
      <path d="M 6.9 3.6 L 4.2 3.8 C 5 2.6 5.8 1.9 6.7 1.6 Z" fill="#FFFFFF" strokeWidth={DETAIL} />
    </g>
  );
};

/**
 * Full tissue box (about 23 × 12 × 9 cm) seen from the front and a little above, one tissue pulled up
 * through the slot. The print is waves and discs. Origin = centre of the base (front edge on the
 * ground). `pull` 0..1 = how far the tissue stands out; `frame` lets it tremble a little.
 * Two hands hold it 23 cm apart (see BOX_GRIP).
 */
export const TISSUE_BOX = {w: 23, h: 9, topH: 4.8} as const;
export const TissueBox: React.FC<{pull?: number; frame?: number; shadow?: boolean}> = ({pull = 1, frame = 0, shadow = false}) => {
  const k = Math.max(0, Math.min(1, pull));
  const sw = Math.sin(frame * 0.17) * 0.5 * k;
  const c = P9.boxCard;
  return (
    <g {...S}>
      {shadow && <Contact w={27} />}
      {/* front */}
      <rect x={-11.5} y={-9} width={23} height={9} rx={0.5} fill={c} strokeWidth={CONTOUR} />
      {/* print: two bands of waves and a row of discs */}
      <path d="M -11.5 -3.4 C -8 -5.6 -5 -1.4 -1.5 -3.4 C 2 -5.6 5 -1.4 8.5 -3.4 C 9.6 -4 10.6 -4.2 11.5 -4 L 11.5 0 L -11.5 0 Z" fill={P9.boxPrint} stroke="none" />
      <path d="M -11.5 -1.4 C -8 -3.2 -5 0 -1.5 -1.4 C 2 -3.2 5 0 8.5 -1.4 C 9.6 -1.9 10.6 -2 11.5 -1.9 L 11.5 0 L -11.5 0 Z" fill={shade(P9.boxPrint, 0.3)} stroke="none" />
      {[-8.6, -4.2, 0.2, 4.6, 9].map((x, i) => (
        <circle key={x} cx={x} cy={-6.7} r={i % 2 ? 0.9 : 1.2} fill={i % 2 ? P9.boxPrint : P9.boxPrint2} stroke="none" />
      ))}
      <path d="M -11.5 -9 L -7 -9 L -7 0 L -11.5 0 Z" fill="#000000" stroke="none" opacity={0.12} />
      <rect x={-11.5} y={-9} width={23} height={9} rx={0.5} fill="none" strokeWidth={CONTOUR} />
      {/* top, foreshortened */}
      <path d={`M -11.5 -9 L 11.5 -9 L 10 ${-9 - TISSUE_BOX.topH} L -10 ${-9 - TISSUE_BOX.topH} Z`} fill={tint(c, 0.4)} strokeWidth={CONTOUR} />
      <path d="M -9.4 -12.9 L 9.4 -12.9" stroke={P9.boxPrint2} strokeWidth={0.7} opacity={0.9} />
      {/* the slot with its plastic film */}
      <ellipse cx={0} cy={-11.2} rx={6.4} ry={1.35} fill="#6B6558" strokeWidth={DETAIL} />
      <ellipse cx={0} cy={-11.2} rx={5.6} ry={0.95} fill="#EDEBE4" stroke="none" opacity={0.55} />
      {/* the tissue standing out of it */}
      {k > 0 && (
        <g>
          <path d={`M -3.6 -11.1 C -4.6 ${-13 - 3 * k} ${-5.4 + sw} ${-15 - 6 * k} ${-3.4 + sw} ${-17 - 8 * k} C ${-2.4 + sw} ${-15.6 - 7 * k} ${-1.4 + sw} ${-16.4 - 8.6 * k} ${0.2 + sw} ${-18.4 - 9.6 * k} C ${1.2 + sw} ${-16.4 - 8 * k} ${2.6 + sw} ${-16.8 - 8 * k} ${4.4 + sw} ${-16.4 - 7 * k} C ${4.6 + sw * 0.6} ${-14 - 4 * k} 4.2 ${-12.6 - 2 * k} 3.6 -11.1 Z`} fill={P9.tissue} strokeWidth={CONTOUR} />
          <path d={`M -3.6 -11.1 C -4.6 ${-13 - 3 * k} ${-5.4 + sw} ${-15 - 6 * k} ${-3.4 + sw} ${-17 - 8 * k} C ${-2.6 + sw * 0.7} ${-14 - 5 * k} -2 ${-12.6 - 2 * k} -1.6 -11.1 Z`} fill={P9.tissueShade} stroke="none" opacity={0.7} />
          <path d={`M -0.2 -11.3 C 0 ${-13 - 3 * k} ${0.2 + sw * 0.6} ${-15 - 6 * k} ${0.2 + sw} ${-17.6 - 9 * k} M 1.8 -11.3 C 2.2 ${-13 - 3 * k} ${2.6 + sw * 0.6} ${-14.6 - 5 * k} ${2.8 + sw} ${-16 - 7 * k}`} fill="none" stroke={P9.tissueShade} strokeWidth={DETAIL} />
        </g>
      )}
      <path d="M 10.9 -8.4 L 10.9 -0.6" stroke="#FFFFFF" strokeWidth={0.4} opacity={0.6} />
    </g>
  );
};
