import type {CaptionWord} from '../../components/hud/KineticCaptions';
import {VO_LINES, VO_TIMINGS, voStart} from './timeline';

/** Ep08 burned-in captions, word-synced from the aligned voices. The censored words never appear in print either. */
export const PRINT: Record<string, string> = {HELL: '[BEEP]', 'IDIOT.': '[BEEP].', BLOODY: '[BEEP]'};
export const CAPTION_WORDS: CaptionWord[] = VO_LINES.flatMap((l) => {
  const t = VO_TIMINGS[l.id];
  const s0 = voStart(l.id);
  const hl = new Set(l.highlight);
  return t.words.map((w) => ({text: PRINT[w.text] ?? w.text, start: s0 + Math.round(w.startSec * 30), end: s0 + Math.round(w.endSec * 30), highlight: hl.has(w.text)}));
});
