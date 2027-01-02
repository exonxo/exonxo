import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS, FONTS} from '../brand/tokens';
import {AudioManager, MusicCue, SfxCue, VoCue, sfx} from '../audio/AudioManager';
import timings from '../episodes/ep01v1/vo-timings.json'; // v1 lines (02_valentino …) are the mix test material

/** Dev previews owned by the "audio" workstream. Each entry is registered in Root as a composition
 *  with id "dev-audio-<id>" (1080x1920, 30fps). */

const voLine = (id: string, from: number): VoCue => {
  const l = timings.lines.find((x) => x.id === id)!;
  return {id, from, src: l.file, durationInFrames: l.durationFrames};
};

type Marker = {at: number; label: string; color?: string};

const CueBoard: React.FC<{markers: Marker[]; total: number; title: string; vo?: VoCue[]}> = ({markers, total, title, vo = []}) => {
  const frame = useCurrentFrame();
  const W = 940;
  return (
    <AbsoluteFill style={{background: COLORS.bg, fontFamily: FONTS.mono, color: COLORS.white}}>
      <div style={{position: 'absolute', top: 280, left: 70, fontSize: 40, color: COLORS.grey}}>{title}</div>
      <div style={{position: 'absolute', top: 340, left: 70, fontSize: 120, fontWeight: 800}}>F {String(frame).padStart(3, '0')}</div>
      {/* timeline */}
      <div style={{position: 'absolute', top: 560, left: 70, width: W, height: 4, background: '#333'}} />
      {markers.map((m, i) => (
        <div key={i} style={{position: 'absolute', top: 540 + (i % 4) * 26, left: 70 + (m.at / total) * W, width: 3, height: 44 - (i % 4) * 6, background: m.color ?? COLORS.red}} />
      ))}
      {vo.map((v) => (
        <div key={v.id} style={{position: 'absolute', top: 650, left: 70 + (v.from / total) * W, width: (v.durationInFrames / total) * W, height: 14, background: COLORS.green, opacity: 0.6}} />
      ))}
      <div style={{position: 'absolute', top: 520, left: 70 + (frame / total) * W, width: 4, height: 160, background: COLORS.white}} />
      {/* flashing cue names: full brightness ON the cue frame, decays over 12 frames */}
      {markers.map((m, i) => {
        const d = frame - m.at;
        if (d < 0 || d > 14) return null;
        const o = Math.exp(-d / 5);
        return (
          <div key={`f${i}`} style={{position: 'absolute', top: 800 + (i % 3) * 150, left: 70, right: 160, fontFamily: FONTS.headline, fontStretch: FONTS.headlineStretch, fontWeight: 900, fontSize: d === 0 ? 92 : 80, lineHeight: 1, textTransform: 'uppercase', color: m.color ?? COLORS.red, opacity: o}}>
            {m.label}
          </div>
        );
      })}
      {/* hard white flash on exact cue frames for frame-accurate sync checks */}
      {markers.some((m) => m.at === frame) ? <AbsoluteFill style={{border: '24px solid white'}} /> : null}
      {vo.map((v) => {
        const l = timings.lines.find((x) => x.id === v.id)!;
        const t = (frame - v.from) / 30;
        const w = l.words.filter((x) => x.startSec <= t && t < l.durationSec + 0.2);
        if (t < 0 || t > l.durationSec + 0.2) return null;
        return (
          <div key={`c${v.id}`} style={{position: 'absolute', top: 1250, left: 70, right: 160, fontFamily: FONTS.body, fontWeight: 900, fontSize: 64, lineHeight: 1.1}}>
            {w.map((x) => x.text).join(' ')}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 'mix' (~10 s showcase)
const MIX_SFX: SfxCue[] = [
  sfx('camera_shutter', 30, 0.9),
  sfx('bass_impact', 45, 0.8),
  sfx('riser_cinematic', 96, 0.55), // riser ENDS on 96 ...
  sfx('record_scratch', 96, 0.8), // ... where the scratch cuts the music
  sfx('tea_clink', 104, 0.6),
  sfx('game_damage', 170, 0.75),
  sfx('descending_tone', 176, 0.35),
  sfx('achievement_unlocked', 214, 0.6),
  sfx('notification_ping', 248, 0.6),
  sfx('r4ge_impact', 275, 0.9),
];
const MIX_MUSIC: MusicCue[] = [
  {from: 0, to: 96, src: 'audio/music/trap_bed.wav', volume: 0.5, fadeIn: 8, fadeOut: 2, offset: 206 /* section A */},
  {from: 104, to: 300, src: 'audio/sfx/dhaba_ambience.wav', volume: 0.4, fadeIn: 10, fadeOut: 20, kind: 'ambience', loop: true},
  {from: 0, to: 96, src: 'audio/sfx/engine_group_ambience.wav', volume: 0.35, fadeOut: 4, kind: 'ambience', loop: true},
  {from: 180, to: 300, src: 'audio/music/trap_bed.wav', volume: 0.45, fadeIn: 10, fadeOut: 25, offset: 617 /* section B */},
];
const MIX_VO: VoCue[] = [voLine('02_valentino', 110), voLine('15_who', 222)];

const Mix: React.FC = () => (
  <>
    <AudioManager sfx={MIX_SFX} music={MIX_MUSIC} vo={MIX_VO} />
    <CueBoard
      title="dev-audio-mix · music ducks under VO"
      total={300}
      vo={MIX_VO}
      markers={MIX_SFX.map((c) => ({at: c.at, label: c.src.split('/').pop()!.replace('.wav', '')}))}
    />
  </>
);

// ---------------------------------------------------------------- 'sync' (sharp probes for offset measurement)
// Sharp transients only, no music: render, extract audio, cross-correlate each source file against
// the render to measure where its sync point landed (docs/AUDIO.md → "Output offset").
export const SYNC_PROBES: SfxCue[] = [
  sfx('camera_shutter', 30),
  sfx('game_damage', 75),
  sfx('bass_impact', 120),
  sfx('tea_clink', 165),
  sfx('bubble_pop', 210),
  sfx('riser_cinematic', 270), // riser end: checks the "peak = end" placement
];
const Sync: React.FC = () => (
  <>
    <AudioManager sfx={SYNC_PROBES} music={[]} vo={[]} />
    <CueBoard title="dev-audio-sync · probes" total={300} markers={SYNC_PROBES.map((c) => ({at: c.at, label: c.src.split('/').pop()!.replace('.wav', '')}))} />
  </>
);

// ---------------------------------------------------------------- 'duck' (music-only + one VO line)
// Verifies the ducking envelope: music should sit at x0.3 from frame 60 to 96 with 6-frame ramps.
const DUCK_VO: VoCue[] = [voLine('07_lost', 60)];
const Duck: React.FC = () => (
  <>
    <AudioManager sfx={[]} music={[{from: 0, to: 150, src: 'audio/music/trap_bed.wav', volume: 0.5, offset: 206}]} vo={DUCK_VO} />
    <CueBoard title="dev-audio-duck · trap ducks under VO" total={150} vo={DUCK_VO} markers={[{at: 60, label: 'VO in', color: COLORS.green}, {at: 96, label: 'VO out', color: COLORS.green}]} />
  </>
);

// ---------------------------------------------------------------- 'ep02' (Episode 02 pack audition, ~38 s)
// Groove (pickup + bars) with foley on top -> tape-stop -> the five intro stings -> the lighter beat in
// silence -> reactions -> warm resolve with the group laugh on the resolve hit. Names: docs/AUDIO.md §8.
const EP02_SFX: SfxCue[] = [
  sfx('alarm_clock', 45, 0.45),
  sfx('notification_ping', 120, 0.5),
  sfx('clock_tick_loop', 150, 0.6, {duration: 60, loop: true}),
  sfx('motorcycle_arrival', 230, 0.8), // stop at 230, engine off ~293
  sfx('music_stop', 330, 0.7),
  sfx('sting_latif', 360, 0.8),
  sfx('sting_chaprii', 450, 0.8),
  sfx('engine_rev_r15', 520, 0.6),
  sfx('sting_creator', 570, 0.8),
  sfx('sting_plan', 660, 0.8),
  sfx('sting_nomad', 765, 0.8),
  sfx('lighter_click', 870, 0.9), // must cut through silence
  sfx('collective_sigh', 900, 0.7),
  sfx('censor_beep_short', 945, 0.25),
  sfx('contract_cancel', 975, 0.7),
  sfx('group_groan', 1010, 0.8),
  sfx('group_laugh', 1050 + 131, 0.7), // on the ep02_resolve hit (resolveFrame 130.9)
];
const EP02_MUSIC: MusicCue[] = [
  {from: 0, to: 332, src: 'audio/music/ep02_groove.wav', volume: 0.5, fadeOut: 2},
  {from: 0, to: 330, src: 'audio/sfx/morning_ambience.wav', volume: 0.3, fadeIn: 10, fadeOut: 6, kind: 'ambience', loop: true},
  {from: 1050, to: 1280, src: 'audio/music/ep02_resolve.wav', volume: 0.55},
];
const Ep02: React.FC = () => (
  <>
    <AudioManager sfx={EP02_SFX} music={EP02_MUSIC} vo={[]} />
    <CueBoard title="dev-audio-ep02 · Ep02 pack" total={1280} markers={EP02_SFX.map((c) => ({at: c.at, label: c.src.split('/').pop()!.replace('.wav', '')}))} />
  </>
);

export const previews: {id: string; component: React.FC; durationInFrames: number}[] = [
  {id: 'duck', component: Duck, durationInFrames: 150},
  {id: 'mix', component: Mix, durationInFrames: 300},
  {id: 'sync', component: Sync, durationInFrames: 300},
  {id: 'ep02', component: Ep02, durationInFrames: 1280},
];
