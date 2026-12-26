# Ep12: "Can Traffic Police Fine You for Using an Intercom?" (2:54.5)

A checkpoint argument, then what the law says, then the argument again with everybody calmer. Dialogue, storyboard and research: `docs/SCRIPT-EP12.md`. Brief: `docs/EP12-BRIEF.md`. Research data: `research/ep12/`.

State: IN PRODUCTION, 26 December 2026. The client approved the dialogue ("Yes, record the Episode 12 voices"). All 38 lines are recorded. The officer's voice is a first choice (Sarvam `gokul`); three samples are with the client.
Composition `Episode12`; sound alone `Episode12Audio` (`bgm` true or false); cover `Ep12Cover`.

## Before posting
- **Open the official Kolkata list** (`https://www.kolkatatrafficpolice.gov.in/offences.pdf`) and check that the earphone line still says ₹5,000. It could not be opened from the production machine; the figure comes from a third-party copy. If it differs, line `e12_h1_challan` must be recorded again.
- A person has to listen to the voices and the music.
- The map's licence (CC BY) asks for the credit line that stands in the caption. Its outline shows the full boundary India claims; it was checked by eye and against a second outline, not against an original Survey of India sheet. Somebody should make that comparison before posting: a wrong outline is an offence in India.
- No lawyer has read the script. It says so on the summary cards: education, not legal advice.
- The reference PDF needs a public address before the pinned comment can link to it.
- Voices are Sarvam text-to-speech: check its licence terms for commercial use before any paid promotion.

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
