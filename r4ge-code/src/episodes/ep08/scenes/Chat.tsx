import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS} from '../../../brand/tokens';
import {C4, Pill, T, faceWidth, pk} from '../../../components/edu4/kit';
import {SeriesIntro} from '../../../components/hud/series';
import {ramp} from '../../../lib/anim';
import {S} from '../cast';
import {ChatGround, ChatHeader, Composer, Feed, type Msg} from '../chat';
import {NightStall} from './Stall';
import {FrameSvg, bt, useSF} from './common';

export const POST_CARD: Msg = {at: -60, from: S.CAP, kind: 'post', title: 'SUNDAY BREAKFAST RIDE', lines: ['MEETUP: 6:00 AM SHARP', 'FULL GEAR. FULL TANK.']};
const at = (id: string) => bt('chat', id).from;
const FL = bt('chat', 'flood'), ST = bt('chat', 'stamp'), TS = bt('chat', 'stall'), P5 = bt('chat', 'p05_count');
/** Frames (local to scene 1) at which a SPOKEN message pops in, two frames before its sender starts: the sound map reads these. */
export const POPS = ['s02_hundred', 'w02_checked', 'g02_stop', 'c07_latif', 'l02_alarms'].map((id) => at(id) - 2);
/** the background replies: nobody speaks them, so they may flood */
export const FLOOD = [4, 13, 21, 28, 34, 39].map((k) => FL.from + k);
export const POLL_AT = at('c06_vote') - 2;
export const STAMP_AT = ST.from + 2;
export const STALL_AT = TS.from;
/** every vote that moves the poll: one per spoken promise, then the run to 25 */
const VOTES = [at('s02_hundred') + 8, at('w02_checked') + 8, at('g02_stop') + 8, at('l02_alarms') + 8];
export const VOTE_TICKS = VOTES;
const count = (f: number) => (f < FL.from + 4 ? VOTES.filter((v) => f >= v).length : Math.round(4 + 21 * ramp(f, FL.from + 4, STAMP_AT - 6, (t) => t)));
const OPEN: Msg[] = [
  {at: -100, kind: 'chip', text: 'SATURDAY, 11:30 PM'},
  POST_CARD,
  {at: POPS[0], from: S.CANC, text: '100% coming, bro!'},
  {at: POPS[1], from: S.SCI, text: 'Weather looks good. I checked twice.'},
  {at: POPS[2], from: S.PEND, text: 'Confirmed, bhai! Nothing can stop me.'},
  {at: POPS[3], from: S.CAP, text: 'Latif. Six means six.'},
  {at: POPS[4], from: S.LATIF, text: 'Three alarms set.'},
  {at: FLOOD[0], from: S.A, text: 'Pakka!'},
  {at: FLOOD[1], from: S.B, text: 'Full tank done!'},
  {at: FLOOD[2], from: S.C, text: 'See you at 6!'},
  {at: FLOOD[3], from: S.D, text: 'In!'},
  {at: FLOOD[4], from: S.E, text: 'Coming!'},
  {at: FLOOD[5], from: S.F, text: 'Done!'},
  // last in the list, so it stays pinned under the replies while they push each other up
  {at: POLL_AT, from: S.CAP, kind: 'poll', title: 'SUNDAY RIDE: WHO IS COMING?', of: 25, count},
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

/* ---------- 1. Saturday night, spoken: every message is said by its sender; then the tea stall ---------- */
export const ChatOpen: React.FC = () => {
  const f = useSF();
  // the Classic rider's first line: Saturday night at the tea stall, the Captain pleased with his phone
  if (f >= STALL_AT) return <NightStall f={f} from={STALL_AT} line={P5.from} end={P5.end + 14} chai capLook={P5.from + 30} />;
  return (
    <AbsoluteFill>
      <ChatGround />
      <FrameSvg>
        <Feed f={f} msgs={OPEN} top={430} bottom={1262} />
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
