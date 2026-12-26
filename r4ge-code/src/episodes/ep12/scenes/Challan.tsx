import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C4, Header, Stage, T, faceWidth} from '../../../components/edu4/kit';
import {EASE, ramp} from '../../../lib/anim';
import {ChallanSlip, Clash, ListCard, Pen, SLIP_X, TOUCH, WarningCard, type Field} from '../kit/law/Slip';
import {Band} from '../kit/law/Text';
import {lWordOf} from '../timeline';

/**
 * Scene 8. h1: an illustrated challan is filled in as the words are spoken; the ₹5,000 never stands without KOLKATA
 * POLICE LIST, AUGUST 2024. h2: the slip becomes the left of two cards; the right one is section 177 as it reads since
 * 15 August 2026 ("for the first contravention be issued a warning recorded …"). Their edges do not fit.
 */
const w = (id: string, p: string, after = 0) => lWordOf('challan', id, p, after);
const H1 = 'e12_h1_challan', H2 = 'e12_h2_warning';
const F = {
  yes: w(H1, 'YES'), list: w(H1, "KOLKATA'S"), ear: w(H1, 'EARPHONES'), at: w(H1, 'AT'), rs: w(H1, '₹'), not: w(H1, "DOESN'T"), inter: w(H1, 'INTERCOMS'),
  since: w(H2, 'SINCE'), y26: w(H2, '2026'), change: w(H2, 'CHANGE'), rule: w(H2, 'RULE'), own: w(H2, 'OWN'), rec: w(H2, 'RECORDED'), warn: w(H2, 'WARNING'),
};
const FIELDS: Field[] = [
  {label: 'OFFENCE', value: 'EARPHONE', y: 716, size: 62, from: F.ear, to: F.ear + 11},
  {label: 'PROVISION', value: 'SECTION 184', y: 850, size: 62, from: F.at - 1, to: F.at + 9},
  {label: 'PENALTY', value: '₹5,000', y: 1016, size: 98, from: F.rs, to: F.rs + 12, color: C4.red},
];
const NONE = F.not + 6;
const SLIDE = F.since - 2, IN2 = F.y26 - 6, HIT = F.warn + 5;
export const CUES: {at: number; kind: string}[] = [
  {at: F.yes, kind: 'stamp'}, {at: F.list, kind: 'tick'}, {at: FIELDS[0].from, kind: 'pen'}, {at: FIELDS[1].from, kind: 'pen'}, {at: FIELDS[2].from, kind: 'pen'}, {at: NONE, kind: 'stamp'},
  {at: SLIDE, kind: 'whoosh'}, {at: IN2, kind: 'page'}, {at: F.rec, kind: 'tick'}, {at: HIT, kind: 'click'}, {at: HIT + 11, kind: 'click'}, {at: HIT + 4, kind: 'stamp'},
];

/** Where the pen's tip is: at rest beside the last line, then along each value as it is written, back to rest. */
const REST: [number, number] = [846, 1180];
const penAt = (f: number): [number, number] => {
  const stops: [number, number, number][] = [[F.list + 4, ...REST]];
  for (const d of FIELDS) {
    stops.push([d.from, SLIP_X, d.y - 6]);
    stops.push([d.to, SLIP_X + faceWidth(d.value, 'head', d.size), d.y - 6]);
  }
  stops.push([F.rs + 34, 1330, 860]); // the pen leaves the picture
  if (f <= stops[0][0]) return [stops[0][1], stops[0][2]];
  for (let i = 1; i < stops.length; i++) {
    const [a, ax, ay] = stops[i - 1], [b, bx, by] = stops[i];
    if (f <= b) {
      const writing = i % 2 === 0;
      const k = ramp(f, a, b, writing ? (t) => t : EASE.inOut);
      return [ax + (bx - ax) * k, ay + (by - ay) * k + (writing ? Math.sin(f * 2.4) * 9 - 9 : -Math.sin(k * Math.PI) * 26)];
    }
  }
  const l = stops[stops.length - 1];
  return [l[1], l[2]];
};

export const ChallanScene: React.FC = () => {
  const f = useCurrentFrame();
  // the slip turns over on its way to the left and is the first card when it lands
  const m = ramp(f, SLIDE, SLIDE + 9, EASE.in), m2 = ramp(f, SLIDE + 9, SLIDE + 18, EASE.out);
  const [px, py] = penAt(f);
  // YES. lands big over the empty slip, then goes up beside the question
  const ky = ramp(f, F.yes - 2, F.yes + 4, EASE.out);
  const kt = ramp(f, F.list - 8, F.list + 4, EASE.inOut);
  const yx = 540 + (864 - 540) * kt, yy = 830 + (329 - 830) * kt, ys = 1 + (0.345 - 1) * kt;
  // the right card comes in, is pushed against the left one twice, and stays askew
  const in2 = ramp(f, IN2, IN2 + 15, EASE.out);
  const push = ramp(f, HIT - 7, HIT, EASE.in) - 0.55 * Math.sin(Math.PI * ramp(f, HIT, HIT + 11, (t) => t));
  const dx = (1 - in2) * 560 + 30 + (TOUCH - 30) * push;
  const tilt = 1.1 * ramp(f, HIT + 11, HIT + 16, EASE.out);
  const knock = f >= HIT && f < HIT + 9 ? -7 * Math.sin(((f - HIT) / 9) * Math.PI) : 0;
  return (
    <Stage roadY={1300}>
      <Header f={f} at={-10} t="STILL A CHALLAN?" size={48} y={322} rc="ch-head" />
      {m < 1 ? (
        <g transform={`translate(${(540 - 258 * m).toFixed(1)} ${(827 - 77 * m).toFixed(1)}) scale(${((1 - 0.24 * m) * (1 - m)).toFixed(4)} ${(1 - 0.24 * m).toFixed(4)}) translate(-540 -827)`}>
          <ChallanSlip f={f} fields={FIELDS} src={ramp(f, F.list + 2, F.list + 10, EASE.out)} none={ramp(f, NONE, NONE + 8, EASE.out)} />
          {px < 1320 ? <Pen x={px} y={py} /> : null}
        </g>
      ) : null}
      {ky > 0.01 ? (
        <g opacity={Math.min(1, ky * 1.6)} transform={`translate(${yx.toFixed(1)} ${yy.toFixed(1)}) scale(${(ys * (1.5 - 0.5 * ky)).toFixed(4)})`}>
          <rect x={-428} y={-206} width={844} height={270} rx={30} fill={C4.red} stroke={C4.ink} strokeWidth={9 + 5 * kt} />
          <T x={0} y={18} t="YES." size={250} face="head" fill="#FFFFFF" rc="ch-yes" />
        </g>
      ) : null}
      {m2 > 0 ? <g transform={`translate(${(282 + knock).toFixed(2)} 0) scale(${m2.toFixed(4)} 1) translate(-282 0)`}><ListCard /></g> : null}
      {in2 > 0 ? (
        <g transform={`translate(${dx.toFixed(2)} 0) rotate(${tilt.toFixed(3)} 560 652)`}>
          <WarningCard rule={ramp(f, F.rule - 2, F.rule + 6, EASE.out)} own={ramp(f, F.own - 3, F.own + 5, EASE.out)} sec={ramp(f, F.change - 2, F.change + 6, EASE.out)} warn={ramp(f, F.rec - 5, F.rec + 3, EASE.out)} />
        </g>
      ) : null}
      <Clash x={522} y={652} k={ramp(f, HIT - 1, HIT + 5)} />
      <Band y={1146} h={128} t="THE TWO DON'T MATCH" k={ramp(f, HIT, HIT + 8, EASE.out)} size={56} bar={C4.red} rc="ch-nomatch" />
    </Stage>
  );
};
