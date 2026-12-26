import React from 'react';
import {INK} from '../../../../components/moto/ink';

/** The yellow Kolkata taxi seen from the FRONT, 168 wide, 160 high. cm, origin at the middle of the ground contact. No lettering, blank plate and roof light. */
const O = {stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
export const TaxiFront: React.FC<{paint?: string; lamps?: boolean}> = ({paint = '#F2C014', lamps}) => (
  <g>
    <ellipse cx={0} cy={2} rx={104} ry={16} fill="#0B0D10" opacity={0.3} />
    {[-1, 1].map((s) => <rect key={s} x={s < 0 ? -78 : 54} y={-34} width={24} height={34} rx={7} fill="#17191C" {...O} />)}
    {/* cabin: a high round roof, windscreen in two panes of sky */}
    <path d="M -72 -90 C -68 -118 -62 -138 -52 -146 C -34 -155 34 -155 52 -146 C 62 -138 68 -118 72 -90 Z" fill={paint} {...O} />
    <path d="M -61 -94 C -58 -116 -54 -130 -47 -136 C -30 -143 30 -143 47 -136 C 54 -130 58 -116 61 -94 Z" fill="#24384C" {...O} />
    <path d="M -50 -98 C -48 -114 -45 -126 -40 -132 L -14 -136 L -26 -98 Z" fill="#FFFFFF" opacity={0.16} />
    <path d="M -34 -96 L -8 -118 M 14 -96 L 40 -118" stroke={INK} strokeWidth={1.6} strokeLinecap="round" />
    <rect x={-15} y={-163} width={30} height={12} rx={3} fill="#F7F3DE" {...O} strokeWidth={1.6} />
    {/* the wings stand proud of the bonnet and carry the round lamps */}
    <path d="M -84 -22 L -85 -62 C -84 -82 -74 -94 -56 -95 L 56 -95 C 74 -94 84 -82 85 -62 L 84 -22 Z" fill={paint} {...O} />
    <path d="M -42 -40 C -46 -78 -36 -98 0 -99 C 36 -98 46 -78 42 -40 Z" fill="#FFD23A" {...O} strokeWidth={1.8} />
    <path d="M 0 -97 V -72" stroke="#C99A0C" strokeWidth={2.4} strokeLinecap="round" />
    <path d="M -84 -22 L -85 -46 L 85 -46 L 84 -22 Z" fill="#000" opacity={0.1} />
    {/* wide low grille */}
    <path d="M -36 -66 C -20 -70 20 -70 36 -66 L 40 -42 L -40 -42 Z" fill="#1D2126" {...O} strokeWidth={1.8} />
    <path d="M -37 -61 C -20 -64 20 -64 37 -61 M -38 -55 C -20 -57 20 -57 38 -55 M -39 -49 H 39" stroke="#C9D0D6" strokeWidth={2.2} fill="none" />
    {[-1, 1].map((s) => (
      <g key={s}>
        {lamps ? <circle cx={s * 62} cy={-68} r={26} fill="#FFF3C4" opacity={0.35} /> : null}
        <circle cx={s * 62} cy={-68} r={14} fill="#C9D0D6" {...O} /><circle cx={s * 62} cy={-68} r={10.4} fill={lamps ? '#FFF7D6' : '#E9EEF0'} /><path d={`M ${s * 62 - 6} -72 Q ${s * 62} -78 ${s * 62 + 6} -72`} fill="none" stroke="#FFFFFF" strokeWidth={2} />
        <circle cx={s * 62} cy={-46} r={4.6} fill="#F0A21C" {...O} strokeWidth={1.4} />
        <path d={`M ${s * 70} -104 L ${s * 88} -110 L ${s * 88} -98 L ${s * 72} -96 Z`} fill="#1D2126" {...O} strokeWidth={1.6} />
      </g>
    ))}
    <path d="M -88 -36 C -40 -40 40 -40 88 -36 L 87 -25 C 40 -28 -40 -28 -87 -25 Z" fill="#C9D0D6" {...O} />
    <rect x={-25} y={-30} width={50} height={14} rx={2} fill="#F4F4F0" {...O} strokeWidth={1.6} />
  </g>
);
