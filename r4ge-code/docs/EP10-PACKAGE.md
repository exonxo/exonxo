# Ep10: "Your First Long-Distance Solo Ride" (2:57.5)

A beginner's touring guide told as one trip. Newbie plans Kolkata to Siliguri on his Hunter 350; the Classic rider mentors him and checks in by phone; the Captain narrates and is never seen. No accident, breakdown, bad weather or other invented drama (the client's brief: `docs/EP10-BRIEF.md`). Script, the client's decisions and the line table: `docs/SCRIPT-EP10.md`.

State: DELIVERED at full quality, 25 December 2026. The client approved the half-size preview the same day ("Preview looks good"). Files (in `out/`, which is not in the repository): `R4GE-Code-Ep10.mp4`, `R4GE-Code-Ep10-no-music.mp4`, `R4GE-Code-Ep10-cover.png`, `R4GE-Code-Ep10-cover-grid-3x4.png`, `R4GE-Code-Ep10.srt`.
Composition `Episode10`; sound alone `Episode10Audio` (`bgm` true or false); cover `Ep10Cover`. Subtitles: `public/subtitles/ep10.srt` and `.vtt` (67 cues).

## Before posting
- The client watched the preview; whether with the sound on is not known. Nobody else has listened to the voices or the music. Every check below on words and levels is by machine.
- No riding instructor has reviewed the advice. The six T-CLOCS lines were compared with a published copy of the checklist, not with the Motorcycle Safety Foundation's own PDF (its site refuses automated readers): a person should open that PDF and compare (the two known differences are in `docs/SCRIPT-EP10.md`, "Safety and fact check").
- The Classic rider's line "Nobody's waiting at Siliguri with a Guinness World Record certificate" names a trade mark. It is the client's line and was approved; the series rule since this episode is no company names in speech ("a cab", "Maps"). Changing it to "a world record certificate" means re-recording that one line. The client decides. Asked with the preview and not answered, so the delivered film keeps the line as approved.
- Voices are Sarvam text-to-speech: check its licence terms for commercial use before any paid promotion.
- Length 2:57.5 against a limit of 2:59: nothing can be added without cutting.

## Scenes (as built)
| # | Key | Starts | What happens |
|---|---|---|---|
| 1 | `stall` | 0:00 | The red series band over the first shot. A chai stall by day: Newbie shows his route on the phone ("550 kilometres. I'll reach by lunchtime."), the Classic rider asks "Tyres, checked?" and lists what else he has not thought of; six question chips pile up; "you are planning a motorcycle trip, not booking a cab." |
| 2 | `garage` | 0:18.8 | Newbie polishes; "A clean bike and a ready bike are two different things." The Captain's T-CLOCS: the Hunter beside three grey bikes of other kinds, six letter tiles, then one close-up per letter with a three-item list that ticks itself: tyres (gauge on the valve, tread, sidewall damage), controls (bars, throttle snaps back, clutch, both brakes), lights (front, rear, the brake light from the lever and from the pedal), oil (level window, brake fluid, a dry floor against a drip), chassis (chain slack with ENGINE OFF, sprocket teeth, the shock), stands (holds, springs back, the switch). "Found a defect? Fix it before you leave." |
| 3 | `pack` | 1:05.5 | Newbie wheels in the Hunter under a comic pile; "Siliguri jaa raha hai, ya permanently shift ho raha hai?" The pile goes; a flat-lay in three rows (BIKE, YOU, PAPERS); a see-through Hunter shows heavy things low and close, both sides balanced, straps clear of the chain; chip CHECK YOUR LOAD LIMIT. He tugs the packed tail bag. |
| 4 | `gear` | 1:19.4 | Four label cards grow out of the rider: CERTIFIED FULL-FACE HELMET, STRAP FASTENED; ARMOUR; GLOVES; BOOTS OVER THE ANKLE. Rainwear and a warm layer land on the bench. |
| 5 | `plan` | 1:25.7 | "Maps says I can reach in one day." "Maps doesn't know when your back starts hurting." The phone's route grows into the full route card: estimate only, weather, fuel and rest stops (marked EXAMPLE), route shared, a backup night stop. |
| 6 | `depart` | 1:40.0 | Dawn in the city. One strap tug; the Classic rider's message: RIDE AT YOUR OWN PACE. CALL ME WHEN YOU STOP. He rolls out. |
| 7 | `highway` | 1:45.8 | Left-hand traffic throughout. A faster car passes and he holds his own pace; the three-second count to a roadside post (chip: MORE WHEN IT'S WET, DARK OR BUSY); a declined overtake (oncoming bus), then MIRRORS, BLIND SPOT, SIGNAL and one clean pass of a tractor; a truck's blind zones from above, and he drops back out of them; he slows through a village. |
| 8 | `rest` | 2:04.5 | A tea-stall rest area. He stops, stand down, engine off. From behind only: helmet off and hung on the mirror, six fatigue signs and "90 MIN TO 2 H", water, a stretch, the call ("everything's going well" / "Don't turn the remaining kilometres into a race."). |
| 9 | `night` | 2:20.7 | Golden hour by the river: "I think I'll stop for the night." / "Perfect. Nobody's waiting…" Then a lodge at dusk: the bike locked in the yard, one message to FAMILY: STOPPED FOR THE NIGHT. |
| 10 | `arrive` | 2:34.5 | Morning: a strap tug, a look at the rear tyre, out of the gate; green country, the first hills, the SILIGURI sign; parked under the hills: "Bhai, reached Siliguri." / "Inform your family and get some rest." A hand on the tank. "Screenshot this before your first solo ride." |
| 11 | `checklist` | 2:46.0 | FIRST SOLO RIDE CHECKLIST: 21 items in four groups, footer SAVE THIS BEFORE YOUR NEXT RIDE and @r4ge.crew. Nothing moves for 8.2 s. Then Episode 1's logo page. |

## Decisions made while building (the client has not seen these yet)
- The checklist panel is not centred: all its type sits inside x 72 to 930 so the app's buttons on the right edge do not cover it in a screenshot.
- The rest stop is the existing tea-stall rest area, not a fuel-station forecourt as the storyboard said.
- Dropped for time: the fuel-gauge shot at the departure (weather is three icons on the message card), the centre stand ("if fitted"), the 19 packing labels (the three row titles stay), the armour place names, a "rain and cold: packed" chip (the two layers land on the bench with a tick).
- The lead added ENGINE OFF to the chain close-up (the brief: never a finger near a moving chain) and tightened three parked shots.
- The defect example is a loose rear-axle bolt, shown as a ring and a spanner badge, no text.
- Newbie's bare head: global frames 3800 to 4221, only from directly behind. Nowhere else is the helmet off.

## Luggage
One design in every view: `src/episodes/ep10/kit/luggage.tsx` (`HunterLuggage`, `LoadedHunter` for the side view); `kit/road/rear.tsx` (`RearLuggage`, the chase view) and `kit/road/top.tsx` (`TopLuggage`, from above) draw the same bags from the same colours and sizes.

## Sound
`src/episodes/ep10/sound.ts`. Voices from `public/audio/vo/fx/` (Newbie lifted in pitch, the Classic rider's three phone lines through a phone-speaker filter: `scripts/ep10_vo_fx.py`).
- Music, all original and synthesised: light funk (`ep09_funk`) under the two riders' talk, cut dead for "Tyres, checked?" and for the cab line; the sparse technical bed (`ep04_tech`) while the Captain teaches; `ep10_travel` (100 BPM, picked guitar, kit from the first highway frame) from the departure to the rest stop and again from "Screenshot this" through the checklist; `ep10_calm` (72 BPM, no drums) for the night and the arrival. `scripts/gen_audio_ep10.py`.
- Beds: the stall, morning birds, wind on the road, the rest area, crickets; his engine from the frames in which he rides (`scripts/ep10-engine.ts` reads `RIDING` from `scenes/Road.tsx`).
- Effects: every scene exports a list of `{at, kind}`; `sound.ts` maps each kind to a file (`UNMAPPED` must stay empty).

## Checks
All on 25 December 2026. The layout, reading-time and checklist checks are on the composition; the rest is measured on the delivered file (`out/R4GE-Code-Ep10.mp4`, 1080x1920, 5325 frames, 2:57.5).
- Type check (`npx tsc --noEmit -p .`): clean.
- Layout check (`node scripts/readcheck.mjs Episode10 --every 15`, 356 frames, run again on the final timing): passed, no failing frame, no warning. It reports seven motionless stretches: the checklist (intended), the logo page, and five of 1 to 2 s where a rider stands reading a message or listening on the phone.
- Reading time is a hand count (0.5 s plus 0.33 s per word once a label is complete). Each label passes on its own. Counted one after another, the oil close-up was 1.6 s short, the route card 0.9 s and the gear labels 0.2 s, so those three beats got 24, 16 and 6 frames more (the film went from 2:56.0 to 2:57.5). The oil close-up is still about 0.8 s short on that stricter count; its three list items are the Captain's own words.
- Checklist: 21 items word for word from the script, 34 px type at 44 px pitch, all type inside x 72 to 930 and y 270 to 1650; seven full-size stills across the hold are byte-identical.
- Blank frames and flashes (`scripts/flashcheck.py`): none in any of the nine rendered parts or in the finished file.
- Loudness: -14.0 LUFS integrated on both versions; true peak -0.9 dBTP with music, -1.1 dBTP without (sample peak -1.5 and -1.7 dB after encoding, a little above the usual -1.9).
- Voices over everything under them, measured on the finished files: every one of the 34 lines at least 7.7 dB over the bed with music (median 11.2 dB), 8.4 dB without. The first pass had the three-second-gap line at 5.5 dB; the engine, wind, music and ticks on the highway were lowered.
- Words: two speech recognisers agree with the script on every line (`docs/SCRIPT-EP10.md`, "As recorded").
- Stills looked at by the lead after the agents' own passes: 25 of the garage, 47 of the road scenes, 40 of packing, gear, plan and checklist, 11 of the stall, the three frames around each of the ten scene cuts in the preview, and eleven frames of the delivered file (the checklist at full size).
- Not done: nobody but the client has watched it in motion; no riding instructor has reviewed it; the T-CLOCS lines have not been compared with the Motorcycle Safety Foundation's own PDF.

## Rebuild
```
python3 scripts/gen_vo.py ep10 && python3 scripts/align_vo.py ep10 && python3 scripts/ep10_vo_fx.py
npx tsx scripts/ep10-times.ts            # scene starts and beats
npx tsx scripts/ep10-docs.ts && node scripts/make-subs.mjs ep10
npx tsx scripts/ep10-engine.ts && python3 scripts/gen_audio_ep10.py --no-music
ENTRY=src/episodes/ep10/dev/road.entry.tsx SLIM=1 OUT=out/frames/x node scripts/stills.mjs Dev a:3200
```
