import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS} from '../../../brand/tokens';
import {T, faceWidth, pk} from '../../../components/edu4/kit';
import {EASE, hash, ramp} from '../../../lib/anim';
import {Avatar, CHAT, type Sender} from '../../ep08/chat';
import {S} from '../cast';
import {Cam, FrameSvg, mix} from './common';
import {Garage} from './midnightGarage';
import {BEAT} from './midnightKit';
import {LatifMidnight} from './midnightLatif';
import {Studio} from './midnightStudio';

/** One shout per bubble, thrown up out of the chat. */
const SHOUTS: {at: number; t: string; who: Sender; x: number; y: number; r: number}[] = [
  {at: 3, t: 'WOO!', who: S.R15, x: 112, y: 560, r: -5}, {at: 11, t: 'HOO!', who: S.CREATOR, x: 150, y: 850, r: 4}, {at: 19, t: 'HOO!', who: S.LATIF, x: 742, y: 1168, r: 5}, {at: 27, t: 'HOOO!', who: S.R15, x: 96, y: 1500, r: -4},
];
const STICK = ['heart', 'star', 'fire', 'party', 'heart', 'star', 'party', 'heart', 'fire', 'star'] as const;
const Sticker: React.FC<{k: (typeof STICK)[number]}> = ({k}) => (
  <g stroke="#FFFFFF" strokeWidth={9} strokeLinejoin="round" paintOrder="stroke">
    {k === 'heart' ? <path d="M 0 34 C -58 -4 -36 -48 0 -20 C 36 -48 58 -4 0 34 Z" fill={COLORS.red} />
      : k === 'star' ? <path d="M 0 -42 L 12 -14 L 42 -12 L 19 8 L 27 38 L 0 21 L -27 38 L -19 8 L -42 -12 L -12 -14 Z" fill="#FFC93C" />
      : k === 'fire' ? <g><path d="M 0 42 C -40 40 -40 -4 -14 -20 C -12 -8 -4 -8 -2 -46 C 26 -26 42 40 0 42 Z" fill="#FF7A2A" /><path d="M 0 36 C -18 34 -14 10 0 -2 C 14 10 18 34 0 36 Z" fill="#FFD84A" stroke="none" /></g>
      : <g><path d="M -36 38 L -12 -14 L 16 14 Z" fill="#B07CFF" /><path d="M 4 -12 L 14 -40 M 14 0 L 42 -14 M 10 -8 L 34 -34" stroke="#49D6C3" /></g>}
  </g>
);
const CONF = ['#FF3B2A', '#FFC93C', '#49D6C3', '#5AB6FF', '#FF6FB5', '#FFFFFF'];
const EDGE = [[-60, 0], [700, 610], [1290, 1200], [1980, 1980]];
const TINT = ['#FF2E88', '#2AB8FF', '#FFB01F'];

/** The three of them, alone in their rooms, celebrating the same message. Light breathes on the 116 BPM beat: a slow swell, no flashing. */
export const Party: React.FC<{l: number; len: number}> = ({l, len}) => {
  const swell = 0.5 - 0.5 * Math.cos((l / BEAT) * Math.PI * 2);
  // where each room sits in its strip: [scale, focus x, focus y in the room, centre y of the strip]
  const rooms: [React.ReactNode, number, number, number, number][] = [
    [<Garage l={l} party />, 1.0, 540, 770, 440], [<Studio l={l} not={0} len={len} party />, 0.98, 540, 868, 1010], [<LatifMidnight l={l} first={0} len={len} party />, 0.98, 540, 850, 1570],
  ];
  return (
    <AbsoluteFill style={{background: l > 8 ? CHAT.bg : undefined}}>
      {rooms.map(([node, s, x, y, cy], i) => {
        const k = ramp(l, i * 1.5 - 1, i * 1.5 + 4, EASE.out), [a, b] = EDGE[i], [c, d] = EDGE[i + 1];
        return (
          <AbsoluteFill key={i} style={{clipPath: `polygon(0px ${a + 7}px, 1080px ${b + 7}px, 1080px ${d - 7}px, 0px ${c - 7}px)`, transform: `translateX(${((1 - k) * (i % 2 ? 1100 : -1100)).toFixed(1)}px)`}}>
            <Cam s={s * (1.12 + 0.02 * swell)} fx={x} fy={y} x={540 - x} y={cy - y} r={Math.sin((l / BEAT) * Math.PI) * 0.8}>{node}</Cam>
            <AbsoluteFill style={{background: `linear-gradient(${115 + i * 40}deg, ${TINT[i]}, ${TINT[(i + 1) % 3]})`, mixBlendMode: 'soft-light', opacity: mix(0.55, 0.95, swell)}} />
            <AbsoluteFill style={{background: `radial-gradient(circle 620px at ${540 + 380 * Math.sin(l / 8 + i * 2)}px ${cy - 120}px, ${TINT[i]}, transparent)`, mixBlendMode: 'screen', opacity: mix(0.16, 0.34, swell)}} />
          </AbsoluteFill>
        );
      })}
      <FrameSvg>
        {Array.from({length: 90}, (_, i) => {
          const t = l + 6 * hash(i + 5), v = 13 + 7 * hash(i * 3), x = 540 + 560 * hash(i * 7 + 1) + 26 * Math.sin(l / 6 + i), y = ((960 + 1100 * hash(i * 11 + 2) + t * v) % 2060 + 2060) % 2060 - 70;
          return <rect key={i} x={-9} y={-6} width={18 + (i % 3) * 5} height={12} rx={2} fill={CONF[i % 6]} opacity={ramp(l, 0, 4)} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(i * 40 + l * (9 + (i % 5))).toFixed(1)}) scale(1 ${(0.35 + 0.65 * Math.abs(Math.cos(l / 5 + i))).toFixed(2)})`} />;
        })}
        {STICK.map((k, i) => {
          const at = 2 + i * 3.4, p = (l - at) / 26; if (p <= 0 || p >= 1) return null;
          const left = i % 2 === 0;
          return <g key={i} transform={`translate(${((left ? 90 : 990) + (left ? 1 : -1) * 60 * Math.sin(p * 5 + i)).toFixed(1)} ${(1500 - 1100 * p - i * 22).toFixed(1)}) rotate(${(14 * Math.sin(p * 9 + i)).toFixed(1)}) scale(${(1.25 * Math.min(1, p * 6)).toFixed(2)})`} opacity={1 - ramp(p, 0.8, 1)}><Sticker k={k} /></g>;
        })}
        {SHOUTS.map(({at, t, who, x, y, r}, i) => {
          const k = pk(l, at, 5); if (k <= 0) return null;
          const w = faceWidth(t, 'head', 66) + 60;
          return (
            <g key={i} transform={`translate(${x} ${(y - 1.1 * (l - at)).toFixed(1)}) rotate(${r + 1.5 * Math.sin(l / 5 + i)}) scale(${(0.4 + 0.6 * k).toFixed(3)})`} opacity={Math.min(1, k * 1.5)}>
              <rect x={-3} y={-59} width={w + 6} height={106} rx={30} fill="#FFFFFF" opacity={0.85} /><rect y={-56} width={w} height={100} rx={28} fill={CHAT.bubble} />
              <Avatar who={who} x={-46} y={-2} r={40} /><T x={30} y={18} t={t} size={66} face="head" anchor="start" fill={who.color} rc={`pty-${i}`} />
            </g>
          );
        })}
      </FrameSvg>
    </AbsoluteFill>
  );
};
