import type {CaptionWord} from '../../components/hud/KineticCaptions';
import {VO_LINES, VO_TIMINGS, voStart} from './timeline';

/** Burned-in captions, word by word from the aligned voices. */
export const CAPTION_WORDS: CaptionWord[] = VO_LINES.flatMap((l) => {
  const hl = new Set(l.highlight);
  return VO_TIMINGS[l.id].words.map((w) => ({text: w.text, start: voStart(l.id) + Math.round(w.startSec * 30), end: voStart(l.id) + Math.round(w.endSec * 30), highlight: hl.has(w.text)}));
});
