# Ep08: "100% Coming, Bro." (2:27, third cut)

A comedy sketch, not a lesson: riders who confirm on Saturday night and vanish on Sunday morning. One takeaway: don't confirm a ride you won't turn up for. Closing line (the client's choice): "We don't count confirmations. We count helmets."

State: third cut delivered at full quality on 24 December 2026 as `out/R4GE-Code-Ep08-v3.mp4`, `-v3-no-music.mp4` and `-v3.srt` (`out/` is not in the repository). The files without `-v3` in `out/` are still the second cut and were not touched. No new cover was made: the second cut's cover text still fits. Storyboard, the client's decisions and the sound plan: `docs/SCRIPT-EP08.md`. The second cut (1:45, loop ending) is commit `c3f4e5c`.
Subtitles: `public/subtitles/ep08.srt` and `.vtt` (third cut). Design sheets for the three new riders: compositions `dev-ep08-canceller`, `-scientist`, `-pending`, `-lineup`.

## Hooks
1. Used: the ride post under the title from frame 1, read aloud by the Captain; "100% coming, bro!" spoken at 0:07; "25 CONFIRMED" at 0:21; the Classic rider's "I'll count again at six." at 0:24; hard cut to two riders at an empty meetup at 0:27.
2. "25 confirmed. 5 arrived."
3. "Bike isn't starting, or its owner?"

## Spoken lines as recorded
| Time | Who | Line |
|---|---|---|
| 0:00.2–0:03.4 | Captain | Sunday breakfast ride. Six A.M. sharp. |
| 0:03.6–0:05.3 | Serial Canceller | 100% coming, bro! |
| 0:05.4–0:07.9 | Weather Scientist | Weather looks good. I checked twice. |
| 0:08.0–0:10.1 | Permission Pending Guy (in the group chat) | Confirmed, bhai! Nothing can stop me. |
| 0:12.1–0:15.1 | Man with a Plan | Twenty-five. I'll count again at six. |
| 0:20.5–0:21.3 | Captain | You're early? |
| 0:21.6–0:23.3 | Late Latif | Am I at the wrong meetup point? |
| 0:28.5–0:31.5 | Serial Canceller | Bhai, bike isn't starting. You guys carry on. |
| 0:35.3–0:37.1 | Captain | No worries, bro. Next time. |
| 0:37.8–0:39.8 | Man with a Plan | Bike isn't starting, or its owner? |
| 0:43.3–0:50.5 | Weather Scientist | According to this radar, there's a developing cloud system 87 kilometres away. Not taking any chances, bro. |
| 0:52.8–0:55.9 | Man with a Plan | Bhai, it's a breakfast ride. Not a satellite launch. |
| 1:01.8–1:06.1 | His wife (next room, never seen) | Where are you going? We're going to my parents' place today. |
| 1:06.9–1:07.6 | Permission Pending Guy | Nowhere. |
| 1:13.9–1:18.7 | Man with a Plan | Then why the [beep] did you confirm last night? Check your schedule first, you [beep]. |
| 1:26.8–1:27.9 | Captain | Right. We're leaving. |
| 1:36.7–1:39.8 | Captain | New rule. Not coming? Say not coming. |
| 1:40.2–1:41.5 | Man with a Plan | Too advanced for them. |
| 1:44.2–1:46.3 | Captain | Sunday ride. Who's really coming? |
| 1:46.7–1:48.8 | Serial Canceller | Not coming, bhai. I'll be asleep. |
| 1:49.1–1:51.4 | Weather Scientist | Clear skies. Still not coming. |
| 1:51.7–1:53.8 | Permission Pending Guy (in the group chat) | Asked at home. It's a no. |
| 1:57.3–1:59.7 | Man with a Plan | Three honest men. I need chai. |
| 2:03.3–2:05.8 | Captain | Five said yes. Five came. |
| 2:09.9–2:11.4 | Serial Canceller | Bike started, bro! |
| 2:12.4–2:13.8 | Man with a Plan | Now it starts. |
| 2:14.4–2:17.0 | Captain | Fine. Fall in. Breakfast is on you. |
| 2:19.4–2:22.8 | Captain | We don't count confirmations. We count helmets. |

## Caption
25 confirmed. 5 arrived. We don't count confirmations. We count helmets. Tag the one who is "100% coming, bro."

Follow @r4ge.crew

## Hashtags
#r4ge #groupride #sundayride #ridersofindia #bikerlife

## Cover text
100% COMING, BRO. / 25 CONFIRMED. 5 ARRIVED. (unchanged)

## Pinned comment
Which one are you: the Serial Canceller, the Weather Scientist or Permission Pending?

## Third cut: what changed
The client's notes: a slow spoken opening with context, a funnier ending, and a sharper closing line than "You don't have to join every ride. Just stop confirming every ride."
| Part | Second cut | Third cut |
|---|---|---|
| Opening chat | 7.3 s, silent, nine messages to read; first voice at 0:12 | 15.7 s (the preview had 27 s; the client chose to shorten it on 24 December 2026): the ride and the three promises are spoken by their senders; first voice in the first second; a rider is on screen at 0:11.8; then the tea stall and the Classic rider's first line |
| Second title stamp over the five | 2 s | removed (the band carries the title) |
| Breakfast | the lesson, told to the five who came | the Captain posts a rule; "Too advanced for them." |
| One week later | the same three confirm again; "Here we [beep] go again." | the three say no, honestly; five confirm |
| New scene | | Sunday again: five confirmed, five arrived, the white Scrambler turns up; "Now it starts."; six helmets counted |
| End | one second of logo, loop to frame 0 | the closing line, then the series outro |
20 lines were recorded; three of them ("Vote tonight. I plan by headcount.", "Latif. Six means six.", "Three alarms set.") were cut with the shortened opening and can be restored from commit `8f07279`; "You don't have to join every ride…" and "Here we [beep] go again." were retired. 11 takes are unchanged.

## Checks on the delivered third cut
| Check | Result |
|---|---|
| Length | 4430 frames, 147.67 s (2:27.7); 1080×1920, 30 fps, about 13 Mbit/s (the preview with the long opening was 4774 frames, 2:39.1) |
| TypeScript | passes |
| Blank frames (`scripts/flashcheck.py`) | none, and no dark run at all. Rendered in eight parts, each scanned; no part needed a second render |
| Word check of the 20 new takes (`scripts/align_vo.py ep08`) | all pass; three with numbers ("Six means six", "Twenty-five", "Five said yes") pass only when compared against digits. Lowest scores: "Too advanced for them." 0.914 (heard as "Do advanced"), "Not coming, bhai." 0.917 and "Confirmed, bhai!" 0.929 ("bhai" heard as "by"), "100% coming, bro!" 0.923 (heard as "broke") |
| Loudness | −14.1 LUFS integrated, peak −2.7 dBFS (no-music version: −14.2, −2.6) |
| Speech against everything else, per line, in the finished file | lowest: "No worries, bro. Next time." 7.4 dB, "Sunday ride. Who's really coming?" 8.0, the closing line 8.7, "Five said yes. Five came." 8.8; all 28 lines above the 7 dB rule |
| Text (`scripts/readcheck.mjs`) | run on the 2:39 preview: no failing frame, 4 notes on text still moving in, 14 static stretches. NOT run again after the opening was shortened; the new opening was checked on a strip of stills |
| Frames looked at | a contact sheet of every 124th frame and one of the opening every 28th frame, at small size |
| Not done | nobody but the client has listened to it or watched it in motion; no new cover, no square crop |

A correction made on the way: the first master of this cut left the closing line only 6.8 dB above the music, because the limiter takes more off the voice than off the bed (before mastering it measured 8.5). The music now ducks further under the Captain's rule and the closing line, three ambience beds are a little lower, and the typing under "No worries, bro." is quieter (`sound.ts`). **Measure speech against the bed on the finished file, not on the raw mix.**

Known weak points: the Scrambler's arrival is partly hidden behind the Newbie; the count pill "6" touches the stamp for a few frames; one chat bubble briefly overlaps the poll while popping in.
