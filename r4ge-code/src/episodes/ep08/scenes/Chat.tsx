import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS} from '../../../brand/tokens';
import {C4, Pill, T, faceWidth, pk} from '../../../components/edu4/kit';
import {SeriesIntro} from '../../../components/hud/series';
import {ramp} from '../../../lib/anim';
import {S} from '../cast';
import {ChatGround, ChatHeader, Composer, Feed, type Msg} from '../chat';
import {FrameSvg, bt, useSF} from './common';

const lerp = (a: number, b: number, k: number) => Math.round(a + (b - a) * k);
export const POST_CARD: Msg = {at: -60, from: S.CAP, kind: 'post', title: 'SUNDAY BREAKFAST RIDE', lines: ['MEETUP: 6:00 AM SHARP', 'FULL GEAR. FULL TANK.']};
/** Frames (local to scene 1) at which a reply pops in: the sound map reads these. */
// the first three are the three we meet later, so they get time to be read; then the flood speeds up
export const POPS = [16, 36, 56, 74, 90, 104, 116, 126, 134];
export const POLL_AT = 142;
export const STAMP_AT = 178;
const OPEN: Msg[] = [
  {at: -100, kind: 'chip', text: 'SATURDAY, 11:30 PM'},
  POST_CARD,
  {at: -8, from: S.CANC, text: '100% coming, bro!'},
  {at: POPS[0], from: S.SCI, text: 'Weather looks good.'},
  {at: POPS[1], from: S.PEND, text: 'Confirmed, bhai!'},
  {at: POPS[2], from: S.A, text: 'Pakka!'},
  {at: POPS[3], from: S.B, text: 'Full tank done!'},
  {at: POPS[4], from: S.C, text: 'See you at 6!'},
  {at: POPS[5], from: S.D, text: 'In!'},
  {at: POPS[6], from: S.E, text: 'Coming!'},
  {at: POPS[7], from: S.F, text: 'Done!'},
  {at: POLL_AT, from: S.CAP, kind: 'poll', title: 'SUNDAY RIDE: WHO IS COMING?', of: 25, count: (f) => lerp(11, 25, ramp(f, POLL_AT + 4, STAMP_AT - 4, (t) => t))},
];
/** Big two-line stamp in the lower third. */
export const Stamp: React.FC<{a: string; b: string; k: number; y?: number; strike?: number}> = ({a, b, k, y = 1420, strike = 0}) => { const sw = faceWidth(a, 'head', 46) + 40; return k <= 0.01 ? null : (
  <g transform={`translate(540 ${y}) scale(${(1.25 - 0.25 * Math.min(1, k)).toFixed(3)}) translate(-540 ${-y})`} opacity={Math.min(1, k * 1.5)}>
    <rect x={72} y={y - 70} width={936} height={212} rx={22} fill={C4.ink} />
    <T x={540} y={y - 6} t={a} size={46} face="head" fill="#FFFFFF" maxW={860} rc="st-a" />
    <T x={540} y={y + 104} t={b} size={104} face="head" fill={COLORS.red} maxW={860} rc="st-b" />
    {strike > 0 ? <rect x={540 - sw / 2} y={y - 28} width={sw * Math.min(1, strike)} height={9} fill={COLORS.red} /> : null}
  </g>
); };

/* ---------- 1. Saturday night warriors ---------- */
export const ChatOpen: React.FC = () => {
  const f = useSF();
  return (
    <AbsoluteFill>
      <ChatGround />
      <FrameSvg>
        <Feed f={f} msgs={OPEN} top={430} bottom={1470 - 240 * pk(f, STAMP_AT - 3, 6)} />
        <Stamp a="SATURDAY NIGHT" b="25 CONFIRMED" k={pk(f, STAMP_AT, 5)} y={1444} />
      </FrameSvg>
      <SeriesIntro f={f} ep="EP. 08" title={['100% COMING, BRO.']} />
    </AbsoluteFill>
  );
};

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
export const REPLY = 'No worries, bro. Next time.';
export {Pill, bt};
