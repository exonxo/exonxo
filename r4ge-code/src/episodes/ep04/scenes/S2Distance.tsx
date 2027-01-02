import React from 'react';
import {brakeRun} from '../../ep03b/scenes/b_motion';
import {EASE, ramp} from '../../../lib/anim';
import {Bracket, C4, Header, Pill, Stage, T, pk, pw} from '../../../components/edu4/kit';
import {StoppingDistanceDiagram} from '../../../components/edu4/StoppingDistanceDiagram';
import {ReactionTimeComparison} from '../../../components/edu4/ReactionTimeComparison';
import {bt, useSF, wd} from './common';

const total = bt('distance', 'total');
const c04 = bt('distance', 'c04_sixty');
const cmp = bt('distance', 'compare');
const CUE_F = wd('distance', 'c03_moving', 'DANGER') - 6;
const BRAIN_F = wd('distance', 'c03_moving', 'FIRST') - 2;
const REACT_F = wd('distance', 'c03_moving', 'REACT') - 6;
const BRAKE_F = wd('distance', 'c03_moving', 'BRAKING') - 2;
const STOP_F = total.from + 26;
const CUEX = 240;
const BRX = 570;
const run = brakeRun({t0: 0, v0: 7, brakeAt: 60, rise: 14, dist: 330, len: 260, diveCm: 4.4});
const X0 = BRX - 7 * 60;
const CUE_S = (CUEX - X0) / 7;
export const DIST = {CUE_F, BRAIN_F, REACT_F, BRAKE_F, STOP_F, CMP: c04.from - 5, SEC0: wd('distance', 'c04_sixty', 'ONE'), SEC1: wd('distance', 'c04_sixty', 'MEANS'), M: wd('distance', 'c04_sixty', 'SEVENTEEN'), END_STOP: cmp.from + 6, ALERT: cmp.from + 12};

export const S2Distance: React.FC = () => {
  const f = useSF();
  if (f >= DIST.CMP) {
    return (
      <Stage roadY={1236}>
        <ReactionTimeComparison f={f} cueAt={c04.from + 20} secFrom={DIST.SEC0} secTo={DIST.SEC1 + 14} stopAt={DIST.END_STOP} metresAt={DIST.M} alertAt={DIST.ALERT} />
      </Stage>
    );
  }
  const Y = 1050;
  const sim = pw(f, [[0, CUE_S - 40], [CUE_F, CUE_S], [BRAKE_F, 60], [STOP_F, run.stopAt]]);
  const fo = ramp(f, total.from + 6, total.from + 14, EASE.inOut);
  const steps: [string, number, string][] = [['HAZARD RECOGNITION', BRAIN_F, C4.amber], ['REACTION', REACT_F, C4.amber], ['BRAKING', BRAKE_F, C4.red]];
  return (
    <Stage roadY={Y}>
      <Header f={f} at={2} t="STILL MOVING" rc="s2-head" out={total.from + 4} />
      {fo < 1 && steps.map(([t, at, col], i) => {
        const k = ramp(f, at, at + 7, EASE.out) * (1 - fo);
        const y = 418 + i * 92;
        return (
          <g key={t} opacity={0.28 * (1 - fo) + 0.72 * k}>
            <rect x={72} y={y - 34} width={68} height={68} rx={14} fill={k > 0 ? col : C4.steel} stroke={C4.ink} strokeWidth={4} />
            <T x={106} y={y + 17} t={`${i + 1}`} size={46} face="mono" rc={`s2-n${i}`} fill={i === 2 ? '#FFFFFF' : C4.ink} />
            <T x={164} y={y + 17} t={t} size={48} face="head" anchor="start" rc={`s2-t${i}`} maxW={780} />
          </g>
        );
      })}
      <StoppingDistanceDiagram f={f} sim={sim} run={run} frontX0={X0} cueX={CUEX} brakeX={BRX} roadY={Y} s={1.62} cueOn={ramp(f, CUE_F, CUE_F + 3)} hazardX={985} />
      <T x={CUEX - 24} y={Y + 92} anchor="start" t="REACTION DISTANCE" size={29} fill={C4.amber} rc="s2-react" k={ramp(f, REACT_F, REACT_F + 8)} />
      <T x={BRX + 354} y={Y + 92} anchor="end" t="BRAKING DISTANCE" size={29} fill="#FF7A6E" rc="s2-brake" k={ramp(f, BRAKE_F + 8, BRAKE_F + 16)} />
      {f >= STOP_F ? (
        <g>
          <Bracket x0={CUEX} x1={BRX + 330} y={Y + 130} color="#FFFFFF" tick={-16} k={ramp(f, STOP_F, STOP_F + 9)} />
          <Pill x={(CUEX + BRX + 330) / 2} y={Y + 166} t="TOTAL STOPPING DISTANCE" size={32} bg="#FFFFFF" fg={C4.ink} k={pk(f, STOP_F + 6, 8)} rc="s2-total" />
        </g>
      ) : null}
      {fo > 0 ? (
        <g>
          <T x={540} y={350} t="STOPPING DISTANCE" size={90} face="head" maxW={920} rc="s2-f1" k={fo} />
          <T x={540} y={446} t="= REACTION DISTANCE" size={70} face="head" maxW={860} fill="#B07A00" rc="s2-f2" k={ramp(f, total.from + 14, total.from + 21)} />
          <T x={540} y={534} t="+ BRAKING DISTANCE" size={70} face="head" maxW={860} fill={C4.red} rc="s2-f3" k={ramp(f, total.from + 21, total.from + 28)} />
        </g>
      ) : null}
    </Stage>
  );
};
