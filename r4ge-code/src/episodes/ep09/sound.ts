import {sfx, type MusicCue, type SfxCue, type VoCue} from '../../audio/AudioManager';
import {FLOOD, PRIYA_AT, REPLIES} from './scenes/Chat';
import {BAGS_DOWN_AT, BILL_AT, CAP_AT, CHAI_LAND, CLOTH_AT, CLOTH_OFF_AT, LAUGH_AT, LINK_AT, LOGO_AT, LUNGE_AT, PAY_AT, RING_AT, SCRATCH_AT, SERVE_AT, SLAP_AT, SLIDE_AT, TAKE_AT, TAKE_BACK_AT, TRAY_TIP_AT, WIPE_AT, ZIP_AT} from './scenes/Dhaba9';
import {SHUTTERS} from './scenes/Shoot';
import {B, SCENES, VO_LINES, VO_TIMINGS, at, voStart, voWordOf, type SceneKey} from './timeline';

/**
 * Ep09 sound map. A sketch: the roaster's lines land in silence, so music is CUT dead (never faded) before each of
 * them. Music is original and synthesised: ep09_funk (116 BPM), the romance motif in three growing versions (heard
 * whenever the three try to impress her: the arrival, the cloth, the breakfast tray), ep09_runway (the photoshoot),
 * ep09_ride, ep09_tension (before the rant). After the boyfriend call the romance motif NEVER returns. No laughter.
 */
const FX = new Set(['e9_p07_rant']); // the take with its beeped word silenced (scripts/gen_audio_ep09.py)
export const VO: VoCue[] = VO_LINES.map((l) => ({id: l.id, from: voStart(l.id), src: `audio/vo/${FX.has(l.id) ? 'fx/' : ''}${l.id}.wav`, durationInFrames: VO_TIMINGS[l.id].durationFrames + 2}));
const S = SCENES;
const b = (s: SceneKey, n: string) => at(s, (B[s][n] ?? B[s][`e9_${n}`]).from);
const e = (s: SceneKey, n: string) => { const x = B[s][n] ?? B[s][`e9_${n}`]; return at(s, x.from + x.len); };
const end = (s: SceneKey) => S[s].from + S[s].dur;
const BAR = (4 * 60 * 30) / 116;
const funk = (from: number, to: number, bar: number, volume: number, fadeIn = 0, fadeOut = 1): MusicCue => ({from: Math.round(from), to: Math.round(to), src: 'audio/music/ep09_funk.wav', volume, offset: Math.round(bar * BAR), fadeIn, fadeOut, duck: 0.3});
const cue = (name: string, from: number, to: number, volume: number, extra: Partial<MusicCue> = {}): MusicCue => ({from, to, src: `audio/music/${name}.wav`, volume, fadeIn: 2, fadeOut: 1, duck: 0.45, ...extra});
const amb = (src: string, from: number, to: number, volume: number): MusicCue => ({from, to, src: `audio/sfx/${src}.wav`, volume, kind: 'ambience', loop: true, fadeIn: 2, fadeOut: 4});
/** scene-local frames that the scenes own (kept in step with scenes/Dhaba9.tsx) */
export const TWIST = {ring: S.twist.from + RING_AT, scratch: S.twist.from + SCRATCH_AT};
const TENSION = 156; // frames in ep09_tension.wav; it stops dead on its last frame
const RANT = voStart('e9_p07_rant');
export const LAUGH = S.support.from + LAUGH_AT;
export const BEEP_AT = voWordOf('e9_p07_rant', 'IDIOTS') - 1;
export const MUSIC: MusicCue[] = [
  amb('morning_ambience', S.meet.from, S.ride.from, 0.36), amb('outdoor_ambience_loop', S.shoot.from, end('shoot'), 0.3), amb('dhaba_ambience', S.concierge.from, b('support', 'black'), 0.34),
  {from: S.arrival.from, to: end('ride') + 6, src: 'audio/sfx/ep09_engine.wav', volume: 0.42, kind: 'ambience', duck: 0.4, offset: S.arrival.from},
  // 1. the chat: the theme, cut dead on the hard cut to 5:30 AM
  funk(0, S.meet.from, 0, 0.4),
  // 2. everyone early for once: low, out before "you are on time?"
  funk(b('meet', 'arrive'), b('meet', 'p01_ontime') - 4, 8, 0.2, 6),
  // 3. she arrives: the motif for the close-ups; the theme while they preen; silence for the roast; the title
  cue('ep09_romance_1', b('arrival', 'details') - 4, b('arrival', 'park') + 20, 0.42),
  funk(b('arrival', 'preen'), b('arrival', 'cut'), 12, 0.3, 3),
  funk(b('arrival', 'title'), e('arrival', 'title'), 16, 0.46),
  // 4. the special connection: low under his line, dead for her answer; the motif for the cloth, cut for the roast
  funk(S.connection.from, b('connection', 'y02_common') - 3, 20, 0.2, 4),
  cue('ep09_romance_2', b('connection', 'cloth') + 4, b('connection', 'p03_chain') - 3, 0.44),
  // 5. the expert: low until she answers; nothing under her answer or the pause
  funk(S.expert.from, b('expert', 'turn'), 24, 0.2, 4),
  funk(b('expert', 'chaos'), b('expert', 'c01_briefing') - 2, 28, 0.3),
  // 6. the ride
  cue('ep09_ride', S.ride.from - 8, b('ride', 'stop') + 30, 0.5, {fadeIn: 8, fadeOut: 24, duck: 1}),
  // 7. one quick shot: the runway beat grows through the production and is cut for the roast
  cue('ep09_runway', b('shoot', 'fuss') - 6, b('shoot', 'cut'), 0.44, {duck: 0.4}),
  // 8. breakfast: low under the menu; the motif for the tray (its last time); cut for the roast
  funk(S.concierge.from, b('concierge', 'chais'), 32, 0.2, 4),
  cue('ep09_romance_3', b('concierge', 'chais'), b('concierge', 'y13_chai') - 3, 0.46),
  // 9. breaking point: the scramble for a tissue, then the tension up to the rant, which is spoken in silence
  funk(b('breaking', 'rush'), b('breaking', 'turn'), 36, 0.34),
  cue('ep09_tension', b('breaking', 'turn'), RANT, 0.5, {offset: Math.max(0, TENSION - (RANT - b('breaking', 'turn'))), fadeIn: 0, fadeOut: 0, duck: 1}),
  // 10. the call: the theme until the record scratch; after it only the room
  funk(S.twist.from, TWIST.scratch, 40, 0.24, 4, 0),
  // the last scene: nothing until she does it herself; cut dead on the black
  funk(b('support', 'pays'), b('support', 'black'), 44, 0.4, 2, 0),
];
const POP = ['ep08_pop_a', 'ep08_pop_b', 'ep08_pop_c', 'ep08_pop_d'] as const;
export const SFX_CUES: SfxCue[] = [
  // 1. the chat: one message, then the pile-on
  sfx('ep08_pop_a', PRIYA_AT, 0.4), ...REPLIES.map((f, i) => sfx(POP[(i + 1) % 4], f, 0.36)), ...FLOOD.map((f, i) => sfx(POP[i % 4], f, 0.3 + 0.02 * i)),
  // 2. 5:30 AM
  sfx('dry_percussion_hit', S.meet.from, 0.4), sfx('timer_tick', b('meet', 'watch') + 10, 0.34), sfx('timer_tick', b('meet', 'watch') + 40, 0.34), sfx('ep09_cloth', b('meet', 'arrive') + 20, 0.3),
  // 3. the arrival
  sfx('ep09_stand', b('arrival', 'park') + 26, 0.5), sfx('boots_dry_ground', b('arrival', 'park') + 36, 0.3, {duration: 14}),
  sfx('camera_shutter', b('arrival', 'snap') + 6, 0.36), sfx('ui_tick', b('arrival', 'phone') + 8, 0.3), ...[14, 20, 26, 32, 38].map((k) => sfx('ui_tick', b('arrival', 'phone') + k, 0.16)), sfx('soft_chime', b('arrival', 'phone') + 44, 0.22),
  sfx('ep09_steps', b('arrival', 'preen') + 4, 0.3), sfx('music_stop', b('arrival', 'cut'), 0.36), sfx('r4ge_impact', b('arrival', 'title'), 0.5),
  // 4. the cloth
  sfx('ep09_cloth', b('connection', 'cloth') + 16, 0.4), sfx('ep09_cloth', b('connection', 'cloth') + 36, 0.4), sfx('ep09_cloth', b('connection', 'cloth') + 56, 0.4), sfx('ep09_cloth', b('connection', 'cloth') + 76, 0.4),
  // 5. the expert
  sfx('ep09_steps', S.expert.from + 4, 0.34),
  // 7. the production
  sfx('ep09_stand', S.shoot.from + 10, 0.36), sfx('tripod_open', b('shoot', 'fuss') + 6, 0.4), ...SHUTTERS.map((k) => sfx('camera_shutter', S.shoot.from + k, 0.3)), sfx('ep09_lens', b('shoot', 'fuss') + 36, 0.4),
  sfx('timer_tick', b('shoot', 'waiting') + 12, 0.3), sfx('timer_tick', b('shoot', 'waiting') + 36, 0.3),
  // 8. the tray
  ...CHAI_LAND.map((d) => sfx('tea_clink', S.concierge.from + d, 0.34)), ...SLIDE_AT.map((d) => sfx('ep09_plate', S.concierge.from + d, 0.26)),
  // (second draft: the three chais land, the Classic rider slides them away)
  // 9. the tissue, the rant
  sfx('ep09_steps', S.breaking.from + LUNGE_AT[0] - 6, 0.5), sfx('ep08_strap', S.breaking.from + BAGS_DOWN_AT, 0.5), sfx('music_stop', b('breaking', 'turn') - 2, 0.3), sfx('censor_beep_long', BEEP_AT, 0.4, {duration: 13}), sfx('ep09_steps', S.breaking.from + SERVE_AT[0] - 2, 0.5), sfx('ep09_cloth', S.breaking.from + TAKE_AT, 0.3),
  // 10. the call
  sfx('tea_clink', S.twist.from + 20, 0.26), sfx('ep09_ring', TWIST.ring + 2, 0.5, {duration: Math.min(96, voStart('e9_y07_boyfriend') - TWIST.ring - 4)}),
  sfx('record_scratch', TWIST.scratch, 0.5), sfx('ep09_cloth', S.twist.from + CLOTH_AT, 0.34), sfx('ep09_tray', S.twist.from + TRAY_TIP_AT, 0.4), sfx('ep09_lens', S.twist.from + CAP_AT, 0.44),
  // (second draft: the slow clap is cut)
  // the last scene
  sfx('ep09_cloth', S.support.from + CLOTH_OFF_AT, 0.3), ...WIPE_AT.map((d) => sfx('ep09_cloth', S.support.from + d, 0.4)), ...TAKE_BACK_AT.map((d) => sfx('tea_clink', S.support.from + d, 0.3)), sfx('ep09_plate', S.support.from + BILL_AT, 0.26), sfx('ep08_strap', S.support.from + ZIP_AT, 0.4),
  // LAUGH_AT: the men's laugh (group_laugh) starts here; SLAP_AT: the open hand on the table
  ...SLAP_AT.map((d) => sfx('ep09_plate', S.support.from + d, 0.22)), sfx('ep09_plate', S.support.from + PAY_AT, 0.2), sfx('r4ge_sting', S.support.from + LOGO_AT, 0.5), sfx('ui_tick', S.support.from + LINK_AT, 0.3),
];
