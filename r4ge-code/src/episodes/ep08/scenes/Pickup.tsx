import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C4, Pill, pk} from '../../../components/edu4/kit';
import {KolkataMeetPoint} from '../../../components/env/KolkataMeetPoint';
import {MotoRider} from '../../../components/moto';
import {EASE, ramp} from '../../../lib/anim';
import {Courtyard, Hallway} from '../sets';
import {INK} from './parts';
import {BIKE8, Cam, Focus, FrameSvg, LOOK8, Parked, Place, Stander, bt, mix, useSF, type Who8} from './common';

/* ---------- 6b. the other two, quickly ---------- */
const SK = bt('pickup', 'sky'), DO = bt('pickup', 'door'), W = bt('pickup', 'h24_doodhbhi'), GO = bt('pickup', 'go'), RO = bt('pickup', 'roll');
/** sound map: the umbrella opens, the front door, eight engines */
export const PICK = {umbrella: SK.from + 20, door: DO.from + 4, roll: RO.from};

/** an open red umbrella; origin = the hand on its handle, cm */
const Umbrella: React.FC<{k: number}> = ({k}) => (
  <g strokeLinejoin="round"><path d="M 0 6 V -110" stroke={INK} strokeWidth={2.6} /><path d="M 0 6 q 0 7 6 6" stroke={INK} strokeWidth={3} fill="none" />
    <g transform={`translate(0 -110) scale(${mix(0.16, 1, k).toFixed(3)} 1)`}><path d="M -58 20 C -52 -14 -24 -26 0 -28 C 24 -26 52 -14 58 20 Q 48 12 38 20 Q 28 12 19 20 Q 9 12 0 20 Q -9 12 -19 20 Q -28 12 -38 20 Q -48 12 -58 20 Z" fill="#E6352B" stroke={INK} strokeWidth={1.8} /><path d="M 0 -28 C -10 -12 -17 4 -19 20 M 0 -28 C 10 -12 17 4 19 20" stroke={INK} strokeWidth={1.2} fill="none" /></g>
  </g>
);
const Tag: React.FC<{f: number; at: number; t: string}> = ({f, at, t}) => <Pill x={540} y={336} t={t} size={66} face="head" bg={C4.red} k={pk(f, at, 5)} rc={`pi-${at}`} />;

export const Pickup: React.FC = () => {
  const f = useSF();
  if (f < DO.from) {
    // same courtyard, same sky: the Captain opens an umbrella over him and points at his bike
    const open = ramp(f, PICK.umbrella, PICK.umbrella + 5, EASE.out);
    const order = ramp(f, SK.from + 32, SK.from + 40, EASE.inOut);
    return (
      <AbsoluteFill style={{backgroundColor: '#C2B8A6'}}>
        <Cam s={mix(1.1, 1.2, ramp(f, 0, SK.end, EASE.out))} fx={470} fy={1080}>
          <AbsoluteFill style={{transform: 'translateY(-200px)'}}><Courtyard f={f}>
            <Parked who="SCIENTIST" f={0} x={470} y={1500} s={3.3} />
            <Stander who="PLAN" f={f} x={820} y={1560} s={3.1} a={{pose: 'crossed', turn: -0.7, tic: false}} />
            <Stander who="SCIENTIST" f={f} x={300} y={1610} s={3.3} a={{pose: 'phone', from: 'phone', pitch: mix(0.45, -0.5, open), turn: 0.4 * open, tic: false, mood: 'worried', emote: f >= PICK.umbrella + 4 ? {kind: 'question', at: PICK.umbrella + 4 + 18, dur: 40} : undefined}} />
            <g transform="translate(432 1300) rotate(-13) scale(3.3)"><Umbrella k={open} /></g>
            <Stander who="CAPTAIN" f={f} x={590} y={1640} s={3.35} a={{pose: 'point', from: 'handsOnHips', k: order, turn: -0.6, tic: false}} />
          </Courtyard></AbsoluteFill>
        </Cam>
        <FrameSvg><Tag f={f} at={3} t="NEXT." /><Pill x={540} y={450} t="CLOUDS: STILL 0" size={46} bg={C4.ink} k={pk(f, 12, 5)} rc="pi-c" /></FrameSvg>
      </AbsoluteFill>
    );
  }
  if (f < RO.from) {
    // the front door opens; the whole crew is outside it; his wife has one request
    const open = ramp(f, PICK.door, PICK.door + 10, EASE.out);
    const voice = f >= W.from && f < W.end ? 1 : 0;
    const out = ramp(f, GO.from + 2, GO.end, EASE.in);
    const happy = ramp(f, W.end - 8, W.end);
    return (
      <AbsoluteFill>
        <Cam s={mix(1.02, 1.12, ramp(f, DO.from, RO.from, EASE.out))} fx={620} fy={1040}>
          <Hallway f={f} open={1.25 * open} voice={voice} outside={<g><Stander who="PLAN" f={f} x={905} y={1400} s={3.3} a={{pose: 'crossed', turn: -0.6, tic: false}} /><Stander who="CAPTAIN" f={f} x={775} y={1414} s={3.6} a={{pose: 'handsOnHips', turn: -0.5, tic: false}} /></g>}>
            <Stander who="PENDING" f={f} x={mix(450, 690, out)} y={1610} s={4.3} a={{pose: happy > 0 ? 'thumbsUp' : 'scolded', from: 'scolded', k: happy > 0 ? happy : 1, turn: mix(mix(0.85, -0.9, ramp(f, W.from, W.from + 8, EASE.inOut)), 0.85, ramp(f, GO.from, GO.from + 6, EASE.inOut)), tic: false, mood: happy > 0 ? 'happy' : 'worried'}} />
          </Hallway>
        </Cam>
        <FrameSvg><Tag f={f} at={DO.from + 3} t="NEXT." /></FrameSvg>
      </AbsoluteFill>
    );
  }
  // eight bikes: the Captain in front, the three he collected in the middle of the group, the Classic rider last
  const l = f - RO.from;
  const line: Who8[] = ['CAPTAIN', 'HUNTER', 'CANCELLER', 'SCIENTIST', 'PENDING', 'LATIF', 'CREATOR', 'PLAN'];
  return (
    <AbsoluteFill>
      <Focus s={1.06} px={560} py={1250} cy={1210}>
        <KolkataMeetPoint frame={f} light={0.6} noTaxi>
          {[1, 0].flatMap((row) => line.map((who, i) => (i % 2 === (row ? 0 : 1) ? null : (
            <Place key={who} x={260 - i * 330 + l * 49} y={row ? 1480 : 1650} s={row ? 2.35 : 2.8}><MotoRider {...BIKE8[who]} look={LOOK8[who]} frame={f} speed={17} headlight /></Place>))))}
        </KolkataMeetPoint>
      </Focus>
      <FrameSvg><Pill x={540} y={336} t="NOW ALL EIGHT." size={66} face="head" bg={C4.ink} k={pk(l, 4, 6)} rc="pi-e" /></FrameSvg>
    </AbsoluteFill>
  );
};
