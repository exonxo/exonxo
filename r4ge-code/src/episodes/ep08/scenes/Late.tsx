import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {FONTS} from '../../../brand/tokens';
import {GroupRoad, chaseCam, leadCam, type RoadCam} from '../../../components/corner/road';
import {Dhaba, DHABA} from '../../../components/env/Dhaba';
import {LaterCard} from '../../../components/hud/ep02/Phone';
import {EASE, ramp} from '../../../lib/anim';
import {find, ride, sampleOf, type GroupRider} from '../../ep07/group';
import {ridersAt} from '../../ep07/scenes/common';
import {pk} from '../../../components/edu4/kit';
import {S} from '../cast';
import type {Msg} from '../chat';
import {PhoneView, POST_CARD, REPLY, Stamp} from './Chat';
import {Leaving} from './Meet';
import {Focus, FrameSvg, Stander, bt, mix, useSF, type Who} from './common';

/* ---------- 6. the Captain has had enough ---------- */
/** [incoming at, text, sender, reply sent at] in local frames: typed, pasted, one tap, then no thought at all */
const CANCELS: [number, string, keyof typeof S, number][] = [[4, 'Tyre puncture, bro.', 'A', 46], [56, 'Slept late. Sorry!', 'B', 80], [90, 'Office call came, bhai.', 'C', 108], [116, 'Next week pakka!', 'D', 128], [134, 'Cousin ka wedding.', 'E', 143]];
export const CANCEL_POPS = CANCELS.map((c) => c[0]);
export const REPLY_SENT = CANCELS.map((c) => c[3]);
const MONTAGE: Msg[] = [{at: -200, kind: 'chip', text: 'SUNDAY, 6:25 AM'}, ...CANCELS.flatMap(([at, text, who, sent]): Msg[] => [{at, from: S[who], text}, {at: sent, from: S.CAP, text: REPLY}])];
/** the riding order of the five: new rider behind the leader, the Classic rider last */
export const ORDER8: Who[] = ['CAPTAIN', 'HUNTER', 'LATIF', 'CREATOR', 'PLAN'];
export const CRUISE = 22; // m/s, about 80 km/h: 20 m between riders is roughly one second
export const FIVE: GroupRider[] = ORDER8.map((who, i) => ride(who, 10 - i * 20, [[0, CRUISE]], i % 2 ? -0.6 : 0.6, 22));
/** montage clock (frame of FIVE) for a local frame of the `ride` beat: three shots of 35 frames */
export const RIDE_SHOT = 46;
export const rideClock = (l: number) => (l < RIDE_SHOT ? 60 + l : 385 + l);
const sOf = (who: Who, c: number) => sampleOf(find(FIVE, who), c).s;
const RideMontage: React.FC<{l: number}> = ({l}) => {
  const c = rideClock(l);
  const rs = ridersAt(FIVE, c);
  let cam: RoadCam;
  if (l < RIDE_SHOT) cam = leadCam(sOf('CAPTAIN', c), {ahead: 38, side: 0.2, height: 13, aimBack: 40, focal: 4300});
  else if (l < 2 * RIDE_SHOT) cam = chaseCam(sOf('PLAN', c), {back: 9, side: 0.4, height: 3.2, aimAhead: 16, focal: 1900, tilt: 6});
  else cam = leadCam(sOf('CAPTAIN', c), {ahead: 15, side: 2.6, height: 2.5, aimBack: 5, focal: 3300});
  return <GroupRoad cam={cam} riders={rs} />;
};
export const Enough: React.FC = () => {
  const f = useSF();
  const WA = bt('enough', 'watch'), RI = bt('enough', 'ride');
  if (f < WA.from) {
    const i = CANCELS.findIndex((c) => f < c[3]);
    const cur = i < 0 ? undefined : CANCELS[i];
    // typed letter by letter, then pasted, then a saved reply, then nothing to do at all
    const reply = !cur || f < cur[0] + 3 ? undefined : i === 0 ? {text: REPLY, from: cur[0] + 12, to: cur[3] - 6} : i === 1 ? {text: REPLY, from: cur[0] + 12, to: cur[0] + 13, tag: 'PASTE'} : {text: REPLY, from: cur[0] + 7, to: cur[0] + 8, tag: 'SAVED REPLY'};
    const n = 20 + CANCELS.filter((c) => f >= c[0]).length - CANCELS.length;
    return <PhoneView f={f} msgs={MONTAGE} sub={`${n} OF 25 CANCELLED`} reply={reply} />;
  }
  if (f < RI.from) return <Leaving f={f} />;
  return <RideMontage l={f - RI.from} />;
};

/* ---------- 8. one week later ---------- */
export const A_POST = 40;
export const AGAIN_POPS = [60, 80, 100];
export const AGAIN_POLL = 114;
export const AGAIN_STAMP = 132;
const AGAIN: Msg[] = [
  {at: -200, kind: 'chip', text: 'SATURDAY, 11:30 PM'},
  {...POST_CARD, at: A_POST},
  {at: AGAIN_POPS[0], from: S.CANC, text: 'Count me in!'},
  {at: AGAIN_POPS[1], from: S.SCI, text: 'Weather looks perfect.'},
  {at: AGAIN_POPS[2], from: S.PEND, text: '100% confirmed, bhai.'},
  {at: AGAIN_POLL, from: S.CAP, kind: 'poll', title: 'SUNDAY RIDE: WHO IS COMING?', of: 25, count: (g) => Math.round(mix(12, 25, ramp(g, AGAIN_POLL + 3, AGAIN_STAMP - 2, (t) => t)))},
];
export const LOGO_AT = bt('again', 'logo').from;
export const Again: React.FC = () => {
  const f = useSF();
  const LO = bt('again', 'look'), P4 = bt('again', 'p04_again'), LG = bt('again', 'logo');
  if (f < A_POST - 2) return <LaterCard frame={f} lines={['ONE WEEK', 'LATER…']} />;
  if (f < LO.from) {
    return (
      <AbsoluteFill>
        <PhoneView f={f} msgs={AGAIN} sub="42 MEMBERS" bottom={1470 - 330 * pk(f, AGAIN_STAMP - 3, 6)} />
        <FrameSvg><Stamp a="SATURDAY NIGHT. AGAIN." b="25 CONFIRMED" k={pk(f, AGAIN_STAMP, 5)} y={1444} /></FrameSvg>
      </AbsoluteFill>
    );
  }
  // Saturday night at the tea stall: the Captain's helmet comes up from the phone, slowly, to the camera
  const up = ramp(f, LO.from + 8, LO.from + 30, EASE.inOut);
  const plan = ramp(f, P4.from - 8, P4.from, EASE.inOut);
  const k = pk(f, LG.from, 6);
  const y = 1560, s = DHABA.pxPerCm * 0.96;
  return (
    <AbsoluteFill style={{background: '#0B0F1E'}}>
      <Focus s={mix(1.9, 2.1, ramp(f, LO.from, LG.end, EASE.out))} px={640} py={1180} cy={900}>
        <AbsoluteFill style={{filter: 'brightness(0.42) saturate(0.7)'}}><Dhaba frame={f} /></AbsoluteFill>
        <AbsoluteFill style={{background: 'rgba(24,44,120,0.38)', mixBlendMode: 'multiply'}} />
        <FrameSvg>
          <ellipse cx={540} cy={y - 400} rx={130} ry={150} fill="#CFE6FF" opacity={0.2 * (1 - up)} />
          <Stander who="CAPTAIN" f={f} x={540} y={y} s={s} a={{pose: 'phone', pitch: 0.55 * (1 - up), tic: false}} />
          <Stander who="PLAN" f={f + 9} x={760} y={y + 12} s={s} a={{pose: f >= P4.from - 8 ? 'crossed' : 'chai', from: 'chai', k: plan, turn: mix(-0.75, 0, plan), tilt: 3 * plan, tic: false, emote: f >= P4.from + 6 ? {kind: 'dots', at: P4.from + 6 + 18, dur: 40} : undefined}} />
        </FrameSvg>
      </Focus>
      {f >= LG.from ? (
        <AbsoluteFill style={{background: `rgba(13,13,13,${(0.72 * Math.min(1, k)).toFixed(3)})`, alignItems: 'center', justifyContent: 'center', flexDirection: 'column'}}>
          <Img src={staticFile('brand/r4ge-logo-white.png')} style={{width: 460, opacity: Math.min(1, k), transform: `scale(${(1.12 - 0.12 * Math.min(1, k)).toFixed(3)})`}} />
          <div data-rc="lg-h" style={{fontFamily: FONTS.post, fontWeight: 700, fontSize: 46, letterSpacing: '0.04em', color: '#FFFFFF', marginTop: 34, opacity: Math.min(1, pk(f, LG.from + 5, 6))}}>@r4ge.crew</div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
