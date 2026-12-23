export type CockpitBike = 'ronin' | 'r15' | 'cb350rs' | 'classic' | 'himalayan' | 'xpulse210' | 'hunter350';

/** Everything the rider's-view cockpit can show. All optional: the defaults read as a calm 60 km/h cruise. */
export type CockpitProps = {
  /** km/h on the speedometer (rounded). Default 60. */
  speed?: number;
  /** engine speed. Default: a believable value for `speed` in `gear`. */
  rpm?: number;
  /** 1–6, or 'N'. Default: from `speed`. */
  gear?: number | 'N';
  /** 0..1. Default 0.7 */
  fuel?: number;
  /** clock, 'h:mm'. Default '9:14' (the time on the phone in Short 01) */
  time?: string;
  /** trip meter, km. Default 27.4 */
  trip?: number;
  indicator?: 'left' | 'right' | 'hazard' | null;
  /** neutral lamp. Default: gear === 'N' */
  neutral?: boolean;
  /** ABS lamp (lit = system off or not yet checked; it is dark on a healthy moving bike) */
  abs?: boolean;
  highBeam?: boolean;
  /** 0..1: right hand. The first quarter moves two fingers onto the lever, the rest pulls it in. */
  brakeSqueeze?: number;
  /** 0..1: left hand, same mapping */
  clutchPull?: number;
  /** deg, handlebar turn (+ = right). Keep within ±12. */
  steer?: number;
  /** scene frame: indicator blink and the small needle/bar flutter */
  frame?: number;
  /** cm travelled: moves the road in the mirrors. Default from frame and speed. */
  dist?: number;
  /** draw the rider's gloves (default true) */
  hands?: boolean;
  /** draw the mirrors (default true) */
  mirrors?: boolean;
};

/** gearing used for the default rev reading: rpm per km/h in each gear */
const RPM_PER_KMH: Record<CockpitBike, number[]> = {
  ronin: [250, 160, 116, 92, 76],
  r15: [330, 215, 160, 128, 108, 95],
  cb350rs: [205, 132, 96, 76, 63],
  classic: [210, 136, 99, 78, 65],
  himalayan: [230, 152, 112, 90, 76, 66],
  xpulse210: [270, 176, 130, 104, 88, 77],
  hunter350: [208, 134, 98, 77, 64],
};
export const REDLINE: Record<CockpitBike, {max: number; red: number}> = {
  ronin: {max: 10000, red: 9000}, r15: {max: 12000, red: 11000},
  cb350rs: {max: 7000, red: 6000}, classic: {max: 7000, red: 6000}, himalayan: {max: 9000, red: 8000}, xpulse210: {max: 10000, red: 9000},
  hunter350: {max: 7000, red: 6000},
};

export const defaultGear = (bike: CockpitBike, speed: number): number | 'N' => {
  if (speed < 2) return 'N';
  const steps = bike === 'r15' || bike === 'himalayan' || bike === 'xpulse210' ? [18, 32, 46, 64, 84] : [18, 32, 48, 68];
  return 1 + steps.filter((s) => speed >= s).length;
};
export const defaultRpm = (bike: CockpitBike, speed: number, gear: number | 'N') => {
  const idle = bike === 'r15' ? 1500 : bike === 'cb350rs' || bike === 'classic' || bike === 'hunter350' ? 1100 : 1400;
  if (gear === 'N') return idle;
  const t = RPM_PER_KMH[bike];
  return Math.min(REDLINE[bike].max, Math.max(idle, speed * t[Math.max(0, Math.min(t.length - 1, gear - 1))]));
};
export const lampBlink = (frame: number) => Math.floor(frame / 10) % 2 === 0;
