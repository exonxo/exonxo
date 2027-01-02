import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SeatedFront} from '../../../components/characters';
import {C4, Pill, pk} from '../../../components/edu4/kit';
import {DHABA_TABLE, DhabaTableBack, DhabaTableFront} from '../../../components/env/DhabaTable';
import {SeriesOutro} from '../../../components/hud/series';
import {EASE, ramp} from '../../../lib/anim';
import {Stamp} from './Chat';
import {Blanket} from './parts';
import {Focus, FrameSvg, LOOK8, Place, Stander, bt, mix, useSF, type Act, type Who8} from './common';

/* ---------- 7. breakfast for eight: six at the table, the two latecomers on their feet behind it ---------- */
const SEATS: Who8[] = ['CANCELLER', 'HUNTER', 'LATIF', 'CAPTAIN', 'PLAN', 'CREATOR'];
const SX = DHABA_TABLE.seatX;
const TB = bt('breakfast', 'table'), N = bt('breakfast', 'h19_newyear'), FR = bt('breakfast', 'freeze'), A = bt('breakfast', 'h20_address'), AF = bt('breakfast', 'after'), DA = bt('breakfast', 'dark'), P = bt('breakfast', 'h22_pakka'), ST = bt('breakfast', 'stare'), G = bt('breakfast', 'h23_paanch'), WI = bt('breakfast', 'wish');
/** sound map (scene-local frames): the lights go out in three steps and come back at once; the wish */
export const END = {freeze: FR.from, steps: [DA.from + 2, DA.from + 9, DA.from + 16], light: ST.end, wish: WI.from};
type Acts = Partial<Record<Who8, Act>>;
const Table: React.FC<{f: number; acts: Acts; children?: React.ReactNode}> = ({f, acts, children}) => (
  <>
    <DhabaTableBack frame={f}>
      {(['PENDING', 'SCIENTIST'] as Who8[]).map((who, i) => <Stander key={who} who={who} f={f + i * 9} x={[375, 870][i]} y={DHABA_TABLE.floorY} s={DHABA_TABLE.pxPerCm * 0.96} a={{pose: 'chai', turn: -0.5, tic: false, ...acts[who]}} />)}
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

const six = (fn: (who: Who8, i: number) => Act): Acts => Object.fromEntries([...SEATS, 'PENDING' as Who8, 'SCIENTIST' as Who8].map((w, i) => [w, {...fn(w, i), ...(i > 5 ? {pose: 'chai' as const} : {})}]));
const hold = (who: Who8): Act['pose'] => (who === 'CREATOR' || who === 'CANCELLER' ? 'table' : 'chai');

export const Breakfast: React.FC = () => {
  const f = useSF();
  if (f < A.from - 6) {
    // one of them in a blanket; his New Year promise; the helmets turn to him, one after another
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
        <FrameSvg><Pill x={540} y={590} t="BREAKFAST. ALL EIGHT." size={54} face="head" bg={C4.ink} k={pk(f, 3, 6) * (1 - ramp(f, TB.end - 4, TB.end))} rc="co-t" /></FrameSvg>
      </AbsoluteFill>
    );
  }
  if (f < DA.from) {
    // the Classic rider, over his chai, pleasantly
    const toCam = ramp(f, A.end - 18, A.end - 8, EASE.inOut);
    return (
      <Focus s={mix(2.0, 2.16, ramp(f, A.from, DA.from, EASE.out))} px={SX[4] - 16} py={1080} cy={860}>
        <Table f={f} acts={six((who) => (who === 'PLAN' ? {pose: 'chai', turn: mix(-0.9, 0, toCam), tilt: 4 * toCam, pitch: 0.4 * Math.sin(Math.PI * ramp(f, AF.from + 2, AF.end)), tic: false} : {pose: hold(who), turn: -0.85, tic: false}))} />
      </Focus>
    );
  }
  if (f < END.light) return <DarkTable f={f} />;
  if (f < WI.from) {
    // the lights are back; he has found a new time
    const small = ramp(f, END.light, END.light + 10, EASE.out);
    return <Focus s={mix(1.8, 1.9, ramp(f, END.light, WI.from, EASE.out))} px={SX[0] + 110} py={1100} cy={930}><Table f={f} acts={six((who) => (who === 'CANCELLER' ? {pose: 'table', turn: mix(0.8, 0.35, small), pitch: 0.3 * small, tilt: -3, tic: false, mood: 'worried', emote: {kind: 'sweat', at: END.light + 18, dur: 60}} : {pose: hold(who), turn: -0.85, tic: false}))} /></Focus>;
  }
  const w = f - WI.from;
  return (
    <AbsoluteFill>
      <Ending f={f} happy />
      <FrameSvg>
        <Confetti l={w} />
        <Stamp a="FROM ALL EIGHT OF US" b="HAPPY NEW YEAR" k={pk(w, 2, 6)} y={580} />
      </FrameSvg>
    </AbsoluteFill>
  );
};
/** the dark moment again, one word long: everyone at the table is gone except the Captain */
const DarkTable: React.FC<{f: number}> = ({f}) => {
  const k = END.steps.reduce((a, s) => a + (f >= s ? 1 / 3 : 0), 0);
  const creep = ramp(f, DA.from, END.light, EASE.inOut);
  const red = ramp(f, END.steps[2], END.steps[2] + 10);
  const x = SX[3];
  return (
    <AbsoluteFill style={{background: '#050507'}}>
      <Focus s={mix(2.0, 3.1, creep)} px={x} py={mix(1080, 1030, creep)} cy={860}>
        <AbsoluteFill style={{filter: `brightness(${(1 - k * 0.995).toFixed(3)}) saturate(${(1 - k).toFixed(3)})`}}><Table f={f} acts={six((who) => ({pose: hold(who), turn: who === 'CAPTAIN' ? -0.7 : -0.85, tic: false}))} /></AbsoluteFill>
        <FrameSvg>
          <defs><radialGradient id="e8red2"><stop offset="0" stopColor="#E0241B" stopOpacity={0.85} /><stop offset="0.55" stopColor="#7A0D0A" stopOpacity={0.5} /><stop offset="1" stopColor="#1A0303" stopOpacity={0} /></radialGradient></defs>
          <ellipse cx={x} cy={1090} rx={250} ry={290} fill="url(#e8red2)" opacity={red * (0.85 + 0.15 * Math.sin(f / 4))} />
        </FrameSvg>
        {k > 0 ? <AbsoluteFill style={{filter: `brightness(${mix(1, 0.74, k).toFixed(3)}) contrast(${mix(1, 1.18, k).toFixed(3)})`, clipPath: `inset(0 0 ${1920 - DHABA_TABLE.tableY}px 0)`}}>
          <FrameSvg><Place x={x} y={DHABA_TABLE.floorY} s={DHABA_TABLE.pxPerCm}><SeatedFront look={LOOK8.CAPTAIN} frame={0} pose="table" headTurn={mix(-0.7, 0, ramp(f, END.steps[0], P.from, EASE.inOut))} headPitch={0.3 * creep} headTilt={7 * ramp(f, P.from, P.from + 16, EASE.inOut)} tic={false} /></Place></FrameSvg>
        </AbsoluteFill> : null}
      </Focus>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 620px 900px at 50% 46%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.94) 100%)', opacity: k}} />
    </AbsoluteFill>
  );
};
const Ending: React.FC<{f: number; happy?: boolean}> = ({f, happy}) => (
  <Focus s={mix(1.08, 1.12, ramp(f, WI.from, WI.end))} px={540} py={1100} cy={960}>
    <Table f={f} acts={six((who, i) => ({pose: hold(who), turn: happy ? 0.25 * Math.sin(f / 8 + i * 2) : 0, tilt: happy ? 5 * Math.sin(f / 6 + i * 1.7) : 0, mood: happy ? 'happy' : 'neutral', tic: false}))} />
  </Focus>
);

/* ---------- 8. the series outro, with the line of the dark moment ---------- */
export const Outro: React.FC = () => <SeriesOutro f={useSF()} lines={['NAME ON THE LIST?', 'YOU ARE COMING.']} backdrop={<Ending f={WI.end} />} />;
