# THE DROP: the R4GE jersey, made by Clatic (promo, 26 s)

Not an episode: no series band, no Episode 1 outro. State: script approved by the client; half-size preview made; full render waits for the client's yes.

**What it sells.** The jersey and its maker. Every order goes to the vendor, **Clatic, @clatic_** (spelling confirmed by the client), so his name and handle are on screen three times.

| Time | Scene | Line |
|---|---|---|
| 0:00 | `arrive`: the crew waits; a rider in black rolls in on a white Xpulse 200, a carton on the rack; name plate | Latif: "Who's that?" Captain: "That's Clatic. He made our jersey." |
| 0:04 | `box`: they rush the box | R15 rider: "Mine! Mine! Mine!" |
| 0:07 | `open`: the lid; the music stops | "Ohhh!" |
| 0:09 | `drop`: beat drop; R4GE JERSEY. MADE BY CLATIC. | |
| 0:12 | `sleeve`: push into the sleeve until the dots are letters | Creator: "Wait. Those dots... say R4GE!" |
| 0:16 | `hero`: all turn round, the back is held for three seconds | |
| 0:20 | `order`: the R15 rider backs into Clatic, who points at the handle | "Bro, I need five more!" Captain: "Then message Clatic." |
| 0:23.5 | `card`: ORDER FROM @clatic_ / SIZES S TO XXL / FOR EVERY RIDER | |

## Rules
- Clatic: tall, all black, black full-face helmet with rear spoiler and black visor, his name on his gear, never speaks. No maker's lettering on helmet or bike; blank plate.
- Nobody rides in the jersey: it is not armour. Priya is not in this film (client).
- The jersey graphics are the client's own print files, never redrawn. They are **not in this repository**: `public/merch-local/` is git-ignored. To refill it, take design 1.1 from the client's jersey site and save as JPG: `front`, `back` (1600 × 2217), `sleeve-left`, `sleeve-right` (1000 × 1855) and `sleeve-close` (a 3130 × 3400 crop round the red R4/GE of a sleeve). The place of the highlighted word in that crop is `ART` in `scenes.tsx`.
- Red words vanish on the red stage: captions highlight in amber there.

## Files
`src/episodes/merch01/` (timeline, kit, scenes, sound, Merch01), `src/components/characters/v3/Jersey.tsx`, look `CLATIC` and `inJersey()` in `looks.ts`, `facing="back"` on `RiderFront`, bike `xpulse210` with livery `rally200`. Music: `python3 scripts/gen_audio_merch01.py` (120 BPM, written to the cuts). Compositions `Merch01`, `Merch01Audio`; picture only: `src/episodes/merch01/film.entry.tsx`.
