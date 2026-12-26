import React, {useId} from 'react';
import {staticFile} from 'remotion';
import {CAPTAIN, Mood, RiderLook} from '../characters/looks';
import {cleanId} from '../characters/parts/geom';
import {CONTOUR, DETAIL, INK, RIM} from '../characters/parts/ink';
import {isDark, lightOf, shadowOf} from '../characters/parts/color';
import {Limb} from '../characters/parts/Limb';
import {HandArt, HandArtKind} from './GloveHand';
import {HelmetRear, HELMET_REAR_NECK} from './HelmetRear';
import {R15Far, R15Near, R15Shadow, R15_TAIL_LAMP} from './R15Rear';
import {RoninFar, RoninNear, RoninShadow} from './RoninRear';
import {ClassicFar, ClassicNear, ClassicShadow, CLASSIC_TAIL_LAMP} from './ClassicRear';
import {CrewFar, CrewNear, CrewShadow} from './CrewRear';
import {Emote} from '../characters/v3/Emote';
import {gearOf} from '../characters/v3ride/gear';
import {has} from '../characters/v3ride/kit';
import type {RideEmote} from '../characters/v3ride/RiderSideV3';
import {PriyaBootRear, PriyaLegRearPrint} from '../characters/v3ride/Ep09PriyaRear';
import {RearBackArt, RearBuild, RearGear, RearHelmetExtras, RearNeck, RearToolRoll, rearBuild, rearIdle} from '../characters/v3ride/RearV3';
import {Cam, P3, V, a3, cross3, f2, frameMatrix, l3, m3, makeCam, n3, nlerp3, rotZ, s3, smoothClosed, smoothOpen} from './cam';

/**
 * RiderRear — the Captain on his black Ronin, seen from BEHIND (what the following rider sees).
 *
 * UNITS / ORIGIN: cm, returns a <g>. Origin = rear-tyre contact patch on the ground; +y down.
 * Scale it like the other characters (e.g. `translate(540 1700) scale(8)`).
 * Rough screen extents at scale 1 (view 'rear34'): x −75 … +45, y −182 (helmet top / raised hand −205) … 0.
 * View 'rear34' (default): camera ~14° to the rider's left + 5° above → a sliver of the bike's left side.
 * View 'rear': square-on from behind.
 * `bike` (default 'ronin'): 'r15' swaps in the faired R15 (R15Rear.tsx) and re-poses the rider into a sport
 * tuck: low clip-on grips, rear-set pegs, upper body foreshortened / pitched forward, helmet tucked low.
 * 'classic' swaps in Plan's Classic-350-style retro (ClassicRear.tsx, Halcyon green): upright seat, wide
 * pulled-back chrome bar, pegs further forward and lower (pass look={PLAN} patch={false}).
 * `rider={false}` draws the bike alone (riderless chase plate).
 *
 * Right hand always stays on the throttle grip. The LEFT arm (viewer's left) signals, matching the MSF
 * group-riding hand signals:
 *   singleFile – arm straight up, index finger up         staggered – arm straight up, index + middle up
 *   slowDown   – arm straight out to the side, palm down, swinging downward (frame-driven loop)
 *   stop       – arm straight down, palm facing back (toward the viewer)
 *   stopFist   – R4GE crew STOP: upper arm out to the side, forearm straight up (an "L"), closed fist,
 *                back of the fist toward the viewer, held still
 * Blend between poses with poseFrom / poseMix (0 = poseFrom, 1 = pose). The arm swings out a little
 * mid-blend so it never passes through the body; the hand shape switches at mix 0.5.
 */
export type SignalPose = 'grip' | 'singleFile' | 'staggered' | 'slowDown' | 'stop' | 'stopFist';

export type RiderRearProps = {
  frame: number;
  pose: SignalPose;
  poseFrom?: SignalPose;
  poseMix?: number;
  look?: RiderLook;
  view?: 'rear34' | 'rear';
  /** deg, + = helmet tilts toward the viewer's right */
  headTilt?: number;
  /** −1…1, + = rider looks to his right (viewer's right); −1 = shoulder check left */
  headTurn?: number;
  /** tail lamp lit */
  brake?: boolean;
  /** flat ground shadow (default true) */
  shadow?: boolean;
  /** R4GE wordmark patch (supplied PNG) high on the jacket back (default true) */
  patch?: boolean;
  /** frames per slow-down swing (default 24) */
  swingPeriod?: number;
  /** tiny suspension / breathing motion (default true) */
  ride?: boolean;
  /** colour of a crisp key-side silhouette rim (no glow) to separate the all-black rider + bike from
   *  dark backgrounds, e.g. '#9BA3AD' or COLORS.red. Default: none. */
  rim?: string;
  /** which bike: the Captain's Ronin (default) or the R15 (sport tuck) */
  bike?: RearBike;
  /** r15 only: paint scheme of the bike ('greypink' | 'pink' = the custom R15); default = the black bike */
  bikeLivery?: string;
  /** draw the rider (default true); false = bike only */
  rider?: boolean;
  /** ART-V3 (looks with traits): body language. worried = shoulders up, proud = head high, sleepy = head droops */
  mood?: Mood;
  /** ART-V3: where the helmet points, [yaw −1..1 (+ = rider's right), pitch −1..1 (+ = down)]; adds to headTurn */
  gaze?: [number, number];
  /** ART-V3: an emotion mark popping beside the helmet (v3/Emote): {kind, at, dur?, side?} */
  emote?: RideEmote;
  /** ART-V3: road dust on the lower back 0..1 */
  dust?: number;
  /** ART-V3: character idle (helmet habits) 0 = off, default 1 */
  idle?: number;
  /** ART-V3: seat luggage (Plan's tool roll on the Classic), default true */
  luggage?: boolean;
};

/** 'cb350rs' (and the other crew bikes with a solid model) are drawn by CrewRear */
export type RearBike = 'ronin' | 'r15' | 'classic' | CrewRearBike;
type CrewRearBike = 'cb350rs' | 'himalayan' | 'xpulse210' | 'hunter350';

export const RIDER_REAR_VIEWS = {rear34: {yaw: 11, pitch: 6}, rear: {yaw: 0, pitch: 6}} as const;

// ------------------------------------------------------------------ skeleton (world cm)
const UPPER = 28.5;
const FORE = 25.5;

type Skel = {
  SHOULDER: P3;
  HEAD: P3;
  HIP: P3;
  KNEE: P3;
  ANKLE: P3;
  L_GRIP_WRIST: P3;
  R_GRIP_WRIST: P3;
  /** upper-body remap (identity for the Ronin): y squashed about the hip by k, z pushed forward by dz + rise·s */
  k: number;
  dz: number;
  s: number;
  /** boots / pegs moved along z (rear-sets) */
  legDz: number;
  /** boots / pegs moved along y (+ = lower), default 0 */
  legDy?: number;
  tailLamp: P3;
};

const HIP_Y = -90;
const upperMap = (sk: Pick<Skel, 'k' | 'dz' | 's'>) => (p: P3): P3 =>
  sk.k === 1 && sk.dz === 0 && sk.s === 0 ? p : [p[0], HIP_Y + (p[1] - HIP_Y) * sk.k, p[2] + sk.dz + (HIP_Y - p[1]) * sk.s];

const RONIN_SK: Skel = {
  SHOULDER: [19.6, -137.5, 62],
  HEAD: [0, -161.5, 69],
  HIP: [11.5, -90, 40],
  KNEE: [21, -88, 79],
  ANKLE: [18, -44, 57],
  L_GRIP_WRIST: [-33.5, -108, 87],
  R_GRIP_WRIST: [33.5, -108, 87],
  k: 1,
  dz: 0,
  s: 0,
  legDz: 0,
  tailLamp: [0, -80.6, -27],
};

// R15 tuck (side pose: hip (33,−90), 40° lean, grips (96,−92), pegs (43,−37)): back ≈ 0.84 as tall seen from
// behind, shoulders ~4 cm further forward, helmet dropped in between them.
const R15_MAP = {k: 0.84, dz: -7, s: 0.24};
const R15_SK: Skel = {
  SHOULDER: upperMap(R15_MAP)([19.6, -137.5, 62]),
  HEAD: [0, -143.5, 82],
  HIP: [11.5, -90, 33],
  KNEE: [21.5, -82, 71],
  ANKLE: [18, -44, 48],
  L_GRIP_WRIST: [-30.5, -94.4, 94],
  R_GRIP_WRIST: [30.5, -94.4, 94],
  ...R15_MAP,
  legDz: -9,
  tailLamp: R15_TAIL_LAMP,
};
// Classic 350 (side pose: hip (37…40, −87.5), upright 5–17° lean, wide pulled-back grips (89, −100), pegs (59, −30)):
// upper body as the Ronin but sitting ~3 cm further back, grips wider / lower / further back, knees lower,
// pegs 7 cm forward and 6.5 cm lower.
const CLASSIC_MAP = {k: 1, dz: -3, s: 0};
const CLASSIC_SK: Skel = {
  SHOULDER: upperMap(CLASSIC_MAP)([19.6, -137.5, 62]),
  HEAD: upperMap(CLASSIC_MAP)([0, -161.5, 69]),
  HIP: [11.5, -88, 37],
  KNEE: [21.5, -81, 78],
  ANKLE: [18, -37.5, 64],
  L_GRIP_WRIST: [-34.5, -101.6, 82],
  R_GRIP_WRIST: [34.5, -101.6, 82],
  ...CLASSIC_MAP,
  legDz: 7,
  legDy: 6.5,
  tailLamp: CLASSIC_TAIL_LAMP,
};
// CB350RS (side pose: hip (41, −89), 11° lean, wide grips (95, −107), pegs (54, −36)): the Ronin's upright seat,
// grips a touch wider and further forward, pegs 2 cm forward and 3.5 cm lower.
const CB350_SK: Skel = {
  ...RONIN_SK,
  HIP: [11.5, -89, 41],
  KNEE: [21, -86.5, 78],
  ANKLE: [18, -40.5, 59],
  L_GRIP_WRIST: [-35, -109.4, 89],
  R_GRIP_WRIST: [35, -109.4, 89],
  legDz: 2,
  legDy: 3.5,
  tailLamp: [0, -79.1, -14.2],
};
// Himalayan (side pose: hip (44, −90.5), grips (99, −116) wide and high, pegs (54, −42.5)) and Xpulse
// (hip (44, −91), grips (92, −113), pegs (52, −41.5)): the Ronin's upright seat, taller and wider bars.
const HIMALAYAN_SK: Skel = {
  ...RONIN_SK,
  SHOULDER: [19.6, -137.5, 65],
  HEAD: [0, -161.5, 72],
  HIP: [11.5, -90.5, 44],
  KNEE: [21, -88, 82],
  ANKLE: [18, -47, 59],
  L_GRIP_WRIST: [-39.6, -118, 93],
  R_GRIP_WRIST: [39.6, -118, 93],
  dz: 3,
  legDz: 2,
  legDy: -3,
  tailLamp: [0, -85.8, -26.5],
};
const XPULSE_SK: Skel = {
  ...RONIN_SK,
  SHOULDER: [19.6, -137.5, 64],
  HEAD: [0, -161.5, 71],
  HIP: [11.5, -91, 44],
  KNEE: [21, -88, 81],
  ANKLE: [18, -46, 57],
  L_GRIP_WRIST: [-37.6, -115, 86.6],
  R_GRIP_WRIST: [37.6, -115, 86.6],
  dz: 2,
  legDz: 0,
  legDy: -2,
  tailLamp: [0, -91.8, -30.8],
};
// Hunter 350 (hip (38, −88), 14° lean, grips (91, −103.4), pegs (50, −36)): lower bar than the CB350RS, a touch further back.
const HUNTER_SK: Skel = {
  ...RONIN_SK,
  SHOULDER: [19.6, -137, 61],
  HEAD: [0, -161, 68],
  HIP: [11.5, -88, 38],
  KNEE: [21, -85.5, 75],
  ANKLE: [18, -40.5, 55],
  L_GRIP_WRIST: [-35, -105.6, 85],
  R_GRIP_WRIST: [35, -105.6, 85],
  dz: -1,
  legDz: -2,
  legDy: 3.5,
  tailLamp: [0, -82.4, -17.3],
};
const SKEL: Record<RearBike, Skel> = {ronin: RONIN_SK, r15: R15_SK, classic: CLASSIC_SK, cb350rs: CB350_SK, himalayan: HIMALAYAN_SK, xpulse210: XPULSE_SK, hunter350: HUNTER_SK};
type RearLayer = {c: Cam; brake?: boolean; bob?: number};
const CREW_REAR: Record<CrewRearBike, {Far: React.FC<RearLayer & {part: 'front' | 'mid' | 'rear'}>; Near: React.FC<RearLayer>; Shadow: React.FC<{c: Cam; o?: number}>}> = {
  cb350rs: {Far: (p) => <CrewFar bike="cb350rs" {...p} />, Near: (p) => <CrewNear bike="cb350rs" {...p} />, Shadow: (p) => <CrewShadow bike="cb350rs" {...p} />},
  himalayan: {Far: (p) => <CrewFar bike="himalayan" {...p} />, Near: (p) => <CrewNear bike="himalayan" {...p} />, Shadow: (p) => <CrewShadow bike="himalayan" {...p} />},
  xpulse210: {Far: (p) => <CrewFar bike="xpulse210" {...p} />, Near: (p) => <CrewNear bike="xpulse210" {...p} />, Shadow: (p) => <CrewShadow bike="xpulse210" {...p} />},
  hunter350: {Far: (p) => <CrewFar bike="hunter350" {...p} />, Near: (p) => <CrewNear bike="hunter350" {...p} />, Shadow: (p) => <CrewShadow bike="hunter350" {...p} />},
};

type ArmState = {u: P3; f: P3; hf: P3; palm: P3; kind: HandArtKind};

/** two-bone IK: directions of upper arm & forearm reaching from S to W, elbow toward `pole` */
const ik = (S: P3, W: P3, pole: P3): {u: P3; f: P3} => {
  const d = s3(W, S);
  const dist = Math.min(l3(d), UPPER + FORE - 0.05);
  const ax = n3(d);
  const a = (UPPER * UPPER - FORE * FORE + dist * dist) / (2 * dist);
  const h = Math.sqrt(Math.max(0, UPPER * UPPER - a * a));
  const pp = n3(s3(pole, m3(ax, pole[0] * ax[0] + pole[1] * ax[1] + pole[2] * ax[2])));
  const E = a3(S, a3(m3(ax, a), m3(pp, h)));
  const Wd = a3(S, m3(ax, dist));
  return {u: n3(s3(E, S)), f: n3(s3(Wd, E))};
};

const gripsOf = (sk: Skel, out = 0, dropL = 0) => ({
  L: ik([-sk.SHOULDER[0], sk.SHOULDER[1] + dropL, sk.SHOULDER[2]], sk.L_GRIP_WRIST, [-0.45 - 0.5 * out, 1, -0.3]),
  R: ik(sk.SHOULDER, sk.R_GRIP_WRIST, [0.45 + 0.5 * out, 1, -0.3]),
});
type Grips = ReturnType<typeof gripsOf>;
const GRIPS: Record<RearBike, Grips> = {ronin: gripsOf(RONIN_SK), r15: gripsOf(R15_SK), classic: gripsOf(CLASSIC_SK), cb350rs: gripsOf(CB350_SK), himalayan: gripsOf(HIMALAYAN_SK), xpulse210: gripsOf(XPULSE_SK), hunter350: gripsOf(HUNTER_SK)};

/**
 * ART-V3: the skeleton re-built for a look with traits (shoulder width, torso height, posture). The grips
 * and pegs never move, so gloves stay on the bars and boots on the pegs; arms are re-solved with IK.
 * Looks without traits get the stock skeleton back untouched.
 */
const skelFor = (bike: RearBike, look: RiderLook | undefined, mood?: Mood): {sk: Skel; grips: Grips; rb: RearBuild | null} => {
  const base = SKEL[bike];
  if (!look || !look.traits) return {sk: base, grips: GRIPS[bike], rb: null};
  const rb = rearBuild(look, mood);
  const up = (y: number) => HIP_Y + (y - HIP_Y) * rb.tk;
  const sk: Skel = {
    ...base,
    SHOULDER: [base.SHOULDER[0] * rb.sK, up(base.SHOULDER[1]) - rb.shrug, base.SHOULDER[2] + rb.round - rb.back],
    HEAD: [base.HEAD[0], up(base.HEAD[1]) - rb.headUp - rb.shrug * 0.3, base.HEAD[2] + rb.headFwd - rb.back * 0.9],
    KNEE: [base.KNEE[0] + rb.kneeOut, base.KNEE[1], base.KNEE[2]],
  };
  return {sk, grips: gripsOf(sk, rb.elbowOut, rb.drop), rb};
};

/** slow-down swing: 0 = arm level, 1 = bottom of the stroke. Quick down-stroke, softer return. */
const swingWave = (frame: number, period: number) => {
  const ph = (((frame % period) + period) % period) / period;
  const e = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, x)));
  return ph < 0.42 ? e(ph / 0.42) : 1 - e((ph - 0.42) / 0.58);
};

const leftArm = (pose: SignalPose, frame: number, period: number, gripL: Grips['L']): ArmState => {
  switch (pose) {
    case 'grip':
      return {u: gripL.u, f: gripL.f, hf: n3([-0.1, 0.12, 1]), palm: n3([0.42, 0.86, 0.3]), kind: 'fist'};
    case 'singleFile':
    case 'staggered':
      return {u: n3([-0.17, -1, 0.02]), f: n3([-0.06, -1, -0.03]), hf: [-0.02, -1, 0], palm: [0, 0, 1], kind: pose === 'singleFile' ? 'indexUp' : 'twoUp'};
    case 'slowDown': {
      const w = swingWave(frame, period);
      const th = 4 + 34 * w; // deg below horizontal
      const lag = swingWave(frame - period * 0.08, period);
      const out = (deg: number, z = 0): P3 => n3([-Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180), z]);
      return {u: out(th, 0.1), f: out(th + 5, 0.04), hf: out(th + 9 + 10 * lag), palm: n3([0, 1, 0.85]), kind: 'flat'};
    }
    case 'stopFist':
      return {u: n3([-1, 0.04, 0.1]), f: n3([-0.04, -1, 0.02]), hf: [-0.02, -1, 0], palm: [0, 0, 1], kind: 'fist'};
    case 'stop':
      return {u: n3([-0.33, 1, 0.07]), f: n3([-0.22, 1, 0.0]), hf: n3([-0.16, 1, -0.02]), palm: n3([0.14, 0, -1]), kind: 'palm'};
  }
};

const mixArm = (p: ArmState, q: ArmState, t: number): ArmState => {
  // swing the arm out a little mid-blend so the hand never cuts through torso / helmet
  const k = Math.sin(Math.PI * t);
  const bias: P3 = [-0.55 * k, 0, -0.15 * k];
  return {
    u: n3(a3(nlerp3(p.u, q.u, t), bias)),
    f: n3(a3(nlerp3(p.f, q.f, t), m3(bias, 0.6))),
    hf: nlerp3(p.hf, q.hf, t),
    palm: nlerp3(p.palm, q.palm, t),
    kind: t < 0.5 ? p.kind : q.kind,
  };
};

// ------------------------------------------------------------------ drawing helpers
const handMatrix = (c: Cam, W: P3, hf: P3, palm: P3, kind: HandArtKind, mirror = false) => {
  // dorsal art: +x = thumb side, with cross(+x, toWrist) = palm normal. palm art: +x = pinky side.
  const toWrist = m3(hf, -1);
  let tx = n3(cross3(toWrist, palm));
  if (kind === 'palm') tx = m3(tx, -1);
  if (mirror) tx = m3(tx, -1); // right glove = mirrored art (caller adds scale(-1 1))
  const O = c.p(W);
  const e = 0.5;
  const ax = (d: P3, min: number): V => {
    const q = c.p(a3(W, m3(d, e)));
    let v: V = [(q[0] - O[0]) / e, (q[1] - O[1]) / e];
    const l = Math.hypot(v[0], v[1]);
    // readability cheat: never let the glove collapse to a sliver when it points at / away from the camera
    if (l < min) v = l > 1e-4 ? [(v[0] / l) * min, (v[1] / l) * min] : [0, min];
    return v;
  };
  const X = ax(tx, 0.55);
  let Y = ax(toWrist, 0.5);
  // seen almost end-on (fist on the grip): fall back to a squat back-of-hand view instead of a sliver
  const lx = Math.hypot(X[0], X[1]);
  const ly = Math.hypot(Y[0], Y[1]);
  const sin = (X[0] * Y[1] - X[1] * Y[0]) / (lx * ly);
  if (sin < 0.55) {
    const k = Math.max(ly, 0.62) / lx;
    const P: V = [-X[1] * k, X[0] * k];
    const t = Math.max(0, Math.min(1, (0.55 - sin) / 0.3));
    Y = [Y[0] + (P[0] - Y[0]) * t, Y[1] + (P[1] - Y[1]) * t];
  }
  return `matrix(${X[0].toFixed(4)} ${X[1].toFixed(4)} ${Y[0].toFixed(4)} ${Y[1].toFixed(4)} ${O[0].toFixed(3)} ${O[1].toFixed(3)})`;
};

const Arm: React.FC<{c: Cam; look: RiderLook; S: P3; st: ArmState; side: -1 | 1; rb?: RearBuild | null}> = ({c, look, S, st, side, rb = null}) => {
  const k = rb ? rb.limb : 1;
  const padK = rb ? rb.pad : 1;
  const cut = rb ? gearOf(look).cut : null;
  const E = a3(S, m3(st.u, UPPER));
  const W = a3(E, m3(st.f, FORE));
  const S2 = c.p(S);
  const E2 = c.p(E);
  const cuff = a3(W, m3(st.f, -2.2));
  const C2 = c.p(cuff);
  const j = look.jacket;
  const rimC = isDark(j.base) ? lightOf(j.base, 0.35) : RIM;
  const ua = (Math.atan2(E2[1] - S2[1], E2[0] - S2[0]) * 180) / Math.PI;
  const hand = (
    <g transform={handMatrix(c, W, st.hf, st.palm, st.kind, side > 0)}>
      <g transform={side > 0 ? 'scale(-1 1)' : undefined}>
        <HandArt kind={st.kind} look={look} simple />
      </g>
    </g>
  );
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <Limb pts={[S2, E2]} w={11.6 * k} fill={j.base} />
      <Limb pts={[E2, C2]} w={9.8 * k} fill={j.base} />
      {/* elbow armour (V3: a stitched patch on leather / worn textile, nothing on a hoodie sleeve) */}
      <g transform={`translate(${E2[0]} ${E2[1]}) rotate(${ua})`}>
        {cut === 'hoodie' || cut === 'plain' ? (
          <path d={`M -3 ${-3.6 * k} C -1 -1 -1 1 -3 ${3.6 * k} M 0.4 ${-4 * k} C 2 -1 2 1 0.4 ${4 * k}`} fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.6} />
        ) : cut === 'boxy' || cut === 'loose' ? (
          <>
            <ellipse cx={0} cy={0} rx={4.6 * k} ry={4.9 * k} fill={cut === 'boxy' ? shadowOf(j.base) : j.trim} stroke={INK} strokeWidth={CONTOUR} />
            <ellipse cx={0} cy={0} rx={3.4 * k} ry={3.7 * k} fill="none" stroke={lightOf(j.base, 0.3)} strokeWidth={0.3} strokeDasharray="1 0.8" />
          </>
        ) : (
          <>
            <ellipse cx={0} cy={0} rx={4.2 * k} ry={4.8 * k} fill={j.trim} stroke={INK} strokeWidth={CONTOUR} />
            <path d="M -1.6 -3.4 C 0 -4 1.6 -4 2.8 -2.8" fill="none" stroke={lightOf(j.trim, 0.45)} strokeWidth={0.6} />
          </>
        )}
      </g>
      {/* shoulder armour cap */}
      {cut === 'plain' ? (
        // soft textile shoulder with one piped seam and a reflective band below it
        <g transform={`translate(${S2[0] + (E2[0] - S2[0]) * 0.12} ${S2[1] + (E2[1] - S2[1]) * 0.12}) rotate(${ua - 90}) scale(${side * 0.82 * padK} ${0.82 * padK})`}>
          <path d="M -8 -3.2 C -8.2 -8 7.2 -9 8 -3.4 C 8.6 1.6 6.4 5.6 0 6.4 C -6.6 5.6 -8.4 2 -8 -3.2 Z" fill={lightOf(j.base, 0.08)} stroke={INK} strokeWidth={CONTOUR} />
          <path d="M -7.2 1.4 C -3 4 3 4 7.4 1" fill="none" stroke={INK} strokeWidth={1.8} />
          <path d="M -7.2 1.4 C -3 4 3 4 7.4 1" fill="none" stroke={j.panel} strokeWidth={1} />
          <path d="M 2 -7.4 C 6 -6.8 7.6 -4.8 7.8 -2" fill="none" stroke={rimC} strokeWidth={0.8} />
          <path d="M -7 12.6 L 7 12.6" stroke={INK} strokeWidth={3.6} strokeLinecap="butt" />
          <path d="M -7 12.6 L 7 12.6" stroke="#E9EEF2" strokeWidth={2.6} strokeLinecap="butt" />
        </g>
      ) : cut === 'hoodie' ? (
        <g transform={`translate(${S2[0] + (E2[0] - S2[0]) * 0.12} ${S2[1] + (E2[1] - S2[1]) * 0.12}) rotate(${ua - 90}) scale(${side * 0.82} 0.82)`}>
          <path d="M -7.2 3.4 C -3 5.6 3 5.6 7.4 3" fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.75} />
          <path d="M -6.8 5 C -3 7 3 7 7 4.6" fill="none" stroke={lightOf(j.base, 0.3)} strokeWidth={0.3} strokeDasharray="1 0.8" />
        </g>
      ) : (
        <g transform={`translate(${S2[0] + (E2[0] - S2[0]) * 0.12} ${S2[1] + (E2[1] - S2[1]) * 0.12}) rotate(${ua - 90}) scale(${side * 0.82 * padK} ${0.82 * padK})`}>
          <path d="M -8.2 -3.2 C -8.4 -8.4 7.6 -9.4 8.4 -3.4 C 9.2 2.2 6.8 7.2 0 8 C -6.8 7.2 -8.6 2.6 -8.2 -3.2 Z" fill={cut === 'boxy' ? shadowOf(j.panel) : j.panel} stroke={INK} strokeWidth={CONTOUR / 0.82} />
          {cut === 'boxy' ? (
            <path d="M -7 -4 L 1 7 M -3 -7.6 L 6 5 M 2 -8.4 L 8.6 0.6 M -7.6 2 L 3 -8.6 M -4 6.6 L 8 -5.6 M 1.6 7.6 L 8.8 0" fill="none" stroke={lightOf(j.panel, 0.25)} strokeWidth={0.35} opacity={0.9} />
          ) : cut === 'race' ? (
            <>
              <path d="M -5 -4.6 C -3 -7.4 4.4 -7.8 5.6 -4 C 6 -0.6 3.6 2.8 0 3.2 C -3.6 2.8 -5.6 -0.4 -5 -4.6 Z" fill="#C9CDD2" stroke={INK} strokeWidth={DETAIL} />
              <path d="M -3 -5.4 C 0 -6.8 3.4 -6.4 4.6 -4" fill="none" stroke="#FFFFFF" strokeWidth={0.6} />
            </>
          ) : (
            <path d="M -7.6 0.8 C -3 2.8 3 2.8 8.2 0.4 M -6.8 4.4 C -3 6.2 3 6.2 7.2 4" fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.7} />
          )}
          <path d="M 2 -7.4 C 6 -6.8 8 -4.8 8.2 -2" fill="none" stroke={rimC} strokeWidth={0.8} />
        </g>
      )}
      {hand}
    </g>
  );
};

const Leg: React.FC<{c: Cam; look: RiderLook; s: -1 | 1; sk: Skel; k?: number; dust?: number}> = ({c, look, s, sk, k = 1, dust = 0}) => {
  const P = (p: P3): P3 => [p[0] * s, p[1], p[2]];
  const PL = (p: P3): P3 => [p[0] * s, p[1] + (sk.legDy ?? 0), p[2] + sk.legDz]; // boots + pegs follow the (rear-)sets
  const H = c.p(P(sk.HIP));
  const K = c.p(P(sk.KNEE));
  const A = c.p(P(sk.ANKLE));
  const b = look.boots;
  const top0 = c.p(PL([19.4, -62, 62.5])); // boot shaft top (mid-shin)
  const tall = gearOf(look).boot === 'tall'; // Ep09: the shaft runs up to just under the knee
  const top: [number, number] = tall ? [top0[0] + (K[0] - top0[0]) * 0.42, top0[1] + (K[1] - top0[1]) * 0.42] : top0;
  const heel = c.p(PL([18.2, -39.5, 53.5]));
  const toe = c.p(PL([18.6, -37.5, 72]));
  const peg0 = c.p(PL([14, -37, 55]));
  const peg1 = c.p(PL([23.5, -37, 55]));
  const sh = shadowOf(b.base);
  const rimB = isDark(b.base) ? lightOf(b.base, 0.3) : RIM;
  // boot from behind: tapered shaft, heel counter, sole edge; the foot runs away from the viewer
  const w0 = 6.2;
  const w1 = 5.2;
  const boot = `M ${top[0] - w0} ${top[1]} L ${top[0] + w0} ${top[1]} C ${top[0] + w0 + 0.3} ${top[1] + 8} ${heel[0] + w1 + 0.4} ${heel[1] - 6} ${heel[0] + w1} ${heel[1] + 1.2} C ${heel[0] + w1 - 0.6} ${heel[1] + 3.6} ${heel[0] - w1 + 0.6} ${heel[1] + 3.6} ${heel[0] - w1} ${heel[1] + 1.2} C ${heel[0] - w1 - 0.4} ${heel[1] - 6} ${top[0] - w0 - 0.3} ${top[1] + 8} ${top[0] - w0} ${top[1]} Z`;
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <Limb pts={[H, K]} w={15.6 * k} fill={look.pants} />
      <Limb pts={[K, A]} w={13 * k} fill={look.pants} />
      {gearOf(look).pants === 'print' && <PriyaLegRearPrint look={look} H={H} K={K} A={A} k={k} s={s} />}
      {/* footpeg */}
      <line x1={peg0[0]} y1={peg0[1]} x2={peg1[0]} y2={peg1[1]} stroke={INK} strokeWidth={3 + CONTOUR * 2} />
      <line x1={peg0[0]} y1={peg0[1]} x2={peg1[0]} y2={peg1[1]} stroke="#34373C" strokeWidth={3} />
      {/* foot (toe box) peeking forward, then the shaft over it */}
      <Limb pts={[heel, toe]} w={8.4} fill={b.base} rim={false} ht={false} />
      <path d={boot} fill={b.base} stroke={INK} strokeWidth={CONTOUR} />
      <path d={`M ${top[0] - w0} ${top[1]} L ${top[0] - 1.6} ${top[1]} L ${heel[0] - 1.2} ${heel[1] + 2} L ${heel[0] - w1 + 0.4} ${heel[1] + 1.4} Z`} fill={sh} opacity={0.8} />
      {/* top cuff, ankle strap, heel counter, sole */}
      <path d={`M ${top[0] - w0} ${top[1] + 0.2} L ${top[0] + w0} ${top[1] + 0.2} L ${top[0] + w0 + 0.1} ${top[1] + 2.6} L ${top[0] - w0 - 0.1} ${top[1] + 2.6} Z`} fill={b.accent} stroke={INK} strokeWidth={DETAIL} />
      <path d={`M ${heel[0] - w1 - 0.2} ${heel[1] - 8.6} L ${heel[0] + w1 + 0.2} ${heel[1] - 9.6}`} stroke={b.accent} strokeWidth={1.8} />
      <path d={`M ${heel[0] - w1 + 1} ${heel[1] - 3.4} C ${heel[0] - 2} ${heel[1] - 4.6} ${heel[0] + 2} ${heel[1] - 4.6} ${heel[0] + w1 - 1} ${heel[1] - 3.4}`} fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.7} />
      <path d={`M ${heel[0] - w1 + 0.4} ${heel[1] + 2.4} C ${heel[0] - 2} ${heel[1] + 3.6} ${heel[0] + 2} ${heel[1] + 3.6} ${heel[0] + w1 - 0.4} ${heel[1] + 2.4}`} fill="none" stroke={INK} strokeWidth={2.2} />
      <path d={`M ${top[0] + w0 - 1.4} ${top[1] + 3.4} L ${heel[0] + w1 - 1} ${heel[1] - 4}`} stroke={rimB} strokeWidth={0.7} opacity={0.8} />
      {tall && <PriyaBootRear look={look} top={top} heel={heel} s={s} />}
      {gearOf(look).pants === 'denim' && (
        // ordinary jeans fall over the boot: hem at the ankle, not a tall shaft
        (() => {
          const hx = top[0] + (heel[0] - top[0]) * 0.72;
          const hy = top[1] + (heel[1] - top[1]) * 0.6;
          const kx = top[0] + (K[0] - top[0]) * 0.18;
          const ky = top[1] + (K[1] - top[1]) * 0.18;
          return (
            <g>
              <path d={`M ${kx - 6.5 * k} ${ky} L ${hx - 6.7} ${hy} C ${hx - 2} ${hy + 1.6} ${hx + 2} ${hy + 1.6} ${hx + 6.7} ${hy} L ${kx + 6.5 * k} ${ky} Z`} fill={look.pants} />
              <path d={`M ${kx - 6.5 * k} ${ky} L ${hx - 6.7} ${hy} L ${hx - 1.6} ${hy + 1.1} L ${kx - 2.4 * k} ${ky} Z`} fill={shadowOf(look.pants)} />
              <path d={`M ${kx - 6.5 * k} ${ky} L ${hx - 6.7} ${hy} C ${hx - 2} ${hy + 1.6} ${hx + 2} ${hy + 1.6} ${hx + 6.7} ${hy} L ${kx + 6.5 * k} ${ky}`} fill="none" stroke={INK} strokeWidth={CONTOUR} />
              <path d={`M ${hx - 6} ${hy - 1.5} C ${hx - 2} ${hy} ${hx + 2} ${hy} ${hx + 6} ${hy - 1.5}`} fill="none" stroke="#C98A3A" strokeWidth={0.35} strokeDasharray="1 0.8" strokeLinecap="butt" />
              <path d={`M ${hx - 4.6} ${hy - 6} C ${hx - 1.6} ${hy - 4.6} ${hx + 1} ${hy - 4.6} ${hx + 3.4} ${hy - 5.8}`} fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.6} />
            </g>
          );
        })()
      )}
      {dust > 0 && <path d={boot} fill="#B99C74" opacity={0.42 * dust} />}
    </g>
  );
};

// ------------------------------------------------------------------ rig
type RigIn = Pick<RiderRearProps, 'frame' | 'pose' | 'poseFrom' | 'poseMix' | 'view' | 'swingPeriod' | 'ride' | 'bike' | 'look' | 'mood'>;
const rig = ({frame, pose, poseFrom, poseMix = 1, view = 'rear34', swingPeriod = 24, ride = true, bike = 'ronin', look = CAPTAIN, mood}: RigIn) => {
  const {sk, grips, rb} = skelFor(bike, look, mood);
  const SHOULDER = sk.SHOULDER;
  const v = RIDER_REAR_VIEWS[view];
  const c = makeCam(v.yaw, v.pitch);
  const t = poseFrom ? Math.max(0, Math.min(1, poseMix)) : 1;
  const st = mixArm(leftArm(poseFrom ?? pose, frame, swingPeriod, grips.L), leftArm(pose, frame, swingPeriod, grips.L), t);
  const br = ride ? Math.sin((frame / 30) * ((Math.PI * 2) / 3.2)) : 0;
  const bob = ride ? Math.sin((frame / 30) * Math.PI * 2 * 1.3) * 0.18 : 0;
  // shoulder rises with the arm (scapular elevation) and tucks in a touch
  const raise = Math.max(0, Math.min(1, (-st.u[1] + 0.15) / 1.1));
  const LSh: P3 = [-SHOULDER[0] + raise * 1.2, SHOULDER[1] - raise * 3.4 - br * 0.3 + bob + (rb ? rb.drop * (1 - raise) : 0), SHOULDER[2]];
  const RSh: P3 = [SHOULDER[0], SHOULDER[1] - br * 0.3 + bob, SHOULDER[2]];
  const lean = raise * 1.2; // torso leans a hair to the right to balance the raised arm
  return {c, v, st, LSh, RSh, raise, lean, bob, sk, grips, rb};
};

/** how far above the helmet centre an emote sits (cm), per look */
const helmetTopDy = (look: RiderLook) => 19 + (has(look, 'helmet-cam') ? 8 : 0) + (has(look, 'helmet-fin') ? 7 : 0);

/**
 * Screen anchors (same units / origin as the RiderRear <g>) for callouts and insets:
 * leftHand = centre of the signalling glove, leftShoulder, helmet = helmet centre, tailLamp.
 */
export const riderRearAnchors = (p: RigIn): {leftHand: V; leftShoulder: V; helmet: V; helmetTop: V; tailLamp: V} => {
  const {c, st, LSh, raise, lean, bob, sk} = rig(p);
  const hc = c.p([sk.HEAD[0] + lean * 0.4, sk.HEAD[1] - raise * 0.4 + bob, sk.HEAD[2]]);
  const E = a3(LSh, m3(st.u, UPPER));
  const W = a3(E, m3(st.f, FORE));
  return {
    leftHand: c.p(a3(W, m3(st.hf, 8))),
    leftShoulder: c.p(LSh),
    helmet: hc,
    helmetTop: [hc[0], hc[1] - helmetTopDy(p.look ?? CAPTAIN)],
    tailLamp: c.p([sk.tailLamp[0], sk.tailLamp[1] + bob, sk.tailLamp[2]]),
  };
};

// ------------------------------------------------------------------ main
/** the R15 layers in another paint scheme (one component per scheme, so the layers keep their identity) */
const R15_FAR: Record<string, typeof R15Far> = {};
const R15_NEAR: Record<string, typeof R15Near> = {};
const r15FarOf = (l: string) => (R15_FAR[l] ??= (p) => <R15Far {...p} livery={l} />);
const r15NearOf = (l: string) => (R15_NEAR[l] ??= (p) => <R15Near {...p} livery={l} />);

export const RiderRear: React.FC<RiderRearProps> = ({
  frame,
  pose,
  poseFrom,
  poseMix = 1,
  look = CAPTAIN,
  view = 'rear34',
  headTilt = 0,
  headTurn = 0,
  brake = false,
  shadow = true,
  patch = true,
  swingPeriod = 24,
  ride = true,
  rim,
  bike = 'ronin',
  bikeLivery,
  rider = true,
  mood,
  gaze,
  emote,
  dust = 0,
  idle = 1,
  luggage = true,
}) => {
  const uid = cleanId(useId());
  const {c, v, st, LSh, RSh, raise, lean, bob, sk, grips, rb} = rig({frame, pose, poseFrom, poseMix, view, swingPeriod, ride, bike, look, mood});
  const v3 = !!rb;
  const limbK = rb ? rb.limb : 1;
  const hab = rb && idle > 0 ? rearIdle(look, frame, mood) : {turn: 0, tilt: 0, bob: 0};
  const turnV3 = Math.max(-1, Math.min(1, headTurn + (gaze ? gaze[0] : 0) + hab.turn * idle));
  const tiltV3 = headTilt + (rb ? rb.headTilt : 0) + hab.tilt * idle;
  const crew = bike === 'ronin' || bike === 'r15' || bike === 'classic' ? null : CREW_REAR[bike];
  const Far = crew ? crew.Far : bike === 'r15' ? (bikeLivery ? r15FarOf(bikeLivery) : R15Far) : bike === 'classic' ? ClassicFar : RoninFar;
  const Near = crew ? crew.Near : bike === 'r15' ? (bikeLivery ? r15NearOf(bikeLivery) : R15Near) : bike === 'classic' ? ClassicNear : RoninNear;
  const Shadow = crew ? crew.Shadow : bike === 'r15' ? R15Shadow : bike === 'classic' ? ClassicShadow : RoninShadow;
  const gripR = grips.R;
  const U = upperMap(sk);

  const j = look.jacket;
  const rimC = isDark(j.base) ? lightOf(j.base, 0.35) : RIM;
  const shJ = shadowOf(j.base);
  const Yraw = (p: P3): P3 => [p[0] + ((-p[1] - 90) / 50) * lean, p[1] + bob, p[2]];
  const Y = (p: P3): P3 => Yraw(U(p));
  // back surface: z follows the forward lean of the spine
  const back0 = (x: number, y: number): P3 => Y([x, y, 40 + (-97 - y) * 0.52]);
  // ART-V3 build: width = waist → shoulders, height stretched about the hip, upper back rounded / leaned
  const back = !rb
    ? back0
    : (x: number, y: number): P3 => {
        const t = Math.max(0, Math.min(1, (-97 - y) / 35));
        const yy = HIP_Y + (y - HIP_Y) * rb.tk - rb.shrug * t;
        const q = Y([x * (rb.wK + (rb.sK - rb.wK) * t), yy, 40 + (-97 - y) * 0.52 * rb.tk + (rb.round - rb.back) * t]);
        return q;
      };
  const sL = c.p(LSh);
  const sR = c.p(RSh);
  const neckL = c.p(back(-7.2, -146.6 - raise * 0.8));
  const neckR = c.p(back(7.2, -146.6));
  const torsoPts: V[] = [
    c.p(back(-16.4, -96.5)),
    c.p(back(-16.2, -107)),
    c.p(back(-18.4, -120)),
    c.p(back(-20.6, -130.5 - raise * 1.2)),
    [sL[0] - 1.4, sL[1] - 3.2],
    neckL,
    neckR,
    [sR[0] + 1.4, sR[1] - 3.2],
    c.p(back(20.6, -130.5)),
    c.p(back(18.4, -120)),
    c.p(back(16.2, -107)),
    c.p(back(16.4, -96.5)),
    c.p(back(0, -94.6)),
  ];
  const torso = smoothClosed(torsoPts, 0.9);
  const helmetC = c.p(Yraw([sk.HEAD[0] + lean * 0.4, sk.HEAD[1] - raise * 0.4, sk.HEAD[2]]));
  // standard back frame for the V3 art: local (x cm, legacy y) → screen
  const fO = c.p(back(0, -97));
  const fX0 = c.p(back0(0, -115));
  const fX1 = c.p(back0(1, -115));
  const fY = c.p(back(0, -137));
  const bX: V = [fX1[0] - fX0[0], fX1[1] - fX0[1]];
  const bY: V = [(fY[0] - fO[0]) / -40, (fY[1] - fO[1]) / -40];
  const backM = `matrix(${bX[0].toFixed(4)} ${bX[1].toFixed(4)} ${bY[0].toFixed(4)} ${bY[1].toFixed(4)} ${(fO[0] + bY[0] * 97).toFixed(3)} ${(fO[1] + bY[1] * 97).toFixed(3)})`;
  const hwS = 20.6 * (rb ? rb.sK : 1);
  const hwW = 16.4 * (rb ? rb.wK : 1);
  const top = helmetTopDy(look);
  const side = v.yaw / 24; // how much of the helmet's left flank shows
  const collarL = c.p(back(-8.2, -145.4));
  const collarR = c.p(back(8.2, -145.4));
  const collarT = c.p(back(0, -150.6));

  // back details
  const pad = [back(-7.6, -138), back(7.6, -138), back(8, -112), back(5.6, -106), back(-5.6, -106), back(-8, -112)].map(c.p);
  const patchO = back(0, -134.2);
  const patchW = 9.5;

  const body = (
    <g strokeLinejoin="round" strokeLinecap="round">
      <Far c={c} part="front" bob={bob} />
      {/* right (throttle) arm, mostly hidden behind the torso */}
      <Arm c={c} look={look} S={RSh} st={{u: gripR.u, f: gripR.f, hf: n3([0.1, 0.12, 1]), palm: n3([-0.42, 0.86, 0.3]), kind: 'fist'}} side={1} rb={rb} />
      <Far c={c} part="mid" bob={bob} />
      <Leg c={c} look={look} s={1} sk={sk} k={limbK} dust={dust} />
      <Far c={c} part="rear" bob={bob} />
      {/* seat contact: rider's backside */}
      <path d={smoothClosed([[-17.4, -84.2], [-18.8, -92], [-16.2, -99.4], [16.2, -99.4], [18.8, -92], [17.4, -84.2], [0, -82.8]].map(([x, y]) => c.p(Yraw([x, y, sk.HIP[2] - 4]))))} fill={look.pants} stroke={INK} strokeWidth={CONTOUR} />
      <path d={smoothOpen([c.p(Yraw([0, -96, sk.HIP[2] - 5])), c.p(Yraw([0.4, -86, sk.HIP[2] - 5.4]))])} stroke={INK} strokeWidth={DETAIL} fill="none" />
      <Leg c={c} look={look} s={-1} sk={sk} k={limbK} dust={dust} />

      {/* ---------------- jacket back ---------------- */}
      <defs>
        <clipPath id={`${uid}-t`}>
          <path d={torso} />
        </clipPath>
      </defs>
      <path d={torso} fill={j.base} stroke={INK} strokeWidth={CONTOUR * 2} />
      <g clipPath={`url(#${uid}-t)`}>
        {v3 ? (
          <g transform={backM}>
            <RearBackArt look={look} frame={frame} hwS={hwS} hwW={hwW} dust={dust} />
          </g>
        ) : (
          <>
        {/* side panels */}
        {[-1, 1].map((s) => (
          <path key={s} d={smoothClosed([back(s * 26, -132), back(s * 19.2, -129), back(s * 14.4, -112), back(s * 13.8, -94), back(s * 26, -94)].map(c.p), 0.6)} fill={j.panel} />
        ))}
        {[-1, 1].map((s) => (
          <path key={'l' + s} d={smoothOpen([back(s * 19.2, -129), back(s * 14.4, -112), back(s * 13.8, -95)].map(c.p))} fill="none" stroke={INK} strokeWidth={DETAIL} />
        ))}
        {/* spine-protector pocket */}
        <path d={smoothClosed(pad, 0.7)} fill={lightOf(j.base, 0.045)} stroke={INK} strokeWidth={DETAIL} />
        <path d={smoothOpen([back(-6.4, -136.6), back(6.4, -136.6)].map(c.p))} stroke={rimC} strokeWidth={0.6} opacity={0.6} fill="none" />
        {/* shoulder yoke seam */}
        <path d={smoothOpen([back(-23, -131), back(-10, -136.5), back(0, -137.4), back(10, -136.5), back(23, -131)].map(c.p))} fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.75} />
        {/* lower-back stretch panel (accordion ribs) */}
        {[-103.6, -101.8, -100].map((y) => (
          <path key={y} d={smoothOpen([back(-12, y), back(0, y - 0.5), back(12, y)].map(c.p))} fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.55} />
        ))}
        {/* form shadow on the left (away from the key light) + hem shadow */}
        <path d={smoothClosed([back(-30, -150), back(-14, -150), back(-12.6, -124), back(-11.4, -96), back(-30, -92)].map(c.p), 0.6)} fill={shJ} opacity={0.75} />
        <path d={smoothClosed([back(-30, -99), back(30, -99), back(30, -90), back(-30, -90)].map(c.p))} fill={shJ} opacity={0.55} />
        {/* hem / waist adjuster band */}
        <path d={smoothClosed([back(-20, -99.2), back(0, -98.6), back(20, -99.2), back(20, -93), back(-20, -93)].map(c.p), 0.5)} fill={j.trim} />
        <path d={smoothOpen([back(-20, -99.2), back(0, -98.6), back(20, -99.2)].map(c.p))} fill="none" stroke={INK} strokeWidth={DETAIL} />
        {/* rim on the lit right shoulder / flank */}
        <path d={smoothOpen([[sR[0] - 10, sR[1] - 5.6], [sR[0] - 1, sR[1] - 4.6], [sR[0] + 1.4, sR[1] - 2]])} fill="none" stroke={rimC} strokeWidth={1} opacity={0.9} />
        <path d={smoothOpen([back(20.4, -124), back(18.6, -114), back(17.8, -104)].map(c.p))} fill="none" stroke={rimC} strokeWidth={0.8} opacity={0.6} />
          </>
        )}
        {patch && (
          <g transform={frameMatrix(c, patchO, [1, 0, 0], n3([0, 1, -0.52]))}>
            {/* the R4GE letters are always the supplied artwork, never typeset */}
            <image href={staticFile('brand/r4ge-wordmark-red.png')} x={-patchW / 2} y={(-patchW * 699) / 3654 / 2} width={patchW} height={(patchW * 699) / 3654} preserveAspectRatio="xMidYMid meet" />
          </g>
        )}
      </g>
      <path d={torso} fill="none" stroke={INK} strokeWidth={CONTOUR} />
      {/* stand-up collar */}
      <path d={smoothClosed([collarL, collarT, collarR, c.p(back(7.2, -143.2)), c.p(back(-7.2, -143.2))], 0.7)} fill={j.trim} stroke={INK} strokeWidth={CONTOUR} />

      {v3 && (
        <g transform={backM}>
          <RearNeck look={look} frame={frame} />
        </g>
      )}
      {/* helmet */}
      <g transform={`translate(${f2(helmetC)}) rotate(${(v3 ? tiltV3 : headTilt) + lean * 0.8} ${HELMET_REAR_NECK[0]} ${HELMET_REAR_NECK[1]})`}>
        <HelmetRear look={look} turn={v3 ? turnV3 : headTurn} side={side} />
        {v3 && <RearHelmetExtras look={look} frame={frame} turn={turnV3 - side} />}
      </g>
      {v3 && (
        <g transform={backM}>
          <RearGear look={look} frame={frame} hwS={hwS} hwW={hwW} />
        </g>
      )}
      {v3 && luggage && bike === 'classic' && has(look, 'tool-roll') && (
        <RearToolRoll a={c.p([-15, -89.5 + bob, sk.HIP[2] - 24])} b={c.p([15, -89.5 + bob, sk.HIP[2] - 24])} r={5.2} />
      )}

      <Near c={c} brake={brake} bob={bob} />

      {/* signalling (left) arm — nearest to the viewer */}
      <Arm c={c} look={look} S={LSh} st={st} side={-1} rb={rb} />
      {v3 && emote && <Emote kind={emote.kind} frame={frame} at={emote.at} dur={emote.dur} x={helmetC[0]} y={helmetC[1] - top} side={emote.side ?? 1} size={emote.size ?? 1} />}
    </g>
  );
  const bikeOnly = (
    <g strokeLinejoin="round" strokeLinecap="round">
      <Far c={c} part="front" bob={bob} />
      <Far c={c} part="mid" bob={bob} />
      <Far c={c} part="rear" bob={bob} />
      <Near c={c} brake={brake} bob={bob} />
    </g>
  );
  const shown = rider ? body : bikeOnly;
  return (
    <g>
      {shadow && <Shadow c={c} />}
      {rim ? (
        <>
          <defs>
            <filter id={`${uid}-rim`} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
              {/* key-side rim (upper right) */}
              <feOffset in="SourceAlpha" dx={-0.9} dy={0.8} result="off" />
              <feComposite in="SourceAlpha" in2="off" operator="out" result="edge" />
              <feFlood floodColor={rim} floodOpacity={0.9} result="col" />
              <feComposite in="col" in2="edge" operator="in" result="rim" />
              {/* softer fill-side edge (left) so the signalling arm still reads on black */}
              <feOffset in="SourceAlpha" dx={0.6} dy={0} result="off2" />
              <feComposite in="SourceAlpha" in2="off2" operator="out" result="edge2" />
              <feFlood floodColor={rim} floodOpacity={0.45} result="col2" />
              <feComposite in="col2" in2="edge2" operator="in" result="rim2" />
              <feMerge>
                <feMergeNode in="SourceGraphic" />
                <feMergeNode in="rim2" />
                <feMergeNode in="rim" />
              </feMerge>
            </filter>
          </defs>
          <g filter={`url(#${uid}-rim)`}>{shown}</g>
        </>
      ) : (
        shown
      )}
    </g>
  );
};
