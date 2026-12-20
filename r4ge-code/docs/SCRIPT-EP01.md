# The R4GE Code: Ep01 "How to Actually Ride in a Group": VO script (v2, edit me)

Voice: Sarvam bulbul:v3 "Aditya", en-IN, temperature 0.7, one take per scene. Sarvam exposes only `pace` and
`temperature` (no emotion/emphasis controls), so delivery energy comes from picking the best of several takes per
line (`gen_vo.py --takes`), never from time-stretching. 60.0 s total, 58.0 s of speech (long pauses shortened to 0.25 s with `scripts/tighten_vo.py`; words are never time-stretched). The v1 script is in
`SCRIPT-EP01-v1.md` (composition `Ep01V1`).

**How to edit:** change `text` in `src/episodes/ep01/vo-script.json` (or the Line column here and tell me), then
`python3 scripts/gen_vo.py ep01 --takes 2 --paces 1.1,1.2,1.3 --target-wpm 160`, `python3 scripts/align_vo.py ep01`,
`python3 scripts/tighten_vo.py ep01 --max-pause 0.25` and align again. The timeline fits every scene to its take and fails
loudly if the episode would run past 60 s.
Scene lengths and every visual hit are derived from the word timings, so most edits re-time themselves.

| Scene | Starts | Length | Pace / wpm | On screen | Line | Red | Green |
|---|---|---|---|---|---|---|---|
| e1_s1_hook | 0.13 s | 5.92 s | 1.1 / 162 | **1 Hook.** Side view: Bro tailgating; freeze, BRO CAM "GAP AHEAD 0.4 s / NEEDED 2 s+"; title GROUP RIDING 101 | First group ride? Here's how to ride together without becoming that one guy everyone complains about. | THAT, ONE, GUY |  |
| e1_s2_crew | 6.23 s | 6.20 s | 1.1 / 161 | **2 Ride plan.** Briefing at Aazad Hind Dhaba: CAPTAIN / SWEEP RIDER tags, ride order; route map START, FUEL STOP, REGROUP POINT; 2×2 checklist | First, know your captain, your sweep rider, your route and your regroup points. That's your ride plan. | CAPTAIN,, SWEEP, RIDER,, REGROUP |  |
| e1_s3_pace | 12.63 s | 7.05 s | 1.1 / 153 | **3 Pace.** Bro over the limit eases to the group pace; open highway (80) → village road (40) → low visibility. Speedo tagged ILLUSTRATIVE EXAMPLE; MATCH THE PACE TO list | Keep a steady, legal pace that everyone can comfortably follow. It's a breakfast ride, not a qualifying lap. | STEADY,, PACE | LEGAL |
| e1_s4_stagger | 19.87 s | 7.84 s | 1.2 / 160 | **4 Staggered.** Top-down formation in one lane, leader right third; 1s+ OFFSET / 2s+ SAME TRACK with a roadside marker + stopwatch; NEVER SIDE BY SIDE | Clear, straight road? Ride staggered. Alternate positions. At least one second between offset riders, two between riders in the same track. | STAGGERED. | 1, SECOND, 2 |
| e1_s5_single | 27.93 s | 7.41 s | 1.2 / 165 | **5 Single file.** Bend / narrow / rough / poor-visibility icons; riders drop back first, then move into line; 2 SECONDS MINIMUM → MORE SPACE | Bends, narrow roads or poor visibility? Switch to single file. Keep at least two seconds, and increase the gap when needed. | SINGLE, FILE. | 2, SECONDS, |
| e1_s6_signals | 35.53 s | 7.86 s | 1.2 / 159 | **6 Hand signals.** Captain from behind (rear ¾), left arm; cards 1 SINGLE FILE, 2 STAGGERED, 3 SLOW DOWN, 4 STOP (crew fist-up L); note "Our crew's signals. Agree on yours…" | Learn these four signals. One finger up, single file. Two fingers, staggered. Palm down, slow down. Closed fist, arm up, stop. | SINGLE, FILE., STAGGERED., SLOW, DOWN., STOP. |  |
| e1_s7_regroup | 43.57 s | 6.23 s | 1.0 / 164 | **7 Don't chase.** Bro alone → ride-plan map, YOU · OWN PACE → crew waiting in the bay after the toll plaza; REGROUP SAFELY; +1000 AURA once | Lost the group? Don't chase. Ride at your own pace and meet everyone at the planned regroup point. | DON'T, CHASE. | REGROUP, POINT. |
| e1_s8_outro | 49.97 s | 9.45 s | 1.05 / 168 | **8 Outro.** BRO CAM callback; SEND THIS TO THAT ONE GUY.; the crew in staggered formation ("a crew that rides like this"); logo, JOIN US., LINK IN BIO pill, @r4ge.crew, tagline | That's group riding. Send this to that one guy who disappears after the first toll plaza. Want a crew that rides like this? Join us. Link in bio. | CREW |  |

## Safety sources

- MSF *Group Riding* guidance: staggered formation with at least 1 s to the offset rider and 2 s to the rider in the same track, single file in bends / poor visibility / narrow roads, leader in the third of the lane nearest the centre line; hand signals with the left arm (single file, staggered, slow down).
- STOP is the R4GE crew's own signal (closed fist, arm up in an L), not MSF's arm-down stop; the scene says so on screen.
- Adapted for left-hand traffic (India): the leader rides the RIGHT third of the lane (towards the centre line).
- All speeds on screen are tagged ILLUSTRATIVE EXAMPLE; the rule is "match the pace to the speed limit, road conditions and rider ability".

## Word timings (absolute, seconds from the start of the video)

Source of truth: `src/episodes/ep01/vo-timings.json` (per-line, relative) + `vo-placement.json` (line start frame). Also exported as `docs/WORD-TIMINGS-EP01.csv`.

**e1_s1_hook**: FIRST@0.22 GROUP@0.60 RIDE?@0.90 HERE'S@1.39 HOW@1.66 TO@1.87 RIDE@2.04 TOGETHER@2.36 WITHOUT@3.11 BECOMING@3.50 THAT@3.95 ONE@4.19 GUY@4.45 EVERYONE@4.82 COMPLAINS@5.24 ABOUT.@5.71

**e1_s2_crew**: FIRST,@6.30 KNOW@6.90 YOUR@7.16 CAPTAIN,@7.59 YOUR@7.90 SWEEP@7.94 RIDER,@8.35 YOUR@9.06 ROUTE@9.22 AND@9.83 YOUR@10.06 REGROUP@10.30 POINTS.@10.71 THAT'S@11.32 YOUR@11.59 RIDE@11.83 PLAN.@12.07

**e1_s3_pace**: KEEP@12.66 A@12.91 STEADY,@13.12 LEGAL@13.93 PACE@14.51 THAT@15.14 EVERYONE@15.48 CAN@15.93 COMFORTABLY@16.26 FOLLOW.@16.72 IT'S@17.33 A@17.44 BREAKFAST@17.52 RIDE,@17.87 NOT@18.57 A@18.76 QUALIFYING@18.93 LAP.@19.41

**e1_s4_stagger**: CLEAR,@19.91 STRAIGHT@20.17 ROAD?@20.62 RIDE@21.21 STAGGERED.@21.47 ALTERNATE@22.38 POSITIONS.@22.73 AT@23.61 LEAST@23.69 1@23.92 SECOND@24.11 BETWEEN@24.47 OFFSET@24.89 RIDERS,@25.27 2@25.95 BETWEEN@26.14 RIDERS@26.56 IN@26.92 THE@27.05 SAME@27.23 TRACK.@27.36

**e1_s5_single**: BENDS,@27.94 NARROW@28.66 ROADS@28.95 OR@29.65 POOR@29.78 VISIBILITY?@30.03 SWITCH@30.78 TO@30.86 SINGLE@30.99 FILE.@31.35 KEEP@32.04 AT@32.24 LEAST@32.36 2@32.72 SECONDS,@32.80 AND@33.05 INCREASE@33.59 THE@34.02 GAP@34.32 WHEN@34.74 NEEDED.@34.93

**e1_s6_signals**: LEARN@35.55 THESE@35.76 FOUR@36.06 SIGNALS.@36.30 ONE@36.93 FINGER@37.04 UP,@37.40 SINGLE@37.86 FILE.@38.00 TWO@38.73 FINGERS,@38.93 STAGGERED.@39.58 PALM@40.32 DOWN,@40.47 SLOW@40.98 DOWN.@41.14 CLOSED@41.67 FIST,@41.84 ARM@42.49 UP,@42.62 STOP.@43.06

**e1_s7_regroup**: LOST@43.62 THE@43.83 GROUP?@44.01 DON'T@44.51 CHASE.@44.93 RIDE@45.55 AT@45.63 YOUR@45.68 OWN@45.92 PACE@46.10 AND@46.42 MEET@47.11 EVERYONE@47.60 AT@48.10 THE@48.36 PLANNED@48.54 REGROUP@48.96 POINT.@49.46

**e1_s8_outro**: THAT'S@49.98 GROUP@50.42 RIDING.@50.72 SEND@51.33 THIS@51.43 TO@51.69 THAT@51.83 ONE@52.07 GUY@52.41 WHO@52.71 DISAPPEARS@52.96 AFTER@53.47 THE@54.13 FIRST@54.32 TOLL@54.62 PLAZA.@54.93 WANT@55.57 A@55.83 CREW@55.95 THAT@56.19 RIDES@56.43 LIKE@56.73 THIS?@56.98 JOIN@57.53 US.@57.74 LINK@58.47 IN@58.65 BIO.@58.99

