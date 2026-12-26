import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS} from '../../../brand/tokens';
import {C4, T, pk} from '../../../components/edu4/kit';
import {ramp} from '../../../lib/anim';
import {ChatGround, ChatHeader, Feed, type Msg} from '../../ep08/chat';
import {S} from '../cast';
import {FrameSvg, bt, useSF} from './common';

const at = (id: string) => bt('chat', id).from;
/** Frames (local to the scene) at which the spoken messages pop in: the sound map reads these. */
export const POPS = [at('c00_notice'), at('r00_five'), at('k00_side'), at('l00_here'), at('c00b_saturday')];
const MSGS: Msg[] = [
  {at: -400, kind: 'chip', text: 'SATURDAY, 9:47 PM'},
  {at: POPS[0] - 2, from: S.CAP, kind: 'post', title: 'SUNDAY RIDE', lines: ['REPORTING: 5:30 AM SHARP', 'NEW RIDER JOINING US: PRIYA']},
  {at: POPS[1] - 2, from: S.R15, text: "I'll be there at five."},
  {at: POPS[2] - 2, from: S.CREATOR, text: 'Which is her good side? Asking for lighting.'},
  {at: POPS[3] - 2, from: S.LATIF, text: "I'll be there first."},
  {at: POPS[4] - 2, from: S.CAP, text: 'Latif? Is that really you?'},
];

/* ---------- 0. Saturday night: each message is spoken by its sender. Cold open, no intro band ---------- */
export const ChatOpen: React.FC = () => {
  const f = useSF();
  return (
    <AbsoluteFill>
      <ChatGround />
      <FrameSvg>
        <Feed f={f} msgs={MSGS} top={400} bottom={1380} />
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
