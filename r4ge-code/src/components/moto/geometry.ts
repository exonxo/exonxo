import {COLORS} from '../../brand/tokens';

export type BikeVariant =
  | 'ronin'
  | 'sport'
  | 'adventure'
  | 'tourer'
  // R4GE crew bikes (real-model-inspired silhouettes, no badges)
  | 'himalayan'
  | 'ktm390adv'
  | 'classic'
  | 'xtreme125'
  | 'speed400'
  // Ep02 crew bikes (real-model-inspired silhouettes, no badges)
  | 'cb350rs'
  | 'r15'
  | 'xpulse210'
  // Ep07: Newbie's bike
  | 'hunter350'
  // Ep08: the Serial Canceller, the Weather Scientist, the Permission Pending Guy
  | 'scrambler400x'
  | 'guerrilla450'
  | 'rtr310';

/** The crew's real-world-inspired bikes, in lineup order. */
export const CREW_VARIANTS: BikeVariant[] = ['himalayan', 'ktm390adv', 'classic', 'xtreme125', 'speed400'];

/** Episode 02 cast bikes in story order (Captain, Latif, Chaprii, Creator, Plan, Nomad). */
export const EP02_VARIANTS: BikeVariant[] = ['ronin', 'cb350rs', 'r15', 'himalayan', 'classic', 'xpulse210'];

/**
 * Named paint schemes per variant (pass as `livery` to Motorcycle / MotoRider / MotoTopDown).
 * `undefined` or an unknown id = the variant's default look.
 */
export const LIVERIES: Partial<Record<BikeVariant, string[]>> = {
  ronin: ['default', 'high-fender', 'stock'],
  classic: ['default', 'halcyon-green'],
  himalayan: ['default', 'hanle-black'],
  cb350rs: ['default'],
  r15: ['default', 'greypink', 'pink'],
  xpulse210: ['default', 'rally200'],
  hunter350: ['default'],
  scrambler400x: ['default'],
  guerrilla450: ['default'],
  rtr310: ['default'],
};

/** Structurally identical to SidePose in characters/RiderSide.tsx (kept local so the bike art
 *  has no hard dependency on the characters stream). */
export type BikePose = {
  hip: [number, number];
  shoulder: [number, number];
  head: [number, number];
  elbow: [number, number];
  hand: [number, number];
  knee: [number, number];
  foot: [number, number];
};

export type BikeSpec = {
  wheelbase: number;
  frontR: number;
  rearR: number;
  length: number; // overall, cm
  /** x of the rearmost / frontmost point (side view, rear-axle origin) */
  rearX: number;
  frontX: number;
  rake: number; // deg
  seatH: number;
  pose: BikePose;
  helmet: [number, number];
  color: string;
  /** top-down half widths etc. */
  barHalf: number; // half handlebar width (cm)
};

type V2 = [number, number];

/**
 * Two-bone joint (knee / elbow) from its end points and bone lengths. `side` picks the bend:
 * +1 bends to the left of a→b in SVG space (below a shoulder→hand line), -1 to the right
 * (in front of a hip→foot line). If the ends are out of reach the limb is drawn straight.
 */
export const bend = (a: V2, b: V2, l1: number, l2: number, side: 1 | -1): V2 => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01);
  const L = Math.hypot(dx, dy) || 1;
  const ux = dx / L;
  const uy = dy / L;
  const t = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - t * t));
  const r = (n: number) => Math.round(n * 10) / 10;
  return [r(a[0] + ux * t - uy * h * side), r(a[1] + uy * t + ux * h * side)];
};

/**
 * Seated pose builder: hip, torso lean (deg forward of vertical), grip + peg contact points.
 * Knee and elbow are solved so the hands land on the grips and the balls of the feet on the pegs.
 */
const seated = (o: {
  hip: V2;
  lean: number;
  hand: V2;
  foot: V2;
  torso?: number;
  thigh?: number;
  shin?: number;
  upperArm?: number;
  forearm?: number;
  head?: V2; // offset from the shoulder
}): BikePose => {
  const a = (o.lean * Math.PI) / 180;
  const T = o.torso ?? 52;
  const shoulder: V2 = [Math.round((o.hip[0] + Math.sin(a) * T) * 10) / 10, Math.round((o.hip[1] - Math.cos(a) * T) * 10) / 10];
  const head = o.head ?? [8 + (o.lean - 15) * 0.3, -17 + (o.lean - 15) * 0.25];
  return {
    hip: o.hip,
    shoulder,
    head: [Math.round((shoulder[0] + head[0]) * 10) / 10, Math.round((shoulder[1] + head[1]) * 10) / 10],
    elbow: bend(shoulder, o.hand, o.upperArm ?? 28, o.forearm ?? 19, 1),
    hand: o.hand,
    knee: bend(o.hip, o.foot, o.thigh ?? 40, o.shin ?? 51, -1),
    foot: o.foot,
  };
};

const mk = (
  s: Omit<BikeSpec, 'helmet' | 'length'>,
): BikeSpec => ({...s, length: s.frontX - s.rearX, helmet: s.pose.head});

/**
 * Real-world-proportioned geometry. Side view: cm, facing right, ground y = 0 (up negative),
 * origin under the rear axle.
 */
export const BIKE: Record<BikeVariant, BikeSpec> = {
  // TVS Ronin 225 neo-retro: 2,040 mm long, 1,357 mm wb, seat 795 mm, 1,170 mm tall, 110/70-17 + 130/70-17.
  // (pose kept from Ep01 so existing shots / BroCam targets do not move)
  ronin: mk({
    wheelbase: 136,
    frontR: 29.3,
    rearR: 30.7,
    rearX: -39,
    frontX: 165.3,
    rake: 24,
    seatH: 79.5,
    color: '#1C1D20',
    barHalf: 40,
    pose: {
      hip: [42, -90],
      shoulder: [62, -140],
      head: [70, -157],
      elbow: [82, -119],
      hand: [93, -106],
      knee: [80, -86],
      foot: [52, -39.5],
    },
  }),
  // Electric-blue faired sportbike (#07).
  sport: mk({
    wheelbase: 137,
    frontR: 30,
    rearR: 30,
    rearX: -40,
    frontX: 168,
    rake: 24,
    seatH: 82,
    color: COLORS.broBlue,
    barHalf: 33,
    pose: {
      hip: [44, -93],
      shoulder: [78, -131],
      head: [92, -140],
      elbow: [90, -110],
      hand: [99, -95.6],
      knee: [84, -80],
      foot: [41, -49],
    },
  }),
  // Tall ADV: 21"/18", long travel, beak, panniers.
  adventure: mk({
    wheelbase: 150,
    frontR: 35,
    rearR: 33,
    rearX: -46,
    frontX: 190,
    rake: 26,
    seatH: 87,
    color: '#E6E2D8',
    barHalf: 46,
    pose: {
      hip: [46, -97],
      shoulder: [60, -148],
      head: [68, -165],
      elbow: [80, -131],
      hand: [96.5, -124],
      knee: [84, -92],
      foot: [58, -50.4],
    },
  }),
  // Big touring bike: full fairing, tall screen, top box + side cases.
  tourer: mk({
    wheelbase: 155,
    frontR: 31,
    rearR: 31,
    rearX: -48,
    frontX: 190,
    rake: 27,
    seatH: 80,
    color: '#3C3F45',
    barHalf: 42,
    pose: {
      hip: [48, -89],
      shoulder: [60, -140],
      head: [67, -157],
      elbow: [85, -123],
      hand: [102, -112.8],
      knee: [88, -84],
      foot: [63.5, -42.4],
    },
  }),

  // ---------------------------------------------------------------- R4GE crew bikes
  // Royal Enfield Himalayan 450 ADV. 2,245 mm long, 1,510 mm wb, 21"/17" (90/90-21, 140/80-17), seat 825 mm,
  // 1,316 mm tall, 230 mm clearance. Upright, tall ADV seating: straight back, high wide bar.
  himalayan: mk({
    wheelbase: 151,
    frontR: 34.8,
    rearR: 32.8,
    rearX: -40,
    frontX: 185.8,
    rake: 27,
    seatH: 82.5,
    color: '#7B5236',
    barHalf: 45,
    pose: seated({hip: [44, -90.5], lean: 9, hand: [99, -116], foot: [54, -42.5], torso: 53}),
  }),
  // KTM-390-Adventure-style ADV. ~2,150 mm long, 1,430 mm wb, 19"/17" (100/90-19, 130/80-17), seat 855 mm.
  ktm390adv: mk({
    wheelbase: 143,
    frontR: 33.1,
    rearR: 32,
    rearX: -37,
    frontX: 178,
    rake: 26.5,
    seatH: 85,
    color: '#FF6A00',
    barHalf: 42,
    pose: seated({hip: [44, -95], lean: 18, hand: [94, -117], foot: [54, -49.3]}),
  }),
  // Royal Enfield Classic 350 (J-series). 2,145 mm long, 1,390 mm wb, 19"/18" (100/90-19, 120/80-18),
  // seat 805 mm, 1,090 mm tall. Bolt-upright, pulled-back bar, feet under the knees.
  classic: mk({
    wheelbase: 139,
    frontR: 33.1,
    rearR: 32.5,
    rearX: -42,
    frontX: 172.1,
    rake: 27,
    seatH: 80.5,
    color: '#6A1322',
    barHalf: 41,
    pose: seated({hip: [37, -87.5], lean: 5, hand: [89, -100], foot: [59, -33.5]}),
  }),
  // Hero-Xtreme-125R-style commuter-sport. 2,009 mm long, 1,319 mm wb, 17" (90/90-17, 120/80-17), seat 794 mm.
  xtreme125: mk({
    wheelbase: 132,
    frontR: 29.7,
    rearR: 31.2,
    rearX: -38,
    frontX: 163,
    rake: 25.5,
    seatH: 79.4,
    color: '#C8102E',
    barHalf: 37,
    pose: seated({hip: [40, -89], lean: 26, hand: [88, -99], foot: [50, -41.3]}),
  }),
  // Triumph-Speed-400-style modern-classic roadster. 2,055 mm long, 1,377 mm wb, 17" (110/70-17, 150/60-17), seat 790 mm.
  speed400: mk({
    wheelbase: 137.7,
    frontR: 29.3,
    rearR: 30.6,
    rearX: -37.5,
    frontX: 168,
    rake: 24.6,
    seatH: 79,
    color: '#C41E2A',
    barHalf: 40,
    pose: seated({hip: [42, -88.5], lean: 22, hand: [92, -103], foot: [52, -41.3]}),
  }),

  // ---------------------------------------------------------------- Ep02 crew bikes
  // Honda CB350RS. 2,171 mm long, 1,441 mm wb, seat 800 mm, 19"/17" (100/90-19, 150/70-17). Upright roadster.
  cb350rs: mk({
    wheelbase: 144.1,
    frontR: 33.1,
    rearR: 32.1,
    rearX: -40,
    frontX: 177.2,
    rake: 27.5,
    seatH: 80,
    color: '#18191C',
    barHalf: 40,
    pose: seated({hip: [41, -89], lean: 11, hand: [95, -107], foot: [54, -36]}),
  }),
  // Yamaha R15 V4. 1,990 mm long, 1,325 mm wb, seat 815 mm, 1,135 mm tall, 17" (100/80-17, 140/70-17).
  // Sport tuck: clip-ons low and forward, rear-set pegs.
  r15: mk({
    wheelbase: 132.5,
    frontR: 29.6,
    rearR: 31.4,
    rearX: -37,
    frontX: 162.1,
    rake: 25,
    seatH: 81.5,
    color: '#141518',
    barHalf: 34,
    pose: seated({hip: [33, -90], lean: 40, hand: [96, -92], foot: [43, -39], head: [15, -11]}),
  }),
  // Hero Xpulse 210. 2,254 mm long, 1,446 mm wb, seat 830 mm, 220 mm clearance, 21"/18" (90/90-21, 120/80-18),
  // 210/205 mm travel. Tall, upright dual-sport seating.
  xpulse210: mk({
    wheelbase: 144.6,
    frontR: 34.8,
    rearR: 32.5,
    rearX: -46,
    frontX: 179.4,
    rake: 27,
    seatH: 83,
    color: '#1E4FA8',
    barHalf: 43,
    pose: seated({hip: [44, -91], lean: 8, hand: [92, -113], foot: [52, -41.5], torso: 53}),
  }),

  // ---------------------------------------------------------------- Ep07
  // Hunter 350. 2,055 mm long, 1,370 mm wb, seat 790 mm, 1,070 mm tall, 25° head angle, 17" (110/70-17, 140/70-17).
  // Compact roadster: slightly forward lean, flat bar, pegs a little further back than the classic's.
  hunter350: mk({
    wheelbase: 137,
    frontR: 29.3,
    rearR: 31.4,
    rearX: -39.2,
    frontX: 166.3,
    rake: 25,
    seatH: 79,
    color: '#D0211C',
    barHalf: 40,
    pose: seated({hip: [38, -88], lean: 14, hand: [91, -103.4], foot: [50, -36]}),
  }),

  // ---------------------------------------------------------------- Ep08
  // Scrambler 400 X. 2,117 mm long, 1,418 mm wb, seat 835 mm, 1,169 mm tall without mirrors, 23.2° rake,
  // 19"/17" cast wheels (100/90-19, 140/80-17). Tall and upright: wide high bar, pegs low and a little forward
  // (grip, peg and seat positions measured off the maker's side picture).
  scrambler400x: mk({
    wheelbase: 141.8,
    frontR: 33.1,
    rearR: 32.8,
    rearX: -36.8,
    frontX: 174.9,
    rake: 23.2,
    seatH: 83.5,
    color: '#F1F1EC',
    barHalf: 43,
    pose: seated({hip: [44, -91.6], lean: 8, hand: [96, -114], foot: [66, -31.5], torso: 53}),
  }),
  // Guerrilla 450. 2,090 mm long, 1,440 mm wb, seat 780 mm, 1,125 mm tall, 21.8° rake (press figure),
  // 17" cast wheels (120/70-17, 160/60-17). Low roadster: a little forward lean, flat wide bar, mid pegs.
  guerrilla450: mk({
    wheelbase: 144,
    frontR: 30,
    rearR: 31.2,
    rearX: -35,
    frontX: 174,
    rake: 21.8,
    seatH: 78,
    color: '#7A5A3C',
    barHalf: 40,
    pose: seated({hip: [43, -86.5], lean: 13, hand: [100.5, -108], foot: [51.5, -38.5]}),
  }),
  // Apache RTR 310. 1,991 mm long, 1,358 mm wb, seat 800 mm, 1,154 mm tall, 17" cast wheels (110/70-17, 150/60-17).
  // The maker publishes no head angle: drawn at 24°. Streetfighter: forward lean on a wide bar, rear-set pegs.
  rtr310: mk({
    wheelbase: 135.8,
    frontR: 29.3,
    rearR: 30.6,
    rearX: -34,
    frontX: 165.1,
    rake: 24,
    seatH: 80,
    color: '#17181B',
    barHalf: 41,
    pose: seated({hip: [38, -87.6], lean: 20, hand: [90, -107.5], foot: [46, -43]}),
  }),
};
