import React, {useId} from 'react';
import {RiderLook} from './looks';
import {noise1} from '../../lib/anim';
import {V, add, angleOf, cleanId, len, mul, norm, sub} from './parts/geom';
import {CONTOUR, DETAIL, HT, INK, RIM} from './parts/ink';
import {darken, isDark, lightOf, shadowOf} from './parts/color';
import {Limb, shadowSide} from './parts/Limb';
import {HelmetSide, HELMET_SIDE_NECK} from './parts/HelmetSide';
import {GloveSide} from './parts/GloveSide';
import {BootSide, ankleFor} from './parts/BootSide';
import {ExtrasSideArm, ExtrasSideBack, ExtrasSideHelmet, ExtrasSideHip, ExtrasSideKnee, ExtrasSideTorso} from './parts/extras';
import {RideActingProps} from './v3ride/acting';
import {RideEmote, RiderSideV3} from './v3ride/RiderSideV3';

export type SidePose = {
  // all cm, same space as the bike (rear-axle origin, y up = negative)
  hip: [number, number];
  shoulder: [number, number];
  head: [number, number];
  elbow: [number, number];
  hand: [number, number];
  knee: [number, number];
  foot: [number, number];
};

type Props = RideActingProps & {
  look: RiderLook;
  pose: SidePose;
  frame: number;
  /** deg, + = nod down/forward */
  headTilt?: number;
  /** draw-order split: far arm | torso+head | near leg+arm */
  part?: 'all' | 'far' | 'body' | 'near';
  /** default 1 (helmet ~30 cm long) */
  helmetScale?: number;
  /** draw the look's accessories (Creator backpack + tripod + helmet cam, Plan first-aid pouch,
   *  Chaprii knee slider + claw patch, Latif hoodie). Default true. */
  extras?: boolean;
  /** ART-V3 (looks with `traits` only): an emotion mark popping beside the helmet, see v3/Emote. */
  emote?: RideEmote;
};

/** Darkened copy of a look for the far-side limb. */
const farLook = (l: RiderLook, k = 0.28): RiderLook => ({
  ...l,
  jacket: {...l.jacket, base: darken(l.jacket.base, k), panel: darken(l.jacket.panel, k), trim: darken(l.jacket.trim, k)},
  gloves: {base: darken(l.gloves.base, k), knuckle: darken(l.gloves.knuckle, k)},
});

// ---------------------------------------------------------------- arm
const ArmSide: React.FC<{look: RiderLook; shoulder: V; elbow: V; hand: V; extras?: boolean}> = ({look, shoulder, elbow, hand, extras = false}) => {
  const j = look.jacket;
  // stop the sleeve at the gauntlet cuff
  const fd = norm(sub(hand, elbow));
  const wrist = add(hand, mul(fd, -6));
  const upper = sub(elbow, shoulder);
  const lit = mul(shadowSide(shoulder, elbow), -1);
  const litF = mul(shadowSide(elbow, wrist), -1);
  const ua = angleOf(upper);
  const shoulderPad = add(shoulder, mul(norm(upper), 3.2));
  return (
    <g>
      <Limb pts={[shoulder, elbow, wrist]} w={[11.5, 10]} fill={j.base} />
      {/* panel stripes on the outer/lit side of the sleeve */}
      <line x1={shoulder[0] + lit[0] * 2.4} y1={shoulder[1] + lit[1] * 2.4} x2={elbow[0] + lit[0] * 2.4} y2={elbow[1] + lit[1] * 2.4} stroke={j.panel} strokeWidth={4.4} strokeLinecap="round" />
      <line x1={elbow[0] + litF[0] * 2.2} y1={elbow[1] + litF[1] * 2.2} x2={wrist[0] + litF[0] * 2.2} y2={wrist[1] + litF[1] * 2.2} stroke={j.panel} strokeWidth={3.2} strokeLinecap="round" />
      {/* elbow armour */}
      <g transform={`translate(${elbow[0]} ${elbow[1]}) rotate(${ua})`}>
        <ellipse cx={0.6} cy={0} rx={5.6} ry={5.2} fill={j.trim} stroke={INK} strokeWidth={CONTOUR} />
        <path d="M -3 2.6 C -1 3.8 2 3.8 4 2.4" fill="none" stroke={INK} strokeWidth={DETAIL} />
        <path d="M -3.6 -2.6 C -1.6 -4.4 1.8 -4.6 4 -3" fill="none" stroke={isDark(j.trim) ? lightOf(j.trim, 0.4) : RIM} strokeWidth={0.8} />
      </g>
      {/* shoulder armour */}
      <g transform={`translate(${shoulderPad[0]} ${shoulderPad[1]}) rotate(${ua})`}>
        <path d="M -6 -6.6 C 1 -8.6 7.6 -6.4 8.4 0 C 8.6 5.6 2 8 -5 6.8 C -8.6 3 -8.8 -3.4 -6 -6.6 Z" fill={j.panel} stroke={INK} strokeWidth={CONTOUR} strokeLinejoin="round" />
        <path d="M -2 -6.8 C -0.6 -2 -0.6 3 -1.4 7.2" fill="none" stroke={INK} strokeWidth={DETAIL} />
        <path d="M 2.4 -7.2 C 3.8 -2.6 3.8 2.6 2.8 7.2" fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.7} />
        <path d="M -5.6 -5.6 C 0 -7.8 6 -6 7.4 -1" fill="none" stroke={isDark(j.panel) ? lightOf(j.panel, 0.4) : RIM} strokeWidth={0.9} opacity={0.9} />
        {extras && <ExtrasSideArm look={look} />}
      </g>
      <g transform={`translate(${hand[0]} ${hand[1]}) rotate(${angleOf(fd)})`}>
        <GloveSide look={look} />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- leg
const LegSide: React.FC<{look: RiderLook; hip: V; knee: V; foot: V; extras?: boolean}> = ({look, hip, knee, foot, extras = false}) => {
  const ankle = ankleFor(foot);
  const ka = angleOf(sub(ankle, knee));
  const kp = add(knee, mul(shadowSide(knee, ankle), -4.2));
  return (
    <g>
      <Limb pts={[hip, knee, ankle]} w={[17, 13]} fill={look.pants} />
      {/* knee armour (front of the knee) */}
      <g transform={`translate(${kp[0]} ${kp[1]}) rotate(${ka})`}>
        <ellipse cx={1.5} cy={0} rx={7.4} ry={4.6} fill={look.jacket.trim} stroke={INK} strokeWidth={CONTOUR} />
        <path d="M -3.4 -1.4 L 6 -1.4 M -3.4 1.6 L 6 1.6" stroke={INK} strokeWidth={DETAIL} opacity={0.7} />
        <path d="M -4.6 -3 C -1 -4.6 3.6 -4.6 7 -3" fill="none" stroke={isDark(look.jacket.trim) ? lightOf(look.jacket.trim, 0.4) : RIM} strokeWidth={0.8} />
        {extras && <ExtrasSideKnee look={look} />}
      </g>
      {/* seam */}
      <path d={`M ${hip[0] + 2} ${hip[1] + 3} L ${knee[0] - 2} ${knee[1] + 4}`} stroke={INK} strokeWidth={DETAIL} opacity={0.45} strokeLinecap="round" />
      <BootSide look={look} foot={foot} knee={knee} />
    </g>
  );
};

// ---------------------------------------------------------------- torso
const TorsoSide: React.FC<{look: RiderLook; hip: V; shoulder: V; frame: number; uid: string; extras?: boolean}> = ({look, hip, shoulder, frame, uid, extras = false}) => {
  const j = look.jacket;
  const v = sub(shoulder, hip);
  const L = len(v);
  const a = angleOf(v) + 90;
  const br = 0.25 * Math.sin((frame / 30) * Math.PI * 2 * 0.3);
  const T = L + br;
  const torso =
    `M 7 6 C 0 8.8 -10 8.4 -14.4 4.2 C -17.4 -2 -17 -12 -15.4 -20 ` +
    `C -14.6 ${-T * 0.62} -14 ${-T + 9} -10.6 ${-T + 1.4} C -7.4 ${-T - 4} -2 ${-T - 6.4} 3 ${-T - 5.6} ` +
    `C 9 ${-T - 4.4} 13.2 ${-T + 1.6} 14.2 ${-T + 9} C 15.2 ${-T * 0.6} 14 -24 11.6 -14 C 10 -6 9.6 0 7 6 Z`;
  const sh = shadowOf(j.base);
  return (
    <g transform={`translate(${hip[0]} ${hip[1]}) rotate(${a})`} strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <clipPath id={`${uid}-torso`}>
          <path d={torso} />
        </clipPath>
      </defs>
      {extras && <ExtrasSideBack look={look} T={T} />}
      <path d={torso} fill={j.base} stroke={INK} strokeWidth={CONTOUR * 2} />
      <path d={torso} fill={j.base} />
      <g clipPath={`url(#${uid}-torso)`}>
        {/* side panel in panel colour (ribs) */}
        <path d={`M -3.4 ${-T + 9} C 0 ${-T + 8.4} 3 ${-T + 10} 3 ${-T + 13} C 3.4 ${-T * 0.6} 3.8 -22 3.2 -9.6 L 0.4 -9.4 C 0 -22 -1 ${-T * 0.6} -3.4 ${-T + 9} Z`} fill={j.panel} opacity={0.95} />
        <path d={`M -3.4 ${-T + 9} C 0 ${-T + 8.4} 3 ${-T + 10} 3 ${-T + 13} C 3.4 ${-T * 0.6} 3.8 -22 3.2 -9.6 L 0.4 -9.4 C 0 -22 -1 ${-T * 0.6} -3.4 ${-T + 9} Z`} fill="none" stroke={INK} strokeWidth={DETAIL} />
        {/* back shadow tone + halftone */}
        <path d={`M -20 10 L -20 ${-T - 8} C -12 ${-T - 2} -9 ${-T * 0.6} -9.5 -10 C -9.6 -4 -7 2 -2 10 Z`} fill={sh} />
        <path d={`M -20 10 L -20 ${-T - 8} C -12 ${-T - 2} -9 ${-T * 0.6} -9.5 -10 C -9.6 -4 -7 2 -2 10 Z`} fill={HT} opacity={isDark(j.base) ? 0.5 : 0.85} />
        {/* back protector hump */}
        <path d={`M -15.2 -16 C -12.4 ${-T * 0.55} -12 ${-T + 10} -9 ${-T + 3}`} fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.8} />
        {/* pants below the hem */}
        <path d="M -22 -3.4 C -8 -5.4 4 -6 16 -7 L 16 14 L -22 14 Z" fill={look.pants} />
        <path d="M -22 -3.4 C -8 -5.4 4 -6 16 -7" fill="none" stroke={INK} strokeWidth={CONTOUR} />
        <path d="M -22 -6 C -8 -8 4 -8.6 16 -9.6" fill="none" stroke={j.trim} strokeWidth={2.2} />
        {/* front zip */}
        <path d={`M 12.4 ${-T + 7} C 13.4 ${-T * 0.55} 12.4 -20 10.2 -8.6`} fill="none" stroke={INK} strokeWidth={DETAIL} />
        {/* chest highlight */}
        <path
          d={`M -6 ${-T - 4.2} C -1 ${-T - 6} 5 ${-T - 5.2} 9 ${-T - 2.6} C 12 ${-T + 0.8} 13.4 ${-T + 5.4} 13.8 ${-T + 10}`}
          fill="none"
          stroke={isDark(j.base) ? lightOf(j.base, 0.35) : RIM}
          strokeWidth={1}
          opacity={0.9}
        />
      </g>
      <path d={torso} fill="none" stroke={INK} strokeWidth={CONTOUR} />
      {/* collar */}
      <path d={`M -6 ${-T - 3.6} C -2 ${-T - 7} 4 ${-T - 7.2} 7 ${-T - 4.2}`} fill="none" stroke={INK} strokeWidth={5.4} />
      <path d={`M -6 ${-T - 3.6} C -2 ${-T - 7} 4 ${-T - 7.2} 7 ${-T - 4.2}`} fill="none" stroke={j.trim} strokeWidth={2.4} />
      {extras && <ExtrasSideTorso look={look} T={T} />}
    </g>
  );
};

/**
 * Seated rider, side view, facing right, in the bike's cm space (rear-axle origin). Driven by SidePose.
 * Use `part` to interleave with the bike: far → (bike) → body → near.
 *
 * ART-V3: a look that carries `traits` is drawn by the personality rig (v3ride/RiderSideV3): own build,
 * riding posture, gear cut and accessories, with the gloves still exactly on `pose.hand` and the boots on
 * `pose.foot`. The optional acting props (`mood`, `gaze`, `dust`, `stop`, `idle`, `luggage`, `emote`) only
 * apply there. Looks WITHOUT traits (Ep01 crowd riders) take the legacy path below, unchanged.
 */
export const RiderSide: React.FC<Props> = (props) => (props.look.traits ? <RiderSideV3 {...props} /> : <RiderSideLegacy {...props} />);

const RiderSideLegacy: React.FC<Props> = ({look, pose, frame, headTilt = 0, part = 'all', helmetScale = 1, extras = true}) => {
  const uid = cleanId(useId());
  const hip = pose.hip as V;
  const shoulder = pose.shoulder as V;
  const head = pose.head as V;
  const tilt = headTilt + noise1(frame / 11, 7) * 0.6;
  const showFar = part === 'all' || part === 'far';
  const showBody = part === 'all' || part === 'body';
  const showNear = part === 'all' || part === 'near';

  // neck: from the collar to the helmet's neck pivot
  const v = sub(shoulder, hip);
  const up = norm(v);
  const collar = add(shoulder, mul(up, 3));
  const neckTop: V = [head[0] + HELMET_SIDE_NECK[0] * helmetScale, head[1] + HELMET_SIDE_NECK[1] * helmetScale - 2];

  const fl = farLook(look);
  return (
    <g>
      {showFar && (
        <g transform="translate(-3 -2)">
          <ArmSide look={fl} shoulder={shoulder} elbow={pose.elbow as V} hand={pose.hand as V} />
        </g>
      )}
      {showBody && (
        <g>
          <TorsoSide look={look} hip={hip} shoulder={shoulder} frame={frame} uid={uid} extras={extras} />
          {/* neck / balaclava */}
          <line x1={collar[0]} y1={collar[1]} x2={neckTop[0]} y2={neckTop[1]} stroke={INK} strokeWidth={10.4} strokeLinecap="round" />
          <line x1={collar[0]} y1={collar[1]} x2={neckTop[0]} y2={neckTop[1]} stroke="#1E1F22" strokeWidth={7.2} strokeLinecap="round" />
          <g transform={`translate(${head[0]} ${head[1]}) scale(${helmetScale}) rotate(${tilt} ${HELMET_SIDE_NECK[0]} ${HELMET_SIDE_NECK[1]})`}>
            <HelmetSide look={look} />
            {extras && <ExtrasSideHelmet look={look} />}
          </g>
        </g>
      )}
      {showNear && (
        <g>
          <LegSide look={look} hip={hip} knee={pose.knee as V} foot={pose.foot as V} extras={extras} />
          {extras && (
            <g transform={`translate(${hip[0]} ${hip[1]}) rotate(${angleOf(sub(shoulder, hip)) + 90})`}>
              <ExtrasSideHip look={look} />
            </g>
          )}
          <ArmSide look={look} shoulder={shoulder} elbow={pose.elbow as V} hand={pose.hand as V} extras={extras} />
        </g>
      )}
    </g>
  );
};
