import {sfx, type MusicCue, type SfxCue, type VoCue} from '../../audio/AudioManager';
import {OUTRO} from '../../components/hud/series';
import {END} from './scenes/Breakfast';
import {CANCEL_POPS, REPLY_SENT} from './scenes/Late';
import {FLOOD, POLL_AT, POPS, STALL_AT, STAMP_AT, VOTE_TICKS} from './scenes/Chat';
import {B, EP08_DURATION, SCENES, VO_LINES, VO_TIMINGS, at, voStart} from './timeline';

/**
 * Ep08 sound map. A sketch: the jokes live in the pauses, so music is CUT dead (never faded) before each of the Classic
 * rider's lines, at the hard cut to Sunday morning and when the voice comes from the next room.
 * Music (all original, synthesised): ep08_funk (114 BPM), ep08_docu (scene 4), ep08_spy (scene 5). No laughter.
 * Third cut: the opening chat is spoken, so the groove sits low under it and every spoken message has one pop;
 * the end resolves on the series outro's logo with the R4GE sting (no loop any more).
 * Fourth cut: the music dies as the table stops eating; the bedroom has only his snore; the groove returns with the count.
 */
export const VO: VoCue[] = VO_LINES.map((l) => ({id: l.id, from: voStart(l.id), src: `audio/vo/fx/${l.id}.wav`, durationInFrames: VO_TIMINGS[l.id].durationFrames + 2}));
const BAR = (4 * 60 * 30) / 114;
const funk = (from: number, to: number, bar: number, volume: number, fadeIn = 0, fadeOut = 1, duck = 0.3): MusicCue => ({from: Math.round(from), to: Math.round(to), src: 'audio/music/ep08_funk.wav', volume, offset: Math.round(bar * BAR), fadeIn, fadeOut, duck});
const amb = (src: string, from: number, to: number, volume: number): MusicCue => ({from, to, src: `audio/sfx/${src}.wav`, volume, kind: 'ambience', loop: true, fadeIn: 2, fadeOut: 4});
const b = (s: keyof typeof SCENES, n: string) => at(s, B[s][n].from);
const S = SCENES;
const end = (s: keyof typeof SCENES) => S[s].from + S[s].dur;
const C = {bike: b('canceller', 'e8_s01_bike') + 28, bed: b('canceller', 'sleep'), reply: b('canceller', 'e8_c02_noworries') - 3, pause: b('canceller', 'pause')};
const W = {line: b('scientist', 'e8_w01_radar'), reply: b('scientist', 'reply'), pause: b('scientist', 'pause')};
const P = {sneak: b('pending', 'sneak'), latch: b('pending', 'latch'), wife: b('pending', 'e8_f01_where'), close: b('pending', 'close'), boots: b('pending', 'boots'), msg: b('pending', 'msg'), stare: b('pending', 'stare')};
const E = {watch: b('enough', 'watch'), pocket: b('enough', 'pocket'), start: b('enough', 'start'), ride: b('enough', 'ride')};
const K = S.code.from, OUT = S.outro.from;
export const MUSIC: MusicCue[] = [
  // crickets on Saturday night at the tea stall; birds wherever we are at the meetup or outside a house; the dhaba
  amb('crickets', STALL_AT, S.reality.from, 0.3), amb('morning_ambience', S.reality.from, C.bed, 0.36), amb('morning_ambience', C.reply, W.reply, 0.34), amb('morning_ambience', W.reply, S.pending.from, 0.34),
  amb('morning_ambience', P.stare, E.ride, 0.34), amb('dhaba_ambience', K, K + END.bed, 0.34), amb('dhaba_ambience', K + END.table, OUT + 16, 0.34), amb('crickets', S.pending.from, P.sneak, 0.3),
  {from: 0, to: K, src: 'audio/sfx/ep08_engine.wav', volume: 0.4, kind: 'ambience', duck: 0.4},
  funk(0, STALL_AT, 0, 0.3), // Saturday night, low under the spoken messages; cut dead on the cut to the tea stall
  funk(S.canceller.from, C.pause, 12, 0.2, 6), // under the voice note; out before "or its owner?"
  funk(S.scientist.from, W.line - 4, 20, 0.22, 4),
  {from: W.line - 4, to: W.pause, src: 'audio/music/ep08_docu.wav', volume: 0.34, fadeIn: 3, fadeOut: 1, duck: 0.42}, // cut for "Not a satellite launch."
  {from: P.sneak, to: P.wife - 1, src: 'audio/music/ep08_spy.wav', volume: 0.5, fadeOut: 1, duck: 1}, // cut by the voice from the next room
  funk(S.enough.from, E.pocket, 24, 0.3, 4), // out as the phone goes away
  funk(E.start + 6, b('code', 'freeze') - 8, 28, 0.46, 3, 1, 0.22), // the ride and breakfast, on under the voice note; cut dead as the table stops
  funk(K + END.ticks[0] - 4, OUT + OUTRO.LOGO, 36, 0.4, 3, 6, 0.2), // the count and the wish; resolves on the logo
];
const POP = ['ep08_pop_a', 'ep08_pop_b', 'ep08_pop_c', 'ep08_pop_d'] as const;
const pops = (base: number, frames: number[], vol: number, grow = 0): SfxCue[] => frames.map((f, i) => sfx(POP[i % 4], base + f, vol + grow * i));
export const SFX_CUES: SfxCue[] = [
  // 1. the chat, spoken: one pop per message, a tick per vote; then the flood comes faster and a little louder
  sfx('ep08_pop_a', 1, 0.3), sfx('soft_chime', POLL_AT, 0.2), ...pops(0, POPS, 0.34), ...VOTE_TICKS.map((f) => sfx('ui_tick', f, 0.22)),
  ...pops(0, FLOOD, 0.3, 0.025), ...[3, 6, 9, 12, 15, 18, 21].map((k) => sfx('ui_tick', B.chat.flood.from + k, 0.2)), sfx('rubber_stamp', STAMP_AT, 0.5), sfx('tea_clink', STALL_AT + 10, 0.26),
  // 2. Sunday
  sfx('timer_tick', b('reality', 'watch') + 4, 0.34), sfx('timer_tick', b('reality', 'watch') + 34, 0.34), sfx('timer_tick', b('reality', 'watch') + 40, 0.34),
  sfx('rubber_stamp', b('reality', 'two') + 17, 0.45), sfx('dry_percussion_hit', b('reality', 'two') + 26, 0.4),
  // 3. the Serial Canceller
  sfx('ep08_pop_b', S.canceller.from + 16, 0.42), sfx('ui_tick', b('canceller', 'e8_s01_bike') - 1, 0.4), sfx('camera_shutter', C.bike, 0.26), sfx('soft_chime', C.bike + 10, 0.2),
  sfx('ep08_snore', b('canceller', 'sleep') + 38, 0.55), sfx('tick_typing', b('canceller', 'e8_c02_noworries'), 0.22), sfx('tick_typing', b('canceller', 'e8_c02_noworries') + 22, 0.22), sfx('ep08_send', b('canceller', 'e8_c02_noworries') + B.canceller.e8_c02_noworries.len - 6, 0.4),
  // 4. the Weather Scientist: seven pictures
  ...pops(S.scientist.from, [6, 14, 22, 30, 38, 46, 54], 0.34, 0.015), sfx('ep08_pop_d', S.scientist.from + 60, 0.34), sfx('whoosh_short', b('scientist', 'reply') + 7, 0.2), sfx('ep08_send', b('scientist', 'reply') + 26, 0.4),
  // 5. permission pending
  sfx('ep08_pop_c', S.pending.from + 3, 0.4), sfx('dry_percussion_hit', S.pending.from, 0.4), sfx('ep08_latch', P.latch + 5, 0.5),
  sfx('ep08_door', P.close + 30, 0.55), sfx('ep08_strap', P.boots + 5, 0.5), sfx('ep08_strap', P.boots + 18, 0.5), sfx('boots_dry_ground', P.boots + 42, 0.3, {duration: 14}),
  // the hallway clock is the only sound once the music is cut
  ...Array.from({length: Math.ceil((P.boots - P.wife) / 30)}, (_, i) => sfx('timer_tick', P.wife + 6 + i * 30, 0.13)),
  sfx('ep08_pop_harsh', P.msg + 3, 0.42),
  // 6. more cancellations: every pop a little harsher; every reply the same swish
  ...CANCEL_POPS.map((f, i) => sfx(i < 2 ? POP[i] : 'ep08_pop_harsh', S.enough.from + f, 0.34 + 0.05 * i)), ...REPLY_SENT.map((f) => sfx('ep08_send', S.enough.from + f, 0.36)),
  sfx('tick_typing', S.enough.from + 16, 0.3), sfx('timer_tick', E.watch + 12, 0.32), sfx('timer_tick', E.watch + 20, 0.32), sfx('clutch_click', E.pocket + 8, 0.34),
  // 7. breakfast: the phone on the table, the freeze, the bed, five ticks over five helmets, the wish
  sfx('tea_clink', K + B.code.eat.from + 4, 0.3), sfx('ep09_phonebuzz', b('code', 'buzz'), 0.5), sfx('ep08_pop_b', b('code', 'buzz') + 2, 0.4), sfx('ui_tick', b('code', 'e8_s05_newyear') - 1, 0.4),
  sfx('timer_tick', b('code', 'freeze') + 8, 0.34), sfx('timer_tick', b('code', 'freeze') + 24, 0.34), sfx('ep08_strap', K + END.land, 0.3), sfx('ep08_snore', K + END.land + 4, 0.55), sfx('tea_clink', b('code', 'after') + 6, 0.3),
  ...END.ticks.map((f, i) => sfx('ui_tick', K + f, 0.26 + 0.03 * i)), sfx('rubber_stamp', K + END.wish + 3, 0.45), sfx('tea_clink', K + END.wish + 8, 0.36), sfx('tea_clink', K + END.wish + 15, 0.3), sfx('group_cheer', K + END.wish + 4, 0.34, {duration: 62}),
  // 8. the series outro
  sfx('r4ge_sting', OUT + OUTRO.LOGO, 0.55), sfx('ui_tick', OUT + OUTRO.LINK, 0.36),
];
void EP08_DURATION;
