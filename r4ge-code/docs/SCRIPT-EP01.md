# The R4GE Code: Ep01 "How to Actually Ride in a Group": VO script (v2, edit me)

Voice: Sarvam bulbul:v3 "Aditya", en-IN, temperature 0.7, one take per scene. Sarvam exposes only `pace` and
`temperature` (no emotion/emphasis controls), so delivery energy comes from picking the best of several takes per
line (`gen_vo.py --takes`), never from time-stretching. 60.0 s total, 55.5 s of speech. The v1 script is in
`SCRIPT-EP01-v1.md` (composition `Ep01V1`).

**How to edit:** change `text` in `src/episodes/ep01/vo-script.json` (or the Line column here and tell me), then
`python3 scripts/gen_vo.py ep01 --takes 2 --paces 1.1,1.2,1.3 --target-wpm 160` and `python3 scripts/align_vo.py ep01`.
Scene lengths and every visual hit are derived from the word timings, so most edits re-time themselves.

| Scene | Starts | Length | Pace / wpm | On screen | Line | Red | Green |
|---|---|---|---|---|---|---|---|
| e1_s1_hook | 0.27 s | 5.92 s | 1.1 / 162 | **1 Hook.** Side view: Bro tailgating; freeze, BRO CAM "GAP AHEAD 0.4 s / NEEDED 2 s+"; title GROUP RIDING 101 | First group ride? Here's how to ride together without becoming that one guy everyone complains about. | THAT, ONE, GUY |  |
| e1_s2_crew | 6.57 s | 6.33 s | 1.1 / 161 | **2 Ride plan.** Briefing at Aazad Hind Dhaba: CAPTAIN / SWEEP RIDER tags, ride order; route map START, FUEL STOP, REGROUP POINT; 2×2 checklist | First, know your captain, your sweep rider, your route and your regroup points. That's your ride plan. | CAPTAIN,, SWEEP, RIDER,, REGROUP |  |
| e1_s3_pace | 13.27 s | 7.05 s | 1.1 / 153 | **3 Pace.** Bro over the limit eases to the group pace; open highway (80) → village road (40) → low visibility. Speedo tagged ILLUSTRATIVE EXAMPLE; MATCH THE PACE TO list | Keep a steady, legal pace that everyone can comfortably follow. It's a breakfast ride, not a qualifying lap. | STEADY,, PACE | LEGAL |
| e1_s4_stagger | 20.67 s | 7.89 s | 1.2 / 160 | **4 Staggered.** Top-down formation in one lane, leader right third; 1s+ OFFSET / 2s+ SAME TRACK with a roadside marker + stopwatch; NEVER SIDE BY SIDE | Clear, straight road? Ride staggered. Alternate positions. At least one second between offset riders, two between riders in the same track. | STAGGERED. | 1, SECOND, 2 |
| e1_s5_single | 29.07 s | 7.62 s | 1.2 / 165 | **5 Single file.** Bend / narrow / rough / poor-visibility icons; riders drop back first, then move into line; 2 SECONDS MINIMUM → MORE SPACE | Bends, narrow roads or poor visibility? Switch to single file. Keep at least two seconds, and increase the gap when needed. | SINGLE, FILE. | 2, SECONDS, |
| e1_s6_signals | 37.07 s | 7.94 s | 1.2 / 159 | **6 Hand signals.** Captain from behind (rear ¾), left arm; cards 1 SINGLE FILE, 2 STAGGERED, 3 SLOW DOWN, 4 STOP (crew fist-up L); note "Our crew's signals. Agree on yours…" | Learn these four signals. One finger up, single file. Two fingers, staggered. Palm down, slow down. Closed fist, arm up, stop. | SINGLE, FILE., STAGGERED., SLOW, DOWN., STOP. |  |
| e1_s7_regroup | 45.37 s | 6.58 s | 1.0 / 164 | **7 Don't chase.** Bro alone → ride-plan map, YOU · OWN PACE → crew waiting in the bay after the toll plaza; REGROUP SAFELY; +1000 AURA once | Lost the group? Don't chase. Ride at your own pace and meet everyone at the planned regroup point. | DON'T, CHASE. | REGROUP, POINT. |
| e1_s8_outro | 52.37 s | 6.06 s | 0.9 / 168 | **8 Outro.** BRO CAM callback; SEND THIS TO THAT ONE GUY.; THE R4GE CODE logo, @r4ge.crew, tagline | That's group riding. Now send this to that one guy who disappears after the first toll plaza. | THAT, ONE, GUY |  |

## Safety sources

- MSF *Group Riding* guidance: staggered formation with at least 1 s to the offset rider and 2 s to the rider in the same track, single file in bends / poor visibility / narrow roads, leader in the third of the lane nearest the centre line; hand signals with the left arm (single file, staggered, slow down).
- STOP is the R4GE crew's own signal (closed fist, arm up in an L), not MSF's arm-down stop; the scene says so on screen.
- Adapted for left-hand traffic (India): the leader rides the RIGHT third of the lane (towards the centre line).
- All speeds on screen are tagged ILLUSTRATIVE EXAMPLE; the rule is "match the pace to the speed limit, road conditions and rider ability".

## Word timings (absolute, seconds from the start of the video)

Source of truth: `src/episodes/ep01/vo-timings.json` (per-line, relative) + `vo-placement.json` (line start frame). Also exported as `docs/WORD-TIMINGS-EP01.csv`.

**e1_s1_hook**: FIRST@0.36 GROUP@0.73 RIDE?@1.03 HERE'S@1.53 HOW@1.80 TO@2.00 RIDE@2.18 TOGETHER@2.49 WITHOUT@3.25 BECOMING@3.63 THAT@4.08 ONE@4.32 GUY@4.58 EVERYONE@4.96 COMPLAINS@5.37 ABOUT.@5.84

**e1_s2_crew**: FIRST,@6.64 KNOW@7.24 YOUR@7.51 CAPTAIN,@7.93 YOUR@8.24 SWEEP@8.24 RIDER,@8.65 YOUR@9.40 ROUTE@9.51 AND@10.17 YOUR@10.25 REGROUP@10.47 POINTS.@10.95 THAT'S@11.79 YOUR@12.06 RIDE@12.30 PLAN.@12.54

**e1_s3_pace**: KEEP@13.30 A@13.55 STEADY,@13.75 LEGAL@14.57 PACE@15.14 THAT@15.78 EVERYONE@16.12 CAN@16.57 COMFORTABLY@16.89 FOLLOW.@17.35 IT'S@17.97 A@18.08 BREAKFAST@18.16 RIDE,@18.50 NOT@19.21 A@19.40 QUALIFYING@19.56 LAP.@20.05

**e1_s4_stagger**: CLEAR,@20.71 STRAIGHT@20.96 ROAD?@21.41 RIDE@22.01 STAGGERED.@22.25 ALTERNATE@23.18 POSITIONS.@23.53 AT@24.41 LEAST@24.49 1@24.72 SECOND@24.91 BETWEEN@25.27 OFFSET@25.69 RIDERS,@26.07 2@26.80 BETWEEN@27.01 RIDERS@27.43 IN@27.79 THE@27.91 SAME@28.09 TRACK.@28.21

**e1_s5_single**: BENDS,@29.08 NARROW@29.80 ROADS@30.05 OR@30.90 POOR@30.97 VISIBILITY?@31.28 SWITCH@32.03 TO@32.11 SINGLE@32.24 FILE.@32.60 KEEP@33.29 AT@33.48 LEAST@33.60 2@33.97 SECONDS,@34.05 AND@34.28 INCREASE@34.94 THE@35.35 GAP@35.65 WHEN@36.09 NEEDED.@36.28

**e1_s6_signals**: LEARN@37.09 THESE@37.30 FOUR@37.60 SIGNALS.@37.84 ONE@38.47 FINGER@38.57 UP,@38.93 SINGLE@39.45 FILE.@39.62 TWO@40.32 FINGERS,@40.52 STAGGERED.@41.17 PALM@41.94 DOWN,@42.08 SLOW@42.60 DOWN.@42.75 CLOSED@43.29 FIST,@43.47 ARM@44.11 UP,@44.23 STOP.@44.68

**e1_s7_regroup**: LOST@45.42 THE@45.63 GROUP?@45.81 DON'T@46.34 CHASE.@46.78 RIDE@47.54 AT@47.62 YOUR@47.63 OWN@47.85 PACE@48.03 AND@48.30 MEET@49.26 EVERYONE@49.75 AT@50.27 THE@50.52 PLANNED@50.70 REGROUP@51.12 POINT.@51.61

**e1_s8_outro**: THAT'S@52.38 GROUP@52.78 RIDING.@53.08 NOW@54.09 SEND@54.35 THIS@54.65 TO@54.89 THAT@55.05 ONE@55.29 GUY@55.62 WHO@55.94 DISAPPEARS@56.18 AFTER@56.66 THE@57.12 FIRST@57.31 TOLL@57.71 PLAZA.@58.01

