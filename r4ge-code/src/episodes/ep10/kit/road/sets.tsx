import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C4, T} from '../../../../components/edu4/kit';
import {Tree, ridgePath, rnd, useSvgId} from '../../../../components/env/common';
import {PlainsHorizon, SkyGrad, SoftCloud2, Sun} from '../../../../components/env/kit2';
import {PlaceSign} from './vehicles';

/**
 * Two places of Ep10's road scenes, in frame px, with no lettering anywhere but the one plain place sign.
 *   <Lodge>      a small roadside lodge: its yard, a gate, a bed on its sign. Dusk (lit windows, a lamp over the door) or morning.
 *   <HillsStop>  the lay-by where the ride ends: tea rows, sal trees, the first blue hills, the sign SILIGURI.
 * Children are drawn standing in the yard / on the lay-by, in frame px.
 */
export const LODGE = {groundY: 1262, wallY: 1150, lamp: [548, 902] as [number, number], gateX: 868} as const;
const INK = '#0D0D0D';

const Win: React.FC<{x: number; y: number; w: number; h: number; lit?: boolean; door?: boolean}> = ({x, y, w, h, lit, door}) => (
  <g>
    <rect x={x - 8} y={y - 8} width={w + 16} height={h + (door ? 8 : 16)} fill="#8A6A48" />
    <rect x={x} y={y} width={w} height={h} fill={lit ? '#FFD88C' : '#44566A'} />
    {lit ? <rect x={x} y={y} width={w * 0.34} height={h} fill="#F2A65A" opacity={0.75} /> : <rect x={x} y={y} width={w * 0.4} height={h} fill="#FFFFFF" opacity={0.1} />}
    <path d={`M ${x + w / 2} ${y} V ${y + h} M ${x} ${y + h * 0.42} H ${x + w}`} stroke="#8A6A48" strokeWidth={6} />
  </g>
);

export const Lodge: React.FC<{frame: number; time: 'dusk' | 'morning'; /** 0 = the gate is shut, 1 = open */ gate?: number; children?: React.ReactNode}> = ({frame, time, gate = 0, children}) => {
  const id = useSvgId('lg');
  const dusk = time === 'dusk';
  const wall = '#EFE4CB', trim = '#C8B797', band = '#B5694A';
  const windows: [number, number, number, number, boolean, boolean][] = [
    [168, 650, 112, 176, true, true], [392, 650, 112, 176, false, true], [616, 650, 112, 176, true, true], // upstairs
    [158, 946, 170, 128, false, false], [596, 946, 150, 128, true, false], // downstairs
  ];
  const leaf = (side: number) => {
    const hinge = side < 0 ? LODGE.gateX : LODGE.gateX + 176, wd = 88 * (1 - 0.86 * gate);
    const x0 = side < 0 ? hinge : hinge - wd;
    return (
      <g key={side}>
        <rect x={x0} y={1034} width={wd} height={118} fill="none" stroke="#2F5A46" strokeWidth={9} />
        {[0.2, 0.4, 0.6, 0.8].map((u) => <path key={u} d={`M ${x0 + wd * u} 1034 V 1152`} stroke="#2F5A46" strokeWidth={6} />)}
        <path d={`M ${x0} 1092 H ${x0 + wd}`} stroke="#2F5A46" strokeWidth={6} />
      </g>
    );
  };
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <SkyGrad id={`${id}-sky`} stops={dusk ? [[0, '#1B2452'], [0.42, '#463F84'], [0.74, '#C56E63'], [1, '#F4B56C']] : [[0, '#5E9FE0'], [0.6, '#BFE0F6'], [1, '#FCEFD2']]} y1={1010} />
          <linearGradient id={`${id}-yard`} x1={0} y1={1150} x2={0} y2={1920} gradientUnits="userSpaceOnUse"><stop offset={0} stopColor="#C9BEA8" /><stop offset={1} stopColor="#A2977F" /></linearGradient>
          <radialGradient id={`${id}-night`} cx={LODGE.lamp[0]} cy={LODGE.lamp[1] + 250} r={900} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor="#E2C2A2" /><stop offset={0.38} stopColor="#9C93B2" /><stop offset={0.72} stopColor="#52578F" /><stop offset={1} stopColor="#383E76" />
          </radialGradient>
          <linearGradient id={`${id}-fade`} x1={0} y1={240} x2={0} y2={640} gradientUnits="userSpaceOnUse"><stop offset={0} stopColor="#000000" /><stop offset={1} stopColor="#FFFFFF" /></linearGradient>
          <mask id={`${id}-nm`} maskUnits="userSpaceOnUse" x={0} y={240} width={1080} height={1680}><rect x={0} y={240} width={1080} height={1680} fill={`url(#${id}-fade)`} /></mask>
          <radialGradient id={`${id}-glow`}><stop offset={0} stopColor="#FFE2A8" stopOpacity={0.85} /><stop offset={0.4} stopColor="#FFC873" stopOpacity={0.3} /><stop offset={1} stopColor="#FFC873" stopOpacity={0} /></radialGradient>
          <filter id={`${id}-blur`} x="-50%" y="-150%" width="200%" height="400%"><feGaussianBlur stdDeviation={9} /></filter>
        </defs>
        <rect width={1080} height={1040} fill={`url(#${id}-sky)`} />
        {dusk
          ? Array.from({length: 26}).map((_, i) => <circle key={i} cx={rnd(i * 3.1) * 1080} cy={270 + rnd(i * 7.7) * 330} r={1.6 + rnd(i) * 1.6} fill="#FFFFFF" opacity={0.35 + 0.4 * rnd(i * 2.3)} />)
          : <Sun id={`${id}-sun`} x={900} y={420} r={50} glow={420} glowColor="#FFF7DF" glowOpacity={0.7} />}
        <SoftCloud2 x={260 - frame * 0.08} y={440} w={300} seed={4} filter={`url(#${id}-blur)`} opacity={dusk ? 0.3 : 0.85} />
        <SoftCloud2 x={820 - frame * 0.06} y={540} w={230} seed={8} filter={`url(#${id}-blur)`} opacity={dusk ? 0.25 : 0.75} />
        <PlainsHorizon horizon={1000} seed={5} />
        <rect x={0} y={1000} width={1080} height={160} fill="#7DA35A" />
        {/* the road beyond the wall */}
        <rect x={0} y={1088} width={1080} height={40} fill="#4A4E55" /><rect x={0} y={1106} width={1080} height={3} fill="#F2F2F0" opacity={0.7} />
        <g transform="translate(990 1010)"><Tree kind="neem" x={0} y={0} size={520} seed={6} fill="#4E8A3E" shade="#2F5E2E" trunk="#5A4A3C" lw={0} /></g>
        {/* the lodge: two floors, a balcony, a flat roof with its tank */}
        <rect x={628} y={520} width={96} height={64} rx={10} fill="#2B2E33" /><rect x={636} y={512} width={80} height={12} rx={4} fill="#3A3E45" />
        <rect x={110} y={600} width={676} height={552} fill={wall} />
        <rect x={110} y={600} width={676} height={552} fill="none" stroke={INK} strokeWidth={3} />
        <rect x={90} y={578} width={716} height={28} fill={trim} stroke={INK} strokeWidth={3} />
        <rect x={110} y={1094} width={676} height={58} fill={band} />
        {windows.map(([x, y, w, h, lit, door], i) => <Win key={i} x={x} y={y} w={w} h={h} lit={dusk && lit} door={door} />)}
        {/* balcony */}
        <rect x={90} y={842} width={716} height={22} fill={trim} stroke={INK} strokeWidth={3} />
        {Array.from({length: 30}).map((_, i) => <path key={i} d={`M ${106 + i * 23.6} 786 V 842`} stroke="#3A4048" strokeWidth={5} />)}
        <path d="M 96 784 H 800" stroke="#3A4048" strokeWidth={8} strokeLinecap="round" />
        {/* the door, its step, the awning, the sign with a bed on it */}
        <rect x={398} y={930} width={124} height={222} fill="#6E4A2E" stroke={INK} strokeWidth={3} /><rect x={410} y={944} width={46} height={194} fill="#845B3A" /><rect x={464} y={944} width={46} height={194} fill="#845B3A" /><circle cx={458} cy={1046} r={5} fill="#D9B45A" />
        <rect x={380} y={1150} width={160} height={16} fill={trim} stroke={INK} strokeWidth={3} />
        <path d="M 372 916 H 548 L 564 932 H 356 Z" fill="#9C4F3A" stroke={INK} strokeWidth={3} />
        <g transform="translate(250 900)">
          <rect x={-58} y={-34} width={116} height={68} rx={12} fill="#1E5BB8" stroke={INK} strokeWidth={3} />
          <path d="M -34 14 V -14 M -34 2 H 34 V 14 M -34 -4 H 10 C 22 -4 34 -2 34 2" fill="none" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" /><circle cx={-20} cy={-10} r={7} fill="#FFFFFF" />
        </g>
        <path d={`M ${LODGE.lamp[0] - 28} ${LODGE.lamp[1] - 16} H ${LODGE.lamp[0]} V ${LODGE.lamp[1]}`} fill="none" stroke="#2B2E33" strokeWidth={6} /><circle cx={LODGE.lamp[0]} cy={LODGE.lamp[1] + 8} r={11} fill={dusk ? '#FFF1C4' : '#E6E2D6'} stroke={INK} strokeWidth={2.5} />
        {/* compound wall and gate */}
        <rect x={0} y={1034} width={112} height={118} fill="#E1D5BA" stroke={INK} strokeWidth={3} /><rect x={-4} y={1022} width={120} height={14} fill={trim} stroke={INK} strokeWidth={3} />
        <rect x={786} y={1034} width={84} height={118} fill="#E1D5BA" stroke={INK} strokeWidth={3} /><rect x={1042} y={1034} width={60} height={118} fill="#E1D5BA" stroke={INK} strokeWidth={3} />
        {[858, 1042].map((x) => <g key={x}><rect x={x} y={1004} width={26} height={148} fill="#D3C5A6" stroke={INK} strokeWidth={3} /><rect x={x - 5} y={994} width={36} height={12} fill={trim} stroke={INK} strokeWidth={3} /></g>)}
        {leaf(-1)}{leaf(1)}
        {/* yard */}
        <rect x={0} y={1150} width={1080} height={770} fill={`url(#${id}-yard)`} />
        {[1206, 1290, 1410, 1580].map((y) => <rect key={y} x={0} y={y} width={1080} height={3} fill="#8F846E" opacity={0.5} />)}
        {[-1, 0, 1, 2, 3].map((i) => <path key={i} d={`M ${240 + i * 300} 1150 L ${140 + i * 380} 1920`} stroke="#8F846E" strokeWidth={3} opacity={0.4} />)}
        {[[150, 1176], [742, 1176]].map(([x, y]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <path d="M -26 0 L -20 -44 L 20 -44 L 26 0 Z" fill="#B5694A" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
            <path d="M 0 -44 C -30 -80 -40 -110 -34 -128 C -16 -110 -4 -84 0 -56 C 4 -90 20 -124 40 -134 C 44 -108 28 -76 6 -50 Z" fill="#4E8A3E" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          </g>
        ))}
        {dusk ? <ellipse cx={LODGE.lamp[0] - 60} cy={1262} rx={430} ry={70} fill="#FFD9A0" opacity={0.22} /> : null}
        {children}
        {dusk ? (
          <g>
            <rect x={0} y={240} width={1080} height={1680} fill={`url(#${id}-night)`} mask={`url(#${id}-nm)`} style={{mixBlendMode: 'multiply'}} />
            {windows.filter((q) => q[4]).map(([x, y, w, h], i) => <g key={i}><rect x={x} y={y} width={w} height={h} fill="#FFD88C" opacity={0.8} /><ellipse cx={x + w / 2} cy={y + h / 2} rx={w * 1.3} ry={h} fill={`url(#${id}-glow)`} opacity={0.6} /></g>)}
            <ellipse cx={LODGE.lamp[0]} cy={LODGE.lamp[1] + 8} rx={230} ry={230} fill={`url(#${id}-glow)`} />
            <circle cx={LODGE.lamp[0]} cy={LODGE.lamp[1] + 8} r={10} fill="#FFF6D8" />
          </g>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};

export const HILLS = {groundY: 1300, signX: 350, signS: 1} as const;
export const HillsStop: React.FC<{frame: number; children?: React.ReactNode}> = ({frame, children}) => {
  const id = useSvgId('hs');
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <SkyGrad id={`${id}-sky`} stops={[[0, '#3F86DC'], [0.55, '#9CCBF2'], [1, '#E4F1F8']]} y1={900} />
          <linearGradient id={`${id}-tea`} x1={0} y1={930} x2={0} y2={1180} gradientUnits="userSpaceOnUse"><stop offset={0} stopColor="#5E9B58" /><stop offset={1} stopColor="#3F8242" /></linearGradient>
          <linearGradient id={`${id}-lay`} x1={0} y1={1210} x2={0} y2={1920} gradientUnits="userSpaceOnUse"><stop offset={0} stopColor="#C7BCA4" /><stop offset={1} stopColor="#9D917A" /></linearGradient>
          <filter id={`${id}-blur`} x="-50%" y="-150%" width="200%" height="400%"><feGaussianBlur stdDeviation={9} /></filter>
        </defs>
        <rect width={1080} height={960} fill={`url(#${id}-sky)`} />
        <Sun id={`${id}-sun`} x={860} y={330} r={52} glow={440} glowColor="#FFF7DF" glowOpacity={0.7} />
        <SoftCloud2 x={230 - frame * 0.08} y={420} w={320} seed={3} filter={`url(#${id}-blur)`} opacity={0.9} />
        <SoftCloud2 x={700 - frame * 0.06} y={560} w={240} seed={7} filter={`url(#${id}-blur)`} opacity={0.8} />
        {/* the hills: far and pale, then nearer and greener */}
        <path d={ridgePath({scroll: 0, factor: 0, baseY: 800, amp: 250, scale: 560, seed: 3, bottom: 960})} fill="#B3CCE4" />
        <path d={ridgePath({scroll: 0, factor: 0, baseY: 850, amp: 190, scale: 420, seed: 8, bottom: 960})} fill="#8FB0CE" />
        <path d={ridgePath({scroll: 0, factor: 0, baseY: 900, amp: 130, scale: 330, seed: 14, bottom: 980})} fill="#6E9AA6" />
        <path d={ridgePath({scroll: 0, factor: 0, baseY: 940, amp: 70, scale: 260, seed: 21, bottom: 1000})} fill="#5A8F78" />
        <rect x={0} y={900} width={1080} height={70} fill="#DCEBF3" opacity={0.3} />
        {/* tea rows on a low slope, with their shade trees */}
        <path d="M 0 960 C 260 930 520 950 760 938 C 900 932 1000 944 1080 950 L 1080 1190 L 0 1190 Z" fill={`url(#${id}-tea)`} />
        {Array.from({length: 13}).map((_, i) => <path key={i} d={`M 0 ${972 + i * 17 + i * i * 0.5} C 300 ${954 + i * 17 + i * i * 0.5} 700 ${962 + i * 17 + i * i * 0.5} 1080 ${966 + i * 17 + i * i * 0.5}`} fill="none" stroke="#2F6A36" strokeWidth={3 + i * 0.5} opacity={0.5} />)}
        {[60, 210, 420, 560, 730, 900, 1030].map((x, i) => (
          <g key={x} transform={`translate(${x} ${1010 + (i % 3) * 34})`}>
            <rect x={-3} y={-110} width={6} height={110} fill="#6A5A48" />
            <ellipse cx={0} cy={-124} rx={52 + (i % 2) * 12} ry={24} fill="#3F7F3C" /><ellipse cx={-10} cy={-132} rx={34} ry={14} fill="#5C9A48" />
          </g>
        ))}
        {/* the road he came by, and its sign */}
        <rect x={0} y={1168} width={1080} height={16} fill="#6A9C4A" />
        <rect x={0} y={1180} width={1080} height={44} fill="#44484F" /><rect x={0} y={1186} width={1080} height={4} fill="#F2F2F0" opacity={0.85} /><rect x={0} y={1214} width={1080} height={4} fill="#F2F2F0" opacity={0.85} />
        <g transform={`translate(${HILLS.signX} 1176) scale(${HILLS.signS})`}>
          <PlaceSign><T x={0} y={-245} t="SILIGURI" size={62} maxW={292} face="head" fill="#FFFFFF" rc="hs-sign" /></PlaceSign>
        </g>
        {/* the lay-by */}
        <rect x={0} y={1222} width={1080} height={700} fill={`url(#${id}-lay)`} />
        {Array.from({length: 150}).map((_, i) => <ellipse key={i} cx={rnd(i * 3.3) * 1080} cy={1236 + rnd(i * 7.1) * 680} rx={2 + rnd(i) * 5} ry={1.2 + rnd(i * 2) * 2} fill={i % 2 ? '#DCD1B8' : '#857A64'} opacity={0.6} />)}
        {Array.from({length: 24}).map((_, i) => <path key={i} d={`M ${rnd(i * 5.1) * 1080} 1228 q -4 -16 -10 -20 m 10 20 q 2 -18 8 -22`} stroke="#6FA552" strokeWidth={3} fill="none" strokeLinecap="round" />)}
        {children}
      </svg>
    </AbsoluteFill>
  );
};

/**
 * A phone message, large: a dark card with who it is with and one bubble of one or two lines, and a tail down to the
 * phone at (px, py). `out` = he is the sender (green, right, two ticks). Our own plain design.
 */
export const MessageCard: React.FC<{x: number; y: number; w: number; k: number; who: string; lines: string[]; out?: boolean; icon?: React.ReactNode; aside?: React.ReactNode; px?: number; py?: number; size?: number; rc: string}> = ({x, y, w, k, who, lines, out, icon, aside, px, py, size = 50, rc}) => {
  if (k <= 0.01) return null;
  const kk = Math.min(1, k), lh = size * 1.26, bh = lines.length * lh + 44, h = 118 + bh + 36;
  const ox = px ?? x + w / 2, oy = py ?? y + h;
  return (
    <g transform={`translate(${ox} ${oy}) scale(${(0.6 + 0.4 * k).toFixed(3)}) translate(${-ox} ${-oy})`} opacity={kk}>
      <rect x={x} y={y} width={w} height={h} rx={44} fill={C4.ink} />
      <rect x={x + 10} y={y + 10} width={w - 20} height={h - 20} rx={36} fill="#1E2026" />
      <circle cx={x + 74} cy={y + 68} r={36} fill="#2E3139" />
      <g transform={`translate(${x + 74} ${y + 68})`}>{icon}</g>
      <T x={x + 128} y={y + 84} t={who} size={44} face="head" anchor="start" fill="#FFFFFF" rc={`${rc}-who`} />
      {aside ? <g transform={`translate(${x + w - 44} ${y + 68})`}>{aside}</g> : null}
      <rect x={x + 30} y={y + 118} width={w - 60} height={bh} rx={30} fill={out ? C4.good : '#33363E'} />
      {lines.map((t, i) => <T key={i} x={out ? x + w - 58 : x + 58} y={y + 118 + 22 + lh * (i + 0.78)} t={t} size={size} anchor={out ? 'end' : 'start'} fill={out ? C4.ink : '#FFFFFF'} maxW={w - 110} rc={`${rc}-l${i}`} />)}
      {out ? <path d={`M ${x + w - 108} ${y + 118 + bh + 12} l 8 8 l 14 -16 m -4 8 l 6 8 l 14 -16`} fill="none" stroke="#8FD0FF" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /> : null}
    </g>
  );
};
/** three small weather marks for the top of a phone card (drawn leftwards from 0 0): clear, some cloud, clear. No text. */
export const WeatherStrip: React.FC = () => {
  const sun = (x: number) => <g transform={`translate(${x} 0)`}><circle r={11} fill="#FFC83D" />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M 0 -16 V -21" stroke="#FFC83D" strokeWidth={4} strokeLinecap="round" transform={`rotate(${a})`} />)}</g>;
  return (
    <g>
      <rect x={-196} y={-32} width={212} height={64} rx={32} fill="#2E3139" />
      {sun(-160)}
      <g transform="translate(-90 0)"><circle cx={-8} cy={-6} r={9} fill="#FFC83D" /><path d="M -16 12 a 9 9 0 0 1 2 -17 a 12 12 0 0 1 22 0 a 8 8 0 0 1 2 17 Z" fill="#E9EEF3" /></g>
      {sun(-20)}
    </g>
  );
};
/** small glyphs for the card's round badge (about 0 0, inside r 30) */
export const HelmetGlyph: React.FC<{base?: string}> = ({base = '#7A5A3A'}) => <g><path d="M -22 8 C -24 -14 -12 -24 0 -24 C 12 -24 24 -14 22 8 C 20 18 12 22 0 22 C -12 22 -20 18 -22 8 Z" fill={base} stroke={INK} strokeWidth={3} /><path d="M -17 -4 H 17 C 17 6 12 10 0 10 C -12 10 -17 6 -17 -4 Z" fill="#20242A" stroke={INK} strokeWidth={3} strokeLinejoin="round" /></g>;
export const HomeGlyph: React.FC = () => <path d="M -22 2 L 0 -20 L 22 2 M -15 -2 V 18 H 15 V -2 M -4 18 V 6 H 4 V 18" fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />;
