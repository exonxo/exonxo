import React from 'react';
import {EASE, ramp} from '../../../lib/anim';
import {Header, Stage} from '../../../components/edu4/kit';
import {BrakeUseComparison, LoadTransferAnimation} from '../../../components/edu4/LoadTransferAnimation';
import {useSF, wd} from './common';

export const LD = {BRAKE: wd('load', 'c07_load', 'BRAKE') + 2, MORE: wd('load', 'c07_load', 'GAINS'), LESS: wd('load', 'c07_load', 'LIGHTER') - 8, FRONT: wd('load', 'c08_both', 'FRONT'), CMP: wd('load', 'c08_both', 'BUT') - 26};
/** rolling distance (cm): steady, then easing down while the brakes work */
const V = (t: number) => 9 - 6.4 * ramp(t, LD.BRAKE, LD.CMP + 40, (x) => x);
const ROLL: number[] = [0];
for (let i = 1; i < 500; i++) ROLL.push(ROLL[i - 1] + V(i));

export const S4Load: React.FC = () => {
  const f = useSF();
  if (f >= LD.CMP) {
    return (
      <Stage roadY={1246}>
        <Header f={f} at={LD.CMP} t="USE BOTH BRAKES" rc="s4-both" size={84} />
        <BrakeUseComparison f={f} at={[LD.CMP + 3, LD.CMP + 15, wd('load', 'c08_both', 'BOTH')]} />
      </Stage>
    );
  }
  return (
    <Stage roadY={1070} scroll={ROLL[f] * 3.1}>
      <Header f={f} at={2} t="LOAD TRANSFER" rc="s4-head" size={84} />
      <LoadTransferAnimation f={f} b={ramp(f, LD.BRAKE, LD.BRAKE + 26, EASE.inOut)} roll={ROLL[f]} showCom={ramp(f, 4, 12)} moreAt={LD.MORE} lessAt={LD.LESS} frontAt={LD.FRONT} />
    </Stage>
  );
};
