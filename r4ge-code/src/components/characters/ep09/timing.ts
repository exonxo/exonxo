/**
 * Episode 09: timing of the slow clap (the 'slowClap' and 'seatSlowClap' poses).
 *
 * One clap every `period` frames (30 by default: one a second at 30 fps). The hands make contact on
 * frames `at + n × period` (n = 0, 1, 2 ...) and on no others, so a clap sound placed on those frames
 * is in sync. Before `at` the hands wait apart. Use `slowClapContact` to find the frames, or
 * `slowClapFrames` to list them for a sound track.
 *
 * Inside one period: 4 frames of wind-up (the hands part a little further), a 5-frame closing stroke
 * that speeds up into the contact, 3 frames held together, 12 frames to drift apart again, and the
 * rest dead still. The stillness between claps is the joke: nothing else on the body moves.
 */
export const SLOW_CLAP = {period: 30, windUp: 4, close: 5, hold: 3, open: 12} as const;

export type ClapTiming = {period?: number; at?: number};

const mod = (t: number, p: number) => ((t % p) + p) % p;

/** 0 = palms together, 1 = apart at rest (a little over 1 during the wind-up). */
export const slowClapOpen = (frame: number, t: ClapTiming = {}): number => {
  const period = Math.max(SLOW_CLAP.close + SLOW_CLAP.hold + 2, t.period ?? SLOW_CLAP.period);
  const at = t.at ?? 0;
  const lead = SLOW_CLAP.close + SLOW_CLAP.windUp;
  const f = frame - at;
  if (f < -lead) return 1;
  // phase 0 = the contact frame
  const ph = f < 0 ? f : mod(f, period);
  const toNext = f < 0 ? -f : period - ph;
  if (ph >= 0 && ph < SLOW_CLAP.hold) return 0;
  if (toNext <= SLOW_CLAP.close) {
    // closing stroke: slow start, fast finish
    const k = 1 - toNext / SLOW_CLAP.close;
    return 1.08 * (1 - k * k);
  }
  if (toNext <= lead) {
    const k = 1 - (toNext - SLOW_CLAP.close) / SLOW_CLAP.windUp;
    return 1 + 0.08 * Math.sin((Math.PI / 2) * k);
  }
  const open = Math.min(SLOW_CLAP.open, period - lead - SLOW_CLAP.hold);
  if (ph >= SLOW_CLAP.hold && ph < SLOW_CLAP.hold + open) return Math.sin(((ph - SLOW_CLAP.hold) / open) * (Math.PI / 2));
  return 1;
};

/** true on the frames the palms meet (cue the clap sound here). */
export const slowClapContact = (frame: number, t: ClapTiming = {}): boolean => {
  const f = frame - (t.at ?? 0);
  return f >= 0 && mod(f, Math.max(SLOW_CLAP.close + SLOW_CLAP.hold + 2, t.period ?? SLOW_CLAP.period)) === 0;
};

/** Contact frames from `at` up to (not including) `until`. */
export const slowClapFrames = (until: number, t: ClapTiming = {}): number[] => {
  const period = Math.max(SLOW_CLAP.close + SLOW_CLAP.hold + 2, t.period ?? SLOW_CLAP.period);
  const out: number[] = [];
  for (let f = t.at ?? 0; f < until; f += period) out.push(f);
  return out;
};
