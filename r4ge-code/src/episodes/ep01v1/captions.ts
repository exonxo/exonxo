import type {CaptionWord} from '../../components/hud/KineticCaptions';
import {VO_LINES, VO_TIMINGS, voStart} from './timeline';

/** Lines whose words are already on screen as kinetic type (outro) get no caption. */
const NO_CAPTION = new Set(['14_send']);

/** Word-level captions in global frames, synced from the aligned VO timings. */
export const CAPTION_WORDS: CaptionWord[] = VO_LINES.filter((l) => !NO_CAPTION.has(l.id)).flatMap((l) => {
  const t = VO_TIMINGS[l.id];
  const s0 = voStart(l.id);
  const hl = new Set(l.highlight);
  return t.words.map((w) => ({
    text: w.text,
    start: s0 + Math.round(w.startSec * 30),
    end: s0 + Math.round(w.endSec * 30),
    highlight: hl.has(w.text),
  }));
});
