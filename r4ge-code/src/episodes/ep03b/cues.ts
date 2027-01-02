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
  out: beatEnd('hesitation', 'title') - 8,
};

/** End card (CONTROL BEFORE SPEED. → logo → handle). */
export const END_BEATS: EndCard3Beats = {...END3_BEATS, bAt: 10, outAt: 58, logoHit: 68, handleAt: 84};
export const END = {
  card: beatAt('trail', 'end'),
  snap: beatAt('trail', 'snap'),
  dur: B.trail.end.len,
};
/** Cold-open teaser (the tip-over) and the rewind into the story. */
export const TEASER = {at: 0, tip: 14, rewind: beatAt('hesitation', 'open') - 6, open: beatAt('hesitation', 'open')};
/** The Creator's walking-pace tip-over in the story (the thud lands here): the groove stops dead. */
export const TIP = beatAt('hesitation', 'uturn') + 26;
export const END_LOGO = END.card + END_BEATS.logoHit;
export {beatAt, beatEnd, SCENES};
