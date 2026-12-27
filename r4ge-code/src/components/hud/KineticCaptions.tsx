import React from 'react';
import {COLORS, FONTS} from '../../brand/tokens';
import {EASE, pop, ramp} from '../../lib/anim';
import {SAFE_CX, SAFE_W, inkText, textWidth} from './metrics';

/**
 * Burned-in subtitles. Inter 900, uppercase, white with ink outline + soft shadow, highlight
 * words in R4GE red (optionally a touch bigger). Phrase-grouped: lines break at commas /
 * ellipses first, then by width (≤ maxChars, ≤ safe width); a sentence end or a long pause
 * starts a new "page" of ≤ 2 lines. Words pop in on their start frame (no idle motion) and the
 * page layout is fixed up-front, so nothing reflows while words appear.
 */
/** `color` overrides the highlight colour for this word (e.g. green for a correct instructional value). */
export type CaptionWord = {text: string; start: number; end: number; highlight?: boolean; color?: string};

type Line = {words: number[]; width: number};
type Page = {lines: Line[]; start: number; end: number; size: number};

const SENTENCE_END = /[.?!]["'’]?$/;
const PHRASE_END = /[,;:…]["'’]?$|[.?!]["'’]?$/;

const lineWidth = (ws: CaptionWord[], idx: number[], size: number, emph: number) => {
  let w = 0;
  idx.forEach((i, k) => {
    const s = ws[i].highlight ? size * emph : size;
    w += textWidth(ws[i].text.toUpperCase(), 'inter900', s, -0.01);
    if (k > 0) w += size * 0.26; // word gap
  });
  return w;
};
const chars = (ws: CaptionWord[], idx: number[]) => idx.reduce((a, i) => a + ws[i].text.length, 0) + Math.max(0, idx.length - 1);

/** Pure layout (exported for tests / scene timing). */
export const layoutCaptions = (
  words: CaptionWord[],
  {size = 68, maxChars = 20, maxWidth = SAFE_W - 40, emph = 1.08, pauseBreak = 14, linger = 18} = {},
): Page[] => {
  // 1. sentences -> phrases
  const sentences: number[][] = [];
  let cur: number[] = [];
  words.forEach((w, i) => {
    if (cur.length && w.start - words[i - 1].end > pauseBreak) {
      sentences.push(cur);
      cur = [];
    }
    cur.push(i);
    if (SENTENCE_END.test(w.text)) {
      sentences.push(cur);
      cur = [];
    }
  });
  if (cur.length) sentences.push(cur);

  const fits = (idx: number[]) => chars(words, idx) <= maxChars && lineWidth(words, idx, size, emph) <= maxWidth;

  const pages: Page[] = [];
  for (const sent of sentences) {
    // phrases
    const phrases: number[][] = [];
    let ph: number[] = [];
    for (const i of sent) {
      ph.push(i);
      if (PHRASE_END.test(words[i].text)) {
        phrases.push(ph);
        ph = [];
      }
    }
    if (ph.length) phrases.push(ph);
    // phrases -> lines (merge short phrases, wrap long ones with a balanced split)
    const lines: number[][] = [];
    for (const p of phrases) {
      const last = lines[lines.length - 1];
      if (last && fits([...last, ...p])) {
        lines[lines.length - 1] = [...last, ...p];
        continue;
      }
      if (fits(p)) {
        lines.push(p);
        continue;
      }
      // greedy wrap
      const wrapped: number[][] = [];
      let l: number[] = [];
      for (const i of p) {
        if (l.length && !fits([...l, i])) {
          wrapped.push(l);
          l = [];
        }
        l.push(i);
      }
      if (l.length) wrapped.push(l);
      if (wrapped.length === 2) {
        // balance: minimise the longer line
        let best = wrapped;
        let bestW = Math.max(...wrapped.map((x) => lineWidth(words, x, size, emph)));
        for (let k = 1; k < p.length; k++) {
          const a = p.slice(0, k);
          const b = p.slice(k);
          if (!fits(a) || !fits(b)) continue;
          const w = Math.max(lineWidth(words, a, size, emph), lineWidth(words, b, size, emph));
          if (w < bestW - 1) {
            best = [a, b];
            bestW = w;
          }
        }
        lines.push(...best);
      } else lines.push(...wrapped);
    }
    // lines -> pages of ≤ 2
    for (let k = 0; k < lines.length; k += 2) {
      const ls = lines.slice(k, k + 2);
      const all = ls.flat();
      let s = size;
      const widest = Math.max(...ls.map((x) => lineWidth(words, x, size, emph)));
      if (widest > maxWidth) s = (size * maxWidth) / widest;
      pages.push({
        lines: ls.map((x) => ({words: x, width: lineWidth(words, x, s, emph)})),
        start: words[all[0]].start,
        end: words[all[all.length - 1]].end + linger,
        size: s,
      });
    }
  }
  // a page ends when the next one starts
  for (let k = 0; k < pages.length - 1; k++) pages[k].end = Math.min(pages[k].end, pages[k + 1].start);
  return pages;
};

export const KineticCaptions: React.FC<{
  frame: number;
  words: CaptionWord[];
  /** vertical centre of the caption block (default 1330, inside the 1180–1480 band) */
  y?: number;
  size?: number;
  maxChars?: number;
  /** highlight scale (default 1.08) */
  emphasis?: number;
  highlightColor?: string;
  /** frames a page stays after its last word (default 18) */
  linger?: number;
}> = ({frame, words, y = 1330, size = 68, maxChars = 20, emphasis = 1.08, highlightColor = COLORS.red, linger}) => {
  const pages = layoutCaptions(words, {size, maxChars, emph: emphasis, linger});
  const page = pages.find((p) => frame >= p.start && frame < p.end);
  if (!page) return null;
  const fadeOut = 1 - ramp(frame, page.end - 3, page.end, EASE.in);
  const lh = page.size * 1.12;
  const blockH = lh * page.lines.length;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', pointerEvents: 'none', opacity: fadeOut}}>
      {page.lines.map((line, li) => (
        <div
          key={li}
          style={{
            position: 'absolute',
            left: SAFE_CX - line.width / 2 - 40,
            width: line.width + 80,
            top: y - blockH / 2 + li * lh,
            height: lh,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: page.size * 0.26,
            whiteSpace: 'nowrap',
          }}
        >
          {line.words.map((wi) => {
            const w = words[wi];
            const f = frame - w.start;
            const shown = f >= 0;
            const p = shown ? pop(f, 0, 11, 320, 0.45) : 0;
            const a = 0.55 + 0.45 * ramp(f, 0, 2); // visible on its start frame
            const hl = !!w.highlight;
            const fs = hl ? page.size * emphasis : page.size;
            return (
              <span
                key={wi}
                style={{
                  display: 'inline-block',
                  fontFamily: FONTS.body,
                  fontWeight: 900,
                  fontSize: fs,
                  lineHeight: 1,
                  letterSpacing: '-0.01em',
                  textTransform: 'uppercase',
                  color: hl ? w.color ?? highlightColor : COLORS.white,
                  ...inkText(page.size * 0.13),
                  textShadow: `0 ${page.size * 0.06}px 0 ${COLORS.ink}, 0 ${page.size * 0.1}px ${page.size * 0.35}px rgba(13,13,13,0.55)`,
                  opacity: shown ? a : 0,
                  transform: `translateY(${((1 - p) * page.size * 0.18).toFixed(2)}px) scale(${(0.86 + 0.14 * p).toFixed(4)})`,
                  transformOrigin: '50% 70%',
                }}
              >
                {w.text}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** Helper: build CaptionWords from a sentence with evenly spaced word timings. */
export const wordsFrom = (text: string, start: number, framesPerWord = 6, highlight: string[] = []): CaptionWord[] =>
  text
    .split(/\s+/)
    .filter(Boolean)
    .map((t, i) => ({
      text: t,
      start: start + i * framesPerWord,
      end: start + (i + 1) * framesPerWord,
      highlight: highlight.includes(t) || highlight.includes(t.replace(/[^A-Z0-9']/gi, '')),
    }));
