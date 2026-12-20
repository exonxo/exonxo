import {sfx, type MusicCue, type SfxCue, type VoCue} from '../../audio/AudioManager';
import {OUTRO_LOGO_HIT} from '../../components/hud/R4GEOutro';
import {S1} from './scenes/S1Hook';
import {S2} from './scenes/S2Reality';
import {S3} from './scenes/S3Space';
import {S4} from './scenes/S4Furious';
import {S5} from './scenes/S5Aura';
import {S6} from './scenes/S6Signature';
import {at, SCENES, VO_LINES, VO_TIMINGS, voStart} from './timeline';

/**
 * Episode 01 sound map. Every cue is pinned to a scene beat (S1..S6 constants),
 * so retiming a scene moves its sound with it. `at` = frame where the sound's
 * PEAK lands (AudioManager compensates each file's internal peak offset).
 * Rule of thumb from the brief: every sound supports an action or punchline;
 * silence is a tool (freeze, Captain's stare, bubble pop).
 */
const A = at;

export const VO: VoCue[] = VO_LINES.map((l) => ({
  id: l.id,
  from: voStart(l.id),
  src: `audio/vo/${l.id}.wav`,
  durationInFrames: VO_TIMINGS[l.id].durationFrames + 2,
  volume: 1,
}));

export const SFX_CUES: SfxCue[] = [
  // ── S1 hook ──────────────────────────────────────────────
  sfx('engine_group_ambience', 0, 0.45, {duration: S1.freeze, loop: true, fadeOut: 2}),
  sfx('engine_rev', A('hook', S1.rev), 0.55),
  sfx('riser_cinematic', A('hook', S1.freeze), 0.4),
  sfx('record_scratch', A('hook', S1.freeze), 0.6),
  sfx('camera_shutter', A('hook', S1.freeze + 1), 0.55),
  sfx('bass_impact', A('hook', S1.headline), 0.7),
  // ── S2 expectation vs reality ───────────────────────────
  sfx('crowd_cheer', A('reality', 8), 0.4, {duration: S2.scratch - 6, fadeOut: 6}),
  sfx('record_scratch', A('reality', S2.scratch), 0.65),
  sfx('whoosh_short', A('reality', S2.closeUp), 0.3),
  sfx('tea_clink', A('reality', S2.clink), 0.7),
  sfx('whoosh_short', A('reality', S2.backWide), 0.25),
  sfx('bass_pluck_comedic', A('reality', S2.pluck), 0.6),
  // ── S3 personal space ───────────────────────────────────
  sfx('engine_group_ambience', A('space', 0), 0.35, {duration: S3.topdown, loop: true, fadeOut: 6}),
  sfx('whoosh_short', A('space', S3.topdown), 0.35),
  sfx('camera_shutter', A('space', S3.freeze), 0.55),
  sfx('tick_typing', A('space', S3.freeze + 12), 0.25),
  sfx('game_damage', A('space', S3.minus), 0.6),
  sfx('descending_tone', A('space', S3.minus + 4), 0.4),
  // (Captain's stare = deliberate silence)
  sfx('achievement_unlocked', A('space', S3.plus), 0.5),
  // ── S4 fast & furious syndrome ──────────────────────────
  sfx('engine_group_ambience', A('furious', 0), 0.3, {duration: S4.bubble, loop: true, fadeOut: 8}),
  sfx('suspense_riser', A('furious', S4.bubble), 0.4),
  sfx('action_impact', A('furious', S4.bubble + 10), 0.45),
  sfx('bubble_pop', A('furious', S4.pop), 0.7),
  sfx('whoosh_long', A('furious', S4.map), 0.3),
  sfx('tick_typing', A('furious', S4.map + 8), 0.2),
  sfx('soft_chime', A('furious', S4.regroup + 34), 0.45),
  sfx('whoosh_short', A('furious', S4.headline), 0.3),
  // ── S5 real aura farming ────────────────────────────────
  sfx('achievement_unlocked', A('aura', S5.chipSpacing), 0.18),
  sfx('whoosh_long', A('aura', S5.ghat), 0.25),
  sfx('engine_group_ambience', A('aura', S5.ghat), 0.22, {duration: SCENES.aura.dur - S5.ghat, loop: true, fadeOut: 15}),
  sfx('achievement_unlocked', A('aura', S5.chipPredictable), 0.16),
  sfx('achievement_unlocked', A('aura', S5.chipBoys), 0.16),
  // ── S6 signature ────────────────────────────────────────
  sfx('deep_hit', A('signature', S6.headline), 0.75),
  // ── S7 outro ────────────────────────────────────────────
  sfx('whoosh_short', A('outro', 2), 0.3),
  sfx('notification_ping', A('outro', 62), 0.55),
  sfx('r4ge_impact', A('outro', OUTRO_LOGO_HIT), 0.8),
  sfx('engine_fade_out', A('outro', OUTRO_LOGO_HIT + 10), 0.35),
];

const TRAP = 'audio/music/trap_bed.wav';
export const MUSIC: MusicCue[] = [
  // S1: engines only until the headline slam, then the bed drops in
  {from: A('hook', S1.headline), to: SCENES.reality.from, src: TRAP, volume: 0.42, fadeIn: 2, fadeOut: 2},
  // S2: over-the-top "racing glory" fantasy … killed dead by the record scratch
  {from: SCENES.reality.from, to: A('reality', S2.scratch), src: 'audio/music/orchestral_fantasy.wav', volume: 0.6, fadeOut: 1},
  {from: A('reality', S2.scratch + 2), to: SCENES.space.from + 4, src: 'audio/sfx/dhaba_ambience.wav', volume: 0.4, kind: 'ambience', loop: true, fadeIn: 4, fadeOut: 6},
  // S3: bed returns, drops to silence for Captain's stare, comes back on "Back off"
  {from: SCENES.space.from, to: A('space', S3.stare), src: TRAP, volume: 0.38, offset: 206, fadeIn: 6, fadeOut: 2},
  {from: A('space', S3.unfreeze), to: A('furious', S4.bubble), src: TRAP, volume: 0.38, offset: 206 + S3.stare, fadeIn: 4, fadeOut: 6},
  // S4: action-movie sting inside the bubble, cut by the POP, then the bed for the plan
  {from: A('furious', S4.bubble + 4), to: A('furious', S4.pop), src: 'audio/music/action_sting.wav', volume: 0.5, fadeOut: 1},
  {from: A('furious', S4.map), to: SCENES.aura.from, src: TRAP, volume: 0.36, offset: 617, fadeIn: 6, fadeOut: 10},
  // S5: warm cinematic build (less meme, more ride)
  {from: SCENES.aura.from, to: SCENES.signature.from + 20, src: 'audio/music/cinematic_warm.wav', volume: 0.55, fadeIn: 10, fadeOut: 26},
  // S6: music lowers to almost nothing; silence between lines does the work
  {from: SCENES.signature.from + 10, to: A('signature', S6.headline), src: TRAP, volume: 0.16, offset: 1028, fadeIn: 20, fadeOut: 20},
  // S7: signature outro groove
  {from: SCENES.outro.from, to: SCENES.outro.from + SCENES.outro.dur, src: TRAP, volume: 0.42, offset: 1234, fadeIn: 4, fadeOut: 30},
];
