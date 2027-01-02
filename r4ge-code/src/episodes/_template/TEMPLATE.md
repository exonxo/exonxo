# Episode template (The R4GE Code)

Copy this folder to `src/episodes/epXX/`, then work top to bottom. Preview it any time as the
`EpTemplate` composition in Remotion Studio.

1. **Script** – `vo-script.json`: 8–15 short lines; `caption` is the uppercase on-screen text,
   `highlight` lists caption tokens (with punctuation) that turn red. ONE safe behaviour per episode.
2. **Voice** – `python3 scripts/gen_vo.py epXX` (Sarvam, speaker `aditya`, pace 0.95; cached, so
   re-runs are free), then `python3 scripts/align_vo.py epXX` → real `vo-timings.json`.
3. **Timeline** – fit `SCENES` to the real durations, set `VO_PLACEMENT_SEC`. Title on screen by 1 s.
4. **Scenes** – build from the shared kit: `components/env` (HighwaySide, TopDownRoad, Dhaba,
   GhatRoad…), `components/moto` (ronin, sport + crew bikes himalayan, ktm390adv, classic,
   xtreme125, speed400), `components/characters` (RiderSide/RiderFront/CaptainReaction + looks.ts),
   `components/hud` (AuraCounter, BroCam, Headline, HudLabel, RouteMap, R4GEOutro).
   Every beat is a named constant exported from the scene file.
5. **Sound** – `sound.ts`: pin every SFX to a beat with `sfx(name, at(scene, beat), vol)`; music
   ducks under VO automatically; leave silence where the joke needs it.
6. **Captions + subtitles** – copy `ep01/captions.ts`; write `vo-placement.json` and run
   `node scripts/make-subs.mjs epXX`.
7. **Register** the composition in `src/Root.tsx`, check stills (`node scripts/stills.mjs <Comp> name:frame …`),
   then render.

Rules that bind every episode: Captain's helmet never comes off; full gear on everyone; no crashes;
MSF group riding adapted to India's left-hand traffic (leader in the right third, 1 s diagonal,
≥ 2 s same track, single file in real corners, regroup at a planned stop); R4GE is ALWAYS the
supplied PNG, never typeset; keep critical text inside the IG safe area (top 250, bottom 420,
left 70, right 160).
