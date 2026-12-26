# Ep11: "Clutch In or Clutch Out?" (2:48.9)

Answers the comments under Ep04. The Captain narrates; each claim is shown as the comment that made it, then tested. Script, source check and the list of fixes: `docs/SCRIPT-EP11.md`. Brief: `docs/EP11-BRIEF.md`.

State: DELIVERED at full quality, 26 December 2026. The client approved the second half-size preview the same day ("looks good") and asked for the long pauses at the end to go; that is the only difference from the preview. Files: `R4GE-Code-Ep11.mp4`, `R4GE-Code-Ep11-no-music.mp4`, `R4GE-Code-Ep11.srt`, `R4GE-Code-Ep11-cover.png`, `R4GE-Code-Ep11-cover-grid-3x4.png`.
Composition `Episode11`; sound alone `Episode11Audio` (`bgm` true or false); cover `Ep11Cover`. Subtitles: `public/subtitles/ep11.srt` and `.vtt` (57 cues). Rendered files are in `out/`, which is not in the repository.

## Before posting
- A person has to listen to the voices and the music. Every check below on words and levels is by machine.
- No riding instructor has reviewed the advice.
- The reply already posted under Ep04 links the study as if it were the MSF's. It is the Promocycle Foundation's; the MSF's site only hosts the file. Edit the reply before this film goes up (wording in `docs/SCRIPT-EP11.md`, "Decisions"), or the film contradicts it.
- The cover's words "IN AN EMERGENCY STOP" are the lead's. The client was asked about them together with the preview and approved the episode without a comment on them.
- Voices are Sarvam text-to-speech: check its licence terms for commercial use before any paid promotion.
- Length 2:48.9 against a limit of 2:59.

## Scenes (as built)
| # | Key | Starts | What happens |
|---|---|---|---|
| 1 | `comments` | 0:00 | The red series band over two whole comments, in the commenters' own words |
| 2 | `claim1` | 0:08.6 | Claim 1, the comment it comes from, the words marked as they are said |
| 3 | `clutch` | 0:14.2 | The engine disconnects; the bike slows more gently and never speeds up; downhill, gravity can speed it up |
| 4 | `claim2` | 0:31.7 | Claim 2 (better to stall than add braking distance) |
| 5 | `grip` | 0:37.3 | Weight moves forward; engine braking and the rear brake share one tyre's grip |
| 6 | `claim3` | 0:56.0 | Claims 3 and 4 (engine braking a must; rev matching) |
| 7 | `research` | 1:04.4 | The study's own page, three bikes stopping side by side, the three averages, the limits |
| 8 | `technique` | 1:35.3 | Both brakes, then the clutch, in slow motion; the timing chart |
| 9 | `handbooks` | 1:57.7 | Rider handbooks: two schools on the clutch, both brakes in every one shown |
| 10 | `reply` | 2:08.6 | The follow-up comment answered: what some handbooks say, what the tests showed, where the group agrees |
| 11 | `summary` | 2:34.5 | Two facts, the summary card (about 5 s, 1.5 s of it after the last word), then Episode 1's logo page |

## Caption
The client's own text (`docs/EP11-BRIEF.md`, "Instagram caption"), unchanged.

## Pinned comment (draft)
Sources for this Reel:

1. The braking tests: "Braking Primer: Task analysis for intensive braking of a motorcycle in a straight line", Promocycle Foundation, Quebec, January 2004. Hosted by the MSF, not written by it. msf-usa.org/wp-content/uploads/2006/03/Task-analysis-for-intensive-braking-of-a-motorcycle-in-a-straight-line.pdf
Its limits: 77 stops, two riders, one motorcycle without ABS, only 11 stops with the clutch in, no margin of error.
2. Clutch in as you brake: Ontario's official Motorcycle Handbook, "Dealing with emergencies". ontario.ca/document/official-ministry-transportation-mto-motorcycle-handbook/dealing-emergencies. Also the MSF Basic RiderCourse Rider Handbook, 2020.
3. Clutch in just before you stop: Victorian Rider Handbook 2023, Queensland Motorcycle Riders' Guide 2022, Western Australia's Ride Safe 2026.

Learnt it differently? Tell us which book or which test. We read every comment.

## The pauses (client, 26 December 2026)
No line was recorded again. Silences before and after: before the handbooks 1.8 s, now 1.1; handbooks to the follow-up comment 3.0, now 0.9; before "On the main point" 1.0, now 0.4; before the summary 2.6, now 0.7; the card after the last word 4.9, now 1.5. The note THIS EXACT SEQUENCE WAS NOT TESTED ON ITS OWN comes in earlier so that it keeps its reading time. The comment's last words no longer light up in silence.

## Checks
26 December 2026, on the delivered file (`out/R4GE-Code-Ep11.mp4`, 1080x1920, 5,067 frames, 2:48.9).
- Type check clean. Layout check: passed on the preview (357 frames) and again on the re-timed part from 1:35 to the end; no failing frame.
- Blank frames: none, in any of the nine rendered parts or in the finished file. `scripts/flashcheck.py` lists three short dark runs, at 0:08.7, 0:31.7 and 0:56.0: they are the claim cards on their dark background, just under its limit. One planned light change, at the summary card.
- Loudness -14.1 LUFS with music, -14.0 without; true peak -2.1 and -2.3 dBFS. Every one of the 20 lines is at least 9.3 dB over the bed (median 15.7 dB).
- Words: every line matches the script in the speech aligner. Every sound cue has a file. Subtitles: 57 cues on the final timing.
- Looked at by the lead: a frame every 2.5 s of the preview, both sides of all ten scene cuts, 18 stills of the re-timed ending, a frame every 5 s of the delivered file.
- Not done: nobody but the client has watched it in motion; no riding instructor has reviewed it.

## Rebuild
```
python3 scripts/gen_vo.py ep11 && python3 scripts/align_vo.py ep11
bash scripts/ep11-paper.sh <the study's PDF>      # builds public/ep11-local/, never committed
npx tsx scripts/ep11-times.ts                     # scene starts and beats
npx tsx scripts/ep11-docs.ts && node scripts/make-subs.mjs ep11
```
