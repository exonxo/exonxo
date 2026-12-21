import {sfx, type MusicCue, type SfxCue, type VoCue} from '../../audio/AudioManager';
import {BANNER, beepAt, CARDS, CLOCK, END, END_BEATS, LATER, MONTAGE, NOMAD_BEAT, TITLE, TOASTS} from './cues';
import {at, B, EP02_DURATION, SCENES, VO_LINES, VO_TIMINGS, voStart, voWordOf} from './timeline';

/**
 * Episode 02 sound map. Brief: VO first; one playful hip-hop groove (ep02_groove, 110 BPM) that
 * STOPS for the gags — every intro card is a freeze, so the groove drops out under the rider's
 * sting and comes back on the grid; the lighter click kills the music for a real silence; the
 * "THREE MONTHS LATER" chat plays on crickets. Bengali swears are covered by a beep (never spoken).
 * `at` on an SFX cue = frame where the sound's designed PEAK lands.
 *
 * bgm=false (the version for adding trending audio in Instagram): music AND the five character
 * stings are dropped, so the Chaprii card is an open gap for the "I am a chapri" audio.
 */
export const VO: VoCue[] = VO_LINES.map((l) => ({
  id: l.id,
  from: voStart(l.id),
  src: `audio/vo/${l.id}.wav`,
  durationInFrames: VO_TIMINGS[l.id].durationFrames + 2,
  volume: l.id.startsWith('e2_g01_done') ? 0.8 : 1,
}));

// ── Music: one groove, cut into windows that keep its bar grid (offset = frames since G0) ──────
const GROOVE = 'audio/music/ep02_groove.wav';
const DOWNBEAT_F = 32.73; // first downbeat in the file (after a 2-beat pickup)
const BAR_F = 65.4545;
/** The groove's first downbeat lands on the title slam. */
const G0 = Math.round(TITLE.slam - DOWNBEAT_F);
/** First bar line of the groove at or after global frame f. */
const nextBar = (f: number) => G0 + DOWNBEAT_F + Math.ceil((f - G0 - DOWNBEAT_F) / BAR_F) * BAR_F;
const groove = (from: number, to: number, vol = 0.5, fadeIn = 4, fadeOut = 6): MusicCue => ({
  from: Math.round(from),
  to: Math.round(to),
  src: GROOVE,
  volume: vol,
  offset: Math.round(from) - G0,
  fadeIn,
  fadeOut,
});
const stingAt = (k: keyof typeof CARDS) => CARDS[k].at;
/** Back in on the first bar line after a card. */
const after = (k: keyof typeof CARDS) => nextBar(CARDS[k].out - 10);

const resolveFrom = Math.round(END.card + END_BEATS.logoHit - 130.91); // resolve chord (130.9 f into the file) lands on the logo hit
const RESOLVE_OFFSET = 0;
export const MUSIC: MusicCue[] = [
  // ambience beds (survive bgm=false)
  {from: 0, to: at('latif', B.latif.asleep.from), src: 'audio/sfx/morning_ambience.wav', volume: 0.32, kind: 'ambience', loop: true, fadeOut: 3},
  {from: at('latif', B.latif.skip.from), to: SCENES.chaprii.from, src: 'audio/sfx/morning_ambience.wav', volume: 0.28, kind: 'ambience', loop: true, offset: 120, fadeIn: 4, fadeOut: 4},
  {from: SCENES.creator.from, to: LATER.at, src: 'audio/sfx/morning_ambience.wav', volume: 0.26, kind: 'ambience', loop: true, offset: 240, fadeIn: 4, fadeOut: 6},
  {from: SCENES.fix.from, to: SCENES.nomad.from, src: 'audio/sfx/morning_ambience.wav', volume: 0.24, kind: 'ambience', loop: true, offset: 60, fadeIn: 4, fadeOut: 4},
  {from: SCENES.nomad.from, to: SCENES.dhaba.from, src: 'audio/sfx/rest_area_ambience.wav', volume: 0.3, kind: 'ambience', loop: true, fadeIn: 4, fadeOut: 4},
  {from: SCENES.dhaba.from, to: EP02_DURATION, src: 'audio/sfx/dhaba_ambience.wav', volume: 0.3, kind: 'ambience', loop: true, fadeIn: 4, fadeOut: 20},

  // groove windows
  groove(G0, stingAt('LATIF'), 0.5, 0, 4),
  groove(after('LATIF'), stingAt('CHAPRII'), 0.5, 6, 4),
  groove(after('CHAPRII'), stingAt('CREATOR'), 0.5, 6, 4),
  groove(after('CREATOR'), LATER.at, 0.5, 6, 6),
  groove(nextBar(SCENES.fix.from - 8), stingAt('PLAN'), 0.5, 4, 4),
  groove(after('PLAN'), NOMAD_BEAT.click, 0.5, 6, 1), // hard stop on the lighter click
  groove(nextBar(NOMAD_BEAT.lapse - 30), at('dhaba', B.dhaba.look.from), 0.48, 8, 3), // record-scratch stop when everyone looks at Latif
  // warm ending: in on the dominant under the laugh, resolves on the logo
  {from: Math.max(END.laugh, resolveFrom), to: EP02_DURATION, src: 'audio/music/ep02_resolve.wav', volume: 0.55, offset: Math.max(0, END.laugh - resolveFrom) + RESOLVE_OFFSET, fadeIn: 4, fadeOut: 10},
];

// ── Character stings (dropped with bgm=false) ────────────────────────────────────────────────
export const STINGS: SfxCue[] = [
  sfx('sting_latif', stingAt('LATIF'), 0.55),
  sfx('sting_chaprii', stingAt('CHAPRII'), 0.6),
  sfx('sting_creator', stingAt('CREATOR'), 0.75),
  sfx('sting_plan', stingAt('PLAN'), 0.55),
  // the Nomad's card is SILENT (the silence after the lighter is the joke); his sting plays under "Last one, bhai."
  sfx('sting_nomad', voStart('e2_n01_lastone') - 4, 0.4),
];

const P = (s: keyof typeof B, name: string, d = 0) => {
  const b = B[s][name] ?? B[s][`e2_${name}`];
  if (!b) throw new Error(`No beat ${s}.${name}`);
  return at(s, b.from + d);
};

export const SFX_CUES: SfxCue[] = [
  // ── 1. the perfect plan ─────────────────────────────────
  sfx('ui_tick', P('plan', 'c01_plan', 4), 0.3), // pen tick on the itinerary
  sfx('whoosh_short', TITLE.at + 2, 0.3),
  sfx('bass_impact', TITLE.slam, 0.45),
  // ── 2. the Late Latif ───────────────────────────────────
  sfx('ui_tick', CLOCK.watch + 4, 0.4), // watch check
  sfx('notification_ping', BANNER.at + 2, 0.5),
  sfx('alarm_clock', P('latif', 'asleep', 2), 0.3, {duration: B.latif.asleep.len - 2, fadeOut: 3}),
  sfx('clock_tick_loop', CLOCK.keys[0].at, 0.45, {duration: CLOCK.out - CLOCK.keys[0].at, loop: true}),
  ...CLOCK.keys.map((k) => sfx('whoosh_short', k.at, 0.22)),
  sfx('motorcycle_arrival', CARDS.LATIF.at - 2, 0.5, {duration: 120, fadeOut: 12}), // stops just before the freeze
  sfx('dry_percussion_hit', CARDS.LATIF.slam, 0.35),
  sfx('whoosh_short', P('latif', 'turn', 4), 0.28), // everyone turns
  sfx('schedule_error', TOASTS.delayed.at + 1, 0.35),
  sfx('rubber_stamp', TOASTS.delayed.hit, 0.55),
  // ── 3. the Chaprii ──────────────────────────────────────
  sfx('engine_group_ambience', SCENES.chaprii.from, 0.3, {duration: B.chaprii.stop.from + 4, loop: true, fadeOut: 6}),
  sfx('engine_rev_r15', P('chaprii', 'rev', 2), 0.55),
  sfx('engine_rev_r15', P('chaprii', 'rev', 18), 0.45, {duration: 22, fadeOut: 6}),
  sfx('engine_rev_r15', P('chaprii', 'rev', 36), 0.5, {duration: 20, fadeOut: 4}),
  sfx('dry_percussion_hit', CARDS.CHAPRII.slam, 0.35),
  sfx('engine_rev_r15', voWordOf('e2_c04_motogp', 'MOTOGP') - 2, 0.3, {duration: 24, fadeOut: 8}),
  sfx('whoosh_short', P('chaprii', 'stop', 2), 0.3),
  sfx('censor_beep_short', beepAt('e2_p02_matha'), 0.3),
  sfx('bass_pluck_comedic', P('chaprii', 'nod', 1), 0.4),
  sfx('contract_cancel', voWordOf('e2_c05_terminated', 'TERMINATED') + 10, 0.5),
  // ── 4. the Content Creator ──────────────────────────────
  sfx('dry_percussion_hit', CARDS.CREATOR.slam, 0.3),
  sfx('tripod_open', voWordOf('e2_c06_ladakh', 'LADAKH'), 0.4),
  sfx('camera_timer_beeps', MONTAGE[0], 0.32),
  ...MONTAGE.map((f, i) => sfx('camera_shutter', f, i === 0 ? 0.6 : 0.4)),
  sfx('whoosh_long', LATER.at + 2, 0.25),
  sfx('notification_ping', LATER.send, 0.4),
  sfx('crickets', LATER.send + 2, 0.5, {duration: LATER.end - LATER.send, loop: true, fadeOut: 4}),
  // ── 5. the Man With a Plan ──────────────────────────────
  sfx('toolkit_open', P('fix', 'kit', 6), 0.45),
  sfx('dry_percussion_hit', CARDS.PLAN.slam, 0.3),
  sfx('ratchet_clicks', P('fix', 'fix'), 0.45),
  sfx('censor_beep_short', P('fix', 'fix', 4), 0.12), // the scolding callback flash (faint)
  // ── 6. the Nicotine Nomad ───────────────────────────────
  sfx('water_bottle_open', P('nomad', 'water', 0), 0.4),
  sfx('water_bottle_open', P('nomad', 'water', 6), 0.3),
  sfx('lighter_click', NOMAD_BEAT.click, 0.8),
  sfx('dry_percussion_hit', CARDS.NOMAD.slam, 0.3),
  sfx('censor_beep_short', beepAt('e2_p03_abar'), 0.3),
  sfx('collective_sigh', voStart('e2_n01_lastone') + VO_TIMINGS.e2_n01_lastone.durationFrames + 2, 0.35),
  sfx('whoosh_long', NOMAD_BEAT.lapse, 0.25),
  sfx('clock_tick_loop', NOMAD_BEAT.lapse, 0.4, {duration: B.nomad.lapse.len + 30, loop: true, fadeOut: 8}),
  sfx('schedule_error', TOASTS.extended.at + 1, 0.35),
  sfx('rubber_stamp', TOASTS.extended.hit, 0.55),
  // ── 7. same time next Sunday? ───────────────────────────
  sfx('tea_clink', P('dhaba', 'settle', 4), 0.35),
  sfx('paper_rip', P('dhaba', 'putaway', 2), 0.3), // itinerary folded away
  sfx('record_scratch', P('dhaba', 'look', 0), 0.4), // everyone looks at Latif
  sfx('group_laugh', END.laugh, 0.5),
  sfx('sitcom_laugh', END.laugh + 4, 0.14, {duration: 60, fadeOut: 20}),
  sfx('r4ge_impact', END.card + END_BEATS.logoHit, 0.35),
];

export const sfxFor = (bgm: boolean): SfxCue[] => (bgm ? [...STINGS, ...SFX_CUES] : SFX_CUES);
