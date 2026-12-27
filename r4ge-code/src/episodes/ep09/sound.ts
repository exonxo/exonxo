import {sfx, type MusicCue, type SfxCue, type VoCue} from '../../audio/AudioManager';
import {CARD_GONE_AT, PARTY_AT, POPS, WIPES_AT} from './scenes/Chat';
import {FREEZE_AT, GLEAM_AT, HERO_CUTS, TEASE_CUTS} from './scenes/Hero';
import {BUZZ_AT as PHONE_AT, CARD_AT, LIGHTNING_AT, MSG_AT} from './scenes/Night';
import {BAGS_DOWN_AT, BILL_AT, CAP_AT, CHAI_LAND, CLOTH_AT, CLOTH_OFF_AT, GRAB_AT, LAUGH_AT, LINK_AT, LOGO_AT, LUNGE_AT, PAY_AT, RIDE_AT, RING_AT, SCRATCH_AT, SERVE_AT, SINK_AT, SLAP_AT, SLIDE_AT, TAKE_BACK_AT, TRAY_TIP_AT, WIPE_AT, ZIP_AT} from './scenes/Dhaba9';
import {CHAIN_AT, HEARTS_AT, PROFILE_AT, TITLE_AT, TYRE_AT, ARRIVE_AT, HEARTBEATS_AT, MOPED_AT, SNAP_AT, TAKE_AT} from './scenes/Meetup';
import {BUZZ_AT, LIKES_AT, POST_AT, SHOOT_CUES, SHUTTERS, STOP_CUES} from './scenes/Shoot';
import {B, SCENES, VO_LINES, VO_TIMINGS, at, voStart, voWordOf, type SceneKey} from './timeline';

/**
 * Ep09 sound map, second draft. The client found the first cut too silent, so the theme now runs low under most of the
 * dialogue (ducked) and is CUT dead only where silence is the joke: before the roaster's punchlines, for the rant, and
 * for the freeze after the call. Music is original and synthesised: ep09_funk (116 BPM), the romance motif in three
 * growing versions (the arrival, the cloth, the three chais), ep09_ride, ep09_tension. After the call the romance motif
 * NEVER returns. The laugh at the end is the lead and the Classic rider laughing (group_laugh), at the client's request.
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
const L = (s: SceneKey, f: number) => S[s].from + f;
const b0 = (s: SceneKey, n: string) => B[s][n].from;
const HERO_DROP = 36; // frames of swell before the drop in ep09_hero.wav
const TENSION = 156; // frames in ep09_tension.wav; it stops dead on its last frame
const RANT = voStart('e9_p07_rant');
export const BEEP_AT = voWordOf('e9_p07_rant', 'IDIOTS') - 1;
export const LAUGH = L('support', LAUGH_AT);
export const MUSIC: MusicCue[] = [
  amb('morning_ambience', S.meet.from, b('ride', 'leave'), 0.36), amb('outdoor_ambience_loop', b('ride', 'stop'), end('shoot'), 0.3), amb('dhaba_ambience', S.concierge.from, b('support', 'black'), 0.34),
  {from: S.arrival.from, to: end('ride'), src: 'audio/sfx/ep09_engine.wav', volume: 0.42, kind: 'ambience', duck: 0.4, offset: S.arrival.from},
  // three heartbeats in the take: deep_hit.wav rings for five seconds, so each is cut short and faded, and the last ends before she speaks
  ...HEARTBEATS_AT.map((f): MusicCue => ({from: L('arrival', f), to: Math.min(L('arrival', f) + 10, b('arrival', 'y01_morning') - 1), src: 'audio/sfx/deep_hit.wav', volume: 0.34, kind: 'ambience', duck: 1, fadeIn: 0, fadeOut: 5})),
  {from: L('support', RIDE_AT) - 10, to: b('support', 'black'), src: 'audio/sfx/ep09_engine.wav', volume: 0.42, kind: 'ambience', duck: 0.6, offset: L('support', RIDE_AT) - 10},
  // the flash of the morning: straight in on the hero theme's drop, cut dead by the freeze; then the time card's silly tune
  {from: 0, to: L('tease', FREEZE_AT), src: 'audio/music/ep09_hero.wav', volume: 0.6, offset: HERO_DROP, fadeIn: 0, fadeOut: 1},
  {from: 0, to: L('tease', FREEZE_AT), src: 'audio/sfx/ep09_engine.wav', volume: 0.4, kind: 'ambience', offset: 0},
  cue('ep09_card', L('night', CARD_AT), b('night', 'buzz') + 6, 0.55, {fadeIn: 0, fadeOut: 6}),
  // the storm: rain only; no music until the notice is out
  {from: b('night', 'buzz') - 2, to: end('night'), src: 'audio/sfx/ep09_storm.wav', volume: 0.4, kind: 'ambience', duck: 0.3, fadeIn: 4, fadeOut: 2},
  // 0. the notice, then three midnights: the theme under them; the party beat for the cheer; dead for "Latif? Is that really you?"
  funk(b('chat', 'c00_notice') + 6, L('chat', PARTY_AT), 0, 0.26, 4),
  cue('ep09_party', L('chat', PARTY_AT), b('chat', 'c00b_saturday') - 1, 0.62, {fadeIn: 0, duck: 1}),
  // 1. 5:00 AM: only birds until the roast is done; the theme comes in as he wakes
  funk(b('meet', 'others'), b('meet', 'engine') - 2, 8, 0.24, 4),
  funk(b('meet', 'sag'), b('arrival', 'approach') + 6, 10, 0.22, 3, 5),
  // 2. she arrives: the hero theme swells out of the birds and drops on the second shot; cut for her first word; the theme under the talk, cut for "Unread messages don't count."
  cue('ep09_hero', L('arrival', b0('arrival', 'hero') + HERO_CUTS[1]) - HERO_DROP, b('arrival', 'y01_morning') - 2, 0.62, {fadeIn: 0, fadeOut: 6, duck: 1}),
  funk(b('arrival', 'y01_morning'), b('arrival', 'p08_unread') - 3, 12, 0.22, 4),
  funk(b('arrival', 'preen'), b('arrival', 'p02_auditions') - 3, 16, 0.26, 3),
  funk(L('arrival', TITLE_AT), e('arrival', 'title'), 20, 0.46),
  // 3. same bike: low under the talk, cut for "Front's low."; the motif for the cloth, cut for the chain line
  funk(S.connection.from, b('connection', 'y10_low') - 3, 24, 0.22, 4),
  cue('ep09_romance_2', b('connection', 'cloth') + 2, b('connection', 'p03_chain') - 3, 0.44),
  // 5. the ride; cut dead as he rolls in last
  funk(b('connection', 'glance') + 8, b('ride', 'leave'), 34, 0.24, 3, 6),
  cue('ep09_ride', b('ride', 'leave') - 6, b('ride', 'last'), 0.5, {fadeIn: 6, fadeOut: 10, duck: 1}),
  funk(b('ride', 'react'), b('shoot', 'y12_left'), 38, 0.24, 3),
  // 6. the photo: the theme under her post, cut for "Three are from me"
  funk(b('shoot', 'buzz'), b('shoot', 'p12_why') - 3, 40, 0.22, 3),
  funk(b('shoot', 'still'), b('concierge', 'chais'), 42, 0.24, 3),
  // 7. three chais: the motif's last time, cut for "I don't drink chai."
  cue('ep09_romance_3', b('concierge', 'chais') + 2, b('concierge', 'y13_chai') - 3, 0.46),
  funk(b('concierge', 'slide'), b('concierge', 'sip') - 1, 46, 0.24, 3), funk(S.breaking.from, b('breaking', 'rush') - 2, 48, 0.24, 3),
  // 8. the scramble, the tension, the rant in silence, then the theme again as they serve him
  funk(b('breaking', 'rush'), b('breaking', 'turn'), 50, 0.34),
  cue('ep09_tension', b('breaking', 'turn'), RANT, 0.5, {offset: Math.max(0, TENSION - (RANT - b('breaking', 'turn'))), fadeIn: 0, fadeOut: 0, duck: 1}),
  funk(b('breaking', 'serve'), L('twist', SCRATCH_AT), 54, 0.24, 3, 0),
  // 9. after the record scratch: the room only, until the mirror starts
  // 10. the mirror: the theme back, a little brighter; cut dead on the black
  funk(S.support.from + 6, b('support', 'y16_next') - 2, 58, 0.24, 4),
  funk(LAUGH, b('support', 'black'), 62, 0.3, 3, 0),
];
const POP = ['ep08_pop_a', 'ep08_pop_b', 'ep08_pop_c', 'ep08_pop_d'] as const;
export const SFX_CUES: SfxCue[] = [
  // the opening: whoosh, hearts, the freeze; the card; the storm, the phone, her message, the doom
  sfx('bass_impact', 0, 0.4), ...TEASE_CUTS.filter((f) => f > 0).map((f) => sfx('whoosh_short', Math.max(0, L('tease', f) - 3), 0.28)), ...[4, 14, 24].map((d) => sfx('deep_hit', b('tease', 'hearts') + d, 0.3, {duration: 9})), sfx('record_scratch', L('tease', FREEZE_AT), 0.44, {duration: 12}),
  sfx('ep09_thunder', b('night', 'buzz') - 3, 0.42, {duration: 36, fadeOut: 20}), ...PHONE_AT.filter((f) => f < MSG_AT).map((f) => sfx('ep09_phonebuzz', L('night', f), 0.42, {duration: 12})), sfx('ep08_pop_a', L('night', MSG_AT), 0.36),
  sfx('ep09_doom', b('night', 'push') - 1, 0.42, {duration: 13, fadeOut: 8}), sfx('ep09_thunder', Math.max(e('night', 'e9_h02_ohno') - 1, L('night', LIGHTNING_AT[LIGHTNING_AT.length - 1])), 0.55, {duration: 26, fadeOut: 18}),
  ...WIPES_AT.map((f) => sfx('ep09_cloth', L('chat', f), 0.3)), sfx('whoosh_short', L('chat', CARD_GONE_AT), 0.34), sfx('ep09_woohoo', L('chat', PARTY_AT), 0.8), sfx('music_stop', b('chat', 'c00b_saturday') - 2, 0.34),
  // 2a. the hero entry: a whoosh on each cut, a glint on the visor
  ...HERO_CUTS.slice(1).map((f) => sfx('whoosh_long', L('arrival', b0('arrival', 'hero') + f) - 8, 0.2)), sfx('soft_chime', L('arrival', b0('arrival', 'hero') + GLEAM_AT), 0.2),
  // 0. each spoken message pops
  ...POPS.map((f, i) => sfx(POP[i % 4], Math.max(0, f - 2), 0.34)),
  // 1. 5:00 AM
  sfx('dry_percussion_hit', S.meet.from, 0.4), sfx('motorcycle_arrival', Math.max(S.meet.from, L('meet', ARRIVE_AT[0]) - 40), 0.4, {duration: 60}), sfx('ep09_stand', L('meet', ARRIVE_AT[0]) + 6, 0.4), sfx('engine_rev_r15', L('meet', ARRIVE_AT[2]) - 24, 0.34, {duration: 34}), sfx('ep09_stand', L('meet', ARRIVE_AT[3]) + 4, 0.36),
  sfx('engine_idle_single', b('meet', 'engine'), 0.4, {duration: 22}), sfx('dry_percussion_hit', L('meet', SNAP_AT), 0.4), sfx('engine_passby', L('meet', MOPED_AT[0]) - 4, 0.34, {duration: MOPED_AT[1] - MOPED_AT[0] + 16}), sfx('descending_tone', b('meet', 'sag'), 0.2),
  sfx('whoosh_short', L('arrival', TAKE_AT) - 3, 0.3), 
  // 2. the arrival
  sfx('ep09_stand', b('arrival', 'park') + 20, 0.5), sfx('camera_shutter', b('arrival', 'snap') + 4, 0.36), sfx('ui_tick', L('arrival', PROFILE_AT), 0.3), ...[8, 14, 20, 26].map((k) => sfx('ui_tick', L('arrival', PROFILE_AT) + k, 0.16)), sfx('soft_chime', L('arrival', PROFILE_AT) + 34, 0.22),
  sfx('music_stop', b('arrival', 'p08_unread') - 3, 0.3), sfx('r4ge_impact', L('arrival', TITLE_AT), 0.5),
  // 3. the tyre, the cloth, the chain
  sfx('dry_percussion_hit', L('connection', TYRE_AT), 0.36), ...HEARTS_AT.map((f) => sfx('ep09_cloth', L('connection', f), 0.4)), sfx('dry_percussion_hit', L('connection', CHAIN_AT), 0.3),
  // 4. everyone talking at once
  // 5. he rolls in last
  sfx('engine_stop_settle', L('ride', STOP_CUES.stopped), 0.4), sfx('ep09_stand', L('ride', STOP_CUES.stopped) + 6, 0.4),
  // 6. the reflector, her one photo
  sfx('whoosh_short', L('shoot', SHOOT_CUES.handed) - 6, 0.2), ...SHUTTERS.map((k) => sfx('camera_shutter', L('shoot', k), 0.4)), sfx('ep08_send', b('shoot', 'y17_posted') + 4, 0.3), sfx('notification_ping', L('shoot', BUZZ_AT), 0.4), sfx('tick_typing', L('shoot', POST_AT) + 2, 0.24, {duration: LIKES_AT - POST_AT - 2}), sfx('soft_chime', L('shoot', LIKES_AT), 0.18, {duration: 12}), sfx('ep09_steps', b('shoot', 'still') + 2, 0.3),
  // 7. three chais down, three chais slid away
  ...CHAI_LAND.map((f) => sfx('tea_clink', L('concierge', f), 0.36)), ...SLIDE_AT.map((f) => sfx('ep09_plate', L('concierge', f), 0.34)),
  // 8. the tissue, the rant, the service
  ...[LUNGE_AT[0]].map((f) => sfx('ep09_steps', L('breaking', f) - 6, 0.5)), sfx('ep08_strap', L('breaking', BAGS_DOWN_AT), 0.5), sfx('censor_beep_long', BEEP_AT, 0.4, {duration: 13}),
  sfx('ep09_steps', L('breaking', SERVE_AT[0]) - 4, 0.4), ...GRAB_AT.map((f) => sfx('ep08_strap', L('breaking', f), 0.36)),
  // 9. the call
  sfx('ep09_ring', L('twist', RING_AT) + 2, 0.5, {duration: Math.min(96, voStart('e9_y07_boyfriend') - L('twist', RING_AT) - 4)}),
  sfx('record_scratch', L('twist', SCRATCH_AT), 0.5), sfx('ep09_cloth', L('twist', CLOTH_AT), 0.34), sfx('ep09_tray', L('twist', TRAY_TIP_AT), 0.4), sfx('ep09_lens', L('twist', CAP_AT), 0.44),
  sfx('dry_percussion_hit', L('twist', SINK_AT[0]), 0.3),
  // 10. the mirror, the laugh, the ride out
  sfx('ep09_cloth', L('support', CLOTH_OFF_AT), 0.34), ...WIPE_AT.map((f) => sfx('ep09_cloth', L('support', f), 0.36)), ...TAKE_BACK_AT.map((f) => sfx('tea_clink', L('support', f), 0.3)), sfx('ep09_plate', L('support', BILL_AT), 0.34),
  sfx('ep08_strap', L('support', ZIP_AT), 0.4),
  sfx('group_laugh', LAUGH, 0.62, {duration: voStart('e9_p11_back') - LAUGH - 2}), sfx('group_laugh', voStart('e9_p11_back') + VO_TIMINGS.e9_p11_back.durationFrames + 2, 0.5), sfx('group_laugh', L('support', RIDE_AT) + 4, 0.36), ...SLAP_AT.map((f) => sfx('ep09_plate', L('support', f), 0.3)),
  sfx('ep09_plate', L('support', PAY_AT), 0.3), sfx('r4ge_sting', L('support', LOGO_AT), 0.5), sfx('ui_tick', L('support', LINK_AT), 0.3),
];
