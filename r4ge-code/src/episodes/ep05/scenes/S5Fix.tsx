import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C4, Pill, Stage, pk} from '../../../components/edu4/kit';
import {VerdictMark} from '../../../components/hud/ep03/common';
import {DownshiftComparison} from '../../../components/edu5/DownshiftComparison';
import {DownshiftDemonstration} from '../../../components/edu5/DownshiftDemonstration';
import {MATCHED, MISMATCH} from '../../../components/edu5/rev';
import {ramp} from '../../../lib/anim';
import {FIX, fixT, vsT} from '../maps';
import {FrameSvg, bt, useSF} from './common';

const c09 = bt('fix', 'c09_fix');
export const S5Fix: React.FC = () => {
  const f = useSF();
  if (f >= FIX.VS) return <Stage roadY={1236}><DownshiftComparison f={f} at={FIX.VS} t={vsT(f)} bad={MISMATCH} good={MATCHED} doneAt={FIX.VS0 + 76} /></Stage>;
  const rp = f >= FIX.RP;
  const pop = (a: number) => (rp ? 1 : pk(f, a, 9));
  const t = fixT(f);
  return (
    <AbsoluteFill>
      <DownshiftDemonstration f={f} t={t} spec={MATCHED} roll={0.6} tone={t > 0.8 ? C4.good : C4.amber}
        insets={[pop(FIX.CLU - 12), pop(FIX.SEL - 4), pop(FIX.GIVE - 4)]} dash={ramp(f, c09.end, c09.end + 9)} plates={ramp(f, FIX.CLU - 8, FIX.CLU)} targetK={t > 0.56 ? 1 : 0} steps={ramp(f, FIX.C10 + 6, FIX.C10 + 14)} />
      <FrameSvg>
        {f < FIX.C10 + 6 ? <Pill x={540} y={322} t="HOW TO REV MATCH" size={54} face="head" k={pk(f, c09.from, 9) * (1 - ramp(f, FIX.C10, FIX.C10 + 6))} rc="s5-t" /> : null}
        {!rp && f > FIX.C10 && f < FIX.CLU - 12 ? <Pill x={540} y={520} t="SLOW TO A SUITABLE SPEED" size={40} bg={C4.good} fg={C4.ink} k={pk(f, FIX.C10 + 8, 9)} rc="s5-s" /> : null}
        <Pill x={840} y={1186} t={rp ? 'REPLAY: ONE MOTION' : 'SLOW MOTION'} size={27} bg="rgba(22,21,22,0.88)" k={rp ? pk(f, FIX.RP, 8) : f >= FIX.CLU - 4 ? 1 : 0} rc="s5-m" />
        <VerdictMark x={590} y={760} r={46} kind="good" k={rp ? pk(f, FIX.RP1 - 18, 9) : 0} />
      </FrameSvg>
    </AbsoluteFill>
  );
};
