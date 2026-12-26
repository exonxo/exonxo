import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {lookAt} from '../../../components/corner/road/cameras';
import {EASE, ramp} from '../../../lib/anim';
import {MEETUP, RIDE} from '../constants';
import {Motes} from '../kit/fx';
import {night} from '../kit/light';
import {spinOf, type Sample, type Who} from '../kit/rider';
import {Txt} from '../kit/type';
import {Set3} from '../kit/world';
import {wordAt} from '../timeline';

/**
 * Where and when: the wide city road at the start of the expressway, six in the morning, still dark. One card with
 * everything a rider needs; it stands whole from the first moment and does not move, so that a screenshot always works.
 */
const RED = '#FF3B2A', AMBER = '#FFBE32';
export const Meetup: React.FC = () => {
  const f = useCurrentFrame(), k = f / 180, cam = lookAt({x: -0.6, y: -34 + 5 * k}, 3.1, {x: 1.6, y: 14, z: 2.2}, 1420, 0), V = 8 / 30, on = ramp(f, 0, 6, EASE.out);
  const riders = ([['CAPTAIN', -2.7, -14], ['PLAN', -1.0, -8.5]] as [Who, number, number][]).map(([w, x, y], i): [Who, Sample] => { const s = y + V * f; return [w, {x, y: s, heading: 0, speedKmh: 28, spinFront: spinOf(s), spinRear: spinOf(s), bob: Math.sin(f / 3 + i * 2) * 0.4}]; });
  // the line being spoken is underlined; the words themselves stay as they are
  const mark = (a: number, b: number) => ramp(f, a, a + 6) * (1 - ramp(f, b, b + 8)), tR = wordAt('meetup', 'ny_4_meetup', 'REPORTING'), tL = wordAt('meetup', 'ny_4_meetup', 'DEPARTURE');
  const X = 84, Wd = 912;
  const Row: React.FC<{y: number; label: string; time: string; hot: number; col: string}> = ({y, label, time, hot, col}) => (
    <g>
      <rect x={X} y={y} width={Wd} height={176} rx={20} fill="#0B1122" opacity={0.86} />
      <rect x={X} y={y} width={16} height={176} rx={8} fill={col} />
      <rect x={X} y={y} width={Wd} height={176} rx={20} fill="none" stroke={col} strokeWidth={7} opacity={hot} />
      <Txt x={X + 50} y={y + 110} t={label} size={62} face="label" fill="#DCE6F7" anchor="start" rc={`row-${label}`} />
      <Txt x={X + Wd - 36} y={y + 128} t={time} size={112} maxW={520} anchor="end" rc={`time-${label}`} />
    </g>
  );
  return (
    <AbsoluteFill>
      <Set3 cam={cam} mood="night" f={f + 400} light={night({reach: 60})} riders={riders} mist={[{depth: 60, y: 1000, h: 110, o: 0.8, v: 0.7}, {depth: 14, y: 1160, h: 80, o: 0.45, v: -1.3}, {depth: 4, y: 1560, h: 120, o: 0.35, v: 2.2}]}>
        <linearGradient id="nyMeet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#060A16" stopOpacity={0.5} /><stop offset="0.62" stopColor="#060A16" stopOpacity={0.5} /><stop offset="0.8" stopColor="#060A16" stopOpacity={0.12} /><stop offset="1" stopColor="#060A16" stopOpacity={0} /></linearGradient>
        <rect width={1080} height={1920} fill="url(#nyMeet)" opacity={on} />
        <Motes f={f} k={0.35} />
      </Set3>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: on}}>
        <Txt x={540} y={372} t={RIDE.day} size={120} maxW={912} rc="m-day" fill={AMBER} />
        <Row y={424} label="REPORT" time={RIDE.report} hot={mark(tR, tL - 6)} col={AMBER} />
        <Row y={622} label="LEAVE" time={RIDE.leave} hot={mark(tL, tL + 52)} col={RED} />
        <Txt x={540} y={936} t={RIDE.meetA + '–'} size={118} maxW={912} rc="m-a" />
        <Txt x={540} y={1050} t={RIDE.meetB} size={118} maxW={912} rc="m-b" />
        <Txt x={540} y={1146} t={`to ${RIDE.place}, ${RIDE.town}`} size={50} face="label" maxW={912} fill="#DCE6F7" rc="m-to" />
      </svg>
    </AbsoluteFill>
  );
};
void MEETUP;
