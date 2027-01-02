import React from 'react';
import {EASE, ramp} from '../../../lib/anim';
import {laneCam, mixCam} from '../../ep03b/scenes/b_rig';
import {PadPair} from '../../ep04/scenes/PadPair';
import {bt, useSF, wd} from './common';

const r03 = bt('teaser', 'r03_newrider');
const c16 = bt('teaser', 'c16_hardest');
const pause = bt('teaser', 'pause');
const c17 = bt('teaser', 'c17_next');
const BACK = wd('teaser', 'r03_newrider', 'SHOULD');
export const S8Teaser: React.FC = () => {
  const f = useSF();
  const chapCam = laneCam(1.55, 300, 1262);
  const wide = laneCam(1.24, 540, 1262);
  const cam = f < c16.from - 4 ? chapCam : f < pause.from - 2 ? laneCam(1.55, 800, 1262) : mixCam(wide, laneCam(1.34, 640, 1262), ramp(f, pause.from, c17.end, EASE.inOut));
  const ans = ramp(f, c16.from - 2, c16.from + 10, EASE.inOut);
  const nxt = ramp(f, c17.from - 4, c17.from + 6, EASE.inOut);
  return <PadPair f={f} cam={cam}
    chap={{pose: f < BACK ? 'thumbsUp' : 'shrug', poseFrom: f < BACK ? 'handsOnHips' : 'thumbsUp', mix: f < BACK ? ramp(f, r03.from + 8, r03.from + 20, EASE.inOut) : ramp(f, BACK, BACK + 10, EASE.inOut), turn: 0.4, mood: f < pause.from ? 'happy' : 'worried', emote: {kind: f < pause.from ? 'question' : 'sweat', at: f < pause.from ? BACK : pause.from + 2, dur: 70, side: -1, size: 1.1}}}
    cap={{pose: nxt > 0 ? 'crossed' : 'scold', poseFrom: nxt > 0 ? 'scold' : 'crossed', mix: nxt > 0 ? nxt : ans, turn: -0.45 + 0.45 * nxt, mood: 'deadpan', emote: {kind: 'dots', at: pause.from, dur: 26, side: 1, size: 1}}} />;
};
