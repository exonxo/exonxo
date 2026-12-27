import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS} from '../../../brand/tokens';
import {C4, T, pk} from '../../../components/edu4/kit';
import {ramp} from '../../../lib/anim';
import {ChatGround, ChatHeader, Feed, type Msg} from '../../ep08/chat';
import {S} from '../cast';
import {Cam, FrameSvg, bt, mix, useSF, w} from './common';
import {Garage} from './midnightGarage';
import {Said} from './midnightKit';
import {LatifMidnight} from './midnightLatif';
import {Party} from './midnightParty';
import {Studio} from './midnightStudio';

const at = (id: string) => bt('chat', id).from;
/** Frames (local to the scene) at which the spoken messages pop in: the sound map reads these (notice, five, wedding, here, saturday). */
export const POPS = [at('c00_notice'), at('r00_five'), at('k00_wedding'), at('l00_here'), at('c00b_saturday') + 3];
const NOT_AT = w('chat', 'k00_wedding', 'NOT');
/** Wipes from one man's midnight to the next (each runs WIPE_LEN frames from here). */
export const WIPES_AT = [POPS[1] - 4, POPS[2] - 4, POPS[3] - 4];
/** The wedding card leaves his hand, on the word NOT. It lands in the bin about 12 frames later. */
export const CARD_GONE_AT = NOT_AT;
/** The cheer: the three rooms at once, until the cut to the silent chat. */
export const PARTY_AT = bt('chat', 'party').from;
const WIPE_LEN = 6;
const FIVE = "I'll be there at five.", WED = "I'm shooting a wedding on Sunday...", NOPE = `${WED} Not\u00a0anymore.`, HERE = "I'll be there first.";
const MSGS: Msg[] = [
  {at: -400, kind: 'chip', text: 'SATURDAY, 9:47 PM'},
  {at: POPS[0] - 2, from: S.CAP, kind: 'post', title: 'SUNDAY RIDE', lines: ['REPORTING: 5:30 AM SHARP', 'NEW RIDER JOINING US: PRIYA']},
  {at: POPS[1] - 2, from: S.R15, text: FIVE},
  {at: POPS[2] - 2, from: S.CREATOR, text: NOPE},
  {at: POPS[3] - 2, from: S.LATIF, text: HERE},
  {at: POPS[4] - 2, from: S.CAP, text: 'Latif? Is that really you?'},
];

/** The new shot comes in from the right behind a slanted red edge. */
const WipeIn: React.FC<{f: number; at: number; children: React.ReactNode}> = ({f, at: a, children}) => {
  if (f < a) return null;
  const x = mix(1160, -460, ramp(f, a - 1, a + WIPE_LEN, (t) => t));
  const done = f >= a + WIPE_LEN;
  return (
    <>
      <AbsoluteFill style={done ? undefined : {clipPath: `polygon(${x + 300}px 0px, 1080px 0px, 1080px 1920px, ${x}px 1920px)`}}>{children}</AbsoluteFill>
      {done ? null : <FrameSvg><path d={`M ${x + 220} 0 H ${x + 316} L ${x + 16} 1920 H ${x - 80} Z`} fill={COLORS.red} /><path d={`M ${x + 316} 0 h 18 l -300 1920 h -18 Z`} fill="#FFFFFF" /></FrameSvg>}
    </>
  );
};

/* ---------- 0. Saturday night: the notice; each reply over its sender's own midnight; the cheer; dead silence ---------- */
export const ChatOpen: React.FC = () => {
  const f = useSF();
  const SAT = bt('chat', 'c00b_saturday').from, [W1, W2, W3] = WIPES_AT;
  const latif = <LatifMidnight l={f - W3} first={w('chat', 'l00_here', 'FIRST') - W3} len={PARTY_AT - W3} />;
  // the three rooms slam in over Latif's
  if (f >= PARTY_AT && f < SAT) return <AbsoluteFill>{f < PARTY_AT + 9 ? latif : null}<Party l={f - PARTY_AT} len={SAT - PARTY_AT} /></AbsoluteFill>;
  const chat = (
    <AbsoluteFill>
      <ChatGround />
      <FrameSvg><Feed f={f} msgs={MSGS} top={400} bottom={1340} /></FrameSvg>
      <ChatHeader sub="42 MEMBERS" />
    </AbsoluteFill>
  );
  // the silence: nothing moves but a creeping push in
  if (f >= SAT) return <Cam s={mix(1, 1.025, (f - SAT) / 74)} fx={600} fy={1180}>{chat}</Cam>;
  const last = f >= W3 + WIPE_LEN ? 3 : f >= W2 + WIPE_LEN ? 2 : f >= W1 + WIPE_LEN ? 1 : 0;
  const grown = f >= NOT_AT - 1;
  return (
    <AbsoluteFill>
      {last < 1 ? chat : null}
      {last < 2 ? <WipeIn f={f} at={W1}><Garage l={f - W1} /><Said f={f} at={POPS[1] - 2} from={S.R15} text={FIVE} bottom={450} /></WipeIn> : null}
      {last < 3 ? <WipeIn f={f} at={W2}><Studio l={f - W2} not={NOT_AT - W2} len={W3 + WIPE_LEN - W2} /><Said f={f} at={POPS[2] - 2} from={S.CREATOR} text={grown ? NOPE : WED} bottom={grown ? 545 : 477} /></WipeIn> : null}
      <WipeIn f={f} at={W3}>{latif}<Said f={f} at={POPS[3] - 2} from={S.LATIF} text={HERE} bottom={450} /></WipeIn>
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
