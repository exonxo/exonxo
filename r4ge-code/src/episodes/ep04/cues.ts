import {B, at, SCENES} from './timeline';
import {END3_BEATS, type EndCard3Beats} from '../../components/hud/ep03/EndCard3';

/** Ep04 overlay timings in GLOBAL frames, derived from the timeline beats. */
export const beatAt = (s: keyof typeof B, name: string) => {
  const b = B[s][name];
  if (!b) throw new Error(`No beat ${s}.${name}`);
  return at(s, b.from);
};
export const beatEnd = (s: keyof typeof B, name: string) => beatAt(s, name) + B[s][name].len;

/** Title band: EMERGENCY / BRAKING / 101 (local frame 0 = band drop). */
export const TITLE = {
  at: beatAt('reality', 'title') - 4,
  hit: beatAt('reality', 'title') + 5,
  sub: beatAt('reality', 'title') + 15,
  out: beatEnd('reality', 'title') - 8,
};
export const END_BEATS: EndCard3Beats = {...END3_BEATS, bAt: 10, outAt: 52, logoHit: 62, handleAt: 76};
export const END = {card: beatAt('practice', 'end'), snap: beatAt('practice', 'freeze'), dur: B.practice.end.len};
export const END_LOGO = END.card + END_BEATS.logoHit;
export {SCENES};
