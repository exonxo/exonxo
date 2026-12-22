import React from 'react';
import {RiderFront, SeatedFront, FRONT, type ArmPose} from '../../../components/characters';
import type {RiderLook} from '../../../components/characters/looks';
import {Limb} from '../../../components/characters/parts/Limb';
import type {EmoteKind} from '../../../components/characters/v3/Emote';
import type {Mood} from '../../../components/characters/looks';
import {bend} from '../../../components/moto/geometry';
import {EASE, ramp} from '../../../lib/anim';
import type {V2} from './a_helpers';

/**
 * FRONT VIEW of the Creator's Himalayan-style ADV (Hanle black) + the walking-pace tip-over rig.
 * Built for S1 of Ep03b (the kits only have side / top-down Himalayans; a tip-over only reads when
 * the roll axis points at the camera). cm units, origin = front tyre contact patch, y up = negative,
 * the bike faces the camera. No badges, blank everything.
 *
 * Layers (back → front): HimaBack → rider torso → HimaMid → rider legs → HimaFront, all inside the
 * same lean transform (`leanT`).
 */
const INK = '#161516';
const BLK = '#1B1C1F';
const BLK_HI = '#5C6068';
const PANEL = '#3A3C41';
const PANEL_SH = '#1E1F22';
const FENDER = '#26272B';
const ENG = '#3A3C42';
const ALLOY = '#A9AEB4';
const TYRE = '#131315';
const TYRE_HI = '#2E2F34';
const LAMP = '#FFF6D8';
const AMBER = '#FFA51F';
const R = 34.8; // front tyre radius
const TW = 4.9; // tyre half width

/** draw children twice, mirrored about x = 0 */
const Mir: React.FC<{children: React.ReactNode}> = ({children}) => (
  <>
    {children}
    <g transform="scale(-1 1)">{children}</g>
  </>
);
/** tube = ink stroke under a colour stroke with a thin highlight */
const Tube: React.FC<{d: string; w: number; c: string; hi?: string}> = ({d, w, c, hi}) => (
  <>
    <path d={d} fill="none" stroke={INK} strokeWidth={w + 1.4} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    {hi && <path d={d} fill="none" stroke={hi} strokeWidth={w * 0.22} strokeLinecap="round" strokeLinejoin="round" opacity={0.7} transform="translate(-0.5 -0.5)" />}
  </>
);

/** SVG transform for a bike leaning `lean` deg toward the viewer's LEFT about its tyre edge. */
export const leanT = (lean: number) => {
  const px = -TW * Math.sin((Math.max(-90, Math.min(90, lean)) * Math.PI) / 180);
  return `translate(${px.toFixed(2)} 0) rotate(${(-lean).toFixed(2)})`;
};
/** bike-local cm point → world cm (same origin) for a given lean */
export const leanPt = (lean: number, p: readonly number[]): V2 => {
  const a = (-lean * Math.PI) / 180;
  const px = -TW * Math.sin((lean * Math.PI) / 180);
  return [px + p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
};

export const HimaBack: React.FC = () => (
  <g>
    {/* rear tyre, straight behind the front one */}
    <rect x={-7.2} y={-65.6} width={14.4} height={65.6} rx={6.5} fill="#0C0C0E" />
    {/* tail rack + seat hump behind the tank */}
    <path d="M -15 -96 L 15 -96 L 13 -84 L -13 -84 Z" fill="#121214" />
    <Mir>
      {/* mirrors */}
      <Tube d="M 31 -120 L 39.5 -138" w={1.5} c="#1A1B1E" />
      <rect x={34.5} y={-147.5} width={14} height={9.4} rx={3.2} fill="#17181B" stroke={INK} strokeWidth={0.9} />
      <rect x={36} y={-146.2} width={11} height={6.8} rx={2.2} fill="#8FB7DA" />
      <path d="M 36 -141.6 L 47 -143.4 L 47 -139.4 L 36 -139.4 Z" fill="#C9B58C" opacity={0.85} />
      <path d="M 37.4 -145.4 L 40.4 -145.4" stroke="#FFFFFF" strokeWidth={0.8} strokeLinecap="round" opacity={0.8} />
    </Mir>
  </g>
);

export const HimaMid: React.FC = () => (
  <g strokeLinejoin="round">
    {/* radiator + engine block between the forks */}
    <rect x={-11.5} y={-82} width={23} height={22} rx={1.5} fill="#0E0E10" stroke={INK} strokeWidth={0.9} />
    {[-78, -74, -70, -66].map((y) => (
      <line key={y} x1={-10} x2={10} y1={y} y2={y} stroke="#2A2C30" strokeWidth={0.8} />
    ))}
    <Mir>
      {/* engine cases */}
      <path d="M 5 -60 L 17 -60 Q 20.5 -58 20.5 -52 L 19.5 -34 Q 18 -28 12 -27 L 5 -27 Z" fill={ENG} stroke={INK} strokeWidth={0.95} />
      <path d="M 14 -58 Q 18.5 -56 18.5 -51 L 17.6 -35 Q 16.5 -30 13 -29 L 14 -58 Z" fill="#232428" opacity={0.9} />
      <circle cx={13.5} cy={-44} r={4.2} fill="#2A2C30" stroke={INK} strokeWidth={0.6} />
      <circle cx={13.5} cy={-44} r={1.4} fill={ALLOY} />
      {/* radiator shrouds */}
      <path d="M 11.5 -84 L 19 -86 L 20 -66 L 12.5 -61 Z" fill={PANEL} stroke={INK} strokeWidth={0.95} />
      <path d="M 16 -85 L 19 -86 L 20 -66 L 17 -64 Z" fill={PANEL_SH} />
      {/* footpeg */}
      <rect x={20} y={-43} width={10} height={3} rx={1.2} fill="#0E0E10" stroke={INK} strokeWidth={0.6} />
    </Mir>
    {/* bash plate */}
    <path d="M -15 -29 L 15 -29 L 11 -21 L -11 -21 Z" fill={ALLOY} stroke={INK} strokeWidth={0.95} />
    <path d="M -15 -29 L 15 -29 L 14 -27 L -14 -27 Z" fill="#DADDE1" />
    {/* tank: wide shoulders behind the nacelle */}
    <path d="M -17 -108 Q -22.5 -102 -21.5 -91 L -18 -80 L 18 -80 L 21.5 -91 Q 22.5 -102 17 -108 Q 0 -112 -17 -108 Z" fill={BLK} stroke={INK} strokeWidth={1.9} />
    <path d="M -17 -108 Q -22.5 -102 -21.5 -91 L -18 -80 L 18 -80 L 21.5 -91 Q 22.5 -102 17 -108 Q 0 -112 -17 -108 Z" fill={BLK} />
    <path d="M 9 -108.6 Q 18 -106 19.6 -97" fill="none" stroke={BLK_HI} strokeWidth={1.3} strokeLinecap="round" />
    <path d="M -21 -98 Q -21.8 -90 -18 -80 L -11 -80 Q -15.5 -92 -14.5 -106 Z" fill="#08080A" opacity={0.8} />
    <Mir>
      {/* tubular tank guard (the exo-frame) */}
      <Tube d="M 14 -110 L 22.5 -106.5 Q 25.4 -105 25.4 -101 L 25.4 -88 Q 25.4 -84 22 -81.5 L 17 -78" w={2.1} c="#111113" hi="#6A6E76" />
    </Mir>
  </g>
);

/** Front wheel seen head-on, steered `steer` deg (+ = the wheel's leading edge swings to the viewer's left). */
const FrontWheel: React.FC<{steer: number}> = ({steer}) => {
  const a = (Math.abs(steer) * Math.PI) / 180;
  const dir = steer >= 0 ? 1 : -1; // side whose sidewall faces the camera (viewer's right for steer > 0)
  const sd = Math.sin(a);
  const hw = TW * Math.cos(a);
  const rx = R * sd;
  const cx = dir * hw;
  const rimR = R - 8.2;
  return (
    <g>
      {/* silhouette: far sidewall, tread band, near sidewall */}
      <ellipse cx={-cx} cy={-R} rx={rx + 0.6} ry={R} fill={TYRE} stroke={INK} strokeWidth={1.9} />
      <rect x={-hw - 0.4} y={-2 * R} width={hw * 2 + 0.8} height={2 * R} rx={Math.min(hw, 4.6)} fill={TYRE} stroke={INK} strokeWidth={1.9} />
      <ellipse cx={cx} cy={-R} rx={rx + 0.6} ry={R} fill={TYRE} stroke={INK} strokeWidth={1.9} />
      <rect x={-hw} y={-2 * R + 1} width={hw * 2} height={2 * R - 2} rx={Math.min(hw, 4.4)} fill={TYRE} />
      {/* block tread on the face that points at the camera */}
      {Array.from({length: 13}).map((_, i) => {
        const u = (i + 0.5) / 13;
        const y = -R + R * Math.cos(Math.PI * u) * 0.985;
        const h = Math.max(0.7, 3.1 * Math.sin(Math.PI * u));
        const off = (i % 2 ? 1 : -1) * 1.3 - dir * rx * 0.55 * Math.sin(Math.PI * u);
        return (
          <g key={i}>
            <rect x={off - 3.3} y={y - h / 2} width={2.6} height={h} rx={0.5} fill={TYRE_HI} />
            <rect x={off + 0.7} y={y - h / 2} width={2.6} height={h} rx={0.5} fill={TYRE_HI} />
          </g>
        );
      })}
      {sd > 0.12 && (
        <g>
          {/* near sidewall: rim, wire spokes, disc */}
          <ellipse cx={cx} cy={-R} rx={rimR * sd} ry={rimR} fill="#0B0B0D" stroke="#3B3D42" strokeWidth={2.2} />
          {Array.from({length: 12}).map((_, i) => {
            const t = (i / 12) * Math.PI * 2 + 0.3;
            return <line key={i} x1={cx} y1={-R} x2={cx + Math.cos(t) * rimR * sd * 0.94} y2={-R + Math.sin(t) * rimR * 0.94} stroke="#9CA1A7" strokeWidth={0.5} opacity={0.8} />;
          })}
          <ellipse cx={cx} cy={-R} rx={13.6 * sd} ry={13.6} fill="none" stroke="#8E9399" strokeWidth={2.4} />
          <ellipse cx={cx} cy={-R} rx={4.4 * sd} ry={4.4} fill="#2A2C30" stroke={INK} strokeWidth={0.7} />
        </g>
      )}
    </g>
  );
};

export const HimaFrontLayer: React.FC<{steer?: number; headlight?: boolean; frame?: number}> = ({steer = 0, headlight = true}) => {
  const a = (steer * Math.PI) / 180;
  const cs = Math.cos(a);
  // the steered assembly foreshortens a little and swings toward the turn
  const sw = -Math.sin(a) * 3.2;
  return (
    <g strokeLinejoin="round">
      <Mir>
        {/* crash guard: the part the bike rests on */}
        <Tube d="M 8 -82 L 29.5 -72 Q 35.5 -69.5 35.5 -63 L 35.5 -46 Q 35.5 -39.5 29.5 -37 L 13 -30" w={3} c="#17181C" hi="#7C8088" />
        <Tube d="M 20 -76.4 L 20 -34.6" w={1.5} c="#17181C" />
      </Mir>
      <g transform={`translate(${sw.toFixed(2)} 0)`}>
        <FrontWheel steer={steer} />
        <g transform={`scale(${(0.86 + 0.14 * cs).toFixed(3)} 1)`}>
          <Mir>
            {/* USD fork: chrome slider + guard below, fat black tube above */}
            <path d="M 8.6 -34.8 L 12.6 -34.8 L 12.4 -64 L 8.8 -64 Z" fill="#C8CCD1" stroke={INK} strokeWidth={0.7} />
            <path d="M 7.6 -47 L 13.6 -47 L 13.6 -66 Q 10.6 -68.4 7.6 -66 Z" fill="#141416" stroke={INK} strokeWidth={0.9} />
            <path d="M 7.4 -66 L 13.8 -66 L 13.8 -112 L 7.4 -112 Z" fill="#232428" stroke={INK} strokeWidth={0.95} />
            <path d="M 11.6 -66 L 13 -66 L 13 -111 L 11.6 -111 Z" fill="#6A6E76" opacity={0.7} />
            <rect x={6.4} y={-38.5} width={8.4} height={7.4} rx={1.6} fill="#2A2C30" stroke={INK} strokeWidth={0.8} />
          </Mir>
          {/* low hugger over the tyre */}
          <path d="M -9.4 -62 Q -9.6 -77.4 0 -77.8 Q 9.6 -77.4 9.4 -62 L 7 -62 Q 6.6 -73 0 -73.4 Q -6.6 -73 -7 -62 Z" fill="#101012" stroke={INK} strokeWidth={0.9} />
          {/* lower triple clamp */}
          <rect x={-14.6} y={-94.5} width={29.2} height={4.6} rx={1.6} fill="#17181B" stroke={INK} strokeWidth={0.8} />
        </g>
        {/* handlebar, grips, handguards (turn with the steering) */}
        <g transform={`scale(${(0.8 + 0.2 * cs).toFixed(3)} 1)`}>
          <Tube d="M -45 -119.4 L -30 -121.4 Q -15 -122.4 -9 -116.4 L 9 -116.4 Q 15 -122.4 30 -121.4 L 45 -119.4" w={2.3} c="#1A1B1E" hi="#6A6E76" />
          <Mir>
            <path d="M 29.5 -128 L 45.6 -127 Q 49.4 -120.4 46 -112.6 L 32.4 -111.6 Q 28.6 -119.6 29.5 -128 Z" fill="#17181B" stroke={INK} strokeWidth={1.9} />
            <path d="M 29.5 -128 L 45.6 -127 Q 49.4 -120.4 46 -112.6 L 32.4 -111.6 Q 28.6 -119.6 29.5 -128 Z" fill="#1C1D21" />
            <path d="M 31 -126.4 L 44.8 -125.6 Q 45.8 -124 46.2 -122.4 L 30.6 -123.2 Z" fill="#7C8088" opacity={0.85} />
            <path d="M 32.6 -113.6 L 45 -114.4" stroke="#07070A" strokeWidth={1.4} strokeLinecap="round" />
          </Mir>
        </g>
      </g>
      {/* high front mudguard / beak, pointing at the camera */}
      <path d="M -9.6 -92 L 9.6 -92 L 7 -81.4 Q 0 -78.4 -7 -81.4 Z" fill={FENDER} stroke={INK} strokeWidth={1.9} />
      <path d="M -9.6 -92 L 9.6 -92 L 7 -81.4 Q 0 -78.4 -7 -81.4 Z" fill={FENDER} />
      <path d="M -8.4 -91 L 8.4 -91 L 7.8 -88.6 L -7.8 -88.6 Z" fill={BLK_HI} opacity={0.8} />
      <path d="M -7 -81.4 Q 0 -78.4 7 -81.4 L 7.6 -83.6 Q 0 -80.8 -7.6 -83.6 Z" fill="#0E0E10" />
      <Mir>
        {/* indicators */}
        <Tube d="M 11 -98.6 L 17.4 -98.2" w={1.3} c="#17181B" />
        <ellipse cx={19.4} cy={-98.2} rx={2.7} ry={2} fill={AMBER} stroke={INK} strokeWidth={0.7} />
        <ellipse cx={18.8} cy={-98.8} rx={0.9} ry={0.6} fill="#FFE3A8" />
      </Mir>
      {/* nacelle + round LED headlamp */}
      <path d="M -11.6 -115 L 11.6 -115 L 12.6 -98 Q 8 -91.4 0 -91 Q -8 -91.4 -12.6 -98 Z" fill="#17181B" stroke={INK} strokeWidth={1.9} />
      <path d="M -11.6 -115 L 11.6 -115 L 12.6 -98 Q 8 -91.4 0 -91 Q -8 -91.4 -12.6 -98 Z" fill="#1C1D21" />
      {headlight && <circle cx={0} cy={-103} r={15} fill={LAMP} opacity={0.2} />}
      <circle cx={0} cy={-103} r={9.3} fill="#0A0A0C" stroke={INK} strokeWidth={0.9} />
      <circle cx={0} cy={-103} r={8} fill={headlight ? LAMP : '#3C4048'} />
      <circle cx={0} cy={-103} r={8} fill="none" stroke={headlight ? '#FFFFFF' : '#6A6E76'} strokeWidth={1.1} opacity={0.9} />
      <path d="M -8 -103 L 8 -103" stroke="#17181B" strokeWidth={1.5} />
      <path d="M -5.6 -106.6 Q 0 -109.6 5.6 -106.6" fill="none" stroke={headlight ? '#FFFFFF' : '#8A8E96'} strokeWidth={1} strokeLinecap="round" opacity={0.9} />
      {/* smoked rally screen */}
      <path d="M -11.4 -115 L 11.4 -115 L 9.8 -132.6 Q 0 -136 -9.8 -132.6 Z" fill="#20262D" opacity={0.82} stroke={INK} strokeWidth={0.95} />
      <path d="M 3 -131.6 Q 7.4 -131 8.4 -129 L 9.6 -117 L 6 -117 Z" fill="#9FC4E2" opacity={0.35} />
      <path d="M -8.6 -130.4 L -9.8 -117" stroke="#FFFFFF" strokeWidth={0.6} opacity={0.35} />
    </g>
  );
};

/** The whole bike with no rider (parked / fallen). */
export const HimaFrontBike: React.FC<{lean?: number; steer?: number; headlight?: boolean; shadow?: boolean}> = ({lean = 0, steer = 0, headlight = false, shadow = true}) => {
  const top = leanPt(lean, [0, -120]);
  return (
    <g>
      {shadow && <ellipse cx={top[0] * 0.5} cy={1} rx={30 + Math.abs(top[0]) * 0.55} ry={5.5} fill="#0D0D0D" opacity={0.26} />}
      <g transform={leanT(lean)}>
        <HimaBack />
        <HimaMid />
        <HimaFrontLayer steer={steer} headlight={headlight} />
      </g>
    </g>
  );
};

// ── the rider on the front-view bike ────────────────────────────────────────────────────────────
const HIP: V2 = [9.5, -90];
const PEG: V2 = [25.5, -44.5];

/** front-view boot seen sole-on (on a peg or reaching for the ground), centre-bottom at (0,0) */
const BootFront: React.FC<{look: RiderLook; rot?: number}> = ({look, rot = 0}) => (
  <g transform={`rotate(${rot})`}>
    <path d="M -6.6 -17 L 6.6 -17 L 7.4 -3 Q 7.6 0.4 4 0.6 L -4 0.6 Q -7.6 0.4 -7.4 -3 Z" fill={look.boots.base} stroke={INK} strokeWidth={0.95} strokeLinejoin="round" />
    <path d="M -6.6 -17 L -2.6 -17 L -3 0.4 L -4 0.6 Q -7.6 0.4 -7.4 -3 Z" fill="#000" opacity={0.28} />
    <path d="M -6.7 -17 L 6.7 -17 L 6.9 -13.4 L -6.9 -13.4 Z" fill={look.boots.accent} />
    <path d="M -6.6 -4.4 Q 0 -7 6.6 -4.4 L 7.4 -1.4 Q 0 -3.4 -7.4 -1.4 Z" fill={look.boots.accent} />
    <rect x={-7.4} y={-1.4} width={14.8} height={2.4} rx={1} fill={INK} />
  </g>
);

/** One leg from the hip to a foot point (bike-local or world cm). `out` = which way the knee bends (±1). */
const LegFront: React.FC<{look: RiderLook; hip: V2; foot: V2; thigh: number; out: 1 | -1; bootRot?: number}> = ({look, hip, foot, thigh, out, bootRot = 0}) => {
  const ankle: V2 = [foot[0], foot[1] - 15];
  const knee = bend(hip, ankle, thigh, 41, out) as V2;
  return (
    <g>
      <Limb pts={[hip, knee, ankle]} w={[17, 13.6]} fill={look.pants} />
      <g transform={`translate(${knee[0]} ${knee[1]})`}>
        <rect x={-6} y={-7} width={12} height={14} rx={4.8} fill={look.jacket.trim} stroke={INK} strokeWidth={0.95} />
        <path d="M -5.6 -1.4 L 5.6 -1.4 M -5.6 2.6 L 5.6 2.6" stroke={INK} strokeWidth={0.5} opacity={0.7} />
      </g>
      <g transform={`translate(${foot[0]} ${foot[1]})`}>
        <BootFront look={look} rot={bootRot} />
      </g>
    </g>
  );
};

/** keyframe curve: [[t, v], ...] with smooth interpolation */
const keys = (t: number, k: [number, number][], ease: (u: number) => number = (u) => u * u * (3 - 2 * u)) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (t <= k[i][0]) {
      const u = (t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]);
      return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * ease(u);
    }
  }
  return k[k.length - 1][1];
};

/**
 * THE TIP-OVER. `t` = frames relative to the thud (t = 0: the crash guard touches down).
 *   t −26…−17  nearly stopped at full lock, wobbling
 *   t −17…−13  the lean passes the point of no return, the inside foot dabs
 *   t −13…−6   he holds it for a moment (too heavy), slides off the seat
 *   t −6…0     lets go and steps clear while the bike lays itself down on its guard
 *   t 0…+12    settles (tiny rebound, bars flop to the lock), he lands two steps away, unhurt
 * After that the Creator stands beside it. `lift` (0..1) raises the bike again (engine off, both
 * hands, legs doing the work) and `park` puts it on its stand.
 */
export const TIP_REST = 50; // deg: resting on the crash guard
export const TIP_RIDER_X = -150; // cm: where he ends up standing
export type TipActing = {pose?: ArmPose; poseFrom?: ArmPose; poseMix?: number; headTurn?: number; headPitch?: number; headTilt?: number; shrug?: number; mood?: Mood};
export const TipOver: React.FC<{
  look: RiderLook;
  /** frames relative to the thud */
  t: number;
  /** render frame (idle motion, emotes) */
  frame: number;
  /** 0..1 the lift back up (after the fall) */
  lift?: number;
  /** 0..1 on its stand, rider stepped back */
  park?: number;
  /** acting of the standing rider once he is clear (t > 8) */
  act?: TipActing;
  emotes?: {kind: EmoteKind; at: number; dur?: number}[];
  headlight?: boolean;
}> = ({look, t, frame, lift = 0, park = 0, act = {}, emotes = [], headlight}) => {
  const wob = keys(t, [[-26, -2], [-23, 3.5], [-20, -1], [-17, 6], [-13, 14], [-9, 18.5], [-6, 22]]);
  const fall = t <= -6 ? wob : t <= 0 ? 22 + (TIP_REST + 2.5 - 22) * ((t + 6) / 6) ** 2.1 : TIP_REST + 2.5 * Math.exp(-t / 2.6) * Math.cos(t * 0.95);
  // the lift: stalls a third of the way, then comes up; park = over centre onto the side stand
  const liftK = keys(lift, [[0, 0], [0.3, 0.3], [0.42, 0.26], [1, 1]]);
  const lean = fall * (1 - liftK) - 7 * park;
  const steer = t < -6 ? 30 + 5 * Math.sin((t + 26) * 0.8) : (30 + 9 * ramp(t, -6, 3)) * (1 - 0.5 * liftK) * (1 - park) + 18 * park;
  const creep = 16 * (1 - ramp(t, -26, -12, EASE.out));
  const lamp = headlight ?? t < 16;

  // ── rider ──
  const seated = t < -6;
  const dab = ramp(t, -17, -13, EASE.out);
  const slide = ramp(t, -10, -6, EASE.inOut);
  const hipL = leanPt(lean, [-HIP[0] - 7 * slide, HIP[1] + 2 * slide]);
  const hipR = leanPt(lean, [HIP[0] - 7 * slide, HIP[1] + 2 * slide]);
  const seat = leanPt(lean, [-7 * slide, -91]);
  const pegL = leanPt(lean, [-PEG[0], PEG[1]]);
  const pegR = leanPt(lean, PEG);
  const ground: V2 = [-60, 0];
  const footL: V2 = [pegL[0] + (ground[0] - pegL[0]) * dab, pegL[1] + (ground[1] - pegL[1]) * dab - 9 * Math.sin(Math.PI * dab)];
  const torsoRot = -lean * (0.72 - 0.3 * slide) + 3 * Math.sin(t * 1.3) * (1 - dab);
  const seatedTilt = -lean * 0.25 + 5 * dab;

  // standing: hop clear (t −6 … +2), then walk in for the lift
  const hop = ramp(t, -6, 3, (u) => u * u * (3 - 2 * u));
  const air = Math.sin(Math.PI * ramp(t, -6, 3, (u) => u));
  const walkIn = ramp(lift, 0, 0.16, EASE.inOut);
  const top = leanPt(lean, [-46, -112]); // the low bar end he pushes on
  const pushX = Math.min(-66, top[0] - 34);
  const xClear = -64 + (TIP_RIDER_X + 64) * hop;
  const stepBack = ramp(park, 0, 1, EASE.inOut);
  const sx = lift > 0 || park > 0 ? TIP_RIDER_X + (pushX - TIP_RIDER_X) * walkIn - 38 * stepBack : xClear;
  const sy = -11 * air;
  const srot = lift > 0 && park <= 0 ? 15 * Math.sin(Math.PI * Math.min(1, liftK * 0.9 + 0.1)) * walkIn : -15 * (1 - hop);
  const landing = Math.max(0, 1 - Math.abs(t - 4) / 3);
  const a: TipActing = t < 8 && lift <= 0 ? {pose: 'calmDown', headTurn: 0.5 * hop, headPitch: 0.3 * hop, shrug: 0.5} : act;

  const e0 = emotes.find((e) => frame >= e.at && frame < e.at + (e.dur ?? 34));
  const em = e0 ? {...e0, size: 1.45} : undefined;
  const shadowTop = leanPt(lean, [0, -120]);
  return (
    <g>
      <ellipse cx={creep + shadowTop[0] * 0.5} cy={1} rx={30 + Math.abs(shadowTop[0]) * 0.55} ry={5.5} fill="#0D0D0D" opacity={0.26} />
      <g transform={`translate(${creep.toFixed(2)} 0)`}>
        <g transform={leanT(lean)}>
          <HimaBack />
        </g>
        {seated && (
          <g transform={`translate(${seat[0].toFixed(2)} ${(seat[1] + 91).toFixed(2)}) rotate(${torsoRot.toFixed(2)} 0 -91) translate(0 -38)`}>
            <SeatedFront look={look} frame={frame} pose="shrug" poseFrom="handsOnHips" poseMix={0.86} energy={0} breathe={false} tableY={-50} tableDepth={0} headTilt={seatedTilt} headPitch={0.25 + 0.25 * dab} headTurn={-0.35 * dab} shrug={-0.5 + 0.7 * dab} tic={false} emote={em} />
          </g>
        )}
        <g transform={leanT(lean)}>
          <HimaMid />
        </g>
        {seated && (
          <g>
            <LegFront look={look} hip={hipR} foot={[pegR[0], pegR[1] + 15]} thigh={24} out={1} />
            <LegFront look={look} hip={hipL} foot={[footL[0], footL[1] + (1 - dab) * 15]} thigh={24 + 17 * dab} out={-1} bootRot={-12 * dab} />
          </g>
        )}
        <g transform={leanT(lean)}>
          <HimaFrontLayer steer={steer} headlight={lamp} />
        </g>
      </g>
      {!seated && (
        <g transform={`translate(${sx.toFixed(2)} ${sy.toFixed(2)}) rotate(${srot.toFixed(2)}) scale(1 ${(1 - 0.05 * landing).toFixed(3)})`}>
          <ellipse cx={0} cy={1 - sy} rx={24} ry={4.4} fill="#0D0D0D" opacity={0.22} />
          <RiderFront look={look} frame={frame} pose={a.pose ?? 'idle'} poseFrom={a.poseFrom} poseMix={a.poseMix} headTurn={a.headTurn ?? 0} headPitch={a.headPitch ?? 0} headTilt={a.headTilt ?? 0} shrug={a.shrug ?? 0} mood={a.mood} emote={em} />
        </g>
      )}
    </g>
  );
};
