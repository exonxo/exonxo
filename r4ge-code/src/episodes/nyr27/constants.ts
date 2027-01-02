/**
 * NEW YEAR RIDE 2027: every fact on screen, in one place. To change a place, a time or a name:
 * 1. edit it here; 2. `npx tsx scripts/nyr27-docs.ts && node scripts/make-subs.mjs nyr27` (captions and subtitles follow);
 * 3. render again. The spoken lines are recordings: a changed place or time must also be recorded again
 * (`src/episodes/nyr27/vo-script.json`, `scripts/gen_vo.py`). "Belgharia" and "Belgariya" sound the same in the take.
 */
export const RIDE = {
  title: ['NEW YEAR', 'RIDE 2027'],
  day: 'SUNDAY 3 JANUARY',
  dayShort: 'SUN 3 JAN',
  report: '6:00 AM',
  leave: '6:30 AM',
  /** the client typed "Belgariya"; the locality is usually spelled Belgharia. To be confirmed. */
  meetA: 'AIRPORT',
  meetB: 'BELGHARIA',
  place: "MOTHER'S HUT",
  town: 'KRISHNANAGAR',
  host: 'R4GE',
  partner: 'VIIKAARA',
} as const;
export const MEETUP = `${RIDE.meetA}–${RIDE.meetB}`;

/** End card 1: the client's four lines, word for word. */
export const END_CARD = {
  host: ['Hosted by', RIDE.host],
  partner: ['In collaboration with', RIDE.partner],
  tagline: ['Different crews.', 'Same passion.', 'One road.'],
} as const;

/** End card 2: how to join (the client's answer) and the sign-up deadline. An empty `where` leaves the whole card out. */
export const JOIN = {
  where: 'LINK IN BIO',
  steps: ['JOIN THE GROUP', 'SIGN UP FOR THE RIDE'],
  deadline: ['SIGN-UPS CLOSE', 'FRI 1 JAN, 8 PM'],
} as const;
