import type {CaptionWord} from '../../components/hud/KineticCaptions';
import {COLORS} from '../../brand/tokens';
import {VO_LINES, VO_TIMINGS, voStart, voWordOf} from './timeline';

/**
 * Word-level captions in global frames, synced from the aligned VO timings.
 * Red = key instruction words (`highlight`), green = correct instructional values (`green`).
 */
/** Words already on screen as outro text are not captioned twice (inclusive word-index ranges):
 *  SEND … PLAZA = the share CTA, JOIN … BIO = the end card's "JOIN US. / LINK IN BIO". */
const SKIP: Record<string, [number, number][]> = {e1_s8_outro: [[3, 15], [23, 27]]};

/** Captions of these lines must be gone by this word (the caption block lingers 18 f after its last
 *  word): the outro's "WANT A CREW…" clears as the logo lands on "JOIN". */
const LINGER = 18;
const CLEAR_BY: Record<string, string> = {e1_s8_outro: 'JOIN'};

export const CAPTION_WORDS: CaptionWord[] = VO_LINES.flatMap((l) => {
  const t = VO_TIMINGS[l.id];
  const skip = SKIP[l.id];
  const s0 = voStart(l.id);
  const hl = new Set(l.highlight);
  const gr = new Set((l as {green?: string[]}).green ?? []);
  const clearBy = CLEAR_BY[l.id] ? voWordOf(l.id, CLEAR_BY[l.id]) : Infinity;
  return t.words.filter((_, i) => !skip || skip.every(([a, b]) => i < a || i > b)).map((w) => ({
    text: w.text,
    start: s0 + Math.round(w.startSec * 30),
    end: Math.max(s0 + Math.round(w.startSec * 30), Math.min(s0 + Math.round(w.endSec * 30), clearBy - LINGER)),
    highlight: hl.has(w.text) || gr.has(w.text),
    color: gr.has(w.text) ? COLORS.green : undefined,
  }));
});
