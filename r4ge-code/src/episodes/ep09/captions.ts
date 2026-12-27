import type {CaptionWord} from '../../components/hud/KineticCaptions';
import {VO_LINES, VO_TIMINGS, voStart} from './timeline';

/** Ep09 burned-in captions, word-synced from the aligned voices. The censored word never appears in print either. */
export const PRINT: Record<string, string> = {IDIOTS: '[BEEP]'};
/** her text is on the phone, lighting up word by word: no second copy of it below */
const ON_SCREEN = new Set(['e9_h01_join']);
export const CAPTION_WORDS: CaptionWord[] = VO_LINES.filter((l) => !ON_SCREEN.has(l.id)).flatMap((l) => {
  const t = VO_TIMINGS[l.id];
  const s0 = voStart(l.id);
  const hl = new Set(l.highlight);
  return t.words.map((w) => ({text: PRINT[w.text] ?? w.text, start: s0 + Math.round(w.startSec * 30), end: s0 + Math.round(w.endSec * 30), highlight: hl.has(w.text)}));
});
