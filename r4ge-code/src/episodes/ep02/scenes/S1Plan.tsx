import React from 'react';
import {AbsoluteFill} from 'remotion';
import {KolkataMeetPoint, MEETPOINT} from '../../../components/env/KolkataMeetPoint';
import {MotoRider} from '../../../components/moto';
import {RiderFront} from '../../../components/characters';
import {Itinerary, ITINERARY_ROWS} from '../../../components/hud/ep02';
import {EASE, ramp} from '../../../lib/anim';
import {SCENES} from '../timeline';
import {BIKE_OF, Cam, LOOK, Place, bt, useSF} from './common';

/**
 * 1. THE PERFECT PLAN (dawn, North-Kolkata tram street). The Captain alone, early, clipboard in
 * hand, his black Ronin parked behind him; the itinerary card rises beside him. Slow push-in.
 * "A perfectly planned Sunday ride. What could possibly go wrong?" → title band (episode overlay).
 */
export const S1Plan: React.FC = () => {
  const f = useSF('plan');
  const dur = SCENES.plan.dur;
  const push = 1.32 + 0.1 * ramp(f, 0, dur, EASE.inOut);
  const back = MEETPOINT.bikeSlots[4];
  const me = MEETPOINT.riderSlots[3];
  const lineEnd = bt('plan', 'title').from;
  const o = bt('plan', 'c01_plan').from; // the line starts after the establishing beat
  return (
    <AbsoluteFill>
      <Cam s={push} fx={560} fy={1420}>
        <KolkataMeetPoint frame={f} time="dawn">
          <Place x={back.x - 120} y={back.y} s={back.s}>
            <MotoRider variant={BIKE_OF.CAPTAIN.variant} look={null} frame={f} speed={0} />
          </Place>
          <Place x={me.x} y={me.y + 10} s={me.s * 1.04}>
            <RiderFront look={LOOK.CAPTAIN} frame={f} pose="clipboard" headPitch={f < o + 40 ? 0.35 : 0.1 - 0.25 * ramp(f, o + 64, o + 76)} headTurn={f < o + 64 ? 0 : -0.15} />
          </Place>
        </KolkataMeetPoint>
      </Cam>
      {/* the plan itself — ticks in, then gets out of the way of the title band */}
      <Itinerary frame={f} rows={ITINERARY_ROWS} mode="full" enterAt={o + 2} exitAt={lineEnd - 6} x={520} y={700} scale={0.78} rotate={-3} />
    </AbsoluteFill>
  );
};
