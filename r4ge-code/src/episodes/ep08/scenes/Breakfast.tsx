import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SeatedFront} from '../../../components/characters';
import {HelmetFrontV3} from '../../../components/characters/v3';
import {C4, Pill, pk} from '../../../components/edu4/kit';
import {Dhaba, DHABA} from '../../../components/env/Dhaba';
import {DHABA_TABLE, DhabaTableBack, DhabaTableFront} from '../../../components/env/DhabaTable';
import {LatifRoom, ROOM} from '../../../components/env/LatifRoom';
import {SeriesOutro} from '../../../components/hud/series';
import {EASE, ramp} from '../../../lib/anim';
import {CANCELLER, S} from '../cast';
import {Feed} from '../chat';
import {Stamp} from './Chat';
import {Sleeper} from './Homes';
import {Cam, Focus, FrameSvg, LOOK, Parked, Place, bt, mix, useSF, type Act, type Who} from './common';

/* ---------- 7. breakfast, the ending (fourth cut) ---------- */
const INK = '#1B1C1F';
const SEATS: Who[] = ['HUNTER', 'LATIF', 'CAPTAIN', 'PLAN', 'CREATOR'];
const SX = [1, 2, 3, 4, 5].map((i) => (DHABA_TABLE.seatX[i - 1] + DHABA_TABLE.seatX[i]) / 2);
const BU = bt('code', 'buzz'), S5 = bt('code', 's05_newyear'), FR = bt('code', 'freeze'), C13 = bt('code', 'c13_there'), CU = bt('code', 'cut'), DR = bt('code', 'drop'), PA = bt('code', 'pause'),
  P9 = bt('code', 'p09_promise'), AF = bt('code', 'after'), C12 = bt('code', 'c12_close'), WI = bt('code', 'wish');
/** sound map (scene-local frames): five helmets counted under the closing line, the phone lands on the bed, the wish */
export const END = {ticks: [0, 1, 2, 3, 4].map((i) => C12.from + 4 + i * 9), land: DR.from + 10, bed: CU.from + 6, table: PA.from, wish: WI.from};

const Table: React.FC<{f: number; acts: Partial<Record<Who, Act>>; children?: React.ReactNode}> = ({f, acts, children}) => (
  <>
    <DhabaTableBack frame={f}>
      {SEATS.map((who, i) => { const a = acts[who] ?? {}; return (
        <Place key={who} x={SX[i]} y={DHABA_TABLE.floorY} s={DHABA_TABLE.pxPerCm}>
          <SeatedFront look={LOOK[who]} frame={f} pose={a.pose ?? 'chai'} poseFrom={a.from} poseMix={a.k} headTurn={a.turn} headPitch={a.pitch} headTilt={a.tilt} emote={a.emote} tic={a.tic} mood={a.mood as never} />
        </Place>); })}
      {children}
    </DhabaTableBack>
    <DhabaTableFront frame={f} food="full" />
  </>
);
/** a small paper party hat: the only thing in the bedroom that went to a party (cm, origin = helmet centre) */
const PartyHat: React.FC = () => (
  <g transform="translate(5 -15) rotate(14)" strokeLinejoin="round">
    <path d="M -8 1 L 0 -23 L 8 1 Q 0 5 -8 1 Z" fill="#F5C542" stroke={INK} strokeWidth={1.3} />
    <path d="M -5.6 -6 L 4.6 -9 M -3.2 -13.4 L 2.6 -15.2" stroke="#E6352B" strokeWidth={2.4} /><circle cx={0} cy={-24} r={3.1} fill="#E6352B" stroke={INK} strokeWidth={1.1} />
  </g>
);
const PAPER = ['#FF3B30', '#F5C542', '#FFFFFF', '#3FA7F0', '#3CC46B'];
/** paper confetti from the top edge, deterministic; it never crosses the words (drawn under them) */
const Confetti: React.FC<{l: number}> = ({l}) => (l < 0 ? null : <>{Array.from({length: 90}, (_, i) => {
  const r = (k: number) => { const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
  const y = -60 - r(1) * 700 + l * (15 + 11 * r(2));
  const x = r(3) * 1080 + 26 * Math.sin(l / 9 + r(4) * 6);
  return <rect key={i} x={-9} y={-5} width={18 + 8 * r(6)} height={12} fill={PAPER[i % 5]} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(r(5) * 360 + l * (4 + 8 * r(2))).toFixed(1)}) scale(1 ${(0.35 + 0.65 * Math.abs(Math.cos(l / 5 + i))).toFixed(2)})`} />;
})}</>);

const Toast: React.FC<{f: number}> = ({f}) => {
  const k = pk(f, BU.from + 2, 6) * (1 - ramp(f, CU.from - 2, CU.from + 2));
  if (k <= 0.01) return null;
  const shake = f < S5.from ? 7 * Math.sin(f * 2.4) : 0;
  return (
    <g transform={`translate(${shake.toFixed(1)} ${((1 - Math.min(1, k)) * -420).toFixed(1)})`}>
      <rect x={44} y={262} width={992} height={236} rx={34} fill="#1E1E21" stroke="rgba(255,255,255,0.2)" strokeWidth={3} />
      <Feed f={f} msgs={[{at: -200, from: S.CANC, kind: 'voice', play: S5.from, len: S5.len}]} top={264} bottom={478} />
    </g>
  );
};
const five = (fn: (who: Who, i: number) => Act): Partial<Record<Who, Act>> => Object.fromEntries(SEATS.map((w, i) => [w, fn(w, i)]));

export const Breakfast: React.FC = () => {
  const f = useSF();
  const D = bt('code', 'dhaba');
  if (f < D.len) {
    // five bikes outside the dhaba
    return (
      <AbsoluteFill>
        <Focus s={mix(1.1, 1.16, ramp(f, 0, D.len))} px={560} py={1200} cy={1130}>
          <Dhaba frame={f}>
            {(['HUNTER', 'CAPTAIN', 'PLAN', 'LATIF', 'CREATOR'] as Who[]).map((b, i) => <Parked key={b} who={b} f={f} x={[30, 390, 750, 170, 600][i]} y={i < 3 ? 1440 : 1625} s={(i < 3 ? 2.5 : 2.95) * (DHABA.pxPerCm / 3.2)} />)}
          </Dhaba>
        </Focus>
        <FrameSvg><Pill x={540} y={336} t="BREAKFAST. ALL FIVE." size={62} face="head" bg={C4.ink} k={pk(f, 3, 6)} rc="co-t" /></FrameSvg>
      </AbsoluteFill>
    );
  }
  if (f < C13.from - 4) {
    // the table, happy; the phone buzzes; he wishes them a happy new year and praises a ride he was not on: one by one they stop and look at the Captain's side of the table
    const l = f - FR.from;
    const acts = five((who, i) => {
      const look = ramp(l, -14 + i * 5, -6 + i * 5, EASE.inOut);
      const side = who === 'CAPTAIN' ? 0 : i < 2 ? 0.8 : -0.8;
      return {pose: who === 'CREATOR' ? 'table' : 'chai', turn: mix(0.35 * Math.sin(f / 13 + i * 2), side, look), pitch: who === 'CAPTAIN' ? 0.35 * ramp(f, S5.from, S5.from + 8) * (1 - look) : 0.12 * Math.max(0, Math.sin(f / 9 + i)) * (1 - look), tic: false, mood: l < -20 ? 'happy' : 'neutral',
        emote: (who === 'LATIF' || who === 'CREATOR') && l >= 10 ? {kind: 'question', at: FR.from + 10 + 18, dur: 40} : undefined} as Act;
    });
    return (
      <AbsoluteFill>
        <Focus s={mix(1.1, 1.3, ramp(f, D.len, C13.from, EASE.inOut))} px={560} py={1100} cy={930}><Table f={f} acts={acts} /></Focus>
        <FrameSvg><Toast f={f} /></FrameSvg>
      </AbsoluteFill>
    );
  }
  if (f < END.bed) {
    // the Captain, calm, to the phone
    return (
      <AbsoluteFill>
        <Focus s={mix(2.0, 2.08, ramp(f, C13.from, CU.end))} px={SX[2]} py={1080} cy={860}><Table f={f} acts={five((who, i) => ({pose: who === 'CREATOR' ? 'table' : 'chai', turn: who === 'CAPTAIN' ? 0 : i < 2 ? 0.8 : -0.8, pitch: who === 'CAPTAIN' ? 0.3 * (1 - ramp(f, C13.from, C13.from + 8)) : 0, tic: false}))} /></Focus>
        <FrameSvg><Toast f={f} /></FrameSvg>
      </AbsoluteFill>
    );
  }
  if (f < PA.from) {
    // where he rode today: the same bed; the promise is made, the arm falls, he is asleep
    const down = ramp(f, DR.from + 2, DR.from + 12, EASE.in);
    return (
      <AbsoluteFill>
        <Cam s={mix(1.32, 1.46, ramp(f, END.bed, PA.from, EASE.out))} fx={ROOM.bed.headX + 110} fy={1130}>
          <LatifRoom frame={f} time="9:40" light={0.7} phoneLit={down < 0.5}>
            <Place x={ROOM.clock.cx + 108} y={1090} s={ROOM.wallPxPerCm * 0.95}><HelmetFrontV3 look={CANCELLER} frame={0} /><PartyHat /></Place>
            <Place x={ROOM.bed.x + 62} y={ROOM.bed.y} s={ROOM.bed.s * 1.04}><Sleeper f={f} down={down} snore={ramp(f, DR.from + 12, DR.from + 16)} /></Place>
          </LatifRoom>
        </Cam>
        <FrameSvg><Pill x={540} y={336} t="STILL IN BED. 9:40 AM." size={58} face="head" bg={C4.ink} k={pk(f, END.bed + 4, 6)} rc="br-b" /></FrameSvg>
      </AbsoluteFill>
    );
  }
  if (f < C12.from - 2) {
    // the Classic rider, over his chai: a look at the phone, then at you
    const toCam = ramp(f, P9.from - 8, P9.from, EASE.inOut);
    return (
      <Focus s={mix(2.0, 2.16, ramp(f, PA.from, C12.from, EASE.out))} px={SX[3] - 20} py={1080} cy={860}>
        <Table f={f} acts={five((who, i) => (who === 'PLAN' ? {pose: 'chai', turn: mix(-0.7, 0, toCam), tilt: 3 * toCam, pitch: 0.4 * Math.sin(Math.PI * ramp(f, AF.from, AF.end)), tic: false} : {pose: who === 'CREATOR' ? 'table' : 'chai', turn: i < 3 ? 0.6 : -0.6, tic: false}))} />
      </Focus>
    );
  }
  // five helmets counted under the closing line; then the crew's own wish
  const hel = C12.from + 82;
  const pulse = ramp(f, hel, hel + 4) * (1 - ramp(f, hel + 5, hel + 14));
  const w = f - WI.from;
  return (
    <AbsoluteFill>
      <Ending f={f} pulse={pulse} happy={w >= 0} />
      <FrameSvg>
        <Confetti l={w} />
        <Stamp a="FROM THE FIVE WHO CAME" b="HAPPY NEW YEAR" k={pk(w, 2, 6)} y={410} />
      </FrameSvg>
    </AbsoluteFill>
  );
};
const Ending: React.FC<{f: number; pulse: number; happy?: boolean; count?: boolean}> = ({f, pulse, happy, count = true}) => (
  <Focus s={mix(1.12, 1.18, ramp(f, C12.from, WI.end))} px={560} py={1100} cy={960}>
    <Table f={f} acts={five((who, i) => ({pose: 'chai', turn: happy ? 0.25 * Math.sin(f / 8 + i * 2) : 0, tilt: happy ? 5 * Math.sin(f / 6 + i * 1.7) : 0, mood: happy ? 'happy' : 'neutral', tic: false}))}>
      {count ? SEATS.map((who, i) => <Pill key={who} x={SX[i]} y={DHABA_TABLE.shoulderY - 190 - (who === 'CAPTAIN' ? 0 : 6)} t={String(i + 1)} size={54} face="head" bg={C4.red} k={pk(f, END.ticks[i], 5) * (1 + 0.2 * pulse)} rc={`br-n${i}`} />) : null}
    </Table>
  </Focus>
);

/* ---------- 8. the series outro, with the closing line ---------- */
export const Outro: React.FC = () => <SeriesOutro f={useSF()} lines={["WE DON'T COUNT", 'CONFIRMATIONS.', 'WE COUNT HELMETS.']} backdrop={<Ending f={WI.end} pulse={0} count={false} />} />;
