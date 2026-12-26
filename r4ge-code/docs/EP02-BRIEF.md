# Episode 02 — "Every Riding Group Has These 5 Guys" (build brief for every workstream)

Animated biker sitcom, 85–90 s, 1080×1920, 30 fps. ONE chronological Sunday breakfast ride out of
Kolkata (meeting point → Kalyani Expressway → scenic stop → roadside fix → rest area → dhaba).
Captain narrates; the crew interrupts. Entertainment first; responsible riding shown naturally
(the reckless one is clearly disapproved of; nobody else rides badly; everyone in full gear always).
Tone: savage-but-friendly roasting, Indian biker banter, Hindi/Bengali expressions, censored swears
(beeps only, the word is never spoken). NOT a safety lecture, NOT an AI motivational video.

## Cast (fixed — never change colours, helmets, bikes between scenes). Looks: `src/components/characters/looks.ts`

| key | name | bike (variant / livery) | look notes | voice (Sarvam bulbul:v3) |
|---|---|---|---|---|
| CAPTAIN | Captain (narrator) | `ronin`, black TVS Ronin 225 | red helmet, all-black jacket, R4GE chest patch (PNG). Helmet NEVER comes off. Organised, sarcastic, losing patience. Breaks the 4th wall (looks at camera). Carries a printed itinerary on a clipboard. | aditya |
| LATIF | The Late Latif | `cb350rs`, black with yellow tank panels | matte grey helmet, yellow chin stripe, clear-smoke visor; khaki jacket + hoodie collar; jeans; brown shoes. Sleepy, unbothered. "Almost there, bro." | ashutosh |
| CHAPRII | The Chaprii | `r15`, MOSTLY BLACK, blue accents, ONE green claw mark (generic; no energy-drink logo) | black helmet with blue race graphics, black/blue race jacket. Young, overconfident. "Bro, everything was under control!" Jokes are ONLY about his riding. | vijay |
| CREATOR | The Content Creator | `himalayan` livery `hanle-black` (Himalayan 450) | white peaked ADV helmet + action cam, sand ADV jacket, HUGE camera backpack, tripod; bike loaded with properly strapped camera bags. Responsible rider, photo-obsessed. "Guys, one last shot!" | sunny |
| PLAN | The Man With a Plan | `classic` livery `halcyon-green` (Classic 350) | ivory retro full-face helmet, brown leather-look armoured jacket, first-aid pouch (green, white cross). Calm, mature; Bengali when irritated. | varun |
| NOMAD | The Nicotine Nomad | `xpulse210`, blue | white MX peaked helmet with blue graphics, faded blue-grey jacket. Laid back, always last. "Last one, bhai. Promise." | kabir |

Smoking (scene 6): never glamorised. One small cigarette, a brief lighter click, NO stylised smoke
plumes, no tobacco branding; the beat is everyone's disapproval.

## Scenes (target times; final timing follows the real VO durations)

1. **The perfect plan (0–5 s)** — dawn, Kolkata meeting point. Captain beside the Ronin with his
   itinerary (6:00 AM DEPARTURE / 7:30 AM BREAKFAST / 9:30 AM RETURN). "A perfectly planned Sunday
   ride. What could possibly go wrong?" → title EVERY RIDING GROUP HAS THESE 5 GUYS (music cut).
2. **The Late Latif (5–19 s)** — others waiting; Captain checks his watch 6:05; phone banner from
   Latif "Almost there, bro." → cut to Latif ASLEEP in bed (in full gear, helmet on — the running
   joke of the series' art). Clock 6:20 → 6:35 → 6:45 → CB350RS arrives; freeze-frame intro card.
   Captain: "Reporting time, six. Departure time, seven. All thanks to this absolute legend."
   Latif: "Chalo, guys! Why are we wasting time?" Everyone turns. Captain to camera: "Unbelievable."
   Itinerary: DEPARTURE → DELAYED.
3. **The Chaprii (19–36 s)** — riding on Kalyani Expressway, behind/alongside the R15: needless
   revving, drifting out of formation (brief, clearly disapproved; no stunt how-to). Freeze-frame card.
   Captain: "Every group has one guy who thinks his Monster Energy stickers came with a MotoGP contract."
   Safe stop: Plan: "If you want to race, go to a racetrack! We're here to ride!" Chaprii: "Bro,
   everything was under control!" Plan (Bengali): "Bhai, tor ki matha kharap hoye geche? [BEEP]!"
   Chaprii nods like a scolded schoolboy. Captain to camera: "Contract terminated." He rides in
   formation after.
4. **The Content Creator (36–52 s)** — Himalayan loaded with gear; card. Scenic stop: tripod, DSLR,
   drone, rearranges everyone's bikes. Captain: "Bro packed for three days in Ladakh. We're going to
   a dhaba." Creator: "Guys, one last shot!" Montage pose / re-angle / pose / lighting / pose.
   Captain: "We've had seven photo shoots and haven't had breakfast." Creator: "I'll send the photos
   tonight, bhai." → THREE MONTHS LATER… group chat "Bro, photos?" — no reply, crickets.
5. **The Man With a Plan (52–61 s)** — a stationary bike has a minor issue at a safe spot; Plan opens
   neatly organised kit (first aid, tools, puncture kit). Card. Captain: "First aid, tools, puncture
   kit. This man carries everything except patience." He fixes it. Callback flash to the scolding.
   Captain: "Honestly, without him, we'd be a disaster management team." Plan gives Captain a silent look.
6. **The Nicotine Nomad (61–78 s)** — rest area. Captain: "Five-minute water break, guys!" Everyone
   grabs water. Xpulse rider lights a cigarette: lighter click → music cuts → silence → everyone slowly
   turns → card. Plan (Bengali): "Abar cigarette?! Bhai, proti ponchash kilometre ei ek natok! [BEEP]!"
   Nomad: "Last one, bhai. Promise." Time-lapse: everyone ready, Nomad still not. Captain: "His bike
   runs on petrol. Apparently, our itinerary runs on nicotine." Itinerary: 5-MIN BREAK → EXTENDED.
7. **Same time next Sunday? (78–90 s)** — dhaba table, chai, parathas, warm. Captain looks at the
   wrecked itinerary, puts it away. "An hour late, seven photo shoots, countless lectures and god
   knows how many breaks." … "Same time next Sunday?" ALL: "Done!" Latif: "Six sharp!" Everyone looks
   at Latif. Captain: "Yeah, right." Freeze on everyone laughing. End card: EVERY GROUP HAS THESE GUYS.
   / TAG YOUR CREW. START THE ARGUMENT. / THE R4GE CODE @r4ge.crew / We grow together, RAGE together.

## Intro cards (freeze frame, bold type, their bike) — fictional attributes
- THE LATE LATIF · ETA: Always 5 minutes · Punctuality: Unavailable
- THE CHAPRII · MotoGP contract: Imaginary · Confidence: Excessive
- THE CONTENT CREATOR · Camera storage: Full · Photo delivery: Pending since 2023
- THE MAN WITH A PLAN · Preparedness: 100% · Patience: Limited
- THE NICOTINE NOMAD · Break interval: 50 km · Last cigarette: Allegedly
No Aura Counter in this episode.

## Look
Same ink & halftone comic world as Ep01 (`docs/CONTRACTS.md`, `docs/ART-V2.md`). Graphic overlays
(title, intro cards, itinerary stamps, end card) use the R4GE post look: charcoal #1E1E1E / red
#FF3B2A grounds, ink #161516, display caps in `FONTS.headline` (Archivo w125 stand-in for Horizon),
wordmark wall / halftone textures (`components/fx/BrandTexture.tsx`, tokens `POST` in
`src/brand/tokens.ts`). Captions/subtitles: Inter. R4GE is ALWAYS the PNG, never typeset as a logo.
Kolkata / West Bengal setting: flat Gangetic plains, palms, bamboo, ponds, yellow Ambassador taxis,
tea stalls with clay cups (bhaar) and glass chai, sweet shops, left-hand traffic.
