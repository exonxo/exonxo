import type {CaptionWord} from '../../components/hud/KineticCaptions';
import {VO_LINES, VO_TIMINGS, voStart} from './timeline';

/** Ep07 burned-in captions, word-synced from the aligned voices. */
/** the censored words never appear in print either */
export const PRINT: Record<string, string> = {"GOD'S": "[BEEP]'S", IDIOT: '[BEEP]'};
/** the name card prints "FIRST GROUP RIDE" itself, on the word: those three words are left out of the captions below */
/** all three shout the same two words: one caption is enough (the picture carries it) */
const SILENT = new Set(['e7_x02_shut', 'e7_x03_shut', 'e7_x01_shut']);
export const CAPTION_WORDS: CaptionWord[] = VO_LINES.filter((l) => !SILENT.has(l.id)).flatMap((l) => {
  const t = VO_TIMINGS[l.id];
  const s0 = voStart(l.id);
  const hl = new Set(l.highlight);
  return t.words.filter((w) => !(l.id === 'e7_r05_intro' && ['FIRST', 'GROUP', 'RIDE.'].includes(w.text))).map((w) => ({
    text: PRINT[w.text] ?? w.text,
    start: s0 + Math.round(w.startSec * 30),
    end: s0 + Math.round(w.endSec * 30),
    highlight: hl.has(w.text),
  }));
});
