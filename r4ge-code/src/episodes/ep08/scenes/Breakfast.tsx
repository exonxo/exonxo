import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SeatedFront} from '../../../components/characters';
import {C4, Pill, pk} from '../../../components/edu4/kit';
import {DHABA_TABLE, DhabaTableBack, DhabaTableFront} from '../../../components/env/DhabaTable';
import {SeriesOutro} from '../../../components/hud/series';
import {EASE, ramp} from '../../../lib/anim';
import {Stamp} from './Chat';
import {Blanket} from './parts';
import {Focus, FrameSvg, LOOK8, Place, bt, mix, useSF, type Act, type Who8} from './common';

/* ---------- 7. breakfast for six ---------- */
const SEATS: Who8[] = ['CANCELLER', 'HUNTER', 'LATIF', 'CAPTAIN', 'PLAN', 'CREATOR'];
const SX = DHABA_TABLE.seatX;
const TB = bt('breakfast', 'table'), N = bt('breakfast', 'h19_newyear'), FR = bt('breakfast', 'freeze'), A = bt('breakfast', 'h20_address'), AF = bt('breakfast', 'after'), C12 = bt('breakfast', 'c12_close'), WI = bt('breakfast', 'wish');
/** sound map (scene-local frames): helmets counted right to left under the closing line, ending on him; the wish */
export const END = {ticks: [0, 1, 2, 3, 4, 5].map((i) => C12.from + 4 + i * 9), freeze: FR.from, wish: WI.from};
type Acts = Partial<Record<Who8, Act>>;
const Table: React.FC<{f: number; acts: Acts; children?: React.ReactNode}> = ({f, acts, children}) => (
  <>
    <DhabaTableBack frame={f}>
      {SEATS.map((who, i) => { const a = acts[who] ?? {}; return (
        <Place key={who} x={SX[i]} y={DHABA_TABLE.floorY} s={DHABA_TABLE.pxPerCm}>
          <SeatedFront look={LOOK8[who]} frame={f} pose={a.pose ?? 'chai'} poseFrom={a.from} poseMix={a.k} headTurn={a.turn} headPitch={a.pitch} headTilt={a.tilt} emote={a.emote} tic={a.tic} mood={a.mood as never} />
          {who === 'CANCELLER' ? <Blanket neck={NECK} f={f} /> : null}
        </Place>); })}
      {children}
    </DhabaTableBack>
    <DhabaTableFront frame={f} food="full" />
  </>
);
/** his neck above the floor when he sits (cm) */
const NECK = 119;
const PAPER = ['#FF3B30', '#F5C542', '#FFFFFF', '#3FA7F0', '#3CC46B'];
/** paper confetti from the top edge, deterministic; it never crosses the words (drawn under them) */
const Confetti: React.FC<{l: number}> = ({l}) => (l < 0 ? null : <>{Array.from({length: 90}, (_, i) => {
  const r = (k: number) => { const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
  const y = -60 - r(1) * 700 + l * (15 + 11 * r(2));
  const x = r(3) * 1080 + 26 * Math.sin(l / 9 + r(4) * 6);
  return <rect key={i} x={-9} y={-5} width={18 + 8 * r(6)} height={12} fill={PAPER[i % 5]} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(r(5) * 360 + l * (4 + 8 * r(2))).toFixed(1)}) scale(1 ${(0.35 + 0.65 * Math.abs(Math.cos(l / 5 + i))).toFixed(2)})`} />;
})}</>);

const six = (fn: (who: Who8, i: number) => Act): Acts => Object.fromEntries(SEATS.map((w, i) => [w, fn(w, i)]));
const hold = (who: Who8): Act['pose'] => (who === 'CREATOR' || who === 'CANCELLER' ? 'table' : 'chai');

export const Breakfast: React.FC = () => {
  const f = useSF();
  if (f < A.from - 6) {
    // six at the table, one of them in a blanket; his New Year promise; five helmets turn to him, one after another
    const near = ramp(f, TB.end - 6, N.from + 30, EASE.inOut);
    const back = ramp(f, FR.from - 2, FR.from + 16, EASE.inOut);
    const acts = six((who, i) => {
      if (who === 'CANCELLER') return {pose: 'table', turn: 0.35 * Math.sin(f / 11) * (1 - back), tilt: 3 * Math.sin(f / 8) * (1 - back), tic: false, mood: 'happy'};
      const look = ramp(f, FR.from + (i - 1) * 4, FR.from + 7 + (i - 1) * 4, EASE.inOut);
      return {pose: hold(who), turn: mix(0.3 * Math.sin(f / 13 + i * 2), -0.9, look), pitch: 0.14 * Math.max(0, Math.sin(f / 9 + i)) * (1 - look), tic: false};
    });
    return (
      <AbsoluteFill>
        <Focus s={mix(mix(1.1, 1.9, near), 1.2, back)} px={mix(mix(540, SX[0] + 90, near), 480, back)} py={1100} cy={930}><Table f={f} acts={acts} /></Focus>
        <FrameSvg><Pill x={540} y={590} t="BREAKFAST. ALL SIX." size={62} face="head" bg={C4.ink} k={pk(f, 3, 6) * (1 - ramp(f, TB.end - 4, TB.end))} rc="co-t" /></FrameSvg>
      </AbsoluteFill>
    );
  }
  if (f < C12.from - 2) {
    // the Classic rider, over his chai, pleasantly
    const toCam = ramp(f, A.end - 18, A.end - 8, EASE.inOut);
    return (
      <Focus s={mix(2.0, 2.16, ramp(f, A.from, C12.from, EASE.out))} px={SX[4] - 16} py={1080} cy={860}>
        <Table f={f} acts={six((who) => (who === 'PLAN' ? {pose: 'chai', turn: mix(-0.9, 0, toCam), tilt: 4 * toCam, pitch: 0.4 * Math.sin(Math.PI * ramp(f, AF.from + 2, AF.end)), tic: false} : {pose: hold(who), turn: -0.85, tic: false}))} />
      </Focus>
    );
  }
  // six helmets counted under the closing line; then the crew's own wish
  const hel = C12.from + 82;
  const pulse = ramp(f, hel, hel + 4) * (1 - ramp(f, hel + 5, hel + 14));
  const w = f - WI.from;
  return (
    <AbsoluteFill>
      <Ending f={f} pulse={pulse} happy={w >= 0} />
      <FrameSvg>
        <Confetti l={w} />
        <Stamp a="FROM ALL SIX OF US" b="HAPPY NEW YEAR" k={pk(w, 2, 6)} y={580} />
      </FrameSvg>
    </AbsoluteFill>
  );
};
const Ending: React.FC<{f: number; pulse: number; happy?: boolean; count?: boolean}> = ({f, pulse, happy, count = true}) => (
  <Focus s={mix(1.08, 1.12, ramp(f, C12.from, WI.end))} px={540} py={1100} cy={960}>
    <Table f={f} acts={six((who, i) => ({pose: hold(who), turn: happy ? 0.25 * Math.sin(f / 8 + i * 2) : 0, tilt: happy ? 5 * Math.sin(f / 6 + i * 1.7) : 0, mood: happy ? 'happy' : 'neutral', tic: false}))}>
      {count ? SEATS.map((who, i) => { const n = SEATS.length - i; return <Pill key={who} x={SX[i]} y={DHABA_TABLE.shoulderY - 196} t={String(n)} size={54} face="head" bg={n === 6 ? C4.red : C4.ink} k={pk(f, END.ticks[n - 1], 5) * (1 + 0.2 * pulse)} rc={`br-n${i}`} />; }) : null}
    </Table>
  </Focus>
);

/* ---------- 8. the series outro, with the closing line ---------- */
export const Outro: React.FC = () => <SeriesOutro f={useSF()} lines={["WE DON'T COUNT", 'CONFIRMATIONS.', 'WE COUNT HELMETS.']} backdrop={<Ending f={WI.end} pulse={0} count={false} />} />;
