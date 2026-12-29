# THE DROP: the R4GE jersey, made by Clatic (promo, 31 s)

Not an episode: no series band, no Episode 1 outro. State: second cut rendered in full quality without music, at the client's request.

**What it sells.** The jersey and its maker. **The jersey is ordered through the group (link in bio); custom orders go to the vendor, Clatic, @clatic_** (client's decision after the first preview, which had sent every order to Clatic). The release is named from the first frame.

| Time | Scene | Line |
|---|---|---|
| 0:00 | `arrive`: the crew waits; a rider in black rolls in on a white Xpulse 200, a carton on the rack; R4GE JERSEY / OFFICIAL RELEASE, then his name plate | Latif: "Who's that?" Captain: "That's Clatic. He made our jersey." |
| 0:04 | `box`: they rush the box | R15 rider: "Mine! Mine! Mine!" |
| 0:07 | `open`: the lid; the music stops | "Ohhh!" |
| 0:09 | `drop`: beat drop; R4GE JERSEY. MADE BY CLATIC. | |
| 0:12 | `sleeve`: push into the sleeve until the dots are letters | Creator: "Wait. Those dots... say R4GE!" |
| 0:16 | `hero`: all turn round, the back is held for three seconds | |
| 0:20 | `order`: the R15 rider backs into Clatic; JOIN THE GROUP / LINK IN BIO | "Bro, I need five more!" Captain: "Then join the group. Link in bio." |
| 0:25 | `custom`: Clatic points at his handle | Captain: "For custom orders, message Clatic." |
| 0:28 | `card`: GET THE R4GE JERSEY / JOIN THE GROUP / LINK IN BIO / CUSTOM ORDERS: @clatic_ / SIZES S TO XXL | |

## Rules
- Clatic: tall, all black, black full-face helmet with rear spoiler and black visor, his name on his gear, never speaks. No maker's lettering on helmet or bike; blank plate.
- Nobody rides in the jersey: it is not armour. Priya is not in this film (client).
- The jersey graphics are the client's own print files, never redrawn. They are **not in this repository**: `public/merch-local/` is git-ignored. To refill it, take design 1.1 from the client's jersey site and save as JPG: `front`, `back` (1600 × 2217), `sleeve-left`, `sleeve-right` (1000 × 1855) and `sleeve-close` (a 3130 × 3400 crop round the red R4/GE of a sleeve). The place of the highlighted word in that crop is `ART` in `scenes.tsx`.
- `bgm: false` = no music; a quiet street bed and the crew's cheer keep it from falling silent.
- Red words vanish on the red stage: captions highlight in amber there.

## Files
`src/episodes/merch01/` (timeline, kit, scenes, sound, Merch01), `src/components/characters/v3/Jersey.tsx`, look `CLATIC` and `inJersey()` in `looks.ts`, `facing="back"` on `RiderFront`, bike `xpulse210` with livery `rally200`. Music: `python3 scripts/gen_audio_merch01.py` (120 BPM, written to the cuts). Compositions `Merch01`, `Merch01Audio`; picture only: `src/episodes/merch01/film.entry.tsx`.
