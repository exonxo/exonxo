import {COLORS} from '../../brand/tokens';

export type BikeVariant = 'ronin' | 'sport' | 'adventure' | 'tourer';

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

const mk = (
  s: Omit<BikeSpec, 'helmet' | 'length'>,
): BikeSpec => ({...s, length: s.frontX - s.rearX, helmet: s.pose.head});

/**
 * Real-world-proportioned geometry. Side view: cm, facing right, ground y = 0 (up negative),
 * origin under the rear axle.
 */
export const BIKE: Record<BikeVariant, BikeSpec> = {
  // TVS-Ronin-225-style neo-retro roadster, all black, high-fender mod. 2,000 mm long, 1,357 mm wb.
  ronin: mk({
    wheelbase: 136,
    frontR: 29.3,
    rearR: 30.7,
    rearX: -38,
    frontX: 165.5,
    rake: 24,
    seatH: 80,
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
};
