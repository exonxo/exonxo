import React from 'react';
import {COLORS} from '../../brand/tokens';
import {RiderLook} from '../characters/looks';
import {RiderTopV3} from '../characters/v3ride/TopV3';
import {BIKE, BikeVariant} from './geometry';
import {AMBER, AMBER_OFF, blinkOn, Glow, INK, LD, LW, Panel, RIM, TAIL_OFF, TAIL_RED} from './ink';

/**
 * Overhead diagram view: cm units, bike centre at (0,0), facing UP (-y).
 * Built for spacing diagrams at ~1–1.5 px/cm, so shapes are simple and bold.
 */

/** side-view x -> top-down y */
const ty = (v: BikeVariant, x: number) => {
  const s = BIKE[v];
  return -(x - (s.rearX + s.frontX) / 2);
};

const rr = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y} L${x + w - r} ${y} Q${x + w} ${y} ${x + w} ${y + r} L${x + w} ${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} L${x + r} ${y + h} Q${x} ${y + h} ${x} ${y + h - r} L${x} ${y + r} Q${x} ${y} ${x + r} ${y} Z`;

type TD = {
  frontTyre: [number, number]; // width, length
  rearTyre: [number, number];
  body: string; // tank + seat + tail outline
  bodyFill: string;
  bodyShade: string;
  seat: string;
  seatFill: string;
  engine: string; // engine / side covers peeking out under the tank
  front: string; // headlight nacelle / fairing
  frontFill: string;
  lens: string; // headlight lens stroke path
  screen?: string;
  fender?: string; // ronin high fender / ADV beak
  tailY: number;
  tailW: number;
  indFront: [number, number];
  indRear: [number, number];
  stripe: string;
  stripeW: number;
  stripeFrom: number;
  stripeTo: number;
  cases?: {y0: number; y1: number; x0: number; x1: number; r: number; fill: string; shade: string};
  topBox?: {y0: number; y1: number; half: number};
  rack?: {y0: number; y1: number; half: number};
  // ---- optional extras (crew bikes); existing variants leave them unset
  forkFill?: string;
  armFill?: string;
  fenderFill?: string;
  /** crash bars / tank guards, drawn as a thick ink-cased tube path */
  bars?: string;
  /** carry the centre stripe over the nose fairing (sport shapes) */
  noseStripe?: boolean;
  /** right-side silencer: x centre, y range, width */
  exhaust?: {x: number; y0: number; y1: number; w: number; fill: string};
  /** small overhead details drawn above the handlebar (ronin: bar pad, tank sticker, backrest) */
  extra?: React.ReactNode;
};

const half = (v: BikeVariant) => (BIKE[v].rearX + BIKE[v].frontX) / 2;

/** thin line helper for the overhead details */
const Hair: React.FC<{d: string; c?: string; w?: number; dash?: string}> = ({d, c = '#4A4E55', w = 0.7, dash}) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeDasharray={dash} />;
const Dots: React.FC<{at: [number, number][]; c?: string; r?: number}> = ({at, c = '#A6AAB0', r = 0.7}) => (
  <g>
    <path d={at.map(([x, y]) => `M${x} ${y} l0.01 0`).join(' ')} fill="none" stroke={INK} strokeWidth={r * 2 + 0.7} />
    <path d={at.map(([x, y]) => `M${x} ${y} l0.01 0`).join(' ')} fill="none" stroke={c} strokeWidth={r * 2 - 0.2} />
  </g>
);

/** Captain's bike from above: knee panels, stitching, yoke, round instrument, phone, levers, rack slots, can cap, plate. */
const roninTopDetail = (Y: (x: number) => number) => (
  <g>
    {[-1, 1].map((s) => (
      <g key={s}>
        <path d={`M${s * 14.4} ${Y(84)} C${s * 14.6} ${Y(76)} ${s * 11.6} ${Y(66)} ${s * 9.8} ${Y(56)} C${s * 9.4} ${Y(66)} ${s * 9.8} ${Y(78)} ${s * 14.4} ${Y(84)} Z`} fill="#4D5158" stroke={INK} strokeWidth={LD} />
        <Hair d={`M${s * 11} ${Y(64)} L${s * 12.4} ${Y(66)} M${s * 11} ${Y(68)} L${s * 13} ${Y(70)} M${s * 11.4} ${Y(72)} L${s * 13.6} ${Y(74)}`} c="#1A1B1E" />
        <Hair d={`M${s * 9.4} ${Y(46)} L${s * 9.6} ${Y(-6)}`} c="#C6392E" w={0.6} dash="1.4 1" />
        {/* fork caps on the yoke, lever, switch pod */}
        <circle cx={s * 8.6} cy={Y(105.6)} r={2.4} fill="#34373C" stroke={INK} strokeWidth={LD} />
        <circle cx={s * 8.6} cy={Y(105.6)} r={0.9} fill="#A6AAB0" />
        <path d={`M${s * 24} ${Y(97)} L${s * 36} ${Y(97.4)}`} stroke={INK} strokeWidth={2} fill="none" />
        <path d={`M${s * 24} ${Y(97)} L${s * 36} ${Y(97.4)}`} stroke="#8C9095" strokeWidth={0.9} fill="none" />
        <rect x={s * 25.4 - 2} y={Y(95)} width={4} height={4.4} rx={1} fill="#1E1F22" stroke={INK} strokeWidth={LD} />
        <Hair d={`M${s * 5} ${Y(-26)} L${s * 11.4} ${Y(-26)} M${s * 5} ${Y(-30)} L${s * 11.4} ${Y(-30)} M${s * 5} ${Y(-34)} L${s * 11.4} ${Y(-34)}`} c="#070708" w={1.5} />
      </g>
    ))}
    <Hair d={`M-10.4 ${Y(12)} Q0 ${Y(8)} 10.4 ${Y(12)}`} c="#C6392E" w={0.6} dash="1.4 1" />
    <Hair d={`M-9 ${Y(38)} L9 ${Y(38)} M-9.6 ${Y(28)} L9.6 ${Y(28)} M-9.6 ${Y(19)} L9.6 ${Y(19)}`} c="#2C2E33" w={0.8} />
    <Hair d={`M7 ${Y(98)} C10.6 ${Y(94)} 11.4 ${Y(88)} 10.4 ${Y(80)}`} c="#7B818A" w={1.2} />
    {/* round instrument left of centre, phone on the right */}
    <circle cx={-11.5} cy={Y(89)} r={4.4} fill="#141517" stroke={INK} strokeWidth={LD + 0.2} />
    <circle cx={-11.5} cy={Y(89)} r={3} fill="none" stroke="#FFF4DC" strokeWidth={0.7} strokeDasharray="12 7" />
    <rect x={10} y={Y(90.4)} width={7.2} height={3} rx={0.8} fill="#2B3A45" stroke={INK} strokeWidth={LD} />
    <Dots at={[[-1.2, Y(88.8)], [1.2, Y(91.2)], [-5, Y(140)], [5, Y(140)], [-9, Y(-18)], [9, Y(-18)]]} />
    <Hair d={`M0 ${Y(112)} L0 ${Y(149)}`} c="#5A5E66" w={0.9} />
    {/* can: clamp, carbon lines, end cap; rear blade + blank plate behind the rack */}
    <Hair d={`M12.4 ${Y(23)} L23.6 ${Y(23)}`} c="#8C9095" w={1.4} />
    <Hair d={`M14 ${Y(18)} L22 ${Y(12)} M14 ${Y(12)} L22 ${Y(6)} M14 ${Y(6)} L22 ${Y(0)} M14 ${Y(0)} L22 ${Y(-6)}`} c="#4A4E55" w={0.5} />
    <Hair d={`M12.6 ${Y(-9)} L23.4 ${Y(-9)}`} c="#6A6F77" w={0.8} />
    <rect x={-10} y={Y(-39.4)} width={20} height={3.4} rx={0.6} fill="#E9E7E0" stroke={INK} strokeWidth={LD} />
  </g>
);

/** R15 from above: fairing creases, instrument, clip-ons, tank recesses, split seat, alloy can cap, blank plate. */
const r15TopDetail = (Y: (x: number) => number) => (
  <g>
    {[-1, 1].map((s) => (
      <g key={s}>
        <Hair d={`M${s * 4} ${Y(146)} C${s * 12} ${Y(138)} ${s * 18} ${Y(128)} ${s * 19} ${Y(107)}`} c="#07080A" w={0.9} />
        <Hair d={`M${s * 8} ${Y(146)} C${s * 18} ${Y(137)} ${s * 23} ${Y(128)} ${s * 24} ${Y(118)}`} c="#1F5BFF" w={1.1} />
        <Hair d={`M${s * 5} ${Y(104)} C${s * 11} ${Y(102)} ${s * 14.6} ${Y(94)} ${s * 13.6} ${Y(84)}`} c="#1F5BFF" w={1} />
        <path d={`M${s * 15.6} ${Y(88)} C${s * 15} ${Y(80)} ${s * 12} ${Y(74)} ${s * 9.6} ${Y(66)} C${s * 8.6} ${Y(76)} ${s * 10} ${Y(84)} ${s * 15.6} ${Y(88)} Z`} fill="#26282C" stroke={INK} strokeWidth={LD} />
        <Hair d={`M${s * 7} ${Y(58)} L${s * 6.6} ${Y(34)}`} c="#5E636A" w={0.6} dash="1.4 1" />
        <Hair d={`M${s * 8.6} ${Y(24)} Q${s * 6} ${Y(-4)} ${s * 1.6} ${Y(-24)}`} c="#1F5BFF" w={0.9} />
        <circle cx={s * 8} cy={Y(104)} r={2.3} fill="#1F3F8F" stroke={INK} strokeWidth={LD} />
        <path d={`M${s * 21} ${Y(103)} L${s * 31} ${Y(101)}`} stroke={INK} strokeWidth={2} fill="none" />
        <path d={`M${s * 21} ${Y(103)} L${s * 31} ${Y(101)}`} stroke="#C9CDD2" strokeWidth={0.9} fill="none" />
        <circle cx={s * (BIKE.r15.barHalf + 0.6)} cy={Y(BIKE.r15.pose.hand[0]) + 2} r={1.5} fill="#1F5BFF" stroke={INK} strokeWidth={0.5} />
      </g>
    ))}
    {/* instrument behind the screen, screen light, filler cap, pillion pad seam */}
    <rect x={-7.4} y={Y(111)} width={14.8} height={4} rx={1} fill="#0D1622" stroke={INK} strokeWidth={LD} />
    <Hair d={`M-5.6 ${Y(109)} L1 ${Y(109)}`} c="#E9F4FF" w={1} />
    <Hair d={`M-5 ${Y(117.4)} Q-2 ${Y(118.6)} 2 ${Y(118.4)}`} c="#F3EFE6" w={0.9} />
    <circle cx={0} cy={Y(80)} r={3} fill="#34373C" stroke={INK} strokeWidth={LD} />
    <Dots at={[[-1.6, Y(80)], [1.6, Y(80)], [0, Y(81.6)], [0, Y(78.4)]]} r={0.45} />
    <path d={`M-6.4 ${Y(14)} Q0 ${Y(17)} 6.4 ${Y(14)} L4.8 ${Y(-7)} Q0 ${Y(-10)} -4.8 ${Y(-7)} Z`} fill="#1E1F22" stroke={INK} strokeWidth={LD} />
    <Dots at={[[-16, Y(110)], [16, Y(110)], [-12, Y(130)], [12, Y(130)]]} />
    <rect x={10} y={Y(0)} width={8.8} height={9} rx={2} fill="#C9CDD2" stroke={INK} strokeWidth={LD} />
    <rect x={-9.6} y={Y(-34)} width={19.2} height={3} rx={0.6} fill="#E9E7E0" stroke={INK} strokeWidth={LD} />
  </g>
);

/** `shape` picks the outline family; `v` supplies the dimensions. */
const make = (v: BikeVariant, shape: BikeVariant = v): TD => {
  const m = half(v);
  const Y = (x: number) => +(m - x).toFixed(2);
  if (shape === 'ronin')
    return {
      frontTyre: [11, 2 * 29.3],
      rearTyre: [13, 2 * 30.7],
      body: `M0 ${Y(106)} C10 ${Y(106)} 16 ${Y(97)} 16 ${Y(87)} C16 ${Y(75)} 12 ${Y(66)} 11 ${Y(58)} L12 ${Y(0)} Q12 ${Y(-16)} 7 ${Y(-27)} L-7 ${Y(-27)} Q-12 ${Y(-16)} -12 ${Y(0)} L-11 ${Y(58)} C-12 ${Y(66)} -16 ${Y(75)} -16 ${Y(87)} C-16 ${Y(97)} -10 ${Y(106)} 0 ${Y(106)} Z`,
      bodyFill: '#1E1F22',
      bodyShade: '#0A0A0B',
      seat: `M0 ${Y(62)} C9 ${Y(62)} 12 ${Y(56)} 12 ${Y(48)} L12 ${Y(-8)} Q11 ${Y(-20)} 0 ${Y(-21)} Q-11 ${Y(-20)} -12 ${Y(-8)} L-12 ${Y(48)} C-12 ${Y(56)} -9 ${Y(62)} 0 ${Y(62)} Z`,
      seatFill: '#141416',
      engine: rr(-19, Y(100), 38, 44, 8),
      front: `M0 ${Y(131)} C7 ${Y(131)} 10 ${Y(127)} 10 ${Y(121)} C10 ${Y(116)} 7 ${Y(113)} 0 ${Y(113)} C-7 ${Y(113)} -10 ${Y(116)} -10 ${Y(121)} C-10 ${Y(127)} -7 ${Y(131)} 0 ${Y(131)} Z`,
      frontFill: '#1E1F22',
      lens: `M-7 ${Y(128)} Q0 ${Y(132.5)} 7 ${Y(128)}`,
      // v3 (the real bike): long HIGH fender blade from behind the fork to short of the tyre's front edge
      fender: `M0 ${Y(153)} C3.4 ${Y(152)} 5.6 ${Y(146)} 6.4 ${Y(136)} L6.8 ${Y(112)} Q6.6 ${Y(107)} 0 ${Y(107)} Q-6.6 ${Y(107)} -6.8 ${Y(112)} L-6.4 ${Y(136)} C-5.6 ${Y(146)} -3.4 ${Y(152)} 0 ${Y(153)} Z`,
      // flat luggage plate behind the seat, engine-guard hoops, short fat can on the right
      rack: {y0: Y(-16), y1: Y(-39), half: 14},
      bars: `M11 ${Y(99)} L22 ${Y(99)} Q24 ${Y(99)} 24 ${Y(97)} L24 ${Y(95)} M-11 ${Y(99)} L-22 ${Y(99)} Q-24 ${Y(99)} -24 ${Y(97)} L-24 ${Y(95)}`,
      exhaust: {x: 18, y0: Y(34), y1: Y(-17), w: 12.5, fill: '#1B1C1F'},
      extra: (
        <g>
          {/* pillion backrest pad on the plate */}
          <path d={rr(-12.5, Y(-15), 25, 7, 3)} fill="#18191B" stroke={INK} strokeWidth={LW} />
          <path d={`M-9 ${Y(-16.6)} L9 ${Y(-16.6)}`} stroke="#C6392E" strokeWidth={0.5} strokeDasharray="1.2 0.9" />
          {/* red club sticker on the tank top (too small to read here: plain red block) + filler cap */}
          <rect x={-4.4} y={Y(84)} width={8.8} height={4.8} rx={0.8} fill={COLORS.red} stroke={INK} strokeWidth={LD} />
          <circle cx={0} cy={Y(90)} r={2.6} fill="#34373C" stroke={INK} strokeWidth={LD} />
          {/* yellow / black bar pad on the cross-brace (blank) */}
          <path d={`M-8.5 ${Y(95.5)} L8.5 ${Y(95.5)}`} stroke={INK} strokeWidth={5.4} />
          <path d={`M-8.5 ${Y(95.5)} L8.5 ${Y(95.5)}`} stroke="#F2C230" strokeWidth={3.6} />
          <path d={`M-6 ${Y(94)} L-4 ${Y(97)} M-1 ${Y(94)} L1 ${Y(97)} M4 ${Y(94)} L6 ${Y(97)}`} stroke="#141416" strokeWidth={1.2} />
          {roninTopDetail(Y)}
        </g>
      ),
      tailY: Y(-18),
      tailW: 16,
      indFront: [13, Y(116)],
      indRear: [17, Y(-27)],
      stripe: '#2A2B2F', // v2: full black, no red stripe
      stripeW: 1.2,
      stripeFrom: Y(102),
      stripeTo: Y(66),
    };
  if (shape === 'sport')
    return {
      frontTyre: [12, 60],
      rearTyre: [18, 60],
      body: `M0 ${Y(110)} C12 ${Y(110)} 18 ${Y(101)} 18 ${Y(92)} C18 ${Y(80)} 13 ${Y(72)} 11 ${Y(64)} L10 ${Y(28)} Q8 ${Y(-6)} 0 ${Y(-30)} Q-8 ${Y(-6)} -10 ${Y(28)} L-11 ${Y(64)} C-13 ${Y(72)} -18 ${Y(80)} -18 ${Y(92)} C-18 ${Y(101)} -12 ${Y(110)} 0 ${Y(110)} Z`,
      bodyFill: COLORS.broBlue,
      bodyShade: COLORS.broBlueDark,
      seat: `M0 ${Y(66)} C8 ${Y(66)} 10 ${Y(60)} 10 ${Y(54)} L9 ${Y(34)} Q6 ${Y(28)} 0 ${Y(28)} Q-6 ${Y(28)} -9 ${Y(34)} L-10 ${Y(54)} C-10 ${Y(60)} -8 ${Y(66)} 0 ${Y(66)} Z`,
      seatFill: '#16171B',
      engine: rr(-22, Y(108), 44, 46, 10),
      front: `M0 ${Y(151)} C8 ${Y(147)} 22 ${Y(135)} 25 ${Y(119)} L23 ${Y(104)} L-23 ${Y(104)} L-25 ${Y(119)} C-22 ${Y(135)} -8 ${Y(147)} 0 ${Y(151)} Z`,
      frontFill: COLORS.broBlue,
      lens: `M-15 ${Y(134)} L-5 ${Y(144)} M15 ${Y(134)} L5 ${Y(144)}`,
      screen: `M-10 ${Y(112)} Q0 ${Y(124)} 10 ${Y(112)} Z`,
      tailY: Y(-30),
      tailW: 5,
      indFront: [24, Y(122)],
      indRear: [9, Y(-18)],
      stripe: '#F4F6FA',
      stripeW: 3.2,
      stripeFrom: Y(149),
      stripeTo: Y(-24),
    };
  if (shape === 'adventure')
    return {
      frontTyre: [9, 70],
      rearTyre: [14, 66],
      body: `M0 ${Y(118)} C15 ${Y(118)} 21 ${Y(108)} 21 ${Y(96)} C21 ${Y(82)} 15 ${Y(74)} 13 ${Y(66)} L12 ${Y(10)} Q12 ${Y(-6)} 9 ${Y(-12)} L-9 ${Y(-12)} Q-12 ${Y(-6)} -12 ${Y(10)} L-13 ${Y(66)} C-15 ${Y(74)} -21 ${Y(82)} -21 ${Y(96)} C-21 ${Y(108)} -15 ${Y(118)} 0 ${Y(118)} Z`,
      bodyFill: '#E6E2D8',
      bodyShade: '#A9A498',
      seat: `M0 ${Y(68)} C10 ${Y(68)} 13 ${Y(62)} 13 ${Y(54)} L12 ${Y(0)} Q11 ${Y(-12)} 0 ${Y(-13)} Q-11 ${Y(-12)} -12 ${Y(0)} L-13 ${Y(54)} C-13 ${Y(62)} -10 ${Y(68)} 0 ${Y(68)} Z`,
      seatFill: '#18191B',
      engine: rr(-26, Y(120), 52, 54, 10),
      front: `M0 ${Y(140)} C8 ${Y(140)} 15 ${Y(134)} 18 ${Y(124)} L17 ${Y(112)} L-17 ${Y(112)} L-18 ${Y(124)} C-15 ${Y(134)} -8 ${Y(140)} 0 ${Y(140)} Z`,
      frontFill: '#E6E2D8',
      lens: `M-8 ${Y(137)} Q0 ${Y(141.5)} 8 ${Y(137)}`,
      screen: `M-14 ${Y(110)} Q0 ${Y(122)} 14 ${Y(110)} L12 ${Y(104)} Q0 ${Y(113)} -12 ${Y(104)} Z`,
      fender: `M0 ${Y(166)} C4 ${Y(160)} 7 ${Y(150)} 7 ${Y(140)} L-7 ${Y(140)} C-7 ${Y(150)} -4 ${Y(160)} 0 ${Y(166)} Z`,
      tailY: Y(-34),
      tailW: 6,
      indFront: [18, Y(126)],
      indRear: [12, Y(-27)],
      stripe: COLORS.red,
      stripeW: 1.2,
      stripeFrom: Y(114),
      stripeTo: Y(76),
      cases: {y0: Y(14), y1: Y(-40), x0: 14, x1: 34, r: 2.5, fill: '#C4C8CD', shade: '#7E848B'},
      rack: {y0: Y(8), y1: Y(-36), half: 11},
    };
  if (shape === 'himalayan')
    return {
      frontTyre: [9, 69.6],
      rearTyre: [14, 65.6],
      body: `M0 ${Y(116)} C14 ${Y(116)} 20 ${Y(106)} 20 ${Y(95)} C20 ${Y(82)} 15 ${Y(74)} 13 ${Y(66)} L12 ${Y(10)} Q12 ${Y(-6)} 9 ${Y(-14)} L-9 ${Y(-14)} Q-12 ${Y(-6)} -12 ${Y(10)} L-13 ${Y(66)} C-15 ${Y(74)} -20 ${Y(82)} -20 ${Y(95)} C-20 ${Y(106)} -14 ${Y(116)} 0 ${Y(116)} Z`,
      bodyFill: '#7B5236',
      bodyShade: '#4A2F1E',
      seat: `M0 ${Y(70)} C10 ${Y(70)} 13 ${Y(63)} 13 ${Y(55)} L12 ${Y(0)} Q11 ${Y(-12)} 0 ${Y(-13)} Q-11 ${Y(-12)} -12 ${Y(0)} L-13 ${Y(55)} C-13 ${Y(63)} -10 ${Y(70)} 0 ${Y(70)} Z`,
      seatFill: '#18191B',
      engine: rr(-24, Y(118), 48, 56, 10),
      front: `M0 ${Y(141)} C7 ${Y(141)} 12 ${Y(135)} 13 ${Y(127)} L12 ${Y(116)} L-12 ${Y(116)} L-13 ${Y(127)} C-12 ${Y(135)} -7 ${Y(141)} 0 ${Y(141)} Z`,
      frontFill: '#7B5236',
      lens: `M-6.5 ${Y(138.5)} Q0 ${Y(142)} 6.5 ${Y(138.5)}`,
      screen: `M-11 ${Y(124)} Q0 ${Y(132)} 11 ${Y(124)} L10 ${Y(118)} Q0 ${Y(124)} -10 ${Y(118)} Z`,
      fender: `M0 ${Y(186)} C4 ${Y(181)} 6.5 ${Y(172)} 6.5 ${Y(160)} L6.5 ${Y(126)} L-6.5 ${Y(126)} L-6.5 ${Y(160)} C-6.5 ${Y(172)} -4 ${Y(181)} 0 ${Y(186)} Z`,
      fenderFill: '#1E1F22',
      tailY: Y(-36),
      tailW: 6,
      indFront: [17, Y(129)],
      indRear: [12, Y(-26)],
      stripe: '#B4875F',
      stripeW: 1,
      stripeFrom: Y(112),
      stripeTo: Y(76),
      rack: {y0: Y(10), y1: Y(-38), half: 11},
      bars: `M-19 ${Y(116)} L-24 ${Y(104)} L-24 ${Y(84)} L-20 ${Y(70)} M19 ${Y(116)} L24 ${Y(104)} L24 ${Y(84)} L20 ${Y(70)}`,
      exhaust: {x: 15, y0: Y(54), y1: Y(12), w: 9, fill: '#2A2B2F'},
    };
  if (shape === 'ktm390adv')
    return {
      frontTyre: [10, 66.2],
      rearTyre: [13, 64],
      body: `M0 ${Y(118)} L14 ${Y(116)} L22 ${Y(102)} L20 ${Y(86)} L13 ${Y(70)} L11 ${Y(10)} L8 ${Y(-30)} L-8 ${Y(-30)} L-11 ${Y(10)} L-13 ${Y(70)} L-20 ${Y(86)} L-22 ${Y(102)} L-14 ${Y(116)} Z`,
      bodyFill: '#FF6A00',
      bodyShade: '#B54700',
      seat: `M0 ${Y(70)} C9 ${Y(70)} 12 ${Y(64)} 12 ${Y(56)} L11 ${Y(0)} Q10 ${Y(-14)} 0 ${Y(-16)} Q-10 ${Y(-14)} -11 ${Y(0)} L-12 ${Y(56)} C-12 ${Y(64)} -9 ${Y(70)} 0 ${Y(70)} Z`,
      seatFill: '#18191B',
      engine: rr(-22, Y(112), 44, 48, 9),
      front: `M0 ${Y(134)} L9 ${Y(130)} L16 ${Y(118)} L15 ${Y(110)} L-15 ${Y(110)} L-16 ${Y(118)} L-9 ${Y(130)} Z`,
      frontFill: '#1C1D20',
      lens: `M-6 ${Y(130)} L-1.6 ${Y(133)} M6 ${Y(130)} L1.6 ${Y(133)}`,
      screen: `M-9 ${Y(120)} Q0 ${Y(128)} 9 ${Y(120)} L8 ${Y(113)} Q0 ${Y(119)} -8 ${Y(113)} Z`,
      fender: `M0 ${Y(174)} C4 ${Y(170)} 6 ${Y(162)} 6 ${Y(152)} L6 ${Y(130)} L-6 ${Y(130)} L-6 ${Y(152)} C-6 ${Y(162)} -4 ${Y(170)} 0 ${Y(174)} Z`,
      fenderFill: '#FF6A00',
      tailY: Y(-34),
      tailW: 5,
      indFront: [16, Y(121)],
      indRear: [10, Y(-26)],
      stripe: '#1C1D20',
      stripeW: 9,
      stripeFrom: Y(112),
      stripeTo: Y(74),
      rack: {y0: Y(2), y1: Y(-30), half: 9},
      exhaust: {x: 14, y0: Y(46), y1: Y(10), w: 8, fill: '#3A3C40'},
    };
  if (shape === 'classic')
    return {
      frontTyre: [10, 66.2],
      rearTyre: [12, 65],
      body: `M0 ${Y(106)} C10 ${Y(106)} 16 ${Y(98)} 16 ${Y(86)} C16 ${Y(76)} 12 ${Y(68)} 10 ${Y(62)} L9 ${Y(30)} Q9 ${Y(0)} 7 ${Y(-20)} Q5 ${Y(-37)} 0 ${Y(-38)} Q-5 ${Y(-37)} -7 ${Y(-20)} Q-9 ${Y(0)} -9 ${Y(30)} L-10 ${Y(62)} C-12 ${Y(68)} -16 ${Y(76)} -16 ${Y(86)} C-16 ${Y(98)} -10 ${Y(106)} 0 ${Y(106)} Z`,
      bodyFill: '#6A1322',
      bodyShade: '#3D0912',
      seat: `M0 ${Y(70)} C9 ${Y(70)} 13 ${Y(62)} 13 ${Y(52)} C13 ${Y(42)} 8 ${Y(34)} 0 ${Y(34)} C-8 ${Y(34)} -13 ${Y(42)} -13 ${Y(52)} C-13 ${Y(62)} -9 ${Y(70)} 0 ${Y(70)} Z M0 ${Y(28)} C7 ${Y(28)} 9 ${Y(24)} 9 ${Y(18)} L9 ${Y(2)} Q8 ${Y(-5)} 0 ${Y(-5)} Q-8 ${Y(-5)} -9 ${Y(2)} L-9 ${Y(18)} C-9 ${Y(24)} -7 ${Y(28)} 0 ${Y(28)} Z`,
      seatFill: '#2A1E18',
      engine: rr(-20, Y(100), 40, 44, 9),
      front: `M0 ${Y(129)} C8 ${Y(129)} 11 ${Y(125)} 11 ${Y(119)} C11 ${Y(113)} 8 ${Y(109)} 0 ${Y(109)} C-8 ${Y(109)} -11 ${Y(113)} -11 ${Y(119)} C-11 ${Y(125)} -8 ${Y(129)} 0 ${Y(129)} Z`,
      frontFill: '#6A1322',
      lens: `M-8 ${Y(126)} Q0 ${Y(131)} 8 ${Y(126)}`,
      fender: `M0 ${Y(177)} C5 ${Y(173)} 7 ${Y(165)} 7 ${Y(150)} L7 ${Y(118)} L-7 ${Y(118)} L-7 ${Y(150)} C-7 ${Y(165)} -5 ${Y(173)} 0 ${Y(177)} Z`,
      fenderFill: '#6A1322',
      forkFill: '#C9CDD2',
      tailY: Y(-35),
      tailW: 5,
      indFront: [14, Y(117)],
      indRear: [12, Y(-28)],
      stripe: '#C9A23A',
      stripeW: 0.8,
      stripeFrom: Y(104),
      stripeTo: Y(66),
      exhaust: {x: 13, y0: Y(60), y1: Y(-20), w: 7, fill: '#D3D7DC'},
    };
  if (shape === 'xtreme125')
    return {
      frontTyre: [9, 59.4],
      rearTyre: [12, 62.4],
      body: `M0 ${Y(106)} L10 ${Y(104)} L19 ${Y(94)} L18 ${Y(80)} L11 ${Y(66)} L9 ${Y(20)} L6 ${Y(-30)} L3 ${Y(-37)} L-3 ${Y(-37)} L-6 ${Y(-30)} L-9 ${Y(20)} L-11 ${Y(66)} L-18 ${Y(80)} L-19 ${Y(94)} L-10 ${Y(104)} Z`,
      bodyFill: '#C8102E',
      bodyShade: '#7A0A1C',
      seat: `M0 ${Y(68)} C8 ${Y(68)} 10 ${Y(62)} 10 ${Y(54)} L9 ${Y(30)} L-9 ${Y(30)} L-10 ${Y(54)} C-10 ${Y(62)} -8 ${Y(68)} 0 ${Y(68)} Z M0 ${Y(27)} L7 ${Y(27)} L6 ${Y(0)} Q4 ${Y(-8)} 0 ${Y(-9)} Q-4 ${Y(-8)} -6 ${Y(0)} L-7 ${Y(27)} Z`,
      seatFill: '#18191B',
      engine: rr(-18, Y(100), 36, 42, 8),
      front: `M0 ${Y(124)} L7 ${Y(121)} L13 ${Y(112)} L12 ${Y(104)} L-12 ${Y(104)} L-13 ${Y(112)} L-7 ${Y(121)} Z`,
      frontFill: '#C8102E',
      lens: `M-6 ${Y(120.5)} L0 ${Y(123)} L6 ${Y(120.5)}`,
      screen: `M-6 ${Y(112)} Q0 ${Y(117)} 6 ${Y(112)} Z`,
      fender: `M0 ${Y(160)} C3 ${Y(156)} 5 ${Y(150)} 5 ${Y(142)} L5 ${Y(118)} L-5 ${Y(118)} L-5 ${Y(142)} C-5 ${Y(150)} -3 ${Y(156)} 0 ${Y(160)} Z`,
      fenderFill: '#1C1D20',
      tailY: Y(-36),
      tailW: 4,
      indFront: [13, Y(110)],
      indRear: [9, Y(-28)],
      stripe: '#F2F2F0',
      stripeW: 1.6,
      stripeFrom: Y(102),
      stripeTo: Y(70),
      exhaust: {x: 12, y0: Y(52), y1: Y(18), w: 7, fill: '#2A2B2F'},
    };
  if (shape === 'speed400')
    return {
      frontTyre: [11, 58.6],
      rearTyre: [15, 61.2],
      body: `M0 ${Y(108)} C11 ${Y(108)} 17 ${Y(100)} 17 ${Y(90)} C17 ${Y(80)} 12 ${Y(72)} 10 ${Y(66)} L10 ${Y(20)} Q10 ${Y(-14)} 6 ${Y(-28)} L-6 ${Y(-28)} Q-10 ${Y(-14)} -10 ${Y(20)} L-10 ${Y(66)} C-12 ${Y(72)} -17 ${Y(80)} -17 ${Y(90)} C-17 ${Y(100)} -11 ${Y(108)} 0 ${Y(108)} Z`,
      bodyFill: '#C41E2A',
      bodyShade: '#7C0F17',
      seat: `M0 ${Y(66)} C8 ${Y(66)} 10 ${Y(60)} 10 ${Y(52)} L9 ${Y(6)} Q8 ${Y(-2)} 0 ${Y(-2)} Q-8 ${Y(-2)} -9 ${Y(6)} L-10 ${Y(52)} C-10 ${Y(60)} -8 ${Y(66)} 0 ${Y(66)} Z`,
      seatFill: '#18191B',
      engine: rr(-20, Y(104), 40, 44, 9),
      front: `M0 ${Y(131)} C7 ${Y(131)} 10 ${Y(127)} 10 ${Y(121)} C10 ${Y(116)} 7 ${Y(112)} 0 ${Y(112)} C-7 ${Y(112)} -10 ${Y(116)} -10 ${Y(121)} C-10 ${Y(127)} -7 ${Y(131)} 0 ${Y(131)} Z`,
      frontFill: '#1E1F22',
      lens: `M-7 ${Y(128)} Q0 ${Y(132.5)} 7 ${Y(128)}`,
      fender: `M0 ${Y(162)} C3 ${Y(158)} 5 ${Y(152)} 5 ${Y(144)} L5 ${Y(124)} L-5 ${Y(124)} L-5 ${Y(144)} C-5 ${Y(152)} -3 ${Y(158)} 0 ${Y(162)} Z`,
      fenderFill: '#1E1F22',
      forkFill: '#C9A23A',
      tailY: Y(-29),
      tailW: 6,
      indFront: [13, Y(114)],
      indRear: [10, Y(-22)],
      stripe: '#F2F0EA',
      stripeW: 3,
      stripeFrom: Y(106),
      stripeTo: Y(68),
      exhaust: {x: 13, y0: Y(56), y1: Y(26), w: 8, fill: '#2A2B2F'},
    };
  return {
    frontTyre: [12, 62],
    rearTyre: [18, 62],
    body: `M0 ${Y(118)} C17 ${Y(118)} 22 ${Y(108)} 22 ${Y(98)} C22 ${Y(86)} 17 ${Y(78)} 15 ${Y(70)} L15 ${Y(20)} Q15 ${Y(-10)} 12 ${Y(-30)} L-12 ${Y(-30)} Q-15 ${Y(-10)} -15 ${Y(20)} L-15 ${Y(70)} C-17 ${Y(78)} -22 ${Y(86)} -22 ${Y(98)} C-22 ${Y(108)} -17 ${Y(118)} 0 ${Y(118)} Z`,
    bodyFill: '#3C3F45',
    bodyShade: '#212327',
    seat: `M0 ${Y(80)} C11 ${Y(80)} 15 ${Y(74)} 15 ${Y(66)} L15 ${Y(0)} Q14 ${Y(-16)} 0 ${Y(-18)} Q-14 ${Y(-16)} -15 ${Y(0)} L-15 ${Y(66)} C-15 ${Y(74)} -11 ${Y(80)} 0 ${Y(80)} Z`,
    seatFill: '#18191C',
    engine: rr(-28, Y(112), 56, 50, 12),
    front: `M0 ${Y(171)} C14 ${Y(169)} 34 ${Y(157)} 38 ${Y(137)} L36 ${Y(116)} L-36 ${Y(116)} L-38 ${Y(137)} C-34 ${Y(157)} -14 ${Y(169)} 0 ${Y(171)} Z`,
    frontFill: '#3C3F45',
    lens: `M-18 ${Y(160)} Q0 ${Y(172)} 18 ${Y(160)}`,
    screen: `M-24 ${Y(140)} Q0 ${Y(158)} 24 ${Y(140)} L22 ${Y(130)} Q0 ${Y(146)} -22 ${Y(130)} Z`,
    tailY: Y(-46),
    tailW: 16,
    indFront: [35, Y(144)],
    indRear: [22, Y(-40)],
    stripe: '#B9BDC2',
    stripeW: 1.4,
    stripeFrom: Y(166),
    stripeTo: Y(120),
    cases: {y0: Y(16), y1: Y(-46), x0: 15, x1: 37, r: 8, fill: '#3C3F45', shade: '#212327'},
    topBox: {y0: Y(-4), y1: Y(-44), half: 18},
  };
};

const SPEC: Record<BikeVariant, TD> = {
  ronin: make('ronin'),
  sport: make('sport'),
  adventure: make('adventure'),
  tourer: make('tourer'),
  himalayan: make('himalayan'),
  ktm390adv: make('ktm390adv'),
  classic: make('classic'),
  xtreme125: make('xtreme125'),
  speed400: make('speed400'),
  // ---- Ep02 crew bikes: nearest outline family, own dimensions + paint
  cb350rs: {
    ...make('cb350rs', 'speed400'),
    frontTyre: [10, 2 * BIKE.cb350rs.frontR],
    rearTyre: [13, 2 * BIKE.cb350rs.rearR],
    bodyFill: '#18191C',
    bodyShade: '#060607',
    frontFill: '#18191C',
    fenderFill: '#18191C',
    forkFill: '#2A2C31',
    stripe: '#F2C230',
  },
  r15: {
    ...make('r15', 'sport'),
    frontTyre: [10, 2 * BIKE.r15.frontR],
    rearTyre: [14, 2 * BIKE.r15.rearR],
    bodyFill: '#141518',
    bodyShade: '#050506',
    frontFill: '#141518',
    armFill: '#8E939A',
    forkFill: '#B8902C',
    stripe: '#1F5BFF',
    stripeW: 2.2,
    noseStripe: true,
    exhaust: {x: 14.4, y0: half('r15') - 52, y1: half('r15') + 7, w: 9, fill: '#1C1D20'},
    extra: r15TopDetail((x) => +(half('r15') - x).toFixed(2)),
  },
  xpulse210: {
    ...make('xpulse210', 'ktm390adv'),
    frontTyre: [9, 2 * BIKE.xpulse210.frontR],
    rearTyre: [12, 2 * BIKE.xpulse210.rearR],
    bodyFill: '#1E4FA8',
    bodyShade: '#12306A',
    frontFill: '#F2F2F0',
    fenderFill: '#F2F2F0',
    stripe: '#F2F2F0',
  },
};
SPEC.sport.noseStripe = true;

/** paint overrides for named liveries (see LIVERIES in geometry.ts) */
const LIVERY_TD: Record<string, Partial<TD>> = {
  // old-episode Ronin: no plate / guard / bar pad, short fender
  'ronin:stock': {fender: rr(-6, half('ronin') - 160, 12, 30, 5), rack: undefined, bars: undefined, extra: undefined, tailW: 6},
  'classic:halcyon-green': {bodyFill: '#2F4A3A', bodyShade: '#18261E', frontFill: '#2F4A3A', fenderFill: '#2F4A3A', stripe: '#E8DDB8'},
  'himalayan:hanle-black': {bodyFill: '#1C1D20', bodyShade: '#08080A', frontFill: '#1C1D20', stripe: '#3A3C41'},
};

const Lamp: React.FC<{x: number; y: number; on: boolean; rx?: number; ry?: number}> = ({x, y, on, rx = 3, ry = 2.4}) => (
  <g>
    {on ? <Glow cx={x} cy={y} r={16} color={AMBER} o={0.95} /> : null}
    <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={on ? '#FFE07A' : AMBER_OFF} stroke={INK} strokeWidth={LD} />
  </g>
);

export const MotoTopDown: React.FC<{
  variant: BikeVariant;
  look: RiderLook | null;
  frame: number;
  indicator?: 'left' | 'right' | null;
  brakeLight?: boolean;
  headlight?: boolean;
  /** named paint scheme, e.g. 'halcyon-green' (classic), 'hanle-black' (himalayan) */
  livery?: string;
  /** deg, helmet yaw relative to the bike (+ = rider looks to his RIGHT, − = left), e.g. looking through a turn.
   *  Rotates the helmet about its centre; ±70 is a full head turn. Default 0. */
  headYaw?: number;
}> = ({variant, look, frame, indicator = null, brakeLight = false, headlight = true, livery, headYaw = 0}) => {
  const spec = BIKE[variant];
  const t: TD = livery && LIVERY_TD[`${variant}:${livery}`] ? {...SPEC[variant], ...LIVERY_TD[`${variant}:${livery}`]} : SPEC[variant];
  const on = blinkOn(frame);
  const L = indicator === 'left' && on;
  const R = indicator === 'right' && on;
  const yFront = ty(variant, spec.wheelbase);
  const yRear = ty(variant, 0);
  const yBar = ty(variant, spec.pose.hand[0]);
  const bh = spec.barHalf;
  const yHead = ty(variant, spec.pose.head[0]);
  const yShoulder = ty(variant, spec.pose.shoulder[0]);
  const yHip = ty(variant, spec.pose.hip[0]);
  const yKnee = ty(variant, spec.pose.knee[0]);
  const mirrorY = yBar - 6;

  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* ground shadow */}
      <ellipse cx={3} cy={4} rx={30} ry={spec.length * 0.52} fill={INK} opacity={0.16} />

      {/* tyres */}
      <path d={rr(-t.rearTyre[0] / 2, yRear - t.rearTyre[1] / 2, t.rearTyre[0], t.rearTyre[1], t.rearTyre[0] / 2.2)} fill="#1A1A1C" stroke={INK} strokeWidth={LW} />
      <path d={rr(-t.frontTyre[0] / 2, yFront - t.frontTyre[1] / 2, t.frontTyre[0], t.frontTyre[1], t.frontTyre[0] / 2.2)} fill="#1A1A1C" stroke={INK} strokeWidth={LW} />
      <path d={`M0 ${yRear - t.rearTyre[1] / 2 + 3} L0 ${yRear + t.rearTyre[1] / 2 - 3}`} stroke="#3F4045" strokeWidth={1.2} strokeDasharray="2 3" />
      <path d={`M0 ${yFront - t.frontTyre[1] / 2 + 3} L0 ${yFront + t.frontTyre[1] / 2 - 3}`} stroke="#3F4045" strokeWidth={1.2} strokeDasharray="2 3" />
      {/* fork legs */}
      {[-1, 1].map((s) => (
        <rect key={s} x={s * (t.frontTyre[0] / 2 + 2.6) - 2} y={yFront - 22} width={4} height={18} rx={2} fill={t.forkFill ?? (variant === 'ronin' ? '#141416' : '#2A2C31')} stroke={INK} strokeWidth={LD} />
      ))}
      {/* swingarm */}
      {[-1, 1].map((s) => (
        <path key={s} d={`M${s * (t.rearTyre[0] / 2 + 3)} ${yRear} L${s * 11} ${yRear - 46}`} stroke={INK} strokeWidth={5.2} />
      ))}
      {[-1, 1].map((s) => (
        <path key={'i' + s} d={`M${s * (t.rearTyre[0] / 2 + 3)} ${yRear} L${s * 11} ${yRear - 46}`} stroke={t.armFill ?? (variant === 'sport' || variant === 'tourer' ? '#B9BDC2' : '#3A3C41')} strokeWidth={2.8} />
      ))}

      {/* right-side silencer (crew bikes) */}
      {t.exhaust ? (
        <Panel d={rr(t.exhaust.x - t.exhaust.w / 2, t.exhaust.y0, t.exhaust.w, t.exhaust.y1 - t.exhaust.y0, t.exhaust.w / 2)} fill={t.exhaust.fill} shade="#141517" sh={[-1.2, 1.2]} rimW={[0.6, -0.6]} />
      ) : null}

      {/* engine / side covers peeking out under the tank */}
      <Panel d={t.engine} fill="#34373C" shade="#17181B" sh={[-2, 2]} rimW={[0.8, -0.8]} />

      {/* luggage */}
      {t.cases
        ? [-1, 1].map((s) => (
            <Panel
              key={s}
              d={rr(s > 0 ? t.cases!.x0 : -t.cases!.x1, t.cases!.y0, t.cases!.x1 - t.cases!.x0, t.cases!.y1 - t.cases!.y0, t.cases!.r)}
              fill={t.cases!.fill}
              shade={t.cases!.shade}
              sh={[-1.6, 1.6]}
              rimW={[0.8, -0.8]}
            />
          ))
        : null}

      {/* crash bars / tank guards */}
      {t.bars ? <path d={t.bars} stroke={INK} strokeWidth={3.6} fill="none" /> : null}
      {t.bars ? <path d={t.bars} stroke="#2A2C31" strokeWidth={1.8} fill="none" /> : null}

      {/* bodywork */}
      <Panel d={t.body} fill={t.bodyFill} shade={t.bodyShade} sh={[-3, 3]} rimW={[1, -1]} />
      <path d={`M0 ${t.stripeFrom} L0 ${t.stripeTo}`} stroke={t.stripe} strokeWidth={t.stripeW} />
      <Panel d={t.seat} fill={t.seatFill} shade={false} rimW={[0.6, -0.6]} />
      {t.rack ? <Panel d={rr(-t.rack.half, t.rack.y0, 2 * t.rack.half, t.rack.y1 - t.rack.y0, 2)} fill="#1E1F23" shade={false} rimW={[0.5, -0.5]} /> : null}
      {t.topBox ? (
        <Panel d={rr(-t.topBox.half, t.topBox.y0, 2 * t.topBox.half, t.topBox.y1 - t.topBox.y0, 7)} fill="#3C3F45" shade="#212327" sh={[-1.6, 1.6]} rimW={[0.8, -0.8]} />
      ) : null}

      {/* headlight beam, high fender / beak, nacelle / fairing, screen */}
      {headlight ? <Glow cx={0} cy={yFront - t.frontTyre[1] / 2 - 8} r={28} color="#FFF5D0" o={0.5} /> : null}
      {t.fender ? <Panel d={t.fender} fill={t.fenderFill ?? (variant === 'ronin' ? '#1E1F22' : '#E6E2D8')} shade={false} rimW={[0.6, -0.6]} /> : null}
      <Panel d={t.front} fill={t.frontFill} shade={t.bodyShade} sh={[-2, 2]} rimW={[1, -1]} />
      {t.noseStripe ? <path d={`M0 ${t.stripeFrom} L0 ${yFront + 2}`} stroke={t.stripe} strokeWidth={t.stripeW} /> : null}
      <path d={t.lens} stroke={headlight ? '#FFF6D8' : '#6E7C90'} strokeWidth={2.6} fill="none" />
      {t.screen ? <path d={t.screen} fill="#8FA0B5" stroke={INK} strokeWidth={LD} opacity={0.9} /> : null}

      {/* handlebar + grips + mirrors */}
      <path d={`M${-bh} ${yBar + 2} Q0 ${yBar - 4} ${bh} ${yBar + 2}`} stroke={INK} strokeWidth={3.6} fill="none" />
      <path d={`M${-bh} ${yBar + 2} Q0 ${yBar - 4} ${bh} ${yBar + 2}`} stroke="#3A3C41" strokeWidth={1.6} fill="none" />
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M${s * (bh - 8)} ${yBar} L${s * (bh - 2)} ${mirrorY - 6}`} stroke={INK} strokeWidth={1.4} />
          <ellipse cx={s * (bh - 1)} cy={mirrorY - 7} rx={5} ry={2.6} fill="#1E1F22" stroke={INK} strokeWidth={LD} />
          <path d={`M${s * (bh - 4)} ${mirrorY - 8} L${s * (bh + 2)} ${mirrorY - 8}`} stroke={RIM} strokeWidth={0.6} opacity={0.7} />
        </g>
      ))}
      {t.extra ?? null}

      {/* indicators + tail/brake light */}
      <Lamp x={-t.indFront[0]} y={t.indFront[1]} on={L} />
      <Lamp x={t.indFront[0]} y={t.indFront[1]} on={R} />
      <Lamp x={-t.indRear[0]} y={t.indRear[1]} on={L} />
      <Lamp x={t.indRear[0]} y={t.indRear[1]} on={R} />
      {brakeLight ? <Glow cx={0} cy={t.tailY + 3} r={18} color={TAIL_RED} o={0.95} /> : null}
      <rect x={-t.tailW / 2} y={t.tailY - 2} width={t.tailW} height={4} rx={1.6} fill={brakeLight ? TAIL_RED : TAIL_OFF} stroke={INK} strokeWidth={LD} />

      {/* rider from above (ART-V3: looks with traits get their own build, posture and gear) */}
      {look && look.traits ? (
        <RiderTopV3 look={look} frame={frame} yHip={yHip} yKnee={yKnee} yShoulder={yShoulder} yBar={yBar} yHead={yHead} bh={bh} headYaw={headYaw} />
      ) : look ? (
        <g>
          {/* thighs + knees out beside the tank */}
          {[-1, 1].map((s) => (
            <path key={'l' + s} d={`M${s * 10} ${yHip} L${s * 17} ${yKnee}`} stroke={INK} strokeWidth={13} />
          ))}
          {[-1, 1].map((s) => (
            <path key={'li' + s} d={`M${s * 10} ${yHip} L${s * 17} ${yKnee}`} stroke={look.pants} strokeWidth={10} />
          ))}
          {/* arms */}
          {[-1, 1].map((s) => (
            <g key={'a' + s}>
              <path d={`M${s * 19} ${yShoulder} Q${s * (bh - 6)} ${(yShoulder + yBar) / 2 + 4} ${s * (bh - 8)} ${yBar + 1}`} stroke={INK} strokeWidth={10.4} fill="none" />
              <path d={`M${s * 19} ${yShoulder} Q${s * (bh - 6)} ${(yShoulder + yBar) / 2 + 4} ${s * (bh - 8)} ${yBar + 1}`} stroke={look.jacket.base} strokeWidth={7.6} fill="none" />
              <path d={`M${s * 19} ${yShoulder} Q${s * (bh - 6)} ${(yShoulder + yBar) / 2 + 4} ${s * (bh - 8)} ${yBar + 1}`} stroke={look.jacket.panel} strokeWidth={2.4} fill="none" strokeDasharray="10 40" />
              <circle cx={s * (bh - 8)} cy={yBar + 1} r={4.2} fill={look.gloves.base} stroke={INK} strokeWidth={LD} />
            </g>
          ))}
          {/* torso / back */}
          <Panel
            d={`M0 ${yShoulder - 8} C18 ${yShoulder - 8} 23 ${yShoulder - 2} 23 ${yShoulder + 6} C22 ${yHip - 4} 16 ${yHip + 6} 0 ${yHip + 6} C-16 ${yHip + 6} -22 ${yHip - 4} -23 ${yShoulder + 6} C-23 ${yShoulder - 2} -18 ${yShoulder - 8} 0 ${yShoulder - 8} Z`}
            fill={look.jacket.base}
            shade={false}
            rimW={[0.8, 0.8]}
          >
            {[-1, 1].map((s) => (
              <ellipse key={s} cx={s * 18} cy={yShoulder} rx={6} ry={8} fill={look.jacket.panel} stroke={INK} strokeWidth={LD} />
            ))}
            <path d={`M0 ${yShoulder + 4} L0 ${yHip}`} stroke={look.jacket.trim} strokeWidth={6} />
          </Panel>
          {/* helmet: shell, stripe, visor arc at the front */}
          <g transform={headYaw ? `translate(0 ${yHead}) rotate(${Math.max(-80, Math.min(80, headYaw))})` : `translate(0 ${yHead})`}>
            <ellipse cx={0} cy={0} rx={12.6} ry={15} fill={look.helmet.gradientId ? `url(#${look.helmet.gradientId})` : look.helmet.base} stroke={INK} strokeWidth={LW} />
            <path d="M-11.6 -5 Q0 -20 11.6 -5 Q0 -12 -11.6 -5 Z" fill={look.helmet.visor === 'iridescent' ? 'url(#visor-bro)' : 'url(#visor-dark)'} stroke={INK} strokeWidth={LD} />
            {look.helmet.style === 'adventure' ? <path d="M-8 -12 Q0 -22 8 -12 L6 -9 Q0 -15 -6 -9 Z" fill={look.helmet.accent} stroke={INK} strokeWidth={LD} /> : null}
            <path d="M0 -6 L0 13" stroke={look.helmet.stripe ?? look.helmet.accent} strokeWidth={look.helmet.stripe ? 4 : 2.2} />
            <path d="M-7 -2 Q-4 -8 2 -9" stroke={RIM} strokeWidth={1.2} fill="none" opacity={0.85} />
          </g>
        </g>
      ) : null}
    </g>
  );
};
