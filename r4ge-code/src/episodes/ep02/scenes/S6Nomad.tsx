import React from 'react';
import {AbsoluteFill} from 'remotion';
import {RestArea, REST} from '../../../components/env/RestArea';
import {MotoRider} from '../../../components/moto';
import {RiderFront, groupTurn, type ArmPose} from '../../../components/characters';
import {TimeSkip} from '../../../components/hud/ep02';
import {EASE, ramp} from '../../../lib/anim';
import {NOMAD_BEAT} from '../cues';
import {local} from '../timeline';
import {BIKE_OF, Cam, LOOK, Place, bt, useSF, type Who} from './common';

/**
 * 6. THE NICOTINE NOMAD (rest area tea stall). Smoking is NOT glamorised: one small cigarette, a
 * lighter click, no smoke plumes, no branding — the beat is everyone's disapproval.
 *  A  "Five-minute water break, guys!" — everyone grabs water.
 *  B  the lighter CLICK → music dies → silence → heads turn, slowly (→ card).
 *  C  Plan, in Bengali (beep). "Last one, bhai. Promise."
 *  D  time-lapse: everyone is on their bike, ready; the Nomad still isn't.
 *     "His bike runs on petrol. Apparently, our itinerary runs on nicotine."
 */
const BS = REST.bikeSlots;
const RS = REST.riderSlots;
const BIKES: {who: Who; slot: number}[] = [
  {who: 'CREATOR', slot: 0},
  {who: 'PLAN', slot: 1},
  {who: 'LATIF', slot: 2},
  {who: 'CHAPRII', slot: 3},
  {who: 'CAPTAIN', slot: 4},
  {who: 'NOMAD', slot: 5},
];
const STAND: Who[] = ['LATIF', 'CHAPRII', 'CAPTAIN', 'CREATOR', 'PLAN', 'NOMAD'];
const NOMAD_I = 4; // Nomad stands at the far right (slot 4 x 930); Plan next to him
const SPOT: Record<Who, (typeof RS)[number]> = {
  LATIF: RS[0],
  CHAPRII: RS[1],
  CAPTAIN: RS[2],
  CREATOR: {...RS[3], x: 560, y: 1520, s: REST.scaleAt(1520)},
  PLAN: {...RS[3], x: 700, y: 1580, s: REST.scaleAt(1580)},
  NOMAD: {...RS[NOMAD_I], x: 860},
};

const Stall: React.FC<{
  f: number;
  poses: Partial<Record<Who, ArmPose>>;
  turns?: Partial<Record<Who, {headTurn?: number; headTilt?: number; headPitch?: number}>>;
  mounted?: boolean;
}> = ({f, poses, turns = {}, mounted = false}) => (
  <RestArea frame={f}>
    {BIKES.map(({who, slot}) => (
      <Place key={who} x={BS[slot].x} y={BS[slot].y} s={BS[slot].s}>
        <MotoRider
          variant={BIKE_OF[who].variant}
          livery={BIKE_OF[who].livery}
          look={mounted && who !== 'NOMAD' ? LOOK[who] : null}
          frame={f + slot * 4}
          speed={0}
          headTilt={mounted && who === 'CAPTAIN' ? -8 : 0}
          headlight={mounted && who !== 'NOMAD'}
        />
      </Place>
    ))}
    {STAND.filter((w) => !mounted || w === 'NOMAD').map((who, i) => {
      const p = SPOT[who];
      return (
        <Place key={who} x={p.x} y={p.y} s={p.s}>
          <RiderFront look={LOOK[who]} frame={f + i * 6} pose={poses[who] ?? 'idle'} {...(turns[who] ?? {})} />
        </Place>
      );
    })}
  </RestArea>
);

export const S6Nomad: React.FC = () => {
  const f = useSF('nomad');
  const water = bt('nomad', 'water');
  const click = local('nomad', NOMAD_BEAT.click);
  const turnAt = local('nomad', NOMAD_BEAT.turn);
  const p03 = bt('nomad', 'p03_abar');
  const n01 = bt('nomad', 'n01_lastone');
  const lapse = bt('nomad', 'lapse');

  // D — everyone ready, the Nomad isn't
  if (f >= lapse.from) {
    const t = f - lapse.from;
    return (
      <AbsoluteFill>
        <Cam s={1.12 + 0.05 * ramp(t, 0, 140, EASE.inOut)} fx={620} fy={1450}>
          <Stall f={f} mounted poses={{NOMAD: 'cigarette'}} turns={{NOMAD: {headTurn: 0.5, headTilt: 4}}} />
        </Cam>
        <TimeSkip frame={f} at={lapse.from} exitAt={lapse.from + 40} label="TIME-LAPSE" count={{from: 5, to: 25, unit: 'MIN', dur: 16}} y={520} />
      </AbsoluteFill>
    );
  }

  // C — Plan vs the Nomad (two-shot)
  if (f >= p03.from) {
    const plan: ArmPose = 'scold';
    const nomad: ArmPose = f >= n01.from ? 'cigarette' : 'cigarette';
    const fx = f >= n01.from ? 840 : 780;
    return (
      <Cam s={1.6 + 0.06 * ramp(f, p03.from, n01.from + n01.len, EASE.inOut)} fx={fx} fy={1260}>
        <Stall
          f={f}
          poses={{PLAN: plan, NOMAD: nomad, CAPTAIN: 'facepalm', CREATOR: 'bottle', CHAPRII: 'bottle', LATIF: 'bottle'}}
          turns={{PLAN: {headTurn: 0.6}, NOMAD: {headTurn: -0.5, headTilt: f >= n01.from ? -6 : 3}}}
        />
      </Cam>
    );
  }

  // A + B — water break, then the click and the slow, silent turn
  const drinking = f >= water.from;
  const nomadPose: ArmPose = f >= click + 10 ? 'cigarette' : f >= click - 10 ? 'lighter' : drinking ? 'idle' : 'idle';
  const turns: Partial<Record<Who, {headTurn?: number; headTilt?: number; headPitch?: number}>> = {};
  STAND.filter((w) => w !== 'NOMAD').forEach((w) => {
    const x = SPOT[w].x;
    const g = groupTurn(f, {at: turnAt, index: Math.round(Math.abs(SPOT.NOMAD.x - x) / 200), selfX: x, targetX: SPOT.NOMAD.x, stagger: 4, duration: 20});
    turns[w] = {headTurn: g.headTurn, headTilt: g.headTilt, headPitch: g.headPitch};
  });
  const push = ramp(f, click - 6, click + 34, EASE.inOut);
  const water_ = (w: Who): ArmPose => (w === 'CAPTAIN' && !drinking ? 'wave' : drinking ? 'bottle' : 'idle');
  return (
    <Cam s={1.08 + 0.32 * push} fx={540 + 320 * push} fy={1400 - 60 * push}>
      <Stall
        f={f}
        poses={{LATIF: water_('LATIF'), CHAPRII: water_('CHAPRII'), CAPTAIN: water_('CAPTAIN'), CREATOR: water_('CREATOR'), PLAN: water_('PLAN'), NOMAD: nomadPose}}
        turns={turns}
      />
    </Cam>
  );
};
