import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS} from '../../../brand/tokens';
import {C4, Pill, T, pk} from '../../../components/edu4/kit';
import {ramp} from '../../../lib/anim';
import {ChatGround, ChatHeader, Feed, type Msg} from '../../ep08/chat';
import {S} from '../cast';
import {FrameSvg, bt, useSF} from './common';

const I = bt('chat', 'idle'), P = bt('chat', 'priya'), R = bt('chat', 'r15'), L = bt('chat', 'latif'), K = bt('chat', 'creator'), FL = bt('chat', 'flood');
/** Frames (local to the scene) at which messages pop in: the sound map reads these. */
export const PRIYA_AT = P.from;
export const REPLIES = [R.from, L.from, K.from];
export const FLOOD = [0, 9, 17, 24, 30, 36, 41, 46].map((d) => FL.from + d);
const MSGS: Msg[] = [
  {at: -400, kind: 'chip', text: 'SATURDAY, 9:10 PM'},
  {at: -300, from: S.CAP, kind: 'post', title: 'SUNDAY BREAKFAST RIDE', lines: ['REPORTING: 6:00 AM SHARP', 'FULL GEAR. FULL TANK.']},
  {at: -200, kind: 'chip', text: 'SEEN BY 42 · NO REPLIES'},
  {at: PRIYA_AT, from: S.CAP, text: 'Guys, a new rider is joining us tomorrow. Her name is Priya.'},
  {at: REPLIES[0], from: S.R15, text: 'Reporting time?'},
  {at: REPLIES[1], from: S.LATIF, text: "I'll be there early."},
  {at: REPLIES[2], from: S.CREATOR, text: 'Bringing my camera.'},
  {at: FLOOD[0], from: S.A, text: 'Coming!'},
  {at: FLOOD[1], from: S.R15, text: 'I can lead her in.'},
  {at: FLOOD[2], from: S.B, text: 'In!'},
  {at: FLOOD[3], from: S.LATIF, text: 'Anyone need chai?'},
  {at: FLOOD[4], from: S.C, text: '100% in.'},
  {at: FLOOD[5], from: S.CREATOR, text: 'Charging batteries.'},
  {at: FLOOD[6], from: S.D, text: 'Pakka!'},
  {at: FLOOD[7], from: S.E, text: 'Coming!'},
];

/* ---------- 1a. The chat miracle: cold open, no intro band ---------- */
export const ChatOpen: React.FC = () => {
  const f = useSF();
  const seen = 1 - ramp(f, I.end - 6, I.end);
  return (
    <AbsoluteFill>
      <ChatGround />
      <FrameSvg>
        <Feed f={f} msgs={MSGS} top={400} bottom={1500} />
        {/* the dead chat before her name: a typing-less, silent feed */}
        {seen > 0 ? <Pill x={540} y={1620} t="2 HOURS, NO REPLIES" size={34} bg={C4.ink} fg="#A8A8A8" k={seen} rc="c9-dead" /> : null}
        <Pill x={540} y={1620} t="12 NEW MESSAGES" size={38} bg={COLORS.red} k={pk(f, FLOOD[2], 5)} rc="c9-new" face="head" />
      </FrameSvg>
      <ChatHeader sub="42 MEMBERS" />
    </AbsoluteFill>
  );
};

/** The title card after scene 2 (client's exception for this episode): the intro band's own type and colours, full screen. */
export const TitleCard: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill style={{background: C4.red}}>
    <AbsoluteFill style={{background: COLORS.bg, top: 1180 + (1 - ramp(f, 0, 7)) * 740}} />
    <FrameSvg>
      <T x={72} y={520} t="THE R4GE CODE · EP. 09" size={40} face="head" anchor="start" fill="#FFFFFF" k={ramp(f, 2, 8)} rc="t9-k" />
      <T x={72} y={690} t="WHEN A" size={124} face="head" anchor="start" fill="#FFFFFF" maxW={936} k={pk(f, 4, 5)} rc="t9-a" />
      <T x={72} y={830} t="FEMALE RIDER" size={124} face="head" anchor="start" fill="#FFFFFF" maxW={936} k={pk(f, 8, 5)} rc="t9-b" />
      <T x={72} y={970} t="JOINS" size={124} face="head" anchor="start" fill={COLORS.bg} maxW={936} k={pk(f, 12, 5)} rc="t9-c" />
      <T x={72} y={1110} t="THE GROUP" size={124} face="head" anchor="start" fill={COLORS.bg} maxW={936} k={pk(f, 15, 5)} rc="t9-d" />
    </FrameSvg>
  </AbsoluteFill>
);
