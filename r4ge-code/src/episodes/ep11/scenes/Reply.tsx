import React from 'react';
import {FONTS} from '../../../brand/tokens';
import {C4, Header, Stage, T, faceWidth} from '../../../components/edu4/kit';
import {VerdictMark} from '../../../components/hud/ep03/common';
import {EASE, ramp} from '../../../lib/anim';
import {CLUTCH_BLUE, CommentCard, FULL, Note, commentH, type Seg} from '../kit';
import {MarkStyle} from './Said';
import {bt, mix, useSF, w, type Cue} from './common';

/**
 * Scene "reply": the answer to a viewer's follow-up comment. Partly supported, partly not, and agreement on what
 * matters; never a "myth busted" (no MYTH tab, no strike, no cross).
 *   1  the whole comment; the highlighter follows the Captain's words over its second bullet
 *   2  that bullet alone, and two pieces of evidence: a handbook that supports it, the tests that do not show it
 *   3  the comment's last sentences, and the one thing everyone agrees on; its last words light up silently and lead
 *      into the summary ("the brakes, for stopping")
 * The words of the comment come straight from FULL.speeds; nothing in them is changed.
 */
const S = 'reply' as const;
const R1 = 'r1_added', R2 = 'r2_evidence', R3 = 'r3_agree';
const r1 = bt(S, R1);

// ---------- timing (local frames) ----------
const F = {
  in: -4, // already arriving on the cut
  mark: w(S, R1, 'HIGHER') - 4, // the second bullet is pointed out
  lift: r1.end - 3, // the bullet leaves the comment and goes to the top
  books: w(S, R2, 'SOME') - 7,
  quote: w(S, R2, 'JUST') - 2, // a marker runs under the handbook's "just before you stop"
  tests: w(S, R2, 'BUT') - 10,
  bars: w(S, R2, 'TESTS') - 3,
  out: w(S, R2, 'KEEPING'),
  limit: w(S, R2, 'NOT') - 2,
  agree: w(S, R3, 'AGREE') - 4,
  swap: w(S, R3, 'NEVER') - 3, // the evidence has had its reading time; the agreement takes its place
  never: w(S, R3, 'NEVER') + 4,
  own: w(S, R3, 'COAST') + 6, // the comment's last words, lit in silence
};

export const CUES_REPLY: Cue[] = [
  {at: 1, kind: 'notify'},
  {at: F.mark, kind: 'tick'},
  {at: F.lift, kind: 'whoosh'},
  {at: F.books, kind: 'page'},
  {at: F.tests, kind: 'page'},
  {at: F.bars + 14, kind: 'tick'},
  {at: F.limit, kind: 'tick'},
  {at: F.agree, kind: 'tick'},
  {at: F.swap, kind: 'whoosh'},
  {at: F.never + 4, kind: 'done'},
  {at: F.own, kind: 'tick'},
];

// ---------- the comment, with a highlighter that follows the spoken words ----------
/** For each highlight group, the frame at which each of its words is lit, in the comment's own word order; groups 2 and 3 are spoken. */
const LIT: Record<number, number[]> = {
  // let | engine braking assist, then clutch in as | your speed drops
  2: [...['LET', 'ENGINE', 'BRAKING', 'ASSIST', 'THEN', 'CLUTCH'].map((p) => w(S, R1, p, 7)), w(S, R1, 'CLUTCH') + 7, ...['AS', 'YOUR', 'SPEED', 'DROPS'].map((p) => w(S, R1, p, 15))],
  // NEVER pull the clutch first and coast (not before the card shows it)
  3: ['NEVER', 'PULL', 'THE', 'CLUTCH', 'FIRST', 'AND', 'COAST'].map((p, i) => Math.max(w(S, R3, p, 8), F.swap + 8 + i * 2)),
  // your | brakes do the real stopping
  4: [0, 1, 2, 3, 4, 5].map((i) => F.own + i * 2),
};
/** The same rows with every lit phrase cut into words, so that each word has its own highlight group; punctuation that touches the end of a phrase is marked with it (as in Said.tsx). */
const {rows: ROWS, at: LIT_AT} = (() => {
  const at: number[] = [];
  const used: Record<number, number> = {};
  const rows = FULL.speeds.map((row) => row.flatMap((s0, j): Seg[] => {
    const before = row[j - 1], after = row[j + 1];
    const lit = s0.hot ? LIT[s0.hot] : undefined;
    if (!lit || !s0.hot) return [{t: before?.hot && LIT[before.hot] ? s0.t.replace(/^[.,]+/, '') : s0.t}];
    const s = {...s0, t: s0.t + (after && !after.hot ? /^[.,]+/.exec(after.t)?.[0] ?? '' : '')};
    const g = s0.hot;
    return (s.t.match(/\S+\s*/g) ?? []).map((t) => {
      const i = used[g] ?? 0;
      used[g] = i + 1;
      if (lit[i] === undefined) throw new Error(`Ep11 reply: no spoken word for "${t}"`);
      at.push(lit[i]);
      return {t, hot: at.length};
    });
  }));
  return {rows, at};
})();
const BULLET = {from: 4, to: 7}; // "◆ Higher speeds: …"
const LAST = {from: 7, to: 11}; // "NEVER pull the clutch first …"
const SIZE = 35; // the longest row then fills the card
const LH = Math.round(SIZE * 1.38);
const BLANK: Seg[][] = ROWS.slice(LAST.from, LAST.to).map(() => [{t: ' '}]);
const Y1 = 430; // the whole comment
const Y2 = 268; // the small card, phases 2 and 3

const Comment: React.FC<{f: number}> = ({f}) => {
  // two frames a word: at half width the letters are still white, so none is ever dark on dark
  const hot = LIT_AT.map((a) => Math.max(0, Math.min(1, (f - a) / 2)));
  const lift = ramp(f, F.lift + 5, F.lift + 18, EASE.inOut);
  // the bullet's own card fades in exactly over its rows, then the rest of the comment goes
  const part = ramp(f, F.lift, F.lift + 5);
  const full = 1 - ramp(f, F.lift + 4, F.lift + 11);
  // an empty card covers the bullet before the last sentences appear, so that two texts never mix
  const cover = ramp(f, F.swap, F.swap + 4);
  const last = ramp(f, F.swap + 4, F.swap + 10);
  const mk = ramp(f, F.mark, F.mark + 10, EASE.out) * full;
  const markY = Y1 + 100 - SIZE + BULLET.from * LH;
  return (
    <g className="ep11-mark">
      {full > 0 ? (
        <g opacity={full}>
          <CommentCard x={72} y={Y1} w={936} rows={ROWS} k={ramp(f, F.in, F.in + 10, EASE.out)} hot={hot} size={SIZE} rc="rp-full" />
          {mk > 0 ? <rect x={72 + 78} y={markY + 6} width={8} height={(3 * LH - 8) * mk} rx={4} fill={C4.amber} /> : null}
        </g>
      ) : null}
      {part > 0 && cover < 1 ? (
        <g opacity={part}>
          <CommentCard x={72} y={mix(Y1 + BULLET.from * LH, Y2, lift)} w={936} rows={ROWS.slice(BULLET.from, BULLET.to)} hot={hot} size={SIZE} rc="rp-part" />
        </g>
      ) : null}
      {cover > 0 && last < 1 ? <g opacity={cover}><CommentCard x={72} y={Y2} w={936} rows={BLANK} size={SIZE} rc="rp-blank" /></g> : null}
      {last > 0 ? <g opacity={last}><CommentCard x={72} y={Y2} w={936} rows={ROWS.slice(LAST.from, LAST.to)} hot={hot} size={SIZE} rc="rp-last" /></g> : null}
    </g>
  );
};

// ---------- the evidence ----------
/** The handbooks scene's white document card with a coloured tab. */
const Panel: React.FC<{y: number; h: number; tone: string; tab: string; k: number; rc: string; children: React.ReactNode}> = ({y, h, tone, tab, k, rc, children}) =>
  k <= 0.01 ? null : (
    <g opacity={k} transform={`translate(0 ${((1 - k) * 30).toFixed(1)})`}>
      <rect x={72} y={y + 6} width={936} height={h} rx={20} fill="rgba(22,21,22,0.18)" />
      <rect x={72} y={y} width={936} height={h} rx={20} fill="#FFFFFF" stroke={C4.ink} strokeWidth={5} />
      <path d={`M 72 ${y + 20} a 20 20 0 0 1 20 -20 H 988 a 20 20 0 0 1 20 20 V ${y + 70} H 72 Z`} fill={tone} stroke={C4.ink} strokeWidth={5} />
      <T x={104} y={y + 50} t={tab} size={40} face="head" anchor="start" maxW={870} rc={`${rc}-tab`} />
      {children}
    </g>
  );

/** The published averages (Table 1, "100 km/h to 0"), as bars from zero on one scale. */
const BARS = [
  {label: 'CLUTCH OUT · 35 TESTS', d: 41.51, fig: '41.51 m', color: '#C9CDD3'},
  {label: 'CLUTCH IN · 11 TESTS', d: 39.95, fig: '39.95 m', color: CLUTCH_BLUE},
];
const PX = 16.4; // pixels per metre
const YA = 564, HA = 198, YB = 780, HB = 376;

const Evidence: React.FC<{f: number}> = ({f}) => {
  const gone = 1 - ramp(f, F.swap, F.swap + 8);
  if (gone <= 0) return null;
  const ka = ramp(f, F.books, F.books + 8, EASE.out);
  const mq = ramp(f, F.quote, F.quote + 26, EASE.inOut);
  const kb = ramp(f, F.tests, F.tests + 9, EASE.out);
  // the row the Captain is talking about
  const said = ramp(f, F.out, F.out + 10) * (1 - ramp(f, F.agree - 12, F.agree));
  return (
    <g opacity={gone}>
      <Panel y={YA} h={HA} tone={C4.good} tab="SOME HANDBOOKS: CLUTCH LATE" k={ka} rc="rp-hb">
        {/* HTML text, so that the marker sits exactly behind its phrase */}
        <foreignObject x={104} y={YA + 84} width={880} height={60}>
          <div data-rc="rp-hb-q" style={{fontFamily: FONTS.body, fontWeight: 800, letterSpacing: '0.03em', fontSize: 38, lineHeight: '56px', color: C4.ink, whiteSpace: 'pre'}}>
            “… pull in the clutch <span style={{backgroundImage: `linear-gradient(${C4.amber}, ${C4.amber})`, backgroundRepeat: 'no-repeat', backgroundSize: `${(100 * mq).toFixed(1)}% 78%`, backgroundPosition: '0 60%'}}>just before you stop.</span>”
          </div>
        </foreignObject>
        <T x={104} y={YA + 176} t="VICTORIA" size={29} anchor="start" fill={C4.red} rc="rp-hb-src" />
        <T x={104 + faceWidth('VICTORIA', 'label', 29) + 26} y={YA + 176} t="ALSO: QUEENSLAND · WESTERN AUSTRALIA" size={29} anchor="start" fill={C4.muted} rc="rp-hb-also" />
      </Panel>
      <Panel y={YB} h={HB} tone={C4.amber} tab="NO SHORTER STOP IN TESTS" k={kb} rc="rp-qt">
        <T x={104} y={YB + 114} t="PROMOCYCLE FOUNDATION, 2004 · AVERAGES FROM 100 KM/H" size={28} anchor="start" fill={C4.red} maxW={872} rc="rp-qt-src" />
        {BARS.map((b, i) => {
          const y = YB + 136 + i * 80;
          const k = ramp(f, F.bars + i * 5, F.bars + i * 5 + 18, EASE.out);
          const L = b.d * PX * k;
          const t = ramp(f, F.bars + 4 + i * 5, F.bars + 12 + i * 5);
          return k <= 0 ? null : (
            <g key={b.label}>
              <rect x={104} y={y} width={L} height={62} fill={b.color} stroke={C4.ink} strokeWidth={i === 0 ? 4 + 4 * said : 4} />
              <T x={126} y={y + 42} t={b.label} size={32} anchor="start" rc={`rp-bar${i}`} k={t} rise={0} />
              <T x={104 + b.d * PX + 18} y={y + 45} t={b.fig} size={38} face="mono" anchor="start" rc={`rp-fig${i}`} k={ramp(f, F.bars + 12 + i * 5, F.bars + 19 + i * 5)} rise={0} />
            </g>
          );
        })}
        {/* the zero line both bars start from */}
        <rect x={100} y={YB + 128} width={8} height={158 * ramp(f, F.bars - 6, F.bars + 4)} fill={C4.ink} />
        <Note x={540} y={YB + 330} t="THIS EXACT SEQUENCE WAS NOT TESTED ON ITS OWN" size={28} k={ramp(f, F.limit, F.limit + 8, EASE.out)} rc="rp-limit" />
      </Panel>
    </g>
  );
};

// ---------- the point everyone agrees on ----------
const POINT = ['NEVER', 'CLUTCH FIRST', 'AND COAST'];
const PS = Math.min(96, ...POINT.map((t) => (96 * 864) / faceWidth(t, 'head', 96)));
const PL = PS * 1.24; // line height
const TAB = 104; // height of the green band
const BODY = PL * 3 + 64;
const YG = Y2 + commentH(LAST.to - LAST.from, SIZE) + 26; // where the band ends up: under the comment
/** The green band lands under the evidence on the word "agree", then rises to the comment and opens into a panel. */
const Agree: React.FC<{f: number}> = ({f}) => {
  const k = ramp(f, F.agree, F.agree + 9, EASE.out);
  if (k <= 0.01) return null;
  const up = ramp(f, F.swap + 1, F.swap + 11, EASE.inOut);
  const y = mix(1174, YG, up) + (1 - k) * 26;
  const open = ramp(f, F.never, F.never + 9, EASE.out);
  const h = TAB - 4 + BODY * open;
  return (
    <g opacity={k} transform={`translate(0 ${y.toFixed(1)})`}>
      <rect x={72} y={6} width={936} height={h} rx={20} fill="rgba(22,21,22,0.18)" />
      <rect x={72} y={0} width={936} height={h} rx={20} fill="#FFFFFF" stroke={C4.ink} strokeWidth={5} />
      <path d={open > 0 ? `M 72 20 a 20 20 0 0 1 20 -20 H 988 a 20 20 0 0 1 20 20 V ${TAB} H 72 Z` : `M 92 0 H 988 a 20 20 0 0 1 20 20 V ${TAB - 24} a 20 20 0 0 1 -20 20 H 92 a 20 20 0 0 1 -20 -20 V 20 a 20 20 0 0 1 20 -20 Z`} fill={C4.good} stroke={C4.ink} strokeWidth={5} strokeLinejoin="round" />
      <T x={540} y={76} t="WE AGREE" size={70} face="head" rc="rp-agree" />
      <clipPath id="rp-open"><rect x={75} y={TAB} width={930} height={Math.max(0, h - TAB - 3)} /></clipPath>
      <g clipPath="url(#rp-open)">
        {POINT.map((t, i) => <T key={t} x={106} y={TAB + 30 + PL * (i + 0.8)} t={t} size={PS} face="head" anchor="start" k={ramp(f, F.never + 1, F.never + 9, EASE.out)} rc={`rp-pt${i}`} />)}
      </g>
      <VerdictMark x={908} y={TAB + 30 + PL * 0.42} r={48} kind="good" k={ramp(f, F.never + 3, F.never + 14, EASE.out)} />
    </g>
  );
};

export const ReplyScene: React.FC = () => {
  const f = useSF();
  return (
    <Stage roadY={1300}>
      <MarkStyle />
      <Header f={f} at={F.in} t="ONE MORE COMMENT" out={F.lift} rc="rp-head" size={54} y={376} />
      <Evidence f={f} />
      <Comment f={f} />
      <Agree f={f} />
    </Stage>
  );
};
