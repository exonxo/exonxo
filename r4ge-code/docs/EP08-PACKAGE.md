# Ep08: "100% Coming, Bro." (2:39, third cut)

A comedy sketch, not a lesson: riders who confirm on Saturday night and vanish on Sunday morning. One takeaway: don't confirm a ride you won't turn up for. Closing line (the client's choice): "We don't count confirmations. We count helmets."

State: third cut built on 24 December 2026. Only a half-size preview with sound exists; the full-size files in `out/` are still the second cut. Storyboard, the client's decisions and the sound plan: `docs/SCRIPT-EP08.md`. The second cut (1:45, loop ending) is commit `c3f4e5c`.
Subtitles: `public/subtitles/ep08.srt` and `.vtt` (third cut). Design sheets for the three new riders: compositions `dev-ep08-canceller`, `-scientist`, `-pending`, `-lineup`.

## Hooks
1. Used: the ride post under the title from frame 1, read aloud by the Captain; "100% coming, bro!" spoken at 0:07; "25 CONFIRMED" at 0:21; the Classic rider's "I'll count again at six." at 0:24; hard cut to two riders at an empty meetup at 0:27.
2. "25 confirmed. 5 arrived."
3. "Bike isn't starting, or its owner?"

## Spoken lines as recorded
| Time | Who | Line |
|---|---|---|
| 0:00.4–0:03.6 | Captain | Sunday breakfast ride. Six A.M. sharp. |
| 0:04.0–0:06.5 | Captain | Vote tonight. I plan by headcount. |
| 0:06.9–0:08.6 | Serial Canceller | 100% coming, bro! |
| 0:09.0–0:11.4 | Weather Scientist | Weather looks good. I checked twice. |
| 0:11.7–0:13.9 | Permission Pending Guy (in the group chat) | Confirmed, bhai! Nothing can stop me. |
| 0:14.3–0:17.0 | Captain | Latif. Six means six. |
| 0:17.4–0:18.7 | Late Latif | Three alarms set. |
| 0:23.7–0:26.7 | Man with a Plan | Twenty-five. I'll count again at six. |
| 0:32.0–0:32.7 | Captain | You're early? |
| 0:33.0–0:34.8 | Late Latif | Am I at the wrong meetup point? |
| 0:40.0–0:43.0 | Serial Canceller | Bhai, bike isn't starting. You guys carry on. |
| 0:46.8–0:48.6 | Captain | No worries, bro. Next time. |
| 0:49.2–0:51.3 | Man with a Plan | Bike isn't starting, or its owner? |
| 0:54.8–1:01.9 | Weather Scientist | According to this radar, there's a developing cloud system 87 kilometres away. Not taking any chances, bro. |
| 1:04.3–1:07.4 | Man with a Plan | Bhai, it's a breakfast ride. Not a satellite launch. |
| 1:13.3–1:17.5 | His wife (next room, never seen) | Where are you going? We're going to my parents' place today. |
| 1:18.3–1:19.0 | Permission Pending Guy | Nowhere. |
| 1:25.4–1:30.1 | Man with a Plan | Then why the [beep] did you confirm last night? Check your schedule first, you [beep]. |
| 1:38.3–1:39.4 | Captain | Right. We're leaving. |
| 1:48.1–1:51.2 | Captain | New rule. Not coming? Say not coming. |
| 1:51.7–1:53.0 | Man with a Plan | Too advanced for them. |
| 1:55.6–1:57.8 | Captain | Sunday ride. Who's really coming? |
| 1:58.2–2:00.3 | Serial Canceller | Not coming, bhai. I'll be asleep. |
| 2:00.6–2:02.8 | Weather Scientist | Clear skies. Still not coming. |
| 2:03.2–2:05.2 | Permission Pending Guy (in the group chat) | Asked at home. It's a no. |
| 2:08.8–2:11.1 | Man with a Plan | Three honest men. I need chai. |
| 2:14.7–2:17.3 | Captain | Five said yes. Five came. |
| 2:21.3–2:22.9 | Serial Canceller | Bike started, bro! |
| 2:23.9–2:25.3 | Man with a Plan | Now it starts. |
| 2:25.8–2:28.4 | Captain | Fine. Fall in. Breakfast is on you. |
| 2:30.8–2:34.3 | Captain | We don't count confirmations. We count helmets. |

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
| Opening chat | 7.3 s, silent, nine messages to read; first voice at 0:12 | 27 s, every message spoken by its sender; first voice in the first second; then the tea stall and the Classic rider's first line |
| Second title stamp over the five | 2 s | removed (the band carries the title) |
| Breakfast | the lesson, told to the five who came | the Captain posts a rule; "Too advanced for them." |
| One week later | the same three confirm again; "Here we [beep] go again." | the three say no, honestly; five confirm |
| New scene | | Sunday again: five confirmed, five arrived, the white Scrambler turns up; "Now it starts."; six helmets counted |
| End | one second of logo, loop to frame 0 | the closing line, then the series outro |
20 lines were recorded; "You don't have to join every ride…" and "Here we [beep] go again." were retired. 11 takes are unchanged.

## Checks on the third cut (half-size preview only)
| Check | Result |
|---|---|
| Length | 4774 frames, 2:39.1 (ceiling 2:45, aim was 2:30) |
| TypeScript | passes |
| Word check of the 20 new takes (`scripts/align_vo.py ep08`) | all pass; three with numbers ("Six means six", "Twenty-five", "Five said yes") pass only when compared against digits. Lowest scores: "Too advanced for them." 0.914 (heard as "Do advanced"), "Not coming, bhai." 0.917 and "Confirmed, bhai!" 0.929 ("bhai" heard as "by"), "100% coming, bro!" 0.923 (heard as "broke") |
| Loudness of the preview | -13.8 LUFS integrated, peak -1.5 dBFS |
| Black frames | none |
| Speech against everything else, per line | lowest: closing line 8.5 dB before mastering (the groove is back under it); the unchanged "No worries, bro." is 8.7 |
| Frames looked at | contact sheets of the opening, the ending and every 42nd frame; the Scrambler's arrival every 2nd frame |
| Not done | nobody has listened to it; `scripts/readcheck.mjs` was not run (it bundles the whole project, which does not load at this commit because of unfinished Ep09 work); no full-size render, cover, no-music version or square crop for this cut |
