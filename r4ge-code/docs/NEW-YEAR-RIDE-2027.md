# NEW YEAR RIDE 2027 (announcement film, 42.2 s)

The Reel that announces R4GE's first breakfast ride of 2027, together with the riding community VIIKAARA. It is an announcement, not an episode of "The R4GE Code": no red series band, no series tag, no Episode 1 outro. It has its own two end cards.

- Film: composition `NewYearRide2027`, cover: `NewYearRide2027Cover`, sound alone: `NewYearRide2027Audio` (1080x1920, 30 fps, 1266 frames)
- Code: `src/episodes/nyr27/`. Subtitles: `public/subtitles/nyr27.srt` and `.vtt`. Sound: `scripts/gen_audio_nyr27.py` (synthesised), check: `scripts/nyr27_mixcheck.py`
- Full quality: `npx remotion render NewYearRide2027 out/R4GE-New-Year-Ride-2027.mp4`, then master the sound to -14 LUFS as for the episodes

## To change a name, a place or a time
Everything on screen comes from `src/episodes/nyr27/constants.ts`: the title, the date, REPORT and LEAVE times, the meetup point, the restaurant and town, the end card, the join steps and the sign-up deadline.

1. Edit `constants.ts`.
2. `npx tsx scripts/nyr27-docs.ts && node scripts/make-subs.mjs nyr27` (captions and subtitles follow).
3. Render again.

What the Captain says is a recording. A new spelling needs no new take ("Belgharia" and "Belgariya" sound alike in it); another place or time does: `scripts/gen_vo.py nyr27 --only ny_4_meetup`, then `scripts/align_vo.py nyr27`.

## Posters
Three shapes, same art and same facts: square 1:1 (`poster/Poster.tsx`), Story / WhatsApp Status 9:16 and feed 4:5 (`poster/Tall.tsx`). In the Story the type that matters stays clear of the app's own buttons; in the feed one it stays inside the 3:4 profile grid crop. The texts come from `POSTER` in `poster/Poster.tsx`, not from `constants.ts`: change both. How to export: first line of `poster/entry.tsx` (compositions Dev, Story, Feed).

## Script (the client's words)
| Time (s) | Scene | Line |
|---|---|---|
| 1.6–5.0 | 1 The hook | The first Sunday of 2027. How are you starting yours? |
| 5.7–9.2 | 2 The announcement | R4GE presents the New Year Ride 2027. |
| 9.8–15.5 | 3 The journey | January 3rd. We're heading to Mother's Hut, Krishnanagar, for our first breakfast ride of the year. |
| 17.0–21.8 | 4 The meetup | Airport–Belgharia. Reporting at 6 AM. Departure at 6:30 sharp. |
| 24.2–26.1 | 5 The invitation | VIIKAARA is joining us. |
| 27.4–27.9 | 5 | Are you? |

Voice: the Captain (Sarvam `aditya`). In the third line the take says "we are heading"; the caption keeps the client's "We're". VIIKAARA is spoken "Vee-kaa-raa". A second reading, "Vi-kaa-ra", is kept as a spare: `public/audio/vo/ny_5_viikaara_b.wav`.

## Shots
| Time (s) | Picture | On screen |
|---|---|---|
| 0.0–0.7 | Head and shoulders of the Captain, the whole helmet in the frame, no neck showing, his own jacket with the red R4GE badge (client's notes); he pulls the chin strap through its buckle, three pulls, three clicks; cold breath | |
| 0.7–1.5 | The dash wakes up: 5:41, neutral, full tank, starter | |
| 1.5–5.5 | Low front view, slow push: the engine catches, the headlight cuts the mist, then one lamp after another behind | captions |
| 5.5–6.2 | Close-up: Classic Guy pulls the wrist strap of a glove tight | captions |
| 6.2–7.0 | Low side view: a boot comes down beside the exhaust | captions |
| 7.0–9.5 | The crew side by side in the mist, lamps on | R4GE logo, NEW YEAR RIDE 2027 |
| 9.5–11.8 | Golden light: the crew comes towards us, staggered | SUNDAY 3 JANUARY |
| 11.8–13.8 | From the side, over the field, the sun behind them | MOTHER'S HUT, KRISHNANAGAR |
| 13.8–16.5 | From behind, on towards the sun | MOTHER'S HUT, KRISHNANAGAR |
| 16.5–22.5 | Information card over a wide city road in the dark | SUNDAY 3 JANUARY / REPORT 6:00 AM / LEAVE 6:30 AM / AIRPORT–BELGHARIA / to MOTHER'S HUT, KRISHNANAGAR |
| 22.5–24.5 | Two groups roll in from two sides | |
| 24.5–26.5 | They stop side by side; the music builds and stops dead | captions |
| 26.5–28.5 | Engines idling only. One free place between the two groups, under a street lamp | ARE YOU? |
| 28.5–35.0 | End card 1 over the sunrise road, both groups riding out | NEW YEAR RIDE 2027 / Hosted by R4GE / In collaboration with VIIKAARA / Different crews. Same passion. One road. |
| 35.0–42.2 | End card 2 (hard cut, the title stays where it is) | NEW YEAR RIDE 2027 / LINK IN BIO / 1 JOIN THE GROUP / 2 SIGN UP FOR THE RIDE / SIGN-UPS CLOSE FRI 1 JAN, 8 PM |

The pictures follow the ride's own rules: helmets fastened and full gear on everyone, a full tank on the dash, a staggered group with clear gaps, calm speed, headlights on. Nobody raises a fist.

VIIKAARA's leader (V1, `kit/leads.tsx` + `kit/rider.ts`) is drawn after a picture the client supplied: matt black helmet, orange and lime mirror visor, round-lens camera on the chin, comms unit on their left, black body armour, wide belt, yellow armband on the left arm. They ride a black Pulsar N160 with yellow daytime strips (`views/n1603d.tsx`; shape and sizes checked against the maker's brochure; no badges, blank plate). The other three are ordinary riders in plain gear on plain bikes: no lettering, no logo and no colours of theirs. **One exception to "no logo on riders":** the leader's armband carries VIIKAARA's emblem, cut from the client's own logo file, never redrawn (`public/nyr27-local/viikaara-emblem-black.png`, not in the repository; without it the band is plain yellow). Their full logo is used once, small, in the credit on end card 1. The file is `public/nyr27-local/viikaara-logo.png`; it is their mark, so it is kept out of this public repository. If the file is missing, the card shows the name in plain type.

## Facts and where they come from
| Fact | Source |
|---|---|
| Date, times, meetup point, restaurant, host, partner, tagline | the client's script and caption |
| 3 January 2027 is a Sunday, 1 January 2027 a Friday | calendar, computed |
| Sunrise in Kolkata on that day about 6:17, first light about 5:53 | computed for 22.65 N, 88.44 E. So the film is dark until the meetup and golden after the 6:30 departure |
| The meetup pin lies beside Kolkata Airport, where the Belgharia Expressway starts | the client's map link. The road in the film is generic: no real signs, no airport boards |
| How to join, sign-up deadline | the client's answers |

## Caption
The client's text, word for word; only the meetup point is spelled as in `constants.ts`. The block "How to join" is ours, written from the client's answers.

```
NEW YEAR WINTER RIDE 2027 | R4GE × VIIKAARA

New year. Cold mornings. Open roads. One brotherhood.

Let’s kick off 2027 with our first breakfast ride, bringing two riding communities together.

📅 Date: Sunday, 3rd January 2027
📍 Destination: Mother’s Hut, Krishnanagar
🏁 Meetup Point: Airport–Belgharia

🕕 Reporting: 6:00 AM
🏍 Departure: 6:30 AM sharp

Meetup Location:
https://maps.app.goo.gl/J5DMsQoXVo6DUegD8?g_st=ic

How to join:
1. Tap the link in our bio and join the group.
2. Sign up for the ride there.
Sign-ups close Friday, 1st January, 8 PM.

Ride Guidelines:

* Helmet and protective riding gear mandatory.
* Arrive on time with a full tank.
* Maintain formation and safe riding distances.
* No overspeeding, stunts or reckless riding.

Hosted by: R4GE
In collaboration with: VIIKAARA

Different crews. Same passion. One road.

#R4GE #VIIKAARA #NewYearRide #WinterRide #KolkataBikers #RideTogether #RideResponsibly
```

Links in an Instagram caption can't be tapped. Put the map link in the bio too, and in a Story with a link sticker.

## Before posting
- Belgharia or Belgariya? The film says BELGHARIA, the usual spelling of the place; the client typed "Belgariya".
- The film is called NEW YEAR RIDE 2027, the caption NEW YEAR WINTER RIDE 2027. Should they match?
- Is "Vee-kaa-raa" how VIIKAARA say their name?
- Has VIIKAARA agreed to the use of their logo and name?
- The link in the bio has to lead to the group, and the sign-up has to be open in it, before the film goes up.
