import React from 'react';
import {Audio, Sequence, staticFile, useVideoConfig} from 'remotion';
import sfxManifest from './sfx-manifest.json';

/**
 * The R4GE Code — central audio layer. Scenes never embed <Audio>; the episode passes ONE cue table
 * (sfx / music / vo) to <AudioManager/>. See docs/AUDIO.md for the library and mixing levels.
 *
 * Placement formula for SFX (all in frames, float until the very last step):
 *   Sequence.from = round(at − peakSec·fps − OUTPUT_AUDIO_OFFSET_F)
 * `peakSec` is the file's designed sync point (transient / end of a riser) from sfx-manifest.json,
 * so the AUDIBLE HIT lands on `at`, not the file start.
 */

/**
 * Constant latency of the final rendered audio track relative to the video, in frames (AAC encoder
 * priming etc.). Measured by cross-correlating the source SFX files against the audio extracted
 * from a render of `dev-audio-sync` (see docs/AUDIO.md → "Output offset").
 * MEASURED 2026-12-20 for this pipeline (Remotion 4.0.550, h264 + AAC 256k, 48 kHz, MP4): 0 samples
 * on 6 probes (dev-audio-sync) and 6 probes in dev-audio-mix. The AAC priming (2048 smp = 1.28 f) is
 * declared in the MP4 edit list, so edit-list-aware players (ffmpeg, browsers, QuickTime) need no
 * compensation. Re-measure if the Remotion version, audio codec, sample rate or container changes.
 */
export const OUTPUT_AUDIO_OFFSET_F = 0;
/** The same latency applies to music and VO; they are shifted by the rounded value (0 = no-op). */
const OUT_SHIFT_F = Math.round(OUTPUT_AUDIO_OFFSET_F);

/** Music ducking under VO. */
export const DUCK_TO = 0.3; // music gain while the Captain speaks
export const DUCK_RAMP_F = 6; // frames for the duck/release ramps
const DUCK_BRIDGE_F = 15; // VO gaps shorter than this stay ducked (no pumping between lines)

export type SfxCue = {
  at: number; // frame where the SOUND PEAK should land
  src: string; // public path, e.g. 'audio/sfx/bass_impact.wav' (or bare name 'bass_impact')
  volume?: number;
  duration?: number; // frames to play (from the file start); default = whole file
  /** extras */
  fadeOut?: number; // frames, at the end of `duration`
  loop?: boolean; // loop the file for `duration` frames (ambience loops)
};
export type MusicCue = {
  from: number;
  to: number;
  src: string;
  volume: number;
  fadeIn?: number;
  fadeOut?: number;
  offset?: number; // frames into file
  /** extras */
  kind?: 'music' | 'ambience'; // 'ambience' beds survive bgm=false and duck less. default 'music'
  duck?: number; // gain while VO plays; default DUCK_TO for music, 0.6 for ambience, 1 = no duck
  loop?: boolean;
};
export type VoCue = {id: string; from: number; src: string; durationInFrames: number; volume?: number};

type SfxEntry = {file: string; durationSec: number; peakSec: number; energyPeakSec: number; description: string; category: string; loop?: boolean};
const MANIFEST = sfxManifest as Record<string, SfxEntry>;

export type SfxName = keyof typeof sfxManifest;
/** Typed public paths: SFX.bass_impact === 'audio/sfx/bass_impact.wav' */
export const SFX = Object.fromEntries(Object.entries(MANIFEST).map(([k, v]) => [k, v.file])) as Record<SfxName, string>;

const cleanPath = (src: string) => src.replace(/^\/+/, '');
const entryFor = (src: string): SfxEntry | undefined => {
  const s = cleanPath(src);
  if (MANIFEST[s]) return MANIFEST[s];
  const base = s.split('/').pop()!.replace(/\.wav$/, '');
  return MANIFEST[base];
};
const resolveSrc = (src: string) => {
  const e = entryFor(src);
  return cleanPath(e && !src.includes('/') ? e.file : src);
};

/** Frames from file start to the sync point. */
export const sfxPeakFrames = (src: string, fps = 30) => (entryFor(src)?.peakSec ?? 0) * fps;
/** Whole-file length in frames. */
export const sfxDurationFrames = (src: string, fps = 30) => Math.ceil((entryFor(src)?.durationSec ?? 1) * fps);
/** Convenience: build a cue by name. */
export const sfx = (name: SfxName, at: number, volume?: number, extra: Partial<SfxCue> = {}): SfxCue => ({at, src: SFX[name], volume, ...extra});

const smooth = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

/** 0..1 "VO is speaking" envelope at a global frame (ramped, short gaps bridged). */
const makeVoEnvelope = (vo: VoCue[]) => {
  const iv = vo.map((v) => [v.from, v.from + v.durationInFrames] as [number, number]).sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const [a, b] of iv) {
    const last = merged[merged.length - 1];
    if (last && a - last[1] < DUCK_BRIDGE_F) last[1] = Math.max(last[1], b);
    else merged.push([a, b]);
  }
  return (f: number) => {
    let k = 0;
    for (const [a, b] of merged) {
      // reach full duck exactly at VO start, release starting at VO end
      const up = smooth((f - (a - DUCK_RAMP_F)) / DUCK_RAMP_F);
      const down = 1 - smooth((f - b) / DUCK_RAMP_F);
      k = Math.max(k, Math.min(up, down));
    }
    return k;
  };
};

const fadeGain = (local: number, total: number, fadeIn = 0, fadeOut = 0) => {
  let g = 1;
  if (fadeIn > 0) g *= smooth(local / fadeIn);
  if (fadeOut > 0) g *= smooth((total - local) / fadeOut);
  return g;
};

export const AudioManager: React.FC<{sfx: SfxCue[]; music: MusicCue[]; vo: VoCue[]; bgm?: boolean}> = ({sfx: sfxCues, music, vo, bgm = true}) => {
  const {fps} = useVideoConfig();
  const voEnv = React.useMemo(() => makeVoEnvelope(vo), [vo]);

  return (
    <>
      {music
        .filter((m) => bgm || m.kind === 'ambience')
        .map((m, i) => {
          const total = m.to - m.from;
          if (total <= 0) return null;
          const duck = m.duck ?? (m.kind === 'ambience' ? 0.6 : DUCK_TO);
          return (
            <Sequence key={`m${i}`} from={m.from - OUT_SHIFT_F} durationInFrames={total} name={`${m.kind ?? 'music'}:${m.src.split('/').pop()}`} layout="none">
              <Audio
                src={staticFile(cleanPath(m.src))}
                trimBefore={m.offset && m.offset > 0 ? Math.round(m.offset) : undefined}
                loop={m.loop}
                volume={(f) => {
                  const k = voEnv(m.from + f);
                  return m.volume * fadeGain(f, total, m.fadeIn, m.fadeOut) * (1 - (1 - duck) * k);
                }}
              />
            </Sequence>
          );
        })}

      {sfxCues.map((c, i) => {
        const src = resolveSrc(c.src);
        const exact = c.at - sfxPeakFrames(src, fps) - OUTPUT_AUDIO_OFFSET_F;
        let from = Math.round(exact);
        let trim = 0;
        if (from < 0) {
          trim = -from; // cue too early to fit its pre-roll: cut the head so the peak still lands on `at`
          from = 0;
        }
        const fileLen = sfxDurationFrames(src, fps);
        const dur = Math.max(1, c.duration ?? (c.loop ? fileLen : fileLen - trim));
        const vol = c.volume ?? 1;
        return (
          <Sequence key={`s${i}`} from={from} durationInFrames={dur} name={`sfx:${src.split('/').pop()}@${c.at}`} layout="none">
            <Audio
              src={staticFile(src)}
              trimBefore={trim > 0 ? trim : undefined}
              loop={c.loop}
              volume={c.fadeOut ? (f) => vol * fadeGain(f, dur, 0, c.fadeOut) : vol}
            />
          </Sequence>
        );
      })}

      {vo.map((v) => (
        <Sequence key={`v${v.id}`} from={v.from - OUT_SHIFT_F} durationInFrames={v.durationInFrames} name={`vo:${v.id}`} layout="none">
          <Audio src={staticFile(cleanPath(v.src))} volume={v.volume ?? 1} />
        </Sequence>
      ))}
    </>
  );
};
