# The R4GE Code: Ep01 "How to Actually Ride in a Group" (v2)

An animated Instagram Reel / YouTube Short for **R4GE** (Riders 4 All Ground Exploration, @r4ge.crew):
group-riding basics, about 80% practical education and 20% humour. The whole thing is built in code with
[Remotion](https://www.remotion.dev) (React + TypeScript): every frame is drawn as SVG, and there is
no stock footage and no copyrighted music (the only recorded samples are two public-domain
laugh/sigh clips used in Ep02, sources in `public/audio/sfx/_src/SOURCES.json`).

- 1080×1920, 30 fps, **60 s** (1800 frames), 8 scenes, H.264 + AAC; ends on a "Join us, link in bio" end card
- The previous cut ("Bro Thinks He's the Main Character", 58 s) is kept as compositions `Ep01V1` / `Ep01V1Cover`
  (`src/episodes/ep01v1/`, script `docs/SCRIPT-EP01-v1.md`, subtitles `public/subtitles/ep01v1.*`)
- Captain voice: Sarvam AI Bulbul v3, speaker `aditya` (en-IN)
- Music and SFX: synthesised in this repo (`scripts/gen_audio.py`)

## Deliverables

| What | Where |
|---|---|
| Final video (music) | `out/R4GE-Code-Ep01.mp4` (`npm run render`) |
| Final video (no music, for trending audio) | `out/R4GE-Code-Ep01-no-music.mp4` |
| Reel cover | `out/R4GE-Code-Ep01-cover.png` (`npm run cover`) |
| Subtitles | `public/subtitles/ep01.srt` and `.vtt` |
| Editable VO script | `src/episodes/ep01/vo-script.json` (readable version + per-scene notes: `docs/SCRIPT-EP01.md`) |
| Word timings | `src/episodes/ep01/vo-timings.json` (per line) + `docs/WORD-TIMINGS-EP01.csv` (absolute) |
| Formation diagram kit | `src/components/formation/` (`FormationDiagram`, `TimingMarker`, `FormationMini`; previews `dev-formation-*`) |
| Hand-signal kit | `src/components/signals/` (`RiderRear`, `GloveHand`, `HandSignalCard`; previews `dev-signals-*`) |
| Road-condition kit | `src/components/roadkit/` (`Speedometer`, `SpeedLimitSign`, `WarnIcon`, village/fog roads, `TollPlazaBay`; previews `dev-roadkit-*`) |
| Teaching overlays | `src/components/hud/Teach.tsx`, `RidePlanMap.tsx` |
| SFX library | `public/audio/sfx/*.wav` + `manifest.json` (see `docs/AUDIO.md`) |
| Character and bike assets | `src/components/characters/*`, `src/components/moto/*` (previews: `dev-characters-*`, `dev-vehicles-*`) |
| Episode template | `src/episodes/_template/` (see `TEMPLATE.md`) |

`out/` is git-ignored. Re-render with the commands below.

## Episode 02: "Every Riding Group Has These 5 Guys" (90 s)

Biker sitcom on one Sunday breakfast ride out of Kolkata; the Captain narrates, the crew interrupts.
Brief: `docs/EP02-BRIEF.md`. Script + timestamped dialogue/SFX/music sheet: `docs/SCRIPT-EP02.md`
(regenerate with `npx tsx scripts/ep02-docs.ts`).

| What | Where |
|---|---|
| Final video (music) | `out/R4GE-Code-Ep02.mp4` (`npx remotion render Ep02 out/R4GE-Code-Ep02.mp4`) |
| Final video (no music + no character stings, for trending audio) | `out/R4GE-Code-Ep02-no-music.mp4` (props `{"bgm":false}`) |
| Reel cover | `out/R4GE-Code-Ep02-cover.png` (`npx remotion still Ep02Cover …`) |
| Subtitles | `public/subtitles/ep02.srt` / `.vtt` (Bengali lines: romanised + English translation) |
| Editable VO script / casting | `src/episodes/ep02/vo-script.json` (six Sarvam voices; Bengali lines in `tts`) |
| Voice files | `public/audio/vo/e2_*.wav` (processed), raw takes in `public/audio/vo/raw/` |
| Timeline / cues / sound map | `src/episodes/ep02/timeline.ts` (from real take lengths), `cues.ts`, `sound.ts` |
| Music + SFX | `scripts/gen_audio_ep02.py` → `ep02_groove`, `ep02_resolve`, stings, SFX (see `docs/AUDIO.md` §8) |
| Reusable kits | bikes `cb350rs` / `r15` / `xpulse210` + liveries (`src/components/moto/`), cast poses / `SeatedFront` / `LatifAsleep` / `CaptainToCamera` (`src/components/characters/`), sets `KolkataMeetPoint` / `LatifRoom` / `ExpresswayChase` / `ScenicStop` / `RoadsideFix` / `RestArea` / `DhabaTable*` (`src/components/env/`), HUD `src/components/hud/ep02/` |
| Previews | `dev-bikes2-*`, `dev-cast2-*`, `dev-env2-*`, `dev-hud2-*`, `dev-audio-ep02` |

## Setup

```bash
cd r4ge-code
npm install
# If Chrome isn't found, point Remotion at a local headless shell:
export R4GE_CHROME=/path/to/chrome-headless-shell
npm run studio            # live preview in the browser
npm run render            # out/R4GE-Code-Ep01.mp4
npx remotion render Ep01 out/R4GE-Code-Ep01-no-music.mp4 --props='{"bgm":false,"captions":true,"grain":true}'
npm run cover             # out/R4GE-Code-Ep01-cover.png
npm run subs              # regenerate SRT/VTT from vo-placement.json
npm run typecheck
node scripts/stills.mjs Ep01 hook:20 dhaba:297   # quick stills to out/frames/Ep01/
```

Audio regeneration (Python 3, numpy, scipy, soundfile, faster-whisper) is documented in `docs/AUDIO.md`.
VO takes are cached, so re-running `npm run audio:vo` only calls the API for changed lines.
For livelier Sarvam reads, audition several takes per line and keep the most accurate one nearest the target rate
(scored with a faster-whisper transcript check), then re-align:

```bash
python3 scripts/gen_vo.py ep01 --takes 2 --paces 1.1,1.2,1.3 --target-wpm 160   # add --only <id> to redo one line
python3 scripts/align_vo.py ep01
python3 scripts/tighten_vo.py ep01 --max-pause 0.25   # shorten long pauses only (no time-stretch), then:
python3 scripts/align_vo.py ep01
npm run subs
```

Scene lengths are derived from the takes (`src/episodes/ep01/timeline.ts`): each scene is lead-in + take + a short
tail, the outro gets the rest of 60 s, and the build fails if the episode would run past 60 s.

## How it's organised

```
src/brand/          colours (brand red #FF3B2A sampled from the logo file), fonts, safe area
src/components/
  characters/       Captain, Bro and crew (side-seated, front-standing, reaction close-up) + looks.ts
  moto/             bikes: ronin (Captain, full black), sport (Bro #07), himalayan, ktm390adv,
                    classic, xtreme125, speed400 (+ legacy adventure/tourer); side + top-down
  env/              HighwaySide (NH16 Bengal plains), TopDownRoad, Dhaba (Aazad Hind + petrol pump),
                    GhatRoad (plains sunrise sweeper), RaceFantasy, ActionFantasy, SignatureStage
  hud/              AuraCounter, BroCam, KineticCaptions, Headline, HudLabel, RouteMap, R4GEOutro…
  fx/               SvgDefs, Grain, Vignette, SpeedLines, ImpactFrame (comic accents/ink bursts off since v2)
src/audio/          AudioManager (peak-aligned SFX, music ducking under VO)
src/episodes/ep01/  timeline.ts (scene + VO timing), scenes/S1–S7, sound.ts (cue sheet), captions.ts
src/episodes/_template/  starting point for the next episode
docs/               BRIEF, CONTRACTS (APIs + safety rules), ART-V2 (premium art direction), AUDIO
```

Everything is timed off `timeline.ts`: scene beats are named constants, and the sound cues are
pinned to those beats. Retime a line and its picture and sound move together.

## Rules this series keeps

- The R4GE mark is always the supplied PNG, never typeset.
- The Captain's helmet never comes off. Everyone wears full gear. No crashes are shown.
- Group riding follows MSF guidance adapted to India's left-hand traffic: staggered formation with
  the leader in the right third of the lane, 1 s to the diagonal rider, at least 2 s in the same
  track, single file in real corners, and regroup at a planned stop instead of chasing.
- Critical text stays inside the Instagram safe area (top 250, bottom 420, left 70, right 160 px).
- **Intro and outro follow the R4GE post look** (the Instagram style sheet; tokens in `POST`,
  textures in `components/fx/BrandTexture.tsx`):
  - The title is a red band with halftone and black display caps ("GROUP RIDING / 101") over a
    black-and-white riding shot. Colour returns as the band lifts.
  - The CTA sits over a B&W callback, and "Want a crew…" plays over a B&W formation.
  - The end card is charcoal with the wordmark wall, a giant red "JOIN US.", a red pill with black
    text, and Poppins for the handle and tagline.
  - The middle scenes keep the illustrated full-colour look.

## Open items for the client

- **Headline font:** the posts use Horizon from Canva's font menu, which can't be exported. Archivo at
  width 125 stands in. "GC Horizon" by Glyphonic is a different, condensed face: don't use it. With a
  commercially licensed file of the wide Horizon, drop it into `public/fonts` and set
  `HAS_HORIZON = true` in `src/brand/tokens.ts`.
- **Voice licence:** check that your Sarvam plan covers commercial use of the generated VO.
- **"Aazad Hind Dhaba":** it closely resembles a real chain (Azad Hind Dhaba). The spelling was the
  client's choice, and it is shown without that business's endorsement. The fuel brand "Pravah Fuels"
  is invented. Crew bikes are drawn after real models with no logos.
- **Sound:** the SFX are synthesised and stylised. Listen on a phone speaker before posting.
