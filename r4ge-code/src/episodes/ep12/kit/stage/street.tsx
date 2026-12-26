import React from 'react';
import {Steam, Tree, VGrad, useSvgId} from '../../../../components/env/common';
import {AmbassadorTaxi, Pigeon, TramPole, TridentLamp, groundScale} from '../../../../components/env/kit2';

/** eye-level camera: a thing standing on the ground at stage y is drawn at sc(y) px per cm */
export const HORIZON = 712;
export const sc = groundScale(HORIZON, 175);
export const ROAD = '#A9A59D';

/** the painted kerb: black and white blocks, softened by distance */
export const Kerb: React.FC<{y: number; h: number; block: number; black: string; white: string; x0?: number; x1?: number}> = ({y, h, block, black, white, x0 = -900, x1 = 2000}) => (
  <g>
    <rect x={x0} y={y} width={x1 - x0} height={h} fill={white} />
    <path d={Array.from({length: Math.ceil((x1 - x0) / block / 2)}, (_, i) => `M ${x0 + i * block * 2} ${y} h ${block} v ${h} h ${-block} Z`).join(' ')} fill={black} />
    <rect x={x0} y={y} width={x1 - x0} height={h * 0.2} fill="#FFFFFF" opacity={0.3} />
    <rect x={x0} y={y + h} width={x1 - x0} height={h * 0.34} fill="#2A2118" opacity={0.22} />
  </g>
);

/** the tea stall: a plank counter under a tarpaulin, kettle, glass jars, clay cups, a bench. cm, base at 0,0 */
const TeaStall: React.FC = () => (
  <g>
    <ellipse cx={10} cy={2} rx={170} ry={8} fill="#2A2118" opacity={0.25} />
    <rect x={-118} y={-236} width={7} height={236} fill="#8E6C4C" /><rect x={112} y={-222} width={7} height={222} fill="#8E6C4C" />
    <rect x={-108} y={-206} width={220} height={120} fill="#A98A68" />
    <rect x={-108} y={-170} width={220} height={5} fill="#7D5D41" />
    {[-92, -70, -48, -22, 4, 28].map((x, i) => (
      <g key={x}><rect x={x} y={-196} width={16} height={26} rx={3} fill={['#E9D2A0', '#D9A878', '#EFE4CC'][i % 3]} /><rect x={x + 1} y={-200} width={14} height={6} rx={1.5} fill={['#C46A54', '#7FA08E'][i % 2]} /></g>
    ))}
    <path d="M -128 -88 L 128 -88 L 124 -76 L -124 -76 Z" fill="#C79A6A" />
    <rect x={-120} y={-76} width={240} height={72} fill="#7FA39A" />
    <path d="M -120 -52 h 240 M -120 -28 h 240 M -60 -76 v 72 M 0 -76 v 72 M 60 -76 v 72" stroke="#5F857C" strokeWidth={2} />
    <g transform="translate(46 -88)">
      <path d="M -24 0 Q -29 -32 0 -34 Q 29 -32 24 0 Z" fill="#D3D8DB" /><path d="M -24 0 Q -29 -32 0 -34 L -4 0 Z" fill="#8D989E" opacity={0.35} />
      <path d="M 22 -20 L 40 -36" stroke="#BCC4C9" strokeWidth={6} strokeLinecap="round" /><path d="M -15 -32 Q 0 -52 15 -32" stroke="#98A2A8" strokeWidth={3.4} fill="none" />
    </g>
    {[-84, -70, -56, -42].map((x) => <path key={x} d={`M ${x - 6} -88 L ${x - 4.4} -100 L ${x + 4.4} -100 L ${x + 6} -88 Z`} fill="#C4805C" />)}
    <path d="M -146 -226 Q -60 -262 20 -250 Q 90 -244 146 -214 L 140 -200 Q 70 -226 0 -226 Q -80 -226 -142 -210 Z" fill="#7FB0BE" />
    <path d="M -146 -226 Q -60 -262 20 -250 Q 90 -244 146 -214" stroke="#A9CDD6" strokeWidth={4} fill="none" />
    <path d="M -142 -210 Q -80 -226 0 -226 Q 70 -226 140 -200 L 138 -194 Q 70 -219 0 -219 Q -80 -219 -140 -203 Z" fill="#4F7A88" opacity={0.6} />
    <rect x={-250} y={-44} width={112} height={7} fill="#B98C60" /><rect x={-242} y={-37} width={6} height={37} fill="#8E6C4C" /><rect x={-152} y={-37} width={6} height={37} fill="#8E6C4C" />
  </g>
);

const WIRE = '#5C6B72';
/** Middle distance (static): far pavement and kerb, trees, tea stall, poles and tram wires, tram rails, the yellow taxi. */
export const Street: React.FC = React.memo(() => {
  const id = useSvgId('e12st');
  const PY = 806, KY = 822;
  const poles = [-430, 40, 560, 1090, 1600];
  return (
    <g>
      <defs>
        <VGrad id={`${id}-p`} stops={[[0, '#D5CBB8'], [1, '#C6BBA7']]} />
        <VGrad id={`${id}-r`} stops={[[0, '#B9B4AA'], [0.25, ROAD], [1, ROAD]]} />
        <VGrad id={`${id}-v`} stops={[[0, '#E6EDEC', 0], [0.4, '#E6EDEC', 0.16], [0.8, '#EFE9DC', 0.14], [1, '#EFE9DC', 0]]} />
      </defs>
      <rect x={-900} y={782} width={2900} height={44} fill={`url(#${id}-p)`} />
      <rect x={-900} y={782} width={2900} height={5} fill="#6B5636" opacity={0.2} />
      <rect x={-900} y={KY} width={2900} height={1400} fill={`url(#${id}-r)`} />
      <Kerb y={KY - 9} h={10} block={44} black="#6E6B66" white="#F3EFE6" />
      {/* trees on the pavement */}
      <Tree kind="neem" x={-250} y={PY} size={470} seed={5} fill="#8FB57A" shade="#6C9763" trunk="#8F7458" lw={0} highlight="#B4CF93" />
      <Tree kind="neem" x={704} y={PY + 2} size={450} seed={12} fill="#8DB377" shade="#6A955F" trunk="#8F7458" lw={0} highlight="#B6D094" />
      <Tree kind="neem" x={1330} y={PY} size={500} seed={22} fill="#8FB57A" shade="#6C9763" trunk="#8F7458" lw={0} highlight="#B4CF93" />
      <g transform={`translate(972 ${PY + 9}) scale(0.66)`}><TeaStall /></g>
      <g transform={`translate(-60 ${PY + 9}) scale(0.62)`} opacity={0.9}><TridentLamp id={`${id}-tl`} on={0} /></g>
      {/* poles carry the tram wires */}
      {poles.map((x) => <g key={x} transform={`translate(${x} ${PY + 12}) scale(0.6)`} opacity={0.75}><TramPole hgt={820} arm={x === 560 ? -120 : 120} color="#6B8A7C" /></g>)}
      <g fill="none" stroke={WIRE} strokeWidth={2} opacity={0.6}>
        {poles.slice(0, -1).map((x, i) => { const x2 = poles[i + 1], m = (x + x2) / 2; return <path key={x} d={`M ${x} 356 Q ${m} 372 ${x2} 356 M ${x} 330 Q ${m} 356 ${x2} 330`} />; })}
        {poles.slice(0, -1).map((x, i) => { const x2 = poles[i + 1]; return [0.2, 0.4, 0.6, 0.8].map((t) => <path key={`${x}-${t}`} d={`M ${x + (x2 - x) * t} ${330 + 50 * t * (1 - t)} v ${26 - 20 * t * (1 - t)}`} strokeWidth={1.4} />); })}
      </g>
      {/* tram rails set in the far lanes */}
      {[868, 878, 902, 915].map((y, i) => <g key={y}><rect x={-900} y={y} width={2900} height={2.6 + i * 0.4} fill="#7F7B75" /><rect x={-900} y={y + 2.6 + i * 0.4} width={2900} height={1.2} fill="#DAD6CC" opacity={0.8} /></g>)}
      {/* the taxi, parked far back at the far kerb, facing left */}
      <g transform="translate(500 846) scale(-0.72 0.72)"><AmbassadorTaxi id={`${id}-tx`} paint="#EFC443" meterFlag={false} /></g>
      <rect x={-900} y={200} width={2900} height={760} fill={`url(#${id}-v)`} />
    </g>
  );
});
/** the little that moves back there: steam from the kettle, two pigeons */
export const StreetLife: React.FC<{frame: number}> = ({frame}) => (
  <g>
    <Steam x={1006} y={730} frame={frame} h={50} w={14} n={3} seed={3} color="#FFFFFF" sw={3} opacity={0.6} />
    {([[610, 846, 3, false], [650, 852, 9, true]] as const).map(([x, y, sd, fl]) => <g key={x} transform={`translate(${x} ${y}) scale(0.95)`} opacity={0.85}><Pigeon frame={frame} seed={sd} pose="peck" flip={fl} /></g>)}
  </g>
);

/** the road the people stand on; it fades into the far road so that the two layers never show a seam */
export const RoadNear: React.FC = React.memo(() => {
  const id = useSvgId('e12rd');
  return (
    <g>
      <defs>
        <VGrad id={`${id}-r`} stops={[[0, ROAD, 0], [0.06, ROAD, 1], [0.45, '#9C9890'], [1, '#8E8A83']]} />
        <VGrad id={`${id}-pv`} stops={[[0, '#CBBFAB'], [1, '#B8AB96']]} />
        <radialGradient id={`${id}-w`} cx={0.5} cy={0.5} r={0.5}><stop offset={0} stopColor="#FFE9BE" stopOpacity={0.5} /><stop offset={1} stopColor="#FFE9BE" stopOpacity={0} /></radialGradient>
      </defs>
      <rect x={-900} y={900} width={2900} height={760} fill={`url(#${id}-r)`} />
      <ellipse cx={640} cy={1230} rx={760} ry={170} fill={`url(#${id}-w)`} />
      {/* a few quiet patches and hairline cracks */}
      <path d="M -120 1186 L 190 1178 L 232 1212 L -150 1222 Z M 690 1392 L 1010 1384 L 1080 1436 L 700 1448 Z" fill="#7E7A73" opacity={0.18} />
      <path d="M 330 1420 q 40 8 62 -4 t 70 10 M 90 1500 q 60 -10 96 4 M 880 1330 q 30 8 74 2" fill="none" stroke="#6C6862" strokeWidth={2} opacity={0.3} />
      <Kerb y={1586} h={70} block={210} black="#3B3936" white="#EFEAE0" />
      <rect x={-900} y={1656} width={2900} height={1000} fill={`url(#${id}-pv)`} />
      {[1700, 1768, 1862].map((y) => <rect key={y} x={-900} y={y} width={2900} height={3} fill="#6B5636" opacity={0.18} />)}
      <path d={Array.from({length: 19}, (_, i) => `M ${-900 + i * 160} 1656 L ${540 + (-900 + i * 160 - 540) * 1.42} 2100`).join(' ')} stroke="#6B5636" strokeWidth={3} opacity={0.16} />
    </g>
  );
});

