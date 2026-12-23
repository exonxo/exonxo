# Ep08: "100% Coming, Bro." (1:45)

A comedy sketch, not a lesson: riders who confirm on Saturday night and vanish on Sunday morning. One takeaway: "You don't have to join every ride. Just stop confirming every ride."

Files: `out/R4GE-Code-Ep08.mp4`, `out/R4GE-Code-Ep08-no-music.mp4`, `out/R4GE-Code-Ep08-cover.png`, `out/R4GE-Code-Ep08-cover-grid-3x4.png`, `public/subtitles/ep08.srt`.
Storyboard, client's decisions and sound plan: `docs/SCRIPT-EP08.md`. Design sheets for the three new riders: compositions `dev-ep08-canceller`, `-scientist`, `-pending`, `-lineup`.

## Hooks
1. Used: the group chat filling up with "100% coming, bro!" under the title, from frame 1; "25 CONFIRMED" at 0:06; hard cut to two riders at an empty meetup at 0:07.
2. "25 confirmed. 5 arrived."
3. "Bike isn't starting, or its owner?"

## Spoken lines as recorded
| Time | Who | Line |
|---|---|---|
| 0:12.2–0:12.9 | Captain | You're early? |
| 0:13.2–0:15.0 | Late Latif | Am I at the wrong meetup point? |
| 0:21.6–0:24.7 | Serial Canceller (voice note) | Bhai, bike isn't starting. You guys carry on. |
| 0:28.5–0:30.2 | Captain (typed and spoken) | No worries, bro. Next time. |
| 0:30.9–0:33.0 | Man with a Plan | Bike isn't starting, or its owner? |
| 0:36.4–0:43.6 | Weather Scientist | According to this radar, there's a developing cloud system 87 kilometres away. Not taking any chances, bro. |
| 0:45.9–0:49.1 | Man with a Plan | Bhai, it's a breakfast ride. Not a satellite launch. |
| 0:54.9–0:59.2 | His wife (next room, never seen) | Where are you going? We're going to my parents' place today. |
| 1:00.0–1:00.7 | Permission Pending Guy | Nowhere. |
| 1:07.0–1:11.8 | Man with a Plan | Then why the [beep] did you confirm last night? Check your schedule first, you [beep]. |
| 1:20.0–1:21.1 | Captain | Right. We're leaving. |
| 1:29.2–1:33.2 | Captain | You don't have to join every ride. Just stop confirming every ride. |
| 1:41.7–1:43.4 | Man with a Plan | Here we [beep] go again. |

## Caption
25 confirmed. 5 arrived. You don't have to join every ride. Just stop confirming every ride. Tag the one who is "100% coming, bro."

Follow @r4ge.crew

## Hashtags
#r4ge #groupride #sundayride #ridersofindia #bikerlife

## Cover text
100% COMING, BRO. / 25 CONFIRMED. 5 ARRIVED.

## Pinned comment
Which one are you: the Serial Canceller, the Weather Scientist or Permission Pending?

## Second cut: re-timed for reading
The client's note on the first cut (1:24): "Video is too fast to understand". The speech was not the cause; the text on screen was. Several shots gave about one second for two or three pieces of text. Every reading beat is now about twice as long, aiming at half a second plus about a third of a second per word, and the trims made to reach 90 seconds are withdrawn. The opening flood of nine messages is the one place that still cannot be read in full, on purpose: only its first three messages matter later. Speech is unchanged.

| Beat | First cut | Now |
|---|---|---|
| Opening chat (nine messages, the poll, "25 CONFIRMED") | 5.0 s | 7.3 s; the first three messages come 0.7 s apart, then the flood speeds up |
| Canceller's bike with his name and "BIKE: PERFECT" | 1.0 s | 3.4 s |
| "THE OWNER / ALSO PERFECT" in the bedroom | 0.9 s | 2.3 s |
| Seven weather pictures and "Bro, look at this." | 1.5 s | 2.8 s |
| "LAST NIGHT" and his message | 1.1 s | 1.7 s |
| "Sorry boys. Family commitment." | 1.0 s | 2.2 s |
| Five cancellations with their replies | 3.2 s | 5.5 s |
| Riding montage, three shots | 3.5 s | 4.6 s |
| "BREAKFAST. ALL FIVE." | 1.2 s | 1.9 s |
| "ONE WEEK LATER…" and the chat again | 3.3 s | 5.9 s |

## Checks run
- Text legibility and overlap (`scripts/readcheck.mjs`): pass on the sampled frames.
- Preview checked frame by frame for jumps: no one-frame flashes, no black frames, every cut on a planned beat.
- In the finished files of the second cut (3,138 frames, 1:44.6) every voice sits at least 7.6 dB above its background (the lowest is the Captain's typed reply, over the typing ticks). Loudness −14.5 LUFS with music, −14.8 without; peaks at −2.6 and −2.7 dBFS. No black frames, no one-frame flashes, every cut on a planned beat, shortest shot 1.2 s; the text check passes on 70 frames.
- Opening three seconds readable with the sound off (title, the meetup post, four "coming" messages). The last frame is the logo over a dimmed shot and cuts straight to the first frame.
- Speech recognition heard all 13 recorded lines correctly (90% word match or better).

## Honest limits
- Nobody has listened to the audio. Levels were measured; delivery, the comic timing of the pauses, the snore and the new funk track were not judged by ear.
- The censored words are mild stand-ins under a full beep, so the beep never clips a real swear word.
- The riding montage is 4.6 seconds; the five ride staggered about one second apart at roughly 80 km/h, all in full gear.
- The three new bikes have side views only. The Apache's rake is a guess; far sides and engine covers are drawn by eye.
- The Serial Canceller's amber accent is the artist's choice; the client asked only for his own colour theme.
- At 1:45 it is over the brief's 75 to 90 seconds; the first cut met that limit and could not be read. The first spoken line comes at 0:12.
- No series outro in this episode (the client's choice of the loop ending), so there is no "follow" line on screen, only the logo and @r4ge.crew for one second.
