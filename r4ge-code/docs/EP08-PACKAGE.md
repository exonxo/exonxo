# Ep08: "100% Coming, Bro." (1:24)

A comedy sketch, not a lesson: riders who confirm on Saturday night and vanish on Sunday morning. One takeaway: "You don't have to join every ride. Just stop confirming every ride."

Files: `out/R4GE-Code-Ep08.mp4`, `out/R4GE-Code-Ep08-no-music.mp4`, `out/R4GE-Code-Ep08-cover.png`, `out/R4GE-Code-Ep08-cover-grid-3x4.png`, `public/subtitles/ep08.srt`.
Storyboard, client's decisions and sound plan: `docs/SCRIPT-EP08.md`. Design sheets for the three new riders: compositions `dev-ep08-canceller`, `-scientist`, `-pending`, `-lineup`.

## Hooks
1. Used: the group chat filling up with "100% coming, bro!" under the title, from frame 1; "25 CONFIRMED" at 0:04; hard cut to two riders at an empty meetup at 0:05.
2. "25 confirmed. 5 arrived."
3. "Bike isn't starting, or its owner?"

## Spoken lines as recorded
| Time | Who | Line |
|---|---|---|
| 0:09.7–0:10.5 | Captain | You're early? |
| 0:10.8–0:12.5 | Late Latif | Am I at the wrong meetup point? |
| 0:17.4–0:20.5 | Serial Canceller (voice note) | Bhai, bike isn't starting. You guys carry on. |
| 0:22.2–0:24.0 | Captain (typed and spoken) | No worries, bro. Next time. |
| 0:24.6–0:26.6 | Man with a Plan | Bike isn't starting, or its owner? |
| 0:28.7–0:35.9 | Weather Scientist | According to this radar, there's a developing cloud system 87 kilometres away. Not taking any chances, bro. |
| 0:37.3–0:40.5 | Man with a Plan | Bhai, it's a breakfast ride. Not a satellite launch. |
| 0:44.7–0:48.9 | His wife (next room, never seen) | Where are you going? We're going to my parents' place today. |
| 0:49.5–0:50.2 | Permission Pending Guy | Nowhere. |
| 0:54.6–0:59.3 | Man with a Plan | Then why the [beep] did you confirm last night? Check your schedule first, you [beep]. |
| 1:04.9–1:06.0 | Captain | Right. We're leaving. |
| 1:11.9–1:15.9 | Captain | You don't have to join every ride. Just stop confirming every ride. |
| 1:21.5–1:23.1 | Man with a Plan | Here we [beep] go again. |

## Caption
25 confirmed. 5 arrived. You don't have to join every ride. Just stop confirming every ride. Tag the one who is "100% coming, bro."

Follow @r4ge.crew

## Hashtags
#r4ge #groupride #sundayride #ridersofindia #bikerlife

## Cover text
100% COMING, BRO. / 25 CONFIRMED. 5 ARRIVED.

## Pinned comment
Which one are you: the Serial Canceller, the Weather Scientist or Permission Pending?

## Checks run
- Text legibility and overlap (`scripts/readcheck.mjs`): pass on the sampled frames.
- Preview checked frame by frame for jumps: no one-frame flashes, no black frames, every cut on a planned beat.
- In the finished files every voice sits at least 7.9 dB above its background (the lowest is the Captain's typed reply, over the typing ticks). Loudness −14.4 LUFS with music, −14.6 without; peaks at −2.5 dBFS or lower. 2,526 frames, 1:24.2, no black frames.
- Opening three seconds readable with the sound off (title, the meetup post, four "coming" messages). The last frame is the logo over a dimmed shot and cuts straight to the first frame.
- Speech recognition heard all 13 recorded lines correctly (90% word match or better).

## Honest limits
- Nobody has listened to the audio. Levels were measured; delivery, the comic timing of the pauses, the snore and the new funk track were not judged by ear.
- The censored words are mild stand-ins under a full beep, so the beep never clips a real swear word.
- The riding montage is 3.5 seconds; the five ride staggered about one second apart at roughly 80 km/h, all in full gear.
- The three new bikes have side views only. The Apache's rake is a guess; far sides and engine covers are drawn by eye.
- The Serial Canceller's amber accent is the artist's choice; the client asked only for his own colour theme.
- At 1:24 it is inside the brief's 75 to 90 seconds but far over what Episode 1 held viewers for.
- No series outro in this episode (the client's choice of the loop ending), so there is no "follow" line on screen, only the logo and @r4ge.crew for one second.
