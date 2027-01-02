# Ep12: "Can Traffic Police Fine You for Using an Intercom?" (2:58.3, second cut)

A checkpoint argument, then what the law says, then the argument again with everybody calmer. Dialogue, storyboard and research: `docs/SCRIPT-EP12.md`. Brief: `docs/EP12-BRIEF.md`. Research data: `research/ep12/`.

State: DELIVERED in full quality, 27 December 2026 (second cut; the client: "Render Episode 12 in full quality"). The client approved the dialogue ("Yes, record the Episode 12 voices"), described the officer ("a typical indian trafic police wearing white half face helmet and googles with a moustache visible") and asked for several agents at once. After the first preview the client asked for a polite Captain, a final verdict and the safe way to use an intercom; the second cut (eight new lines, five cut; `docs/SCRIPT-EP12.md`) was approved with "Go". No full-quality render before the client's yes to its preview. The officer's voice is a first choice (Sarvam `gokul`); the client has not asked for another.
Composition `Episode12`; sound alone `Episode12Audio` (`bgm` true or false); cover `Ep12Cover`.

## Before posting
- **Open the official Kolkata list** (`https://www.kolkatatrafficpolice.gov.in/offences.pdf`) and check that the earphone line still says ₹5,000. It could not be opened from the production machine; the figure comes from a third-party copy. If it differs, line `e12_h1_challan` must be recorded again.
- A person has to listen to the voices and the music.
- The map's licence (CC BY) asks for the credit line that stands in the caption. Its outline shows the full boundary India claims; it was checked by eye and against a second outline, not against an original Survey of India sheet. Somebody should make that comparison before posting: a wrong outline is an offence in India.
- No lawyer has read the script. It says so on the summary cards: education, not legal advice.
- The reference PDF needs a public address before the pinned comment can link to it.
- Voices are Sarvam text-to-speech: check its licence terms for commercial use before any paid promotion.

## Scenes (second cut, as built)
| # | Key | Starts | What happens |
|---|---|---|---|
| 1 | `argue` | 0:00 | No title. The officer and R15 Guy shout across the R15; Classic Guy's dry line; everything freezes to grey except the green intercom |
| 2 | `question` | 0:16.8 | Rewind; the red series band; three plain units with BLUARMOR, CARDO, SENA and SOLD IN INDIA (gone before "legally"); a shelf of unnamed boxes |
| 3 | `earlier` | 0:30.4 | The ride: R15 Guy's music drowns the Captain's call; the officer signals, two pull in, R15 Guy stops late and safely; the checkpoint talk |
| 4 | `three` | 0:51.1 | 1 BUY, 2 MOUNT, 3 USE; Classic Guy points at the third |
| 5 | `central` | 0:59.9 | Section 184 and regulation 37 in their own words |
| 6 | `states` | 1:21.6 | The map: earphones (West Bengal, Bihar), rule 218(2); earphone beside helmet speaker |
| 7 | `challan` | 1:34.9 | The challan is filled in: ₹5,000; a note beside it: since 15 August 2026, warning first |
| 8 | `back` | 1:44.4 | The colour returns; the Captain asks the officer politely to talk calmly, then tells R15 Guy what went wrong; each point gets its class; R15 Guy asks for the verdict |
| 9 | `verdict` | 2:08.9 | The three panels of scene 4 are answered; why not earphones; music low, off in traffic; set it up parked, talk short |
| 10 | `roast` | 2:32.3 | Classic Guy on the Captain, then on R15 Guy's helmet; the silence, the officer hides his smile, "Bhai..." |
| 11 | `summary` | 2:45.3 | Two still cards under the last line: the uses with their classes, then the safe-use checklist to save; the series outro |

Decided while building: buying is labelled NO BAN FOUND, not ALLOWED, so that it does not contradict SOLD ≠ ALLOWED; "switched off" is NO RULE FOUND as in the research; the version without music keeps R15 Guy's song, because the story needs it.

## Checks on the full-quality film (27 December 2026)
- 1080x1920, 30 fps, 5,348 frames (2:58.3), no blank frames; contact sheet of the whole film looked at.
- Sound: -14.1 LUFS, peak -2.4 dBFS (without music -14.0 / -2.5). Lowest voice above everything else 8.2 dB (`a1_switch`), median 12.0 dB.
- Files: `out/R4GE-Code-Ep12.mp4`, `-no-music.mp4`, `.srt`, `-cover.png`, and `-1080p-light.mp4` (98 MB, same size and length, easier to open on a phone).
- Not done by a person: listening to the voices and the music, the map outline against an official sheet, a legal read.

## Checks on the second cut's half-size preview (26 December 2026)
- Layout check on every changed scene (every 15th frame from 0:59.9 to the end): 0 failures, 0 warnings after one fix (a camera move in `roast` still had the old scene's length and crashed the last 1.5 s). The scenes before that are the first cut's.
- 5,348 frames, none blank. Loudness -14.1 LUFS, peak -2.5 dBFS. No silence over 0.9 s.
- Voice over everything else in the finished file: median 12 dB; lowest `a1_switch` 8.1, `v4_low` 8.4 (the taxi's horn sounds in it on purpose).
- Not done by a person yet: listening to the voices and music, checking the map outline, a legal read.

## Checks on the first half-size preview (26 December 2026; before the second cut)
- Layout check: 350 frames (every 15th) of 5,236, 0 failures, 0 warnings; the two closing cards stand still on purpose so they can be read.
- No blank or flashing frames. Loudness -14.0 LUFS, peak -2.1 dBFS. No silence over a second; 1.0 s after the last word.
- Voice over everything else in the finished file: median 12 dB; lowest `a1_switch` 8.1, `g1_nowhere` 8.7, `i1_moment` 8.8.
- Older episodes: 12 Episode 10 frames before and after the intercom was added to the helmets, 8 identical, 4 with a few edge pixels slightly different; nothing visible.
- Not done by a person yet: listening to the voices and music, checking the map outline, a legal read.

## Caption
Can traffic police actually fine you for using a helmet intercom?

Short answer: you can be handed a challan. Whether it would hold for the intercom itself is not settled.

What we found, last checked 26 December 2026:
• Buying one: we found no law against it. Being on sale does not make it legal to use on the road.
• A phone in your hand: banned everywhere in India.
• Any mobile phone use while riding: banned in Maharashtra and Odisha.
• Earphones while riding: banned in West Bengal (Rule 218) and Bihar (Rule 173).
• Helmet intercoms: no rule we could read names them, and we found no court ruling. Not a yes. Not a no.
• If an officer signals, stop. Music that hides that signal is the real problem.

If you use one, use it with care: set it up while parked, keep music low enough to hear a horn, switch it off in traffic, keep talk short, stop for calls. Safer is not the same as legal.

Rules differ by state, so check yours. This is education, not legal advice.

Have you ever been stopped for your intercom? Which city, and what did the officer say?

Send this to your riding group before the next ride. Want to ride with us? Link in bio.

Map: DataMeet India community, CC BY 4.0, simplified and coloured.

@r4ge.crew

## Pinned comment
Sources, so you can check us:

1. Motor Vehicles Act, section 184: "use of handheld communications devices while driving". Section 177, changed from 15 August 2026: first time, a recorded warning. Read both on indiacode.gov.in
2. Driving Regulations 2017, regulation 37: "any hand held mobile phone or other communication device". Regulation 5: no distractions, no loud music. Also on indiacode.gov.in
3. West Bengal Motor Vehicles Rules, rule 218(2): "No person shall wear earphones while driving any motor vehicle." indiankanoon.org/doc/6484677
4. Kolkata Traffic Police list, 17 August 2024: earphone, ₹5,000. We read a copy, because the official page would not open for us.

All 28 states and 8 union territories, with links: [ADD THE LINK TO THE PDF]

Know a rule or a court order we missed? Tell us the section number and we will correct it here.

## Reference documents
- `out/R4GE-Motorcycle-Intercom-Laws-in-India.pdf` (A5, reads on a phone). Rebuild: `python3 scripts/ep12_docs.py && node scripts/ep12-pdf.mjs`.
- `research/ep12/intercom-law.json`, and the same data as `findings.csv` (104), `jurisdictions.csv` (36) and `use-cases.csv` (8) for a later website.
