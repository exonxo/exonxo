import type {CaptionWord} from '../../components/hud/KineticCaptions';
import {CARD_FROM, VO_LINES, VO_TIMINGS, voStart} from './timeline';

/** Ep12 burned-in captions, word-synced from the aligned voice. They stop where the still summary cards come in; the second card carries the last line itself. */
export const CAPTION_WORDS: CaptionWord[] = VO_LINES.flatMap((l) => {
  const t = VO_TIMINGS[l.id];
  const s0 = voStart(l.id);
  const hl = new Set(l.highlight);
  return t.words.map((w) => ({text: w.text, start: s0 + Math.round(w.startSec * 30), end: s0 + Math.round(w.endSec * 30), highlight: hl.has(w.text)})).filter((w) => w.start < CARD_FROM);
});
