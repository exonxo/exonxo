import type {CaptionWord} from '../../components/hud/KineticCaptions';
import {COLORS} from '../../brand/tokens';
import {VO_LINES, VO_TIMINGS, voStart} from './timeline';

/**
 * Word-level captions in global frames, synced from the aligned VO timings.
 * Red = key instruction words (`highlight`), green = correct instructional values (`green`).
 */
/** Words already on screen as the outro CTA ("SEND THIS TO THAT ONE GUY.") are not captioned twice. */
const SKIP: Record<string, [number, number]> = {e1_s8_outro: [3, 16]}; // NOW … PLAZA: shown as the on-screen CTA, keeps the end card clean

export const CAPTION_WORDS: CaptionWord[] = VO_LINES.flatMap((l) => {
  const t = VO_TIMINGS[l.id];
  const skip = SKIP[l.id];
  const s0 = voStart(l.id);
  const hl = new Set(l.highlight);
  const gr = new Set((l as {green?: string[]}).green ?? []);
  return t.words.filter((_, i) => !skip || i < skip[0] || i > skip[1]).map((w) => ({
    text: w.text,
    start: s0 + Math.round(w.startSec * 30),
    end: s0 + Math.round(w.endSec * 30),
    highlight: hl.has(w.text) || gr.has(w.text),
    color: gr.has(w.text) ? COLORS.green : undefined,
  }));
});
