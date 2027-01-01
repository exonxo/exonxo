import React from 'react';
import {COLORS} from '../../../brand/tokens';
import {C4, T, faceWidth} from '../../../components/edu4/kit';
import {ramp} from '../../../lib/anim';
import {S} from '../cast';
import {Feed} from '../chat';
import {mix} from './common';

export const INK = '#1B1C1F';
/** Name card, top left under the safe line: who this is, and what he rides. */
export const NameTag: React.FC<{k: number; name: string; sub: string; y?: number}> = ({k, name, sub, y = 296}) => (k <= 0.01 ? null : (
  <g opacity={Math.min(1, k * 1.5)} transform={`translate(${((1 - Math.min(1, k)) * -80).toFixed(1)} 0)`}>
    <rect x={56} y={y - 60} width={Math.min(940, faceWidth(name, 'head', 58) + 56)} height={84} fill={C4.ink} />
    <T x={84} y={y} t={name} size={58} face="head" anchor="start" fill="#FFFFFF" maxW={880} rc="nt-1" />
    <rect x={56} y={y + 24} width={faceWidth(sub, 'label', 32) + 56} height={56} fill={COLORS.red} />
    <T x={84} y={y + 63} t={sub} size={32} anchor="start" fill="#FFFFFF" rc="nt-2" />
  </g>
));
export const Glint: React.FC<{x: number; y: number; f: number; at: number}> = ({x, y, f, at}) => { const k = ramp(f, at, at + 5) * (1 - ramp(f, at + 6, at + 14)); return k <= 0 ? null : <path d={`M ${x} ${y - 34 * k} L ${x + 8 * k} ${y - 8 * k} L ${x + 34 * k} ${y} L ${x + 8 * k} ${y + 8 * k} L ${x} ${y + 34 * k} L ${x - 8 * k} ${y + 8 * k} L ${x - 34 * k} ${y} L ${x - 8 * k} ${y - 8 * k} Z`} fill="#FFFFFF" />; };

/** A very large shape under a blanket: only an arm and a phone are out. cm, origin = floor under the middle of the bed, head on the left. */
export const Sleeper: React.FC<{f: number; down: number; snore: number}> = ({f, down, snore}) => {
  const b = 1 + 0.035 * Math.sin((f / 30 / 3.2) * Math.PI * 2);
  const arm = mix(-52, 8, down);
  return (
    <g strokeLinejoin="round">
      <rect x={-112} y={-98} width={12} height={98} rx={3} fill="#7C5A38" stroke={INK} strokeWidth={1.4} /><rect x={104} y={-62} width={10} height={62} rx={3} fill="#7C5A38" stroke={INK} strokeWidth={1.4} />
      <rect x={-104} y={-34} width={212} height={14} fill="#A27A50" stroke={INK} strokeWidth={1.4} /><rect x={-102} y={-48} width={208} height={16} rx={5} fill="#E7E3DA" stroke={INK} strokeWidth={1.4} />
      <path d="M -100 -48 q 2 -16 22 -16 h 22 q 14 2 12 16 z" fill="#F4F2EC" stroke={INK} strokeWidth={1.4} />
      <g transform={`translate(0 -48) scale(1 ${b.toFixed(4)}) translate(0 48)`}>
        <path d="M -92 -48 C -92 -78 -70 -86 -52 -84 C -30 -110 28 -118 52 -92 C 76 -86 98 -74 102 -48 Z" fill="#E8E1D2" stroke={INK} strokeWidth={1.6} />
        <path d="M -56 -84 C -46 -70 -44 -58 -46 -48 M 50 -92 C 56 -76 54 -60 50 -48 M -10 -104 C -4 -86 -6 -66 -8 -48" stroke="#C9BFA9" strokeWidth={1.4} fill="none" />
        <path d="M -92 -62 H 102" stroke="#C8553E" strokeWidth={5} opacity={0.9} />
      </g>
      <g transform={`translate(-62 -70) rotate(${arm})`}>
        <path d="M 0 -6 L -26 -5 L -27 6 L 0 8 Z" fill="#F2EFE8" stroke={INK} strokeWidth={1.4} />
        <path d="M -26 -5 q -9 -1 -11 5 q 0 6 10 6 z" fill="#B9825A" stroke={INK} strokeWidth={1.2} />
        <g transform="translate(-34 -4) rotate(-12)"><rect x={-4} y={-13} width={8} height={16} rx={1.6} fill="#15161A" stroke={INK} strokeWidth={1} /><rect x={-3} y={-12} width={6} height={13} rx={1} fill="#CFE6FF" opacity={1 - down} /></g>
      </g>
      {snore > 0 ? [0, 1, 2].map((i) => { const t = ((f / 22 + i / 3) % 1); return <text key={i} x={-58 + t * 26 + i * 4} y={-96 - t * 44} fontSize={9 + t * 9} fontFamily="Inter, sans-serif" fontWeight={900} fill="#FFFFFF" stroke={INK} strokeWidth={0.5} opacity={snore * (1 - t)}>z</text>; }) : null}
    </g>
  );
};

/** the blanket he will not take off (cm, origin = between his feet; `neck` = height of his neck): over both shoulders, held shut in front */
export const Blanket: React.FC<{neck?: number; f?: number}> = ({neck = 161, f = 0}) => {
  const b = 0.8 * Math.sin(f / 14);
  return (
    <g transform={`translate(0 ${-neck}) scale(1.2 1.04)`} strokeLinejoin="round">
      <path d={`M -11 -3 C -22 1 -31 8 -34 20 C ${-38 - b} 44 -37 70 -40 100 L 40 100 C 37 70 ${38 + b} 44 34 20 C 31 8 22 1 11 -3 C 6 5 -6 5 -11 -3 Z`} fill="#E8E1D2" stroke={INK} strokeWidth={1.7} />
      <path d="M -1 3 C 3 30 -3 60 2 100" stroke={INK} strokeWidth={1.3} fill="none" /><path d="M -22 12 C -18 40 -24 70 -22 100 M 21 12 C 17 40 25 70 21 100" stroke="#C9BFA9" strokeWidth={1.5} fill="none" />
      <path d="M -35 24 C -20 32 20 32 35 24" stroke="#C8553E" strokeWidth={4.5} fill="none" opacity={0.9} /><path d="M -37 42 C -20 50 20 50 37 42" stroke="#C8553E" strokeWidth={2.2} fill="none" opacity={0.9} />
      <path d="M -11 -3 C -6 5 6 5 11 -3 C 8 8 -8 8 -11 -3 Z" fill="#F7F2E7" stroke={INK} strokeWidth={1.3} />
    </g>
  );
};
/** a voice message that plays over the picture: who is speaking, and that it is the group chat. Frame px. */
export const VoiceCard: React.FC<{f: number; who: keyof typeof S; at: number; play: number; len: number; y?: number; k?: number}> = ({f, who, at, play, len, y = 470, k = 1}) => (f < at || k <= 0.01 ? null : (
  <g opacity={k}>
    <rect x={44} y={y} width={992} height={226} rx={34} fill="#1E1E21" stroke="rgba(255,255,255,0.2)" strokeWidth={3} />
    <Feed f={f} msgs={[{at, from: S[who], kind: 'voice', play, len}]} top={y + 2} bottom={y + 206} />
  </g>
));
export {C4};
