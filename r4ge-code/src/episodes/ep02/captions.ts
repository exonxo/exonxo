import type {CaptionWord} from '../../components/hud/KineticCaptions';
import {POST} from '../../brand/tokens';
import {VO_LINES, VO_TIMINGS, voEnd, voStart} from './timeline';

/**
 * Ep02 burned-in captions, word-synced from the aligned VO.
 * - Bengali lines show the romanised caption (Inter caps) plus an English translation strip
 *   (`TRANSLATIONS`) for the length of the line.
 * - The censored word is never spoken or spelt: the "[BEEP]" token renders as a grawlix in red,
 *   timed to the beep that follows the take.
 * - The five overlapping "Done!" takes get ONE caption word (from the first take).
 */
export const GRAWLIX = '#@%&!';
const SKIP_LINES = new Set(['e2_g01_done_chaprii', 'e2_g01_done_creator', 'e2_g01_done_nomad', 'e2_g01_done_latif']);

export const CAPTION_WORDS: CaptionWord[] = VO_LINES.filter((l) => !SKIP_LINES.has(l.id)).flatMap((l) => {
  const t = VO_TIMINGS[l.id];
  const s0 = voStart(l.id);
  const hl = new Set(l.highlight);
  return t.words.map((w) => {
    const beep = w.text.startsWith('[BEEP]');
    return {
      text: beep ? GRAWLIX : w.text,
      start: s0 + Math.round(w.startSec * 30),
      end: s0 + Math.round(w.endSec * 30),
      highlight: beep || hl.has(w.text),
      color: beep ? POST.red : undefined,
    };
  });
});

export type Translation = {id: string; text: string; from: number; to: number};
export const TRANSLATIONS: Translation[] = VO_LINES.filter((l) => 'translation' in l && (l as {translation?: string}).translation).map((l) => ({
  id: l.id,
  text: (l as {translation: string}).translation,
  from: voStart(l.id),
  to: voEnd(l.id) + 18,
}));
