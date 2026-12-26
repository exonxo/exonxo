import React from 'react';
import {AbsoluteFill} from 'remotion';
import {DhabaTableBack, DhabaTableFront, DHABA_TABLE} from '../../../components/env/DhabaTable';
import {CaptainToCamera, SeatedFront, groupTurn, type ArmPose} from '../../../components/characters';
import {Itinerary, ITINERARY_ROWS} from '../../../components/hud/ep02';
import {EASE, ramp} from '../../../lib/anim';
import {Blurred, Cam, LOOK, Place, bt, useSF, type Who} from './common';

/**
 * 7. SAME TIME NEXT SUNDAY? (Aazad Hind Dhaba: chai, aloo parathas, warm).
 *  A  the wrecked itinerary (crumpled, every row stamped) under the recap line; he puts it away.
 *  B  "Same time next Sunday?" — "Done!" ×5 — Latif: "Six sharp!" — everyone looks at Latif.
 *  C  Captain to camera: "Yeah, right."
 *  D  everyone laughing → freeze (B&W, episode) → end card over it.
 */
const T = DHABA_TABLE;
const SEATS: Who[] = ['LATIF', 'CHAPRII', 'CAPTAIN', 'PLAN', 'CREATOR', 'NOMAD'];
const seatX = (w: Who) => T.seatX[SEATS.indexOf(w)];

type Turn = {headTurn?: number; headTilt?: number; headPitch?: number};
export const Table: React.FC<{f: number; poses: Partial<Record<Who, ArmPose>>; turns?: Partial<Record<Who, Turn>>; food?: 'full' | 'eaten'}> = ({f, poses, turns = {}, food = 'full'}) => (
  <AbsoluteFill>
    <DhabaTableBack frame={f}>
      {SEATS.map((w, i) => (
        <Place key={w} x={T.seatX[i]} y={T.floorY} s={T.pxPerCm}>
          <SeatedFront look={LOOK[w]} frame={f + i * 5} pose={poses[w] ?? 'table'} {...(turns[w] ?? {})} />
        </Place>
      ))}
    </DhabaTableBack>
    <DhabaTableFront frame={f} food={food} />
  </AbsoluteFill>
);

const LAUGH: Partial<Record<Who, ArmPose>> = {LATIF: 'tableLaugh', CHAPRII: 'tableLaugh', CAPTAIN: 'tableLaugh', PLAN: 'tableLaugh', CREATOR: 'tableLaugh', NOMAD: 'tableLaugh'};

/** The final freeze (everyone laughing), also used behind the end card's first pages. */
export const DhabaFreeze: React.FC<{frame?: number}> = ({frame = 9}) => (
  <Cam s={1.2} fx={540} fy={1180}>
    <Table f={frame} poses={LAUGH} food="eaten" turns={{CAPTAIN: {headTilt: -6}}} />
  </Cam>
);

export const S7Dhaba: React.FC = () => {
  const f = useSF('dhaba');
  const c12 = bt('dhaba', 'c12_recap');
  const put = bt('dhaba', 'putaway');
  const grp = bt('dhaba', 'group');
  const l03 = bt('dhaba', 'l03_sixsharp');
  const look = bt('dhaba', 'look');
  const c14 = bt('dhaba', 'c14_yeahright');
  const laugh = bt('dhaba', 'laugh');

  // D — laughing, then hold (the episode turns it B&W; the end card plays over it)
  if (f >= laugh.from) return <DhabaFreeze frame={Math.min(f - laugh.from, 9) + 40} />;

  // C — "Yeah, right."
  if (f >= c14.from) {
    return (
      <AbsoluteFill>
        <Blurred>
          <Table f={f} poses={{LATIF: 'thumbsUp'}} food="eaten" />
        </Blurred>
        <CaptainToCamera frame={f - c14.from} duration={laugh.from - c14.from} variant="exhausted" background="transparent" liftAt={0} push={0.05} />
      </AbsoluteFill>
    );
  }

  const eaten = f >= put.from;
  const poses: Partial<Record<Who, ArmPose>> = {
    LATIF: f >= l03.from ? 'thumbsUp' : f >= grp.from ? 'chai' : 'chai',
    CHAPRII: f >= grp.from ? 'thumbsUp' : 'chai',
    CAPTAIN: f < put.from ? 'clipboard' : 'table',
    PLAN: f >= grp.from ? 'thumbsUp' : 'chai',
    CREATOR: f >= grp.from ? 'thumbsUp' : 'chai',
    NOMAD: f >= grp.from ? 'thumbsUp' : 'chai',
  };
  const turns: Partial<Record<Who, Turn>> = {};
  if (f >= look.from - 2) {
    SEATS.filter((w) => w !== 'LATIF').forEach((w, i) => {
      const g = groupTurn(f, {at: look.from - 2, index: i, selfX: seatX(w), targetX: seatX('LATIF'), stagger: 3, duration: 12, amount: 0.95});
      turns[w] = {headTurn: g.headTurn, headTilt: g.headTilt, headPitch: g.headPitch};
    });
  } else if (f >= put.from) {
    turns.CAPTAIN = {headTurn: 0};
    SEATS.filter((w) => w !== 'CAPTAIN').forEach((w) => (turns[w] = {headTurn: seatX(w) < seatX('CAPTAIN') ? 0.4 : -0.4}));
  } else {
    turns.CAPTAIN = {headPitch: 0.35};
  }

  // wide for the recap (the itinerary is the subject), tighter for the banter, tight on Latif's "Six sharp!"
  const onLatif = f >= l03.from && f < look.from + 6;
  const z = f < put.from ? 1.2 + 0.06 * ramp(f, 0, put.from, EASE.inOut) : onLatif ? 1.5 : 1.32;
  const fx = onLatif ? 260 : 540;
  return (
    <AbsoluteFill>
      <Cam s={z} fx={fx} fy={f < put.from ? 1180 : 1120}>
        <Table f={f} poses={poses} turns={turns} food={eaten ? 'eaten' : 'full'} />
      </Cam>
      {/* the wrecked itinerary — every update stamped — then folded away */}
      <Itinerary frame={f} rows={ITINERARY_ROWS} mode="crumpled" enterAt={c12.from + 14} exitAt={put.from - 4} x={540} y={640} scale={0.82} rotate={4} />
    </AbsoluteFill>
  );
};
