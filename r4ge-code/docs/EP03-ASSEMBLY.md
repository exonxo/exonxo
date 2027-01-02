# Ep03 scene assembly brief (for the scene authors)

Read first, in this order:
1. `docs/EP03-BRIEF.md`: story, script, safety rules, look, and the quality method (explainer-video rules).
2. `docs/EP03-KITS.md`: APIs of the environments, poses/rigs and teaching diagrams. Working usage examples are in `src/dev/{env3,rider3,edu3}.preview.tsx`.
3. `src/episodes/ep03/timeline.ts`, `cues.ts`, `sound.ts`, `Overlays.tsx`, `scenes/common.tsx`.
4. The quality and structure reference is the Ep02 scenes: `src/episodes/ep02/scenes/*.tsx`. They show how to use Cam, Place, Blurred, CaptainToCamera, MotoRider, RiderFront and hard cuts inside a scene.

## What is already wired (the lead owns these: do not edit)
- **Shell:** `Episode03.tsx` mounts each scene in its own `<Sequence>`, so `useSF(scene)` returns the LOCAL frame.
- **Title band:** the "OFF-ROADING 101 / SKILL BEFORE CC." band (TitleCard3) is drawn by `Overlays.tsx` during `hesitation.title`. It covers y 0..980 and lifts out about 10 f before the beat ends.
- **End card:** EndCard3 is drawn full-screen and opaque from `trail.end` onward. Its backdrop is `TrailFreeze`, exported by `S8Trail.tsx`.
- **Captions:** word-synced captions are drawn by the overlay at y 1340. Treat the band y ≈ 1300–1480 as reserved: no labels or diagram text in it.
- **Audio:** VO, music, ambience and title/end-card SFX are wired in `sound.ts`. You add only your scene's SFX in `src/episodes/ep03/sfx/<scene>.ts`.

## Local beat table (frames, 30 fps). Lines are VO, the rest are silent beats
```
hesitation 0..526   open:0+26 e3_p01_notadv:26+143 cut:169+18 e3_k01_heavy:187+63 dab:250+18 e3_c01_see:276+127 e3_c02_start:415+45 title:460+66
know     526..1085  arrive:0+30 e3_p02_classic:30+64 e3_c03_basics:106+215 hold:321+22 e3_c04_gearup:343+168 check:511+48
body    1085..1502  intro:0+14 e3_c05_body:14+333 bump:347+48 hold:395+22
drill1  1502..1951  cones:0+54 e3_c06_slow:54+247 tense:301+40 relax:341+26 smooth:367+60 hold:427+22
drill2  1951..2511  card:0+48 e3_c07_eights:48+198 path:246+40 fixate:286+44 e3_c08_located:338+87 e3_k02_moved:437+43 look:480+24 planTurn:504+56
drill3  2511..2928  card:0+48 e3_c09_brake:48+291 demo:339+56 hold:395+22
terrain 2928..3398  reveal:0+26 e3_c10_read:26+282 choose:308+32 e3_c11_unsure:348+92 hold:440+30
trail   3398..4007  ride:0+126 stop:126+24 e3_p03_arre:150+72 e3_c12_better:236+59 cheer:295+30 e3_k03_hold:325+50 snap:375+24 end:399+210
```

**Using the beats.** Beats are a guide, not a straitjacket. Long Captain lines (c03, c05, c06, c09, c10) MUST carry several visual states under the voice. Key each state to the word that names it:
- Local frame of a word: `lWordOf(scene, 'e3_c06_slow', 'CLUTCH')`.
- Global frame of a word: `voWordOf(...)`.

**Rule: no frame of the timeline changes.** Never edit `timeline.ts` or `vo-*.json`.

## Rules (from the brief: do not break them)
- **Pacing**
  - Open mid-action.
  - A visual change every 3.5–5 s: a new framing, a camera move with a reason, or a new diagram state. No static frame longer than about 5 s.
  - Build up progressively: container → element → ✓/✗ on the word, with a Foley cue → hold 0.8–1.2 s.
- **Text on screen**
  - At most one primary phrase plus one supporting line at a time (captions excluded).
  - Every scene must still read with the text hidden.
  - Any text you render yourself gets `data-rc="<id>"`.
  - Keep text inside x 72–1008, y 140–1700, and out of the caption band.
- **Safety**
  - No speed, skids, wheelies, jumps, mud, water or steep slopes. No numbers on grip or distances.
  - Road bikes (R15, CB350RS) stay on the paved pad.
  - Full gear always. Helmets never come off.
  - No raised-fist cheer: a raised fist is this group's STOP signal. Celebrate with claps, thumbs-up, nods or high fives.
- **No real logos.** Plates are blank. The R4GE logo is only ever the PNG.
- **Determinism:** no Math.random, Date or CSS animation. Everything is a function of the frame.
- **Cast:**

  | Character | Bike / look |
  |---|---|
  | CAPTAIN | black Ronin, red helmet |
  | PLAN | Classic, halcyon-green |
  | CREATOR | Himalayan, hanle-black, camera rig |
  | Background on the paved pad | LATIF (cb350rs), CHAPRII (r15), NOMAD (xpulse210) |

  Use `LOOK` and `BIKE_OF` from `scenes/common.tsx`.
- **Comedy** comes from Creator's honest beginner mistakes. Plan is cautious, never incompetent.

## SFX
Add your cues in `sfx/<scene>.ts` with `sfx(name, GLOBAL_FRAME, volume, {duration?, loop?, fadeOut?})`. Use `at(scene, local)` from the timeline to convert. The `at` frame is where the sound's designed PEAK lands. Sync offsets and volumes are in `docs/AUDIO.md` §9. Ep03 SFX:

| SFX | Sync / notes |
|---|---|
| cone_place | 0.033 s |
| cone_fall | lands at 0.344 s, vol 0.7–0.9 |
| gravel_roll_loop | loop |
| dirt_roll_loop | loop |
| boots_dry_ground | — |
| check_tick | 0.091 s, vol 0.4–0.6 |
| error_soft | — |
| confirm_chime | — |
| completion_chime | 0.21 s |
| hazard_soft | — |
| comedic_perc | — |
| whoosh_dir | — |
| terrain_reveal | peak at 1.0 s |
| engine_idle_single | loop |
| engine_slow_roll_loop | loop, vol 0.3–0.5 |
| engine_stop_settle | 2.0 s |
| group_cheer | vol 0.45–0.6 |
| camera_shutter | — |

Keep SFX quiet under VO; the voice is king.

## Verify (mandatory)
- Type check: `npx tsc --noEmit -p .` must be clean.
- Render stills of YOUR scenes at GLOBAL frames and LOOK at them:
  - `export R4GE_CHROME=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`
  - `node scripts/stills.mjs Ep03 name:frame name:frame …` writes to `out/frames/Ep03/`.
  - Contact sheet: `python3 /tmp/claude-0/s/577428348307/scratchpad/sheet.py OUT.png a.png b.png …`
  - Check at least every ~45 frames through your scenes, plus every ✓/✗ moment, and fix what looks wrong: clipping, overlaps, characters floating or sinking, bikes facing the wrong way, text in the caption band, or a frame that doesn't read.
- If `scripts/readcheck.mjs` and `docs/QA.md` exist, run the readcheck over your frame range and fix what it flags.
- Do not commit. Edit only the files you were given. Shared kits (`src/components/**`) are read-only for you. If a kit bug blocks you, work around it inside your scene and say so in your report.

## Report back
- What each beat shows.
- Which word drives each state change.
- Your SFX list.
- Any kit problems.
- Paths of 4–6 representative stills.
