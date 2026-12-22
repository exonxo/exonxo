import React from 'react';
import {C4, Header, Pill, Stage, pk} from '../../../components/edu4/kit';
import {EngineCutaway} from '../../../components/edu5/DrivetrainCutaway';
import {Tachometer} from '../../../components/edu5/instruments';
import {EASE, ramp} from '../../../lib/anim';
import {HOW, howClutch, howOpen, howRpm, howWheel} from '../maps';
import {useSF} from './common';

/** visual rates are slowed (~1/40) so the parts can be read */
const integ = (f: number, r: (i: number) => number) => { let a = 0; for (let i = 0; i < f; i++) a += r(i); return a; };
export const S2How: React.FC = () => {
  const f = useSF();
  const crankA = integ(f, (i) => howRpm(i) * 0.0036);
  const wheelA = integ(f, (i) => howWheel(i) * 0.00085);
  const air = integ(f, (i) => 3 + 11 * Math.max(0, howOpen(i)));
  const over = f >= HOW.WHEEL;
  const c = howClutch(f);
  const flowK = over ? ramp(f, HOW.WHEEL, HOW.WHEEL + 7) * (1 - c) : ramp(f, 10, 18) * (1 - ramp(f, HOW.CLOSE, HOW.CLOSE + 7));
  const cutOn = f >= HOW.CUT - 2;
  const st = (at: number) => pk(f, at, 8) * (1 - ramp(f, HOW.RES - 8, HOW.RES - 2));
  return (
    <Stage roadY={1236} scroll={wheelA * 4.05}>
      <EngineCutaway f={f} crankA={crankA} wheelA={wheelA} open={Math.max(0, howOpen(f))} air={air} clutch={c}
        fire={1 - ramp(f, HOW.CLOSE, HOW.CLOSE + 6)} vacuum={ramp(f, HOW.CLOSE + 4, HOW.CLOSE + 14) * (1 - c)}
        flow={{dir: over ? -1 : 1, k: flowK, phase: f * (over ? 5 : 8)}} labels={ramp(f, 6, 14)} ghost={0.16 - 0.06 * ramp(f, 20, 50)}
        pump={ramp(f, HOW.RES, HOW.RES + 7) * (1 - ramp(f, HOW.CUT - 6, HOW.CUT))} friction={ramp(f, HOW.FRIC + 6, HOW.FRIC + 13) * (1 - ramp(f, HOW.CUT - 6, HOW.CUT))} />
      {f < HOW.CLOSE - 2 ? <Header f={f} at={2} t="ENGINE DRIVES WHEEL" rc="s2-h1" out={HOW.CLOSE - 8} /> : f < HOW.CUT - 2 ? <Header f={f} at={HOW.WHEEL - 2} t={f < HOW.NAME - 2 ? 'WHEEL DRIVES ENGINE' : 'ENGINE BRAKING'} rc="s2-h2" fill={f < HOW.NAME - 2 ? C4.ink : C4.red} /> : <Header f={f} at={HOW.CUT} t="CLUTCH IN: CUT OFF" rc="s2-h3" />}
      {!cutOn ? (
        <g>
          <Pill x={250} y={420} t="THROTTLE CLOSED" size={33} bg={C4.red} k={st(HOW.CLOSE + 2)} rc="s2-p1" />
          <Pill x={540} y={420} t="IN GEAR" size={33} k={st(HOW.GEAR)} rc="s2-p2" />
          <Pill x={824} y={420} t="CLUTCH ENGAGED" size={33} bg={C4.amber} fg={C4.ink} k={st(HOW.CLU)} rc="s2-p3" />
        </g>
      ) : <Pill x={468} y={420} t="NO CONNECTION = NO ENGINE BRAKING" size={34} k={pk(f, HOW.CUT + 8, 9)} rc="s2-p4" />}
      <Tachometer cx={972} cy={478} r={76} rpm={howRpm(f)} k={ramp(f, 4, 12, EASE.out) * (f > HOW.CLOSE && f < HOW.RES - 2 ? 1 - ramp(f, HOW.CLOSE, HOW.CLOSE + 6) : f >= HOW.RES - 2 ? ramp(f, HOW.RES - 2, HOW.RES + 6) : 1)} rc="s2-t" num={false} />
    </Stage>
  );
};
