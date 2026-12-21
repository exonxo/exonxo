import {B, at, SCENES} from './timeline';
import {END3_BEATS, type EndCard3Beats} from '../../components/hud/ep03/EndCard3';

/**
 * Ep03 overlay timings in GLOBAL frames, derived from the timeline beats. Scenes, overlays and the
 * sound map all read from here, so a re-timed take moves picture and sound together.
 */
const beatAt = (s: keyof typeof B, name: string) => {
  const b = B[s][name];
  if (!b) throw new Error(`No beat ${s}.${name}`);
  return at(s, b.from);
};
const beatEnd = (s: keyof typeof B, name: string) => beatAt(s, name) + B[s][name].len;

/** Title band (OFF-ROADING 101 / SKILL BEFORE CC.) — local frame 0 = band drop. */
export const TITLE = {
  at: beatAt('hesitation', 'title'),
  hit: beatAt('hesitation', 'title') + 9,
  sub: beatAt('hesitation', 'title') + 21,
  out: beatEnd('hesitation', 'title') - 10,
};

/** End card (CONTROL BEFORE SPEED. → logo → handle). */
export const END_BEATS: EndCard3Beats = {...END3_BEATS, bAt: 12, outAt: 84, logoHit: 96, handleAt: 116};
export const END = {
  card: beatAt('trail', 'end'),
  snap: beatAt('trail', 'snap'),
  dur: B.trail.end.len,
};
export const END_LOGO = END.card + END_BEATS.logoHit;
export {beatAt, beatEnd, SCENES};
