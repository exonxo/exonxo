import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C4, Header, Stage, T, faceWidth} from '../../../components/edu4/kit';
import {EASE, ramp} from '../../../lib/anim';
import {ChallanSlip, Pen, SLIP_X, WarningNote, type Field} from '../kit/law/Slip';
import {lWordOf} from '../timeline';

/**
 * Scene 7. An illustrated challan is filled in as the words are spoken; the ₹5,000 never stands without KOLKATA POLICE
 * LIST, AUGUST 2024. A note stuck beside it carries section 177 as it reads since 15 August 2026 ("for the first
 * contravention be issued a warning recorded …"): text only, no spoken line since the second cut.
 */
const w = (id: string, p: string, after = 0) => lWordOf('challan', id, p, after);
const H1 = 'e12_h1_challan';
const F = {
  yes: w(H1, 'YES'), list: w(H1, "KOLKATA'S"), ear: w(H1, 'EARPHONES'), at: w(H1, 'AT'), rs: w(H1, '₹'), not: w(H1, "DOESN'T"), inter: w(H1, 'INTERCOMS'),
};
const FIELDS: Field[] = [
  {label: 'OFFENCE', value: 'EARPHONE', y: 716, size: 62, from: F.ear, to: F.ear + 11},
  {label: 'PROVISION', value: 'SECTION 184', y: 850, size: 62, from: F.at - 1, to: F.at + 9},
  {label: 'PENALTY', value: '₹5,000', y: 1016, size: 98, from: F.rs, to: F.rs + 12, color: C4.red},
];
const NONE = F.not + 6;
/** the note: twelve words, up for 4.6 seconds; the pen has just left */
const NOTE = F.rs + 20;
export const CUES: {at: number; kind: string}[] = [
  {at: F.yes, kind: 'stamp'}, {at: F.list, kind: 'tick'}, {at: FIELDS[0].from, kind: 'pen'}, {at: FIELDS[1].from, kind: 'pen'}, {at: FIELDS[2].from, kind: 'pen'}, {at: NONE, kind: 'stamp'},
  {at: NOTE + 6, kind: 'page'},
];

/** Where the pen's tip is: at rest beside the last line, then along each value as it is written, back to rest. */
const REST: [number, number] = [846, 1180];
const penAt = (f: number): [number, number] => {
  const stops: [number, number, number][] = [[F.list + 4, ...REST]];
  for (const d of FIELDS) {
    stops.push([d.from, SLIP_X, d.y - 6]);
    stops.push([d.to, SLIP_X + faceWidth(d.value, 'head', d.size), d.y - 6]);
  }
  stops.push([F.rs + 27, 1330, 1010]); // the pen leaves the picture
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
  const [px, py] = penAt(f);
  // YES. lands big over the empty slip, then goes up beside the question
  const ky = ramp(f, F.yes - 2, F.yes + 4, EASE.out);
  const kt = ramp(f, F.list - 8, F.list + 4, EASE.inOut);
  const yx = 540 + (864 - 540) * kt, yy = 830 + (329 - 830) * kt, ys = 1 + (0.345 - 1) * kt;
  const note = ramp(f, NOTE, NOTE + 9, EASE.out);
  return (
    <Stage roadY={1300}>
      <Header f={f} at={-10} t="STILL A CHALLAN?" size={48} y={322} rc="ch-head" />
      <ChallanSlip f={f} fields={FIELDS} src={ramp(f, F.list + 2, F.list + 10, EASE.out)} none={ramp(f, NONE, NONE + 8, EASE.out)} />
      <WarningNote k={note} />
      {px < 1320 ? <Pen x={px} y={py} /> : null}
      {ky > 0.01 ? (
        <g opacity={Math.min(1, ky * 1.6)} transform={`translate(${yx.toFixed(1)} ${yy.toFixed(1)}) scale(${(ys * (1.5 - 0.5 * ky)).toFixed(4)})`}>
          <rect x={-428} y={-206} width={844} height={270} rx={30} fill={C4.red} stroke={C4.ink} strokeWidth={9 + 5 * kt} />
          <T x={0} y={18} t="YES." size={250} face="head" fill="#FFFFFF" rc="ch-yes" />
        </g>
      ) : null}
    </Stage>
  );
};
