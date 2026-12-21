import {INTRO_SLAM, STAMP_DELAY, TITLE_SLAM, TOAST_STATUS_DELAY} from '../../components/hud/ep02';
import type {EndCardBeats} from '../../components/hud/ep02';
import {B, EP02_DURATION, SCENES, at, voStart, VO_TIMINGS} from './timeline';

/**
 * Ep02 overlay + gag timings in GLOBAL frames, derived from the timeline beats. Scenes, overlays and
 * the sound map all read from here, so a re-timed take moves picture and sound together.
 */
export type CrewKey = 'LATIF' | 'CHAPRII' | 'CREATOR' | 'PLAN' | 'NOMAD';

const beat = (s: keyof typeof B, name: string) => {
  const b = B[s][name] ?? B[s][`e2_${name}`];
  if (!b) throw new Error(`No beat ${s}.${name}`);
  return b;
};
const beatAt = (s: keyof typeof B, name: string) => at(s, beat(s, name).from);
const beatEnd = (s: keyof typeof B, name: string) => at(s, beat(s, name).from + beat(s, name).len);

/** Frame the censor beep lands (the [BEEP] caption word that follows a Bengali take). */
export const beepAt = (id: string) => {
  const w = VO_TIMINGS[id].words.find((x) => x.text.startsWith('[BEEP]'));
  if (!w) throw new Error(`No [BEEP] in ${id}`);
  return voStart(id) + Math.round(w.startSec * 30);
};

/** Intro card windows: `at` = slab wipes in (the scene underneath freezes + goes B&W), name slams at at+INTRO_SLAM. */
const card = (a: number, len: number) => ({at: a, out: a + len, slam: a + INTRO_SLAM});
export const CARDS: Record<CrewKey, {at: number; out: number; slam: number}> = {
  LATIF: card(beatEnd('latif', 'arrive'), 62),
  CHAPRII: card(beatEnd('chaprii', 'rev'), 62),
  CREATOR: card(beatAt('creator', 'arrive') + 2, 58),
  PLAN: card(beatAt('fix', 'kit'), 58),
  NOMAD: card(beatAt('nomad', 'card'), 34), // short: Plan's Bengali reaction is the payoff
};

const titleAt = beatAt('plan', 'title');
export const TITLE = {at: titleAt, slam: titleAt + TITLE_SLAM, out: SCENES.latif.from + 2};

/** Itinerary toasts: status word slams at `hit`. */
const toast = (hit: number, len: number) => ({at: hit - TOAST_STATUS_DELAY, hit, out: hit - TOAST_STATUS_DELAY + len});
export const TOASTS = {
  delayed: toast(beatAt('latif', 'stamp') + 2, 28), // gone before the Chaprii card
  extended: toast(beatAt('nomad', 'stamp') + 2, 30),
};

/** Scene 1 itinerary on the clipboard (full) — first strike/stamp happens in the toast instead. */
export const ITIN = {enter: at('plan', 2), out: beatAt('plan', 'title') + 2, stampDelay: STAMP_DELAY};

/** Latif's clock: watch check, then the big clock jumps. */
const skip = beatAt('latif', 'skip');
export const CLOCK = {
  watch: beatAt('latif', 'watch'),
  keys: [
    {at: skip, time: '6:20'},
    {at: skip + 9, time: '6:35'},
    {at: skip + 18, time: '6:45'},
  ],
  out: beatEnd('latif', 'skip'),
};
export const BANNER = {at: beatAt('latif', 'banner'), out: beatAt('latif', 'asleep') - 1};

/** Content Creator: shutter beats of the photo montage (under "Seven photo shoots…"). */
const mont = beatAt('creator', 'montage');
export const MONTAGE = [0, 15, 30, 45, 60, 75, 90].map((d) => mont + d);
export const LATER = {at: beatAt('creator', 'later'), phone: beatAt('creator', 'chat'), send: beatAt('creator', 'chat') + 6, end: beatEnd('creator', 'chat')};

/** Nicotine Nomad: the strongest beat. */
export const NOMAD_BEAT = {
  click: beatAt('nomad', 'click') + 3, // lighter click; music cuts here
  turn: beatAt('nomad', 'click') + 12, // heads start turning, slowly (20 f)
  lapse: beatAt('nomad', 'lapse'),
};

/** Dhaba ending. */
export const END = {
  laugh: beatAt('dhaba', 'laugh'), // freeze on everyone laughing + end card page A
  card: beatAt('dhaba', 'laugh') + 12, // the laugh plays clean for 12 f, then the end card fades in over the freeze
};
const endDur = EP02_DURATION - END.card;
export const END_DUR = endDur;
export const END_BEATS: EndCardBeats = {bAt: 26, cAt: 34, outAt: 52, logoHit: 57, handleAt: 64};
if (END_BEATS.handleAt + 30 > endDur) throw new Error(`Ep02 end card too short: ${endDur} f`);
