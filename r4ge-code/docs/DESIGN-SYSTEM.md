# The R4GE Code: Reels design system and decisions

Every decision made so far for the animated series, so a new session can carry on without asking again.
"Client" means the R4GE owner. Where files disagree, the newest client decision here wins.
Post layouts, colours, type and logo files are in the client's private "R4GE style sheet" design system, together with
audience results and the posting plan. **This repository is public: never add account statistics, personal details, bike photos or number plates.**

## 1. Format
- 1080 × 1920, 30 fps, Remotion (React + TypeScript), everything drawn in code. Instagram only.
- **One Reel = one problem and one lesson, 20–35 s.** Up to 60 s only when safety needs it. The long episodes (Ep03 to Ep05) are source material to split, not to post whole.
- Deliver every time: video with music, video without music (for trending audio), cover, 3:4 grid crop, subtitles, posting package.
- The posting package holds three hooks, timed script, animation notes, on-screen text, shorter and longer scripts, caption, five hashtags, thumbnail text, likely drop-off points, safety basis.

## 2. Structure of a Reel
| Part | Rule |
|---|---|
| Frame 1 | The problem is already moving, under the series intro band (below). No greeting, no logo, no separate title card |
| 0–2 s | A mistake, a dangerous moment or a question |
| Middle | Something meaningful changes on screen every 1–3 s. Real demonstrations, never static info cards |
| About 60% | Follow line, tied to the next lesson by name. Never a generic "follow for more" |
| End | The series outro (below): two closing lines, then Episode 1's logo page. No next-episode teaser |

### The series intro and outro (client's decision, December 2026: the same in every episode)
Both live in `src/components/hud/series`. Never build a separate version in an episode; change them there.
- **Intro, `SeriesIntro {f, ep, title, out}`**: a red band over the running picture from frame 1. Tag THE R4GE CODE and the episode number at the top left, the title under it in one or two lines, white capitals. The band slides up when the first shot ends. The problem is already happening below it. No chime.
- **Outro, `SeriesOutro {f, lines, backdrop}`**: **always Episode 1's outro**, 132 frames (4.4 s). Page 1: two closing lines (white, then red) over a dimmed black-and-white frame of the episode. A long white line may be passed as two rows (three strings: white, white, red) so the type stays large; Ep08 does this. Page 2: THE R4GE CODE, the logo with `r4ge_sting`, JOIN US., LINK IN BIO, @r4ge.crew, "We grow together, RAGE together." Only the two lines and the backdrop change.
- Sound for the outro: `r4ge_sting` at `OUTRO.LOGO` (0.55), `ui_tick` at `OUTRO.LINK`.
- **Ep08 is no longer an exception** (client's decision, 24 December 2026). Its second cut looped (one second of the logo, then a hard cut back into the opening chat, no series outro); the third cut ends on the series outro like every other episode. The loop cut is commit `c3f4e5c`.
- **Second recorded exception: Ep09** (client's decision, 23 December 2026). A cold open without the intro band, then a title card after scene 2, built from the band's own type and colours; it ends on the outro's logo page alone, without the two closing lines. This does not change the rule for any other episode.
- In use from Ep06 on. Posted episodes stay as they are.

- A follow line that promises "next" fixes the posting order. Check it before scheduling.
- Humour: about 20%, one short exchange, usually the R15 rider being wrong and the Captain answering dry. Useful beats funny.
- The client likes to approve or edit scripts for big changes. Trim rushed scenes; leave time to read.

### Announcements (films and posters that are not episodes)
- Posters and covers: characters in the series' own 2D drawing with all their story details (helmet vents, intercom, jacket armour, R4GE badge). 3D riders lose that detail (client, 27 Dec 2026). Use the front view `RiderFront` for any rider shown large; the simplified road riders are only for small, distant ones. No long necks: the helmet sits in the collar.
- A real rider drawn from a client picture: match gear, colours and bike shape, but no maker names, badges or number, and no name in the repository. Guests' logos stay off gear unless the client's picture shows one; then use only the client's own file.
- No red series band, no series tag, no Episode 1 outro: they mark the lessons. An announcement has its own end cards; the first one is the New Year Ride 2027.
- **The ride comes first, the collaboration second** (client's decision, December 2026): name, date, place and times are the largest things; the partner is a small credit with their own logo file, never redrawn, never on bikes or clothes. Partner logos stay out of this public repository (`public/nyr27-local/`, git-ignored); without the file the name appears in plain type.

**Short scripts:** the client's standing 8-block format is in `docs/SCRIPT-FORMAT-8-BLOCK.md`.

## 3. Look
- Red `#FF3B2A`, ink `#161516`, charcoal `#1E1E1E`, white. Tokens: `src/brand/tokens.ts`.
- **Headlines always in capitals.** The posts use Horizon from Canva, which can't be exported; Archivo at width 125 stands in. "GC Horizon" is a different font: don't use it. Labels Inter, handles Poppins.
- The R4GE logo is always the PNG, never typed or redrawn. In speech it is "RAGE".
- Intro and end graphics use the post look (red band, halftone, wordmark wall). Riding scenes stay illustrated in full colour with a clear blue sky and modern Indian roads (not vintage).
- Teaching colours: red = danger, green = correct, amber = caution or reaction, light blue = clutch.
- Premium and mature. Avoid busy end screens, comic bursts and anything that looks like generic AI.
- Safe zone x 72–1008; the profile grid crop keeps y 240–1680. Captions sit at y 1340: nothing may run behind them (use `noLaneLine` on `HighwaySide`, `stopBox={false}` on `ControlledStopDemonstration`).

### Covers
Red band with the headline, series name "THE R4GE CODE" above it and inside the grid crop, the hook's own shot below, one short question. Colourful, large type, readable at grid size. Series tag uses `ep=""` on single-lesson Reels.

## 4. Characters
Full descriptions: `docs/ART-V3.md`. Voices are Sarvam Bulbul v3, approved by the client.

| Character | Role | Bike | Voice, pace |
|---|---|---|---|
| Captain | Calm leader, dry wit, teaches. A little shorter and stockier | Ronin, fully black including forks, high front fender | aditya, 1.15 |
| The Chaprii ("R15 rider") | Overconfident, harmless. "I am a chapri" when introduced | R15, black and blue with a green claw mark, no sponsor logo | vijay, 1.2 |
| Plan | Careful senior | Classic 350 | varun, 1.0 |
| Creator | Always filming | Himalayan | sunny, 1.15 |
| Latif | Always late | CB350RS | ashutosh, 0.9 |
| Nomad | Laid-back | Xpulse | see `ep02/vo-script.json` |
| Newbie (`HUNTER`, look id `hunter`; Ep07) | New rider, a keen, nervous college kid | Hunter 350, red | dev, 1.15, temperature 0.85, then pitch lifted (`scripts/ep07_vo_fx.py`): high, shrill, college kid |
| The Serial Canceller (`CANCELLER`; Ep08) | Loudest in the group chat, rarely turns up. The tallest in the cast, broad shoulders but lean and fit (client, December 2026: "too fat, make him a bit skinny and fit"). Deep, friendly, convincing | Scrambler 400 X, white, with an aftermarket backrest; always spotless | mani 1.0, through a phone speaker when it is a voice note |
| The Weather Scientist (`SCIENTIST`; Ep08) | Over-analyses forecasts; serious, needlessly technical | Guerrilla 450, brown | amit 1.0 |
| The Permission Pending Guy (`PENDING`; Ep08) | Confirms without checking at home; loud in the chat, soft-spoken at home | Apache RTR 310 | manan 0.9, quiet, for the whisper at home; manan 1.0 at normal level when he types in the group (`PENDING_CHAT`, Ep08 third cut; not yet heard by the client). His wife (heard from another room, never seen): kavitha 1.0 |
| Dharma Priya (`PRIYA`; Ep09) | A skilled, popular rider who joins the group; confident, mature, amused. Fictional name; her gear and bike are based on a real rider's, with her permission as stated by the client; nothing of the person herself is drawn (helmet on, opaque visor). Black helmet with fluorescent yellow-green panels and a blue-violet mirror visor, black zip top, leopard-print riding pants, tall black boots, neon and black hydration pack (client chose colourway B, lime and leopard) | R15, matt grey with hot pink wheels and a pink-to-blue slash graphic (`r15`, livery `greypink`; client chose it over the all-pink `pink`) | neha 1.0: mature, confident, dry |
| The Traffic Officer (`Officer.tsx`; Ep12) | Fictional. Loud when he feels ignored, fair and exact once people talk to him; never a villain. **The one face in the series** (client, December 2026: "a typical indian trafic police wearing white half face helmet and googles with a moustache visible"): white half-face helmet, dark goggles (no eyes), thick black moustache, mouth that speaks. White shirt, plain reflective vest, khaki trousers. No badge, crest, name plate or lettering | on foot | gokul 1.1 (first choice, client is picking from three) |

- The three Ep08 riders (client's definitions, recurring; looks in `looks.ts`, sheets `dev-ep08-canceller`, `-scientist`, `-pending`, `-lineup`). **Each has a different helmet shape and one colour theme of his own** (client, December 2026). Fixed from here on:
  - Canceller: white with one amber accent. Round retro full-face helmet in amber with cream stripes and a wide flat dark visor; white touring jacket with amber panels, pale trousers, white boots.
  - Scientist: red, black and white. White motocross helmet with a long peak and separate dark goggles on a red strap; red jacket with black armour, black trousers, black boots with white soles.
  - Pending: black with neon green. Sharp sport full-face helmet with a rear spoiler and green blades; short black sport jacket with thin green chevrons; neon-green boots.

- Newbie's outfit (client's choice): black full-face helmet with a plain painted white X (front, both sides, back and top; `helmet-x`), black short hooded jacket with light-grey piping and reflective strips, ordinary blue jeans, brown boots, blue gloves, slim build. No red on him, so he is never mistaken for the Captain. Sheet: `dev-bikeviews-newbie`, still `out/R4GE-character-new-rider.png`.
- Helmets never come off. **Never show eyes behind a visor**: mood is body language plus small icons at the head (`Emote`). Heart eyes are drawn as two glowing hearts ON the visor glass (`visorArt`, Ep09 sixth cut), never as eyes.
- **One exception, the client's decision for Ep10 (24 December 2026):** a rider resting at a planned stop may take the helmet off if he is seen from behind only. The back of the head and shoulders, never a face or a profile, and the helmet is back on before he turns. It does not apply to riding, to anyone astride a running bike, or to any other scene.
- **No company names in speech** (client, Ep10): "a cab", "Maps". Nothing of a real brand on screen either (section 6).
- Full riding gear on everyone.
- Art pass v4 (gear detail). Three sizes of detail: the outline is a real drawn shape; a raised part (armour, strap, buckle, vent) gets one lit edge and one shadow edge; stitches and tread are thin lines drawn only where the shot is close enough to show them.
  - Gloves: separate fingers, a hard knuckle shell, a seam at the palm and cuff, a wrist strap with a buckle. Never a plain mitt.
  - Legs and boots: shaped knee armour with straps, a seam down the leg, a boot shaft with straps and buckles, a toe box, a sole with a heel block, folds at the ankle.
  - Helmets: neck roll, chin-strap tail, vents with a lit lip, part lines. On the back of a helmet never draw two round or wide openings side by side: they read as eyes. Rear vents are slats stacked at the edges.
  - The close-ups of the controls (hand on lever, boot on pedal) are in `components/edu4/CloseupArt.tsx`. Ep03b keeps its own older drawing in `episodes/ep03b/scenes/b_insets.tsx`.
  - Check sheets: `dev-art4-*` (`src/dev/art4.preview.tsx`).

### Bikes
All seven cast bikes are drawn in full detail from every angle. `BikeSheet` shows them: frame 0 Captain (Ronin), 1 R15, 2 Latif (`cb350rs`), 3 Plan (`classic`, dark green), 4 Creator (`himalayan`, black), 5 Nomad (`xpulse210`), 6 Newbie (`hunter350`). Stills are in `out/R4GE-bike-sheet-*.png`.
- Ep08 bikes, side views only so far (`components/moto/bikes/`; the top-down entries are stand-ins): `scrambler400x` (white tank with one black band, gold fork, stepped black seat, two stacked black silencers, bolt-on backrest), `guerrilla450` (matt brown tank, front mudguard and tail cowl, stubby silver silencer), `rtr310` (black, silver trellis frame, solid red wheels, long black can, open air under the tail). Built to the makers' published sizes and checked against the makers' own side photos; the sources are in each file's header. Client's notes (December 2026): do not draw bikes bulky; keep the Apache's tail open. Weak points: the RTR 310's rake is a guess and its positions were read from a perspective picture; far sides and engine covers are by eye. No badges or lettering, blank plates.
- Newbie's bike (`hunter350`): red teardrop tank over a black lower section, black engine, exhaust and side panels, stepped one-piece seat, short upswept silencer, black alloys, round dial with a small navigation pod. Built to the published sizes (wheelbase 137 cm, seat 79 cm, 17-inch wheels). Client asked for a 1:1 replica, so no added decoration; spoke pattern, fork gaiters and panel shapes were drawn by eye and still need the client's check. No badge or name, blank plate.
- `components/moto/cockpit`: `<Cockpit bike=...>` for all seven bikes, the rider's view with working instruments. Latif and Plan get a round dial with a small display, the Creator a round display under a tall screen, Nomad a slim upright display and hand guards. Props include `speed` (60), `rpm`, `gear`, `abs`, `indicator`, `brakeSqueeze`, `clutchPull`. Speed on the dial must match the story. `RiderPOV` uses the R15 by default; with `bike="ronin"` its phone partly covers the car, so fix that before using it.
- `components/moto/views`: `<BikeView variant view>`, one solid model per bike for front, three-quarter and rear, or any angle. Bike only, no rider.
- Hand-signal scenes: `<RiderRear bike=...>` takes `ronin`, `r15`, `classic`, `cb350rs`, `himalayan`, `xpulse210`, `hunter350`. The last four are drawn from the solid model (`signals/CrewRear.tsx`); the classic still uses its older hand-drawn rear rig.
- The solid models and cockpits of Plan's and the Creator's bikes are fixed to the paint they wear in the episodes (green, black). The side and top views still take `livery`.
- Side and top views are separate drawings. Change a colour or marking in both places.
- The R15 carries the green claw mark on both sides of the fairing.
- No daylight through the middle of a bike. Behind the engine and under the seat there is always an inner rear mudguard, airbox, battery box and frame tubes, in the side view and in the solid model. Black parts are told apart by two or three near-black tones, a lit edge and a thin outline, not by colour.

- **Clatic** (jersey promo; the vendor who makes the club jersey): tall, all black, black full-face helmet with a rear spoiler and a black visor (`visor: 'black'`), CLATIC on his gear, white Xpulse 200 rally bike (`xpulse210`, livery `rally200`). He never speaks. Handle: @clatic_.
- **The club jersey**: `inJersey(look)` puts any rider in it; `facing="back"` shows a rider from behind. The print is the client's own artwork, kept out of this repository. Never worn while riding: it is not armour.

## 5. Safety rules
- **A raised fist bent in an L is this group's STOP signal.** Never use a fist as a cheer. Say it is the crew's own signal and that signals must be agreed before the ride.
- No crashes, injuries, near misses, stunts or real skids. A diagram may show a locked wheel.
- Check facts against rider manuals and record the sources in `docs/*-VERIFICATION.md` or the package. Label example numbers as examples.
- **Match the danger to the bike shown.** The R15 has ABS: never show its wheel locking. Say "without ABS" for front wheel lock; with ABS the rear can still lift and weight is thrown forward.
- No fixed front/rear brake ratio, no "ABS stops you shorter", no invented statistics ("most riders").
- Practice advice always says slow, safe and traffic-free.
- Checked lines: ABS works after you brake; 60 km/h is nearly 17 m a second; double the speed needs roughly four times the braking distance; clutch in during an emergency stop; engine braking usually does not turn on the brake light.
- India rides on the left. No riding instructor has reviewed any episode; say so.

## 6. Names, logos, licences
- **Law on screen (Ep12):** quote the text itself with its section number, never a paraphrase in quotation marks; four classes in fixed colours (`ep12/kit/classes.ts`: green, red, amber UNCLEAR, grey NO RULE FOUND); finding no ban is never shown as permission; a fine amount always stands with its source and date. Pages are our own typeset cards, no emblem or seal. Re-enactments carry FICTIONAL RE-ENACTMENT (`ep12/kit/Tag.tsx`). If a film asks a question, one shot answers all of it before the end ("we actually didn't give a final verdict", client, December 2026).
- **Intercoms on helmets (Ep12):** add the accessory `intercom` or `intercom-on` to a look (`ep12/kit/looks.ts`); front, side, rear and top views draw it.
- **Riders and the police:** nobody in the crew gives an officer an order or tells them to calm down. They ask politely, open hands or palms together (client, December 2026).
- **Map of India:** only `src/episodes/ep12/kit/map` (`IndiaMap`, 36 states and territories, the full boundary India claims). Never draw or download another outline. Credit in the caption: "Map: DataMeet India community, CC BY 4.0, simplified and coloured."
- No real brand logos. Number plates blank. Never copy the client's bike photos into the repository.
- The dhaba is "Aazad Hind Dhaba", with a petrol pump, spelling kept on purpose.
- Sarvam needs a plan that allows commercial use. ElevenLabs' free plan does not, so it isn't used.
- Handle on screen: `@r4ge.crew`.

## 7. Sound
- Voice first: every line at least 7 dB above everything else together. Measure it on the FINISHED file: the limiter takes more off the voice than off the bed (Ep08's closing line fell from 8.5 dB to 6.8 dB in mastering and had to be remixed). Loops for engine and road stay near 0.11–0.13.
- Finished level −14 LUFS, peak at or below about −1.9 dBFS.
- Music and effects are original (118 BPM groove from Ep04 onwards). No chime on the intro.
- Swearing is written as a mild word and covered with a 1 kHz beep (`beeps` in `vo-script.json`); captions and subtitles print [BEEP].
- Comedy comes from silence: the music is cut dead, not faded, before a stare or a punchline.
- Group rides: `ep07_engine` holds six different engines driven by the same model that moves the bikes. Radio lines get the intercom filter in `scripts/ep07_vo_fx.py`.
- Measure voice against the bed at 48 kHz: at 16 kHz the timing error makes high voices look too quiet.
- Listen for words that can be misheard: "seventeen" against "seventy". Use `scripts/align_vo.py` and re-record flagged lines. Key steps should not be rushed (about 170 words a minute).

## 8. How to make the next Reel
1. Copy `src/episodes/short02/` (`vo-script.json`, `timeline.ts`, `beats.ts`, `sound.ts`, `scenes/Shots.tsx`, `Cover.tsx`). Use a new line prefix such as `s3_`.
2. `python3 scripts/gen_vo.py short03 --takes 3 --paces 1.15,1.25`, then `python3 scripts/align_vo.py short03`.
3. Add the compositions to `src/Root.tsx`; make a `scripts/short03-docs.ts`; run it and `node scripts/make-subs.mjs short03`.
4. `npx tsc --noEmit -p .`, then `node scripts/readcheck.mjs Short03 --rebundle --every 15 --range 0-<last> --concurrency 3 --out <file>.json`. It must pass. Look at stills too: it does not see lines behind captions or a covered face.
5. Render picture and sound separately, set the level, join them. Measure the voice against the background. Voice files are 24-bit: read them with ffmpeg.
6. Write `docs/SHORT03-PACKAGE.md`, update section 9 here, commit, push.

Reusable shots: `Cockpit` and `BikeView` (section 4), `RiderPOV` and `PromiseBand` (`short01/scenes/pov.tsx`), `ReactionTimeComparison`, `ControlledStopDemonstration`, lever/pedal/clutch close-ups, `ABSWheelAnimation` (`components/edu4`), rev-matching kit (`components/edu5`), hand signals (`components/signals`), formations (`components/formation`).
- Group riding on the road (`components/corner/road`): `GroupRoad` draws all six riders with their bikes from any side, sorted with the trees, with `time="day"` or `"sunset"`; `riderAnchors` gives the screen points for labels.
- Cameras for it: `chaseCam` (behind), `leadCam` (ahead, looking back), `sideCam` (roadside), `droneCam` (above; `span` = metres of road that must fit). `ChaseRider` and `ChaseShot` stay as Ep06 uses them.

Mistakes not to repeat: a find-and-replace over `public/audio` changed bytes inside two sound files, so limit it to text files; two still renders bundling at once clash, so share one bundle.

**Stills while several agents work (Ep10):** `scripts/stills.mjs` now waits its turn (a lock in `out/`), can leave the 600 MB of sound out of its bundle (`SLIM=1`), removes its bundle afterwards, and takes another entry file (`ENTRY=src/episodes/ep10/dev/garage.entry.tsx`). Give each agent a dev entry that imports only its own scenes, mounted at the episode's own frame numbers (`Ep10Picture` in `src/episodes/ep10/shell.tsx`), so one unfinished scene cannot break another agent's stills. Lock the timeline before the agents start, and give them one shared file for anything that must look the same in every scene (the luggage).

**Blank frames (found December 2026):** on a busy machine the renderer sometimes screenshots one frame at a cut before the page has drawn it, and that frame is the plain dark background. It is random: the same bundle and frames show it on one run and not on the next, and a still of the same frame is fine. `blackdetect d=0.1` does not see it (it is shorter than three frames), so finals of Ep01 to Ep08's second cut were never checked for it. From Ep09 on: render the picture in parts with nothing else running, run `python3 scripts/flashcheck.py <file>` on every part and on the final, and render a part again if it reports a dark run of one to three frames or a flash. Planned black (Ep09's eight frames before the logo page) is a longer run and is expected.

**Length (December 2026):** Reels longer than 3:00 are reported not to be recommended to non-followers. No episode goes over 2:59.

**Reading time (client, December 2026, after Ep08's first cut was "too fast to understand"):** any text on screen holds for at least half a second plus about a third of a second per word, counted from the moment it has finished appearing. Two or three texts in one shot are added together. Chat messages that the story needs later get this time one by one; only background messages may flood. Never trim a reading beat to reach a target length: cut a shot or a line instead.

**Answering comments (client, December 2026, Ep11):** show the actual comment, whole and word for word, right before the answer, and answer the latest comment near the end. Redraw it (`CommentCard`, `FULL` in `src/episodes/ep11/kit`): grey blocks for the name and the picture, never an account name anywhere in the repository; leave insults out and mark the gap with "…"; the like count is the real one, or none. Check who wrote what before counting people in the script: two comments by one person are not "two riders" (the grey name block keeps the same width for the same person). Credit the commenter where they are right. Say only what the sources say, and put the study's limits on any card that will be screenshotted.

**Pauses near the end (client, December 2026, Ep11):** the last 45 seconds carry no silence longer than about a second between lines, and a closing card stands at most 1.5 s after the last word. Speak over the screenshot card instead of holding it in silence; viewers can hold the Reel with a finger. This replaces the 8 s still card of Ep10.

**Slow motion (Ep11):** one slow-motion factor from start to end of a braking shot. Changing it between phrases makes the bike look as if it speeds up while braking. Check that the road speed on screen never rises.

**Long episodes from Ep06 on** (client's brief, December 2026): the mistake is visible within 3 seconds and the lesson starts within 7; the title sits in the opening shot, no title card; education before comedy; target 90–105 s without losing clarity; no next-episode teaser; no canned laughter, boings, buzzers or decorative reaction shots; a short silence before the Captain's dry lines is the comic timing; Captain brisk Indian English with restrained sarcasm. End: the series outro (section 2). Deliver dialogue, storyboard, timings, animation instructions, sound cues and caption plan, and wait for approval before recording.
- Animation accuracy: speed, wheel rotation, lean, bar input, throttle, revs and brake light are driven from one motion track; a path changes only after a steering input; lean stays moderate (25° at most), no knee-down or racing lines; riders stay fully inside their lane; only projected arrows may cross a line; dial speeds are labelled as examples.
- Earlier long episodes (Ep04, Ep05) used: R15 rider's overconfident opener, Captain's reply starting "Nice.", title card, why scenes, hero demonstration, common mistakes, practice and redemption, teaser.

## 9. Episodes
| Id | Title | Length | State |
|---|---|---|---|
| Ep01 | Group Riding 101 | 1:00 | Posted |
| Ep02 | Every riding group has these 5 guys | 2:13 | Posted |
| Ep03b | First off-road ride | 1:50 | Made; split before posting |
| Ep04 | Emergency Braking 101 | 2:41 | Made; being split into short Reels |
| Ep05 | Engine Braking & Rev Matching | 1:56 | Made; split before posting |
| Short01 | 1 second = 17 metres | 0:31 | Made |
| Short02 | Stop fast. Don't crash. | 0:37 | Made |
| Ep06 | Cornering 101 (Captain and Latif on the CB350RS) | 1:45 | First cut rendered (`Episode06`, package in `docs/EP06-PACKAGE.md`). Built on one motion model (`src/components/corner/motion.ts`) that drives path, lean, bars, revs, brake light and the engine sound; road camera in `corner/road`, diagrams in `corner/diagram`. Second cut uses the series intro and outro. Not yet listened to by a person; awaiting the client's review |
| Ep07 | The Worst Place for a New Rider (all five plus Newbie) | 2:13 | Made (`Episode07`, package in `docs/EP07-PACKAGE.md`, script in `docs/SCRIPT-EP07.md`). 65% comedy, 35% lesson, by the client's brief. One group model (`src/episodes/ep07/group.ts`) moves the six bikes and feeds the gap, speed and time readouts. Latif and the Creator never speak in it. Second cut, by the client's request: the R15 rider introduces Newbie to everyone (name card, new gear, the sweep checks him over), the group waits at the dhaba ("Where is your buddy?") until Newbie and the sweep arrive together, and a closing message comes after the punchline: check your mirrors, can't see your buddy, tell the lead, everyone stops somewhere safe OFF the road. Corner markers are deliberately not mentioned. The title also appears on the freeze frame, because the brief asked for it there |
| Ep08 | 100% Coming, Bro. (Captain, Plan, Latif, Newbie, Creator, three new riders) | 2:27 | Third cut, 24 December 2026, after the client asked for a slow spoken opening with context, a funnier ending and a sharper closing line (`Episode08`, package in `docs/EP08-PACKAGE.md`, storyboard in `docs/SCRIPT-EP08.md`). The opening chat is SPOKEN by its senders (as in Ep09); the ending is "five confirmed, six arrived" and the closing line is "We don't count confirmations. We count helmets."; it ends on the series outro. After the 2:39 preview the client chose a shorter opening (27 s to about 15 s: a rider must be on screen before the average viewer leaves), so the Captain's vote line and the Latif exchange are cut. Delivered at full quality 24 December 2026 as `R4GE-Code-Ep08-v3` (checks in the package). Nobody but the client has listened to it. The second cut (1:45, loop ending) is commit `c3f4e5c`. A comedy sketch with one takeaway. Simplified chat screen of our own design (`src/episodes/ep08/chat.tsx`), never a copy of a real app. Original music: `ep08_funk` (114 BPM), `ep08_docu`, `ep08_spy`; music is cut dead before each of the Classic rider's lines. `src/episodes/ep08/devIndex.tsx` bundles this episode alone |
| Ep09 | When a Female Rider Joins the Group (Priya, R15 rider, Creator, Latif, Plan, Captain) | 2:59.5 | SIXTH CUT in work (27 December 2026, preview for approval): the Captain in a storm first (no flash-forward, no time card: client, "starting is too fast"), hero entry, hearts on the visors, new photographer line, see the package. Delivered at full quality 24 December 2026: fifth cut, approved by the client on a half-size preview (`Episode09`, package and checks in `docs/EP09-PACKAGE.md`, history in `docs/SCRIPT-EP09.md`). Ten scenes, 48 spoken lines; the chat is spoken by its senders. Cut from 3:25 to under 3:00 at the client's choice (Reels over three minutes are reported not to reach non-followers): the formation-briefing scene went. The two men's laugh at the end is a laugh sound at the client's request (it is the two characters, not an audience; the no-canned-laughter rule stands for every other episode). `RiderFront` gained `reach`, `propAt`, `sway`, `jaw` and the poses `pocket` and `boardCall` for this episode, all additive; earlier episodes were not re-rendered to confirm they look the same. Nobody but the client has watched it in motion. The real rider must see it and agree in writing before it is posted |
| Ep10 | Your First Long-Distance Solo Ride (Newbie, Plan; the Captain narrates) | 2:57 | DELIVERED at full quality 25 December 2026, after the client approved a half-size preview (`docs/EP10-PACKAGE.md`). Nobody but the client has watched it in motion; no riding instructor has reviewed it. The client approved the third draft's lines (`docs/SCRIPT-EP10.md`; the full brief is `docs/EP10-BRIEF.md`); voices are recorded and the timeline is locked at 34 lines, 2:57.5 (the approved 32 plus the client's own rest-stop call, which fitted once the takes were measured). All eleven scenes, the cover, the music (`ep10_travel`, `ep10_calm`), the sound map and the subtitles exist; three agents drew scenes 2 to 11 in parallel from a locked timeline. Newbie plans Kolkata to Siliguri, the Classic rider mentors him, the Captain teaches T-CLOCS, packing, gear, planning, highway riding and rest; he stops for the night and arrives the next day; the episode ends on a static screenshot checklist (8 s), then the logo page. The client's decisions: one episode under 3:00 (first 2:30, then longer; we advised parts; the brief's 790 spoken words became 327); **the checks are generic so a rider of any bike can follow them** (the Hunter is only the example, no figure from its manual, every setting points to the viewer's own manual); the red intro band, no title card; the helmet comes off once, at the rest stop, back to the camera; "a cab" instead of a company's name. No accidents, breakdowns or bad weather. Newbie's luggage is one fixed design (`src/episodes/ep10/kit/luggage.tsx`) |
| Ep11 | Clutch In or Clutch Out? (clarification of Ep04; the Captain narrates) | 2:49 | DELIVERED at full quality 26 December 2026, after the client approved the second preview with one change: the long pauses at the end cut (2:57.6 became 2:48.9). No riding instructor has reviewed it. The client had watched the first preview (2:08) and asked for the actual comments on screen and an answer to a follow-up comment near the end. Scenes, checks, pinned comment: `docs/EP11-PACKAGE.md`; script, source check and what changed: `docs/SCRIPT-EP11.md`; brief: `docs/EP11-BRIEF.md`. The study's page is third-party material built locally by `scripts/ep11-paper.sh` into `public/ep11-local/` (git-ignored) and is needed to render the research scene. |
| Ep12 | Can Traffic Police Fine You for Using an Intercom? (R15 Guy, Classic Guy, the Captain, a fictional traffic officer) | 2:58.3 | SECOND CUT, 26 December 2026 (polite request to the officer, a verdict scene, a safe-use checklist): approved; full quality rendered and DELIVERED, 27 December 2026 (also as a 98 MB copy at the same size, for phones). Scenes, checks, caption: `docs/EP12-PACKAGE.md`. Client: the ₹5,000 is spoken; BluArmor, Cardo and Sena are named in ordinary type (an exception to the no-company-names rule, this episode only); 2D. Research, dialogue, storyboard and open questions: `docs/SCRIPT-EP12.md`; every law text with its link: `research/ep12/intercom-law.json`; brief: `docs/EP12-BRIEF.md`. |
| New Year Ride 2027 (announcement, not an episode) | Film and cover: `src/episodes/nyr27/`, `docs/NEW-YEAR-RIDE-2027.md`. Square poster: `src/episodes/nyr27/poster/` | 0:42.2 | FILM: second cut approved by the client on 27 Dec 2026; then VIIKAARA's leader was redrawn after a picture the client supplied (mirror visor, body armour, yellow armband with VIIKAARA's emblem) on a black Pulsar N160 with yellow daytime strips (`views/n1603d.tsx`); full-quality film delivered 27 Dec 2026, waiting for the client to watch it with sound. POSTER: riders in 2D with full story detail over a painted sunrise road; the 3D riders were rejected |
| The Drop: R4GE jersey, made by Clatic (promo, not an episode) | `src/episodes/merch01/`, `docs/MERCH-01-JERSEY.md` | 0:31, second cut, full quality, no music. Jersey through the group (link in bio), custom orders to @clatic_ |
| Unnumbered | 5 things ABS can't do | about 1:15 | Script in `docs/SCRIPT-ABS-DRAFT.md`, set aside by the client. Short02's follow line still promises it and must change before posting |
| Later | Group Riding 102: 5 hand signals; why your downshift jerks; rev match in 4 steps; your brake light may stay off | | Not started |
