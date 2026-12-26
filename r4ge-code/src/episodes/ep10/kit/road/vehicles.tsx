import React from 'react';
import {Glow, INK} from '../../../../components/moto/ink';

/**
 * Other road users for Ep10's road scenes. All in cm, origin at the middle of the ground contact, up = −y.
 * No lettering, no badges, blank plates. Drawn flat, with a thin ink line, like the cast's bikes.
 */
const O = {stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const D = {stroke: INK, strokeWidth: 1.2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const, fill: 'none'};
const Shadow: React.FC<{w: number; d?: number}> = ({w, d = 16}) => <ellipse cx={0} cy={2} rx={w / 2} ry={d} fill="#0B0D10" opacity={0.3} />;

/** A hatchback seen from BEHIND, 172 wide, 150 high. */
export const CarRear: React.FC<{paint?: string; brake?: boolean}> = ({paint = '#E9ECEF', brake}) => {
  const dark = '#20242A';
  return (
    <g>
      <Shadow w={210} />
      {[-1, 1].map((s) => <rect key={s} x={s < 0 ? -86 : 58} y={-34} width={28} height={34} rx={7} fill="#17191C" {...O} />)}
      <path d="M -84 -24 C -88 -44 -88 -56 -84 -68 L -72 -116 C -68 -132 -56 -140 -40 -142 L 40 -142 C 56 -140 68 -132 72 -116 L 84 -68 C 88 -56 88 -44 84 -24 Z" fill={paint} {...O} />
      <path d="M -84 -24 C -88 -44 -88 -56 -84 -68 L 84 -68 C 88 -56 88 -44 84 -24 Z" fill="#000" opacity={0.08} />
      {/* rear window */}
      <path d="M -66 -78 L -60 -118 C -58 -128 -50 -133 -40 -133 L 40 -133 C 50 -133 58 -128 60 -118 L 66 -78 Z" fill="#2A3F55" {...O} />
      <path d="M -52 -86 L -48 -122 L -20 -126 L -28 -86 Z" fill="#FFFFFF" opacity={0.16} />
      <path d="M -6 -133 L 6 -133 L 4 -140 L -4 -140 Z" fill={brake ? '#FF5340' : '#8C1F19'} />
      {/* lamps, plate, bumper */}
      {[-1, 1].map((s) => (
        <g key={s}>
          {brake ? <Glow cx={s * 68} cy={-60} r={34} color="#FF3B2A" o={0.8} /> : null}
          <path d={`M ${s * 84} -70 L ${s * 54} -70 L ${s * 50} -52 L ${s * 85} -52 Z`} fill={brake ? '#FF4A38' : '#B3261E'} {...O} />
          <path d={`M ${s * 82} -57 L ${s * 62} -57`} stroke="#FFD9A0" strokeWidth={3} strokeLinecap="round" />
        </g>
      ))}
      <rect x={-27} y={-50} width={54} height={15} rx={2} fill="#F4F4F0" {...O} strokeWidth={1.6} />
      <path d="M -85 -34 L 85 -34 L 83 -20 C 60 -14 -60 -14 -83 -20 Z" fill={dark} {...O} />
      <path d="M -70 -66 L 70 -66" {...D} opacity={0.35} />
      {[-1, 1].map((s) => <path key={s} d={`M ${s * 84} -92 L ${s * 97} -94 L ${s * 97} -84 L ${s * 85} -84 Z`} fill={paint} {...O} strokeWidth={1.6} />)}
    </g>
  );
};

/** A state-style bus seen from the FRONT (oncoming), 250 wide, 318 high. Blank destination board. */
export const BusFront: React.FC<{paint?: string; band?: string; lights?: boolean}> = ({paint = '#EEF1F4', band = '#2D6CC0', lights = true}) => (
  <g>
    <Shadow w={300} d={22} />
    {[-1, 1].map((s) => <rect key={s} x={s < 0 ? -116 : 82} y={-46} width={34} height={46} rx={8} fill="#17191C" {...O} />)}
    <path d="M -125 -34 L -125 -292 C -125 -310 -112 -318 -96 -318 L 96 -318 C 112 -318 125 -310 125 -292 L 125 -34 Z" fill={paint} {...O} />
    <path d="M -125 -146 L 125 -146 L 125 -34 L -125 -34 Z" fill={band} />
    <path d="M -125 -146 L 125 -146" {...D} />
    {/* windscreen, split, with wipers */}
    <path d="M -108 -276 C -108 -284 -102 -288 -96 -288 L 96 -288 C 102 -288 108 -284 108 -276 L 110 -160 L -110 -160 Z" fill="#24384C" {...O} />
    <path d="M 0 -288 L 0 -160" {...D} />
    <path d="M -96 -276 L -40 -282 L -62 -168 L -104 -168 Z" fill="#FFFFFF" opacity={0.13} />
    <path d="M -70 -160 L -30 -206 M 30 -160 L 70 -206" {...D} strokeWidth={2} />
    <rect x={-84} y={-312} width={168} height={19} rx={3} fill="#F7F3DE" {...O} strokeWidth={1.4} />
    {/* grille, lamps, bumper */}
    <rect x={-50} y={-128} width={100} height={40} rx={4} fill="#1D2126" {...O} strokeWidth={1.6} />
    <path d="M -44 -118 H 44 M -44 -108 H 44 M -44 -98 H 44" stroke="#4A5058" strokeWidth={2.4} />
    {[-1, 1].map((s) => (
      <g key={s}>
        {lights ? <Glow cx={s * 88} cy={-106} r={60} color="#FFF3C4" o={0.7} /> : null}
        <circle cx={s * 88} cy={-106} r={17} fill={lights ? '#FFF7D6' : '#D9DEE2'} {...O} />
        <rect x={s < 0 ? -112 : 96} y={-80} width={16} height={9} rx={2} fill="#F0A21C" {...O} strokeWidth={1.2} />
        <path d={`M ${s * 125} -262 L ${s * 146} -268 L ${s * 146} -226 L ${s * 127} -228 Z`} fill="#1D2126" {...O} strokeWidth={1.6} />
      </g>
    ))}
    <path d="M -128 -66 L 128 -66 L 126 -40 L -126 -40 Z" fill="#2A2E34" {...O} />
    <rect x={-30} y={-62} width={60} height={17} rx={2} fill="#F4F4F0" {...O} strokeWidth={1.4} />
  </g>
);

/** A farm tractor seen from BEHIND, about 210 wide, 262 high, with its driver's back. */
export const TractorRear: React.FC<{frame?: number; paint?: string}> = ({frame = 0, paint = '#C8372D'}) => {
  const j = Math.sin(frame * 0.9) * 0.8;
  return (
    <g>
      <Shadow w={250} d={20} />
      {/* bonnet, exhaust stack and front seen between the wheels */}
      <path d="M -34 -182 L 34 -182 L 38 -112 L -38 -112 Z" fill={paint} {...O} />
      <path d="M -34 -182 L 34 -182 L 35 -170 L -35 -170 Z" fill="#000" opacity={0.14} />
      <rect x={20} y={-250 + j} width={8} height={74} rx={3} fill="#2B2E33" {...O} strokeWidth={1.4} />
      {/* axle housing, hitch */}
      <rect x={-60} y={-104} width={120} height={46} rx={8} fill="#3A3F46" {...O} />
      <rect x={-14} y={-64} width={28} height={30} rx={3} fill="#2A2E33" {...O} strokeWidth={1.6} />
      <path d="M -40 -44 L 40 -44" stroke="#22262B" strokeWidth={7} strokeLinecap="round" />
      {/* the two big rear wheels with chevron tread */}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 80} 0)`}>
          <rect x={-24} y={-152} width={48} height={152} rx={20} fill="#17191C" {...O} />
          {Array.from({length: 9}).map((_, i) => {
            const y = -140 + ((i * 17 + frame * 5) % 136);
            return <path key={i} d={`M ${-20 * s} ${y + 8} L 0 ${y} L ${20 * s} ${y - 6}`} stroke="#34383E" strokeWidth={5} fill="none" strokeLinecap="round" />;
          })}
          {/* mudguard */}
          <path d={`M ${-32} -112 C ${-32} -150 ${-22} -172 0 -174 C 22 -172 32 -150 32 -112 L 22 -112 C 22 -142 14 -158 0 -160 C -14 -158 -22 -142 -22 -112 Z`} fill={paint} {...O} />
          <rect x={s * 20 - 5} y={-128} width={10} height={12} rx={2} fill="#D33A2E" {...O} strokeWidth={1.2} />
        </g>
      ))}
      {/* roll bar and shade */}
      <path d="M -46 -112 L -42 -250 M 46 -112 L 42 -250" stroke={INK} strokeWidth={9} strokeLinecap="round" /><path d="M -46 -112 L -42 -250 M 46 -112 L 42 -250" stroke="#4A5058" strokeWidth={5} strokeLinecap="round" />
      <path d="M -64 -250 L 64 -250 L 58 -264 L -58 -264 Z" fill="#E7B23C" {...O} />
      {/* seat and driver, seen from behind */}
      <g transform={`translate(0 ${j})`}>
        <rect x={-26} y={-150} width={52} height={40} rx={9} fill="#1E2126" {...O} />
        <path d="M -27 -150 C -30 -176 -26 -196 -18 -204 L 18 -204 C 26 -196 30 -176 27 -150 Z" fill="#DCE4EA" {...O} />
        <path d="M -18 -204 C -10 -198 10 -198 18 -204" {...D} />
        <path d="M -27 -168 L -44 -150 M 27 -168 L 44 -150" stroke={INK} strokeWidth={13} strokeLinecap="round" /><path d="M -27 -168 L -44 -150 M 27 -168 L 44 -150" stroke="#DCE4EA" strokeWidth={9} strokeLinecap="round" />
        <rect x={-6} y={-212} width={12} height={10} fill="#9A6B45" {...O} strokeWidth={1.2} />
        <ellipse cx={0} cy={-224} rx={13} ry={14.5} fill="#1B1512" {...O} />
        <path d="M -14 -229 C -8 -241 8 -241 14 -229 C 6 -233 -6 -233 -14 -229 Z" fill="#E8E2D2" {...O} strokeWidth={1.2} />
      </g>
    </g>
  );
};

/** An auto-rickshaw in SIDE view, facing right, parked and empty. About 275 long, 178 high. Origin under its rear end. */
export const AutoSide: React.FC = () => (
  <g>
    <ellipse cx={135} cy={2} rx={150} ry={7} fill="#0B0D10" opacity={0.28} />
    {/* far rear wheel */}
    <circle cx={62} cy={-21} r={21} fill="#111316" />
    {/* body: lower tub, canvas hood */}
    <path d="M 8 -30 L 8 -98 C 10 -106 16 -110 24 -110 L 196 -110 L 232 -104 C 250 -98 262 -80 266 -58 L 268 -30 Z" fill="#E8C21E" {...O} />
    <path d="M 8 -30 L 268 -30 L 266 -50 L 8 -52 Z" fill="#1F7A3F" {...O} strokeWidth={1.6} />
    <path d="M 6 -98 C 6 -140 20 -170 52 -176 L 176 -178 C 200 -176 214 -160 222 -112 L 196 -110 L 24 -110 C 14 -110 8 -106 6 -98 Z" fill="#1D2024" {...O} />
    <path d="M 52 -176 L 176 -178 C 186 -177 194 -173 200 -166 L 36 -164 C 40 -170 45 -174 52 -176 Z" fill="#FFFFFF" opacity={0.1} />
    {/* openings: passengers' bench and the driver's */}
    <path d="M 30 -112 L 30 -150 C 34 -160 42 -164 52 -164 L 122 -164 L 122 -112 Z" fill="#3B4047" {...O} strokeWidth={1.6} />
    <path d="M 36 -112 L 36 -140 C 60 -144 96 -144 116 -140 L 116 -112 Z" fill="#7A2E28" {...O} strokeWidth={1.4} />
    <path d="M 132 -112 L 132 -164 L 180 -164 C 196 -160 204 -140 208 -112 Z" fill="#3B4047" {...O} strokeWidth={1.6} />
    <path d="M 140 -112 L 140 -136 C 150 -140 166 -140 174 -136 L 174 -112 Z" fill="#7A2E28" {...O} strokeWidth={1.4} />
    <path d="M 186 -128 L 204 -122 M 196 -125 L 198 -112" stroke={INK} strokeWidth={4} strokeLinecap="round" />
    {/* windscreen, lamp, mudguard */}
    <path d="M 214 -160 C 228 -150 238 -128 242 -106 L 232 -104 C 228 -124 222 -142 208 -158 Z" fill="#9CC4E4" {...O} strokeWidth={1.6} />
    <circle cx={262} cy={-74} r={8} fill="#F4F0DC" {...O} strokeWidth={1.6} />
    <path d="M 212 -30 C 212 -52 226 -62 240 -62 C 254 -62 268 -52 268 -30 Z" fill="#1D2024" {...O} strokeWidth={1.6} />
    <rect x={2} y={-74} width={8} height={18} rx={2} fill="#B3261E" {...O} strokeWidth={1.2} />
    {/* near wheels */}
    {[62, 240].map((x) => (
      <g key={x}>
        <circle cx={x} cy={-21} r={21} fill="#17191C" {...O} /><circle cx={x} cy={-21} r={11} fill="#8E949B" {...O} strokeWidth={1.4} /><circle cx={x} cy={-21} r={3} fill="#2A2D32" />
      </g>
    ))}
  </g>
);

const SKIN = '#A9774F';
/**
 * People at the road's edge, seen from BEHIND (they are looking at the stall, not at us): no faces are drawn anywhere
 * in this series. `kind`: a man in a shirt, a woman in a sari, a schoolchild with a bag. Origin between the feet.
 */
export const Villager: React.FC<{kind: 'man' | 'woman' | 'child'; tone?: string; frame?: number; seed?: number}> = ({kind, tone, frame = 0, seed = 0}) => {
  const sway = Math.sin(frame * 0.05 + seed) * 0.8;
  if (kind === 'child') {
    const shirt = tone ?? '#F3F1EA';
    return (
      <g transform={`rotate(${sway} 0 0)`}>
        <ellipse cx={0} cy={1} rx={26} ry={4} fill="#0B0D10" opacity={0.25} />
        <path d="M -12 -4 L -11 -52 L -2 -52 L -3 -4 Z M 12 -4 L 11 -52 L 2 -52 L 3 -4 Z" fill={SKIN} {...O} strokeWidth={1.6} />
        <path d="M -15 -2 L -2 -2 L -2 -9 L -13 -9 Z M 15 -2 L 2 -2 L 2 -9 L 13 -9 Z" fill="#22252A" {...O} strokeWidth={1.4} />
        <path d="M -17 -48 L 17 -48 L 15 -70 L -15 -70 Z" fill="#23427A" {...O} />
        <path d="M -17 -68 C -19 -86 -17 -100 -12 -106 L 12 -106 C 17 -100 19 -86 17 -68 Z" fill={shirt} {...O} />
        <path d="M -17 -98 L -24 -70 M 17 -98 L 24 -70" stroke={INK} strokeWidth={10} strokeLinecap="round" /><path d="M -17 -98 L -24 -70 M 17 -98 L 24 -70" stroke={SKIN} strokeWidth={6.4} strokeLinecap="round" />
        <rect x={-14} y={-104} width={28} height={36} rx={7} fill="#C8372D" {...O} />
        <path d="M -8 -90 H 8" {...D} /><rect x={-7} y={-84} width={14} height={10} rx={2} {...D} fill="#A82C24" />
        <rect x={-4} y={-112} width={8} height={8} fill={SKIN} {...O} strokeWidth={1.2} />
        <ellipse cx={0} cy={-122} rx={12.5} ry={13} fill="#17120F" {...O} />
      </g>
    );
  }
  if (kind === 'woman') {
    const sari = tone ?? '#C2456B';
    return (
      <g transform={`rotate(${sway} 0 0)`}>
        <ellipse cx={0} cy={1} rx={34} ry={5} fill="#0B0D10" opacity={0.25} />
        <path d="M -20 -2 C -24 -40 -22 -76 -17 -98 L 17 -98 C 22 -76 24 -40 21 -2 Z" fill={sari} {...O} />
        <path d="M -20 -10 L 21 -10" stroke="#F0C24A" strokeWidth={4} /><path d="M -8 -96 C -10 -60 -6 -30 -2 -4 M 8 -96 C 12 -60 10 -30 12 -4" {...D} opacity={0.4} />
        <path d="M -17 -96 C -20 -116 -18 -132 -12 -138 L 12 -138 C 18 -132 20 -116 17 -96 Z" fill="#7A2848" {...O} />
        {/* the sari's end over the left shoulder */}
        <path d="M -16 -136 C -4 -130 8 -118 16 -98 L 20 -66 C 8 -84 -6 -106 -19 -118 Z" fill={sari} {...O} strokeWidth={1.6} />
        <path d="M 18 -128 L 26 -92" stroke={INK} strokeWidth={10.4} strokeLinecap="round" /><path d="M 18 -128 L 26 -92" stroke={SKIN} strokeWidth={6.8} strokeLinecap="round" />
        <rect x={-4.5} y={-146} width={9} height={9} fill={SKIN} {...O} strokeWidth={1.2} />
        <ellipse cx={0} cy={-157} rx={12.5} ry={14} fill="#17120F" {...O} />
        <path d="M 0 -148 C 3 -132 2 -116 -1 -104" stroke={INK} strokeWidth={8} strokeLinecap="round" fill="none" /><path d="M 0 -148 C 3 -132 2 -116 -1 -104" stroke="#17120F" strokeWidth={5.4} strokeLinecap="round" fill="none" />
      </g>
    );
  }
  const shirt = tone ?? '#DDE6EE';
  return (
    <g transform={`rotate(${sway} 0 0)`}>
      <ellipse cx={0} cy={1} rx={34} ry={5} fill="#0B0D10" opacity={0.25} />
      <path d="M -17 -4 L -15 -88 L -1 -88 L -3 -4 Z M 17 -4 L 15 -88 L 1 -88 L 3 -4 Z" fill="#4A4F58" {...O} />
      <path d="M -20 -1 L -2 -1 L -2 -8 L -18 -8 Z M 20 -1 L 2 -1 L 2 -8 L 18 -8 Z" fill="#3A2A20" {...O} strokeWidth={1.4} />
      <path d="M -20 -84 C -23 -112 -22 -134 -16 -142 L 16 -142 C 22 -134 23 -112 20 -84 Z" fill={shirt} {...O} />
      <path d="M 0 -140 L 0 -86" {...D} opacity={0.3} />
      <path d="M -21 -134 L -28 -96 M 21 -134 L 28 -96" stroke={INK} strokeWidth={12} strokeLinecap="round" /><path d="M -21 -134 L -28 -96 M 21 -134 L 28 -96" stroke={shirt} strokeWidth={8.4} strokeLinecap="round" />
      <path d="M -28 -96 L -29 -84 M 28 -96 L 29 -84" stroke={INK} strokeWidth={9.6} strokeLinecap="round" /><path d="M -28 -96 L -29 -84 M 28 -96 L 29 -84" stroke={SKIN} strokeWidth={6} strokeLinecap="round" />
      <rect x={-5} y={-151} width={10} height={10} fill={SKIN} {...O} strokeWidth={1.2} />
      <ellipse cx={0} cy={-162} rx={13} ry={14.5} fill="#17120F" {...O} />
    </g>
  );
};

/** The roadside reference post for the gap count: a black-and-yellow hazard marker, 150 high. */
export const MarkerPost: React.FC<{glow?: number}> = ({glow = 0}) => (
  <g>
    <ellipse cx={0} cy={1} rx={30} ry={5} fill="#0B0D10" opacity={0.3} />
    {glow > 0 ? <Glow cx={0} cy={-80} r={150} color="#FFB81F" o={0.55 * glow} /> : null}
    <rect x={-6} y={-60} width={12} height={60} fill="#8B9199" {...O} strokeWidth={1.6} />
    <rect x={-20} y={-150} width={40} height={96} rx={4} fill="#F2C21A" {...O} />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M -20 ${-126 + i * 24} L 20 ${-150 + i * 24} L 20 ${-138 + i * 24} L -20 ${-114 + i * 24} Z`} fill="#17191C" />)}
    <rect x={-20} y={-150} width={40} height={96} rx={4} fill="none" {...O} />
  </g>
);

/** A plain green direction sign on two posts with one word on it (the only place name in the episode). 360 wide, 330 high. */
export const PlaceSign: React.FC<{children: React.ReactNode}> = ({children}) => (
  <g>
    <ellipse cx={0} cy={1} rx={150} ry={8} fill="#0B0D10" opacity={0.25} />
    {[-120, 120].map((x) => <rect key={x} x={x - 7} y={-230} width={14} height={230} fill="#9AA0A8" {...O} strokeWidth={1.6} />)}
    <rect x={-180} y={-330} width={360} height={130} rx={12} fill="#1F7A46" {...O} />
    <rect x={-170} y={-320} width={340} height={110} rx={8} fill="none" stroke="#F4F4F0" strokeWidth={5} />
    {children}
  </g>
);

/** An auto-rickshaw seen from BEHIND, parked and empty. 132 wide, 176 high. */
export const AutoRear: React.FC = () => (
  <g>
    <Shadow w={170} d={12} />
    {[-1, 1].map((s) => <rect key={s} x={s < 0 ? -64 : 48} y={-36} width={16} height={36} rx={6} fill="#17191C" {...O} />)}
    <path d="M -62 -24 L -64 -92 C -64 -100 -60 -104 -54 -104 L 54 -104 C 60 -104 64 -100 64 -92 L 62 -24 Z" fill="#E8C21E" {...O} />
    <path d="M -62 -24 L -63 -46 L 63 -46 L 62 -24 Z" fill="#1F7A3F" {...O} strokeWidth={1.6} />
    <path d="M -62 -100 C -62 -146 -52 -172 -34 -176 L 34 -176 C 52 -172 62 -146 62 -100 C 40 -106 -40 -106 -62 -100 Z" fill="#1D2024" {...O} />
    <rect x={-30} y={-154} width={60} height={30} rx={7} fill="#56606B" {...O} strokeWidth={1.6} />
    <path d="M -24 -150 L -8 -150 L -14 -128 L -26 -128 Z" fill="#FFFFFF" opacity={0.16} />
    {[-1, 1].map((s) => <rect key={s} x={s < 0 ? -58 : 46} y={-76} width={12} height={16} rx={3} fill="#B3261E" {...O} strokeWidth={1.2} />)}
    <rect x={-18} y={-72} width={36} height={12} rx={2} fill="#F4F4F0" {...O} strokeWidth={1.2} />
    <path d="M -66 -26 L 66 -26" stroke="#1D2024" strokeWidth={7} strokeLinecap="round" />
  </g>
);

/** A village house with a thatched roof, gable end towards us. About 460 wide, 330 high. */
export const Hut: React.FC<{wall?: string; seed?: number}> = ({wall = '#DDBE92', seed = 0}) => (
  <g>
    <ellipse cx={0} cy={2} rx={250} ry={14} fill="#0B0D10" opacity={0.2} />
    <rect x={-196} y={-200} width={392} height={200} fill={wall} {...O} />
    <rect x={-196} y={-36} width={392} height={36} fill="#8A5F3C" {...O} strokeWidth={1.6} />
    <rect x={-196} y={-200} width={392} height={44} fill="#000" opacity={0.12} />
    <rect x={seed % 2 ? -110 : 40} y={-150} width={70} height={114} fill="#3B2A1E" {...O} strokeWidth={1.6} />
    <rect x={seed % 2 ? 60 : -130} y={-140} width={64} height={50} fill="#2C3C46" {...O} strokeWidth={1.6} />
    <path d={`M ${seed % 2 ? 60 : -130} -115 h 64 M ${seed % 2 ? 92 : -98} -140 v 50`} {...D} />
    <path d="M -250 -186 L 0 -330 L 250 -186 L 232 -168 L 0 -296 L -232 -168 Z" fill="#B58E4A" {...O} />
    <path d="M -214 -176 L 0 -296 L 214 -176 L 196 -200 L -196 -200 Z" fill="#C9A45C" {...O} strokeWidth={1.6} />
    <path d="M -120 -232 L -150 -200 M -40 -274 L -70 -200 M 40 -274 L 70 -200 M 120 -232 L 150 -200" {...D} opacity={0.35} />
  </g>
);

/** A roadside tea-and-snacks stall under a tin roof: counter, jars, a bench. No lettering. About 440 wide, 260 high. */
export const Shop: React.FC<{cloth?: string}> = ({cloth = '#2F7F86'}) => (
  <g>
    <ellipse cx={0} cy={2} rx={240} ry={14} fill="#0B0D10" opacity={0.2} />
    <rect x={-180} y={-214} width={360} height={214} fill="#4A3A2E" {...O} />
    {[-178, 170].map((x) => <rect key={x} x={x} y={-214} width={10} height={214} fill="#9C7A4E" {...O} strokeWidth={1.4} />)}
    {/* shelves with jars and packets */}
    <path d="M -160 -160 H 160 M -160 -124 H 160" stroke="#8A6A46" strokeWidth={5} />
    {[-140, -108, -76, -44, -12, 20, 52, 84, 116].map((x, i) => <rect key={x} x={x} y={-158 + (i % 2) * 36 - 26} width={22} height={26} rx={4} fill={['#E8B54A', '#D8DDE0', '#C4472F', '#7FB069'][i % 4]} {...O} strokeWidth={1.2} />)}
    {[-150, -118, -86, 60, 92, 124].map((x, i) => <rect key={x} x={x} y={-204} width={18} height={26} rx={2} fill={['#F2C21A', '#E0483A', '#4C9BD8'][i % 3]} {...O} strokeWidth={1} />)}
    {/* counter with a kettle */}
    <rect x={-184} y={-92} width={368} height={92} fill="#B07A45" {...O} />
    <rect x={-184} y={-92} width={368} height={14} fill="#C99358" {...O} strokeWidth={1.4} />
    <path d="M -120 -78 V 0 M -40 -78 V 0 M 40 -78 V 0 M 120 -78 V 0" {...D} opacity={0.3} />
    <path d="M 96 -92 L 100 -122 L 132 -122 L 136 -92 Z" fill="#AEB4BA" {...O} strokeWidth={1.4} /><path d="M 136 -112 L 152 -120" {...D} strokeWidth={3} />
    {/* tin roof and cloth awning */}
    <path d="M -214 -214 L 214 -214 L 196 -262 L -196 -262 Z" fill="#9FAAB2" {...O} />
    {[-160, -120, -80, -40, 0, 40, 80, 120, 160].map((x) => <path key={x} d={`M ${x * 0.92} -262 L ${x} -214`} {...D} opacity={0.3} />)}
    <path d="M -214 -214 L 214 -214 L 226 -180 L -226 -180 Z" fill={cloth} {...O} />
    {[-170, -85, 0, 85, 170].map((x) => <path key={x} d={`M ${x} -214 L ${x * 1.055} -180 L ${x * 1.055 + 44} -180 L ${x + 42} -214 Z`} fill="#F4F0E4" opacity={0.85} />)}
    {/* bench */}
    <rect x={-150} y={-34} width={150} height={9} fill="#7A5634" {...O} strokeWidth={1.4} /><path d="M -140 -25 V 0 M -10 -25 V 0" stroke={INK} strokeWidth={5} />
  </g>
);

/** A paddy-straw stack around its pole. 240 wide, 270 high. */
export const Haystack: React.FC = () => (
  <g>
    <ellipse cx={0} cy={2} rx={140} ry={12} fill="#0B0D10" opacity={0.2} />
    <path d="M 0 -270 L 0 -200" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <path d="M -120 0 C -128 -90 -90 -210 0 -236 C 90 -210 128 -90 120 0 Z" fill="#D9B65C" {...O} />
    <path d="M -80 -60 C -60 -130 -30 -180 0 -200 M 60 -40 C 50 -110 30 -170 10 -196 M -20 -30 C -16 -90 -8 -150 0 -190" {...D} opacity={0.35} />
    <path d="M -120 0 C -128 -90 -90 -210 0 -236 C -50 -190 -70 -90 -64 0 Z" fill="#000" opacity={0.1} />
  </g>
);
