import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C4, T, faceWidth} from '../../../components/edu4/kit';
import {EASE, ramp} from '../../../lib/anim';
import {CommentCard, FULL, commentH, type Seg} from '../kit';
import {SCENES} from '../timeline';
import {FrameSvg, useSF, w, type Cue} from './common';

/**
 * The comment behind each claim, in full, just before the claim is tested: one opener design for claim1..claim3.
 * Nothing here judges the claim (no cross, no tick, no strike): it has not been tested yet.
 */
export const APP_BG = '#0B0B0D';

/** Local frames in which one marked run of a comment is highlighted: [start, end]. */
export type Wipe = readonly [number, number];
/** a run that stays unmarked in this scene */
const OFF: Wipe = [9e6, 9e6 + 1];
/**
 * The kit marks a whole group at once, also when it runs over two rows, and darkens its letters halfway through. Here
 * the highlighter runs word by word instead: `list` has one Wipe per marked run, in reading order, and every word gets
 * a number of its own, so no letter turns dark before the amber is behind it. Punctuation that touches the end of a
 * run is marked with it. The words themselves and the row breaks are not touched.
 */
export const mark = (rows: Seg[][], f: number, list: Wipe[]): {rows: Seg[][]; hot: number[]} => {
  const hot: number[] = [];
  let run = 0;
  const out = rows.map((row) => {
    const segs = row.map((s) => ({...s}));
    segs.forEach((s, i) => {
      const next = segs[i + 1];
      const p = s.hot && next && !next.hot ? /^[.,]+/.exec(next.t)?.[0] ?? '' : '';
      if (p) { s.t += p; next.t = next.t.slice(p.length); }
    });
    return segs.flatMap((s): Seg[] => {
      if (!s.hot) return [s];
      const [a, b] = list[run++] ?? OFF;
      const edge = ramp(f, a, b, EASE.inOut) * s.t.length;
      let from = 0;
      return (s.t.match(/\S+\s*/g) ?? [s.t]).map((t) => {
        const k = Math.max(0, (edge - from) / t.length);
        hot.push(k > 0.5 ? 1 : k); // the kit turns the letters dark at 0.5: by then the whole word is covered
        from += t.length;
        return {t, hot: hot.length};
      });
    });
  });
  return {rows: out, hot};
};
/** The highlighter may reach 3 px past its words, also at the start of a row, where the kit's text box would cut it, and sits low enough to cover g and y. */
export const MarkStyle: React.FC = () => <style>{'.ep11-mark foreignObject{overflow:visible}.ep11-mark foreignObject span{padding:0 3px!important;margin:0 -3px!important;border-radius:3px!important;background-position:0 90%!important}'}</style>;

const TAB_H = 58;
/** A comment with its claim's number on a tab, and four bars: which of the four claims this is. */
const ClaimCard: React.FC<{f: number; n: 1 | 2 | 3 | 4; at: number; y: number; rows: Seg[][]; hot: Wipe[]; size: number; nameW: number; likes?: number; rc: string}> = ({f, n, at, y, rows, hot, size, nameW, likes, rc}) => {
  const k = ramp(f, at, at + 12, EASE.out);
  if (k <= 0.01) return null;
  const m = mark(rows, f, hot);
  const t = `CLAIM ${n}`;
  const tw = 78 + faceWidth(t, 'head', 34) + 24;
  return (
    <g>
      <g opacity={k} transform={`translate(0 ${((1 - k) * 40).toFixed(1)})`}>
        <path d={`M 98 ${y + TAB_H + 2} V ${y + 14} a 14 14 0 0 1 14 -14 H ${98 + tw - 14} a 14 14 0 0 1 14 14 V ${y + TAB_H + 2} Z`} fill={C4.red} />
        {/* a speech bubble: this claim comes from the comments */}
        <path d="M -17 -13 H 17 a 5 5 0 0 1 5 5 V 7 a 5 5 0 0 1 -5 5 H -3 L -12 20 V 12 H -17 a 5 5 0 0 1 -5 -5 V -8 a 5 5 0 0 1 5 -5 Z" transform={`translate(142 ${y + 28})`} fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinejoin="round" />
        <T x={176} y={y + 42} t={t} size={34} face="head" anchor="start" fill="#FFFFFF" rc={`${rc}-tab`} />
        {[1, 2, 3, 4].map((i) => <rect key={i} x={982 - (5 - i) * 62 + 8} y={y + 26} width={54} height={10} rx={5} fill={i === n ? '#FFFFFF' : i < n ? '#8E8E96' : '#3A3A3F'} />)}
      </g>
      <CommentCard x={72} y={y + TAB_H} w={936} rows={m.rows} k={k} hot={m.hot} size={size} nameW={nameW} likes={likes} rc={rc} />
    </g>
  );
};
const blockH = (rows: Seg[][], size: number) => TAB_H + commentH(rows.length, size);

/** centre of the free area between the app's header (262) and the spoken captions (1290) */
const MID = 776;
/** Dark app background and a very slow push-in that ends at full size, so nothing ever leaves the safe area. */
const Opener: React.FC<{f: number; dur: number; children: React.ReactNode}> = ({f, dur, children}) => {
  const s = 0.978 + 0.022 * Math.min(1, f / dur);
  return (
    <AbsoluteFill style={{background: APP_BG}}>
      <MarkStyle />
      <FrameSvg><g className="ep11-mark" transform={`translate(540 ${MID}) scale(${s.toFixed(5)}) translate(-540 ${-MID})`}>{children}</g></FrameSvg>
    </AbsoluteFill>
  );
};

// ───────────────────────── claim 1: the clutch makes the bike accelerate ─────────────────────────
const S1 = (p: string) => w('claim1', 's1_accelerate', p);
const C1 = {SIZE: 42, PRESS: [S1('PRESS'), S1('CLUTCH') + 6] as Wipe, FREE: [S1('AND'), S1('WILL') + 2] as Wipe, ACC: [S1('ACCELERATE'), S1('ACCELERATE') + 12] as Wipe};
export const Claim1Scene: React.FC = () => {
  const f = useSF();
  return (
    <Opener f={f} dur={SCENES.claim1.dur}>
      <ClaimCard f={f} n={1} at={-14} y={MID - blockH(FULL.free, C1.SIZE) / 2} rows={FULL.free} hot={[OFF, OFF, C1.PRESS, C1.FREE, C1.ACC]} size={C1.SIZE} nameW={170} likes={0} rc="q1" />
    </Opener>
  );
};

// ───────────────────────── claim 2: better to stall than to brake for longer ─────────────────────────
const S2 = (p: string) => w('claim2', 's2_stall', p);
/** 38 is the largest size at which this comment's first row fits the card */
const C2 = {SIZE: 38, STALL: [S2('BETTER'), S2('THE')] as Wipe, BIKE: [S2('THE'), S2('BIKE') + 8] as Wipe, INCR: [S2('INCREASE'), S2('DISTANCE') - 2] as Wipe, DIST: [S2('DISTANCE'), S2('DISTANCE') + 11] as Wipe};
export const Claim2Scene: React.FC = () => {
  const f = useSF();
  return (
    <Opener f={f} dur={SCENES.claim2.dur}>
      <ClaimCard f={f} n={2} at={-14} y={MID - blockH(FULL.mistake, C2.SIZE) / 2} rows={FULL.mistake} hot={[C2.STALL, C2.BIKE, C2.INCR, C2.DIST]} size={C2.SIZE} nameW={150} likes={2} rc="q2" />
    </Opener>
  );
};

// ───────────────────────── claims 3 and 4: engine braking is a must, and so is rev matching ─────────────────────────
const S3 = (p: string) => w('claim3', 's3_must', p);
const C3 = {
  SIZE: 42, GAP: 36, TWO: S3('RIDER') - 3,
  DO: [S3('ENGINE'), S3('IS')] as Wipe, ENG: [S3('IS'), S3('MUST') + 6] as Wipe,
  NEXT: S3('AND') + 14, REV: [S3('REV') - 14, S3('MATCHING') + 8] as Wipe, ALW: [S3('MATCHING') + 8, S3('MATCHING') + 20] as Wipe,
};
/** Both comments are by the same rider as claim 1 (same grey name block). The second card waits half-lit until its claim is spoken. */
export const Claim3Scene: React.FC = () => {
  const f = useSF();
  const hA = blockH(FULL.free, C3.SIZE), hB = blockH(FULL.always, C3.SIZE);
  const y0 = MID - (hA + C3.GAP + hB) / 2;
  return (
    <Opener f={f} dur={SCENES.claim3.dur}>
      <ClaimCard f={f} n={3} at={-14} y={y0} rows={FULL.free} hot={[C3.DO, C3.ENG, OFF, OFF, OFF]} size={C3.SIZE} nameW={170} likes={0} rc="q3" />
      <g opacity={0.5 + 0.5 * ramp(f, C3.NEXT, C3.NEXT + 12, EASE.inOut)}>
        <ClaimCard f={f} n={4} at={C3.TWO} y={y0 + hA + C3.GAP} rows={FULL.always} hot={[C3.REV, C3.ALW]} size={C3.SIZE} nameW={170} likes={0} rc="q4" />
      </g>
    </Opener>
  );
};

export const CUES_SAID: Record<'claim1' | 'claim2' | 'claim3', Cue[]> = {
  claim1: [{at: 0, kind: 'notify'}, {at: C1.PRESS[1], kind: 'tick'}, {at: C1.ACC[1], kind: 'tick'}],
  claim2: [{at: 0, kind: 'notify'}, {at: C2.BIKE[1], kind: 'tick'}, {at: C2.DIST[1], kind: 'tick'}],
  claim3: [{at: 0, kind: 'notify'}, {at: C3.TWO, kind: 'notify'}, {at: C3.ENG[1], kind: 'tick'}, {at: C3.ALW[1], kind: 'tick'}],
};
