import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS} from '../../brand/tokens';
import {T, pk} from '../../components/edu4/kit';
import {ramp} from '../../lib/anim';
import {Avatar, ChatGround} from '../ep08/chat';
import {PRIYA} from './cast';

const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill><svg viewBox="0 0 1080 1920" width={1080} height={1920}>{children}</svg></AbsoluteFill>;
const TICK = 'M -17 1 L -6 12 L 17 -11';

/**
 * The profile the Creator looks up: a generic creator profile of the series' own design (no real app copied, and no
 * @handle: client's decision). Name, tick, the follower count counting up to 1M, a grid of plain tiles.
 */
export const ProfileCard: React.FC<{f: number}> = ({f}) => {
  const k = ramp(f, 8, 34, (t) => 1 - (1 - t) ** 3);
  const n = k >= 1 ? '1M' : `${Math.round(120 + 880 * k)}K`;
  const tiles = ['#2B2B30', '#3A2230', '#22303A', '#33302A', '#2A3324', '#30263A'];
  return (
    <AbsoluteFill>
      <ChatGround />
      <Svg>
        <rect x={72} y={300} width={936} height={1180} rx={36} fill="#1E1E21" stroke="rgba(255,255,255,0.08)" strokeWidth={3} />
        <Avatar who={{name: 'PRIYA', color: COLORS.red, look: PRIYA}} x={540} y={470} r={108} />
        <T x={520} y={672} t="DHARMA PRIYA" size={62} face="head" fill="#FFFFFF" maxW={700} rc="pf-n" />
        <g transform="translate(880 652)"><circle r={30} fill="#3D8BFF" /><path d={TICK} fill="none" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></g>
        <T x={540} y={730} t="MOTO CREATOR" size={30} fill="#A8A8A8" rc="pf-s" />
        <g transform={`translate(540 880) scale(${(1 + 0.12 * pk(f, 34, 5) * (1 - ramp(f, 40, 48))).toFixed(3)})`}>
          <rect x={-330} y={-96} width={660} height={200} rx={26} fill={COLORS.red} />
          <T x={0} y={24} t={n} size={132} face="head" fill="#FFFFFF" rc="pf-c" />
          <T x={0} y={78} t="FOLLOWERS" size={34} face="head" fill="#FFFFFF" rc="pf-f" />
        </g>
        {tiles.map((c, i) => <rect key={c} x={120 + (i % 3) * 286} y={1040 + Math.floor(i / 3) * 206} width={268} height={188} rx={14} fill={c} opacity={ramp(f, 4 + i * 2, 10 + i * 2)} />)}
      </Svg>
    </AbsoluteFill>
  );
};

/** Her phone on the table: an incoming call, the series' own design. No name: a heart says who it is. */
export const CallScreen: React.FC<{f: number}> = ({f}) => {
  const pulse = 1 + 0.06 * Math.sin(f / 2.4);
  const ringK = (f % 26) / 26;
  return (
    <AbsoluteFill style={{background: '#101012'}}>
      <Svg>
        <rect x={150} y={250} width={780} height={1320} rx={70} fill="#18181B" stroke="#2C2C31" strokeWidth={8} />
        <rect x={440} y={286} width={200} height={26} rx={13} fill="#0B0B0C" />
        <T x={540} y={520} t="INCOMING CALL" size={40} face="head" fill="#A8A8A8" rc="cl-k" />
        <circle cx={540} cy={800} r={150 + 90 * ringK} fill="none" stroke={COLORS.red} strokeWidth={6} opacity={1 - ringK} />
        <circle cx={540} cy={800} r={150} fill="#232327" />
        <path transform={`translate(540 806) scale(${(4.4 * pulse).toFixed(3)})`} d="M 0 18 C -30 -4 -22 -24 -9 -24 C -3 -24 0 -19 0 -15 C 0 -19 3 -24 9 -24 C 22 -24 30 -4 0 18 Z" fill={COLORS.red} />
        <T x={540} y={1070} t="MY BOYFRIEND" size={64} face="head" fill="#FFFFFF" maxW={640} rc="cl-n" />
        <g transform="translate(350 1340)"><circle r={74} fill="#D8362B" /><path d="M -30 8 C -18 -14 18 -14 30 8" fill="none" stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" /></g>
        <g transform="translate(730 1340)"><circle r={74} fill="#2FB55A" /><path d="M -24 -24 C -30 10 -6 30 24 24" fill="none" stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" /></g>
      </Svg>
    </AbsoluteFill>
  );
};
