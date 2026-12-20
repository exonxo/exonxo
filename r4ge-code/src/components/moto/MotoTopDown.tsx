import React from 'react';
import {COLORS} from '../../brand/tokens';
import {RiderLook} from '../characters/looks';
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
};

const half = (v: BikeVariant) => (BIKE[v].rearX + BIKE[v].frontX) / 2;

const make = (v: BikeVariant): TD => {
  const m = half(v);
  const Y = (x: number) => +(m - x).toFixed(2);
  if (v === 'ronin')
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
      fender: rr(-6, Y(160), 12, 46, 5),
      tailY: Y(-28),
      tailW: 6,
      indFront: [13, Y(116)],
      indRear: [11, Y(-19)],
      stripe: COLORS.red,
      stripeW: 1.2,
      stripeFrom: Y(102),
      stripeTo: Y(66),
    };
  if (v === 'sport')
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
  if (v === 'adventure')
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
}> = ({variant, look, frame, indicator = null, brakeLight = false, headlight = true}) => {
  const spec = BIKE[variant];
  const t = SPEC[variant];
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
        <rect key={s} x={s * (t.frontTyre[0] / 2 + 2.6) - 2} y={yFront - 22} width={4} height={18} rx={2} fill={variant === 'ronin' ? '#D9A53A' : '#2A2C31'} stroke={INK} strokeWidth={LD} />
      ))}
      {/* swingarm */}
      {[-1, 1].map((s) => (
        <path key={s} d={`M${s * (t.rearTyre[0] / 2 + 3)} ${yRear} L${s * 11} ${yRear - 46}`} stroke={INK} strokeWidth={5.2} />
      ))}
      {[-1, 1].map((s) => (
        <path key={'i' + s} d={`M${s * (t.rearTyre[0] / 2 + 3)} ${yRear} L${s * 11} ${yRear - 46}`} stroke={variant === 'sport' || variant === 'tourer' ? '#B9BDC2' : '#3A3C41'} strokeWidth={2.8} />
      ))}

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
      {t.fender ? <Panel d={t.fender} fill={variant === 'ronin' ? '#1E1F22' : '#E6E2D8'} shade={false} rimW={[0.6, -0.6]} /> : null}
      <Panel d={t.front} fill={t.frontFill} shade={t.bodyShade} sh={[-2, 2]} rimW={[1, -1]} />
      {variant === 'sport' ? <path d={`M0 ${t.stripeFrom} L0 ${yFront + 2}`} stroke={t.stripe} strokeWidth={t.stripeW} /> : null}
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

      {/* indicators + tail/brake light */}
      <Lamp x={-t.indFront[0]} y={t.indFront[1]} on={L} />
      <Lamp x={t.indFront[0]} y={t.indFront[1]} on={R} />
      <Lamp x={-t.indRear[0]} y={t.indRear[1]} on={L} />
      <Lamp x={t.indRear[0]} y={t.indRear[1]} on={R} />
      {brakeLight ? <Glow cx={0} cy={t.tailY + 3} r={18} color={TAIL_RED} o={0.95} /> : null}
      <rect x={-t.tailW / 2} y={t.tailY - 2} width={t.tailW} height={4} rx={1.6} fill={brakeLight ? TAIL_RED : TAIL_OFF} stroke={INK} strokeWidth={LD} />

      {/* rider from above */}
      {look ? (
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
          <g transform={`translate(0 ${yHead})`}>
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
