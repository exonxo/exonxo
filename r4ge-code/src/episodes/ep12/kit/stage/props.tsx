import React from 'react';

/** Checkpoint furniture, cm units, base at 0,0. No lettering, no crest anywhere. */
const INK = '#3A3531';
const Soft: React.FC<{rx: number; x?: number; o?: number}> = ({rx, x = -6, o = 0.24}) => <><ellipse cx={x} cy={1} rx={rx} ry={rx * 0.075} fill="#1E1812" opacity={o * 0.55} /><ellipse cx={x * 0.4} cy={0.6} rx={rx * 0.86} ry={rx * 0.045} fill="#1E1812" opacity={o} /></>;

/** a steel barricade on small wheels: yellow frame, red-and-white panel */
export const Barricade: React.FC<{w?: number; id: string}> = ({w = 184, id}) => {
  const h = 116, x0 = -w / 2, n = 7;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <Soft rx={w * 0.56} />
      <defs><clipPath id={`${id}-p`}><rect x={x0 + 8} y={-h + 9} width={w - 16} height={34} /></clipPath></defs>
      {/* feet and wheels */}
      {[x0 + 8, -x0 - 8].map((x) => (
        <g key={x}><path d={`M ${x} -20 L ${x - 16} -5 M ${x} -20 L ${x + 16} -5`} stroke="#B98A2E" strokeWidth={5} /><circle cx={x - 16} cy={-4.4} r={4.4} fill="#4A4642" /><circle cx={x + 16} cy={-4.4} r={4.4} fill="#4A4642" /></g>
      ))}
      <rect x={x0} y={-h} width={w} height={h - 16} rx={6} fill="none" stroke="#C99A38" strokeWidth={6.6} />
      <rect x={x0} y={-h} width={w} height={h - 16} rx={6} fill="none" stroke="#EFC65F" strokeWidth={4.2} />
      <path d={Array.from({length: 8}, (_, i) => `M ${x0 + ((i + 1) * w) / 9} -72 V -17`).join(' ')} stroke="#E3B850" strokeWidth={3} />
      <path d={`M ${x0} -44 H ${-x0}`} stroke="#E3B850" strokeWidth={3.4} />
      <rect x={x0 + 8} y={-h + 9} width={w - 16} height={34} fill="#FAF4E9" />
      <g clipPath={`url(#${id}-p)`}>
        {Array.from({length: n + 2}, (_, i) => { const s = (w - 16) / n, x = x0 + 8 + (i - 1) * s; return <path key={i} d={`M ${x} ${-h + 43} l 14 -34 h ${s * 0.5} l -14 34 Z`} fill="#DD7F70" />; })}
      </g>
      <rect x={x0 + 8} y={-h + 9} width={w - 16} height={34} fill="none" stroke="#B79C74" strokeWidth={1.4} />
      <rect x={x0 + 8} y={-h + 36} width={w - 16} height={7} fill="#5B4630" opacity={0.12} />
    </g>
  );
};

export const Cone: React.FC = () => (
  <g strokeLinejoin="round">
    <Soft rx={27} x={-5} o={0.3} />
    <path d="M -23 0 L -20 -7 L 20 -7 L 23 0 Z" fill="#D9622F" stroke={INK} strokeWidth={1.4} />
    <path d="M -15 -7 L -4.4 -70 Q 0 -73 4.4 -70 L 15 -7 Z" fill="#EE7A3E" stroke={INK} strokeWidth={1.4} />
    <path d="M -12.1 -24 L -9.4 -40 L 9.4 -40 L 12.1 -24 Z M -7.9 -49 L -6.2 -59 L 6.2 -59 L 7.9 -49 Z" fill="#FBF6EC" />
    <path d="M -14 -8 L -4 -69 L -0.6 -70 L -5 -8 Z" fill="#7A2F12" opacity={0.16} />
    <path d="M 6 -62 L 11.6 -14" stroke="#FFFFFF" strokeWidth={1.8} opacity={0.5} strokeLinecap="round" />
  </g>
);

/** folding table with a clipboard, a pen, a steel water flask and a pad of blank slips */
export const Table: React.FC = () => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <Soft rx={66} />
    <path d="M -44 -74 L 30 -2 M 30 -74 L -44 -2" stroke="#8A9399" strokeWidth={4} />
    <path d="M -34 -74 L 42 -2 M 42 -74 L -34 -2" stroke="#6C757B" strokeWidth={3} opacity={0.7} />
    <path d="M -58 -80 L 56 -80 L 62 -73 L -64 -73 Z" fill="#E7DFD0" />
    <rect x={-64} y={-73} width={126} height={5} rx={1.4} fill="#A89A82" />
    <g transform="translate(-10 -80)"><path d="M -25 0 L -20 -6 L 18 -6 L 23 0 Z" fill="#9A7148" /><path d="M -20 -1 L -16.6 -5.4 L 15 -5.4 L 18.6 -1 Z" fill="#FFFFFF" /><path d="M -13 -3.2 H 12" stroke="#B4BBC0" strokeWidth={0.9} /><rect x={-4} y={-7.6} width={7} height={2.4} rx={1} fill="#7E878D" /></g>
    <path d="M 20 -81.4 L 36 -82.4" stroke="#3E6EA8" strokeWidth={1.8} />
    <g transform="translate(44 -80)"><rect x={-5.4} y={-21} width={10.8} height={21} rx={3} fill="#B9C6CC" /><rect x={-4} y={-25.4} width={8} height={5} rx={1.6} fill="#5F6D74" /><rect x={1.4} y={-19} width={2} height={16} rx={1} fill="#FFFFFF" opacity={0.7} /></g>
    <g transform="translate(-46 -80)"><rect x={-8} y={-5} width={16} height={5} fill="#F4ECDB" /><path d="M -8 -2.6 h 16" stroke="#C5B99E" strokeWidth={0.8} /></g>
  </g>
);

/** the big shade umbrella: eight plain panels, pole in a weighted foot. `sway` in degrees */
export const Umbrella: React.FC<{sway?: number}> = ({sway = 0}) => {
  const R = 118, top = -262, rim = -208, pts = [-1, -0.72, -0.36, 0, 0.36, 0.72, 1].map((t) => t * R);
  return (
    <g strokeLinejoin="round">
      <Soft rx={26} />
      <path d="M -20 0 L -15 -9 L 15 -9 L 20 0 Z" fill="#A9A294" />
      <g transform={`rotate(${sway.toFixed(3)} 0 -8)`}>
        <rect x={-2.4} y={top} width={4.8} height={-top - 6} fill="#C9CFD2" /><rect x={-2.4} y={top} width={1.8} height={-top - 6} fill="#7E888D" />
        <path d={`M ${-R + 8} ${rim + 5} Q 0 ${rim - 16} ${R - 8} ${rim + 5} L 0 ${rim - 26} Z`} fill="#57808F" opacity={0.75} />
        {pts.slice(0, -1).map((x, i) => {
          const x2 = pts[i + 1], sag = rim + 8 - 2 * Math.abs((x + x2) / 2 / R);
          return <path key={i} d={`M 0 ${top} Q ${x * 0.8} ${top + 8} ${x} ${rim + Math.abs(x / R) * 3} Q ${(x + x2) / 2} ${sag - 14} ${x2} ${rim + Math.abs(x2 / R) * 3} Q ${x2 * 0.8} ${top + 8} 0 ${top} Z`} fill={i % 2 ? '#F6EFDF' : '#8FB9C6'} />;
        })}
        <path d={`M 0 ${top} Q ${-R * 0.8} ${top + 8} ${-R} ${rim + 3} Q ${-R * 0.86} ${rim - 9} ${-R * 0.72} ${rim + 2} Q ${-R * 0.5} ${top + 14} 0 ${top} Z`} fill="#2E4A55" opacity={0.14} />
        <path d={`M 4 ${top + 3} Q ${R * 0.66} ${top + 10} ${R * 0.9} ${rim - 14}`} stroke="#FFFFFF" strokeWidth={3} fill="none" opacity={0.55} strokeLinecap="round" />
        <circle cx={0} cy={top - 2} r={3.6} fill="#7E888D" />
      </g>
    </g>
  );
};
/** the strut and foot of a side stand, on the far side of a parked bike */
export const SideStand: React.FC<{x?: number}> = ({x = 48}) => <path d={`M ${x + 8} -26 L ${x} -1.4 M ${x - 5} -1 H ${x + 5}`} stroke="#26262A" strokeWidth={3.4} strokeLinecap="round" fill="none" />;
