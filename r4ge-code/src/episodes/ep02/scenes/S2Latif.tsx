import React from 'react';
import {AbsoluteFill} from 'remotion';
import {KolkataMeetPoint, MEETPOINT} from '../../../components/env/KolkataMeetPoint';
import {LatifRoom, ROOM} from '../../../components/env/LatifRoom';
import {MotoRider} from '../../../components/moto';
import {CaptainToCamera, LatifAsleep, RiderFront, groupTurn, type ArmPose} from '../../../components/characters';
import {BigClock, PhoneBanner, CREW} from '../../../components/hud/ep02';
import {EASE, ramp} from '../../../lib/anim';
import {BANNER, SKIP_STEP} from '../cues';
import {SCENES, local} from '../timeline';
import {BIKE_OF, Blurred, Cam, LOOK, Place, bt, btEnd, useSF, type Who} from './common';

/**
 * 2. THE LATE LATIF.
 *  A  watch   — Captain taps his watch (6:05); Latif's "Almost there, bro." arrives as a banner.
 *  B  asleep  — cut: Latif asleep in bed, IN FULL GEAR, phone glowing; the alarm rings on.
 *  C  skip    — back at the street: the clock jumps 6:20 → 6:35 → 6:45, the crew decays.
 *  D  arrive  — the CB350RS finally rolls in (freeze → intro card, episode overlay).
 *  E  after   — "Reporting time, six…" — Latif strolls up; "Chalo, guys!"; everyone turns.
 *  F  c03     — Captain, to camera: "Unbelievable."
 */
const SL = MEETPOINT.riderSlots;
const BS = MEETPOINT.bikeSlots;

/** Who stands where while they wait (Latif's slot = front-left bike + standing spot 0). */
const STAND: {who: Who; slot: number}[] = [
  {who: 'NOMAD', slot: 1},
  {who: 'CREATOR', slot: 2},
  {who: 'CAPTAIN', slot: 3},
  {who: 'PLAN', slot: 4},
  {who: 'CHAPRII', slot: 5},
];
const PARKED: {who: Who; slot: number; dx?: number}[] = [
  {who: 'NOMAD', slot: 0},
  {who: 'CREATOR', slot: 1},
  {who: 'CHAPRII', slot: 2},
  {who: 'CAPTAIN', slot: 4},
  {who: 'PLAN', slot: 5},
];
/** Latif rides in along the near kerb, in front of everyone, and stays on his bike. */
const LATIF_ROW = {y: 1640, s: MEETPOINT.scaleAt(1640)};
const LATIF_PARK_X = 20;
/** his helmet's screen x once parked (turn target) */
const LATIF_HEAD_X = LATIF_PARK_X + 105 * LATIF_ROW.s;

const Street: React.FC<{
  f: number;
  poses: Partial<Record<Who, ArmPose>>;
  turn?: (who: Who, x: number) => {headTurn?: number; headTilt?: number; headPitch?: number};
  latif?: 'none' | 'riding';
  latifX?: number;
  latifSpeed?: number;
  latifHead?: number;
  light?: number;
}> = ({f, poses, turn, latif = 'none', latifX = LATIF_PARK_X, latifSpeed = 0, latifHead = 0, light}) => (
  <KolkataMeetPoint frame={f} time="dawn" light={light}>
    {PARKED.map(({who, slot}) => (
      <Place key={who} x={BS[slot].x} y={BS[slot].y} s={BS[slot].s}>
        <MotoRider variant={BIKE_OF[who].variant} livery={BIKE_OF[who].livery} look={null} frame={f} speed={0} />
      </Place>
    ))}
    {STAND.map(({who, slot}) => {
      const p = SL[slot];
      const t = turn?.(who, p.x) ?? {};
      return (
        <Place key={who} x={p.x} y={p.y} s={p.s}>
          <RiderFront look={LOOK[who]} frame={f + slot * 7} pose={poses[who] ?? 'idle'} {...t} />
        </Place>
      );
    })}
    {latif !== 'none' && (
      <Place x={latifX} y={LATIF_ROW.y} s={LATIF_ROW.s}>
        <MotoRider variant="cb350rs" look={LOOK.LATIF} frame={f} speed={latifSpeed} headTilt={latifHead} headlight />
      </Place>
    )}
  </KolkataMeetPoint>
);

export const S2Latif: React.FC = () => {
  const f = useSF('latif');
  const asleep = bt('latif', 'asleep');
  const skip = bt('latif', 'skip');
  const arrive = bt('latif', 'arrive');
  const chalo = bt('latif', 'l02_chalo');
  const turnB = bt('latif', 'turn');
  const unbel = bt('latif', 'c03_unbelievable');
  const legend = bt('latif', 'c02_legend');

  // A — Captain checks the watch; Latif "replies"
  if (f < asleep.from) {
    const z = 1.55 + 0.05 * ramp(f, 0, asleep.from);
    return (
      <AbsoluteFill>
        <Cam s={z} fx={SL[3].x} fy={1180}>
          <Street f={f} poses={{CAPTAIN: f < 12 ? 'watch' : 'watchTap', PLAN: 'crossed', CREATOR: 'phone', NOMAD: 'handsOnHips', CHAPRII: 'idle'}} />
        </Cam>
        <BigClock frame={f} keys={[{at: 0, time: '6:05'}]} enterAt={0} exitAt={asleep.from - 6} y={700} scale={0.8} />
        <PhoneBanner frame={f} at={local('latif', BANNER.at)} exitAt={local('latif', BANNER.out)} sender="Latif" initials="L" avatarColor={CREW.LATIF.accent} message="Almost there, bro." />
      </AbsoluteFill>
    );
  }

  // B — the truth: in bed, full gear, phone in hand
  if (f < skip.from) {
    const t = f - asleep.from;
    const z = 1.3 + 0.12 * ramp(t, 0, asleep.len, EASE.out);
    return (
      <Cam s={z} fx={ROOM.bed.headX + 60} fy={1150}>
        <LatifRoom frame={f} time="6:20" phoneLit>
          <Place x={ROOM.bed.x} y={ROOM.bed.y} s={ROOM.bed.s}>
            <LatifAsleep frame={f} phoneGlow={1} stir={t < 8 ? 0.4 : 0} />
          </Place>
        </LatifRoom>
      </Cam>
    );
  }

  // C — the clock jumps, the crew decays
  if (f < arrive.from) {
    const t = f - skip.from;
    const stage = t < SKIP_STEP ? 0 : t < 2 * SKIP_STEP ? 1 : 2;
    const poses: Partial<Record<Who, ArmPose>>[] = [
      {CAPTAIN: 'crossed', PLAN: 'crossed', CREATOR: 'camera', NOMAD: 'idle', CHAPRII: 'phone'},
      {CAPTAIN: 'watchTap', PLAN: 'handsOnHips', CREATOR: 'phone', NOMAD: 'shrug', CHAPRII: 'phone'},
      {CAPTAIN: 'slump', PLAN: 'facepalm', CREATOR: 'slump', NOMAD: 'slump', CHAPRII: 'slump'},
    ];
    return (
      <AbsoluteFill>
        <Cam s={1.2 + stage * 0.05} fx={540} fy={1500}>
          <Street f={f} poses={poses[stage]} light={0.25 + stage * 0.3} />
        </Cam>
        <BigClock
          frame={f}
          keys={[
            {at: skip.from, time: '6:20'},
            {at: skip.from + SKIP_STEP, time: '6:35'},
            {at: skip.from + 2 * SKIP_STEP, time: '6:45'},
          ]}
          exitAt={arrive.from + 4}
          y={600}
        />
      </AbsoluteFill>
    );
  }

  // F — Captain, to camera
  if (f >= unbel.from) {
    return (
      <AbsoluteFill>
        <Blurred>
          <Street f={f} poses={{CAPTAIN: 'crossed'}} latif="riding" light={1} />
        </Blurred>
        <CaptainToCamera frame={f - unbel.from} duration={SCENES.latif.dur - unbel.from} variant="done" background="transparent" turnAt={0} turnFrom={-1} />
      </AbsoluteFill>
    );
  }

  // D + E — arrival (freezes under the intro card), then the roast at the street
  const cardB = bt('latif', 'card');
  const rollT = ramp(f, arrive.from - 4, arrive.from + arrive.len - 6, EASE.out);
  const latifX = -760 + (LATIF_PARK_X + 760) * rollT;
  const parked = f >= cardB.from + 4; // hidden under the card freeze
  const turnAt = chalo.from + chalo.len - 8;
  const turn = (who: Who, x: number) => {
    const g = groupTurn(f, {at: turnAt, index: Math.abs(x - LATIF_HEAD_X) > 550 ? 2 : Math.abs(x - LATIF_HEAD_X) > 350 ? 1 : 0, selfX: x, targetX: LATIF_HEAD_X, stagger: 4, duration: 12});
    return {headTurn: g.headTurn, headTilt: g.headTilt, headPitch: g.headPitch};
  };
  const legendWord = legend.from + Math.round(legend.len * 0.72);
  const z = 1.1 + (parked ? 0.06 * ramp(f, cardB.from + cardB.len, turnB.from + turnB.len, EASE.inOut) : 0);
  return (
    <Cam s={z} fx={500} fy={1600}>
      <Street
        f={f}
        poses={{
          CAPTAIN: f >= legendWord ? 'point' : f >= legend.from ? 'watchTap' : 'slump',
          PLAN: parked ? 'crossed' : 'facepalm',
          CREATOR: parked ? 'handsOnHips' : 'slump',
          NOMAD: parked ? 'crossed' : 'slump',
          CHAPRII: parked ? 'shrug' : 'slump',
        }}
        turn={f >= turnAt ? turn : (who) => (who === 'CAPTAIN' && f >= legendWord ? {headTurn: -0.5} : {})}
        latif="riding"
        latifX={parked ? LATIF_PARK_X : latifX}
        latifSpeed={parked ? 0 : 28 * (1 - rollT)}
        latifHead={f >= chalo.from && f < btEnd('latif', 'l02_chalo') ? -6 + Math.sin(f / 4) * 3 : 0}
        light={1}
      />
    </Cam>
  );
};
