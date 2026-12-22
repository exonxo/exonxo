# Ep05 verification: Engine Braking & Rev Matching

Sources read: Harley-Davidson engine-braking FAQ (page text), Honda India "What is engine braking" (read through a
summarising tool, so not quoted word for word), and MSF basic-course text as printed in the Utah and Missouri rider
manuals (the MSF site itself refused automated reading).

| Claim in the Reel | Basis |
|---|---|
| Throttle closed, in gear: the rear wheel drives the engine through the transmission | Standard drivetrain mechanics. Neither manufacturer page uses this wording; neither contradicts it |
| Engine braking = the engine's resistance: restricted intake (partial vacuum) plus friction | Harley: "engine drag – internal friction and vacuum". Honda: piston works against a partial vacuum. The Reel does not credit compression alone |
| Clutch in = no engine braking | Follows from the above (the connection is open) |
| It usually does not turn on the brake light | Harley: the light "will not be illuminated"; "a light touch on either brake control will flash your brake lights". Some bikes with special systems differ, hence "usually" / "may stay off" |
| Not a replacement for the brakes | Honda: it cannot replace brakes in emergencies. Harley: combine it with both brakes |
| Lower gear = higher engine rpm at the same road speed | Harley: downshifting increases engine speed relative to road speed |
| Abrupt release with mismatched rpm jerks the bike | Honda: abrupt release causes a jerk. MSF: too fast for the gear and the motorcycle will lurch, the rear wheel may skid |
| Clutch in, one gear down, small blip, ease the clutch out | Harley: blip while the clutch is disengaged, ease the lever out. MSF: "rolling on the throttle slightly while smoothly easing out the clutch lever" helps the engine come up to speed |
| Never select a gear that pushes rpm past the safe range | Harley: downshifting at high rpm, or more than one gear, can over-rev the engine |

## Deliberately shown
- All rpm figures (4th 3,000 / 3rd 4,000 at 45 km/h) are labelled ILLUSTRATIVE and are not Ronin or R15 data.
- Parts never turn backwards when engine braking starts: only the torque arrows change direction (labelled).
- The comparison card says a slower clutch release without a blip also softens the shift. Not blipping is not shown as dangerous.
- No rear-wheel skid; the abrupt shift is a brief lurch.
- Practice: stationary bike on a stand with the engine off, then low speed, closed dry asphalt, supervised.
- Not covered: slipper clutches, quickshifters, engine wear, clutchless shifting, racing.

## One model for picture and sound
`src/components/edu5/rev.ts` simulates engine, clutch and road speed. Tachometers, clutch plates, graph, bike pitch and
`ep05_engine.wav` all read from it. Measured pitch of the sound file against the animated rpm: median error 0.05 %, worst 0.5 %.

## Limits
The engine cutaway is a schematic, not either bike's real layout. A riding instructor has not reviewed this episode.
