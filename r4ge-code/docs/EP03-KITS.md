# Ep03 kit APIs (agent hand-off reports, verbatim). Usage examples: src/dev/{env3,rider3,edu3}.preview.tsx


---

## ENV3 (Episode 03 environments): done

All six pieces are built. `npx tsc --noEmit -p .` is clean for the whole project. Every set is deterministic: no Math.random, no Date, no CSS animation. There are no real logos and no typeset "R4GE"; the only set text is the fictional "TRAIL" and "PRACTICE AREA" signs. I rendered every preview at 0.5 scale and looked at it, and compared against the Ep02 still at frame 2700. They match the Ep02 rest-area / chase look: clear blue sky, no outlines on far layers, soft shadows.

Nothing is committed. I only touched files I own:
- `src/components/env/ep03/{kit3,Cones,TrailEntrance,PracticeGround,PracticeLane,EasyTrail,TrailChase}.tsx`
- `src/components/env/ep03/index.ts` (barrel export)
- `src/dev/env3.preview.tsx`

The Root wiring for `dev-env3-*` already worked.

**Scene placement.** All sets are full-frame `<AbsoluteFill>` SVGs (1080×1920). `children` are drawn inside the scene SVG in px space, so riders and bikes are placed with ep01's `Place` (`translate(x y) scale(s)`).

### 1. `TrailEntrance` (the hook)
Props: `{frame, children?, foreground? = true}`. `foreground` adds soft blurred grass at the bottom corners plus the near kerb stone, drawn over the riders.

What it shows: a village road (asphalt with red gravel shoulders) runs left → right and stops at a broken edge, with striped kerb stones. A dirt trail carries on, turns away and winds across the paddy fields to the horizon. Behind it: a TRAIL post, banyan, bamboo, palms, a hut, straw stacks, a power line and the kiln chimney. With the sign hidden it still reads as "the road ends here, dirt starts here."

`TRAIL_ENTRANCE` exports:
- **Ground scale:** `horizonY` 905, `camH` 230. `scaleAt(y)` gives px/cm at ground line y.
- **Road edges:** `roadTopY` 1240, `roadBottomY` 1440.
- **Lanes:** `laneY {far: 1300, near: 1398}`. `groundY` and `pxPerCm` (≈2.16) refer to the near lane.
- **Dirt edge:**
  - `dirtX(y)` is the screen x where the tarmac ends at ground line y. The edge recedes in perspective, so it depends on y.
  - `dirtStartX` is that x on the near lane, about 600.
  - `stopRearX(frontX, y?, gapCm?)` returns the rear-axle x that puts the front tyre right at the dirt edge. Use it for Plan's stop: `stopRearX(BIKE.classic.frontX)`.
- **`bikeSlots[4]`**, rear-axle ground points, facing right:
  - 0: the near-lane stop at the edge
  - 1: far lane, alongside
  - 2, 3: arriving from offscreen left
- **`riderSlots[5]`:** standing on the near verge. These are large at this depth.
- **`marker`:** the TRAIL post's base point.
- **`groundToScreen(X, Z)`:** for placing things along the trail.

### 2. `PracticeGround` (depth view)
Props: `{frame, focus? 'paved'|'dirt'|'both' = 'both', pan?: number, marks? = true, tracks? = true, children?}`.

What it shows:
- **Pad (left):** light-grey concrete slabs, a painted lane with a white start line, a yellow stop box, and small yellow cone-spot dots.
- **Dirt (right):** soil #C49A6C, gravel, sparse tufts, small stones. `tracks` adds one faint old tyre arc.
- **Back:** bamboo fence, a tin shelter with a bench and helmets, a PRACTICE AREA board, and trees.

The world is wider than the frame. Children are drawn inside the panned group, so **place them in world px (screen x + pan)**. Pan values are `PRACTICE.pan = {paved: 0, both: 360, dirt: 720}`, and passing `pan` animates a pan with parallax.

`PRACTICE` exports:
- **Ground scale:** `scaleAt(y)` (horizon 860, `camH` 300).
- **Pad / dirt split:** `boundaryX(y)` is the world x of the pad/dirt boundary (pad on the left). `xAt(Xcm, y)` and `yAtZ(Zcm)` help with perspective placement.
- **Back of the ground:** `backY` 1062, `fenceY` 1046.
- **Region objects:** `pad`, `dirt`.
- **Painted lane:** `lane {yFar 1226, yNear 1394, rideY 1310, startX, stopX0, stopX1}`. The X values are lateral cm; convert with `xAt`. `padRideY` is also `rideY`, and that is where the Creator's U-turn goes.
- **`bikeSlots[4]`:** an echelon lineup across the boundary, back → front, framed for 'both'. Draw in that order.
- **`riderSlots[6]`:** standing positions, in world px.
- `dirtRideY` 1330.

### 3. `PracticeLane` (side scroll, walking pace)
Props: `{frame, surface: 'paved'|'dirt', scroll, cones?: LaneCone[], markers?: LaneMarkers, children?}`.

- **Paved:** crisp paint.
- **Dirt:** rough lime-powder lines, which is what you would really chalk on dirt.
- **`LaneCone = {x, row?: 'far'|'near'|'lane'|y, knockAt?, dir?}`:** `x` is world x on the lane line. `knockAt` animates the fall with `coneFall`. Cones in front of the lane line are drawn over the riders.
- **`LaneMarkers = {start?, brakeZone?: [x0, x1], stopBox?: [x0, x1], brakeTint?}`:** world x. The brake zone is hatched; `brakeTint` lets EDU recolour it.

`PRACTICE_LANE` exports:
- `laneY` 1300: the tyre line. Bikes sit just above the caption band, and the band itself stays plain ground.
- `pxPerCm` / `scale` 2.4.
- `laneTop` 1226, `laneBottom` 1378, `backY`.
- `toScreen(worldX, scroll, y?)` returns `{x, y, s}` with true perspective.
- `depthK(y)`.

Walking pace is about 13 px/frame of scroll.

### 4. `EasyTrail` (side scroll)
Props: `{frame, scroll, bumps?: TrailBump[], foreground? = true, children?}`.
- `TrailBump = {x, h? = 6 cm, w? = 110 px}`: a smooth hump across the trail, for the knees/elbows-absorb beat.

What it shows: a dry dirt path with gravel and grassy edges, lantana, neem, palms, bamboo and banyan beyond, a stubble field in the lower foreground, and only ±3 cm undulation.

`EASY_TRAIL` exports:
- `baseY` 1300, `pxPerCm` 2.4, `farEdgeY` 1232, `nearEdgeY` 1376.
- `trailY(worldX, bumps?)`: ground y under a world x.
- `bikeOn(worldX, wheelbaseCm, bumps?)` returns `{y, rot}`. Use `<Place x={worldX - scroll} y={y} s={2.4} rot={rot}>`.

### 5. `TrailChase` (rear chase cam)
Props: `{frame, speed? = 12 km/h, distance?, curve? = 1, sway? = 0.5, children?}`. The path winds gently and the camera follows its tangent.

`TRAIL_CHASE` exports:
- `project(X, Z)` returns `{x, y, s}`. F is 900, `camH` 150, vanishing point (540, 880).
- `centerX(Z, dist, curve?)`.
- `distance(frame, speed)`.
- `depthAtY`, `halfWidth` 130.
- `riders {lead: {Z: 1150, off: 35}, follow: {Z: 520, off: -25}}`.

Usage: `const p = project(centerX(Z, dist) + off, Z)`, then `<Place x={p.x} y={p.y} s={p.s}>` with a RiderRear (the rider3 stream now has a ClassicRear).

### 6. Cones (cm units, ART-V2 line weights)
- `ConeSide {angle?, lift?, dx?, squash?, dir?, shadow?, scale?, color?}`: origin at the ground under the centre, 45 cm tall, orange #FF7A1A with a white band.
- `ConeFallen {dir?}`.
- `ConeKnock {frame, at, dir?}`.
- `ConeTop {fall? 0..1, heading?}`: top-down, centred.
- `coneFall(frame, at, dir?)` returns `{angle, lift, dx, squash, t, dir}`. It tips in 10 frames, gives a small rubbery hop, settles by about at+22, and rests at `CONE_REST_ANGLE` ≈106° on the plate corner and tip.
- Spread the result into `<ConeSide/>`. For top-down, drive `ConeTop` with `fall = angle / CONE_REST_ANGLE`.
- `CONE` holds the dimensions and colours.

### Recommended framings
- **Hook:** `TrailEntrance` at 1.0. For the stop, push in with Cam s≈1.25 centred on `dirtStartX` / 1340.
- **Practice:** `focus='both'` for the 4-bike lineup. `'paved'` (Cam s≈1.2 at ~(540, 1310)) for the Creator's U-turn and the background crew on the pad. `'dirt'` for firm-dirt beats.
- **Side demos:** `PracticeLane` / `EasyTrail` at 1.0, or Cam s≈1.2–1.35 focused at about (540, 1180). The bottom 40% of these frames is plain ground (calm, and largely under the Reels UI), so a slight push-in tightens them.
- **Chase:** `TrailChase` at 1.0.

### Notes for the lead
- Sign text sits inside full-frame scenery SVGs, so readcheck treats it as scenery and excludes it by default.
- The preview Creator carries a black backpack/rig. It comes from his look, not from the env.

### Representative stills (0.5 scale)
- `/home/user/exonxo/r4ge-code/out/dev/env3-entrance-clean.png`
- `/home/user/exonxo/r4ge-code/out/dev/env3-practice-clean.png`
- `/home/user/exonxo/r4ge-code/out/dev/env3-chase.png`
- `/home/user/exonxo/r4ge-code/out/dev/env3-sheet.png`: contact sheet of all eight sets.
- `/home/user/exonxo/r4ge-code/out/dev/env3-cones.png`: cone fall sequence and top-down views.

---

## RIDER3 report

All five deliverables are built and I looked at every preview still. Ep02 is unchanged: stills at frames 1500 and 2600, plus dev-cast2-poses, dev-characters-front-poses, dev-characters-side-others and the Ronin rear grip, are pixel-identical before and after (empty PIL difference). `npx tsc --noEmit -p .` reports 0 errors across the whole project. Nothing is committed, and Root needed no change because `rider3` was already in its groups.

### Files
**New:**
- `/home/user/exonxo/r4ge-code/src/components/moto/poses.ts`
- `/home/user/exonxo/r4ge-code/src/components/characters/ep03/AbsorbRider.tsx`
- `/home/user/exonxo/r4ge-code/src/components/characters/ep03/TrainingCone.tsx`
- `/home/user/exonxo/r4ge-code/src/components/signals/ClassicRear.tsx`
- `/home/user/exonxo/r4ge-code/src/dev/rider3.preview.tsx` (filled in)

**Additive edits:**
- `RiderFront.tsx`: only new ArmPose values plus two small exports.
- `RiderRear.tsx`: `'classic'` bike only. To do that I added a classic skeleton, an optional `legDy` field on the internal `Skel` type, and the classic layers.
- `MotoTopDown.tsx`: `headYaw` only. With `headYaw = 0` the output is the same transform string as before.
- `RiderSide.tsx` is untouched.

### 1. `poses.ts`: side-view presets
**Exports:**
- **Presets:** `seatedRelaxed(v)`, `seatedStiff(v)`, `standing(v, crouch = 0.5)`, `standingLocked(v)`, `footDab(v, reach = 1)`. `reach` runs 0..1, from foot on the peg to toe on the ground.
- **Animation helpers:**
  - `dabReach(frame, at, down=8, hold=14, up=10)` returns a 0→1→0 envelope for `footDab`.
  - `blendPose(a, b, t)` re-solves knees and elbows with IK, so limbs never stretch mid-blend.
  - `bumpAbsorb(frame, at, size, v='himalayan', speedKmh=5)` returns `{bikePitch, bikeLift, crouchDelta, front, rear, compress, jolt}`. `bikePitch` is in degrees and uses MotoRider's `lean` sign (+ = nose down). `bikeLift` is in cm, + = up. `front`/`rear` are how far each tyre is lifted, so you can draw the bump under it.
- **Rules and constants:** `canStand(v)`, `LIMB`, `POSE_VARIANTS`, `POSE_HEAD_TILT`, `STIFF_HEAD_TILT`.

**`headTilt` values to pair (`POSE_HEAD_TILT`):**

| Preset | headTilt |
|---|---|
| seatedRelaxed | −2 |
| seatedStiff (`STIFF_HEAD_TILT`, looking at the front wheel) | 24 |
| standing | −6 (eyes up) |
| standingLocked | 16 |
| footDab | 16 (I scale it by `reach` in the preview) |

**Which bikes get which poses:**
- **Seated relaxed, seated stiff, foot dab:** ronin, classic, himalayan, xpulse210 and cb350rs, all tuned.
- **Standing and standing-locked:** only where `canStand(v)` is true. That is himalayan, xpulse210 and ronin (also ktm390adv and adventure, which I have not tuned).
- **Classic and CB350RS:** `canStand` is false. For them, `standing()` quietly returns `seatedRelaxed` and `standingLocked()` returns `seatedStiff`.

**What I verified:**
- Gloves sit exactly on `BIKE[v].pose.hand`, where the bike art draws its grip. Balls of the feet sit on `BIKE[v].pose.foot`, on the peg, except in `footDab`.
- No body part cuts through the tank or seat oddly, and helmets are always on.

**Behaviour changes to know about:**
- **Arm length:** these presets use real-proportion arms (31 + 27 cm). The legacy seated rig's arms are too short to bend on tall bars. So relaxed riders now show bent, low elbows, and stiff riders show dead-straight locked arms.
- **Stiff seated:** the rider also sits about 10 cm further back on the seat (stretched to the bars), shoulders shrugged, helmet sunk and tilted down.
- **Crouch below about 0.4:** the bars don't allow a taller stance on these bikes. If the torso would lean past 42°, the knees bend deeper instead. That is what keeps the Ronin's standing pose athletic rather than folded over the tank.
- **Standing-locked:** knees and elbows locked, rider bent only at the hips. Standing truly upright is impossible with hands on the grips.

### `MotoRiderAbsorb` (characters/ep03/AbsorbRider.tsx): use this for the bump demo
- **Props:** `variant`, `look`, `frame`, `pose`, plus `bikePitch`, `bikeLift`, `compress`, `jolt` (pass straight from `bumpAbsorb`) and `absorb` 0..1. Also `speed`, `headTilt`, `livery`, `headlight`, `brakeLight`, `indicator`, `shadow`.
- **`absorb = 1` (✓):** the bike pitches and lifts under the rider. Grips and pegs move with it, the torso and helmet stay level, and knees and elbows flex through IK.
- **`absorb = 0` (✗ locked):** the whole rider is thrown with the bike and the helmet jolts.
- Stills at frames 25 (front tyre on the bump) and 58 (rear tyre) show the ✓ rider's helmet staying on the level line while the ✗ rider pitches and jolts.

### 2. RiderFront: new ArmPose values
- **`cone`:** soft orange cone held in both hands at waist height.
- **`calmDown`:** both palms down with a slow double pat.
- **`clap`:** 9-frame cycle. Also exports `CLAP_PERIOD` and `clapContact(frame)` for SFX sync.
- **`assess`:** flat hand shading the visor, other hand on the hip, looking ahead.
- **`pointDown`:** arm down and out to the viewer's right, helmet pitched toward that spot on the ground.

There is no raised-fist cheer. The cone is drawn by the new `TrainingCone` (#FF7A1A with a white band). It also works in scenes, with `tip` (clamped to `coneLieAngle()` ≈ 70°, lying on its side), `squash`, `scale` and `plate`.

### 3. Rear view: `bike: 'classic'`
- **Usage:** `<RiderRear bike="classic" look={PLAN} patch={false} …/>`. `patch={false}` hides the Captain's R4GE back patch.
- **Rig:** same layering, camera and anchors as the existing rear bikes. The skeleton is tuned so Plan sits upright with wide, pulled-back grips and lower, more forward pegs. All signal poses, `riderRearAnchors` (tail lamp anchor = `CLASSIC_TAIL_LAMP`), `rider={false}` and `brake` work.
- **The bike:** Halcyon green, spoked chrome wheels, deep valanced rear mudguard with cream pinstripe, chrome grab-rail hoop, round tail lamp with chrome bezel, blank plate, round indicators, chrome twin shocks, and a single right-side peashooter silencer. No badges.

### 4. MotoTopDown `headYaw`
In degrees, + = rider looks to his right, clamped to ±80.

### Needs your call
- **Dab foot side:** the side-view bikes are drawn from their right side (the Classic's peashooter is visible). So the near, visible foot in `footDab` is the rider's right foot. If you need the left foot, mirror the shot with `scale(-1 1)`.

### Previews and stills
Previews are `dev-rider3-<id>`: overview, sheet-himalayan, sheet-xpulse210, sheet-ronin, sheet-classic, bump, footdab, crouch, blend, front, front-zoom, cones, classic-rear, classic-rear-zoom, topdown-yaw.

Stills are in `/home/user/exonxo/r4ge-code/out/dev/`:
- rider3-overview.png
- rider3-sheet-himalayan.png
- rider3-sheet-xpulse210.png
- rider3-sheet-ronin.png
- rider3-sheet-classic.png
- rider3-bump.png
- rider3-bump-f25.png
- rider3-bump-f58.png
- rider3-footdab.png
- rider3-crouch.png
- rider3-blend.png
- rider3-front.png
- rider3-front-zoom.png
- rider3-cones.png
- rider3-classic-rear.png
- rider3-classic-rear-zoom.png
- rider3-topdown-yaw.png

The before/after comparison stills are in `/home/user/exonxo/r4ge-code/out/dev/rider3/base/` and `/home/user/exonxo/r4ge-code/out/dev/rider3/after/`.

---

## EDU3: Ep03 educational visual system

All 14 components are built and each one is registered in `src/dev/edu3.preview.tsx`. I rendered stills of every one at several frames and looked at them, then reworked them until they read on a phone. `npx tsc --noEmit -p .` (also with `--noUnusedLocals`) shows no errors in my files. The one error it does print is in `src/components/env/ep03/PracticeLane.tsx` (unused `rnd`), which is ENV3's file. I did not commit.

**Files**
- Components: `/home/user/exonxo/r4ge-code/src/components/hud/ep03/` (TitleCard3, DrillCard, CheckList, TechniqueLabel, BodyPositionComparison, MotorcycleCapabilityComparison, BikeParts, GearCallouts, TerrainComparison, PracticeCones, FigureEightPath, BrakingDemonstration, GripIllustration, TrailLineComparison, EndCard3).
- Shared kit: `common.tsx` and `topdown.tsx` in the same folder.
- Preview: `/home/user/exonxo/r4ge-code/src/dev/edu3.preview.tsx`.

**Rules that hold for every component**
- Each one is a pure function of `frame`.
- All beat props are LOCAL frames (the same clock as `frame`).
- Every text element has `data-rc`.
- Correct = green `#35D07F` with ✓, incorrect = `#FF3B2A` with ✗, and the ✓/✗ are drawn as SVG, not font glyphs.
- Headings use `FONTS.headline` (uppercase, stretched); labels use Inter 800/900.
- There are no numbers anywhere. That includes model names: "CLASSIC / RONIN / HIMALAYAN / XPULSE", with no 350/450/210.
- The R4GE logo is always a PNG and is never typeset.
- Diagram panels take `x`, `y` and `scale` props. Panel-local coordinates are listed below.
- The pad diagrams default to x 72..1008, y 270..1270, so they stay clear of the caption band.

**Gaps you need to know about**
- **Body-position poses are stand-ins.** `POSE_STAND_GOOD` / `POSE_STAND_BAD` live in the preview file and are approximate. Swap in RIDER3's rigs for the episode.
- **Pavement-vs-dirt braking gap is fixed.** The difference in stopping distance is hard-coded in `BrakingDemonstration` and is visual only.
- **Grip shapes are fixed too.** The ring sizes and how far the grab bursts past the ring are hard-coded in `GripIllustration`.
- **Board touches the caption band.** `MotorcycleCapabilityComparison` ends at about y 1292, which overlaps the 1300–1480 band slightly. Pass a smaller `y`, or keep the captions low in that beat.
- **No `R4GEOutro`, so no hud-file edit needed.** `EndCard3` redraws the post-look outro itself so the kicker, handle and tagline get `data-rc`. `R4GEOutro` (a hud-stream file) has no `data-rc` on those elements, but `EndCard3` doesn't use it.

---

### 1. TitleCard3
Props: `{frame, hitAt=9, subAt=21, tagAt=28, outAt?, title='OFF-ROADING', hero='101', sub='SKILL BEFORE CC.', ep='EP. 03', tag=true}`.
- A red halftone band drops over y 0..980 in 0–8 f.
- "101" slams in white at `hitAt`, and the ink tape "SKILL BEFORE ~~CC.~~" (CC. in red) slams at `subAt`. Put the SFX hits on both frames.
- At `tagAt` the series tag (a static wordmark PNG) appears.
- `outAt` lifts the band away.
- Exported constants: `TITLE3_BEATS`, `TITLE3_BAND_H`.

### 2. DrillCard
Props: `{frame, no, title, takeaways?: string[], at=0, takeawayAt?, takeaway2At?, exitAt?, y=440, takeawayY?}`.
- A charcoal slab slides in from the left, tilted −2°, showing "DRILL 01" in red and the title in white.
- At `takeawayAt` the title lifts out, the slab glides to `takeawayY`, and takeaway[0] slams in with a ✓.
- At `takeaway2At`, takeaway[0] shrinks to a small supporting line and takeaway[1] slams in big, in green.
- Long phrases wrap to two lines automatically. Text stays within x 96..984.
- Suggested usage:
  - `takeaways={['SMOOTH INPUTS.']}`
  - `['START WIDE.','LOOK THROUGH THE TURN.']`
  - `['BOTH BRAKES.','SMOOTH APPLICATION.']`
- Suggested placement: `takeawayY ≈ 1100` puts the takeaway above the captions.

### 3. CheckList
Props: `{frame, at=0, exitAt?, items=CHECK_DEFAULT, heading='CHECK YOUR:', x=96, y=330, w=888}`.
- Default items: TYRES at 24, BRAKES at 40, RIDING GEAR at 56, LIMITS at 72. Each is `{label, at, icon:'tyre'|'brake'|'gear'|'limit'}`.
- Each row ticks at its `at`: the box fills green and the ✓ draws on. Put the soft-tick Foley there.
- The card spans y 330..1008.

### 4. TechniqueLabel
Props: `{frame, at=0, exitAt?, anchor:[x,y], label:[x,y], text, kind='good'|'bad'|'neutral', size=40, side?, rc?}`. All coordinates are FRAME px.
- At `at` the anchor dot pops, the leader draws over +3..13, the chip opens away from the anchor at +10..18, and the ✓/✗ lands at +14.
- The same primitive is exported as `Callout` from `common.tsx` and works inside any positioned panel.

### 5. BodyPositionComparison
Props: `{frame, bad, good, badLabels?, goodLabels?, at=0, badMarkAt=at+10, goodAt=at+40, goodMarkAt=goodAt+14, collapseAt?, exitAt?, labelSize=34}`.
- Layout: the ✗ panel is at x 72, y 300..770 and the ✓ panel at y 800..1270, each 936×470.
- `bad` and `good` are SVG art in panel px (viewBox 0 0 936 470) with the ground at `BODY_PANEL.groundY = 430`.
- Sequence: the ✗ panel slides in, then the big ✗ pops. The ✓ panel wipes in left to right behind a bright seam handle, then the ✓ pops.
- `collapseAt` makes the ✗ panel lift away and the ✓ panel glide to y 550..1020.
- Labels are `PanelLabel {text, anchor, label, at, side?, kind?}` in panel px.
- Preview recipe that renders cleanly: Himalayan at `translate(110 430) scale(1.75)`, all chips opening right from label x 450 at y 110 / 220 / 330, `labelSize=30`.

### 6. MotorcycleCapabilityComparison and BikeParts
**Board:** `{frame, at=0, tyresAt?, clearanceAt?, ergoAt?, exitAt?, bikes=CAP_BIKES, y=270, heading='EVERY BIKE IS DIFFERENT'}`.
- Light spec board at x 72..1008, y 270..1292, showing the four bikes in side view.
- One metric is visible at a time; the latest beat wins and the heading cross-fades.
  - TYRES: rolling tread close-up plus ROAD / DUAL-PURPOSE / KNOBBY.
  - GROUND CLEARANCE: red gap bracket under each belly, a 3-step gauge, LOW / MEDIUM / HIGH.
  - ERGONOMICS: seat–peg–bar triangle on each bike, SIT / STAND pictograms.
- Rows stagger 5 f apart.
- Defaults: Classic = road / low / sit; Ronin = road / medium / sit; Himalayan = dual-purpose / high / stand; Xpulse = knobby / high / stand.

**Parts** (all are SVG `<g>`):
- `TyreTread {pattern:'road'|'dualPurpose'|'knobby', x, y, w, h, frame, roll}`
- `ClearanceBracket {x, groundY, bellyY, k, color, halfW}`
- `ClearanceGauge {x, y, level:'low'|'medium'|'high', k, size, word, dark}`
- `ErgoTriangle {variant, kind:'sit'|'stand', k, color, label, pxPerCm, textPx}`. It is drawn in the bike's cm space, so put it inside the same transform as the Motorcycle.

### 7. GearCallouts
Props: `{frame, at=0, exitAt?, items=GEAR_DEFAULT, rider={x:540,y:1250,s:5}, look=PLAN, art?, size=40, reach=210}`.
- Draws a standing RiderFront ('idle') with ✓ chips that alternate sides.
- Default items: HELMET at 10, GLOVES at 22, JACKET at 34, PANTS at 46, BOOTS at 58.
- Anchors `GEAR_ANCHORS` (cm, origin between the feet): helmet [−10,−170], gloves [27,−86], jacket [−11,−124], pants [11,−60], boots [−15,−8].

### 8. TerrainComparison
Props: `{frame, at=0, pavedAt=at, dirtAt=at+24, trailAt=at+48, notYetAt=at+80, exitAt?, y=290}`.
- Three charcoal cards, each with a drawn swatch: PAVED (START HERE), FIRM DRY DIRT (NEXT), EASY TRAIL (THEN). They are linked by a green rail with ✓ nodes and span y 290..934.
- At `notYetAt` the row "✗ NOT YET" appears, followed by DEEP MUD, STEEP SLOPES and WATER CROSSINGS tiles, each desaturated, red-framed and ✗'d, 6 f apart. The row ends at about y 1236.
- `TerrainSwatch` is exported separately.

### 9. PracticeCones
Props: `{frame, at=0, mode='both'|'jerky'|'smooth', surface='paved'|'dirt', rideAt=at+24, rideDur=120, markAt=ride end+4, exitAt?, variant='classic', livery='halcyon-green', look=PLAN, badLabel, goodLabel, x=72, y=270, scale=1}`.
- Overhead pad with a cone corridor (cones pop in 2 f apart), a start line and a dashed stop box.
- The bike leaves a trace with time beads every 6 f. The red trace surges and wobbles, so its beads are uneven. The green trace is straight with even beads.
- ✓ and ✗ appear above the stop boxes; the lane tags "SUDDEN INPUTS" / "SMOOTH INPUTS" appear at the bottom.
- In 'both' mode the lane centres are panel x 236 and 700.

### 10. FigureEightPath
Props: `{frame, variant='good'|'fixation', at=0, drawDur=36, rideAt=at+drawDur+8, lapDur=200, fixAt?, hitAt?, markAt?, exitAt?, label?, labelAt?, surface, bike, x=72, y=270, scale=1}`.
- `FIG8.cones` = panel (468,249) and (468,751).
- **'good':** the wide 8 draws on with chevrons. The bike slows at each end of the 8, a green gaze cone points well ahead along the path, the ridden part turns green, and the ✓ appears at the end of the lap.
- **'fixation':** the intended 8 is dashed. At `fixAt` the gaze swings red onto the lower cone and the bike's line bends toward it. At `hitAt` the cone tips over at walking pace with burst lines. The ✗ lands at hitAt+6.
- Preview settings: `rideAt=10, fixAt=60, hitAt=110`.

### 11. BrakingDemonstration
Props: `{frame, at=0, rideAt=at+16, brakeAt=rideAt+30, exitAt?, labels=['DRY PAVEMENT','FIRM DIRT'], note?, bike={ronin, CAPTAIN}, x=72, y=270, scale=1}`.
- Two lanes: start line → orange dashed BRAKE line → striped braking zone that grows as the bike stops → stop box.
- Both bikes reach the BRAKE line at `brakeAt` and slow with a smooth, constant deceleration. The brake light is on while braking.
- The stop frames come from `brakingTiming(rideAt, brakeAt)` → `{pavedStop, dirtStop}`. With the defaults that is about brakeAt+34 and brakeAt+61; the ✓ marks land there.
- At dirtStop+6 a dashed reference line and bracket show the extra room needed on dirt, with an optional note (e.g. "MORE ROOM").

### 12. GripIllustration
Props: `{frame, at=0, smoothAt=at+12, grabAt=smoothAt+40, smoothMarkAt=smoothAt+32, grabMarkAt=grabAt+8, surface='paved'|'dirt', shrinkAt?, columns='both'|'smooth'|'grab', exitAt?, labels, x=72, y=270, scale=1}`.
- Each column has a lever (side view) over a top-down contact patch inside a white grip-budget ring.
- **Smooth:** the lever eases in and the fill grows to about 80% of the ring, green, then the ✓.
- **Grab:** the lever snaps, the demand bursts past the ring as a jagged red spill, the ring breaks into dashes, the patch smears into a skid streak with jitter, then the ✗.
- The ring is large on pavement and small on dirt. `shrinkAt` animates pavement → dirt.

### 13. TrailLineComparison
Props: `{frame, at=0, scanAt=at+10, hazardsAt=scanAt+8, redAt=scanAt+24, greenAt=redAt+24, pickAt=greenAt+12, rideAt=pickAt+12, rideDur=150, insetAt?, exitAt?, hazardLabels=true, bike, x=72, y=270, scale=1}`.
- An S-curved easy trail between its edges, with grass and bushes outside. Loose rocks sit lower-left and a deep rut upper-right.
- The red line goes through the rocks and into the rut, with an ✗. The green line runs on firmer, packed ground, with a ✓. Both stay inside the trail edges.
- The attention cone sweeps (scan), then locks green at `pickAt`. The bike then rides the green line and the red line dims.
- Hazard callouts read "LOOSE ROCKS" and "DEEP RUT".
- At `insetAt` the panel dims and a "NO GOOD LINE? / TURN BACK." card with a U-turn arrow appears.

### 14. EndCard3
Props: `{frame, beats?: {bAt=10, outAt=66, logoHit=76, handleAt=92}, lines=['CONTROL','BEFORE','SPEED.'], backdrop?, handle='r4ge.crew', tagline='We grow together, RAGE together.'}`.
- Charcoal wordmark wall. CONTROL and BEFORE rise in white, and SPEED. slams in red at `bAt`.
- The block fades at `outAt`.
- At `logoHit`: the "THE [wordmark] CODE" kicker and the white logo PNG.
- At `handleAt`: the @r4ge.crew pill and the tagline.
- Timing assumes about 150 f.

---

### Previews and stills
- Compositions are `dev-edu3-<id>` for: title, drill1, drill2, drill3, check, tech, end, body, cap, parts, gear, terrain, cones, cones-dirt, fig8, fig8-fix, brake, grip, trail.
- 49 stills (scale 0.5) are in `/home/user/exonxo/r4ge-code/out/dev/edu3/edu3-<id>-<frame>.png`. Key ones:
  - title-40, drill1-70, drill2-90, drill3-90, check-90, tech-70, end-14, end-140
  - body-100, body-135, cap-60, cap-110, cap-170, parts-40, gear-80, terrain-125
  - cones-170, cones-dirt-110, fig8-110, fig8-200, fig8-fix-125
  - brake-120, grip-95, grip-140, trail-200, trail-290
- Batch renderer (bundles once, takes `node out/dev/_edu3stills.mjs id:f,f …`): `/home/user/exonxo/r4ge-code/out/dev/_edu3stills.mjs`.