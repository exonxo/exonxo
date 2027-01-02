import React from 'react';
import {LOOK, Place} from '../../episodes/ep03b/scenes/common';
import {GhostFilter, RigBike} from '../../episodes/ep03b/scenes/b_rig';
import {Inset} from '../../episodes/ep03b/scenes/b_insets';
import {EASE, ramp} from '../../lib/anim';
import {VerdictMark, drawOn} from '../hud/ep03/common';
import {BIKE} from '../moto';
import {Wheel} from '../moto/Wheel';
import {BrakePressureVisualization, PRESSURE} from './BrakePressureVisualization';
import {BrakeLeverCloseup} from './Closeups';
import {C4, Pill, T, pk, pw} from './kit';

/** Wheel turning rate (deg/frame): steady → slows too fast (impending lock) → ABS lets it keep turning. */
const rate = (t: number, lockAt: number, actAt: number) => {
  const drop = ramp(t, lockAt, lockAt + 22, EASE.in);
  const back = ramp(t, actAt, actAt + 12, EASE.out);
  return 7 - 6.1 * drop + 3.4 * back + (t > actAt + 10 ? 0.7 * Math.sin((t - actAt) * 1.1) : 0);
};
const angleAt = (f: number, lockAt: number, actAt: number) => {
  let a = 0;
  for (let i = 0; i < f; i++) a += rate(i, lockAt, actAt);
  return a;
};

const Box: React.FC<{x: number; y: number; w: number; h: number; t: string; t2: string; on: number; color: string; rc: string}> = ({x, y, w, h, t, t2, on, color, rc}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={18} fill={on > 0.5 ? color : '#FFFFFF'} stroke={C4.ink} strokeWidth={6} />
    <T x={x + w / 2} y={y + h / 2 - 4} t={t} size={34} rc={`${rc}-1`} maxW={w - 24} />
    <T x={x + w / 2} y={y + h / 2 + 34} t={t2} size={30} rc={`${rc}-2`} maxW={w - 24} />
  </g>
);

/** Signal pulses running along a wire. */
const Wire: React.FC<{d: string; k: number; f: number; live: boolean; color: string; w?: number}> = ({d, k, f, live, color, w = 7}) => (k < 0.02 ? null : (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={C4.ink} strokeWidth={w + 7} {...drawOn(k)} />
    <path d={d} stroke={live ? color : C4.steel} strokeWidth={w} {...drawOn(k)} />
    {live && k >= 1 ? <path d={d} stroke="#FFFFFF" strokeWidth={w - 1} strokeDasharray="14 46" strokeDashoffset={-f * 7} /> : null}
  </g>
));

/** Sensor → control unit → hydraulic modulator → caliper, around a front wheel. */
export const ABSWheelAnimation: React.FC<{f: number; at: number; sensorAt: number; lockAt: number; actAt: number; groundY: number}> = ({f, at, sensorAt, lockAt, actAt, groundY}) => {
  const S = 8.6;
  const R = 30.5;
  const cx = 330;
  const cy = groundY - R * S;
  const spin = angleAt(f, lockAt, actAt);
  const act = f >= actAt;
  const pulse = act ? 0.5 + 0.5 * Math.sin((f - actAt) * 1.1) : 0;
  const ring = 9.5 * S;
  const sx = cx + ring + 14;
  const cal: [number, number] = [cx + 15 * S * Math.cos(-0.6), cy + 15 * S * Math.sin(-0.6)];
  const kW = (a: number) => ramp(f, a, a + 14, EASE.inOut);
  const lock = f >= lockAt + 8 && f < actAt + 10;
  return (
    <g>
      <g transform={`translate(${cx} ${cy}) scale(${S})`}>
        <Wheel cx={0} cy={0} r={R} rimR={21.6} style="split5" spin={spin} tread="dual" rimColor="#4A4E55" spokeColor="#6A6E76" discR={15} discColor="#B9BEC5" caliperAngle={-34} caliperColor={act ? '#D23A2C' : '#33363B'} />
      </g>
      {/* toothed sensor ring */}
      <g transform={`translate(${cx} ${cy}) rotate(${spin.toFixed(2)})`}>
        <circle r={ring - 8} fill="none" stroke={C4.ink} strokeWidth={18} />
        {Array.from({length: 28}, (_, i) => <rect key={i} x={-5} y={-ring - 4} width={10} height={15} fill="#E8EBEF" stroke={C4.ink} strokeWidth={2} transform={`rotate(${(360 / 28) * i})`} />)}
      </g>
      {/* wires + hydraulic line */}
      <Wire d={`M ${sx + 40} ${cy + 8} H 610 V 560 H 690`} k={kW(sensorAt + 4)} f={f} live={f >= sensorAt + 16} color={C4.amber} />
      <Wire d="M 846 622 V 700" k={kW(actAt - 10)} f={f} live={act} color={C4.amber} />
      <Wire d={`M 690 762 H 560 V ${cal[1]} H ${cal[0] + 30}`} k={kW(at)} f={f * (act ? 1 : 0)} live={f >= sensorAt} color={C4.red} w={11 + 7 * (act ? 1 - pulse : 0.6)} />
      <rect x={sx - 6} y={cy - 16} width={62} height={48} rx={10} fill={f >= sensorAt ? C4.amber : '#FFFFFF'} stroke={C4.ink} strokeWidth={5} />
      <Box x={690} y={500} w={312} h={122} t="ECU" t2="CONTROL UNIT" on={ramp(f, sensorAt + 14, sensorAt + 18)} color={C4.amber} rc="abs-ecu" />
      <Box x={690} y={700} w={312} h={122} t="MODULATOR" t2="BRAKE PRESSURE" on={act ? 0.4 + 0.6 * pulse : 0} color="#FF8D81" rc="abs-mod" />
      <Pill x={cx + 10} y={cy + R * S * 0.52} t="WHEEL-SPEED SENSOR" size={28} k={pk(f, sensorAt, 8)} rc="abs-sensor" />
      {f >= at ? <BrakePressureVisualization x={690} y={870} w={312} h={150} k={pw(f, [[sensorAt, 0], [actAt, 0.34], [actAt + 66, 1]])} shape={PRESSURE.abs} color={C4.red} title="BRAKE PRESSURE" rc="abs-graph" /> : null}
      <Pill x={cx} y={440} t="IMPENDING WHEEL LOCK" size={32} bg={C4.amber} fg={C4.ink} k={lock ? pk(f, lockAt + 8, 8) : 0} rc="abs-lock" />
      <Pill x={cx} y={440} t="WHEEL KEEPS TURNING" size={32} bg={C4.good} fg={C4.ink} k={pk(f, actAt + 11, 8)} rc="abs-turn" />
    </g>
  );
};

/** No ABS / single-channel / dual-channel: green shield ring = protected wheel. */
export const ABSChannelComparison: React.FC<{f: number; at: [number, number, number]}> = ({f, at}) => {
  const V = 'ronin' as const;
  const s = 1.55;
  const rows = [
    {t: 'NO ABS', a: 'RIDER MANAGES', b: 'BOTH WHEELS', r: 0, fr: 0},
    {t: 'SINGLE-CHANNEL', a: 'USUALLY FRONT ONLY.', b: 'REAR CAN STILL LOCK', r: 0, fr: 1},
    {t: 'DUAL-CHANNEL', a: 'FRONT AND REAR', b: 'PROTECTED', r: 1, fr: 1},
  ];
  return (
    <g>
      <defs><GhostFilter id="abs-ghost" /></defs>
      {rows.map((o, i) => {
        const k = ramp(f, at[i], at[i] + 8, EASE.out);
        if (k <= 0) return null;
        const y = 632 + i * 280;
        const x = 128 - 50 * (1 - k);
        const ringEl = (cx: number, r: number, on: number, key: string) => (
          <g key={key}>
            <circle cx={cx} cy={y - r * s} r={(r + 6) * s} fill={on ? C4.good : 'none'} fillOpacity={0.18} stroke={on ? C4.good : C4.amber} strokeWidth={on ? 10 : 6} strokeDasharray={on ? undefined : '10 10'} />
            {on ? <VerdictMark x={cx} y={y - r * s} r={22} kind="good" k={pk(f, at[i] + 7, 8)} /> : <T x={cx} y={y - r * s + 17} t="!" size={50} face="head" fill="#D98E00" rc={`ch-x${i}${key}`} k={pk(f, at[i] + 7, 8)} />}
          </g>
        );
        return (
          <g key={o.t} opacity={k}>
            <rect x={40} y={y} width={1000} height={9} fill={C4.ink} />
            <g filter="url(#abs-ghost)" opacity={0.85}>
              <Place x={x} y={y} s={s}><RigBike variant={V} look={null} frame={f} distCm={f * 7} headlight={false} shadow={false} /></Place>
            </g>
            {ringEl(x, BIKE[V].rearR, o.r, 'r')}
            {ringEl(x + BIKE[V].wheelbase * s, BIKE[V].frontR, o.fr, 'f')}
            <T x={470} y={y - 116} t={o.t} size={56} face="head" anchor="start" maxW={530} rc={`ch-${i}`} />
            <T x={470} y={y - 66} t={o.a} size={34} anchor="start" fill={C4.muted} rc={`ch-a${i}`} maxW={530} />
            <T x={470} y={y - 24} t={o.b} size={34} anchor="start" fill={C4.muted} rc={`ch-b${i}`} maxW={530} />
          </g>
        );
      })}
    </g>
  );
};

/** Hold the pressure (✓) vs pumping the lever (✗) while ABS is working. */
export const ABSHoldVsPump: React.FC<{f: number; at: number; dontAt: number}> = ({f, at, dontAt}) => {
  const t = f - at;
  const buzz = t > 14 ? 0.05 * Math.sin(t * 2.3) : 0;
  const pump = f >= dontAt ? 0.5 - 0.5 * Math.cos((f - dontAt) * 0.75) : 0;
  const k2 = pk(f, dontAt - 6, 9);
  return (
    <g>
      <Inset cx={284} cy={650} r={168} k={pk(f, at, 9)} gauge={0.8 * ramp(f, at + 4, at + 16) + buzz} gaugeColor={C4.good}>
        <BrakeLeverCloseup look={LOOK.CAPTAIN} throttle={0} reach={1} squeeze={0.82 * ramp(f, at + 4, at + 16) + buzz} dial={false} />
      </Inset>
      <T x={284} y={436} t="HOLD" size={56} face="head" fill="#12874A" rc="hp-hold" k={pk(f, at + 10, 8)} />
      <VerdictMark x={430} y={800} r={44} kind="good" k={pk(f, at + 16, 9)} />
      <g opacity={ramp(f, at + 8, at + 16)}>
        <BrakePressureVisualization x={100} y={924} w={370} h={190} k={ramp(f, at + 10, at + 90, (x) => x)} shape={PRESSURE.abs} color={C4.good} title="ABS FINE-TUNES IT" rc="hp-c1" />
      </g>
      <Inset cx={796} cy={650} r={168} k={k2} gauge={pump} gaugeColor={C4.red}>
        <BrakeLeverCloseup look={LOOK.CHAPRII} throttle={0} reach={1} squeeze={pump} dial={false} />
      </Inset>
      <T x={796} y={436} t="DON'T PUMP" size={56} face="head" fill={C4.red} rc="hp-pump" k={pk(f, dontAt, 8)} maxW={420} />
      <VerdictMark x={942} y={800} r={44} kind="bad" k={pk(f, dontAt + 6, 9)} />
      <g opacity={ramp(f, dontAt - 4, dontAt + 2)}>
        <BrakePressureVisualization x={610} y={924} w={370} h={190} k={ramp(f, dontAt, dontAt + 34, (x) => x)} shape={PRESSURE.pump} color={C4.red} title="BRAKING LOST" rc="hp-c2" />
      </g>
    </g>
  );
};
