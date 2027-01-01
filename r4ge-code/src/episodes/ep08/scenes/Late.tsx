import React from 'react';
import {GroupRoad, chaseCam, leadCam, type RoadCam} from '../../../components/corner/road';
import {find, ride, sampleOf, type GroupRider} from '../../ep07/group';
import {ridersAt} from '../../ep07/scenes/common';
import {S} from '../cast';
import {type Msg} from '../chat';
import {PhoneView, REPLY} from './Chat';
import {Leaving} from './Meet';
import {bt, useSF, type Who} from './common';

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
