# The R4GE Code — audio

Everything you hear in the episode is either **synthesised in this repo** (all SFX and music, by
`scripts/gen_audio.py`) or **the Captain's VO** (Sarvam AI TTS, by `scripts/gen_vo.py`). There are
no samples, stock libraries or Freesound downloads.

```
public/audio/sfx/*.wav          SFX library (48 kHz, 16-bit, stereo) + manifest.json
public/audio/music/*.wav        music stems (48 kHz, 16-bit, stereo) + manifest.json
public/audio/vo/<id>.wav        processed VO lines (48 kHz, 24-bit, mono)
public/audio/vo/raw/<id>.wav    raw Sarvam takes + <id>.json (the exact request) — the cache
public/subtitles/ep01.srt|.vtt  subtitle files
src/audio/AudioManager.tsx      the only place <Audio> is mounted
src/audio/sfx-manifest.json     copy of the SFX manifest (imported statically)
src/audio/music-manifest.json   copy of the music manifest (BPM, sections, hit times)
src/episodes/ep01/vo-timings.json  per-line durations + caption-word timings
```

## 1. Regenerate everything

```bash
pip install numpy soundfile scipy faster-whisper     # once (scipy was not preinstalled)
python3 scripts/gen_audio.py                         # all SFX + music  (~12 s, deterministic)
python3 scripts/gen_audio.py sfx | music | <name>…   # subsets, e.g. `bass_impact trap_bed`
python3 scripts/gen_vo.py ep01                       # VO: only calls the API for new/changed lines
python3 scripts/gen_vo.py ep01 --process-only        # re-run trim/normalise on cached raw takes
python3 scripts/gen_vo.py ep01 --only 03_parathas --force   # paid re-take of one line
python3 scripts/align_vo.py ep01                     # whisper alignment -> vo-timings.json
node scripts/make-subs.mjs ep01 ['{"02_valentino":245}' | placement.json]  # -> SRT + VTT
```

`gen_audio.py` is fully deterministic (fixed seeds): re-running produces byte-identical files.
`gen_vo.py` caches raw API takes keyed by the exact request, so re-running costs nothing; only
`--force`, a changed text/pace/speaker, or a deleted raw file triggers a (paid) API call.

## 2. SFX library

`peakSec` is the **sync point**: AudioManager places the file so that instant lands on the cue's
`at` frame (the transient for hits, the END for risers, mid-swell for whooshes, the closest point
for the pass-by). All files peak at −3.0 dBFS (sample peak); RMS is over the whole file.

| file (`audio/sfx/…wav`) | category | use | peakSec | dur s | RMS dB |
|---|---|---|---|---|---|
| `record_scratch` | comedic | Vinyl scratch ("wikka" back-forth strokes) — reality-check cut S2, music interruption S4 | 0.065 | 0.85 | −14.4 |
| `camera_shutter` | comedic | Shutter open click + curtain + close click — every BRO CAM freeze | 0.000 | 0.22 | −27.3 |
| `bass_pluck_comedic` | comedic | Dry "boing" pluck with spring wobble — comic beat at the dhaba / Captain stare | 0.001 | 0.70 | −11.3 |
| `bubble_pop` | comedic | Thought-bubble pop (Captain taps the bubble, S4) | 0.001 | 0.33 | −24.5 |
| `game_damage` | game | 8-bit crunch hit — **−1000 AURA** | 0.000 | 0.55 | −14.8 |
| `descending_tone` | game | Retro "aura draining" fall 660→110 Hz — bar drains after −1000 | 0.006 | 1.25 | −11.5 |
| `achievement_unlocked` | game | Bright C-E-G-C arpeggio + sparkles — **+1000 AURA** | 0.001 | 2.30 | −20.2 |
| `soft_chime` | ui | Two-note confirmation (E6, B6) — "REGROUP SAFELY", route pin | 0.001 | 2.58 | −18.2 |
| `notification_ping` | ui | Playful "bloop-bling" — outro "SEND THIS…" | 0.001 | 1.07 | −17.8 |
| `tick_typing` | ui | HUD readout ticks (~16 over 1.2 s) — BRO CAM readouts, route map | 0.000 | 1.24 | −31.5 |
| `whoosh_short` | transition | Swept band-noise L→R — pop-ins, labels, quick cuts | 0.260 | 0.93 | −24.7 |
| `whoosh_long` | transition | Deeper whoosh + rumble — whip transitions, crash zoom | 0.800 | 1.62 | −23.2 |
| `riser_cinematic` | riser | 2.5 s riser (noise sweep + rising octaves, accelerating tremolo) — into the S1 headline | 2.500 | 2.50 | −22.9 |
| `suspense_riser` | riser | 1.5 s dark cluster riser — S4 "lost your group?" | 1.500 | 1.50 | −19.9 |
| `bass_impact` | impact | Sub drop (156→46 Hz) + click + harmonic body — headline slam | 0.000 | 2.40 | −19.3 |
| `action_impact` | impact | Trailer boom + debris rattle — thought-bubble explosion | 0.000 | 3.65 | −20.7 |
| `deep_hit` | impact | Dark low boom, long tail — S6 "DISCIPLINE OVER EGO" | 0.003 | 5.36 | −17.4 |
| `r4ge_impact` | brand | Signature logo hit: 0.3 s reverse swell → sub + metallic anvil + growl + long tail | 0.300 | 5.02 | −23.1 |
| `crowd_cheer` | crowd | Stadium roar (formant noise + whistles + claps); roar ≈2.7 s + reverb tail | 0.350 | 5.05 | −19.7 |
| `tea_clink` | foley | Chai glass clink + small second touch — dhaba reveal | 0.000 | 1.33 | −24.5 |
| `engine_group_ambience` | engine | **8 s seamless loop**: 2 singles + 2 twins cruising + faint inline-4, road/wind | 0.000 | 8.00 | −27.2 |
| `engine_rev` | engine | Bro's impatient double blip (inline-4); sync = top of 1st blip, 2nd at +0.58 s | 0.300 | 2.13 | −17.7 |
| `engine_passby` | engine | One bike passing L→R with Doppler; sync = closest point | 1.600 | 3.76 | −27.1 |
| `engine_fade_out` | engine | Single-cylinder idle (putt-putt) → ignition off at 2.1 s → cooling ticks | 0.000 | 4.11 | −28.2 |
| `dhaba_ambience` | ambience | **8 s seamless loop**: distant highway, murmur, steel utensils, faint horn (5.1 s) | 0.000 | 8.00 | −23.3 |

Loops are built so the last sample flows into the first (periodic engine pulse trains, circular
reverb/high-pass, equal-power crossfade for noise); use them as `MusicCue` with `kind:'ambience',
loop:true`, or as `SfxCue` with `loop:true, duration:N`.

## 3. Music stems (original, royalty-free)

All four are peak-normalised to −1.5 dBFS. Exact numbers are in `src/audio/music-manifest.json`.

### `trap_bed.wav` — cinematic trap bed, **140 BPM, half-time** (clap on beat 3), F minor
56.45 s = 32 bars + 1.6 s ring-out. Beat = 0.428571 s, bar = 1.714286 s (51.43 frames).
Beat 0 = file start (t = 0). Progression Fm – D♭ – B♭m – C, two bars each.

| section | bars | start s | start frame (`offset`) | layers |
|---|---|---|---|---|
| intro | 1–4 | 0.000 | 0 | pad, soft hats |
| A | 5–12 | 6.857 | 205.7 | + kick, clap, hats, 808 |
| B | 13–20 | 20.571 | 617.1 | + hat rolls, dark bell motif |
| breakdown | 21–24 | 34.286 | 1028.6 | pad, 808, bell (no drums) |
| C | 25–31 | 41.143 | 1234.3 | full |
| end | 32 | 53.143 | 1594.3 | kick + 808 + pad, ring-out |

The 808 glides into the next root on the last 808 hit of every 4th bar. Start a cue at any bar line
(`offset = round(bar_index * 51.43)`) and it lands on the grid; bars 5–12 and 13–20 are 8-bar
blocks that can be chained.

### `orchestral_fantasy.wav` — "racing glory" (6.5 s, D major, synth-orchestral)
0–1.2 s timpani roll crescendo → brass stabs at **1.20** and **1.48 s** → big hit + crash at
**1.76 s** (strings swell) → pickup 3.40 s → final hit + crash **3.80 s** → fades 5.7–6.5 s.
Intended to be cut hard by `record_scratch` for the reality check.

### `action_sting.wav` — trailer braam (3.3 s)
BRAAM + drum at **0.0**, hits at **1.0, 1.25, 1.5**, final hit + metal at **2.0 s**, fade 2.9 s.

### `cinematic_warm.wav` — Scene 5 build (11.5 s, **104 BPM**, D major)
Dadd9 – Bm7 – Gmaj7 – Asus4 → D. Pad + plucked 8th-note arpeggio from 0; soft kick pulse joins at
**4.615 s** (bar 3); **resolution hit (D) at 9.231 s** (bar 5 downbeat); ring-out, faded by 11.5 s.
Bar = 2.3077 s (69.2 frames).

## 4. VO — Captain (Sarvam AI)

* Model **bulbul:v3**, speaker **"aditya"**, `en-IN`, **pace 0.95**, 48 kHz (client choice — keep).
* Post-processing (`gen_vo.py`): 70 Hz HPF, isolated-click suppression, trim to ≈40 ms
  head/tail (internal "…" pauses kept), 8 ms edge fades, loudness → ≈ −16 LUFS (BS.1770
  K-weighted, gated) with a soft −3 dBFS peak ceiling (most lines land at −16 to −17.4 LUFS
  because the ceiling engages).
* Pronunciation checked by transcribing every take with whisper `small.en` **without** a prompt.
  "parathas", "MotoGP", "Valentino" came back correct as written. `10_aura` came back as "…gives
  you honor?" with a stray pause after "know"; the TTS text is respelled to
  `"You know what actually gives you... aura?"` (captions unchanged) — now transcribes exactly.

| line | dur s | frames | whisper match |
|---|---|---|---|
| 01_hook | 7.61 | 229 | 1.000 |
| 02_valentino | 1.45 | 44 | 1.000 |
| 03_parathas | 3.12 | 94 | 0.986 ("we are") |
| 04_thisguy | 1.07 | 33 | 1.000 |
| 05_onebad | 4.78 | 144 | 1.000 |
| 06_backoff | 4.16 | 125 | 1.000 |
| 07_lost | 1.17 | 36 | 1.000 |
| 08_furious | 3.08 | 93 | 0.987 ("you are") |
| 09_plan | 2.05 | 62 | 0.962 ("we will") |
| 10_aura | 2.60 | 78 | 1.000 |
| 11_predictably | 5.05 | 152 | 1.000 |
| 12_throttle | 1.92 | 58 | 1.000 |
| 13_ride | 2.64 | 80 | 1.000 |
| 14_send | 1.43 | 43 | 1.000 |
| 15_who | 1.95 | 59 | 1.000 |

(The < 1 scores are only whisper expanding contractions; the audio says "we're / you're / we'll".)

**Placement warning:** at the script's `targetStart`s four lines overlap the next one
(01→02 by 0.16 s, 02→03 by 0.13 s, 05→06 by 0.18 s, 06→07 by 0.22 s) and the hook runs to 7.9 s
(into Scene 2). A conflict-free placement with ≥ 8-frame gaps (frames):
`{"01_hook":8,"02_valentino":245,"03_parathas":297,"04_thisguy":399,"05_onebad":440,"06_backoff":592,"07_lost":725,"08_furious":769,"09_plan":870,"10_aura":942,"11_predictably":1028,"12_throttle":1242,"13_ride":1308,"14_send":1398,"15_who":1452}`
— or re-take selected lines faster: `python3 scripts/gen_vo.py ep01 --only 01_hook --pace 1.1`.

### Word timings (`vo-timings.json`)
`align_vo.py` transcribes each file with faster-whisper (`small.en`, cpu, int8,
`word_timestamps=True`; audio passed as a float32 16 kHz array because the installed PyAV cannot
decode), maps the **caption** tokens onto whisper words with a character-level sequence match
(robust to "MOTOGP" vs "Moto GP"), interpolates unmatched tokens, then corrects whisper's habit of
gluing pauses onto neighbouring words: silent gaps ≥ 80 ms in the audio are snapped to the nearest
word boundary and each phrase is re-mapped onto its true span. Times are seconds from the start of
the VO file; `global frame = voStart + round(startSec * 30)`.

## 5. AudioManager (`src/audio/AudioManager.tsx`)

```tsx
<AudioManager sfx={SFX_CUES} music={MUSIC_CUES} vo={VO_CUES} bgm={props.bgm ?? true} />
sfx('bass_impact', at('hook', 118), 0.8)        // helper; SFX.bass_impact === 'audio/sfx/bass_impact.wav'
```

* **SFX:** `Sequence.from = round(at − peakSec·fps − OUTPUT_AUDIO_OFFSET_F)`. If that is < 0 the head is
  trimmed so the peak still lands on `at`. Optional extras: `duration`, `fadeOut`, `loop`.
* **Music:** `from/to`, `volume`, `fadeIn/fadeOut` (smoothstep), `offset` (frames into the file).
  Extras: `kind: 'ambience'` (kept when `bgm=false`, ducks only to 0.6), `duck`, `loop`.
* **Ducking:** every music cue is multiplied by `1 − (1 − 0.3)·k(frame)`, where `k` ramps 0→1 over
  the 6 frames *before* a VO cue starts and 1→0 over the 6 frames after it ends; VO gaps < 15
  frames stay ducked (no pumping between back-to-back lines).
* **`bgm=false`** drops `kind:'music'` cues only — SFX, VO and ambience beds are identical.
  Render the no-music version with `--props='{"bgm":false}'`.

### Output offset (measured)
`OUTPUT_AUDIO_OFFSET_F = 0` — **measured, not assumed**. `dev-audio-sync` (6 sharp probes:
camera_shutter, game_damage, bass_impact, tea_clink, bubble_pop, riser end) was rendered with this
pipeline (Remotion 4.0.550, h264 + AAC 256 kbps, 48 kHz, MP4), its audio extracted with ffmpeg and
each source file cross-correlated against it: every probe landed at **+0 samples** (residual
≤ 0.05 f, which is the rounding of `Sequence.from`). The same holds in the full `dev-audio-mix`
(5 probes incl. r4ge_impact and the riser-end placement). The AAC encoder priming (2048 samples =
1.28 f) IS present in the stream but is declared in the MP4 edit list, which ffmpeg/browsers/
QuickTime honour. A player that ignores edit lists would hear audio 1.28 f late — not worth
compensating. Re-measure if Remotion, codec, sample rate or container change:

```bash
npx remotion render dev-audio-sync out/dev/audio-sync.mp4 --scale=0.25
ffmpeg -i out/dev/audio-sync.mp4 -vn -ac 1 -ar 48000 out/dev/audio-sync.wav
# cross-correlate each public/audio/sfx/<probe>.wav against the render around its cue frame
```

## 6. Mixing levels (recommended starting points, `volume` multipliers)

| layer | level | notes |
|---|---|---|
| VO | 1.0 | lines are ≈ −16 LUFS; everything else sits under them |
| trap_bed | 0.35–0.5 | ducked ×0.3 under VO (≈ −10 dB) |
| orchestral_fantasy / action_sting | 0.5–0.7 | short, between lines; ducks too if VO overlaps |
| cinematic_warm | 0.45–0.6 | Scene 5 under two VO lines |
| engine_group_ambience | 0.25–0.4 | `kind:'ambience'`; lower to 0.15 under dialogue-heavy shots |
| dhaba_ambience | 0.3–0.45 | `kind:'ambience'` |
| impacts (bass/deep/action/r4ge) | 0.7–0.9 | one big hit at a time; they carry a lot of sub |
| comedic/game SFX | 0.5–0.8 | `descending_tone` 0.3–0.4 (it is dense) |
| UI (ticks, chime, ping) | 0.3–0.6 | ticks 0.3–0.5 |
| whooshes / risers | 0.4–0.6 | |

The `dev-audio-mix` preview uses these and peaks at −2.4 dBFS with no clipping.
Silence is a tool: leave the Captain's stares (Scene 3, Scene 6 between lines) unscored.

## 7. Licensing

* **SFX + music:** 100 % synthesised by `scripts/gen_audio.py` from oscillators, filtered noise and
  synthetic reverb written for this project — no samples, loops or third-party recordings. They
  are original works of the project and free for commercial use on any platform; no attribution
  needed. (Content ID: nothing here is registered, so there is nothing to match.)
* **VO:** generated with Sarvam AI (bulbul:v3, voice "aditya"). Usage is governed by Sarvam's terms
  for the account that made the requests — **the client should confirm that their Sarvam plan
  permits commercial use / distribution on Instagram & YouTube** before publishing.
* **Subtitles:** derived from the project's own script.
