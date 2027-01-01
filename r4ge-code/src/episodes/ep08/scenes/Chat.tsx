import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS} from '../../../brand/tokens';
import {C4, T, faceWidth} from '../../../components/edu4/kit';
import {ramp} from '../../../lib/anim';
import {ChatGround, ChatHeader, Composer, Feed, type Msg} from '../chat';
import {FrameSvg} from './common';

/** Big two-line stamp in the lower third. */
export const Stamp: React.FC<{a: string; b: string; k: number; y?: number; strike?: number}> = ({a, b, k, y = 1420, strike = 0}) => { const sw = faceWidth(a, 'head', 46) + 40; return k <= 0.01 ? null : (
  <g transform={`translate(540 ${y}) scale(${(1.25 - 0.25 * Math.min(1, k)).toFixed(3)}) translate(-540 ${-y})`} opacity={Math.min(1, k * 1.5)}>
    <rect x={72} y={y - 70} width={936} height={212} rx={22} fill={C4.ink} />
    <T x={540} y={y - 6} t={a} size={46} face="head" fill="#FFFFFF" maxW={860} rc="st-a" />
    <T x={540} y={y + 104} t={b} size={104} face="head" fill={COLORS.red} maxW={860} rc="st-b" />
    {strike > 0 ? <rect x={540 - sw / 2} y={y - 28} width={sw * Math.min(1, strike)} height={9} fill={COLORS.red} /> : null}
  </g>
); };

/** The Captain's phone at the meetup: the chat under its header, with the reply box. `msgs` are in the scene's local frames. */
export const PhoneView: React.FC<{f: number; msgs: Msg[]; reply?: {text: string; from: number; to: number; tag?: string}; sub?: string; bottom?: number; children?: React.ReactNode}> = ({f, msgs, reply, sub, bottom = 1160, children}) => (
  <AbsoluteFill>
    <ChatGround />
    <FrameSvg>
      <Feed f={f} msgs={msgs} top={400} bottom={bottom} />
      <Composer f={f} text={reply?.text ?? ''} typed={reply ? ramp(f, reply.from, reply.to, (t) => t) : 0} y={bottom + 40} tag={reply?.tag} flash={reply ? ramp(f, reply.to, reply.to + 2) * (1 - ramp(f, reply.to + 2, reply.to + 6)) : 0} />
      {children}
    </FrameSvg>
    <ChatHeader sub={sub} />
  </AbsoluteFill>
);
