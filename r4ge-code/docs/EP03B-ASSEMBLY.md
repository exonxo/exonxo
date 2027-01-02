# Ep03 v2 ("Ep03b") scene brief: the client's revision

The first cut (`Ep03`, `src/episodes/ep03/**`, 2:14) was delivered and the client asked for changes.
The revision is a NEW composition `Ep03b` in `src/episodes/ep03b/**` (1:50). The v1 scenes in
`src/episodes/ep03/scenes/*.tsx` are your reference and parts bin: copy what works (their shared
helpers such as CamP/camPt/rig/Label/Phrase in S1Hesitation, laneCam/LaneBikeNode in S4Drill1),
but import nothing from `src/episodes/ep03/` (v1 stays frozen) — copy helpers into ep03b.

Read first: `docs/EP03-ASSEMBLY.md` (ALL its rules still apply: pacing, text budget, safety,
data-rc, SFX conventions, verification, stills commands, do-not-commit), `docs/EP03-BRIEF.md`,
`docs/EP03-KITS.md`, `docs/ART-V3.md` (new character/detail system), then
`src/episodes/ep03b/{timeline,cues,sound,Overlays}.ts(x)` and `scenes/common.tsx`.
Render with composition id **`Ep03b`** (`node scripts/stills.mjs Ep03b name:frame`, readcheck `Ep03b`).

## Client feedback (verbatim intent) and what it means for scenes

1. **"Better communication"**: teaching was a lecture over abstract boards. Now: short Captain
   lines, ONE instruction per shot, shown on the REAL bike/rider in the scene with one callout.
   Plan asks questions and reacts; the Captain answers. Top-down diagrams survive ONLY for the
   figure-8 path and (briefly) choosing a line. No spec board, no grip-ring board, no cone-corridor
   board.
2. **"The ADV guy joke needs improvement"**: it is now setup → reversal, told by the picture (S1).
3. **"The brake animation is wrong"**: v1 showed "SUDDEN BRAKING" over a calm cruise, nothing on
   the bike showed braking, the two-lane top-down didn't read, Plan got his ✓ before reaching the
   box. Rebuilt side-on (S6).
4. **"Show more bad roads, less solid surface"**: the opening road is a broken village road, the
   practice ground is hard-packed dirt/gravel with a broken-tarmac patch (still FLAT and FIRM: that
   is the lesson), the trail is rough-but-rideable (gravel, ruts, washboard, potholes). The
   environment artist is upgrading the sets in place (same exports); stills will get rougher under
   you while you work. Prefer dirt/gravel framings over the pad wherever the story allows; the R15
   and CB350RS stay parked on the firmest patch.
5. **Faster**: 110 s. No silent title/drill cards: cards slam in OVER action for ~1 s.

Characters: the rigs are being redesigned in parallel (builds, posture, accessories; visors stay opaque: NO eyes are ever shown, acting is helmet tilt + body language).
Optional `mood` / `gaze` props are coming on RiderFront / CaptainToCamera / MotoRider; if they
exist when you reach a beat, use them (Plan worried → curious → happy; Creator proud → surprised →
sheepish; the Captain stays still and tilts his head). If not yet there, list in your report
where each mood belongs: a later pass adds them.

## Beat table (LOCAL frames; lines are VO)
```
hesitation    0..582  teaser:0+32 open:32+16 e3_p01_notadv:48+143 e3_k00_bought:197+48 uturn:245+38 e3_k01_heavy:287+63 e3_c01_skills:356+65 e3_p01b_point:429+55 e3_c02_start:492+48 title:540+42
know        582..993  arrive:0+14 e3_p02_classic:14+64 e3_c03_know:86+157 e3_c04_gear:253+134 check:387+24
body        993..1281 e3_c05_loose:10+72 e3_p04_stand:92+42 e3_c05_stand:140+112 bump:252+36
drill1     1281..1670 e3_c06_drill1:12+143 tense:155+34 e3_c06_relax:189+93 smooth:282+40 e3_p05_easier:326+63
drill2     1670..2090 e3_c07_drill2:12+146 fixate:158+50 e3_c08_located:216+87 e3_k02_moved:313+43 look:356+20 planTurn:376+44
drill3     2090..2464 e3_c09_drill3:12+121 demo:133+40 e3_p06_dirt:177+31 e3_c09_room:216+108 dirt:324+50
terrain    2464..2796 reveal:0+16 e3_c10_read:16+150 choose:166+30 e3_c11_stop:204+108 hold:312+20
trail      2796..3308 ride:0+96 stop:96+20 e3_p03_arre:116+72 e3_c12_better:200+64 cheer:264+26 e3_k03_hold:290+50 snap:340+22 end:362+150
```
Never edit `timeline.ts`, `vo-*.json`, `cues.ts`, `sound.ts`, `Overlays.tsx`. If a beat is truly
too short/long for the action, say so in your report with the number you'd want.

## Script v2 (ids = files in public/audio/vo/)
1. HESITATION
   - (teaser, no VO) cold open
   - PLAN `e3_p01_notadv`: "Bhai, this is not an ADV. I'm not taking it in there."
   - CREATOR `e3_k00_bought`: "Should've bought an ADV, bhai!"
   - (uturn) the slow U-turn, wobble, gentle tip-over
   - CREATOR `e3_k01_heavy`: "Wait… why is it so heavy when it's slow?"
   - CAPTAIN `e3_c01_skills`: "The ADV didn't come with the skills."
   - PLAN `e3_p01b_point`: "Okay, okay. Point taken."
   - CAPTAIN `e3_c02_start`: "Let's start with the bike you've got."
   - TITLE (overlay, 42 f)
2. KNOW: PLAN `e3_p02_classic` "So… my Classic can actually do this?" / CAPTAIN `e3_c03_know`
   "On easy trails, yes. Just know your tyres, your ground clearance and your limits." / CAPTAIN
   `e3_c04_gear` "Wear full riding gear. Pick a safe place. Firm, flat ground."
3. BODY: CAPTAIN `e3_c05_loose` "Arms loose. Eyes up, far ahead." / PLAN `e3_p04_stand` "Do I
   stand up like him?" / CAPTAIN `e3_c05_stand` "Only if your bike allows it. Knees and elbows
   bent, they soak up the bumps."
4. DRILL 1: CAPTAIN `e3_c06_drill1` "Drill one. A slow, straight line. Gentle throttle, feather
   the clutch." / CAPTAIN `e3_c06_relax` "Relax. Smooth. No sudden inputs." / PLAN `e3_p05_easier`
   "Okay… that was easier."
5. DRILL 2: CAPTAIN `e3_c07_drill2` "Drill two. Wide figure eights. Look through the turn, not at
   the cone." / CAPTAIN `e3_c08_located` "Excellent. You've successfully located the cone." /
   CREATOR `e3_k02_moved` "The cone moved, bro."
6. DRILL 3: CAPTAIN `e3_c09_drill3` "Drill three. Both brakes. Squeeze, don't grab." / PLAN
   `e3_p06_dirt` "Same on dirt?" / CAPTAIN `e3_c09_room` "Dirt grips less. Brake earlier, and give
   yourself room."
7. READ THE ROAD: CAPTAIN `e3_c10_read` "Read the road ahead. Loose gravel, ruts, potholes. Pick
   the firmer line." / CAPTAIN `e3_c11_stop` "Not sure? Stop and look. No good line, turn back."
8. FIRST TRAIL: PLAN `e3_p03_arre` "Arre! That wasn't so difficult." / CAPTAIN `e3_c12_better`
   "Same motorcycle. Better rider." / CREATOR `e3_k03_hold` "Hold that! One photo!"

## Scene direction

**S1 HESITATION**
- `teaser` (0..32): COLD OPEN, no set-up: the Creator's Himalayan, almost stopped mid U-turn on
  dirt, leans past the point of no return and settles gently onto its crash guard at walking pace;
  he steps off, unhurt (thud, small dust puff). Big type: "THIS IS HOW **NOT** TO START."
  (data-rc). At `cues.TEASER.rewind` a quick rewind/whip (the whoosh is wired) into the story.
- `open`: Plan stops with his front tyre at the broken edge of the road.
- p01: Plan refuses. k00: the Creator rolls past on the ADV into the dirt, smug (a little wave).
- `uturn`: the same tip-over as the teaser, now in context: slow U-turn, wobble, foot dab, tip.
  The thud lands on `cues.TIP` (the music stops dead there). Not a crash: walking pace, soft,
  rider steps off. Bike rests on its guard at a believable angle, front wheel turned.
- k01 from beside the fallen bike (hands out, looking at it). c01: Captain deadpan (head tilt).
  p01b: Plan gives in (palms up / nod). c02: Captain points at Plan's Classic.
- `title`: strong image under the 980 px band. During c01/p01b the Creator picks the bike back up
  in the background (a responsible rider: engine off, proper lift, thumbs-up after).

**S2 KNOW** — no board. p02 on Plan beside his Classic. c03 on the real bikes: "TYRES" = close on
the Classic's road tyre next to the Himalayan's block tread (one callout each: ROAD / DUAL-PURPOSE);
"GROUND CLEARANCE" = the gap under each belly with a bracket (LOW / HIGH, no numbers); "LIMITS" =
the Classic rolls up to a rut and stops: ✓ EASY TRAILS, ✗ NOT YET on a rougher section beyond.
c04: gear ticks land on Plan fast (5 quick ticks) on "GEAR", "SAFE PLACE" = the practice ground
(no traffic, flat), "FIRM, FLAT GROUND" = his tyre rolling on hardpack. `check` (24 f): a fast
3-tick recap, not the old 4-row card hold.

**S3 BODY** — c05_loose on Plan riding: ✗ locked arms + eyes on the front wheel → ✓ loose arms +
eyes far ahead (same shot, the pose blends; red gaze line becomes a long green one). p04: Plan
(seated, rolling slowly) nods toward the Creator standing on his pegs on the trail. c05_stand:
"ONLY IF YOUR BIKE ALLOWS IT" = Classic: stay seated (neutral chip) vs Himalayan: can stand ✓;
then tight on the standing Creator: BENT KNEES / BENT ELBOWS callouts on the words. `bump`:
MotoRiderAbsorb over a clearly visible bump, helmet line stays level, ✓.

**S4 DRILL 1** — DRILL 01 slab slams over the first second of action (Captain drops a cone, Plan
already rolling). c06_drill1: side lane, Plan rides the corridor slowly; "GENTLE THROTTLE" = close
on the right hand rolling on a few degrees (small arc gauge, no numbers); "FEATHER THE CLUTCH" =
the v1 clutch-hand close-up with the friction-zone track (that one worked). `tense`: stiff Plan
surges ✗. c06_relax: Captain's calm-down hands; Plan's shoulders drop; "NO SUDDEN INPUTS" over the
smooth repeat. `smooth`: on firm dirt, stops in the box ✓ chime. p05: Plan pleased, to camera or
over his shoulder. Takeaway SMOOTH INPUTS. lands during p05, not as a silent hold.

**S5 DRILL 2** — DRILL 02 slab over action. c07: top-down FigureEightPath 'good' is allowed here
(brief), with the gaze cone on "LOOK THROUGH THE TURN" and the ✗ on "NOT AT THE CONE"; get back
to real bikes quickly. `fixate` → c08 → k02 → `look`: keep the v1 gag (it worked): stare, roll
into the soft cone, deadpan Captain, "The cone moved, bro.", the look. `planTurn`: Plan's wide
turn ✓ with START WIDE. / LOOK THROUGH THE TURN.

**S6 DRILL 3: the rebuild**
- DRILL 03 slab over action. c09_drill3, SIDE-ON on the lane (broken tarmac strip): the Captain
  rolls in at walking-jogging pace. On "BOTH BRAKES": two round close-up INSETS pop over the bike
  with leader lines: right hand squeezing the front lever, right foot pressing the rear pedal,
  both moving together and progressively (fill bars rising smoothly, no numbers). On "SQUEEZE":
  forks compress smoothly (nose dips a few cm), brake light on, bike slows on an eased curve and
  stops with the front tyre in the box; the suspension settles back. ✓ on the stop itself.
  On "DON'T GRAB": a tyre-and-ground close-up inset only: the lever snaps, the tyre locks and
  skids a short streak, red ✗. No hero skids, nobody falls.
- `demo`: hold on the clean stop (✓ BOTH BRAKES).
- p06 "Same on dirt?": Plan at the dirt lane's start line, looking down the lane.
- c09_room: TWO LANES STACKED in one side-on frame (top: broken tarmac, bottom: dirt), two
  ghost/outline bikes braking from the SAME brake marker with the SAME smooth squeeze: the dirt one
  visibly rolls further before it stops; a bracket marks the gap: "MORE ROOM" (no numbers) on
  "GRIPS LESS"; on "BRAKE EARLIER" the dirt brake marker slides back so both stop on the line.
- `dirt`: Plan does it for real on dirt: brakes at the earlier marker, nose dips, a little dust
  from the tyres, stops IN the box, then the ✓ and the takeaway BRAKE EARLIER ON DIRT. (the ✓ only
  after the wheel is in the box).
- If you need a fork-dive/brake rig the kits don't give you, build it in your scene (translate +
  rotate the bike about the rear axle, compress the front) and report it.

**S7 READ THE ROAD** — mostly REAL road, not a board. `reveal`: low chase/behind-Plan view of the
rough trail ahead. c10: hazards on the actual surface in perspective, callouts on the words:
LOOSE GRAVEL, RUTS, POTHOLES (hazard_soft each); "PICK THE FIRMER LINE": a green line draws through
the firm ground between them (a short top-down inset is fine to confirm the choice), red ✗ line
through the worst of it. `choose`: Plan rides the green line, slowly. c11: "STOP AND LOOK" =
Captain stopped, assess pose, at a rougher section; "NO GOOD LINE, TURN BACK" = a clearly bad
section ahead (loose rocks / soft sand, NOT YET) and the U-turn arrow; he turns around. `hold`:
DON'T FORCE IT.

**S8 FIRST TRAIL** — callback: `ride` starts at the exact broken road edge from the hook (same
framing as S1's stop), and this time Plan rolls in. Chase + side shots over gravel, washboard and
a pothole he steers around on a sensible line; Captain ahead; Creator on foot filming (he's done
riding for today — or riding carefully behind; your call, keep it kind). `stop` on the music's
downbeat. p03, c12 ("Same motorcycle" on the dusty Classic; "Better rider" on Plan). `cheer`:
claps/thumbs-up, no raised fists. k03: a MEDIUM shot of the Creator with the camera (v1's giant
gloved-hands close-up looked odd). `snap` → photo freeze = `TrailFreeze` (keep exporting it).
The end card overlay starts at `trail.end` and now runs 150 f.
