# Ep12: "Can Traffic Police Fine You for Using an Intercom?" (2:54.5)

A checkpoint argument, then what the law says, then the argument again with everybody calmer. Dialogue, storyboard and research: `docs/SCRIPT-EP12.md`. Brief: `docs/EP12-BRIEF.md`. Research data: `research/ep12/`.

State: HALF-SIZE PREVIEW, 26 December 2026. The client approved the dialogue ("Yes, record the Episode 12 voices"), described the officer ("a typical indian trafic police wearing white half face helmet and googles with a moustache visible") and asked for several agents at once. All 38 lines are recorded and all eleven scenes are drawn. The client asked for changes to the preview the same day; the second cut is proposed in `docs/SCRIPT-EP12.md` and waits for a yes. No full-quality render before that. The officer's voice is a first choice (Sarvam `gokul`); three samples are with the client.
Composition `Episode12`; sound alone `Episode12Audio` (`bgm` true or false); cover `Ep12Cover`.

## Before posting
- **Open the official Kolkata list** (`https://www.kolkatatrafficpolice.gov.in/offences.pdf`) and check that the earphone line still says ₹5,000. It could not be opened from the production machine; the figure comes from a third-party copy. If it differs, line `e12_h1_challan` must be recorded again.
- A person has to listen to the voices and the music.
- The map's licence (CC BY) asks for the credit line that stands in the caption. Its outline shows the full boundary India claims; it was checked by eye and against a second outline, not against an original Survey of India sheet. Somebody should make that comparison before posting: a wrong outline is an offence in India.
- No lawyer has read the script. It says so on the summary cards: education, not legal advice.
- The reference PDF needs a public address before the pinned comment can link to it.
- Voices are Sarvam text-to-speech: check its licence terms for commercial use before any paid promotion.

## Scenes (as built)
| # | Key | Starts | What happens |
|---|---|---|---|
| 1 | `argue` | 0:00 | No title. The officer and R15 Guy shout across the R15; Classic Guy's dry line; everything freezes to grey except the green intercom |
| 2 | `question` | 0:16.8 | Rewind; the red series band; three plain units with BLUARMOR, CARDO, SENA and SOLD IN INDIA (gone before "legally"); a shelf of unnamed boxes |
| 3 | `earlier` | 0:30.4 | The ride: R15 Guy's music drowns the Captain's call; the officer signals, two pull in, R15 Guy stops late and safely; the checkpoint talk |
| 4 | `three` | 0:51.1 | 1 BUY, 2 MOUNT, 3 USE; Classic Guy points at the third |
| 5 | `central` | 0:59.9 | Section 184, regulation 37, regulations 5(3) and 5(10) in their own words |
| 6 | `states` | 1:26.1 | The map: phones (Maharashtra, Odisha), earphones (West Bengal, Bihar), rule 218(2); earphone beside helmet speaker |
| 7 | `uses` | 1:45.1 | Five uses UNCLEAR, switched off NO RULE FOUND |
| 8 | `challan` | 1:52.4 | The challan is filled in: ₹5,000; the second card does not fit it |
| 9 | `back` | 2:07.7 | The colour returns; the Captain steps in; each point gets its class as it is named |
| 10 | `roast` | 2:31.9 | Classic Guy's line, the silence, the officer hides his smile, "Bhai..." |
| 11 | `summary` | 2:41.6 | Two still cards under the last line, then the series outro |

Decided while building: buying is labelled NO BAN FOUND, not ALLOWED, so that it does not contradict SOLD ≠ ALLOWED; "switched off" is NO RULE FOUND as in the research (the storyboard had all six tiles amber); the version without music keeps R15 Guy's song, because the story needs it.

## Checks on the half-size preview (26 December 2026)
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
