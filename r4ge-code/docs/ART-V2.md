# Art direction v2: "premium, mature" (client note, Ep01 review)

Client feedback on v1 styleframes: "The art style feels a little cartoonish, make it feel premium."
v1 was ink & halftone comic on cream paper. v2 keeps the same drawings and layouts and changes the *rendering*.

## Already done globally (lead)
- Halftone dot patterns (`ht-*` in SvgDefs) now render as smooth flat tone. Don't re-add dots.
- Line weights: characters/bikes contour 1.6 → 0.95, detail 0.9 → 0.5.
- Comic accents (!!, ?, sweat drops, puffs) and ink splat bursts are disabled.
- Text uses soft shadows, not comic outlines.
- Episode grade on scenes 1–6: CSS `filter: contrast(1.06) saturate(1.04)` + vignette 0.42, grain 0.025.
  Your art is seen THROUGH this grade, so check stills of the Ep01 composition, not only dev previews.
- Captain: all-black jacket, full-black Ronin (no gold forks, no red stripes). Helmet stays gloss red.

## Environment rules (v2.1, after client's second note)
Client, verbatim intent: "The road scene can improve, not liking the vintage vibe going on there and the sky can be blue with better views."
and: "Change the dhaba name to Aazad Hind Dhaba, a good restaurant; behind it there is a petrol pump."

So: **crisp, modern, clear Sunday morning**: NOT sepia/cream paper, NOT vintage, NOT dark blue hour.

1. **Clear blue sky**: gradient zenith `#2F6FD0` → mid `#5C9BE6` → horizon `#BFDDF5` (slight haze). At most a few soft, thin, non-outlined clouds (cirrus/cumulus wisps, no comic puffs). Sun: soft bright glow, no line-art rays.
2. **Better views**: real Indian highway scenery with depth: layered blue-green hills/Western-Ghats style ridges in the distance (atmospheric perspective: farther = lighter + bluer, NO outlines), green fields, a few realistic trees (neem/eucalyptus silhouettes with irregular canopies, not puffy blobs), electric pylons/poles. Lush, premium travel-film look.
3. **Depth by value, not outlines**: far/mid elements have no ink outline. Only foreground props keep a thin line (≤ 60% of v1 width).
4. **Modern road**: fresh dark asphalt `#2C2E33`, crisp white edge lines `#F2F2F0`, yellow centre line `#E6B620`, clean metal crash barrier, reflective road studs. Nothing faded or dusty-sepia.
5. **Palette**: saturated but natural. Greens `#4E8A3E` / `#2F5E2E` / shade `#24452A`; distant hills `#7FA6C8` → `#5D86A8`; earth `#B48A5A`. No cream `#EDE7DC` paper backgrounds anywhere.
6. **Light**: bright morning key from upper right, soft cast shadows on the road, subtle cool sky fill. Black-clad Captain and black Ronin must still separate from the background (lighter sky/road behind them, rim light).
7. **Aazad Hind Dhaba** (fictionalised, our spelling "AAZAD HIND DHABA"): a *good*, modern highway family restaurant, not a shack. Reference archetype: Bengal/North-India highway dhaba chains (e.g. the Azad Hind Dhaba outlets on the Mumbai–Kolkata highway sit beside a fuel station). Clean single/double-storey building, big rooftop name board (lit letters), glass frontage, tiled forecourt, potted plants, outdoor seating under a canopy, a chai counter/tandoor still visible. **Behind/beside it: a petrol pump**: canopy on columns, 2–3 dispensers, a price totem. Use a NEUTRAL, invented fuel brand (no BPCL/HP/IOCL/Shell logos or colour schemes). No real logos anywhere.
8. **Golden hour (S5 ghat / top-down golden)**: vivid warm sunrise, clean and luminous, not sepia; blue sky up top fading to warm at the horizon.
9. **Keep**: every exported constant (`HIGHWAY`, `TOPDOWN`, `DHABA`, `GHAT`, `RACE`, `STAGE`, anchors), component props and their meaning, layout/ground lines, scrolling behaviour, sign legibility. Prop values like `time="morning"` / `time="day"` keep their names (repaint what they look like). Don't change scene files, characters, bikes, HUD or brand files.
10. Never typeset "R4GE" anywhere.
