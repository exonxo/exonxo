# Episode 03 — "Off-Roading 101: Start With the Bike You Own" (build brief for every workstream)

Animated beginner guide to LIGHT off-road riding, ~2:00 (pacing like the approved Ep02 v2 cut:
~0.4 s between speakers, a hold after every punchline, every drill gets a real demo), 1080×1920,
30 fps. Instagram Reels + YouTube Shorts. **85% education, 15% character-driven humour.**

Story: the crew rolls up to an easy dirt trail on the outskirts of Kolkata. **Plan** (the responsible
senior, Classic 350, an experienced ROAD rider) stops before the dirt: cautious, not incompetent.
**Captain** runs a training session (3 beginner drills + reading terrain). Plan's arc:
Hesitant → Curious → Practising → Confident. It ends with Plan riding a short, easy, suitable dirt
trail. **Creator** (Himalayan 450) owns the "right" bike but is still learning control: his honest
beginner mistakes are the comedy. He is responsible, never reckless or a squid.

Central message: **develop skills first, know your bike's limits, progress gradually.** Never imply
every bike suits every terrain.

Also read: `docs/CONTRACTS.md` (coordinate conventions, determinism, no logos), `docs/ART-V2.md`
(premium look, environment rules), `docs/EP02-BRIEF.md` (cast looks). Episode 02 code is the
reference for quality and structure (`src/episodes/ep02/**`, `src/components/hud/ep02/**`,
`src/components/env/{RestArea,ScenicStop,RoadsideFix}.tsx`).

## Cast (fixed looks: `src/components/characters/looks.ts`)

| key | bike (variant / livery) | role in Ep03 | voice |
|---|---|---|---|
| CAPTAIN | `ronin` (default = black, low front fender) | instructor/host: confident, witty, patient with real beginners. Red helmet, helmet NEVER comes off. | aditya |
| PLAN | `classic` livery `halcyon-green` | protagonist: hesitant → confident. Mature, occasional Bengali. | varun |
| CREATOR | `himalayan` livery `hanle-black` | owns the ADV, still learning control; photo-obsessed; comic relief | sunny |
| LATIF | `cb350rs` | background crew (paved pad only) | — |
| CHAPRII | `r15` (mostly black, blue accents, one green claw; NO energy-drink logo) | background crew (paved pad only) | — |
| NOMAD | `xpulse210` blue | background crew; his Xpulse is dirt-capable | — |

Bikes unsuited to dirt (R15, CB350RS) stay on the paved practice pad. Everyone in full gear always:
full-face helmet, gloves, armoured jacket, riding pants, boots.

## Safety rules (verified against the MSF "Tips & Practice Guide for the Off-Highway Motorcyclist")

What MSF actually says that we show: wear helmet, eye protection, gloves, over-the-calf boots, long
sleeves/pants + armour; "Use the existing trails"; "Look well ahead on the trail. Know what's
coming"; "Don't ride over your head"; stand with "knees and elbows slightly bent", use "legs and arms
as shock absorbers"; braking drill = "using both brakes … smooth, non-skidding stop", "the majority
of your braking power is in your front brake", "Keep head and eyes up"; figure 8 = start with large
circles and tighten only "as your skills increase"; turning = "Slow before the turn", "Look through
the turn at your intended path of travel", "Use the friction point of the clutch … if necessary".
MSF is written for off-highway (dirt) motorcycles; for road bikes we keep to firm, dry, flat, easy
surfaces only.

Never show: skids, wheelies, jumps, speed, deep mud, water crossings, steep slopes, ABS-off, tyre
pressure numbers, made-up percentages or braking distances, riding off the designated trail,
timed/competitive drills. Grip graphics are QUALITATIVE (bars/budgets, no numbers).

## Script (Sarvam bulbul:v3; ids are file names in public/audio/vo/)

1. **THE HESITATION** — trail entrance (paved road ends, dry dirt trail starts).
   - PLAN `e3_p01_notadv`: "Bhai, this is not an ADV. I'm not taking it in there." (stops before the dirt; comic percussion)
   - cut: adjacent practice area, CREATOR wobbles through a slow U-turn, dabs a foot.
     CREATOR `e3_k01_heavy`: "Wait… why is it so heavy when it's slow?"
   - CAPTAIN `e3_c01_see`: "See that? Buying an adventure bike doesn't come with adventure riding skills."
   - CAPTAIN `e3_c02_start`: "Let's start with the bike you've got." (beside his Ronin)
   - TITLE: OFF-ROADING 101 / SKILL BEFORE CC. (no logo animation at the start)
2. **KNOW YOUR MOTORCYCLE** — training area; Classic, Ronin, Himalayan, Xpulse side by side.
   - PLAN `e3_p02_classic`: "So… my Classic can actually do this?"
   - CAPTAIN `e3_c03_basics`: "You don't need modifications to learn the basics. But understand your tyres, ground clearance and your bike's limits."
     (close-ups: tyre tread, ground clearance, ergonomics — qualitative comparison, bikes differ)
   - CAPTAIN `e3_c04_gearup`: "Wear your riding gear. Find a safe practice area. Start on firm, flat ground."
     (CHECK YOUR: TYRES / BRAKES / RIDING GEAR / LIMITS; gear callouts: helmet, gloves, jacket, pants, boots)
3. **BODY POSITION**
   - CAPTAIN `e3_c05_body`: "Relax your arms and look ahead. Sit comfortably on smooth terrain. If your bike allows it, stand on the pegs over uneven ground, with your knees and elbows bent."
   - split ✗/✓ (stiff arms, weight on bars, eyes on front wheel, locked knees vs relaxed arms, bent elbows, balanced, eyes ahead, knees bent); Captain seated on the Ronin; Creator standing on the Himalayan; a small bump shows knees/elbows absorbing it. RELAX · LOOK AHEAD · STAY BALANCED. Standing is NOT always better.
4. **DRILL 01 — SLOW-SPEED CONTROL**
   - CAPTAIN `e3_c06_slow`: "First, ride slowly in a straight line. Use gentle throttle and the clutch's friction zone. No sudden inputs."
   - Captain places soft cones (corridor); top-down layout; Plan tense (stiff) → Captain "relax" gesture → Plan smoother on repeat. Paved first, then firm dirt. SMOOTH INPUTS.
5. **DRILL 02 — FIGURE EIGHTS**
   - CAPTAIN `e3_c07_eights`: "Next, wide figure eights. Slow down before turning and look through the corner, not at the cone."
   - top-down wide figure-8 with arrows + the rider's gaze leading the path.
   - CREATOR stares at a cone and knocks it over at walking pace (target fixation; soft rubber cone).
   - CAPTAIN `e3_c08_located`: "Excellent. You've successfully located the cone."
   - CREATOR `e3_k02_moved`: "The cone moved, bro." (disappointed look)
   - Plan completes a controlled, wide turn. START WIDE. LOOK THROUGH THE TURN.
6. **DRILL 03 — CONTROLLED BRAKING**
   - CAPTAIN `e3_c09_brake`: "Finally, practise controlled stops. Stay upright and apply both brakes progressively. Loose surfaces have less predictable grip, so avoid sudden braking."
   - straight low-speed lane: start marker → braking zone → stop line. Pavement vs firm dirt. Grip illustration: smooth squeeze stays within the grip; a grab overwhelms it (qualitative). Captain demo, Plan repeats. BOTH BRAKES. SMOOTH APPLICATION.
7. **READ THE TERRAIN**
   - CAPTAIN `e3_c10_read`: "Before entering a trail, look ahead. Spot loose rocks, ruts and deep patches. Pick the easier, firmer line instead of staring at the obstacle."
   - CAPTAIN `e3_c11_unsure`: "If you're unsure, stop safely and assess it."
   - overhead of the easy trail (inside its edges): RED line (loose rocks, deep rut) vs GREEN line (firmer, clearer); rider's attention cone looks ahead and picks green. Captain stopped beside his bike, assessing. READ THE TERRAIN. CHOOSE YOUR LINE. DON'T FORCE IT. (+ a small "NO GOOD LINE? TURN BACK." note)
8. **THE FIRST TRAIL**
   - Plan + Captain ride a short, easy, dry trail (third-person/chase + side). Plan: eyes up, relaxed, smooth, slow, sensible line. Stops safely beside Captain.
   - PLAN `e3_p03_arre`: "Arre! That wasn't so difficult."
   - CAPTAIN `e3_c12_better`: "Same motorcycle. Better rider."
   - crew celebrates; CREATOR `e3_k03_hold`: "Hold that! One photo!"
   - END CARD: CONTROL BEFORE SPEED. / THE R4GE CODE / @r4ge.crew / We grow together, RAGE together.

## Look of the episode
Clear, bright late-morning daylight on the outskirts of Kolkata (Bengal plains): flat land, paddy
stubble and green fields, palms, bamboo clumps, a banyan, a far brick-kiln chimney, power poles.
Dry, light-brown soil `#C49A6C` / shade `#A47A4E`, light gravel, sparse grass tufts, small surface
irregularities only. Clear blue sky per ART-V2. Paved practice pad: clean grey concrete/asphalt with
painted start/stop marks. Soft training cones: orange `#FF7A1A` with a white band (soft, rubbery).
Educational colour code: correct = green `#35D07F`, incorrect = red `#FF3B2A`; type in R4GE style
(black `#161516`, racing red `#FF3B2A`, off-white `#F4F1EA`; headings `FONTS.headline` uppercase,
captions Inter). No Aura Counter, no gaming overlays, no fake stats.

Safe area: critical text inside x 70–920, y 250–1500 (Reels UI). Captions band y ≈ 1300–1480; keep
diagram labels out of it.

## Workstreams (own ONLY your files; the lead owns `src/episodes/ep03/**`, `src/Root.tsx`, looks.ts, brand)

- **ENV3** → `src/components/env/ep03/*.tsx` + `src/dev/env3.preview.tsx`
- **RIDER3** → poses/rigs: `src/components/characters/ep03/*.tsx`, additive edits to
  `RiderFront.tsx` (new ArmPose values only), `src/components/moto/poses.ts` (new),
  `src/components/signals/*Rear*.tsx` (new rear bikes) + `src/dev/rider3.preview.tsx`
- **EDU3** → `src/components/hud/ep03/*.tsx` + `src/dev/edu3.preview.tsx`
- **AUDIO3** → `scripts/gen_audio_ep03.py`, `public/audio/{music,sfx}/` new files + manifests (additive), `docs/AUDIO.md` §9

Register previews by adding your preview file (Root already imports `src/dev/*.preview.tsx`? check
`src/Root.tsx`; if not, the lead adds the import — say so in your report). Verify with stills you
LOOK at. `npx tsc --noEmit -p .` clean for your files. Do not commit; the lead integrates.

## Quality method (adopted from doorlessai/explainer-video, MIT; clone at /home/user/doorlessai/explainer-video)

We keep the Remotion engine (characters, bikes, voices) and adopt the repo's directing + QA method.
Read `skills/explainer-video/references/director-playbook.md` in that clone. Rules for Ep03:

1. **Hook in 0–3.5 s**: open mid-action on the contrast (Plan braking to a stop at the dirt edge);
   no logo, no title first.
2. **Visual change every 3.5–5 s** (new framing, a camera move with a reason, or a new diagram
   state). No static frame longer than ~5 s.
3. **Progressive build** for every diagram/beat, in the order the narrator says it: container
   (0–0.3 s) → main element animates (0.3–1.6 s, ease-out) → highlight/✓/✗ on the exact word with a
   Foley cue → hold 0.8–1.2 s before the next change. Components expose these beat times as props.
4. **Type budget**: at most ONE primary phrase + ONE short supporting line per beat on screen
   (captions excluded). No tiny eyebrow tags, no clutter, no heavy text boxes. Labels sit ON the
   object they describe (leader line to the knee/elbow/tyre).
5. **Two-second no-text test**: every scene must read with the text hidden (the bike/rider/path
   itself shows the idea).
6. **Readcheck gate** (we port it to Remotion): every on-screen text box ≥ 14 px inside the frame,
   inside the 9:16 safe zone x 72–1008, y 140–1700, and no two labels overlapping > 32 %. No blank
   or frozen frames. Mark text elements you render with `data-rc="<short-id>"` so the checker
   finds them (captions use `data-rc="caption"`).
7. **Audio**: master −14 LUFS integrated, −1.5 dBTP; music ducks ≈ −9 dB under speech.

Diagram style references in the clone (look at STYLE.md + demo/index.html as the quality bar):
`styles/infographics-flat-motion`, `styles/before-after-ux-slider`, `styles/algorithm-manim-canvas`,
`styles/intuitive-3d-physics`. Borrow the craft (flat bold shapes, clean leader lines, motion that
explains), not their palettes: R4GE palette stays.
