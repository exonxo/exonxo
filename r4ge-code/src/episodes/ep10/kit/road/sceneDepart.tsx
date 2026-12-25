import React from 'react';
import {AbsoluteFill} from 'remotion';
import {HUNTER} from '../../../../components/characters/looks';
import {pk} from '../../../../components/edu4/kit';
import {KolkataMeetPoint} from '../../../../components/env/KolkataMeetPoint';
import {ramp} from '../../../../lib/anim';
import {Focus, FrameSvg, Place, Stander, bt, useSF} from '../../scenes/common';
import {LoadedHunter} from '../luggage';
import {cmf} from './sceneHighway';
import {actAt} from './sceneNight';
import {Stand} from './sceneRest';
import {HelmetGlyph, MessageCard, WeatherStrip} from './sets';

/** SCENE 6, the departure: dawn in the city, the far kerb seen across the road through a long lens. */
const SC = 'depart' as const;
export const DP = (() => {
  const msg = bt(SC, 'message'), roll = bt(SC, 'rollout');
  return {tug: 8, buzz: 30, card: msg.from - 8, away: msg.end - 13, mount: roll.from, engine: roll.from + 2, go: roll.from + 8, cardOut: roll.end - 7, end: roll.end};
})();
const Z = 2.6, PX = 530, PY = 1095, CY = 1288;
/** set px for a screen x */
const sx = (x: number) => PX + (x - 540) / Z;
const BK = {x: sx(318), y: 1092, s: 2.9 / Z}, NB = {x: sx(318) - (52 * 2.9) / Z, y: 1100, s: 3.0 / Z};

export const DepartShots: React.FC = () => {
  const f = useSF();
  const mounted = f >= DP.mount;
  const t = f - DP.go;
  const v = (g: number) => cmf(13) * ramp(g, 0, 30, (x) => x);
  let cm = 0;
  for (let g = 0; g < t; g++) cm += v(g + 0.5);
  const a = actAt(f, [[0, 'idle'], [DP.buzz + 4, 'pocket'], [DP.buzz + 12, 'phone'], [DP.away, 'pocket'], [DP.away + 8, 'idle']], 8);
  const tug = ramp(f, DP.tug, DP.tug + 6) * (1 - ramp(f, DP.tug + 14, DP.tug + 19)), pull = Math.sin(Math.PI * ramp(f, DP.tug + 7, DP.tug + 13, (x) => x));
  const look = ramp(f, DP.buzz, DP.buzz + 5) * (1 - ramp(f, DP.buzz + 12, DP.buzz + 18));
  const shake = f >= DP.engine && f < DP.engine + 6 ? Math.sin(f * 2.4) * 0.5 : 0;
  // where his phone is on screen
  const npx = 540 + (NB.x - PX) * Z + 14, npy = CY + (NB.y - PY) * Z - 136 * 3.0 * 0.95;
  return (
    <AbsoluteFill style={{background: '#4A79C4'}}>
      <Focus s={Z} px={PX} py={PY} cy={CY}>
        <KolkataMeetPoint frame={f} time="dawn" noTaxi />
        <FrameSvg>
          <Place x={BK.x + (cm * 2.9) / Z} y={BK.y + shake / Z} s={BK.s}>
            {mounted && f >= DP.go ? null : <Stand k={1 - ramp(f, DP.engine + 2, DP.go)} />}
            <LoadedHunter look={mounted ? HUNTER : null} frame={mounted ? cm / cmf(10) : f} speed={mounted && f >= DP.go ? 10 : 0} headlight={f >= DP.engine} act={{stop: 1 - ramp(f, DP.go - 2, DP.go + 6)}} />
          </Place>
          {mounted ? null : (
            <Stander who="HUNTER" f={f} x={NB.x} y={NB.y} s={NB.s} a={{...a, pitch: 0.2 * tug + 0.35 * look, mood: 'neutral'}}
              more={{propAt: f < DP.away ? 0.12 : 0.88, reach: {b: {to: [(48 * 2.9) / 3.0 + pull * 2.4, (-104 * 2.9 + 8 * Z) / 3.0 + pull * 4], k: tug}}, sway: {lean: 3 * tug}}} />
          )}
        </FrameSvg>
      </Focus>
      <FrameSvg>
        <MessageCard x={90} y={264} w={900} k={pk(f, DP.card, 9) * (1 - ramp(f, DP.cardOut, DP.cardOut + 6))} who="BHAI" icon={<HelmetGlyph />} aside={<WeatherStrip />}
          lines={['RIDE AT YOUR OWN PACE.', 'CALL ME WHEN YOU STOP.']} px={npx} py={npy} rc="dep-msg" />
      </FrameSvg>
    </AbsoluteFill>
  );
};
