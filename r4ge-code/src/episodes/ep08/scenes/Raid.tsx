import React from 'react';
import {AbsoluteFill} from 'remotion';
import {GroupRoad, leadCam} from '../../../components/corner/road';
import {C4, Pill, pk} from '../../../components/edu4/kit';
import {MotoRider} from '../../../components/moto';
import {EASE, ramp} from '../../../lib/anim';
import {find, ride, sampleOf, type GroupRider} from '../../ep07/group';
import {ridersAt} from '../../ep07/scenes/common';
import {HomeFront} from '../sets';
import {Blanket, Glint, INK} from './parts';
import {BIKE8, BIKE_OF, Focus, FrameSvg, LOOK, Parked, Place, Stander, bt, mix, useSF, type Act, type Who} from './common';

/* ---------- 6. the raid ---------- */
const RI = bt('raid', 'ride'), AR = bt('raid', 'arrive'), KE = bt('raid', 'key'), SA = bt('raid', 'start'), P = bt('raid', 'h16_chamatkar'), CU = bt('raid', 'curtain'), T1 = bt('raid', 'h17_theek'), O = bt('raid', 'h18_owner'), AF = bt('raid', 'after');
/** sound map: last engine off in the drive, key, starter button, engine fires, curtain */
export const RAID = {ride: RI.from, arrive: AR.from, off: AR.from + 48, key: KE.from + 14, press: SA.from + 4, fire: SA.from + 12, curtain: CU.from + 8, end: AF.end};
const ORDER8: Who[] = ['CAPTAIN', 'HUNTER', 'LATIF', 'CREATOR', 'PLAN'];
const FIVE: GroupRider[] = ORDER8.map((who, i) => ride(who, 10 - i * 20, [[0, 22]], i % 2 ? -0.6 : 0.6, 22));
const Lead: React.FC<{l: number}> = ({l}) => { const c = 60 + l; return <GroupRoad cam={leadCam(sampleOf(find(FIVE, 'CAPTAIN'), c).s, {ahead: 17, side: 1.9, height: 3, aimBack: 8, focal: 3000})} riders={ridersAt(FIVE, c)} />; };

const SX: Partial<Record<Who, number>> = {CREATOR: 470, CAPTAIN: 625, PLAN: 785, LATIF: 920, HUNTER: 1040};
const S0 = 3.35, Y0 = 1462;
/** the Scrambler in his drive with the five behind it. `run` = engine running: headlight, shiver, exhaust */
const Drive: React.FC<{f: number; acts?: Partial<Record<Who, Act>>; run?: boolean; window?: React.ReactNode}> = ({f, acts = {}, run, window: win}) => (
  <HomeFront f={f}>
    {win}
    {(['HUNTER', 'LATIF', 'CREATOR', 'PLAN', 'CAPTAIN'] as Who[]).map((who) => <Stander key={who} who={who} f={f} x={SX[who]!} y={Y0} s={S0} a={{turn: -0.5, tic: false, ...acts[who]}} />)}
    <g transform={run ? `translate(${(1.6 * Math.sin(f * 2.1)).toFixed(2)} ${(2.2 * Math.sin(f * 2.9)).toFixed(2)})` : undefined}>
      <Place x={215} y={1570} s={3.6}><MotoRider {...BIKE8.CANCELLER} look={null} frame={f} speed={0} headlight={run} /></Place>
    </g>
    {run ? [0, 1, 2].map((i) => { const t = ((f + i * 7) % 21) / 21; return <circle key={i} cx={60 - t * 130} cy={1420 - t * 46} r={14 + t * 34} fill="#F2F0EA" stroke={INK} strokeWidth={3} opacity={0.75 * (1 - t)} />; }) : null}
  </HomeFront>
);
/** the curtain opens and there he is: helmet on, blanket on */
export const AtWindow: React.FC<{f: number; open: number}> = ({f, open}) => (open <= 0 ? null : (
  <g>
    <clipPath id="e8win"><rect x={116} y={646} width={348} height={318} /></clipPath>
    <g clipPath="url(#e8win)">
      <rect x={110} y={640} width={360} height={330} fill="#2B2F3A" />
      <Stander who="CANCELLER" f={f} x={290} y={1290} s={3.0} a={{pose: 'idle', turn: 0.25, pitch: 0.15 * Math.sin(f / 9), tilt: 6, tic: false, emote: undefined}} />
      <Place x={290} y={1290} s={3.0}><Blanket f={f} /></Place>
      {[-1, 1].map((d) => <g key={d} transform={`translate(${d * 150 * open} 0)`}><rect x={d < 0 ? 110 : 290} y={640} width={180} height={330} fill="#5E7892" stroke={INK} strokeWidth={5} />{[0, 1, 2].map((i) => <path key={i} d={`M ${(d < 0 ? 140 : 320) + i * 52} 648 q 12 160 0 314`} stroke="#43586E" strokeWidth={9} fill="none" />)}</g>)}
    </g>
    <rect x={110} y={640} width={360} height={330} rx={8} fill="none" stroke={INK} strokeWidth={8} />
  </g>
));
const LOOKUP: Partial<Record<Who, Act>> = {CAPTAIN: {pose: 'handsOnHips', turn: -0.9}, PLAN: {pose: 'crossed', turn: -0.9}, LATIF: {turn: -0.9}, CREATOR: {pose: 'crossed', turn: -0.9}, HUNTER: {turn: -0.9}};

export const Raid: React.FC = () => {
  const f = useSF();
  if (f < AR.from) return <Lead l={f} />;
  if (f < KE.from) {
    // five bikes fill his drive, one after another
    const l = f - AR.from;
    const spot: [Who, number, number][] = [['PLAN', -150, 1560], ['CREATOR', 210, 1560], ['LATIF', 570, 1560], ['HUNTER', 40, 1745], ['CAPTAIN', 480, 1745]];
    return (
      <AbsoluteFill>
        <Focus s={mix(1.06, 1.12, ramp(l, 0, AR.len, EASE.out))} px={540} py={1240} cy={1120}>
          <HomeFront f={f}>
            <Parked who="CANCELLER" f={0} x={480} y={1425} s={1.9} />
            {spot.map(([who, x, y], i) => { const k = ramp(l, (4 - i) * 4, 34 + (4 - i) * 4, EASE.out); return <Place key={who} x={mix(x - 1500, x, k)} y={y} s={y > 1600 ? 2.9 : 2.3}><MotoRider {...BIKE_OF[who]} look={LOOK[who]} frame={f} speed={18 * (1 - k)} brakeLight={k > 0.4 && k < 0.99} headlight={f < RAID.off} /></Place>; })}
          </HomeFront>
        </Focus>
        <FrameSvg><Pill x={540} y={336} t="HIS HOUSE. 6:40 AM." size={66} face="head" bg={C4.ink} k={pk(l, 4, 6)} rc="ra-h" /></FrameSvg>
      </AbsoluteFill>
    );
  }
  if (f < P.from - 4) {
    // the key is still in it; one press; it fires at the first try
    const run = f >= RAID.fire;
    const reach = ramp(f, KE.from + 6, KE.from + 18, EASE.inOut) * (1 - ramp(f, RAID.fire + 2, RAID.fire + 14, EASE.inOut));
    return (
      <AbsoluteFill>
        <Focus s={mix(1.16, 1.34, ramp(f, KE.from, P.from, EASE.out))} px={600} py={1230} cy={1080}>
          <Drive f={f} run={run} acts={{CAPTAIN: {pose: 'inspectBike', from: run ? 'handsOnHips' : 'idle', k: reach, turn: run ? mix(-0.4, 0, ramp(f, RAID.fire + 8, RAID.fire + 16)) : -0.4, pitch: 0.3 * reach}, PLAN: {pose: 'crossed', turn: -0.7}, CREATOR: {pose: 'crossed', turn: 0.6}, LATIF: {turn: -0.7}, HUNTER: {turn: -0.7}}} />
        </Focus>
        <FrameSvg>
          <Glint x={640} y={930} f={f} at={RAID.key} />
          <Pill x={540} y={336} t={run ? 'FIRST TRY.' : 'KEY: STILL IN IT'} size={66} face="head" bg={run ? C4.red : C4.ink} k={run ? pk(f, RAID.fire, 5) : pk(f, RAID.key - 4, 5)} rc="ra-k" />
          {run ? <g transform={`translate(345 500) rotate(-5) scale(${(pk(f, RAID.fire, 5) * (1 + 0.03 * Math.sin(f * 1.9))).toFixed(3)})`}><Pill x={0} y={0} t="VROOOM!" size={84} face="head" bg="#FFFFFF" fg={C4.ink} k={1} rc="ra-v" /></g> : null}
        </FrameSvg>
      </AbsoluteFill>
    );
  }
  if (f < CU.from) {
    const toCam = ramp(f, P.from - 2, P.from + 5, EASE.inOut);
    return <Focus s={mix(2.2, 2.34, ramp(f, P.from, CU.from, EASE.out))} px={SX.PLAN! + 4} py={1090} cy={860}><Drive f={f} run acts={{CAPTAIN: {pose: 'handsOnHips', turn: 0.4}, PLAN: {pose: 'slowClap', turn: mix(-0.7, 0, toCam), tilt: 3 * toCam}}} /></Focus>;
  }
  if (f < O.from - 4) {
    // the window over the bike
    const open = ramp(f, RAID.curtain, RAID.curtain + 8, EASE.out);
    return <Focus s={mix(1.9, 2.05, ramp(f, CU.from, O.from, EASE.out))} px={300} py={860} cy={900}><Drive f={f} run={f < T1.from} acts={LOOKUP} window={<AtWindow f={f} open={open} />} /></Focus>;
  }
  // the Captain, without raising his voice
  const shrug = ramp(f, O.from + 30, O.from + 38, EASE.inOut);
  return <Focus s={mix(2.1, 2.3, ramp(f, O.from, AF.end, EASE.out))} px={SX.CAPTAIN! + 6} py={1090} cy={860}><Drive f={f} acts={{...LOOKUP, CAPTAIN: {pose: 'shrug', from: 'handsOnHips', k: shrug, turn: -0.9 + 0.9 * shrug, tilt: 4 * shrug}, PLAN: {pose: 'crossed', turn: mix(-0.9, -0.5, shrug), pitch: 0.35 * Math.max(0, Math.sin(Math.PI * ramp(f, O.end - 8, O.end + 12)))}}} window={<AtWindow f={f} open={1} />} /></Focus>;
};
