# Ep09: "When a Female Rider Joins the Group" (2:59.9, fifth cut)

A comedy sketch, not a lesson. Three men change personality when a skilled, popular rider joins the Sunday ride; the Classic rider roasts them; she wins every scene. The joke is on the three men, never on her.

State: full-quality files delivered to the client on 24 December 2026 (`out/R4GE-Code-Ep09.mp4`, `-no-music.mp4`, `.srt`, `-cover.png`, `-cover-grid-3x4.png`; `out/` is not in the repository). The client approved the fifth preview ("looks good") and chose to render it as it is. Storyboard history and the client's decisions: `docs/SCRIPT-EP09.md`.
Subtitles: `public/subtitles/ep09.srt` and `.vtt` (74 cues). Composition `Episode09`; sound alone `Episode09Audio` (`bgm` true or false); cover `Ep09Cover`.

## Sixth cut (27 December 2026): in work, half-size preview for the client's approval
Everything below this section describes the fifth cut (delivered 24 December) unless it is listed here. Length: 2:59.5 (5,385 frames).

The client asked for a dramatic hook before the chat, a funnier line for the photographer, a cheer, a stylish hero entry for Priya and hearts for the three men; the client left the details to us.

| Part | What is new |
|---|---|
| `night` 0:00 (8.6 s) | Lightning over the Captain and his bike in the rain, the phone lights up in his pocket, he lifts it: "Hi! Can I join Sunday's ride?" (Priya's voice), a hold, the message on his visor, "Oh no." (`scenes/Night.tsx`) |
| `chat` 0:08 | The notice; then each reply is heard over its sender's own midnight: the R15 rider polishing, the Creator binning a wedding invitation ("I'm shooting a wedding on Sunday... Not anymore."), Latif behind eight alarm clocks; a "woo-hoo" cheer; dead cut to "Latif? Is that really you?" (`scenes/Chat.tsx`, `midnight*.tsx`) |
| `arrival` | `hero` beat: silhouette in the sun, colours arrive, the sunrise slides over her visor. The hearts are ON the men's visors, never eyes behind them (`visorArt` prop of `RiderFront`) |
| Cut to pay for it | "Which is her good side?", the forty-minutes chai story (the Classic rider's silent sip is now the punchline), "Storage full.", the aerial riding shot, parts of the wait at the meetup |

Corrected: the Captain says "reporting time, five thirty sharp", but the meetup card said 6:00 AM (also in the delivered fifth cut). The card is now 5:00 AM, reporting time 5:30 AM, so Latif is half an hour early.

Client on the first preview: "Starting is too fast". The flash-forward to Priya and the "Earlier that night" card (2.5 s and 1.3 s, our additions) are gone, which also keeps her entry unspoiled; their time went to the storm and to the gaps between the chat replies. Rule: open on one place and one person; no shot under about a second and a half in the first ten seconds.

Client, second preview: "Drop the she waited for me twice line". `e9_r06_twice` is out; he still rolls in last, one silent second (`ride.late`: he looks at her, his head drops), then the Captain's "Priya, you're sweep from now on." The time went to the opening.

Client, same day: "Drop the tyre pressure joke too and cut to he don't even clean his chain, while chapri is dusting her bike". `e9_y09_pressure`, `e9_r05_full`, `e9_y10_low` and the soft-tyre close-up are out. The Classic rider now speaks in front of the R15 rider, who is still polishing her bike; then his own dirty chain. The time is not refilled: the film is **2:51.5** (5,144 frames).

Client: "Why would captain ask Priya to be the sweep, make him compliment her riding and troll Chapri for his zigzag snake-like riding"; "show a bit of Chapri riding". `e9_c02_sweep` is out (a rider on a first ride with the group is never given the sweep's job). New, Captain: "Priya, beautiful riding. Very clean lines." / "And you... zigzag, zigzag. Who taught you to ride? A snake?" New two-second shot `ride.weave`: he snakes inside his own lane, nobody beside him and nobody passed, while she holds her line ahead; a small green snake icon over his helmet on the last word. It is mocked, never shown as skill. Length **2:58.4** (5,352 frames).

Client: "Looks good, go for the full render, at the end let Priya say goodbye, and when she reveals her boyfriend it looks like Classic is shooting chai at Latif, fix that." The two glasses that flew down the table are gone: the shot now opens as Latif draws his own glass back in. New last line, Priya beside her bike, waving: "Bye, guys! Ride safe!" (`e9_y18_bye`); the Captain and the Classic rider turn and nod, then she rides out, now with her engine heard. Length **2:59.5** (5,385 frames).

Client: the Creator's excuse at the end is now "I have an appointment." (`e9_k07_appointment`), not "Camera's in service."

New sound: `scripts/gen_audio_ep09b.py` (storm, thunder, phone, doom hit, card tune, hero theme, party beat), `public/audio/sfx/ep09_woohoo.wav` (three voice takes mixed). Voice clearance check: `python3 scripts/ep09_mixcheck.py`.
The real rider must see THIS version, not only the fifth cut, and say yes in writing.

## Before posting
- The real rider whose gear and bike were the reference must see the finished episode and say yes in writing. Her permission to use a look as reference is not approval of a sketch in which her character has a boyfriend and three admirers. Her account is not named anywhere in this repository.
- Length: 2:59.9. Reels longer than 3:00 are reported not to be recommended to non-followers, so nothing can be added without cutting something else.
- Voices are Sarvam text-to-speech; check its licence terms for commercial use before any paid promotion.

## Scenes
| # | Key | Time | What happens |
|---|---|---|---|
| 1 | `chat` | 0:00 | Saturday night group chat, each message spoken by its sender: the ride notice with "New rider joining us: Priya", "I'll be there at five.", "Which is her good side? Asking for lighting.", Latif "I'll be there first.", Captain "Latif? Is that really you?" |
| 2 | `meet` | 0:13 | 5:30 AM. Latif is the first one there; the Captain arrives ("Latif? Before me?"), then the Classic rider ("So this is what it takes to get you here on time?"), then the others. The three wait. An engine: "That's her!" It is the milkman. |
| 3 | `arrival` | 0:29 | Her bike in details, she parks, "Hey, guys! Good morning." All three do a lovestruck take (hearts, three heartbeats; a generic reaction, not a copy of any cartoon). The profile card: name, tick, 1M followers, no handle. "I also have followers." "Loan recovery agents don't count." Title card. |
| 4 | `connection` | 0:53 | Same bike. He wipes her bike ("I know this bike inside out."); she asks his tyre pressure ("Umm... full." "Front's low. I can see it from here."); the Classic rider: "He doesn't even clean his own chain." |
| 5 | `ride` | 1:14 | "Stay behind me. I'll show you the lines." Two riding set-ups, left-hand traffic, single file, no stunts; she rides cleanly. He rolls in last: "She waited for me. Twice." Captain: "Priya, you're sweep from now on." |
| 6 | `shoot` | 1:29 | The Creator asks for one quick shot; she hands him the reflector, photographs her own bike and posts it. Her post races to 40K likes. "Forty thousand likes? I got only four likes." "Three are from me, Captain and Latif." |
| 7 | `concierge` | 1:48 | The dhaba. Three chais land in front of her; "I don't drink chai."; the Classic rider slides all three to himself. |
| 8 | `breaking` | 2:04 | Nobody helps the Classic rider with his luggage; she asks for a tissue and gets three. The rant (one word beeped). "Guys. Help him with his luggage." They carry it. "Now say you want pakoras." |
| 9 | `twist` | 2:25 | "Oh, my boyfriend's calling." Record scratch; the one long silence. "Does he... ride?" "He's joining next Sunday." |
| 10 | `support` | 2:37 | The mirror: he cleans his own chain, Latif brings her the bill, the Creator's storage is full, three excuses for next Sunday. The Captain and the Classic rider laugh (a men's laugh, at the client's request: the two characters laughing, not an audience). "And we're back." She pays and rides out first. Eight frames of black, the outro's logo page. |

The "self-proclaimed expert" scene of the first cuts (formation briefing) was cut to get under 3:00.

## Spoken lines as recorded (48)
| Time | Who | Line |
|---|---|---|
| 0:00.3–0:04.4 | Captain | Sunday ride. Five thirty sharp. New rider joining us: Priya. |
| 0:04.6–0:05.9 | R15 rider | I'll be there at five. |
| 0:06.0–0:08.9 | Creator | Which is her good side? Asking for lighting. |
| 0:09.1–0:10.5 | Latif | I'll be there first. |
| 0:10.9–0:13.2 | Captain | Latif? Is that really you? |
| 0:16.9–0:18.5 | Captain | Latif? Before me? |
| 0:18.7–0:21.8 | Classic | So this is what it takes to get you here on time? |
| 0:25.5–0:26.1 | R15 rider | That's her! |
| 0:27.3–0:28.5 | Classic | That's the milkman. |
| 0:34.0–0:36.3 | Priya | Hey, guys! Good morning. |
| 0:38.4–0:41.9 | Creator | Bhai... that's Dharma Priya. One million followers! |
| 0:42.1–0:43.5 | R15 rider | I also have followers. |
| 0:43.8–0:46.3 | Classic | Loan recovery agents don't count. |
| 0:47.2–0:51.1 | Classic | Relax. She's here for breakfast, not auditions. |
| 0:53.5–0:56.4 | R15 rider | You ride an R15 too? Crazy coincidence, right? |
| 0:56.8–0:59.2 | Priya | Yeah. It's a pretty common bike. |
| 1:00.3–1:02.3 | R15 rider | Let me. I know this bike inside out. |
| 1:02.7–1:04.7 | Priya | What's your tyre pressure? |
| 1:05.3–1:06.0 | R15 rider | Umm... full. |
| 1:06.4–1:10.3 | Priya | Front's low. I can see it from here. |
| 1:11.3–1:13.2 | Classic | He doesn't even clean his own chain. |
| 1:14.2–1:16.4 | R15 rider | Stay behind me. I'll show you the lines. |
| 1:23.3–1:25.0 | R15 rider | She waited for me. Twice. |
| 1:25.3–1:28.4 | Captain | Priya, you're sweep from now on. |
| 1:29.3–1:30.6 | Creator | One quick shot with the bike? |
| 1:30.9–1:32.5 | Priya | Sure. Hold this. |
| 1:33.5–1:36.8 | Priya | Left. Perfect. Don't move. |
| 1:37.8–1:38.5 | Priya | Posted. |
| 1:40.6–1:43.1 | Creator | Forty thousand likes? I got only four likes. |
| 1:43.4–1:47.3 | Classic | Three are from me, Captain and Latif. |
| 1:48.3–1:51.9 | Latif | Water? Chai? Paratha? Anything else? |
| 1:53.9–1:56.1 | Priya | Oh. I don't drink chai. |
| 1:57.6–2:03.6 | Classic | Last Sunday, I asked him to bring me a chai. Man disappeared for forty minutes. |
| 2:04.7–2:06.9 | Classic | Someone give me a hand with this luggage. |
| 2:07.5–2:09.4 | Priya | Does anyone have a tissue? |
| 2:12.1–2:17.2 | Classic | I've been riding with you [beep] for years! Nobody's ever offered me a tissue! |
| 2:17.8–2:20.8 | Priya | Guys. Help him with his luggage. |
| 2:22.5–2:24.5 | Classic | Now say you want pakoras. |
| 2:27.1–2:31.3 | Priya | Oh, my boyfriend's calling. One second, guys. |
| 2:33.5–2:34.3 | R15 rider | Does he... ride? |
| 2:34.7–2:36.6 | Priya | He's joining next Sunday. |
| 2:40.7–2:42.6 | Latif | Your share is one forty. |
| 2:43.1–2:44.2 | Creator | Storage full. |
| 2:44.6–2:47.2 | Priya | So, same time next Sunday? |
| 2:47.5–2:48.3 | R15 rider | Might rain. |
| 2:48.6–2:49.6 | Creator | I have an appointment. |
| 2:49.8–2:50.7 | Latif | Might be late. |
| 2:53.2–2:54.1 | Classic | And we're back. |

## Cover text
THE R4GE CODE · EP. 09 / WHEN SHE JOINS THE RIDE / BREAKFAST RIDE? (the client kept the pill, 24 December 2026)

## Caption (suggestion, not yet agreed with the client)
Reporting time 5:30. Three of them were early for the first time ever. Tag the one who cleans everyone's bike but his own.

Follow @r4ge.crew

## Hashtags
#r4ge #groupride #sundayride #ridersofindia #bikerlife

## Checks on the delivered files
| Check | Result |
|---|---|
| Length | 5396 frames, 179.87 s (2:59.9); 1080×1920, 30 fps, about 15 Mbit/s |
| TypeScript | passes |
| Blank frames (`scripts/flashcheck.py`) | none; the only dark run is the planned 8 frames (5308–5315) before the logo page. Rendered in nine parts, each scanned; no part needed a second render |
| Loudness | −14.2 LUFS integrated, peak −2.4 dBFS (no-music version: −14.2, −2.6) |
| Speech against everything else, per line | lowest: the rant 4.2 dB (the beep is part of the background there, by design), "I know this bike inside out." 7.9, "Forty thousand likes?…" 7.9, "That's her!" 8.5; every other line above 9 |
| Text (`scripts/readcheck.mjs`, every 15th frame, half size) | 1 failing frame, which is the planned black; 3 notes on text still moving in (one chat bubble under a caption at 0:06, a few frames); 6 static stretches of about a second |
| Frames looked at | a contact sheet of every 150th frame, five half-size frames, one full-size crop, the logo page, the cover |
| Not done | nobody but the client has watched it in motion or listened to it; full-size frames were not inspected one by one |

## Things to listen and look for (known weak points)
- Word check heard "That's her!" as "That's it", "Three are from me" as "Free are from me", and was unsure of "Priya, you're sweep".
- Her entrance is shorter than in the first cut; the R15 rider is half hidden during the lovestruck take.
- The title card holds under two seconds for seven words; the "MY BOYFRIEND" call screen is brief.
- The wait at the meetup and the dismounts between shots are compressed.

## How this cut was rendered
Picture in nine parts of 600 frames at three browser tabs, alone on the machine (about two hours); each part scanned with `scripts/flashcheck.py` before joining. Sound rendered separately with and without music, raised by 3.75 dB (3.85 without music) through a limiter at 0.71, AAC 256 kbit/s; picture copied, not re-encoded.
