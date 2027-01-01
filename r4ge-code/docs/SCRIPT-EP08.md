# Ep08, fifth cut: DRAFT, waiting for the client's approval (1 January 2027)

Client's choices: the opening chat and the lines are the boring parts; the crew raids the Canceller's house; Hinglish voices with English on screen (voice test first); about 75 seconds (about 80 with the senders shown; the times below the first row move by 5 s); a New Year wish at the end. Nothing of this cut is recorded or drawn yet.
The code in `src/episodes/ep08` is the unfinished fourth cut (breakfast ending, English, 1:59): built and type checked, never rendered. The last delivered film is the third cut, commit 63e5acb.

| Time | Scene | Lines |
|---|---|---|
| 0:00-0:10 | Saturday night: each promise is heard over its sender, as in Ep09's `chat` (client, 1 January 2027: "show the faces behind the person, like our Priya video"; helmets stay on). Canceller already under his blanket; Scientist among his weather screens; Pending whispers while a shadow passes the door behind him. Then 25 CONFIRMED | CANCELLER: Kal pakka, bhai! Hundred percent coming! / SCIENTIST: Weather check kar liya. Do baar. / PENDING: Mujhe koi nahi rok sakta. |
| 0:05-0:12 | Sunday 6 AM, empty road, five riders | CAPTAIN: Pachees confirm the. / CLASSIC: Paanch insaan. Bees notification. |
| 0:12-0:21 | Weather Scientist under a clear sky | SCIENTIST: Bhai, satasi kilometre door ek baadal hai. Risk nahi lunga. / CLASSIC: Breakfast pe ja rahe hain. Chaand pe nahi. |
| 0:21-0:30 | Permission Pending sneaks out in full gear | WIFE: Kahan ja rahe ho? / PENDING: Doodh lene. / WIFE: Helmet pehen ke? |
| 0:30-0:39 | Canceller's voice note | CANCELLER: Bhai, bike start hi nahi ho rahi. Tum log niklo. / CAPTAIN: Tu ruk. Mechanic bhej raha hoon. / LATIF: Mechanic kaun? / CAPTAIN: Hum paanch. |
| 0:39-0:56 | The raid: five bikes at his gate, key in the Scrambler, it starts first try; he appears at the window in his blanket | CLASSIC: Chamatkar. / CANCELLER: Bhai... theek kaise hui? / CAPTAIN: Bike theek thi. Owner kharab tha. |
| 0:56-1:10 | Dhaba, six at the table, six helmets counted | CANCELLER: Happy New Year, bhai! Next Sunday bhi pakka! / CLASSIC: Ab toh address bhi pata hai. / CAPTAIN: We don't count confirmations. We count helmets. |
| 1:10-1:15 | HAPPY NEW YEAR, series outro | - |

---

# Ep08 "100% Coming, Bro.": dialogue, storyboard, open decisions

State: THIRD CUT built on 24 December 2026 (section below); a half-size preview is with the client. Lines as recorded, with times: `docs/EP08-PACKAGE.md`.
A comedy sketch, not a lesson. One takeaway: don't confirm a ride you won't turn up for. Closing line: "We don't count confirmations. We count helmets."

## THIRD CUT (client, 24 December 2026): this replaces the opening, the ending and the closing line below

The client's request: "take the inspiration from the new video and try to improve the intro of the previous video, I need voice over slow, with context intro, and at the end I need a better funny ending". On the old closing narration: "the message that is given is lame, try to come up with something interesting". The client then chose the closing line: "We don't count confirmations. We count helmets."
Decisions: the loop is dropped and the episode ends on the series outro; hard ceiling 2:45. After the preview the client chose to shorten the opening from 27 s to about 15 s: the Captain's "Vote tonight. I plan by headcount." and the Latif exchange ("Latif. Six means six." / "Three alarms set.") are cut, the gaps between messages are 4 to 6 frames and the silent flood is 22 frames; the episode is 2:27.7. The second cut (1:45, loop) is commit `c3f4e5c`.
Beats and line ids: `src/episodes/ep08/timeline.ts` (STEPS). Lines: `vo-script.json`. Scenes 2 to 6 are unchanged except that the second title stamp in scene 2 is gone (the intro band carries the title).

### What changed and why
- Opening: nobody spoke for 12 seconds and all the context had to be read. Now every message is spoken by its sender, slowly, one at a time, so the plan, the organiser, the three promises and the Latif joke are heard before the first joke.
- Each of the three promises is the set-up for that rider's own scene: "100% coming" against the blanket, "I checked twice" against seven screenshots, "Nothing can stop me" against the voice from the next room. The flashback in scene 5 and the chat in scene 4 now show these exact words.
- Ending: the lesson used to be told to the five who came, and the last joke was "nothing changed". Now the Captain posts a rule, the three follow it to the letter, the count matches for once, and the one who never confirms a true thing turns up unconfirmed.

### Dialogue (new lines only)
| Scene | Who | Line |
|---|---|---|
| 1 chat | Captain | Sunday breakfast ride. Six A.M. sharp. |
| | Serial Canceller | 100% coming, bro! |
| | Weather Scientist | Weather looks good. I checked twice. |
| | Permission Pending Guy | Confirmed, bhai! Nothing can stop me. |
| 1 tea stall | Classic | Twenty-five. I'll count again at six. |
| 7 breakfast | Captain | New rule. Not coming? Say not coming. |
| | Classic | Too advanced for them. |
| 8 one week later | Captain | Sunday ride. Who's really coming? |
| | Serial Canceller (voice note) | Not coming, bhai. I'll be asleep. |
| | Weather Scientist | Clear skies. Still not coming. |
| | Permission Pending Guy | Asked at home. It's a no. |
| 8 tea stall | Classic | Three honest men. I need chai. |
| 9 Sunday again | Captain | Five said yes. Five came. |
| | Serial Canceller | Bike started, bro! |
| | Classic | Now it starts. |
| | Captain | Fine. Fall in. Breakfast is on you. |
| | Captain (closing) | We don't count confirmations. We count helmets. |

Retired: "You don't have to join every ride. Just stop confirming every ride." and "Here we [BEEP] go again." The episode keeps its two beeps in scene 5.

### Storyboard of the new parts
| Scene (key) | What happens, beat by beat |
|---|---|
| 1 `chat` | Under the intro band. The ride card is on screen at frame 1 and the Captain reads it. On his "sharp" the poll appears and stays pinned under the replies. Each reply pops as its sender says it and moves the poll by one: Canceller, Scientist, Pending. `flood` (22 frames): six background replies nobody speaks, the poll runs to 25. `stamp`: SATURDAY NIGHT / 25 CONFIRMED. `stall`: hard cut, music cut dead, to the tea stall at night: the Captain pleased with his phone, the Classic rider with his chai, who turns to the camera: "Twenty-five. I'll count again at six." Hard cut to Sunday |
| 7 `code` | The dhaba from outside, BREAKFAST. ALL FIVE. At the table the Captain has his phone out and types the rule as he says it. Music cut dead. The Classic rider turns from him to the camera: "Too advanced for them." and goes back to his chai |
| 8 `again` | ONE WEEK LATER… The chat, with last Sunday's rule still on screen above the new ride card. The Captain asks who is really coming; the poll appears at 0. The Canceller answers with a voice note, the Scientist and Pending with text, each spoken. `poll`: five votes tick in, SATURDAY NIGHT / 5 CONFIRMED. `stall`: the tea stall again, no chai in his hand: "Three honest men. I need chai." |
| 9 `six` | SUNDAY, 6:00 AM. Five in a row, the place on the left empty. Stamp 5 CONFIRMED / 5 ARRIVED. "Five said yes. Five came." `engine`: a sixth engine off screen, five helmets turn. `roll`: the white Scrambler rolls in from the left, brakes, stops in the free place, a boot goes down, the engine is switched off. `greet`: its rider beside it, an open-hand wave, then both palms out: "Bike started, bro!" `pause`: his grin holds; cut to the Classic rider looking left, then at the camera: "Now it starts." The Captain, an open hand towards the line: "Fine. Fall in. Breakfast is on you." `flip`: a slow pan from the right along six helmets, a number over each, 1 to 6; on 6 the stamp changes to 5 CONFIRMED / 6 ARRIVED. The picture pulls back to the whole row for the closing line |
| 10 `outro` | The series outro: WE DON'T COUNT / CONFIRMATIONS. (white) WE COUNT HELMETS. (red) over the row of six in black and white, then Episode 1's logo page |

### Rules kept
- Helmets on, no eyes. The wave and the Captain's gesture are open hands; nobody raises a fist. The Canceller arrives in full gear and is let in, not sent home; the Classic rider stays sweep ("fall in" does not put him at the back). Nobody rides in the new scenes except the roll-in at walking pace.
- The joke on the Permission Pending Guy is that he now asks first; nothing is said about his wife.
- Phones are used only while standing or sitting.
- Reading time: the 25 and 5 stamps and the count hold for at least half a second plus a third of a second per word.

### Sound of the new parts
The groove sits low under the spoken chat and is cut dead on the cut to the tea stall (crickets). It runs through the ride and breakfast and is cut dead before "Too advanced for them." Low again under the second chat, out for the tea stall. Sunday again is birds only, the sixth engine (a new 400 single in `gen_audio_ep08.py`), a boot on the road and the key; silence before "Now it starts."; the groove returns under the count and resolves on the logo with the R4GE sting.

# Second cut (1:45, loop): kept for reference

## Client's decisions
- Ending: the loop. Logo PNG and @r4ge.crew for one second, then a hard cut back into the opening chat. No series outro in this episode.
- Voices: Serial Canceller = test A (mani), Weather Scientist = test B (amit), the wife = test C (kavitha).
- The Permission Pending Guy whispers one word, "...Nowhere.", before he closes the door.
- The two silent riders who make it five: Newbie (Hunter) and the Creator (Himalayan). Riding order: Captain, Newbie, Latif, Creator, Classic.
- Trims accepted at first: the chat opens for 5 s, the Classic rider's answer in scene 5 is the shorter one, the riding montage is 3.5 s. After the first cut only the shorter answer was kept: the chat now opens for 7.3 s and the montage runs 4.6 s.
- No reference photos from the client: the three new bikes are checked against pictures found on the internet.

## Length
105 s (3,138 frames) in the second cut. The first cut was 84 s; the client found it too fast to understand, so every text beat was lengthened and the trims below were withdrawn. Timings below are the storyboard's estimates; the real ones are printed by `npx tsx scripts/ep08-docs.ts`.

## Cast
| Rider | Motorcycle | Voice | In this episode |
|---|---|---|---|
| Captain | black Ronin | aditya | organiser, polite to the end |
| Man with a Plan ("Classic") | green Classic 350 | varun | says what everyone thinks, looks at the camera |
| Late Latif | CB350RS | ashutosh | early, for once |
| The Serial Canceller (new) | white Scrambler 400 X with a backrest | mani | voice note from bed |
| The Weather Scientist (new) | brown Guerrilla 450 | amit | a forecast nobody asked for |
| The Permission Pending Guy (new) | Apache RTR 310 | manan, one whispered word | sneaks to the door |
| His wife | | kavitha | heard from another room, never seen |
| Two more who turn up | Newbie on the Hunter, the Creator on the Himalayan (suggested) | silent | make the five |

New riders' designs: one agent is drawing all three with their bikes; each has a different helmet shape and a colour theme of his own.
None of the three new bikes is ridden in this episode: they are parked.

## Final dialogue
| # | Starts | Who | Line | Measured or estimated |
|---|---|---|---|---|
| 1 | 0:00 | | (chat, no speech) | |
| 2 | 0:06 | Captain | You're early? | 0.9 s |
| | | Latif | Am I at the wrong meetup point? | 2.4 s |
| 3 | 0:19 | Canceller (voice note) | Bhai, bike isn't starting. You guys carry on. | 2.7 to 3.2 s (tests) |
| | | Captain | No worries, bro. Next time. | 1.7 s |
| | | Classic | Bike isn't starting, or its owner? | 2.1 s |
| 4 | 0:32 | Scientist | According to this radar, there's a developing cloud system 87 kilometres away. Not taking any chances, bro. | 6.4 to 7.6 s (tests) |
| | | Classic | Bhai, it's a breakfast ride. Not a satellite launch. | 3.2 s |
| 5 | 0:46 | Wife (off screen) | Where are you going? We're going to my parents' place today. | 3.8 to 4.3 s (tests) |
| | | Pending (suggested, not in the brief) | ...Nowhere. | 0.7 s |
| | | Classic | Then why the [BEEP] did you confirm last night? At least check your schedule before making everyone wait, you [BEEP]. | 7.1 s |
| | | Classic, shorter option | Then why the [BEEP] did you confirm last night? Check your schedule first, you [BEEP]. | 5.3 s |
| 6 | 1:09 | Captain | Right. We're leaving. | 1.3 s |
| 7 | 1:22 | Captain | You don't have to join every ride. Just stop confirming every ride. | 4.1 s |
| 8 | 1:29 | Classic | Here we [BEEP] go again. | 1.9 s |

The words under the beeps are mild stand-ins, fully covered by the beep and printed as [BEEP]; nothing rude is audible or readable.

## Storyboard
| Scene | Shot | Picture | On screen | Sound |
|---|---|---|---|---|
| 1 Saturday night warriors, 0:00 | 1.1 | A chat fills the frame, already scrolling under the series band. The Captain's ride post, then replies popping in faster and faster. Each new rider's message carries his helmet as the picture and his colour | band: THE R4GE CODE · EP. 08 / 100% COMING, BRO.; SATURDAY, 11:30 PM; "100% coming, bro!", "Weather looks good.", "Confirmed, bhai!", "Pakka!", "Full tank done!", "See you at 6!" | funk groove, notification pops speeding up |
| | 1.2 | the ride poll counts up to 25 | SATURDAY NIGHT: 25 CONFIRMED | pops stack into a roll |
| | cut | hard cut, mid-pop | | everything stops |
| 2 Sunday morning reality, 0:06 | 2.1 wide | the meetup point at dawn: the Captain, the Classic rider, two bikes, an empty road | SUNDAY, 6:00 AM | birds, nothing else |
| | 2.2 | Latif rolls in and switches off | | one engine, shut-down |
| | 2.3 close | the Captain looks at his watch, at Latif, at his watch again | | watch tick |
| | 2.4 two-shot | "You're early?" Latif looks around: "Am I at the wrong meetup point?" The Classic rider slowly looks down the empty road | question icon | |
| | 2.5 wide | Newbie and the Creator arrive | SATURDAY: 25 CONFIRMED, struck through; SUNDAY: 5 ARRIVED | two engines |
| | 2.6 | title stamps over the five | 100% COMING, BRO. | one hit, awkward pause |
| 3 The Serial Canceller, 0:19 | 3.1 | the Captain's phone: a voice message plays | name card: THE SERIAL CANCELLER / WHITE SCRAMBLER / ATTENDANCE: SEE BELOW | voice note |
| | 3.2 | his white Scrambler outside his house, spotless, in the morning sun | BIKE: PERFECT | birds |
| | 3.3 | his bedroom: a very large shape under a blanket, pulled over his head, one arm out with the phone; helmet on the bedside table. The phone goes down; the blanket rises and falls | | soft room tone, snoring |
| | 3.4 | meetup: the Captain types | "No worries, bro. Next time." | key taps |
| | 3.5 | the Classic rider, to nobody | | music cut, then the line |
| 4 The Weather Scientist, 0:31 | 4.1 | seven screenshots land in the chat one over another: satellite map, radar, wind arrows, a graph | 7 IMAGES | pops, then a solemn documentary cue |
| | 4.2 | he stands by his brown Guerrilla in full gear, tablet in hand, pointing at a radar picture. Behind him: a perfectly clear blue sky | name card: THE WEATHER SCIENTIST; pin on the map: 87 KM AWAY; label on the sky: ACTUAL SKY | documentary cue under his line |
| | 4.3 | the Captain types the same polite reply | "No worries, bro. Next time." | |
| | 4.4 | the Classic rider | | cue cut dead, then the line |
| 5 Permission pending, 0:46 | 5.1 | flashback, the chat | SATURDAY, 11:42 PM: "100% coming, boys!" | pop |
| | 5.2 | Sunday. Inside his front door: fully geared, helmet on, neon boots, walking on tiptoe; the Apache is visible outside through the glass | name card: THE PERMISSION PENDING GUY | spy-film cue, quiet |
| | 5.3 | his hand on the latch; the door opens a hand's width | | latch click |
| | 5.4 | the wife's voice from another room. He freezes, mid-step | caption only | cue cut dead |
| | 5.5 | he closes the door, very slowly | | door |
| | 5.6 close | the neon boots come off, strap by strap | | boot straps |
| | 5.7 | the Captain's phone | "Sorry boys. Family commitment." | pop |
| | 5.8 slow zoom | the Classic rider lowers his phone and looks straight at the camera | anger icon | silence, then the line with two beeps |
| 6 Captain has had enough, 1:09 | 6.1 | more cancellations stack up; the Captain's reply gets more mechanical: typed, then pasted, then one tap on a saved reply | "Tyre puncture", "Slept late", "Office call", "Next week pakka" | pops, each one a little harsher |
| | 6.2 | the Classic rider watches him; Latif looks at his watch | | |
| | 6.3 | the Captain pockets the phone and gets on | | "Right. We're leaving." |
| | 6.4 | five engines start; they pull out one by one | 6:30. WHEELS ROLL. | engines, groove back in |
| | 6.5 riding montage | drone, chase and roadside shots of the five: staggered on the straight, single file through the bend, left-hand traffic, Newbie behind the Captain, the Classic rider last | | full groove |
| 7 The R4GE Code, 1:22 | 7.1 | five bikes outside the dhaba; breakfast at the table | | dhaba |
| | 7.2 | the Captain, casually, between sips | | his line |
| | 7.3 | the Classic rider nods over his chai | | |
| 8 One week later, 1:29 | 8.1 | the same chat. The Captain posts the next ride. The same three reply at once | ONE WEEK LATER; "Count me in!", "Weather looks perfect.", "100% confirmed, bhai." | pops |
| | 8.2 | the poll reaches 25 again | 25 CONFIRMED | |
| | 8.3 | the Captain slowly looks at the camera; the Classic rider beside him | | silence, then "Here we [BEEP] go again." |
| | 8.4 | see "Ending" below | | |

## Opening three seconds and the loop
- Frame 1 is the chat in motion with a reply already visible; by 0:02 three "100% coming" style replies are on screen; the poll starts counting by 0:03. Test: three stills (frames 1, 45, 90) must each make sense with the sound off.
- The last frame is the chat with the poll at 25 and the first frame is the same chat one week earlier, so the cut back to the start reads as the same thing happening again.

## Rules this episode has to respect
- Helmets stay on wherever a rider is seen; the Canceller is under his blanket, the wife is only heard. No eyes behind any visor.
- Phones are used only while standing or parked. Nobody rides with a phone.
- The weather joke is about seven screenshots for a clear sky, not about checking the weather. The caption says so.
- The joke in scene 5 is on the rider who confirmed without checking, not on his wife. She is never shown and is not written as angry.
- The chat is a plain made-up interface with large type, not a copy of any real app. No real names; the three new riders are identified by helmet picture and colour.
- No brand logos or model names on the three new bikes; plates blank.
- No canned laughter, no aura counter, no meme overlays. Music is cut dead before each of the Classic rider's lines.

## Sound plan
- Main: a new original funk groove (`ep08_funk`, 114 BPM): syncopated bass, muted guitar, light percussion.
- New original cues to make: a solemn "science documentary" bed for scene 4, a quiet tiptoe "spy" cue for scene 5.
- New effects to make: notification pop (several pitches), voice-note start and stop, snore, latch, door, boot straps.
- Voice-note and off-screen lines get their own filters (phone speaker; through a wall).

## Checks planned before the final render
Type check, readability check on every scene, stills review, voice level against the background (7 dB or more), preview of the whole episode with a jump check, loudness. Nobody but the client can judge the voices by ear.
