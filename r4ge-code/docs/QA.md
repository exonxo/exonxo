# QA: readcheck (automated visual gate)

`scripts/readcheck.mjs` is the R4GE Code's port of the explainer-video **readcheck** gate
(`doorlessai/explainer-video` → `core/render/readcheck.mjs`, `references/dual-aspect-qa.md`).
It renders sampled frames of a Remotion composition in headless Chromium, measures every
visible text box, and fails the frame on clipped, colliding or blank output. Run it before every
final render of an episode.

```bash
# whole episode, one sample every 15 frames (0.5 s) — ~5 min for Ep02 (4000 f) on 4 cores
node scripts/readcheck.mjs Ep02

# with annotated PNGs of every failing frame
node scripts/readcheck.mjs Ep02 --sheet

# specific frames / a range / different props
node scripts/readcheck.mjs Ep02 --frames 450,1020,1605
node scripts/readcheck.mjs Ep01 --range 0-900 --every 10
node scripts/readcheck.mjs Ep02 --props '{"captions":false}'
```

Exit code: `0` pass, `1` at least one failing frame (or any warning with `--strict`),
`2` the tool itself crashed (bundle / browser / composition not found).

Outputs (default `out/readcheck/<Id>.*`, change with `--out path.json`):

| file | content |
| --- | --- |
| `<Id>.json` | full report: composition, thresholds, `summary` counts, `findings` (grouped per element, with frame ranges), `staticStretches`, `frames[]` (per frame: gray std, diff to previous sample, issues) |
| `<Id>.txt` | the short human summary that is also printed |
| `<Id>-sheets/fNNNNN.png` | with `--sheet`: failing frames, failing boxes in solid red, warnings in dashed orange, the 9:16 safe zone in dashed cyan, excluded (decor) text in dashed gray. `--sheet all` writes every sampled frame (use it with `--frames` to eyeball a few) |

## Options

| flag | default | meaning |
| --- | --- | --- |
| `--every N` | 15 | sampling step in frames (the last frame is always added) |
| `--frames a,b,c` | | exact frames instead of a step |
| `--range a-b` | whole comp | limit the stepped sampling |
| `--props '<json>'` | `{}` | input props (merged over `defaultProps`, as with `remotion render --props`) |
| `--out file.json` | `out/readcheck/<Id>.json` | report path (sheets go next to it) |
| `--sheet [all]` | off | annotated PNGs |
| `--concurrency N` | min(4, cpus−1) | browser tabs rendering in parallel |
| `--scale S` | 0.5 | screenshot device scale (pixel checks + sheets); text is always measured in composition px |
| `--text-only` | off | skip screenshots: no blank / static checks (sheets still captured for failing frames). Barely faster — painting dominates either way |
| `--no-probe` | off | disable the motion probe (see below) |
| `--include-scenery` | off | also check text inside full-frame SVG illustrations |
| `--strict` | off | warnings (safe zone, static) also fail |
| `--dump-texts` | off | write every measured text box per frame into the JSON |
| `--rebundle` | off | ignore the bundle cache |
| `--browser-executable P` | `$R4GE_CHROME`, then Playwright's Chromium, then `/opt/pw-browsers/chromium_headless_shell-*` | Chromium to use |
| `--timing` | off | print where the time went |
| `--quiet` / `--verbose` | | no progress lines / stack traces on crash |

Requirements: Playwright (`require('playwright')`; in the cloud container it is installed
globally and found via `NODE_PATH`; locally `npm i -D playwright && npx playwright install chromium`).

## How it works

1. **Bundle once.** `@remotion/bundler`'s `bundle()` builds `src/index.ts` (+ `public/`) into
   `out/readcheck/.cache/bundle-<fingerprint>`. The fingerprint is a size+mtime walk of `src/`,
   `public/` and the config files, so unchanged sources reuse the bundle (first build ~20 s, a
   rebuild after an edit ~5 s). The two newest bundles are kept (~250 MB each, mostly the copied
   `public/`); delete `out/readcheck/.cache` to reclaim the space. A tiny static server (with HTTP
   Range) serves it.
2. **Drive the page like `@remotion/renderer` does** (`setPropsAndEnv` → `selectComposition` →
   `renderStill/renderFrames`, see `node_modules/@remotion/renderer/dist/{set-props-and-env,select-composition,render-still,seek-to-frame}.js`):
   an init script sets `remotion_inputProps`, `remotion_initialFrame`, … ; one page runs
   `remotion_setBundleMode({type:'evaluation'})` + `remotion_calculateComposition(id)` to resolve
   size, duration and props (incl. `calculateMetadata`); N worker pages then
   `remotion_setBundleMode({type:'composition', …})`, and per frame call
   `remotion_setFrame(f, id)`, wait for `remotion_renderReady` (i.e. every `delayRender()` is
   released, fonts included) and `document.fonts.ready`. `remotion_cancelledError` /
   `pageerror` become `error` findings.
3. **Measure text** (`scripts/readcheck/measure.mjs`, runs in the page):
   - every element with `data-rc="<id>"` → its border box, text = its `textContent`;
   - every other element that directly owns non-blank text nodes → the union of the text's
     `Range.getClientRects()` (one rect per line fragment; projected through all CSS
     transforms). The same holds for SVG `<text>`/`<tspan>` (so per-digit tspans of a speedo
     readout get their own boxes); if Chromium gives no range geometry, the element's own
     `getBoundingClientRect()` is used;
   - **ink box:** each line rect is shrunk vertically to the string's real glyph extent
     (canvas `measureText` actual vs font bounding box). Without this, caps display type with
     tight leading (`THE LATE / LATIF`, `SUNDAY / RIDE PLAN`) "overlaps" by 40–50 % although the
     glyphs never touch;
   - boxes are clipped by `overflow`-clipping ancestors *inside* the composition (the frame
     itself is not a clip, so text crossing the frame edge is still seen crossing it);
   - **invisible text is skipped:** `display:none`, `visibility:hidden`, effective opacity (product
     along the ancestor chain × the text colour's alpha) `< 0.45`, clipped away, or fully off-frame;
   - **occlusion:** a 3 × 3 grid inside each box is hit-tested with `elementsFromPoint` (with
     `pointer-events` forced on). If an opaque layer (solid background, opaque gradient, opaque SVG
     fill incl. all-opaque `url(#gradient)` paints, video/canvas/JPEG) is painted above the text at
     ≥ 2/3 of the points, the text is hidden behind it and excluded.
4. **Screenshot** (CDP `Page.captureScreenshot`, JPEG; Playwright's `page.screenshot()` restyles
   the page and costs ~2× more) → grayscale in a helper page (canvas decode, no native deps) →
   std on a ¼-size image, frame-to-frame mean abs diff on a 1/16-size grid.
5. **Motion probe:** a frame with an edge / overlap / safe-zone finding is re-measured 3 frames
   later. If the text is gone, or moved ≥ 12 px (overlap: the two boxes moved ≥ 12 px relative to
   each other, or the overlap drops under the limit), it is an enter/exit/pop animation, not a
   layout bug: the finding is downgraded to `info` ("IN MOTION") and does not fail the run.

Runtime is dominated by Chromium painting the frame (≈ 1.3 s per frame per tab for Ep02:
grain, blur and SVG filters), not by the measurement (≈ 0.1 s). Measured on the 4-core cloud
container, 3 tabs, `--every 15`: **Ep02** (4000 f → 268 samples) 4–5½ min, **Ep01** (1800 f →
121 samples) ~1 min, plus ~5 s to rebuild the bundle after a source edit (~20 s cold). Use
`--every 30` for a quick pass and `--frames` to re-check a fix.

## Checks

| check | severity | rule (1080 × 1920; the safe zone scales with the composition size) |
| --- | --- | --- |
| `edge` | **fail** | a text ink box closer than **14 px** to a frame edge, or crossing it (`crosses left/right/top/bottom` in the message) |
| `overlap` | **fail** | two text boxes intersect by more than **32 %** of the smaller box |
| `blank` | **fail** | screenshot grayscale std **< 4.5** (black / flat frame) |
| `error` | **fail** | page error, `cancelRender()`, or a frame that would not render |
| `safe` | warn | a text box outside the 9:16 safe zone **x 72–1008, y 140–1700** (Reels/Shorts UI chrome). Not reported again for a box that already failed `edge` |
| `static` | warn | consecutive samples whose mean abs grayscale difference is **< 1.2**, merged into stretches; only stretches of **≥ 1 s** are reported (shorter ones are listed in the JSON's `shortStatic`). The difference is taken on a 1/16-size grayscale grid so animated film grain does not mask a freeze-frame (at ¼ size the grain alone moves the diff to ~1.3). Intentional holds (freeze cards, title band, end card) show up here — check they are meant |
| `console` | warn | `console.error` output from the page while rendering that frame |
| in motion | info | an `edge`/`overlap`/`safe` finding the motion probe attributed to animation |

## Known exclusions (false-positive rules)

Every exclusion is visible: excluded boxes are counted per frame (`frames[].decor`,
`frames[].skipped`) and drawn dashed gray on sheets; `--dump-texts` lists them with the reason
in `decor`.

| rule | `decor` / where | why |
| --- | --- | --- |
| **Scenery text** | `scenery` | SVG `<text>` inside an `<svg>` that covers ≥ 95 % of the frame is part of a full-bleed illustration (shop signs, posters, road signs in `components/env`, `roadkit`). The virtual camera crops it at the frame edge on purpose and captions sit over it. Re-enable with `--include-scenery`. Overlay copy (HTML, or SVG in a smaller `<svg>` such as a HUD card) is always checked |
| **Micro text** | `micro` | rendered line box < 9 px (≈ 7.5 px type): sign texture, tiny print on props; unreadable by design |
| **Pattern walls** | `pattern` | the same string ≥ 6 times in one frame: decorative text walls / brand texture built from text. (The R4GE wordmark wall is a PNG mask, so it is not text at all) |
| **Hidden behind an opaque layer** | `occluded` | see "occlusion" above. Ep02 examples: f210 the reporting-time card still mounted under the red title band; f3450–3540 the dhaba menu under the ride-plan clipboard; f3810 the live dhaba scene under its own frozen copy behind the end card; signs behind props/bikes |
| **Invisible** | `skipped.invisible` | opacity < 0.45 along the chain, transparent text colour, `visibility:hidden`, `display:none`. Fading text below the threshold is not "on screen" yet |
| **Clipped / off-frame** | `skipped.clippedAway`, `skipped.offscreen` | text fully clipped by an `overflow` ancestor or entirely outside the frame (e.g. a card parked off-screen before it slides in) |
| **Stacked copies** | overlap only | the same string twice with IoU > 0.6 (outline / shadow / glow layers) is one visual |
| **Stamps** | overlap only | overlapping texts whose accumulated CSS rotation differs by ≥ 6° are a deliberate stamp / sticker slapped across copy (Ep02 `TERMINATED` over the MotoGP contract) — the explainer-video gate's `stamp` role |
| **Enter / exit motion** | severity `info` | motion probe, above |

Not covered: non-text graphics cut by the frame (e.g. an SVG-drawn clock), text drawn into
images/canvas, contrast/legibility, and `<OffthreadVideo>` (no proxy server is started; the
episodes do not use it).

## Self-test

`node scripts/readcheck/selftest.mjs` (≈ 2 s, no bundle) renders a synthetic 1080 × 1920
fixture with one case per rule (edge, safe zone, overlap, rotated text projected across an
edge, opacity, occlusion, tight caps leading, stamp, `data-rc-allow-overlap`, overflow clip,
text wall, scenery SVG, `data-rc`) and asserts the findings. Run it after touching
`scripts/readcheck/`.

## Opting elements in / out (for authors)

Attributes the gate understands — put them on the element (or an ancestor):

| attribute | effect |
| --- | --- |
| `data-rc="caption-main"` | measure this element as one box (border box) under that id; its inner text nodes are not measured separately. Use for chips/badges whose padding must also clear the edge, and for stable ids in reports |
| `data-rc-allow-overlap` | never report overlaps involving this text (intentional layered type, stickers that are not rotated) |
| `data-rc-allow-edge` | never report edge / safe-zone findings for this text (deliberately bled type) |
| `data-rc-ignore` | skip the subtree entirely (decorative text walls, textures made of text) |

## Files

| file | role |
| --- | --- |
| `scripts/readcheck.mjs` | CLI: args, page driving, workers, motion probe, report + sheets |
| `scripts/readcheck/measure.mjs` | in-page text measurement (ink boxes, opacity, clip, rotation, occlusion) |
| `scripts/readcheck/checks.mjs` | thresholds (`DEFAULTS`), exclusion rules (`classify`), checks, motion probe |
| `scripts/readcheck/analyze.mjs` | in-browser pixel stats (std, coarse diff) and sheet drawing |
| `scripts/readcheck/infra.mjs` | bundle cache, static server, Chromium launch, props serialisation |
| `scripts/readcheck/selftest.mjs` | synthetic fixture test |

## Thresholds

All constants live in `scripts/readcheck/checks.mjs` (`DEFAULTS`) and are echoed in each
report's `thresholds`. The edge / overlap / blank / static values are the explainer-video gate's;
the safe zone is its 9:16 zone (`dual-aspect-qa.md`).
