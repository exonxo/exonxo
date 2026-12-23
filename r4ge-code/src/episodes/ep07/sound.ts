import {sfx, type MusicCue, type SfxCue, type VoCue} from '../../audio/AudioManager';
import {OUTRO as END} from '../../components/hud/series';
import {COUNT_F, FIRST, accordionClock, gapM} from './group';
import {FIX_AT, ROLL} from './scenes/Stand';
import {RULES} from './scenes/Ride';
import {B, EP07_DURATION, SCENES, VO_LINES, VO_TIMINGS, at, voStart} from './timeline';

/**
 * Ep07 sound map. Voice first; the comedy is in the pauses, so the music is CUT (not faded) for the helmet stares and
 * before both punchlines. `ep07_engine.wav` holds six different engines driven by the same model that moves the bikes.
 * Music: the light acoustic-guitar groove from Ep03 (original, 115 BPM). No laughter, no boings.
 */
export const VO: VoCue[] = VO_LINES.map((l) => ({id: l.id, from: voStart(l.id), src: `audio/vo/fx/${l.id}.wav`, durationInFrames: VO_TIMINGS[l.id].durationFrames + 2, volume: l.id.startsWith('e7_x0') ? 0.88 : 1}));
const BAR = (4 * 60 * 30) / 115;
const beat2 = BAR / 2; // the file starts with a two-beat pickup
const M = (from: number, to: number, bar: number, fadeIn: number, fadeOut: number, volume: number): MusicCue => ({from: Math.round(from), to: Math.round(to), src: 'audio/music/ep03_groove.wav', volume, offset: Math.round(beat2 + bar * BAR), fadeIn, fadeOut, duck: 0.3});
const amb = (src: string, from: number, to: number, volume: number): MusicCue => ({from, to, src: `audio/sfx/${src}.wav`, volume, kind: 'ambience', loop: true, fadeIn: 3, fadeOut: 5});
const b = (s: keyof typeof SCENES, n: string) => at(s, B[s][n].from);
const TURN = b('volunteer', 'turn');
const FREEZE = b('dropped', 'freeze');
const QUIET = b('apology', 'quiet');
const PAUSE = b('redemption', 'pause');
const LOGO = SCENES.outro.from + END.LOGO;
export const MUSIC: MusicCue[] = [
  amb('morning_ambience', 0, SCENES.dropped.from, 0.4),
  amb('outdoor_ambience_loop', SCENES.dropped.from, FREEZE, 0.12),
  amb('dhaba_ambience', SCENES.excuses.from, SCENES.accordion.from, 0.42),
  amb('dhaba_ambience', SCENES.apology.from, SCENES.rules.from, 0.38),
  amb('outdoor_ambience_loop', SCENES.rules.from, SCENES.outro.from, 0.11),
  {from: 0, to: SCENES.outro.from, src: 'audio/sfx/ep07_engine.wav', volume: 0.34, kind: 'ambience', duck: 0.36},
  M(0, TURN, 0, 0, 1, 0.4), // cut dead: every helmet turns
  M(SCENES.dropped.from, FREEZE, 8, 4, 1, 0.24),
  M(SCENES.accordion.from + B.accordion.rewind.len, SCENES.accordion.from + SCENES.accordion.dur, 16, 6, 10, 0.26),
  M(SCENES.apology.from, QUIET, 4, 8, 1, 0.24), // out before "Remember the group part?"
  M(SCENES.fix.from, b('fix', 'e7_r03_why') - 3, 24, 2, 1, 0.31),
  M(SCENES.rules.from, SCENES.redemption.from, 32, 4, 10, 0.31),
  M(SCENES.redemption.from, PAUSE + 4, 40, 8, 2, 0.36), // out for the question
];
/** one tick each time the gap grows by a metre */
const ticks: SfxCue[] = [];
{
  let last = Math.round(gapM(FIRST, 'CHAPRII', 'HUNTER', accordionClock(COUNT_F)));
  for (let f = COUNT_F; f <= COUNT_F + 120; f++) { const g = Math.round(gapM(FIRST, 'CHAPRII', 'HUNTER', accordionClock(f))); if (g > last) { ticks.push(sfx('ep07_tick', at('accordion', f), 0.13)); last = g; } }
}
const R = (f: number) => at('rules', f);
export const SFX_CUES: SfxCue[] = [
  sfx('music_stop', TURN, 0.34),
  sfx('timer_tick', b('volunteer', 'watch') + 3, 0.4), sfx('timer_tick', b('volunteer', 'watch') + 13, 0.4),
  sfx('deep_hit', FREEZE, 0.6, {duration: 48, fadeOut: 14}),
  sfx('tea_clink', SCENES.excuses.from + 6, 0.32),
  sfx('ep07_rec', b('excuses', 'camera') + 6, 0.34),
  sfx('ep07_rewind', SCENES.accordion.from, 0.4),
  ...ticks,
  sfx('tea_clink', SCENES.apology.from + 4, 0.26), sfx('tea_clink', QUIET + 6, 0.3),
  ...(['HUNTER', 'PLAN', 'CHAPRII', 'LATIF', 'CREATOR'] as const).map((who) => sfx('ep07_slot', at('fix', FIX_AT[who] + ROLL), 0.42)),
  sfx('soft_chime', R(4), 0.16), sfx('soft_chime', R(RULES.R2 + 2), 0.14), sfx('soft_chime', R(RULES.R3 + 2), 0.14), sfx('soft_chime', R(RULES.R4 + 2), 0.16),
  ...[5, 35, 65].map((f) => sfx('timer_tick', R(RULES.TWO + f), 0.2)),
  sfx('r4ge_sting', LOGO, 0.55),
  sfx('ui_tick', SCENES.outro.from + END.LINK, 0.36),
];
void EP07_DURATION;
