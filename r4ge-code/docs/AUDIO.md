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

## 8. Episode 02 pack ("Every Riding Group Has These 5 Guys")

Generated by **`scripts/gen_audio_ep02.py`** (additive: imports the Ep01 primitives from
`gen_audio.py`, writes only the names below, refuses to overwrite a non-Ep02 manifest entry).
Ep01 WAVs are untouched (verified byte-identical); the two manifests gain entries with
`"episode": "ep02"` and are copied to `src/audio/` as before, so `sfx('lighter_click', …)` is typed.

```bash
python3 scripts/gen_audio_ep02.py              # all Ep02 SFX + music (~25 s, deterministic: byte-identical re-runs)
python3 scripts/gen_audio_ep02.py sfx | music  # subsets
python3 scripts/gen_audio_ep02.py lighter_click ep02_groove   # named items
```

48 kHz / 16-bit / stereo. SFX peak −3.0 dBFS, music −1.5 dBFS (sample peak). Everything is
synthesised **except** the four human-reaction files (§8.4), which are built from cached source
recordings in `public/audio/sfx/_src/` (licences in `_src/SOURCES.json`). Audition: `dev-audio-ep02`
(`src/dev/audio.preview.tsx`, 1280 frames).

### 8.1 Music grid — 110 BPM, G major family

beat = 0.545455 s (16.36 f) · bar = 2.181818 s (**65.45 f**) · 16th = 0.136364 s · odd 16ths swung +18 ms.

**`audio/music/ep02_groove.wav`** — 95.25 s, playful instrumental hip-hop bed (punchy kick/snare + high
claps, 16th shaker, woodblock call-and-response, bouncy bass with octave pops, EP offbeat stabs, a
light marimba hook). Steady under dialogue: no drops or builds.

| item | sec | frame | notes |
|---|---|---|---|
| first hit (2-beat pickup: woodblock tok-tok, snare build, bass slide) | 0.000 | 0 | |
| **downbeatSec** (bar 1) | **1.0909** | 32.73 | bar *k* starts at `1.0909 + (k−1)·2.181818` s |
| intro (A chords, no hook) | bar 1 | 32.73 | `G6 Em7 Am7 D9` |
| A (hook) | bar 5 | 294.55 | |
| B | bar 13 | 818.18 | `Cmaj7 Cm6 Bm7 D9` (the cheeky minor iv) |
| A-sparse (no woodblocks, hook every 4th bar) | bar 21 | 1341.82 | densest-dialogue zone |
| B | bar 29 | 1865.45 | |
| A | bar 37 | 2389.09 | |
| ending `Am7 D9`, fill on bar 42 beats 3–4 | bar 41 | 2650.91 | |
| **resolve hit** (G6/9: kick, snare, crash, bass, EP, marimba) | **92.7273** | **2781.82** | bar-43 line; ring-out to 95.25 s |

Phrase-end mini fills on bars 8, 16, 24, 32, 40. Verified by matched-filtering the kick against the
render: 43/43 bar lines carry a kick within 1 ms, all kicks within 0.3 ms of the (swung) 16th grid,
resolve kick at 92.7272 s. Voice band: 1–4 kHz holds 0.3 % of the bed's energy (Ep01 `groove_bed`:
0.1 %) — tonal bus −6 dB bell at 2 kHz, drums −4 dB, EP LP 2.8 kHz, claps HP 2.5 kHz.
To start the bed so bar 1 lands on frame F: `from = F − 33` (`offset: 0`); to enter at bar k without
the pickup: `offset = round(32.73 + (k−1)·65.45)`.

**`audio/music/ep02_resolve.wav`** — 7.29 s warm ending phrase (EP + marimba melody, shaker/clap,
woodblock pickup): bar 1 `Cmaj7` at 0.000 · bar 2 `D7sus4 → D7` at 2.1818 · **RESOLVE `G6/9` at
4.3636 s (frame 130.91)** · ring-out faded by 7.29 s. Starts on a downbeat (no pickup) and shares the
groove's tempo/key, so it can follow a groove bar line. The Ep01 `r4ge_sting` (E minor, 116 BPM) is
reused for the logo; it is a separate hit, not on this grid.

### 8.2 Intro stings + music interruption (in `audio/sfx/`, category `sting`/`comedic`)

They live in the SFX library so cues are typed and `peakSec`-placed; note that `bgm=false` keeps SFX,
so a no-music render keeps the stings unless the episode leaves them out. Each ≤ 3 s, 110 BPM / G.

| file | dur s | sync | what |
|---|---|---|---|
| `sting_latif` | 2.50 | 0.000 | Lazy G-maj9 EP arpeggio that tape-slows and sags ~9 semitones flat by ~2 s (sleepy) |
| `sting_chaprii` | 2.96 | 0.000 | Cheeky desi-street swagger: an **original** dhol bounce (dagga/tilli, triplet swing) + bright tumbi-like G riff, then a sub **bass drop on beat 4 (1.636 s)**. Ours; does not quote any song (the client adds the trending "I am a chapri" audio in Instagram) |
| `sting_creator` | 2.79 | 0.000 | Camera-shutter rhythm on 16ths + light kick/clap → sparkle arpeggio G6–B7 at 1.636 s |
| `sting_plan` | 2.97 | 0.000 | Calm low brass G – C/G – G with soft timpani (hits 0, 1.091, 1.636 s): dependable, quietly heroic |
| `sting_nomad` | 2.95 | 0.000 | Lazy lo-fi: dusty EP Cmaj9 → G6/9, tape wow, vinyl crackle, laid-back late snare |
| `music_stop` | 0.76 | 0.000 | Tape-stop: a G-major groove chunk slows to a halt (~0.69 s) + needle-off zip + thunk. Cue it on the frame the groove cue ends |

### 8.3 Ep02 SFX

`peakSec` = sync point as in §2. RMS over the whole file (short transients read low).

| file | cat | peakSec | dur s | RMS dB | use |
|---|---|---|---|---|---|
| `alarm_clock` | foley | 0.000 | 2.99 | −16.2 | Old twin-bell wind-up alarm, hammer ~17 Hz for 2.2 s + ring-out (Latif asleep) |
| `clock_tick_loop` | foley | 0.250 | 2.00 | −42.1 | **loop**: tick at 0.25 s, tock at 1.25 s (1/s). Clock 6:20 → 6:45 montage |
| `motorcycle_arrival` | engine | **3.200** | 7.01 | −30.4 | CB350RS-style single arrives from the right: cruise → roll-off → downshift blip 2.05 s → **stop 3.2 s (sync)** → idle → **engine off 5.3 s** → side-stand 6.0 s, cooling tick |
| `engine_rev_r15` | engine | 0.180 | 2.16 | −18.5 | R15-style high-revving 155 cc single: blips topping at 0.18, **0.68 (~11k rpm)**, 1.15 s |
| `racing_countdown` | game | **1.636** | 2.73 | −11.0 | 3 beeps A5 at 0 / 0.545 / 1.091 s (one beat each) + high GO (A6) at 1.636 s = sync |
| `censor_beep_short` | comedic | 0.001 | 0.35 | −6.0 | Pure 1000.00 Hz sine (> 99.9 % of energy within ±20 Hz), 2 ms raised-cosine edges, starts/ends at 0 |
| `censor_beep_long` | comedic | 0.001 | 0.60 | −6.0 | Same, 0.60 s. A pure tone is LOUD: start at volume 0.25–0.35 |
| `contract_cancel` | comedic | **0.620** | 1.12 | −18.5 | "Contract terminated": paper rip 0–0.45 s → rubber-stamp thud at 0.62 s (sync) |
| `paper_rip` | comedic | 0.020 | 0.64 | −23.3 | The rip alone |
| `rubber_stamp` | comedic | 0.001 | 0.51 | −16.1 | The stamp alone — itinerary stamps DELAYED / EXTENDED |
| `schedule_error` | ui | 0.002 | 0.63 | −10.5 | Comic "eh-ehh" error buzz (E4, B3 with 28 Hz growl) — itinerary changes |
| `achievement_ok` | ui | 0.001 | 1.36 | −19.8 | Subtle soft mallet D6-G6-B6 + shimmer (e.g. the roadside fix is done) |
| `dry_percussion_hit` | comedic | 0.000 | 0.16 | −23.8 | Dry woodblock + rimshot "tok" (no reverb) |
| `camera_timer_beeps` | ui | **2.250** | 2.62 | −14.6 | Self-timer: 3 slow + 7 fast 2 kHz beeps; sync = LAST beep → `camera_shutter` ~0.15 s later |
| `tripod_open` | foley | 0.200 | 1.72 | −33.4 | Three telescoping slides each ending in a flip-lock snap (0.20 / 0.68 / 1.11 s) + leg-spread clacks 1.45 s |
| `drone_hum` | foley | 0.000 | 4.00 | −16.1 | **loop**: soft quadcopter hover (4 rotors ~186–207 Hz + harmonics, motor whine, airflow) |
| `crickets` | ambience | 0.000 | 6.00 | −22.0 | **loop**: three field crickets (4.1–4.75 kHz) on a faint night bed — "Bro, photos?" … no reply |
| `toolkit_open` | foley | **0.850** | 1.77 | −24.7 | Kit zip (0–0.55 s), flap rustle, tool clatter at 0.85 s (sync) |
| `ratchet_clicks` | foley | 0.000 | 1.34 | −29.5 | Socket ratchet: 3 strokes × 9 pawl clicks (0, 0.45, 0.9 s) |
| `water_bottle_open` | foley | 0.000 | 0.90 | −32.8 | Seal-ring cracks + tiny hiss + cap scrape + bottle crinkle |
| `lighter_click` | foley | **0.028** | **0.103** | −31.2 | **THE comic beat.** Flint-wheel rasp 0–28 ms → spark snap at 28 ms (10→100 % rise 0.27 ms, 14 dB above the rasp) → tiny gas "fff"; dry, 103 ms total. Lands cleanly in silence: cut the music (`music_stop` or a hard cut) ≥ 3 frames before it |
| `morning_ambience` | ambience | 0.000 | 16.00 | −23.2 | **loop**: Kolkata dawn — sparrow/bulbul chatter, myna whistles, distant koel (≈4 s), far city traffic + faint horns, a far conch (10.5 s) |
| `rest_area_ambience` | ambience | 0.000 | 12.00 | −22.3 | **loop**: highway rest area — road hum, wind, vehicles passing (1, 5, 8 s), crow caws, distant truck horn |
| `group_laugh` | crowd | 0.000 | 2.31 | −19.2 | Small all-male crew laugh (dhaba freeze) — see §8.4 |
| `group_groan` | crowd | 0.000 | 1.09 | −19.4 | Disappointed group "Ohhh / Aaah / Haah" sagging downward ("Six sharp!") |
| `collective_sigh` | crowd | 0.000 | 1.69 | −25.2 | Whole-table exhale (Nomad lights up / "everyone slowly turns") |
| `sitcom_laugh` | crowd | 0.000 | 4.33 | −19.2 | Optional classic audience laugh-track (public domain) for a comic button |

Reused from Ep01: `notification_ping` (Latif's "Almost there, bro." banner, group chat), `record_scratch`,
`camera_shutter`, `dhaba_ambience`, `tea_clink`, `whoosh_short` / `whoosh_long`, `r4ge_sting`.

Loops are seamless (circular reverb/filters, wrapped events, equal-power crossfaded noise): at every
loop seam the sample step and the 2nd difference are below the files' own 99th percentile
(clock_tick: the seam sits in silence). Use them as `MusicCue {kind:'ambience', loop:true}` or
`SfxCue {loop:true, duration:N}`.

### 8.4 Laughter / sighs: sources and licences

Brief order: (1) a real CC0/public-domain recording, (2) otherwise layered cast TTS. Result:

* **Public domain, used** (Wikimedia Commons; licence read on each file page on 2026-12-21; originals'
  SHA-256 in `_src/SOURCES.json`):
  * `Lachkonserve 1.ogg` — audience laughter, **"released into the public domain by its author,
    Sleepytomcat … This applies worldwide."** https://commons.wikimedia.org/wiki/File:Lachkonserve_1.ogg
    → `sitcom_laugh` (trimmed) and a quiet −13 dB bed under `group_laugh` (breath/air).
  * `Hm and sigh.ogg` and `Three sighs.ogg` by **ezwa**, via PDSounds — **"released into the public
    domain by its author, ezwa. This applies worldwide."**
    https://commons.wikimedia.org/wiki/File:Hm_and_sigh.ogg ·
    https://commons.wikimedia.org/wiki/File:Three_sighs.ogg → `collective_sigh` (stored as FLAC
    transcodes because libsndfile cannot open their Ogg Skeleton stream).
* **Rejected:** `Small group laughter.ogg` and the lonemonk laugh-track files (CC BY 3.0 — attribution
  required, not CC0/PD), `Menschen-Lachen.ogg` (CC BY-SA), `Lachen Mix MM.ogg` (CC BY / GFDL);
  `Laughter(s).ogg` is CC0 but one high (f0 ≈ 380 Hz, female-range) voice — wrong for this crew.
  No public-domain recording of a small **male** group laughing or groaning was found, so:
* **Cast TTS** (Sarvam bulbul:v3, 12 requests total — 6 laughs, 4 groans + 2 groan re-takes after a
  whisper check heard "You glove" / "Ook"): raw takes + request JSON in `_src/tts/`. `group_laugh` =
  six voices (vijay, sunny, aditya, ashutosh, kabir, varun) staggered 0–0.28 s, panned, 2 s each, room
  reverb, over the PD audience bed; `group_groan` = varun "Ohhh", aditya "Aaah", ashutosh "Haah",
  kabir "Oh" (his "no" cut — it read as a word), 10 % downward pitch sag. Whisper hears the results as
  "Ha ha ha ha ha" and "Oh." — i.e. laughter, not words, but TTS laughs are *spoken* "ha"s:
  keep `group_laugh` at 0.4–0.6 and under the freeze-frame music, not solo.
* No copyrighted laugh track is used anywhere.

### 8.5 Starting levels (Ep02)

| layer | level | |
|---|---|---|
| `ep02_groove` | 0.35–0.5 | ducks ×0.3 under VO |
| stings | 0.6–0.8 | `sting_creator` reads quieter (transient-heavy): +0.1 |
| `ep02_resolve` | 0.5–0.6 | |
| ambience loops | 0.2–0.35 | `kind:'ambience'`; crickets 0.3–0.45 (they ARE the joke) |
| `motorcycle_arrival` | 0.6–0.8 | |
| `engine_rev_r15` | 0.5–0.7 | |
| censor beeps | 0.25–0.35 | pure tone, very dense |
| `lighter_click` | 0.8–1.0 | in silence; nothing else on those frames |
| `group_laugh` / `group_groan` / `collective_sigh` | 0.4–0.7 | short and under the scene; `sitcom_laugh` 0.3–0.5 |
| foley (tripod, toolkit, ratchet, bottle, stamp) | 0.5–0.8 | |

### 8.6 Ep02 licensing

Synthesised files: same as §7 (original, no samples). `sitcom_laugh`, `collective_sigh` and the bed
inside `group_laugh` contain **public-domain** recordings (no attribution required; credited above
anyway). `group_laugh` / `group_groan` / `collective_sigh` contain Sarvam TTS output — same terms
as the VO (§7).

## 9. Episode 03 pack ("Off-Roading 101: Start With the Bike You Own")

Generated by **`scripts/gen_audio_ep03.py`** (additive like §8: imports the Ep01/Ep02 primitives,
writes only the names below, refuses to overwrite a non-Ep03 manifest entry; manifests gain entries
with `"episode": "ep03"` and are copied to `src/audio/`). Ep01/Ep02 WAVs are untouched.

```bash
python3 scripts/gen_audio_ep03.py               # all Ep03 SFX + music (~45 s; byte-identical re-runs; never calls an API)
python3 scripts/gen_audio_ep03.py sfx | music   # subsets;  `… cone_fall ep03_groove` = named items
python3 scripts/gen_audio_ep03.py check         # analysis listen-check: durations, peak/true-peak, RMS, sync,
                                                #   loop seams, 1-4 kHz share of the music, kick-on-every-bar-line
python3 scripts/gen_audio_ep03.py fetch-tts     # the ONLY paid step: requests missing cheer takes (cached in _src/tts/)
scripts/master_mp4.sh out/R4GE-Code-Ep03.mp4 out/R4GE-Code-Ep03-master.mp4   # -14 LUFS / -1.5 dBTP master (§9.6)
```

48 kHz / 16-bit / stereo. SFX peak −3.0 dBFS, music −1.5 dBFS (sample peak), as Ep01/02. Everything is
synthesised except `group_cheer` (§9.4).

### 9.1 Music grid — 115 BPM, D major

beat = 0.521739 s (**15.652 f**) · bar = 2.086957 s (**62.609 f**) · 16th = 0.130435 s · odd 16ths +12 ms swing.
Bar *k* of the groove starts at `1.0435 + (k−1)·2.086957` s = frame `31.30 + (k−1)·62.609`.

**`audio/music/ep03_groove.wav`** — 153.80 s, upbeat adventure-inspired instrumental hip-hop: round
soft kick, light snare + high clap, 16th shaker, tambourine on the backbeat, a clean round bass (sine
+ soft 2nd/3rd harmonics, LP 600 Hz), **light rhythmic steel-string guitar** and soft electronic
textures (detuned-saw pad LP 1.3 kHz, dotted-8th echo blips in B, tiny air swells into sections).
Steady under dialogue: no drops, no builds, no stops.

| section | bars | start s | start frame | what changes |
|---|---|---|---|---|
| pickup (snare ghosts, up-strum, air swell) | — | 0.000 | 0 | 2 beats before bar 1 |
| **downbeat** intro | 1–8 | **1.0435** | **31.30** | bars 1–4 guitar + pad + kick on 1, long bass; 5–8 rim/soft clap, half-time bass |
| A | 9–16 | 17.7391 | 532.17 | full kit, full strum pattern, bouncy bass, fingerpicked answer phrase in bars 10 and 14 |
| A-sparse | 17–24 | 34.4348 | 1033.04 | **dense-teaching zone**: rim + soft clap, half-time legato bass, 5 light strums/bar, no riff |
| B | 25–32 | 51.1304 | 1533.91 | `Em7 G6 D/F# A7sus4`, legato strums, echo blips (bars 27, 31) |
| A-sparse | 33–40 | 67.8261 | 2034.78 | teaching zone |
| A | 41–48 | 84.5217 | 2535.65 | |
| A-sparse | 49–56 | 101.2174 | 3036.52 | teaching zone |
| B | 57–64 | 117.9130 | 3537.39 | |
| A | 65–72 | 134.6087 | 4038.26 | |
| **button hit** (Dadd9: kick, soft crash, let-ring strum, bells) | 73 | **151.3043** | **4539.13** | ring-out to 153.8 s |

A section: `Dadd9 Asus4 Bm7 Gmaj7` (one bar each). Gentle phrase-end fills (4 snare ghosts + a quiet
air swell) on bars 8, 16, …, 72. To land bar 1 on frame F: `from = F − 31`, `offset: 0`; to enter at bar
k without the pickup: `offset = round(31.30 + (k−1)·62.609)` (any 8-bar section start above is a clean
entry; ±0.5 f rounding = ±17 ms). Verified (`check`): a matched filter finds the kick on all 72 bar lines
+ the hit within **0.3 ms**; the 1–4 kHz band holds 1.0 % of the bed's energy (guitar is voice-dipped
−6 dB at 2 kHz with the rest of the tonal bus). With a VO line at 1.0 over the bed at 0.4 ducked
×0.355, speech exceeds music in the 1–4 kHz band by a median 24–33 dB (10th percentile ≥ 11 dB)
over A, A-sparse and B.

**The guitar** (it must read as a guitar, not a synth): each string is a Karplus-Strong loop computed at
an internal rate where the period is an integer, then resampled to 48 kHz, with the loop-filter phase
advance compensated (measured tuning error ≤ 1 cent E2–A5); pick-position comb + velocity-dependent
brightness on the excitation; two slightly detuned "polarisations" per string; strums roll low→high
(down) or high→low over the top 4 strings (up) 5–14 ms apart, each string with a tiny pick scrape;
muted "chk" scratches (T60 50 ms + a felt noise slap); everything through a short body IR (air mode
≈100 Hz, top plate ≈200 Hz, higher plate modes) plus a 13 ms Haas double for width. Strums are gated
by the next strum (fret-hand release, 35 ms), so the rhythm stays tight. Octave-band spectrum of a
down strum: peak at 500 Hz, −4 dB at 1–2 kHz, −10 dB at 4 kHz, −26 dB at 8 kHz.

**`audio/music/ep03_build.wav`** (optional) — 17.55 s, 8 bars from a downbeat at 0 (no pickup), same kit,
guitar and key: `Bm7 G6 D/F# Asus4 | Bm7 Gmaj7 Em7 A7sus4`. Bars 1–2 pulse + long bass, 3–4 half-time,
5–6 full + rising fingerpicked lead, 7–8 soft 4-pulse kick, soft toms on bar 8 beats 3–4 and an air swell.
It plays **instead of** 8 groove bars (it has its own drums). **Next downbeat at 16.6957 s = frame
500.87**: start `ep03_resolve` (or a groove bar line) there and fade the build's tail out within ~6 f.

**`audio/music/ep03_resolve.wav`** — 7.77 s warm ending, starts on a downbeat: bar 1 `Gmaj7` (0.000) ·
bar 2 `A7sus4 → A` (2.0870 s, frame 62.61) · **RESOLVE `Dadd9` at 4.1739 s = frame 125.22** (kick, soft
crash, let-ring strum, round bass, fingerpicked melody lands on D5, bells D6–F#6–A6–D7) · ring-out
faded by 7.77 s. Place it so the resolve frame lands on the success beat / end-card reveal:
`from = F_hit − 125`.

### 9.2 Ep03 SFX

`peakSec` = sync point (AudioManager lands it on `at`). RMS over the whole file.

| file | cat | peakSec | dur s | RMS dB | what / sync |
|---|---|---|---|---|---|
| `cone_place` | foley | 0.033 | 0.47 | −21.3 | soft rubber cone set on concrete: tiny base scuff, soft hollow thud (sync), rim settle +65 ms |
| `cone_fall` | foley | **0.344** | 1.28 | −24.6 | tyre nudges the cone at **0.00**, tip-scrape, hollow "bwomp" **landing (sync)**, bounce +0.21 s, tiny bounce +0.36 s, rocks to rest. Comic but soft |
| `gravel_roll_loop` | foley | 0 | 6.00 | −23.5 | **loop**: slow tyres on light gravel (stone clicks + crunch, 1.5 s wheel rhythm, tyre rumble) |
| `dirt_roll_loop` | foley | 0 | 6.00 | −22.4 | **loop**: slow tyres on dry packed dirt (crumble, fine grit, dusty hush; duller than gravel) |
| `outdoor_ambience_loop` | ambience | 0 | 20.00 | −19.2 | **loop**: rural edge of Kolkata, late morning: gusting light wind, leaf rustle, sparse sparrow/bulbul chirps, bulbul phrases (3.1, 13.7 s), far koel (7.2 s), dog (5 s), crows (11 s), distant cow (16.4 s). **No traffic** |
| `boots_dry_ground` | foley | 0.000 | 1.50 | −23.7 | three boot steps on dry soil at **0.00 / 0.56 / 1.10 s** (heel thud + gritty crunch); sync = first heel |
| `check_tick` | ui | **0.091** | 0.45 | −24.2 | 90 ms felt-tip stroke → soft tick (sync) — checklist items |
| `error_soft` | ui | 0.003 | 0.83 | −16.6 | "not quite": soft E5 → C#5 (slightly flat) at 0 / 0.14 s; not a buzzer — the ✗ posture |
| `confirm_chime` | ui | 0.002 | 1.29 | −17.6 | correct technique: soft rising fourth A5 → D6 (0 / 0.09 s) + shimmer — the ✓ |
| `completion_chime` | ui | **0.210** | 2.04 | −19.9 | drill completed: D5 F#5 A5 D6 at 0 / 0.07 / 0.14 / **0.21 s (sync = top D6)** + sparkle |
| `hazard_soft` | ui | 0.004 | 0.77 | −17.6 | two gentle G#5 pings (0 / 0.16 s), attention not alarm — rocks / ruts / deep patch markers |
| `comedic_perc` | comedic | 0.000 | 0.71 | −16.2 | restrained "ba-dum": low tom + woodblock (sync), soft kick + higher woodblock at 0.13 s; dry — Plan's "this is not an ADV" |
| `whoosh_dir` | transition | **0.340** | 0.99 | −24.2 | soft directional whoosh L → R, sync mid-swell (for R → L use `pan`-swapped copy or mirror the shot) |
| `terrain_reveal` | transition | **1.000** | 3.05 | −23.4 | airy reveal: 1 s swell of air + low sweep → reveal (sync) with a soft A-D-E-A shimmer bloom, airy tail |
| `engine_idle_single` | engine | 0 | 4.00 | −20.7 | **loop**: calm single-cylinder idle, ~1100 rpm (37 firings/loop), seam between two firings |
| `engine_slow_roll_loop` | engine | 0 | 6.00 | −21.7 | **loop**: walking-pace putter in 1st, ~1750 rpm light throttle + faint tyre-on-dirt; calm, never racing |
| `engine_stop_settle` | engine | **2.000** | 4.21 | −25.1 | rolling to a gentle stop: putter + crunch slowing 0–2 s, **STOP at 2.0 s (sync: suspension settle)**, boot down 2.35 s, idling, faded by 4.2 s |
| `group_cheer` | crowd | 0.000 | 2.90 | −23.7 | friendly crew cheer + light applause (§9.4) |

Loops are seamless by construction (events placed with wrap-around, FFT-domain circular filters and
reverb, engine pulse trains with an integer number of firings per loop and the duplicate wrap pulse
removed). `check` verifies every seam: the sample step and 2nd difference at the wrap are below the
file's own 99th percentile, and the >6 kHz energy of the 2 ms around the seam (loop rotated by half)
is below the file's 99.9th percentile (all five: CLEAN). Every one-shot element ends in a raised-cosine
fade (no truncation clicks; checked on spectrograms).

### 9.3 Sync cheat-sheet (frames @ 30 fps, from the file start)

`cone_fall` landing 10.3 f (nudge at 0) · `cone_place` 1.0 f · `check_tick` 2.7 f · `completion_chime`
6.3 f · `whoosh_dir` 10.2 f · `terrain_reveal` 30 f · `engine_stop_settle` 60 f · `ep03_resolve` 125.22 f ·
`ep03_build` next downbeat 500.87 f · groove bar 1 = 31.30 f, bar = 62.609 f, button hit 4539.13 f.

### 9.4 `group_cheer` (cast TTS)

Six Sarvam requests (bulbul:v3, en-IN, pace 1.15, temperature 0.9; raw takes + request JSON in
`_src/tts/cheer_*.{wav,json}`; `gen_audio_ep03.py` never calls the API, `fetch-tts` requests only
missing takes): varun "Shabash! Shabash!", sunny "Yesss! Let's go!", ashutosh "Waah! Waah!", vijay
"Let's gooo!", kabir "Yeah! Nice!", vijay "Whoo! Yeah!". Whisper (`small.en`) hears the takes as
"Shabbosh, Shabbosh!", "Yeses. Let's go.", "Blah, blah." (the sustained "Waah" — kept as a low
layer), "Let's go", "Yeah, nice.", "Ooh, yeah." Layered with 0–0.55 s offsets and pans, over five
synthesised clappers (~5.5 claps/s, fading), small outdoor room; the mix transcribes as "Let's shabash,
let's shabash" — reads as a cheer, not a line. Keep it under the scene (0.45–0.6), not solo.

### 9.5 Starting levels (Ep03 mix; VO at 1.0)

VO lines peak ≈ −14 LUFS momentary. Music sits ≈ 9 LU under speech **before** ducking; set the music
cues' `duck: 0.355` (= −9 dB, the brief's figure; AudioManager's default 0.3 = −10.5 dB is also fine).

| layer | level | notes |
|---|---|---|
| VO | 1.0 | |
| `ep03_groove` / `ep03_build` | 0.35–0.45 | `duck: 0.355`; at 0.4 ≈ −22.7 LUFS open, ≈ −31.7 ducked |
| `ep03_resolve` | 0.5–0.6 | over the final line/end card; it carries the melody |
| `outdoor_ambience_loop` | 0.15–0.25 | `kind:'ambience'`, whole episode |
| `gravel_roll_loop` / `dirt_roll_loop` | 0.25–0.4 | only while wheels roll; under the engine |
| `engine_idle_single` | 0.2–0.35 | parked bikes running; 0.15 under dense dialogue |
| `engine_slow_roll_loop` | 0.3–0.5 | drills / first trail; 0.5–0.6 in the ride with no VO |
| `engine_stop_settle` | 0.5–0.7 | |
| `cone_place` / `boots_dry_ground` | 0.5–0.7 | |
| `cone_fall` | 0.7–0.9 | the comic beat; leave ~0.4 s clear before the Captain's line |
| `comedic_perc` | 0.45–0.6 | in a gap, never on a word |
| `check_tick` | 0.4–0.6 | |
| `confirm_chime` / `error_soft` / `hazard_soft` | 0.25–0.35 | tonal and close to the voice band: keep them between words |
| `completion_chime` | 0.3–0.4 | |
| `whoosh_dir` | 0.4–0.55 | `terrain_reveal` 0.35–0.45 |
| `group_cheer` | 0.45–0.6 | then Creator's "Hold that! One photo!" on top |

### 9.6 Loudness master (`scripts/master_mp4.sh <in.mp4> <out.mp4>`)

Two-pass ffmpeg `loudnorm` of the audio to **−14 LUFS integrated, −1.5 dBTP, LRA ≤ 11** with the video
stream copied (`-c:v copy`, verified bit-identical by MD5), AAC 256 kbps / 48 kHz like the Remotion
renders, then prints before/after (ebur128 with true peak) and checks the targets. Pass 2 runs in
`linear` mode when the gain fits under the peak ceiling, otherwise loudnorm's dynamic mode engages
(the script prints which). Pass 2 aims at −2.0 dBTP (`TP_MARGIN=0.5`) because AAC decoding overshoots
the limited PCM by a few tenths of a dB; the decoded result is what gets checked. Tested on the Ep02
render: before −16.7 LUFS / LRA 2.6 / −1.3 dBTP → after **−14.0 LUFS / LRA 2.2 / −1.7 dBTP**
(dynamic mode: +2.7 dB would have clipped the peaks), audio cross-correlated against the input at 10,
45, 80 s: **0-sample offset**, so the frame sync of §5 survives mastering.

### 9.7 Credits / licensing (Ep03)

All Ep03 files are original and synthesised by `gen_audio_ep03.py` (same terms as §7), except
`group_cheer`, which contains Sarvam TTS output of the cast voices (same terms as the VO, §7) plus
synthesised claps. Small ideas were adapted from the **MIT-licensed** explainer-video audio code
(`core/audio/synth_audio.py`, `mix_master.py`, © 2026 Crazy Mei, github.com/kaomei): the felt-tip
"marker" stroke in `check_tick`, the soft sine "chime"/"radar ping" envelopes behind `confirm_chime` /
`hazard_soft`, the −9 dB voice-ducking figure and the `loudnorm=I=-14:TP=-1.5:LRA=11` master (made
two-pass/linear here). MIT requires the copyright + permission notice to travel with substantial
portions of the code; nothing was copied verbatim, but the credit is kept here and in the script headers.
