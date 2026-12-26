# Ep11: "Clutch In or Clutch Out?" (2:57.6)

Answers the comments under Ep04. The Captain narrates; each claim is shown as the comment that made it, then tested. Script, source check and the list of fixes: `docs/SCRIPT-EP11.md`. Brief: `docs/EP11-BRIEF.md`.

State: SECOND CUT, half-size preview, 26 December 2026. Waiting for the client's approval; no full-quality render yet.
Composition `Episode11`; sound alone `Episode11Audio` (`bgm` true or false); cover `Ep11Cover`. Subtitles: `public/subtitles/ep11.srt` and `.vtt` (57 cues). Rendered files are in `out/`, which is not in the repository.

## Before posting
- A person has to listen to the voices and the music. Every check below on words and levels is by machine.
- No riding instructor has reviewed the advice.
- The reply already posted under Ep04 links the study as if it were the MSF's. It is the Promocycle Foundation's; the MSF's site only hosts the file. Edit the reply before this film goes up (wording in `docs/SCRIPT-EP11.md`, "Decisions"), or the film contradicts it.
- The cover's words "IN AN EMERGENCY STOP" are the lead's and have not been approved.
- Voices are Sarvam text-to-speech: check its licence terms for commercial use before any paid promotion.
- Length 2:57.6 against a limit of 2:59: nothing can be added without cutting.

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
| 9 | `handbooks` | 1:58.3 | Rider handbooks: two schools on the clutch, both brakes in every one shown |
| 10 | `reply` | 2:11.2 | The follow-up comment answered: what some handbooks say, what the tests showed, where the group agrees |
| 11 | `summary` | 2:39.8 | Two facts, the summary card (8.5 s still), then Episode 1's logo page |

## Caption
The client's own text (`docs/EP11-BRIEF.md`, "Instagram caption"), unchanged.

## Pinned comment (draft)
Sources for this Reel:

1. The braking tests: "Braking Primer: Task analysis for intensive braking of a motorcycle in a straight line", Promocycle Foundation, Quebec, January 2004. Hosted by the MSF, not written by it. msf-usa.org/wp-content/uploads/2006/03/Task-analysis-for-intensive-braking-of-a-motorcycle-in-a-straight-line.pdf
Its limits: 77 stops, two riders, one motorcycle without ABS, only 11 stops with the clutch in, no margin of error.
2. Clutch in as you brake: Ontario's official Motorcycle Handbook, "Dealing with emergencies". ontario.ca/document/official-ministry-transportation-mto-motorcycle-handbook/dealing-emergencies. Also the MSF Basic RiderCourse Rider Handbook, 2020.
3. Clutch in just before you stop: Victorian Rider Handbook 2023, Queensland Motorcycle Riders' Guide 2022, Western Australia's Ride Safe 2026.

Learnt it differently? Tell us which book or which test. We read every comment.

## Rebuild
```
python3 scripts/gen_vo.py ep11 && python3 scripts/align_vo.py ep11
bash scripts/ep11-paper.sh <the study's PDF>      # builds public/ep11-local/, never committed
npx tsx scripts/ep11-times.ts                     # scene starts and beats
npx tsx scripts/ep11-docs.ts && node scripts/make-subs.mjs ep11
```
