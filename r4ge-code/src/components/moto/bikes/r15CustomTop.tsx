import React from 'react';
import {INK, LD} from '../ink';
import {R15_PAINT, R15CustomLivery, SLASH_STOPS} from './r15CustomPaint';

/**
 * The custom R15 from above (Episode 9): the outline and paint that MotoTopDown lays over its sport shape for the
 * liveries 'greypink' and 'pink'. `Y` turns a side-view x (cm from the rear axle) into the top view's y.
 * Corrected against the maker's top picture and the side grid: nose at 143, long slim tail to −33 with the plate on
 * a hanger behind it, indicators on the fairing flanks and beside the plate. Tyres hide the rims from here, so what
 * says "this bike" from above is the outlined dark panel on the tank, the slash on the fairing shoulders and the tail,
 * and the blue lines on the brow. Blank plate, no marks.
 */
export const r15CustomTD = (Y: (x: number) => number, livery: R15CustomLivery) => {
  const p = R15_PAINT[livery];
  const id = `r15top-${livery}`;
  const hair = (d: string, c: string, w = 0.7, dash?: string) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" />;
  const body = `M0 ${Y(108)} C12 ${Y(108)} 17.4 ${Y(99)} 17.4 ${Y(88)} C17.4 ${Y(76)} 13 ${Y(66)} 11.4 ${Y(56)} L10.6 ${Y(24)} Q8.4 ${Y(-8)} 2.6 ${Y(-33)} L-2.6 ${Y(-33)} Q-8.4 ${Y(-8)} -10.6 ${Y(24)} L-11.4 ${Y(56)} C-13 ${Y(66)} -17.4 ${Y(76)} -17.4 ${Y(88)} C-17.4 ${Y(99)} -12 ${Y(108)} 0 ${Y(108)} Z`;
  const seat = `M0 ${Y(52)} C7 ${Y(52)} 9.4 ${Y(48)} 10.4 ${Y(44)} L11.6 ${Y(30)} L10 ${Y(16)} Q6 ${Y(11)} 0 ${Y(11)} Q-6 ${Y(11)} -10 ${Y(16)} L-11.6 ${Y(30)} L-10.4 ${Y(44)} C-9.4 ${Y(48)} -7 ${Y(52)} 0 ${Y(52)} Z`;
  const front = `M0 ${Y(143.6)} C7 ${Y(141)} 19.6 ${Y(132)} 22.6 ${Y(118)} L22 ${Y(101)} L-22 ${Y(101)} L-22.6 ${Y(118)} C-19.6 ${Y(132)} -7 ${Y(141)} 0 ${Y(143.6)} Z`;
  const extra = (
    <g>
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={0} y1={Y(92)} x2={0} y2={Y(138)}>
          {p.slash.map((c, i) => (
            <stop key={i} offset={SLASH_STOPS[i]} stopColor={c} />
          ))}
        </linearGradient>
        <linearGradient id={id + 't'} gradientUnits="userSpaceOnUse" x1={0} y1={Y(60)} x2={0} y2={Y(87)}>
          <stop offset={0} stopColor={p.tankLine[0]} />
          <stop offset={1} stopColor={p.tankLine[1]} />
        </linearGradient>
        <linearGradient id={id + 'r'} gradientUnits="userSpaceOnUse" x1={0} y1={Y(-12)} x2={0} y2={Y(14)}>
          {p.slash.map((c, i) => (
            <stop key={i} offset={SLASH_STOPS[i]} stopColor={c} />
          ))}
        </linearGradient>
      </defs>
      {/* long slim plate hanger behind the tail, blank plate, black tail tip with the lamp housing */}
      <rect x={-1.5} y={Y(-12)} width={3} height={Y(-38) - Y(-12)} rx={1.2} fill="#18191C" stroke={INK} strokeWidth={LD} />
      <rect x={-10} y={Y(-37.4)} width={20} height={3} rx={0.6} fill="#E9E7E0" stroke={INK} strokeWidth={LD} />
      <path d={`M-12.4 ${Y(-35.6)} L12.4 ${Y(-35.6)}`} stroke={INK} strokeWidth={1.3} />
      <path d={`M-6 ${Y(-14)} Q-5 ${Y(-26)} -2.6 ${Y(-33)} L2.6 ${Y(-33)} Q5 ${Y(-26)} 6 ${Y(-14)} Z`} fill="#18191C" stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
      {[-1, 1].map((s) => (
        <g key={s}>
          {/* brow: crease, blue edge line; the slash on the fairing shoulder as it shows from above */}
          {hair(`M${s * 4} ${Y(141)} C${s * 11} ${Y(135)} ${s * 16.6} ${Y(127)} ${s * 17.6} ${Y(106)}`, p.bodySh, 0.9)}
          {hair(`M${s * 6.4} ${Y(139.6)} C${s * 12.4} ${Y(134.6)} ${s * 16} ${Y(128)} ${s * 17.4} ${Y(120)}`, p.accent, 1.1)}
          {p.slashBack ? <path d={`M${s * 15.4} ${Y(134)} L${s * 20.6} ${Y(122)} L${s * 21.6} ${Y(104)} L${s * 19} ${Y(104)} L${s * 18.4} ${Y(120)} Z`} fill={p.slashBack} transform={`translate(${s * 0.5} 0.5)`} /> : null}
          <path d={`M${s * 15.4} ${Y(134)} L${s * 20.6} ${Y(122)} L${s * 21.6} ${Y(104)} L${s * 19} ${Y(104)} L${s * 18.4} ${Y(120)} Z`} fill={`url(#${id})`} />
          {/* tank: knee recess; seat stitching; the small slash on the tail panel */}
          <path d={`M${s * 15} ${Y(86)} C${s * 14.6} ${Y(78)} ${s * 12} ${Y(71)} ${s * 9.6} ${Y(60)} C${s * 8.6} ${Y(72)} ${s * 10} ${Y(81)} ${s * 15} ${Y(86)} Z`} fill={p.bodyDeep} stroke={p.bodySh} strokeWidth={LD} />
          {hair(`M${s * 8.4} ${Y(46)} L${s * 9.6} ${Y(30)} L${s * 8} ${Y(17)}`, '#5E636A', 0.6, '1.4 1')}
          <path d={`M${s * 9.6} ${Y(14)} L${s * 8} ${Y(-2)} L${s * 5.6} ${Y(-12)} L${s * 7.4} ${Y(1)} Z`} fill={`url(#${id}r)`} />
          {/* fork caps, clip-on, lever, bar end */}
          <circle cx={s * 8} cy={Y(104)} r={2.3} fill="#B8902C" stroke={INK} strokeWidth={LD} />
          <path d={`M${s * 21} ${Y(101.6)} L${s * 31} ${Y(99.6)}`} stroke={INK} strokeWidth={2} fill="none" />
          <path d={`M${s * 21} ${Y(101.6)} L${s * 31} ${Y(99.6)}`} stroke="#C9CDD2" strokeWidth={0.9} fill="none" />
          <circle cx={s * 34.6} cy={Y(96) + 2} r={1.5} fill={p.barEnd} stroke={INK} strokeWidth={0.5} />
          {/* stalks of the flank indicators and of the rear pair */}
          <path d={`M${s * 21.6} ${Y(106)} L${s * 25} ${Y(106)} M${s * 1.6} ${Y(-35.2)} L${s * 11} ${Y(-36)}`} stroke={INK} strokeWidth={1.6} strokeLinecap="round" />
        </g>
      ))}
      {/* the outlined dark panel on top of the tank, filler cap */}
      <path d={`M-5 ${Y(60)} L5 ${Y(60)} L6.4 ${Y(72)} L5.4 ${Y(86)} L0 ${Y(87.4)} L-5.4 ${Y(86)} L-6.4 ${Y(72)} Z`} fill={p.tankPanel} stroke={`url(#${id}t)`} strokeWidth={1.2} strokeLinejoin="round" />
      <circle cx={0} cy={Y(80)} r={3} fill="#34373C" stroke={INK} strokeWidth={LD} />
      <circle cx={0} cy={Y(80)} r={1.7} fill="none" stroke="#8E939A" strokeWidth={0.4} />
      {/* instrument under the smoked screen, screen edge light */}
      <rect x={-7.4} y={Y(113)} width={14.8} height={4.4} rx={1} fill="#0D1622" stroke={INK} strokeWidth={LD} />
      {hair(`M-5.6 ${Y(110.8)} L1 ${Y(110.8)}`, '#E9F4FF', 0.9)}
      <path d={`M-11 ${Y(112)} Q0 ${Y(137)} 11 ${Y(112)} Q0 ${Y(119)} -11 ${Y(112)} Z`} fill={p.screen} fillOpacity={p.screenO} stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
      {hair(`M-6 ${Y(121)} Q-3 ${Y(128)} 0 ${Y(129.6)}`, '#F3EFE6', 0.8)}
      {/* pillion pad, silver end cap of the silencer */}
      <path d={`M-6.4 ${Y(10)} Q0 ${Y(12.6)} 6.4 ${Y(10)} L4.6 ${Y(-16)} Q0 ${Y(-19)} -4.6 ${Y(-16)} Z`} fill="#1E1F22" stroke={INK} strokeWidth={LD} />
      <rect x={10} y={Y(0)} width={8.8} height={8.8} rx={2} fill="#C9CDD2" stroke={INK} strokeWidth={LD} />
    </g>
  );
  return {
    body, seat, front, screen: undefined, extra,
    bodyFill: p.body, bodyShade: p.bodySh, frontFill: p.body, fenderFill: p.guard,
    stripe: p.body, stripeW: 0.01, noseStripe: false,
    armFill: '#4A4E55', forkFill: '#B8902C',
    tailY: Y(-31.4), tailW: 5,
    indFront: [26, Y(106)] as [number, number], indRear: [12.6, Y(-36.2)] as [number, number],
  };
};
