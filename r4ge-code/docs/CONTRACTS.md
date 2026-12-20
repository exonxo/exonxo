# The R4GE Code — build contracts (read fully before writing code)

Project: `/home/user/exonxo/r4ge-code` (Remotion 4.0.550, React 19, TypeScript). 1080×1920, 30 fps.
Episode 01 "Bro Thinks He's the Main Character", ~52 s. Original brief: `docs/BRIEF.md`.

## 0. Ground rules for every workstream

- **Own only your files** (listed in §6). Never edit another workstream's files, `src/Root.tsx`,
  `src/brand/*`, `src/components/fx/SvgDefs.tsx`, `src/components/characters/looks.ts`,
  `src/episodes/**`. If you need something from them, note it in your final report.
- Import shared values from `src/brand/tokens.ts` (`COLORS`, `FONTS`, `SAFE`, `VIDEO`), animation
  helpers from `src/lib/anim.ts` (`ramp`, `EASE`, `pop`, `shake`, `hitStop`, `noise1`, `hash`)
  and `src/lib/time.ts` (`sec`).
- **Deterministic**: no `Math.random()`, no `Date`, no CSS animations/transitions. Everything is a
  pure function of the `frame` prop / `useCurrentFrame()`. Use `hash()`/`noise1()` for randomness.
- **The R4GE logo is always the supplied PNG** (`public/brand/r4ge-logo-{white,red,black}.png`,
  `r4ge-sticker.png`) via `<Img src={staticFile(...)}/>`. NEVER typeset "R4GE" in a font as a logo.
- No third-party brand marks on screen: no TVS / MT Helmets / Yamaha / Dorna / MotoGP logos, no
  real race-series graphics, no movie title lockups. Bikes and helmets are drawn so riders recognise
  the type (e.g. Ronin silhouette), but badge areas stay blank or carry "R4GE"/fictional marks.
- Safety: every rider ALWAYS in full gear (full-face helmet, armoured jacket, gloves, riding pants,
  boots). No collisions, no wheelies/stunts on public roads, no depiction that makes recklessness
  look cool. Traffic in India keeps LEFT.
- Verify visually: register previews in your `src/dev/<stream>.preview.tsx` (it is already
  imported by Root; ids become `dev-<stream>-<id>`), then render stills and LOOK at them with the
  Read tool:
  ```bash
  cd /home/user/exonxo/r4ge-code
  export R4GE_CHROME=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
  npx remotion still dev-vehicles-side out/dev/vehicles-side.png --frame=10 --scale=0.5
  ```
  Use `--scale=0.5` for checks you look at. Iterate until it is genuinely good. Type-check with
  `npx tsc --noEmit -p .` (ignore errors in files you do not own; fix all errors in yours).
- Do NOT run `npm install` for new packages without a strong reason (say why in the report).
  Do NOT commit or push; the lead integrates and commits.

## 1. Art direction: "Ink & halftone comic" (user-approved)

Premium animated graphic novel × motorsport branding × game HUD × meme editing.

- **Ink line**: outline colour `COLORS.ink` (#0D0D0D). In cm-unit vehicle/character art the outer
  contour stroke is **1.6 units**, inner detail lines **0.9 units**, `strokeLinejoin="round"`,
  `strokeLinecap="round"`. (At typical scene scale 3.5 px/cm that is ~5.6 px / ~3 px.)
- **Flat fills + one shadow tone**. Shadow = a darker flat tone of the fill PLUS halftone dots
  overlay (`fill="url(#ht-ink)"` for cm-unit art; `#ht-ink-lg` / `#ht-white-lg` / `#ht-red-lg` /
  `#ht-green-lg` for px-scale full-frame art). Light comes from upper-front-right (key) with a thin
  off-white rim highlight on the top/front edges of glossy parts.
- **Palette discipline**: environments are neutral (paper `#EDE7DC`, `paperShade #D9D0C1`,
  asphalt `#3A3A3C`, greys, ink). The ONLY saturated hues are R4GE red `#FF3B2A`, Bro's electric
  blue `#2E6BFF` (+ light/dark), positive green `#35D07F` (HUD/aura only), hi-vis yellow on side
  characters' panels, and warm accents allowed ONLY in the dhaba (chai, paratha, tin sign) and
  in the two fantasy sequences. Dark/HUD/title moments sit on `COLORS.bg` #0D0D0D.
- Texture: subtle film grain and halftone, speed lines, hand-drawn comic accents (sweat drops,
  "!!", action marks, impact stars) where they help a joke. Restraint over clutter.
- Typography: headlines `FONTS.headline` with `fontStretch: FONTS.headlineStretch`, weight 900,
  uppercase, tight tracking (−0.01em). Subtitles `FONTS.body` (Inter) 800/900. HUD `FONTS.mono`.
- Safe area (Reels/Shorts UI): keep critical text inside `SAFE` = top 250, bottom 420, left 70,
  right 160 px. Captions live in the band y≈1180–1480.

## 2. Coordinate conventions

### Side view (vehicles + seated riders) — centimetre units
- Facing **RIGHT** (+x = forward). Ground at **y = 0**, up is **negative y**.
- Origin (0,0) = ground point directly under the **rear axle**.
- Components return an SVG `<g>` (never a full `<svg>`), so scenes compose many in one SVG and
  scale with `transform="translate(x y) scale(s)"`. Typical scale 3–6 px/cm.

### Front view (standing characters) — centimetre units
- Origin (0,0) = ground point between the feet, up is negative y. Rider ~178 cm tall
  (helmet top ≈ y −180). Returns `<g>`.

### Top-down (diagrams) — centimetre units
- Bike centre at (0,0), facing **UP** (−y). Returns `<g>`.

## 3. Characters (looks are fixed in `src/components/characters/looks.ts`)

- **CAPTAIN** (host, mentor). Rides a **black TVS-Ronin-225-style neo-retro roadster with a
  high-fender mod** (variant `'ronin'`). Gloss RED full-face street helmet (shell uses gradient
  `url(#helmet-red)`), black chin-bar/vents, dark smoked visor `url(#visor-dark)` with one
  off-white reflection streak. Black jacket with red shoulder/arm panels and a small "R4GE" chest
  patch (tiny text is fine here — it is a patch, not the logo). Black gloves with red knuckles,
  dark riding pants, black boots. Posture confident, relaxed. Emotes ONLY via helmet tilt,
  shoulder shrug, hand gestures, posture, deliberate pauses. **Helmet never comes off.**
- **BRO** (overconfident, enthusiastic, not a villain). **Electric-blue faired sportbike**
  (variant `'sport'`, race number "07", white livery stripes). White helmet with blue graphic
  stripe, **iridescent mirror visor** `url(#visor-bro)` ("main character" energy). Electric-blue
  jacket with white shoulder/arm panels. White boots/gloves with blue accents. Sits more tucked.
- **RIDER_ADV** — adventure bike (`'adventure'`), grey peaked ADV helmet, olive jacket, hi-vis panels.
- **RIDER_TOUR** — tourer (`'tourer'`), white helmet, charcoal jacket, hi-vis panels.

## 4. Component APIs (implement exactly; extra optional props are fine)

```ts
// ---- characters stream ----------------------------------------------------
// src/components/characters/RiderSide.tsx
export type SidePose = { // all cm, same space as the bike (rear-axle origin)
  hip: [number, number]; shoulder: [number, number]; head: [number, number];
  elbow: [number, number]; hand: [number, number]; knee: [number, number]; foot: [number, number];
};
export const RiderSide: React.FC<{
  look: RiderLook; pose: SidePose; frame: number;
  headTilt?: number;      // deg, + = nod down/forward
  part?: 'all' | 'far' | 'body' | 'near'; // draw-order split: far arm | torso+head | near leg+arm
  helmetScale?: number;   // default 1 (helmet ~30 cm long)
}>;
// src/components/characters/RiderFront.tsx  (standing, front view, cm, origin between feet)
export type ArmPose = 'idle' | 'crossed' | 'point' | 'tap' | 'thumbsUp' | 'shrug' | 'facepalm' | 'handsOnHips' | 'wave';
export const RiderFront: React.FC<{
  look: RiderLook; frame: number; pose: ArmPose;
  poseFrom?: ArmPose; poseMix?: number; // 0..1 blend from poseFrom -> pose (for transitions)
  headTilt?: number;  // deg, + = tilt toward viewer's right
  headTurn?: number;  // -1..1 fake turn (visor shifts)
  shrug?: number;     // 0..1 shoulders up
  breathe?: boolean;  // default true, subtle
  lighting?: 'day' | 'rim-red'; // 'rim-red' = dark scene with red rim light (Scene 6)
}>;
// src/components/characters/CaptainReaction.tsx  (full-frame AbsoluteFill)
// Captain bust staring at camera: slow push-in, subtle helmet tilt at tiltAt, awkward silence.
export const CaptainReaction: React.FC<{frame: number; duration: number; tiltAt?: number; background?: 'dark' | 'paper'; caption?: string}>;

// ---- vehicles stream ------------------------------------------------------
// src/components/moto/Motorcycle.tsx
export type BikeVariant = 'ronin' | 'sport' | 'adventure' | 'tourer';
export const BIKE: Record<BikeVariant, {
  wheelbase: number; frontR: number; rearR: number; length: number; // cm
  pose: SidePose;            // seated rider anchors for this bike
  helmet: [number, number];  // = pose.head (for BroCam zoom targeting)
  color: string;             // primary paint
}>;
export const Motorcycle: React.FC<{variant: BikeVariant; frame: number; speed?: number /*km/h*/;
  indicator?: 'left' | 'right' | null; headlight?: boolean; brakeLight?: boolean; motionBlur?: boolean}>;
// Bike + rider in correct draw order (far arm, bike, body, near leg+arm), suspension bob, wheel spin.
export const MotoRider: React.FC<{variant: BikeVariant; look: RiderLook | null; frame: number;
  speed?: number; headTilt?: number; indicator?: 'left' | 'right' | null; motionBlur?: boolean;
  lean?: number /* deg, rotate about ground contact, small */}>;
// src/components/moto/MotoTopDown.tsx  (cm, centre origin, facing up)
export const MotoTopDown: React.FC<{variant: BikeVariant; look: RiderLook | null; frame: number;
  indicator?: 'left' | 'right' | null; brakeLight?: boolean}>;

// ---- env stream (full-frame AbsoluteFill unless noted) ---------------------
// src/components/env/HighwaySide.tsx  — NH-style Indian highway, side view, parallax.
export const HIGHWAY: {groundY: number; laneY: {near: number; far: number}; pxPerCm: number};
export const HighwaySide: React.FC<{frame: number; scroll: number /* px travelled, drives parallax */;
  time?: 'morning' | 'golden'; children?: React.ReactNode /* rendered inside the scene <svg> between road and foreground layers */}>;
// src/components/env/TopDownRoad.tsx — 2-lane Indian highway from above, traffic keeps LEFT.
export const TOPDOWN: {pxPerCm: number; roadCenterX: number; ourLane: {left: number; right: number}; oncomingLane: {left: number; right: number}};
export const TopDownRoad: React.FC<{frame: number; scroll: number; time?: 'day' | 'golden'; curve?: number /* -1..1 gentle bend */; showOncomingTruck?: boolean; children?: React.ReactNode}>;
// src/components/env/Dhaba.tsx — roadside dhaba set. Slots for parked bikes/characters via children.
export const DHABA: {groundY: number; pxPerCm: number};
export const Dhaba: React.FC<{frame: number; variant?: 'reality' | 'regroup'; children?: React.ReactNode; foreground?: boolean /* chai + paratha table close-up layer */}>;
// src/components/env/RaceFantasy.tsx — fictional "BRO GRAND PRIX" night circuit: spotlights, crowd, confetti.
export const RaceFantasy: React.FC<{frame: number; children?: React.ReactNode}>;
// src/components/env/ActionFantasy.tsx — content for the thought bubble: explosion, fictional
// title card "FULL THROTTLE 11: PARATHA PROTOCOL", lens flares. Renders into a given box.
export const ActionFantasy: React.FC<{frame: number; width: number; height: number; children?: React.ReactNode}>;
// src/components/env/GhatRoad.tsx — golden-hour mountain/ghat road for Scene 5 cinematic side shot.
export const GhatRoad: React.FC<{frame: number; scroll: number; children?: React.ReactNode}>;
export const GHAT: {groundY: number; pxPerCm: number};
// src/components/env/SignatureStage.tsx — Scene 6 dark stage with red rim light, haze, floor reflection.
export const SignatureStage: React.FC<{frame: number; children?: React.ReactNode}>;

// ---- hud stream ----------------------------------------------------------
// src/components/hud/AuraCounter.tsx
export const AuraCounter: React.FC<{frame: number /* local, 0 = hit */; delta: -1000 | 1000;
  from?: number /* bar 0..1 */; to?: number; x?: number; y?: number}>;
//  -1000: red damage flash + number punch (scale 1.45→1, floats up), bar drains fast, uses hitStop look.
//  +1000: green fill, "ACHIEVEMENT UNLOCKED"-style chip, sparkle.
// src/components/hud/BroCam.tsx  (full-frame overlay; scene supplies the frozen art as children)
export const BroCam: React.FC<{frame: number /* local, 0 = freeze */; target: {x: number; y: number} /* px, helmet in frame */;
  zoomTo?: number /* default 2.6 */; label?: string /* default "BRO CAM" */; children: React.ReactNode}>;
//  freeze → 1-frame shutter flash → crash zoom toward target → red tracking rectangle locks on with
//  corner brackets, "● REC BRO CAM" label, mono readouts (EGO: 9000, BRAIN: LOADING…), desaturate bg.
// src/components/hud/KineticCaptions.tsx
export type CaptionWord = {text: string; start: number; end: number; highlight?: boolean}; // frames, global
export const KineticCaptions: React.FC<{frame: number; words: CaptionWord[]; y?: number}>;
//  max 2 lines, Inter 900, white w/ soft dark shadow, highlight words in R4GE red, per-word pop-in
//  (subtle, no continuous bouncing), lines grouped into phrases ≤ ~22 chars/line, safe-area aware.
// src/components/hud/Label.tsx — chips: <HudLabel kind="expectation" | "reality" | "info" | "good" | "bad" text=... frame=.../>
// src/components/hud/ThoughtBubble.tsx — comic thought bubble w/ trail dots; props {frame, x, y, w, h, popAt?: number, children}
// src/components/hud/RouteMap.tsx — mono HUD route card: route line, group dot, "REGROUP @ KM 42 DHABA" pin, Bro dot moving at normal pace.
// src/components/hud/Headline.tsx — slam headline lockup: {frame, lines: string[], highlight?: number[], y?} (Horizon/Archivo, impact entrance)
// src/components/fx/Grain.tsx (film grain overlay), SpeedLines.tsx (radial + horizontal),
//   Vignette.tsx, ImpactFrame.tsx (3-frame negative/invert flash + radial lines; use ≤3× per film),
//   ComicAccents.tsx (sweat drop, "!!", "?", action marks, sparkle).
// src/components/hud/CinematicTransition.tsx — {frame, type: 'whip' | 'ink-wipe' | 'flash' | 'glitch', duration}
// src/components/hud/R4GEOutro.tsx — full-frame outro: kinetic "SEND THIS TO THAT ONE GUY / IN YOUR
//   RIDING GROUP." then logo reveal (PNG), "THE R4GE CODE", "We grow together, RAGE together." Hold logo ≥ 1 s.
// src/components/hud/EpisodeCard.tsx — small series tag "THE R4GE CODE · EP 01".

// ---- audio stream --------------------------------------------------------
// src/audio/AudioManager.tsx
export type SfxCue = {at: number /* frame where the SOUND PEAK should land */; src: string /* public path */; volume?: number; duration?: number};
export type MusicCue = {from: number; to: number; src: string; volume: number; fadeIn?: number; fadeOut?: number; offset?: number /* frames into file */};
export type VoCue = {id: string; from: number; src: string; durationInFrames: number};
export const AudioManager: React.FC<{sfx: SfxCue[]; music: MusicCue[]; vo: VoCue[]; bgm?: boolean}>;
//  - places each sfx so its *peak* lands on `at` (peak offsets from public/audio/sfx/manifest.json)
//    minus OUTPUT_AUDIO_OFFSET_F (measure after first render; default 0, documented)
//  - ducks music under VO (smooth ~6-frame ramps, duck to ~30%)
//  - `bgm=false` renders the no-music version with identical SFX/VO
```

## 5. Episode 01 timing (lead owns `src/episodes/ep01/*`; VO script in `vo-script.json`)

| Scene | Seconds | Beat |
|---|---|---|
| 1 Hook | 0–5 | Highway group ride; Bro twitches to rush; FREEZE → BRO CAM; headline "BRO THINKS HE'S THE MAIN CHARACTER" |
| 2 Expectation vs reality | 5–12 | Bro Grand Prix fantasy → record scratch → dhaba (chai, parathas, parked bikes), Captain stares. "Relax, Valentino." |
| 3 Personal space | 12–22 | Tailgating side view → top-down red reaction zone, BRO CAM, −1000 AURA → Captain stare → Bro backs off, 2-second gap green, +1000 AURA |
| 4 Fast & Furious | 22–31 | Bro lost; thought bubble action fantasy; Captain taps → pop; route map + regroup at planned stop. "DON'T CHASE. REGROUP SAFELY." |
| 5 Real aura farming | 31–41 | Cinematic: top-down staggered formation (golden), then ghat-road side shot; green aura tags. "REAL AURA FARMING." |
| 6 Signature | 41–46 | Dark stage, red rim, push to Captain helmet. "DISCIPLINE OVER EGO." |
| 7 Outro | 46–52 | Kinetic "SEND THIS…", logo reveal, "THE R4GE CODE", "We grow together, RAGE together." |

## 6. File ownership

| Stream | Owns |
|---|---|
| characters | `src/components/characters/RiderSide.tsx`, `RiderFront.tsx`, `CaptainReaction.tsx`, `src/components/characters/parts/**`, `src/dev/characters.preview.tsx` |
| vehicles | `src/components/moto/**`, `src/dev/vehicles.preview.tsx` |
| env | `src/components/env/**`, `src/dev/env.preview.tsx` |
| hud | `src/components/hud/**`, `src/components/fx/**` EXCEPT `SvgDefs.tsx`, `src/dev/hud.preview.tsx` |
| audio | `scripts/gen_audio.py`, `scripts/gen_vo.py`, `scripts/align_vo.py`, `scripts/make-subs.mjs`, `src/audio/**`, `public/audio/**`, `docs/AUDIO.md`, `src/dev/audio.preview.tsx` |
| lead | everything else (Root, episodes, brand, lib, looks, SvgDefs, README, template, renders) |

## 7. Safety reference (MSF group riding, adapted to India's LEFT-hand traffic)

- Staggered formation on straights: leader in the **right third** of our lane (toward the centre
  line — the mirror of MSF's US guidance), next rider in the left third, alternating. **~1 second**
  to the diagonal rider, **≥2 seconds** to the rider directly ahead in the same track.
- Single file on curves, poor surfaces, poor visibility, entering/leaving highways.
- Predictable: signal early, hold lane position, no sudden moves, check mirrors.
- Don't chase if separated: ride your own ride to the **pre-planned stop**; regroup off the road.
- Pre-ride briefing, a lead and a sweep rider, full protective gear for everyone.
