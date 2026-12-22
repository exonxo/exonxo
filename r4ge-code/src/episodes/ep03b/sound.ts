import {sfx, type MusicCue, type SfxCue, type VoCue} from '../../audio/AudioManager';
import {END, END_LOGO, TEASER, TIP, TITLE} from './cues';
import {at, B, EP03_DURATION, SCENES, VO_LINES, VO_TIMINGS, voStart} from './timeline';
import {SFX_hesitation} from './sfx/hesitation';
import {SFX_know} from './sfx/know';
import {SFX_body} from './sfx/body';
import {SFX_drill1} from './sfx/drill1';
import {SFX_drill2} from './sfx/drill2';
import {SFX_drill3} from './sfx/drill3';
import {SFX_terrain} from './sfx/terrain';
import {SFX_trail} from './sfx/trail';

/**
 * Episode 03 sound map. VO first (music ducks ~-9 dB under every line, AudioManager), one 115 BPM
 * adventure groove kept on its bar grid; it drops out for Creator's foot-dab (the comic hiccup),
 * hands over to the build for the first trail ride (its downbeat lands on Plan's stop), comes back
 * on the A section, and the resolve chord lands on the logo hit. Rural outdoor ambience under
 * everything. Scene SFX live in ./sfx/<scene>.ts (one owner per scene).
 */
export const VO: VoCue[] = VO_LINES.map((l) => ({
  id: l.id,
  from: voStart(l.id),
  src: `audio/vo/${l.id}.wav`,
  durationInFrames: VO_TIMINGS[l.id].durationFrames + 2,
  volume: 1,
}));

// ── groove grid: bar 1 of the file (31.30 f in) lands on frame 0 ────────────────────────────
const GROOVE = 'audio/music/ep03_groove.wav';
const DOWNBEAT_F = 31.3;
const BAR_F = 62.609;
/** File frame -> episode frame offset: episode frame f plays file frame f + DOWNBEAT_F (main run). */
const nextBar = (f: number) => Math.ceil(f / BAR_F) * BAR_F; // f = frames since bar 1
const VOL = 0.42;
const DUCK = 0.355; // ≈ -9 dB
const groove = (from: number, to: number, opts: {offset?: number; vol?: number; fadeIn?: number; fadeOut?: number} = {}): MusicCue => ({
  from: Math.round(from),
  to: Math.round(to),
  src: GROOVE,
  volume: opts.vol ?? VOL,
  offset: opts.offset ?? Math.round(from - G0 + DOWNBEAT_F),
  fadeIn: opts.fadeIn ?? 4,
  fadeOut: opts.fadeOut ?? 6,
  duck: DUCK,
});

/** Bar 1 lands on the story's first frame (after the cold open). */
const G0 = TEASER.open;
const DAB = TIP;
const RESUME = G0 + nextBar(at('hesitation', B.hesitation.e3_c01_skills.from) - G0);

// build: 17.55 s riser, its downbeat (500.87 f into the file) lands on Plan's stop after the ride
const STOP = at('trail', B.trail.stop.from);
const BUILD_FROM = at('terrain', B.terrain.e3_c11_stop.from) - 6;
const BUILD_OFFSET = Math.max(0, Math.round(BUILD_FROM - (STOP - 500.87)));
// after the stop: the groove's A section (file frame 532.17 = a bar line) starts exactly on STOP
const A_FILE = 532;
// resolve: hit 125.22 f into the file lands on the logo hit
const RESOLVE_FROM = Math.round(END_LOGO - 125.22);

export const MUSIC: MusicCue[] = [
  // ambience bed (survives bgm=false)
  {from: 0, to: EP03_DURATION, src: 'audio/sfx/outdoor_ambience_loop.wav', volume: 0.2, kind: 'ambience', loop: true, fadeIn: 6, fadeOut: 24},
  // groove
  groove(G0, DAB + 1, {fadeIn: 0, fadeOut: 1}), // hard stop on the tip-over thud
  groove(RESUME, BUILD_FROM + 24, {fadeIn: 6, fadeOut: 24}),
  {from: BUILD_FROM, to: STOP + 8, src: 'audio/music/ep03_build.wav', volume: 0.42, offset: BUILD_OFFSET, fadeIn: 20, fadeOut: 4, duck: DUCK},
  groove(STOP, Math.min(END.card + 40, RESOLVE_FROM + 30), {offset: A_FILE, fadeIn: 0, fadeOut: 14}),
  {from: RESOLVE_FROM, to: EP03_DURATION, src: 'audio/music/ep03_resolve.wav', volume: 0.55, fadeIn: 2, fadeOut: 12},
];

export const SFX_GLOBAL: SfxCue[] = [
  sfx('whoosh_long', TEASER.rewind, 0.3), // rewind out of the cold open
  sfx('whoosh_short', TITLE.at + 2, 0.3),
  sfx('bass_impact', TITLE.hit, 0.45),
  sfx('action_impact', TITLE.sub, 0.25),
  sfx('whoosh_short', TITLE.out, 0.2),
  sfx('bass_impact', END.card + 10, 0.3), // SPEED. slam
  sfx('r4ge_impact', END_LOGO, 0.35),
];

export const SFX_CUES: SfxCue[] = [
  ...SFX_GLOBAL,
  ...SFX_hesitation,
  ...SFX_know,
  ...SFX_body,
  ...SFX_drill1,
  ...SFX_drill2,
  ...SFX_drill3,
  ...SFX_terrain,
  ...SFX_trail,
];
export const sfxFor = (_bgm: boolean): SfxCue[] => SFX_CUES;
export {SCENES};
