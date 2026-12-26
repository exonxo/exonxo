import {B, SCENES, at} from './timeline';

/** Ep05 overlay timings in GLOBAL frames, derived from the timeline beats. */
export const beatAt = (s: keyof typeof B, name: string) => { const b = B[s][name]; if (!b) throw new Error(`No beat ${s}.${name}`); return at(s, b.from); };
export const beatEnd = (s: keyof typeof B, name: string) => beatAt(s, name) + B[s][name].len;
export const TITLE = {at: beatAt('why', 'title') - 4, hit: beatAt('why', 'title') + 5, out: beatEnd('why', 'title') - 7};
export const END = {card: beatAt('teaser', 'end') + 2, dur: B.teaser.end.len};
export const END_HIT = END.card + 14;
export const END_LOGO = END.card + 50;
export {SCENES};
