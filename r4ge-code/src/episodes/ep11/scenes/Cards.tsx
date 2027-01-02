import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BrakeLeverCloseup} from '../../../components/edu4/Closeups';
import {C4, Header, Stage, T} from '../../../components/edu4/kit';
import {ThrottleHandAnimation} from '../../../components/edu5/instruments';
import {VerdictMark} from '../../../components/hud/ep03/common';
import {SeriesIntro, SeriesOutro} from '../../../components/hud/series';
import {EASE, ramp} from '../../../lib/anim';
import {CLUTCH_BLUE, CommentCard, FULL, commentH} from '../kit';
import {CARD_IN} from '../timeline';
import {Inset} from '../../ep03b/scenes/b_insets';
import {FrameSvg, LOOK, bt, useSF, w, type Cue} from './common';
import {APP_BG, MarkStyle, mark, type Wipe} from './Said';

const INK = '#161516';

// ───────────────────────── 1. the comments ─────────────────────────
const c01 = bt('comments', 'c01_question');
const TITLE_OUT = bt('comments', 'title').from + 2;
const W1 = (p: string) => w('comments', 'c01_question', p);
/** 28.6 is the largest size at which both comments fit between the band (500) and y 1300: 29 needs one more pixel in each of the 13 rows. */
const CM = {
  A: -4, B: 5, SIZE: 28.6, TOP: 518, GAP: 12,
  HA: [[W1('CLUTCH') + 2, W1('CLUTCH') + 12], [W1('CLUTCH') + 12, W1('CLUTCH') + 21]] as Wipe[],
  HB: [[W1('OR'), W1('OR') + 14], [W1('OR') + 14, W1('OR') + 24], [W1('DISAGREED') - 3, W1('DISAGREED') + 11], [W1('DISAGREED') + 11, W1('DISAGREED') + 18]] as Wipe[],
};
/** The red series band from frame 1 over two whole comments from under Ep04, redrawn: names and pictures are grey blocks. */
export const CommentsScene: React.FC = () => {
  const f = useSF();
  const yB = CM.TOP + commentH(FULL.cloud.length, CM.SIZE) + CM.GAP;
  const up = (a: number) => ramp(f, a, a + 10, EASE.out);
  const a = mark(FULL.cloud, f, CM.HA), b = mark(FULL.mistake, f, CM.HB);
  return (
    <AbsoluteFill style={{background: APP_BG}}>
      <MarkStyle />
      <FrameSvg>
        <g className="ep11-mark">
          <CommentCard x={72} y={CM.TOP} w={936} rows={a.rows} k={up(CM.A)} hot={a.hot} size={CM.SIZE} rc="cm-a" likes={1} />
          <CommentCard x={72} y={yB} w={936} rows={b.rows} k={up(CM.B)} hot={b.hot} size={CM.SIZE} rc="cm-b" likes={2} nameW={150} />
        </g>
      </FrameSvg>
      <SeriesIntro f={f} ep="EP. 11" title={['CLUTCH IN OR', 'CLUTCH OUT?']} out={TITLE_OUT} />
    </AbsoluteFill>
  );
};

// ───────────────────────── 6. the handbooks ─────────────────────────
const HB = {
  HEAD: 3, ONT: w('handbooks', 'c13_handbooks', 'DIFFER') - 6, VIC: w('handbooks', 'c13_handbooks', 'VICTORIA') - 6,
  EVERY: w('handbooks', 'c13_handbooks', 'EVERY') - 4, BOTH: w('handbooks', 'c13_handbooks', 'BOTH'),
};
const Quote: React.FC<{f: number; at: number; y: number; tone: string; tab: string; rows: string[]; src: string; also?: string; rc: string}> = ({f, at, y, tone, tab, rows, src, also, rc}) => {
  const k = ramp(f, at, at + 10, EASE.out);
  if (k <= 0.01) return null;
  const h = 150 + rows.length * 50 + (also ? 82 : 40);
  return (
    <g opacity={k} transform={`translate(0 ${((1 - k) * 30).toFixed(1)})`}>
      <rect x={72} y={y + 6} width={936} height={h} rx={20} fill="rgba(22,21,22,0.18)" />
      <rect x={72} y={y} width={936} height={h} rx={20} fill="#FFFFFF" stroke={C4.ink} strokeWidth={5} />
      <path d={`M 72 ${y + 20} a 20 20 0 0 1 20 -20 H 988 a 20 20 0 0 1 20 20 V ${y + 84} H 72 Z`} fill={tone} stroke={C4.ink} strokeWidth={5} />
      <T x={104} y={y + 59} t={tab} size={40} face="head" anchor="start" fill={C4.ink} maxW={870} rc={`${rc}-tab`} />
      {rows.map((r, i) => <T key={r} x={104} y={y + 146 + i * 50} t={r} size={36} anchor="start" fill={C4.ink} maxW={872} rc={`${rc}-q${i}`} />)}
      <T x={104} y={y + 150 + rows.length * 50 + 14} t={src} size={28} anchor="start" fill={C4.red} maxW={872} rc={`${rc}-src`} />
      {also ? <T x={104} y={y + 150 + rows.length * 50 + 56} t={also} size={28} anchor="start" fill={C4.muted} maxW={872} rc={`${rc}-also`} /> : null}
    </g>
  );
};
/** Two official handbooks, two moments for the clutch, one thing in common. Every sentence is quoted from the handbook itself (docs/SCRIPT-EP11.md). */
export const HandbooksScene: React.FC = () => {
  const f = useSF();
  const kb = ramp(f, HB.EVERY, HB.EVERY + 9, EASE.out);
  return (
    <Stage roadY={1300}>
      <Header f={f} at={HB.HEAD} t="RIDER HANDBOOKS" rc="hb-head" size={66} y={318} />
      <Quote f={f} at={HB.ONT} y={376} tone={CLUTCH_BLUE} tab="CLUTCH IN AS YOU BRAKE" rows={['“… pull in the clutch and apply both', 'brakes quickly and smoothly without', 'locking the wheels.”']} src="ONTARIO, CANADA · MOTORCYCLE HANDBOOK" also="ALSO: MSF COURSE HANDBOOK, USA" rc="hb-on" />
      <Quote f={f} at={HB.VIC} y={778} tone={C4.amber} tab="CLUTCH IN JUST BEFORE YOU STOP" rows={['“… pull in the clutch just before', 'you stop.”']} src="VICTORIA, AUSTRALIA · RIDER HANDBOOK" rc="hb-vi" />
      {kb > 0.01 ? (
        <g opacity={kb} transform={`translate(0 ${((1 - kb) * 24).toFixed(1)})`}>
          <rect x={72} y={1108} width={936} height={150} rx={18} fill={INK} />
          <rect x={72} y={1108} width={14} height={150} rx={7} fill={C4.red} />
          <T x={120} y={1166} t="EVERY ONE OF THEM:" size={34} anchor="start" fill="#C9C5BC" rc="hb-every" />
          <T x={120} y={1232} t="BOTH BRAKES" size={62} face="head" anchor="start" fill="#FFFFFF" rc="hb-both" k={ramp(f, HB.BOTH - 3, HB.BOTH + 5)} />
          <VerdictMark x={930} y={1183} r={46} kind="good" k={ramp(f, HB.BOTH, HB.BOTH + 9, EASE.out)} />
        </g>
      ) : null}
    </Stage>
  );
};

// ───────────────────────── 7. the summary ─────────────────────────
const c14 = bt('summary', 'c14_close');
const SM = {ENG: w('summary', 'c14_close', 'ENGINE') - 2, BRK: w('summary', 'c14_close', 'IN') - 2, CARD: c14.from + CARD_IN, OUTRO: bt('summary', 'outro').from};
const ROWS: [string, string, string?][] = [
  ['CLUTCH IN MAKES THE BIKE ACCELERATE', 'NO. IT ONLY REMOVES ENGINE BRAKING', 'DOWNHILL, GRAVITY CAN STILL SPEED YOU UP'],
  ['CLUTCH IN MEANS A LONGER STOP', 'NOT IN THE QUEBEC TESTS', '2003 · ONLY 11 CLUTCH-IN STOPS · NO MARGIN OF ERROR'],
  ['ENGINE BRAKING IS COMPULSORY', 'NOT REQUIRED. THE BRAKES DO THE STOPPING'],
  ['DOWNSHIFTING ALWAYS STOPS YOU SOONER', 'NO GUARANTEED ADVANTAGE'],
];
const STEPS: [string, string?][] = [['CLOSE THE THROTTLE'], ['BOTH BRAKES, QUICKLY AND PROGRESSIVELY'], ['CLUTCH IN AS YOU BRAKE', 'SOME OFFICIAL GUIDES: JUST BEFORE YOU STOP'], ['KEEP THE MOTORCYCLE UPRIGHT'], ['NEVER DELAY BRAKING TO DOWNSHIFT']];
/** The screenshot card: nothing on it moves. Type stays inside x 72..930, clear of the app's buttons. */
export const SummaryCard: React.FC = () => {
  let y = 1078;
  let ry = 468;
  return (
    <AbsoluteFill style={{background: INK}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <rect x={72} y={268} width={150} height={10} fill={C4.red} />
        <T x={72} y={336} t="EMERGENCY BRAKING:" size={50} face="head" anchor="start" fill="#FFFFFF" maxW={858} rc="sm-t1" />
        <T x={72} y={398} t="MYTH VS FACT" size={50} face="head" anchor="start" fill={C4.red} maxW={858} rc="sm-t2" />
        {ROWS.map(([m, fa, note], i) => {
          const yy = ry;
          ry += note ? 150 : 114;
          return (
            <g key={m}>
              <VerdictMark x={94} y={yy - 10} r={18} kind="bad" k={1} />
              <T x={128} y={yy} t={m} size={28} anchor="start" fill="#A9A59C" maxW={800} rc={`sm-m${i}`} />
              <VerdictMark x={94} y={yy + 38} r={18} kind="good" k={1} />
              <T x={128} y={yy + 50} t={fa} size={34} anchor="start" fill="#FFFFFF" maxW={800} rc={`sm-f${i}`} />
              {note ? <T x={128} y={yy + 86} t={note} size={26} anchor="start" fill={C4.amber} maxW={800} rc={`sm-fn${i}`} /> : null}
              {i < 3 ? <rect x={72} y={ry - 40} width={858} height={2} fill="#3A3836" /> : null}
            </g>
          );
        })}
        <rect x={72} y={984} width={858} height={4} fill={C4.red} />
        <T x={72} y={1042} t="STRAIGHT-LINE EMERGENCY STOP" size={40} face="head" anchor="start" fill="#FFFFFF" maxW={858} rc="sm-h2" />
        {STEPS.map(([t, note], i) => {
          y += i === 0 ? 24 : 58;
          const yy = y;
          if (note) y += 38;
          return (
            <g key={t}>
              <VerdictMark x={94} y={yy - 11} r={19} kind="good" k={1} />
              <T x={128} y={yy} t={t} size={34} anchor="start" fill="#FFFFFF" maxW={800} rc={`sm-s${i}`} />
              {note ? <T x={128} y={yy + 38} t={note} size={26} anchor="start" fill={C4.amber} maxW={800} rc={`sm-n${i}`} /> : null}
            </g>
          );
        })}
        <T x={72} y={1458} t="SOURCES: PINNED COMMENT" size={28} anchor="start" fill="#A9A59C" rc="sm-src" />
        <T x={72} y={1500} t="PRACTISE WITH A QUALIFIED INSTRUCTOR" size={28} anchor="start" fill="#A9A59C" rc="sm-prac" />
      </svg>
    </AbsoluteFill>
  );
};
const Lead: React.FC<{f: number}> = ({f}) => {
  const row = (at: number, y: number, rows: string[], b: string, tone: string, rc: string, pic: React.ReactNode) => {
    const k = ramp(f, at, at + 7, EASE.out);
    return k <= 0.01 ? null : (
      <g opacity={k} transform={`translate(${((1 - k) * -30).toFixed(1)} 0)`}>
        <rect x={72} y={y} width={936} height={400} rx={20} fill="#FFFFFF" stroke={C4.ink} strokeWidth={5} />
        <rect x={72} y={y} width={22} height={400} rx={8} fill={tone} stroke={C4.ink} strokeWidth={5} />
        {rows.map((t, i) => <T key={t} x={130} y={y + 146 + i * 82} t={t} size={76} face="head" anchor="start" fill={C4.ink} maxW={510} rc={`${rc}-a${i}`} />)}
        <T x={130} y={y + 318} t={b} size={44} anchor="start" fill={C4.muted} maxW={510} rc={`${rc}-b`} />
        <Inset cx={812} cy={y + 200} r={146} k={1} gauge={ramp(f, at + 6, at + 34, EASE.inOut)} gaugeColor={tone}>{pic}</Inset>
      </g>
    );
  };
  return (
    <Stage roadY={1300}>
      {row(0, 330, ['ENGINE', 'BRAKING'], 'FOR SLOWING DOWN', C4.amber, 'ld-e', <ThrottleHandAnimation look={LOOK.CAPTAIN} open={1 - ramp(f, 6, 30, EASE.inOut)} />)}
      {row(SM.BRK, 770, ['THE', 'BRAKES'], 'FOR STOPPING', C4.red, 'ld-b', <BrakeLeverCloseup look={LOOK.CAPTAIN} throttle={0} reach={1} squeeze={ramp(f, SM.BRK + 8, SM.BRK + 44, EASE.inOut)} dial={false} />)}
    </Stage>
  );
};
export const SummaryScene: React.FC = () => {
  const f = useSF();
  if (f >= SM.OUTRO) return <SeriesOutro f={f - SM.OUTRO} lines={['RIDE SAFE.', 'RIDE INFORMED.']} />;
  const k = ramp(f, SM.CARD, SM.CARD + 9, EASE.out);
  return (
    <AbsoluteFill>
      {k < 1 ? <Lead f={f} /> : null}
      {k > 0 ? <AbsoluteFill style={{opacity: k}}><SummaryCard /></AbsoluteFill> : null}
    </AbsoluteFill>
  );
};

export const CUES_CARDS: Record<'comments' | 'handbooks' | 'summary', Cue[]> = {
  comments: [{at: 0, kind: 'notify'}, {at: CM.B, kind: 'notify'}, {at: CM.HA[1][1], kind: 'tick'}, {at: CM.HB[1][1], kind: 'tick'}, {at: CM.HB[3][1], kind: 'tick'}, {at: TITLE_OUT, kind: 'whoosh'}],
  handbooks: [{at: HB.ONT, kind: 'page'}, {at: HB.VIC, kind: 'page'}, {at: HB.EVERY, kind: 'whoosh'}, {at: HB.BOTH, kind: 'done'}],
  summary: [{at: SM.ENG, kind: 'tick'}, {at: SM.BRK, kind: 'tick'}, {at: SM.CARD, kind: 'whoosh'}],
};
void c01;
