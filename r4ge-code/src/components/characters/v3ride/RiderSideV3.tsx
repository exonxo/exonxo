import {FONTS} from '../../../brand/tokens';
import React, {useId} from 'react';
import {RiderLook} from '../looks';
import {V, add, angleOf, cleanId, len, lerpV, mul, norm, sub} from '../parts/geom';
import {CONTOUR, DETAIL, INK} from '../parts/ink';
import {lightOf, mix} from '../parts/color';
import {shadowSide} from '../parts/Limb';
import {HELMET_SIDE_NECK} from '../parts/HelmetSide';
import {ClawMark, EXTRA_COLORS} from '../parts/extras';
import {Emote, EmoteKind} from '../v3/Emote';
import {BIKE, BikeVariant} from '../../moto/geometry';
import {RideActingProps, lookSeed, useRideActing} from './acting';
import {RideSidePose, bend2, rideBuild, rideHeadTilt, rideIdle, ridePose, rideSlump} from './build';
import {Gear, gearOf} from './gear';
import {HelmetSideV3} from './HelmetSideV3';
import {PriyaLegPrintSide, PriyaPackSide, PriyaSeatSide, PriyaStrapsSide, PriyaTorsoSide} from './Ep09PriyaSide';
import {Flecks, LimbV3, MICRO, Stitch, V3C, Zip, coolShadow, farTone, has, stitchOf, warmRim} from './kit';
import {BootV3, CoverBrake, GloveV3, ankleOf, bootHeight} from './partsSide';

/** An emotion mark popping beside the helmet (v3/Emote). `at` = frame it appears. */
export type RideEmote = {kind: EmoteKind; at: number; dur?: number; side?: -1 | 0 | 1; size?: number};

export type RiderSideV3Props = RideActingProps & {
  look: RiderLook;
  pose: RideSidePose;
  frame: number;
  headTilt?: number;
  part?: 'all' | 'far' | 'body' | 'near';
  helmetScale?: number;
  extras?: boolean;
  emote?: RideEmote;
};

type Tone = (c: string) => string;
const same: Tone = (c) => c;
const S = {strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const f = (n: number) => n.toFixed(2);

// ════════════════════════════════════════════════════════════════ ARM
const ArmV3: React.FC<{look: RiderLook; gear: Gear; shoulder: V; elbow: V; hand: V; k: number; pad: number; far?: boolean; onGrip?: boolean; extras?: boolean}> = ({look, gear, shoulder, elbow, hand, k, pad, far = false, onGrip = true, extras = true}) => {
  const tone: Tone = far ? farTone : same;
  const j = look.jacket;
  const base = tone(gear.cut === 'hoodie' ? j.base : j.base);
  const panel = tone(j.panel);
  const trim = tone(j.trim);
  const fd = norm(sub(hand, elbow));
  const wrist = add(hand, mul(fd, gear.glove === 'gauntlet' ? -6.4 : -4.2));
  const upper = sub(elbow, shoulder);
  const ud = norm(upper);
  const lit = mul(shadowSide(shoulder, elbow), -1);
  const litF = mul(shadowSide(elbow, wrist), -1);
  const ua = angleOf(upper);
  const fa = angleOf(fd);
  const wU = 11.5 * k;
  const wF = 10 * k * (gear.cut === 'loose' ? 1.06 : 1);
  const shoulderPad = add(shoulder, mul(ud, 3.2));
  const rimC = warmRim(base);
  // inside of the elbow (toward the body): where cloth bunches
  const inner = mul(shadowSide(shoulder, elbow), 1);
  const bendAng = Math.abs((((fa - ua + 540) % 360) - 180));
  const cr = Math.min(1, bendAng / 60);
  const P = (a: V, n: V, d: number, along: V, t: number): V => add(add(a, mul(n, d)), mul(along, t));
  const line = (a: V, b: V) => `M ${f(a[0])} ${f(a[1])} L ${f(b[0])} ${f(b[1])}`;
  return (
    <g {...S}>
      <LimbV3 pts={[shoulder, elbow, wrist]} w={[wU, wF]} fill={base} rim={!far} />
      {!far && (
        <g>
          {/* merch promo: the vendor's name down the sleeve */}
          {look.nameTag && (
            <g transform={`translate(${f(shoulder[0])} ${f(shoulder[1])}) rotate(${f(ua)})`}>
              <text x={Math.hypot(upper[0], upper[1]) * 0.67} y={wU * 0.2} textAnchor="middle" textLength={Math.hypot(upper[0], upper[1]) * 0.4} lengthAdjust="spacingAndGlyphs" fontFamily={FONTS.headline} fontWeight={900} style={{fontStretch: FONTS.headlineStretch}} fontSize={3.8} fill="#F4F4F2">{look.nameTag}</text>
            </g>
          )}
          {/* sleeve panel on the lit side */}
          {gear.cut === 'plain' && (
            <>
              {/* thin piping down the sleeve, reflective band round the upper arm */}
              <path d={`${line(P(shoulder, lit, wU * 0.16, ud, 7), P(elbow, lit, wU * 0.16, ud, -2))} ${line(P(elbow, litF, wF * 0.16, fd, 2), P(wrist, litF, wF * 0.16, fd, -1))}`} stroke={panel} strokeWidth={0.9} />
              <path d={line(P(shoulder, lit, wU * 0.5, ud, 15), P(shoulder, lit, -wU * 0.5, ud, 15))} stroke={INK} strokeWidth={3} strokeLinecap="butt" />
              <path d={line(P(shoulder, lit, wU * 0.5, ud, 15), P(shoulder, lit, -wU * 0.5, ud, 15))} stroke="#E9EEF2" strokeWidth={2.1} strokeLinecap="butt" />
            </>
          )}
          {gear.cut === 'sport' && (
            // Ep08 sport jacket: the sleeve stays dark, one thin line of the accent colour runs down it
            <path d={`${line(P(shoulder, lit, wU * 0.2, ud, 6), P(elbow, lit, wU * 0.2, ud, -3))} ${line(P(elbow, litF, wF * 0.2, fd, 3), P(wrist, litF, wF * 0.2, fd, -1))}`} stroke={panel} strokeWidth={1.1} />
          )}
          {gear.cut !== 'boxy' && gear.cut !== 'hoodie' && gear.cut !== 'plain' && gear.cut !== 'sport' && (
            <>
              <path d={line(P(shoulder, lit, wU * 0.2, ud, 4), P(elbow, lit, wU * 0.2, ud, -3))} stroke={panel} strokeWidth={gear.cut === 'race' ? 3.2 * k : 4.2 * k} />
              <path d={line(P(elbow, litF, wF * 0.2, fd, 3), P(wrist, litF, wF * 0.2, fd, -1))} stroke={panel} strokeWidth={3 * k} />
            </>
          )}
          {/* seam stitching down the back of the sleeve */}
          <Stitch d={`${line(P(shoulder, lit, -wU * 0.08, ud, 6), P(elbow, lit, -wU * 0.08, ud, -4))} ${line(P(elbow, litF, -wF * 0.08, fd, 4), P(wrist, litF, -wF * 0.08, fd, -1))}`} on={base} opacity={0.7} />
          {has(look, 'neon-piping') && (
            <path d={`${line(P(shoulder, lit, wU * 0.42, ud, 5), P(elbow, lit, wU * 0.42, ud, -2))} ${line(P(elbow, litF, wF * 0.42, fd, 2), P(wrist, litF, wF * 0.42, fd, 0))}`} stroke={V3C.neon} strokeWidth={0.7} />
          )}
          {gear.cut === 'adv' && (
            // reflective band round the upper arm + forearm adjuster
            <>
              <path d={line(P(shoulder, lit, wU * 0.5, ud, 15), P(shoulder, lit, -wU * 0.5, ud, 15))} stroke="#E9EEF2" strokeWidth={1.7} strokeLinecap="butt" />
              <path d={line(P(elbow, litF, wF * 0.5, fd, 10), P(elbow, litF, -wF * 0.5, fd, 10))} stroke={INK} strokeWidth={1.6} strokeLinecap="butt" />
              <path d={line(P(elbow, litF, wF * 0.5, fd, 10), P(elbow, litF, -wF * 0.5, fd, 10))} stroke={trim} strokeWidth={0.9} strokeLinecap="butt" />
            </>
          )}
          {/* cloth bunching inside the elbow: tension lines fan out from the fold */}
          {[0.9, 2.6, 4.4].map((o, i) => (
            <path
              key={i}
              d={`M ${f(P(elbow, inner, wU * 0.46, ud, -o - 0.5)[0])} ${f(P(elbow, inner, wU * 0.46, ud, -o - 0.5)[1])} Q ${f(P(elbow, inner, wU * 0.05, ud, -o * 0.4)[0])} ${f(P(elbow, inner, wU * 0.05, ud, -o * 0.4)[1])} ${f(P(elbow, inner, -wU * 0.12, ud, -o * 1.2 - 1)[0])} ${f(P(elbow, inner, -wU * 0.12, ud, -o * 1.2 - 1)[1])}`}
              fill="none"
              stroke={INK}
              strokeWidth={i === 0 ? DETAIL : MICRO}
              opacity={(0.35 + 0.45 * cr) * (gear.cut === 'race' ? 0.6 : 1)}
            />
          ))}
          {(gear.cut === 'loose' || gear.cut === 'hoodie' || gear.cut === 'boxy' || gear.cut === 'plain') &&
            [5, 9].map((o, i) => (
              <path key={'w' + i} d={`M ${f(P(elbow, litF, wF * 0.42, fd, o)[0])} ${f(P(elbow, litF, wF * 0.42, fd, o)[1])} Q ${f(P(elbow, litF, 0, fd, o + 1.6)[0])} ${f(P(elbow, litF, 0, fd, o + 1.6)[1])} ${f(P(elbow, litF, -wF * 0.3, fd, o + 0.4)[0])} ${f(P(elbow, litF, -wF * 0.3, fd, o + 0.4)[1])}`} fill="none" stroke={INK} strokeWidth={MICRO} opacity={0.6} />
            ))}
        </g>
      )}
      {/* ---- elbow */}
      <g transform={`translate(${elbow[0]} ${elbow[1]}) rotate(${ua})`}>
        {gear.cut === 'boxy' ? (
          // stitched leather elbow patch + creases
          <g>
            <ellipse cx={0.6} cy={0.4} rx={5.4 * k} ry={4.6 * k} fill={tone(mix(j.base, '#000', 0.2))} stroke={INK} strokeWidth={DETAIL} />
            {!far && <ellipse cx={0.6} cy={0.4} rx={4.3 * k} ry={3.5 * k} fill="none" stroke={stitchOf(j.base)} strokeWidth={MICRO} strokeDasharray="1 0.8" strokeLinecap="butt" />}
          </g>
        ) : gear.cut === 'hoodie' || gear.cut === 'plain' ? (
          !far && <path d={`M -4 ${-3 * k} C -1 ${-1 * k} -1 ${2 * k} -4 ${4 * k} M -1 ${-4 * k} C 2 ${-1 * k} 2 ${2 * k} -1 ${4.6 * k}`} fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.6} />
        ) : gear.cut === 'loose' ? (
          // worn patch stitched over the elbow
          <g>
            <rect x={-4.6 * k} y={-4.4 * k} width={9.6 * k} height={8.8 * k} rx={1.6} fill={tone(mix(j.base, '#8A6A4A', 0.45))} stroke={INK} strokeWidth={DETAIL} transform="rotate(8)" />
            {!far && <rect x={-3.6 * k} y={-3.4 * k} width={7.6 * k} height={6.8 * k} rx={1.2} fill="none" stroke={stitchOf(j.base)} strokeWidth={MICRO} strokeDasharray="1 0.8" strokeLinecap="butt" transform="rotate(8)" />}
          </g>
        ) : (
          <g>
            <ellipse cx={0.6} cy={0} rx={5.6 * k} ry={5.2 * k} fill={gear.cut === 'race' ? tone('#3A3D44') : trim} stroke={INK} strokeWidth={CONTOUR} />
            {!far && (
              <>
                <path d={`M ${-3 * k} ${2.6 * k} C ${-1 * k} ${3.8 * k} ${2 * k} ${3.8 * k} ${4 * k} ${2.4 * k}`} fill="none" stroke={INK} strokeWidth={DETAIL} />
                <ellipse cx={0.6} cy={0} rx={3.4 * k} ry={3 * k} fill="none" stroke={INK} strokeWidth={MICRO} opacity={0.6} />
                <path d={`M ${-3.6 * k} ${-2.6 * k} C ${-1.6 * k} ${-4.4 * k} ${1.8 * k} ${-4.6 * k} ${4 * k} ${-3 * k}`} fill="none" stroke={warmRim(j.trim)} strokeWidth={0.8} />
              </>
            )}
          </g>
        )}
      </g>
      {/* ---- shoulder */}
      <g transform={`translate(${shoulderPad[0]} ${shoulderPad[1]}) rotate(${ua}) scale(${pad})`}>
        {gear.cut === 'plain' ? (
          // soft textile shoulder: armour inside, one piped seam
          !far && (
            <>
              <path d="M 3.8 -6.6 C 6 -2.4 6 2.6 4 6.6" fill="none" stroke={INK} strokeWidth={1.6} />
              <path d="M 3.8 -6.6 C 6 -2.4 6 2.6 4 6.6" fill="none" stroke={panel} strokeWidth={0.9} />
              <path d="M -5.6 -5.8 C -1 -7.4 2 -6.8 3.4 -6" fill="none" stroke={rimC} strokeWidth={0.8} opacity={0.9} />
            </>
          )
        ) : gear.cut === 'hoodie' ? (
          // soft dropped shoulder: just the seam
          !far && (
            <>
              <path d="M 3.4 -6.6 C 5.6 -2.4 5.6 2.6 3.6 6.6" fill="none" stroke={INK} strokeWidth={DETAIL} />
              <Stitch d="M 4.6 -6.2 C 6.6 -2.2 6.6 2.4 4.8 6.2" on={base} />
            </>
          )
        ) : gear.cut === 'boxy' ? (
          // quilted leather shoulder
          <g>
            <path d="M -6 -6.6 C 1 -8.6 7.6 -6.4 8.4 0 C 8.6 5.6 2 8 -5 6.8 C -8.6 3 -8.8 -3.4 -6 -6.6 Z" fill={tone(mix(j.base, j.panel, 0.55))} stroke={INK} strokeWidth={CONTOUR} />
            {!far && (
              <g stroke={stitchOf(j.panel)} strokeWidth={MICRO} opacity={0.9}>
                <path d="M -6 -3 L 2 -8 M -7.6 1.6 L 6 -6.6 M -6 5.6 L 8 -2.4 M -1.4 7.4 L 8.2 2 M -6.4 -5.6 L 3.6 7.6 M -2 -7.8 L 7.4 4.6 M -8 -1 L -1 7.4 M 3 -8 L 8.4 -0.6" />
              </g>
            )}
            {!far && <path d="M -5.6 -5.6 C 0 -7.8 6 -6 7.4 -1" fill="none" stroke={rimC} strokeWidth={0.9} opacity={0.9} />}
          </g>
        ) : gear.cut === 'sport' ? (
          // Ep08 sport jacket: dark shoulder cap with one thin accent line
          <g>
            <path d="M -6 -6.6 C 1 -8.6 7.6 -6.4 8.4 0 C 8.6 5.6 2 8 -5 6.8 C -8.6 3 -8.8 -3.4 -6 -6.6 Z" fill={trim} stroke={INK} strokeWidth={CONTOUR} />
            {!far && <path d="M -4.6 -4.8 C 0.6 -6.8 5.6 -5.2 6.8 -0.8" fill="none" stroke={panel} strokeWidth={1} />}
          </g>
        ) : gear.cut === 'race' ? (
          // hard shoulder slider
          <g>
            <path d="M -6 -6.6 C 1 -8.6 7.6 -6.4 8.4 0 C 8.6 5.6 2 8 -5 6.8 C -8.6 3 -8.8 -3.4 -6 -6.6 Z" fill={panel} stroke={INK} strokeWidth={CONTOUR} />
            <path d="M -3.4 -5.4 C 1 -6.8 5.6 -5 6.2 -0.4 C 6.2 3.2 2.4 5 -2.4 4.4 C -4.8 2 -5 -2.6 -3.4 -5.4 Z" fill={tone('#C9CDD2')} stroke={INK} strokeWidth={DETAIL} />
            {!far && (
              <>
                <path d="M -2 -4.4 C 1.4 -5.4 4.6 -4 5.2 -0.8" fill="none" stroke="#FFFFFF" strokeWidth={0.7} opacity={0.9} />
                <circle cx={-1.4} cy={1.8} r={0.5} fill={INK} />
                <circle cx={3.6} cy={1.6} r={0.5} fill={INK} />
              </>
            )}
          </g>
        ) : (
          <g>
            <path d={gear.cut === 'fitted' ? 'M -6.6 -7 C 1.4 -9.4 8.6 -6.8 9.4 0 C 9.4 5 5 7.6 -1 7.6 L -5.6 6.4 C -8.8 3 -9 -3.6 -6.6 -7 Z' : 'M -6 -6.6 C 1 -8.6 7.6 -6.4 8.4 0 C 8.6 5.6 2 8 -5 6.8 C -8.6 3 -8.8 -3.4 -6 -6.6 Z'} fill={gear.cut === 'fitted' ? tone(lightOf(j.panel, 0.03)) : panel} stroke={INK} strokeWidth={CONTOUR} />
            {!far && (
              <>
                <path d="M -2 -6.8 C -0.6 -2 -0.6 3 -1.4 7.2" fill="none" stroke={INK} strokeWidth={DETAIL} />
                <path d="M 2.4 -7.2 C 3.8 -2.6 3.8 2.6 2.8 7.2" fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.7} />
                {gear.cut === 'fitted' && <path d="M 5.8 -5.6 C 7.4 -2.4 7.4 2 6 5.4" fill="none" stroke={INK} strokeWidth={MICRO} opacity={0.7} />}
                <path d="M -5.6 -5.8 C 0 -8.2 6.4 -6.4 8 -1" fill="none" stroke={rimC} strokeWidth={0.9} opacity={0.95} />
                {gear.cut === 'loose' && <path d="M -6 -6.6 C 1 -8.6 7.6 -6.4 8.4 0 C 4 -2.6 -1 -3.4 -7.4 -3 Z" fill={lightOf(j.panel, 0.3)} opacity={0.5} />}
                {gear.cut === 'adv' && <path d="M -5.2 3.6 C -1 5.4 4 5 7.8 2.6" fill="none" stroke="#E9EEF2" strokeWidth={1.2} />}
              </>
            )}
          </g>
        )}
        {!far && extras && has(look, 'claw-mark') && (
          <g transform="translate(13 -1) rotate(90)">
            <ClawMark color={EXTRA_COLORS.claw} size={0.9} />
          </g>
        )}
      </g>
      {/* ---- cuff of a short glove: sleeve closure tab */}
      {gear.glove === 'short' && !far && (
        <g transform={`translate(${wrist[0]} ${wrist[1]}) rotate(${fa})`}>
          <path d={`M -1.6 ${-wF * 0.5} L -1.6 ${wF * 0.5}`} stroke={INK} strokeWidth={DETAIL} />
          <rect x={-5.2} y={-1.4} width={3.4} height={2.6} rx={0.5} fill={trim} stroke={INK} strokeWidth={0.3} />
        </g>
      )}
      <g transform={`translate(${hand[0]} ${hand[1]}) rotate(${fa})`}>
        <GloveV3 look={look} type={gear.glove} k={k} tone={tone} detail={!far} />
      </g>
      {!far && onGrip && look.id === 'captain' && (
        <g transform={`translate(${hand[0]} ${hand[1]})`}>
          <CoverBrake look={look} k={k} />
        </g>
      )}
    </g>
  );
};

// ════════════════════════════════════════════════════════════════ LEG
const LegV3: React.FC<{look: RiderLook; gear: Gear; hip: V; knee: V; foot: V; k: number; dust: number; pitch?: number; extras?: boolean; seed: number}> = ({look, gear, hip, knee, foot, k, dust, pitch = 0, extras = true, seed}) => {
  const ankle = ankleOf(foot);
  const pants = look.pants;
  const baggy = gear.pants === 'mx' ? 1.1 : gear.pants === 'cargo' ? 1.04 : gear.pants === 'race' ? 0.94 : 1;
  const wT = 17 * k * baggy;
  const wS = 13 * k * baggy;
  const td = norm(sub(knee, hip));
  const sd = norm(sub(ankle, knee));
  const ka = angleOf(sd);
  const ta = angleOf(td);
  const denim = gear.pants === 'jeans' || gear.pants === 'denim';
  const front = mul(shadowSide(knee, ankle), -1); // lit / front side of the shin
  const kp = add(knee, mul(front, 4.2 * k));
  const top = mul(shadowSide(hip, knee), -1); // top of the thigh
  const st = stitchOf(pants);
  const P = (a: V, n: V, d: number, al: V, t: number): V => add(add(a, mul(n, d)), mul(al, t));
  const L = (a: V, b: V) => `M ${f(a[0])} ${f(a[1])} L ${f(b[0])} ${f(b[1])}`;
  const Q = (a: V, c: V, b: V) => `M ${f(a[0])} ${f(a[1])} Q ${f(c[0])} ${f(c[1])} ${f(b[0])} ${f(b[1])}`;
  const thighLen = len(sub(knee, hip));
  const shinLen = len(sub(ankle, knee));
  const dusty = Math.max(0, Math.min(1, dust));
  const bootTop = Math.min(shinLen - 4, bootHeight(gear.boot));
  return (
    <g {...S}>
      <LimbV3 pts={[hip, knee, gear.pants === 'denim' ? add(ankle, mul(sd, -7)) : ankle]} w={[wT, wS]} fill={pants} />
      {gear.pants === 'print' && <PriyaLegPrintSide look={look} hip={hip} knee={knee} ankle={ankle} wT={wT} wS={wS} />}
      {/* ordinary jeans: worn-in fade along the top of the thigh and down the shin */}
      {gear.pants === 'denim' && (
        <path d={`${L(P(hip, top, wT * 0.26, td, 12), P(knee, top, wT * 0.2, td, -5))} ${L(P(knee, front, wS * 0.2, sd, 8), P(knee, front, wS * 0.18, sd, shinLen * 0.55))}`} stroke={lightOf(pants, 0.2)} strokeWidth={3.4 * k} opacity={0.6} />
      )}
      {/* outer seam */}
      {denim ? (
        <>
          <Stitch d={`${L(P(hip, top, wT * 0.1, td, 6), P(knee, top, wT * 0.1, td, -5))}`} on="#C98A3A" opacity={0.9} />
          <path d={L(P(hip, top, wT * 0.16, td, 6), P(knee, top, wT * 0.16, td, -5))} stroke="#D9A45A" strokeWidth={MICRO} strokeDasharray="1.1 0.9" strokeLinecap="butt" opacity={0.85} />
          {/* front pocket arc */}
          <path d={Q(P(hip, top, wT * 0.46, td, 9), P(hip, top, wT * 0.05, td, 9), P(hip, top, wT * 0.02, td, 2))} fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.75} />
        </>
      ) : (
        <path d={L(P(hip, top, wT * 0.06, td, 5), P(knee, top, wT * 0.06, td, -5))} stroke={INK} strokeWidth={DETAIL} opacity={0.45} />
      )}
      {gear.pants === 'race' && has(look, 'neon-piping') && (
        <path d={`${L(P(hip, top, wT * 0.3, td, 4), P(knee, top, wT * 0.3, td, -6))} ${L(P(knee, front, -wS * 0.3, sd, 8), P(ankle, front, -wS * 0.3, sd, -bootTop))}`} stroke={V3C.neon} strokeWidth={0.7} />
      )}
      {gear.pants === 'cargo' && (
        // thigh cargo pocket with a flap
        <g transform={`translate(${f(P(hip, top, -wT * 0.02, td, thighLen * 0.52)[0])} ${f(P(hip, top, -wT * 0.02, td, thighLen * 0.52)[1])}) rotate(${ta})`}>
          <rect x={-6} y={-4.6 * k} width={12} height={9.2 * k} rx={1.2} fill={lightOf(pants, 0.05)} stroke={INK} strokeWidth={DETAIL} />
          <path d={`M -6 ${-4.6 * k} L -6 ${4.6 * k}`} stroke={INK} strokeWidth={1.4} opacity={0.5} />
          <path d={`M -2.6 ${-4.6 * k} L -2.6 ${4.6 * k}`} stroke={INK} strokeWidth={DETAIL} />
          <Stitch d={`M -1.4 ${-3.6 * k} L 5 ${-3.6 * k} L 5 ${3.6 * k} L -1.4 ${3.6 * k}`} on={pants} />
          <circle cx={-4.2} cy={0} r={0.6} fill={V3C.steel} stroke={INK} strokeWidth={0.2} />
        </g>
      )}
      {gear.pants === 'mx' && (
        // loose MX pants: panel + worn knee patch
        <path d={L(P(hip, top, -wT * 0.2, td, thighLen * 0.3), P(knee, top, -wT * 0.2, td, -8))} stroke={mix(pants, look.jacket.panel, 0.55)} strokeWidth={3.2 * k} />
      )}
      {gear.pants === 'leather' && <path d={L(P(hip, top, wT * 0.3, td, 8), P(knee, top, wT * 0.3, td, -9))} stroke={lightOf(pants, 0.22)} strokeWidth={1} opacity={0.7} />}
      {/* v4: the outer seam carries on down the shin; a zipped vent on textile thighs */}
      {extras && !denim && <Stitch d={L(P(knee, front, -wS * 0.16, sd, 9 * k), P(ankle, front, -wS * 0.16, sd, -bootTop))} on={pants} opacity={0.75} />}
      {extras && (gear.pants === 'textile' || gear.pants === 'race') && <Zip d={L(P(hip, top, wT * 0.27, td, thighLen * 0.3), P(hip, top, wT * 0.25, td, thighLen * 0.62))} pull={P(hip, top, wT * 0.25, td, thighLen * 0.62)} dir={ta} />}
      {/* creases: hip fold, behind the knee */}
      {[0, 1, 2].map((i) => (
        <path key={i} d={Q(P(hip, top, wT * 0.42, td, 3.5 + i * 2.6), P(hip, top, wT * 0.05, td, 5 + i * 3.2), P(hip, top, -wT * 0.24, td, 4 + i * 3))} fill="none" stroke={INK} strokeWidth={i === 0 ? DETAIL : MICRO} opacity={0.65} />
      ))}
      {[0, 1].map((i) => (
        <path key={'k' + i} d={Q(P(knee, front, -wS * 0.5, sd, 1 + i * 2.4), P(knee, front, -wS * 0.12, sd, 2.4 + i * 2.6), P(knee, front, wS * 0.05, sd, 5 + i * 2.6))} fill="none" stroke={INK} strokeWidth={MICRO} opacity={0.7} />
      ))}
      {(denim || gear.pants === 'mx' || gear.pants === 'cargo') &&
        [0.42, 0.62].map((t, i) => (
          <path key={'s' + i} d={Q(P(knee, front, wS * 0.4, sd, shinLen * t), P(knee, front, 0, sd, shinLen * t + 1.8), P(knee, front, -wS * 0.36, sd, shinLen * t + 0.6))} fill="none" stroke={INK} strokeWidth={MICRO} opacity={0.6} />
        ))}
      {/* ---- knee */}
      <g transform={`translate(${kp[0]} ${kp[1]}) rotate(${ka})`}>
        {gear.pants === 'denim' ? (
          // nothing worn outside: faded cloth pulled over the bent knee
          <g>
            <ellipse cx={0.6 * k} cy={-1.4 * k} rx={5 * k} ry={2.4 * k} fill={lightOf(pants, 0.22)} opacity={0.75} />
            <path d={`M ${-4.6 * k} ${-3.4 * k} C ${-1 * k} ${-5 * k} ${4 * k} ${-4.8 * k} ${7.4 * k} ${-3 * k} M ${-3.6 * k} ${1.6 * k} C ${0 * k} ${2.8 * k} ${3 * k} ${2.4 * k} ${6 * k} ${1 * k}`} fill="none" stroke={INK} strokeWidth={MICRO} opacity={0.65} />
          </g>
        ) : gear.pants === 'jeans' ? (
          // armour under the denim: a soft bulge + stretch seams
          <g>
            <path d={`M ${-4.6 * k} ${-3.6 * k} C ${-1 * k} ${-5.2 * k} ${4 * k} ${-5 * k} ${7.4 * k} ${-3 * k}`} fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.7} />
            <path d={`M ${-3.6 * k} ${0.6 * k} L ${6.4 * k} ${0.6 * k} M ${-3.2 * k} ${2.4 * k} L ${6 * k} ${2.4 * k}`} stroke={INK} strokeWidth={MICRO} opacity={0.6} />
            <Stitch d={`M ${-4 * k} ${-1.6 * k} L ${7 * k} ${-1.4 * k}`} on="#C98A3A" opacity={0.8} />
          </g>
        ) : gear.pants === 'mx' ? (
          // big strapped knee guard
          <g>
            <path d={`M ${-6 * k} ${-4.6 * k} C ${0 * k} ${-6.6 * k} ${8 * k} ${-6 * k} ${12 * k} ${-3.6 * k} L ${12.6 * k} ${2.6 * k} C ${7 * k} ${4.4 * k} ${0 * k} ${4.8 * k} ${-6 * k} ${3.6 * k} Z`} fill={look.jacket.trim} stroke={INK} strokeWidth={CONTOUR} />
            <path d={`M ${-1 * k} ${-5.6 * k} L ${-1.4 * k} ${4.4 * k} M ${6 * k} ${-5.8 * k} L ${6 * k} ${4.2 * k}`} stroke={INK} strokeWidth={DETAIL} />
            <path d={`M ${-5 * k} ${-3.6 * k} C ${0 * k} ${-5.6 * k} ${7 * k} ${-5.2 * k} ${11.4 * k} ${-3 * k}`} fill="none" stroke={warmRim(look.jacket.trim)} strokeWidth={0.7} />
          </g>
        ) : (
          // v4: shaped knee armour: cup over the knee, hinged plate down the shin, two straps round the leg
          (() => {
            const ac = gear.pants === 'leather' ? mix(pants, '#000', 0.2) : look.jacket.trim;
            const q = (v: number) => f(v * k);
            return (
              <g>
                {[0.4, 8.2].map((x) => (
                  <g key={x}>
                    <path d={`M ${q(x)} ${q(2.6)} L ${q(x + 0.5)} ${q(10.3)}`} stroke={INK} strokeWidth={2.3 * k} strokeLinecap="butt" />
                    <path d={`M ${q(x)} ${q(2.6)} L ${q(x + 0.5)} ${q(10.1)}`} stroke={mix(ac, '#000', 0.25)} strokeWidth={1.4 * k} strokeLinecap="butt" />
                  </g>
                ))}
                <path d={`M ${q(3.6)} ${q(-5.4)} C ${q(7)} ${q(-5.2)} ${q(10)} ${q(-4.4)} ${q(12.4)} ${q(-3.2)} L ${q(12)} ${q(2.4)} C ${q(9)} ${q(3.4)} ${q(6)} ${q(3.8)} ${q(3)} ${q(3.8)} Z`} fill={mix(ac, '#000', 0.14)} stroke={INK} strokeWidth={DETAIL * 1.3} />
                <path d={`M ${q(-6.6)} ${q(1.4)} C ${q(-7.2)} ${q(-3.2)} ${q(-3.8)} ${q(-6.2)} ${q(0.8)} ${q(-6.2)} C ${q(3.4)} ${q(-6.2)} ${q(5.4)} ${q(-5.4)} ${q(6)} ${q(-4.6)} L ${q(5.4)} ${q(3.4)} C ${q(2)} ${q(4.2)} ${q(-2.6)} ${q(4)} ${q(-5)} ${q(3.2)} C ${q(-6)} ${q(2.8)} ${q(-6.5)} ${q(2.2)} ${q(-6.6)} ${q(1.4)} Z`} fill={ac} stroke={INK} strokeWidth={CONTOUR} />
                <path d={`M ${q(-5.6)} ${q(1.6)} C ${q(-2)} ${q(2.8)} ${q(2)} ${q(2.8)} ${q(5.2)} ${q(2)} L ${q(5.4)} ${q(3.4)} C ${q(2)} ${q(4.2)} ${q(-2.6)} ${q(4)} ${q(-5)} ${q(3.2)} Z`} fill={coolShadow(ac)} opacity={0.9} />
                <path d={`M ${q(-5)} ${q(-2.6)} C ${q(-3)} ${q(-5)} ${q(1.6)} ${q(-5.4)} ${q(4.8)} ${q(-4.2)}`} fill="none" stroke={warmRim(ac)} strokeWidth={0.8} />
                <path d={`M ${q(6.6)} ${q(-4.1)} C ${q(8.6)} ${q(-3.8)} ${q(10.4)} ${q(-3.2)} ${q(11.6)} ${q(-2.6)}`} fill="none" stroke={warmRim(ac)} strokeWidth={0.55} opacity={0.85} />
                <path d={`M ${q(-2.4)} ${q(-2.2)} L ${q(-2.4)} ${q(0.4)} M ${q(0)} ${q(-2.6)} L ${q(0)} ${q(0.2)} M ${q(2.4)} ${q(-2.4)} L ${q(2.4)} ${q(0.4)}`} stroke={INK} strokeWidth={0.7 * k} opacity={0.7} />
                {gear.pants === 'leather' && <path d={`M ${q(-5.2)} ${q(0.8)} C ${q(-5.4)} ${q(-2.6)} ${q(-2.6)} ${q(-4.8)} ${q(0.8)} ${q(-4.8)}`} fill="none" stroke={stitchOf(pants)} strokeWidth={MICRO} strokeDasharray="1 0.8" strokeLinecap="butt" />}
              </g>
            );
          })()
        )}
        {extras && has(look, 'knee-sliders') && (
          <g>
            <rect x={-1 * k} y={2.4 * k} width={9.4 * k} height={4.8 * k} rx={2} fill={look.jacket.panel} stroke={INK} strokeWidth={CONTOUR} />
            <rect x={0.4 * k} y={3.5 * k} width={6.6 * k} height={2.4 * k} rx={1} fill={INK} opacity={0.7} />
            <path d={`M ${0.4 * k} ${3 * k} L ${7 * k} ${3 * k}`} stroke="#FFFFFF" strokeWidth={0.4} opacity={0.7} />
          </g>
        )}
      </g>
      {/* jeans cuff rolled over the riding shoe */}
      {gear.pants === 'jeans' && (
        <g transform={`translate(${ankle[0]} ${ankle[1]}) rotate(${ka})`}>
          <path d={`M ${-bootTop - 3.2} ${-wS * 0.56} L ${-bootTop + 0.6} ${-wS * 0.56} L ${-bootTop + 0.6} ${wS * 0.56} L ${-bootTop - 3.2} ${wS * 0.56} Z`} fill={lightOf(pants, 0.2)} stroke={INK} strokeWidth={DETAIL} />
          <Stitch d={`M ${-bootTop - 2.2} ${-wS * 0.5} L ${-bootTop - 2.2} ${wS * 0.5}`} on="#C98A3A" />
        </g>
      )}
      {/* dust on the lower leg */}
      {dusty > 0 && (
        <g>
          <path d={L(P(knee, front, 0, sd, shinLen * 0.45), ankle)} stroke={V3C.dust} strokeWidth={wS} opacity={0.34 * dusty} />
          <path d={L(P(knee, front, 0, sd, shinLen * 0.7), ankle)} stroke={V3C.dust} strokeWidth={wS} opacity={0.3 * dusty} />
          <g transform={`translate(${knee[0]} ${knee[1]}) rotate(${ka})`}>
            <Flecks n={Math.round(18 * dusty)} x={shinLen * 0.25} y={-wS * 0.42} w={shinLen * 0.7} h={wS * 0.84} seed={seed + 11} color={V3C.dustDark} opacity={0.7} />
          </g>
        </g>
      )}
      <BootV3 look={look} type={gear.boot} foot={foot} knee={knee} k={k} dust={dusty} pitch={pitch} seed={seed} />
      {/* plain jeans hem, down over the top of the boot */}
      {gear.pants === 'denim' && (
        <g transform={`translate(${ankle[0]} ${ankle[1]}) rotate(${ka})`}>
          <path d={`M -16 ${-wS * 0.5} L -4.6 ${-wS * 0.58} C -2.4 ${-wS * 0.2} -0.6 ${wS * 0.2} 0.6 ${wS * 0.68} L -16 ${wS * 0.5} Z`} fill={pants} />
          <path d={`M -16 ${-wS * 0.08} L -3 ${-wS * 0.1} L -4.6 ${-wS * 0.58} L -16 ${-wS * 0.5} Z`} fill={coolShadow(pants)} />
          <path d={`M -16 ${-wS * 0.5} L -4.6 ${-wS * 0.58} C -2.4 ${-wS * 0.2} -0.6 ${wS * 0.2} 0.6 ${wS * 0.68} L -16 ${wS * 0.5}`} fill="none" stroke={INK} strokeWidth={CONTOUR} />
          <Stitch d={`M -5.9 ${-wS * 0.5} C -3.8 ${-wS * 0.2} -2 ${wS * 0.2} -0.9 ${wS * 0.58}`} on="#C98A3A" />
          <path d={`M -9.4 ${wS * 0.38} C -8.4 ${wS * 0.1} -8.6 ${-wS * 0.1} -9.6 ${-wS * 0.28}`} fill="none" stroke={INK} strokeWidth={MICRO} opacity={0.6} />
        </g>
      )}
    </g>
  );
};

// ════════════════════════════════════════════════════════════════ TORSO
type TorsoGeo = {T: number; d: string; xbLow: number; xbMid: number; xbUp: number; xcTop: number; xcMid: number; xBelly: number; xWaist: number; hem: number};
const torsoGeo = (T: number, gear: Gear, depth: number, belly: number, slump: number, waistK = 1): TorsoGeo => {
  const wk = 1 + (waistK - 1) * 0.6;
  const ch = gear.chest * depth;
  const wf = gear.waist * (0.5 + 0.5 * depth) * wk;
  const bk = gear.back * depth;
  const wb = (0.4 + 0.6 * gear.waist) * (0.5 + 0.5 * depth) * (1 + (wk - 1) * 0.6);
  const hem = gear.hem;
  const xbLow = -15.2 * wb;
  const xbMid = -14.6 * bk - slump * 8;
  const xbUp = -14 * bk - slump * 8.6;
  const xTopB = -10.6 * bk - slump * 5.4;
  const xcTop = 14.2 * ch - slump * 3.4;
  const xcMid = 15.2 * ch - slump * 5;
  const xBelly = 14 * wf + belly * 9;
  const xWaist = 11.6 * wf + belly * 8.5;
  const d =
    `M 7 ${6 + hem} C 0 ${8.8 + hem} -10 ${8.4 + hem} ${f(-14.4 * wb)} ${4.2 + hem} C ${f(-17.4 * wb)} -2 ${f(-17 * wb)} -12 ${f(xbLow)} -20 ` +
    `C ${f(xbMid)} ${f(-T * 0.62)} ${f(xbUp)} ${f(-T + 9)} ${f(xTopB)} ${f(-T + 1.4)} C ${f(xTopB + 3.2)} ${f(-T - 4)} -2 ${f(-T - 6.4)} 3 ${f(-T - 5.6)} ` +
    `C 9 ${f(-T - 4.4)} ${f(xcTop - 1)} ${f(-T + 1.6)} ${f(xcTop)} ${f(-T + 9)} C ${f(xcMid)} ${f(-T * 0.6)} ${f(xBelly)} -24 ${f(xWaist)} -14 ` +
    `C ${f(10 + belly * 5)} -6 ${f(9.6 + belly * 2.4)} ${f(hem * 0.5)} 7 ${6 + hem} Z`;
  return {T, d, xbLow, xbMid, xbUp, xcTop, xcMid, xBelly, xWaist, hem};
};

/** Things worn on the back, drawn BEHIND the torso (torso-local frame: origin hip, −y to the shoulder). */
const BackGear: React.FC<{look: RiderLook; g: TorsoGeo; frame: number}> = ({look, g, frame}) => {
  const {T} = g;
  const j = look.jacket;
  if (has(look, 'hydration-pack')) return <PriyaPackSide look={look} g={g} />; // Ep09
  if (has(look, 'camera-backpack')) {
    const pack = look.helmet.accent;
    const pk = coolShadow(pack);
    const bx = g.xbMid + 2.4;
    return (
      <g {...S}>
        {has(look, 'tripod') && (
          <g transform={`translate(${bx - 21} ${-T * 0.5}) rotate(-6)`}>
            {[-2.2, 0, 2.2].map((x, i) => (
              <rect key={i} x={x - 1.3} y={-T * 0.5 - 30} width={2.6} height={T + 24} rx={1.1} fill={i === 1 ? EXTRA_COLORS.tripod : coolShadow(EXTRA_COLORS.tripod)} stroke={INK} strokeWidth={DETAIL} />
            ))}
            {[-T * 0.5 - 18, -T * 0.1, T * 0.3].map((v) => (
              <rect key={v} x={-4} y={v} width={8} height={2.8} rx={0.8} fill={EXTRA_COLORS.steel} stroke={INK} strokeWidth={DETAIL} />
            ))}
            {[T * 0.5 - 7].map((v) => (
              <rect key={v} x={-3.8} y={v} width={7.6} height={2.2} rx={0.7} fill="#16171A" stroke={INK} strokeWidth={DETAIL} />
            ))}
            <rect x={-3.8} y={-T * 0.5 - 38} width={7.6} height={8} rx={1.4} fill="#26272A" stroke={INK} strokeWidth={CONTOUR} />
            <circle cx={0} cy={-T * 0.5 - 40.6} r={3} fill={EXTRA_COLORS.steel} stroke={INK} strokeWidth={DETAIL} />
            <path d={`M 3.8 ${-T * 0.5 - 34} L 8.4 ${-T * 0.5 - 32.6}`} stroke={INK} strokeWidth={1.6} />
            <path d={`M -0.9 ${-T * 0.5 - 41.6} a 1.2 1.2 0 0 1 1.8 0`} fill="none" stroke="#FFFFFF" strokeWidth={0.4} />
          </g>
        )}
        <path d={`M ${bx} ${-T - 15} C ${bx - 9} ${-T - 16.4} ${bx - 19} ${-T - 14} ${bx - 22} ${-T - 8} L ${bx - 25} -5 C ${bx - 25} -1 ${bx - 22} 1 ${bx - 18} 1 L ${bx - 1} -1 C ${bx} -20 ${bx} ${-T * 0.6} ${bx} ${-T - 15} Z`} fill={pack} stroke={INK} strokeWidth={CONTOUR * 1.3} />
        <path d={`M ${bx - 12} ${-T - 15.6} C ${bx - 18} ${-T - 14} ${bx - 21} ${-T - 11} ${bx - 22} ${-T - 8} L ${bx - 25} -5 C ${bx - 25} -1 ${bx - 22} 1 ${bx - 18} 1 L ${bx - 12} 0.3 Z`} fill={pk} />
        {/* lid seam, front pocket with zip, compression straps with buckles, side bottle pocket */}
        <path d={`M ${bx - 1} ${-T - 6} C ${bx - 8} ${-T - 7} ${bx - 16} ${-T - 6} ${bx - 22.6} ${-T - 3}`} fill="none" stroke={j.panel} strokeWidth={1} />
        <Zip d={`M ${bx - 2} ${-T - 9.6} C ${bx - 8} ${-T - 10.6} ${bx - 15} ${-T - 9.6} ${bx - 21} ${-T - 7}`} pull={[bx - 20.6, -T - 7.2]} dir={150} />
        {[-T * 0.6, -T * 0.24].map((v) => (
          <g key={v}>
            <path d={`M ${bx - 0.4} ${v} L ${bx - 24} ${v + 1.6}`} stroke={INK} strokeWidth={2.8} />
            <path d={`M ${bx - 0.4} ${v} L ${bx - 24} ${v + 1.6}`} stroke={j.panel} strokeWidth={1.4} />
            <rect x={bx - 9} y={v - 1} width={3.6} height={3} rx={0.5} fill="#1B1C1F" stroke={INK} strokeWidth={0.3} />
          </g>
        ))}
        {/* padded camera-cube door (grey) with its own zip, and a lens-cap tether */}
        <rect x={bx - 19.6} y={-T * 0.52} width={15} height={T * 0.2} rx={2.4} fill={j.panel} stroke={INK} strokeWidth={DETAIL} />
        <rect x={bx - 18.4} y={-T * 0.52 + 1.2} width={12.6} height={T * 0.2 - 2.4} rx={1.6} fill="none" stroke={stitchOf(j.panel)} strokeWidth={MICRO} strokeDasharray="1 0.8" strokeLinecap="butt" />
        <circle cx={bx - 12} cy={-T * 0.42} r={2.6} fill="#17181B" stroke={INK} strokeWidth={DETAIL} />
        <circle cx={bx - 12} cy={-T * 0.42} r={1.3} fill="#2E3A4A" />
        <path d={`M ${bx - 13} ${-T * 0.42 - 0.9} a 1.3 1.3 0 0 1 1.6 -0.3`} fill="none" stroke="#FFFFFF" strokeWidth={0.35} />
        <rect x={bx - 19} y={-T * 0.17} width={14} height={T * 0.12 + 8} rx={2.4} fill={lightOf(pack, 0.1)} stroke={INK} strokeWidth={DETAIL} />
        <Stitch d={`M ${bx - 17.6} ${-T * 0.17 + 1.4} L ${bx - 6.4} ${-T * 0.17 + 1.4}`} on={pk} />
        <path d={`M ${bx - 2} ${-T - 14.2} C ${bx - 8} ${-T - 15.4} ${bx - 16} ${-T - 14.2} ${bx - 20} ${-T - 10.6}`} fill="none" stroke={warmRim(pack)} strokeWidth={0.9} />
        <path d={`M ${bx - 4} ${-T - 15} C ${bx - 3} ${-T - 22} ${bx + 3} ${-T - 22} ${bx + 3} ${-T - 15}`} fill="none" stroke={INK} strokeWidth={2.2} />
        {/* a small red "recording" tally cube clipped on the strap */}
        <rect x={bx - 6.6} y={-T - 20.4} width={3} height={3} rx={0.6} fill="#1B1C1F" stroke={INK} strokeWidth={0.3} />
      </g>
    );
  }
  if (has(look, 'one-strap-backpack') || has(look, 'hoodie-collar')) {
    const h = EXTRA_COLORS.hoodie;
    const bx = g.xbMid + 1.5;
    const sway = Math.sin((frame + lookSeed(look)) / 21) * 0.6;
    return (
      <g {...S}>
        {has(look, 'one-strap-backpack') && (
          // small day pack hanging low and crooked off one shoulder
          <g transform={`translate(${bx - 1} ${-T * 0.44}) rotate(${-13 + sway})`}>
            <path d="M 0 -15 C -6 -16.4 -12.6 -14 -13.6 -8 L -14.6 9 C -14.4 13 -11 14.6 -7 14 L 0 12 Z" fill={V3C.latifPack} stroke={INK} strokeWidth={CONTOUR * 1.2} />
            <path d="M -8 -15.2 C -11.6 -13.6 -13.2 -11 -13.6 -8 L -14.6 9 C -14.4 13 -11 14.6 -7 14 L -7.6 13.9 Z" fill={coolShadow(V3C.latifPack)} />
            <Zip d="M -0.6 -9 C -5 -10 -10 -9 -13.2 -6" pull={[-13, -6]} dir={120} metal={V3C.latifPackTrim} />
            <path d="M -1 0 C -5 -0.6 -10 0 -13.8 2" fill="none" stroke={INK} strokeWidth={DETAIL} />
            <rect x={-11.6} y={3.6} width={8} height={6.6} rx={1.4} fill={coolShadow(V3C.latifPack, 0.05)} stroke={INK} strokeWidth={DETAIL} />
            <path d="M -1 -14.4 C -5 -15.4 -9.4 -14.2 -12 -11" fill="none" stroke={warmRim(V3C.latifPack)} strokeWidth={0.7} />
            {/* the unused second strap dangling */}
            <path d="M -9 13.6 C -11 18 -9 22 -6.4 24" fill="none" stroke={INK} strokeWidth={2.2} />
            <path d="M -9 13.6 C -11 18 -9 22 -6.4 24" fill="none" stroke={coolShadow(V3C.latifPack)} strokeWidth={1.1} />
          </g>
        )}
        {has(look, 'hoodie-collar') && (
          <g>
            <path d={`M 0 ${-T - 5} C -5 ${-T - 13} -16 ${-T - 13} -19.4 ${-T - 4} C -21 ${-T + 4} -17 ${-T + 9} -10.6 ${-T + 7} Z`} fill={h} stroke={INK} strokeWidth={CONTOUR} />
            <path d={`M -9 ${-T - 9.4} C -14 ${-T - 7} -16 ${-T - 1} -13 ${-T + 4}`} fill="none" stroke={coolShadow(h)} strokeWidth={1.6} />
            <path d={`M -4 ${-T - 8} C -8 ${-T - 6} -9.6 ${-T - 1} -8 ${-T + 3}`} fill="none" stroke={INK} strokeWidth={MICRO} opacity={0.6} />
          </g>
        )}
      </g>
    );
  }
  if (look.id === 'hunter') {
    // Newbie's hood, down on his back, light-grey lining showing
    return (
      <g {...S}>
        <path d={`M 1 ${-T - 5} C -4 ${-T - 11.6} -13.6 ${-T - 11} -16.6 ${-T - 3} C -18.4 ${-T + 5} -15.4 ${-T + 12} -9.6 ${-T + 10} Z`} fill={lightOf(j.base, 0.05)} stroke={INK} strokeWidth={CONTOUR * 1.2} />
        <path d={`M -1 ${-T - 7.4} C -6 ${-T - 9.6} -11.4 ${-T - 7.6} -12.6 ${-T - 3.4} C -10 ${-T - 5.4} -5.4 ${-T - 5.4} -2 ${-T - 3.6} Z`} fill={mix(j.panel, '#3A3F47', 0.45)} stroke={INK} strokeWidth={DETAIL} />
        <path d={`M -12.8 ${-T - 1} C -14 ${-T + 3} -13 ${-T + 7} -10.4 ${-T + 8.6}`} fill="none" stroke={INK} strokeWidth={MICRO} opacity={0.7} />
        <path d={`M -4 ${-T - 9.6} C -9.6 ${-T - 11} -14.4 ${-T - 7.4} -15.8 ${-T - 1.4}`} fill="none" stroke={warmRim(j.base)} strokeWidth={0.6} opacity={0.8} />
      </g>
    );
  }
  if (look.id === 'chaprii') {
    // aero hump on the race jacket
    return (
      <g {...S}>
        <path d={`M ${g.xbUp + 5} ${-T + 0.6} C ${g.xbUp - 6} ${-T - 2} ${g.xbUp - 12} ${-T + 12} ${g.xbUp - 7.4} ${-T * 0.62} C ${g.xbMid - 3} ${-T * 0.5} ${g.xbMid + 1} ${-T * 0.44} ${g.xbMid + 4} ${-T * 0.42} Z`} fill={j.base} stroke={INK} strokeWidth={CONTOUR * 1.2} />
        <path d={`M ${g.xbUp + 1} ${-T + 2.4} C ${g.xbUp - 6} ${-T + 3} ${g.xbUp - 8.6} ${-T + 13} ${g.xbUp - 5.4} ${-T * 0.64}`} fill="none" stroke={j.panel} strokeWidth={2.4} />
        <path d={`M ${g.xbUp + 3} ${-T + 0.9} C ${g.xbUp - 4} ${-T - 0.6} ${g.xbUp - 9} ${-T + 7} ${g.xbUp - 8.8} ${-T + 14}`} fill="none" stroke={lightOf(j.base, 0.5)} strokeWidth={0.7} />
      </g>
    );
  }
  return null;
};

const Torso: React.FC<{look: RiderLook; gear: Gear; hip: V; shoulder: V; frame: number; uid: string; depth: number; belly: number; slump: number; waist: number; dust: number; extras: boolean}> = ({look, gear, hip, shoulder, frame, uid, depth, belly, slump, waist, dust, extras}) => {
  const j = look.jacket;
  const v = sub(shoulder, hip);
  const a = angleOf(v) + 90;
  const seed = lookSeed(look);
  const T = len(v) + 0.25 * Math.sin(((frame + seed) / 30) * Math.PI * 2 * 0.3);
  const g = torsoGeo(T, gear, depth, belly, slump, waist);
  const {xbLow, xbMid, xbUp, xcTop, xcMid, xBelly, xWaist, hem} = g;
  const sh = coolShadow(j.base);
  const rimC = warmRim(j.base);
  const cut = gear.cut;
  const hoodie = EXTRA_COLORS.hoodie;
  const beltY = -9.6 + hem * 0.2;
  const brass = has(look, 'brass-zips');
  return (
    <g transform={`translate(${hip[0]} ${hip[1]}) rotate(${a})`} {...S}>
      <defs>
        <clipPath id={`${uid}-torso`}>
          <path d={g.d} />
        </clipPath>
      </defs>
      {extras && <BackGear look={look} g={g} frame={frame} />}
      <path d={g.d} fill={j.base} stroke={INK} strokeWidth={CONTOUR * 2} />
      <g clipPath={`url(#${uid}-torso)`}>
        {/* ---------- cut-specific panels (under the shading) */}
        {cut === 'fitted' && (
          <>
            <path d={`M -3.4 ${-T + 9} C 0 ${-T + 8.4} 3 ${-T + 10} 3 ${-T + 13} C 3.4 ${-T * 0.6} 3.8 -22 3.2 -9.6 L 0.4 -9.4 C 0 -22 -1 ${-T * 0.6} -3.4 ${-T + 9} Z`} fill={j.panel} />
            {/* sculpted chest plate */}
            <path d={`M 4.6 ${-T + 7.4} C 8 ${-T + 5.6} ${xcTop - 2} ${-T + 6} ${xcTop - 0.8} ${-T + 11} C ${xcMid - 0.6} ${-T * 0.7} ${xcMid - 1.6} ${-T * 0.56} ${xcMid - 3.6} ${-T * 0.5} L 5.4 ${-T * 0.5} C 4.4 ${-T * 0.66} 4 ${-T * 0.8} 4.6 ${-T + 7.4} Z`} fill={lightOf(j.base, 0.07)} stroke={INK} strokeWidth={DETAIL} />
            <path d={`M 5.6 ${-T * 0.66} L ${xcMid - 1.4} ${-T * 0.66}`} stroke={INK} strokeWidth={MICRO} opacity={0.7} />
            <path d={`M 5.4 ${-T + 8} C 8 ${-T + 6.6} ${xcTop - 2.4} ${-T + 7} ${xcTop - 1.4} ${-T + 11}`} fill="none" stroke={rimC} strokeWidth={0.55} opacity={0.9} />
          </>
        )}
        {cut === 'boxy' && (
          <>
            {/* quilted yoke */}
            <path d={`M -30 ${-T - 10} L 30 ${-T - 10} L 30 ${-T + 13} C 12 ${-T + 16} -8 ${-T + 16} -30 ${-T + 12} Z`} fill={mix(j.base, j.panel, 0.55)} />
            <g stroke={stitchOf(j.panel)} strokeWidth={MICRO} opacity={0.85}>
              {[-36, -28, -20, -12, -4, 4, 12, 20].map((x) => (
                <path key={x} d={`M ${x} ${-T + 16} L ${x + 22} ${-T - 8} M ${x + 22} ${-T + 16} L ${x} ${-T - 8}`} />
              ))}
            </g>
            <path d={`M -30 ${-T + 12} C -8 ${-T + 16} 12 ${-T + 16} 30 ${-T + 13}`} fill="none" stroke={INK} strokeWidth={DETAIL} />
            <Stitch d={`M -30 ${-T + 13.4} C -8 ${-T + 17.4} 12 ${-T + 17.4} 30 ${-T + 14.4}`} on={j.base} />
            {/* side seam */}
            <path d={`M 0 ${-T + 16} C 1.4 ${-T * 0.5} 1.6 -24 0.6 ${-6 + hem}`} fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.8} />
            <Stitch d={`M 1.4 ${-T + 17} C 2.8 ${-T * 0.5} 3 -24 2 ${-6 + hem}`} on={j.base} />
          </>
        )}
        {cut === 'adv' && (
          <>
            <path d={`M -30 ${-T * 0.36} C -10 ${-T * 0.4} 8 ${-T * 0.4} 30 ${-T * 0.36} L 30 20 L -30 20 Z`} fill={j.panel} />
            <path d={`M -30 ${-T * 0.36} C -10 ${-T * 0.4} 8 ${-T * 0.4} 30 ${-T * 0.36}`} fill="none" stroke={INK} strokeWidth={DETAIL} />
            {/* reflective strips */}
            <path d={`M -30 ${-T * 0.36 - 2} C -10 ${-T * 0.4 - 2} 8 ${-T * 0.4 - 2} 30 ${-T * 0.36 - 2}`} fill="none" stroke="#E9EEF2" strokeWidth={1.5} />
            <path d={`M -3.4 ${-T + 9} C 0 ${-T + 8.4} 3 ${-T + 10} 3 ${-T + 13} L 3.6 ${-T * 0.42} L 0 ${-T * 0.42} C -0.4 ${-T * 0.6} -1 ${-T * 0.8} -3.4 ${-T + 9} Z`} fill={j.panel} />
          </>
        )}
        {cut === 'hoodie' && (
          <>
            <path d={`M -3.4 ${-T + 9} C 0 ${-T + 8.4} 3 ${-T + 10} 3 ${-T + 13} C 3.4 ${-T * 0.6} 3.8 -22 3.2 -9.6 L 0.4 -9.4 C 0 -22 -1 ${-T * 0.6} -3.4 ${-T + 9} Z`} fill={j.panel} opacity={0.9} />
            {/* half-zipped: the grey hoodie shows in the open V */}
            <path d={`M 5 ${-T - 6} L 30 ${-T - 6} L 30 ${-T * 0.5} L ${xcMid - 2.4} ${-T * 0.5} C ${xcMid - 6} ${-T * 0.66} 6 ${-T * 0.84} 5 ${-T - 6} Z`} fill={hoodie} />
            <path d={`M 5 ${-T - 6} C 6 ${-T * 0.84} ${xcMid - 6} ${-T * 0.66} ${xcMid - 2.4} ${-T * 0.5}`} fill="none" stroke={INK} strokeWidth={CONTOUR * 0.8} />
            <path d={`M 6.4 ${-T - 2} C 7.4 ${-T * 0.86} ${xcMid - 5} ${-T * 0.7} ${xcMid - 1.4} ${-T * 0.56}`} fill="none" stroke={coolShadow(hoodie)} strokeWidth={1.2} />
          </>
        )}
        {cut === 'race' && (
          <>
            <path d={`M -5 ${-T + 7} L 4.4 ${-T + 12} L 7 ${-T * 0.5} L 2.4 -8 L -3.6 -8 L -1 ${-T * 0.5} Z`} fill={j.panel} />
            <path d={`M -5 ${-T + 7} L 4.4 ${-T + 12} L 7 ${-T * 0.5} L 2.4 -8`} fill="none" stroke={V3C.neon} strokeWidth={0.7} />
            <path d={`M -5 ${-T + 7} L -1 ${-T * 0.5} L -3.6 -8`} fill="none" stroke={INK} strokeWidth={DETAIL} />
            {/* perforated chest panel */}
            <g fill={lightOf(j.base, 0.3)}>
              {[0, 1, 2, 3].flatMap((r) => [0, 1, 2].map((c) => <circle key={`${r}-${c}`} cx={8 + c * 1.7} cy={-T + 13 + r * 1.9} r={0.32} />))}
            </g>
          </>
        )}
        {cut === 'sport' && (
          // Ep08 sport jacket: black body, one slim chevron blade and a line of piping in the accent colour
          <>
            <path d={`M -5 ${-T * 0.64} L 8 ${-T * 0.5} L 8 ${-T * 0.5 + 3.2} L -5 ${-T * 0.64 + 2.8} Z`} fill={j.panel} />
            <path d={`M -4.6 ${-T + 8} L -1.6 ${-T * 0.52} L -3.6 -8`} fill="none" stroke={j.panel} strokeWidth={0.8} />
          </>
        )}
        {cut === 'loose' && (
          <>
            <path d={`M -3.4 ${-T + 9} C 0 ${-T + 8.4} 3 ${-T + 10} 3 ${-T + 13} C 3.4 ${-T * 0.6} 3.8 -22 3.2 -9.6 L 0.4 -9.4 C 0 -22 -1 ${-T * 0.6} -3.4 ${-T + 9} Z`} fill={j.panel} opacity={0.85} />
            {/* sun-bleached shoulders */}
            <path d={`M -30 ${-T - 10} L 30 ${-T - 10} L 30 ${-T + 8} C 10 ${-T + 13} -10 ${-T + 12} -30 ${-T + 6} Z`} fill={lightOf(j.base, 0.3)} opacity={0.5} />
            {/* stitched repair patch */}
            <rect x={xbMid + 3.4} y={-T * 0.5} width={7.4} height={8.6} rx={1} fill={mix(j.base, '#8A6A4A', 0.5)} stroke={INK} strokeWidth={DETAIL} transform={`rotate(-7 ${xbMid + 7} ${-T * 0.42})`} />
            <rect x={xbMid + 4.3} y={-T * 0.5 + 0.9} width={5.6} height={6.8} rx={0.7} fill="none" stroke={stitchOf(j.base)} strokeWidth={MICRO} strokeDasharray="1 0.8" strokeLinecap="butt" transform={`rotate(-7 ${xbMid + 7} ${-T * 0.42})`} />
          </>
        )}
        {cut === 'plain' && (
          <>
            {/* yoke a shade lighter, piped edge running down the side seam, reflective strip on the ribs */}
            <path d={`M -30 ${-T - 10} L 30 ${-T - 10} L 30 ${-T + 12} C 14 ${-T + 13} -6 ${-T + 15} -30 ${-T + 14} Z`} fill={lightOf(j.base, 0.07)} />
            <path d={`M 30 ${-T + 12} C 14 ${-T + 13} 8 ${-T + 13.4} 2 ${-T + 14} C 3.6 ${-T * 0.58} 3 -26 1.6 -9`} fill="none" stroke={INK} strokeWidth={1.7} />
            <path d={`M 30 ${-T + 12} C 14 ${-T + 13} 8 ${-T + 13.4} 2 ${-T + 14} C 3.6 ${-T * 0.58} 3 -26 1.6 -9`} fill="none" stroke={j.panel} strokeWidth={0.95} />
            <path d={`M -30 ${-T * 0.4} C -10 ${-T * 0.43} 8 ${-T * 0.43} 30 ${-T * 0.4}`} fill="none" stroke={INK} strokeWidth={3.2} />
            <path d={`M -30 ${-T * 0.4} C -10 ${-T * 0.43} 8 ${-T * 0.43} 30 ${-T * 0.4}`} fill="none" stroke="#E9EEF2" strokeWidth={2.2} />
          </>
        )}
        {cut === 'ridetop' && <PriyaTorsoSide look={look} g={g} />}
        {/* ---------- one flat COOL cut shadow: the back, away from the sun */}
        <path d={`M -34 14 L -34 ${-T - 10} C -12 ${-T - 2} ${xbMid + 5.4} ${-T * 0.6} ${xbLow + 5.6} -10 C ${xbLow + 5.6} -4 -7 4 -2 14 Z`} fill={sh} opacity={0.92} />
        {/* shadow the near arm throws on the ribs + under the chest / belly (volume) */}
        <path d={`M -1 ${-T + 6} C 5 ${-T + 9} 7 ${-T + 22} 4 ${-T * 0.44} C 1 ${-T * 0.4} -3 ${-T * 0.46} -4 ${-T * 0.6} C -5 ${-T + 16} -4 ${-T + 9} -1 ${-T + 6} Z`} fill={sh} opacity={0.55} />
        <path d={`M ${xWaist + 2} -15 C ${xWaist - 3} -11.4 ${xWaist - 8} -10.6 2 -11 L 2 -7 L ${xWaist + 3} -7 Z`} fill={sh} opacity={0.75} />
        {belly > 0.1 && <path d={`M ${xBelly + 1} -26 C ${xBelly - 1} -18 ${xWaist - 2} -13.6 ${xWaist - 7} -12.4 C ${xWaist - 3} -16 ${xBelly - 3.6} -21 ${xBelly - 3} -30 Z`} fill={sh} opacity={0.7} />}
        {/* shadow under the chin bar */}
        <ellipse cx={5} cy={-T - 3.4} rx={9} ry={3.4} fill={sh} opacity={0.6} />
        {/* back protector ridge */}
        {cut !== 'hoodie' && cut !== 'loose' && cut !== 'plain' && <path d={`M ${xbLow + 0.6} -16 C ${xbMid + 2.6} ${-T * 0.55} ${xbUp + 2} ${-T + 10} ${xbUp + 5} ${-T + 3}`} fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.8} />}
        {cut === 'fitted' &&
          [0.82, 0.68, 0.54, 0.4].map((t) => <path key={t} d={`M ${xbMid - 2} ${-T * t} C ${xbMid + 3} ${-T * t - 1} ${xbMid + 4.6} ${-T * t + 3} ${xbMid + 3.4} ${-T * t + 6.4}`} fill="none" stroke={lightOf(j.base, 0.2)} strokeWidth={0.45} />)}
        {/* ---------- pants below the hem */}
        <path d={`M -26 ${-3.4 + hem} C -8 ${-5.4 + hem} 4 ${-6 + hem} 22 ${-7 + hem} L 22 22 L -26 22 Z`} fill={look.pants} />
        {cut === 'ridetop' && <PriyaSeatSide look={look} hem={hem} clip={`${uid}-torso`} />}
        <path d={`M -26 ${-3.4 + hem} C -8 ${-5.4 + hem} 4 ${-6 + hem} 22 ${-7 + hem} L 22 ${-4.4 + hem} C 4 ${-3.4 + hem} -8 ${-2.8 + hem} -26 ${-0.8 + hem} Z`} fill={coolShadow(look.pants)} opacity={0.9} />
        <path d={`M -26 ${-3.4 + hem} C -8 ${-5.4 + hem} 4 ${-6 + hem} 22 ${-7 + hem}`} fill="none" stroke={INK} strokeWidth={CONTOUR} />
        {cut === 'hoodie' ? (
          // hoodie rib peeking under the jacket hem
          <>
            <path d={`M -26 ${-1.2 + hem} C -8 ${-3.2 + hem} 4 ${-3.8 + hem} 22 ${-4.8 + hem}`} fill="none" stroke={INK} strokeWidth={3.6} />
            <path d={`M -26 ${-1.2 + hem} C -8 ${-3.2 + hem} 4 ${-3.8 + hem} 22 ${-4.8 + hem}`} fill="none" stroke={hoodie} strokeWidth={2.6} />
            <path d={`M -26 ${-1.2 + hem} C -8 ${-3.2 + hem} 4 ${-3.8 + hem} 22 ${-4.8 + hem}`} fill="none" stroke={coolShadow(hoodie)} strokeWidth={2.6} strokeDasharray="0.5 1.1" strokeLinecap="butt" />
          </>
        ) : null}
        <path d={`M -26 ${-6 + hem} C -8 ${-8 + hem} 4 ${-8.6 + hem} 22 ${-9.6 + hem}`} fill="none" stroke={j.trim} strokeWidth={2.2} />
        <Stitch d={`M -26 ${-7.8 + hem} C -8 ${-9.8 + hem} 4 ${-10.4 + hem} 22 ${-11.4 + hem}`} on={j.base} opacity={0.7} />
        {/* ---------- front zip */}
        {cut === 'hoodie' ? (
          <Zip d={`M ${xcMid - 2.4} ${-T * 0.5} C ${xBelly - 1.4} -26 ${xWaist - 1.2} -16 ${10.4} ${-8.6 + hem}`} pull={[xcMid - 2.2, -T * 0.5 + 0.6]} dir={78} />
        ) : (
          <Zip d={`M ${xcTop - 1.8} ${-T + 7} C ${xcMid - 1.6} ${-T * 0.55} ${xBelly - 1.6} -22 ${xWaist - 1.6} ${-8.6 + hem}`} pull={[xcTop - 1.6, -T + 9]} dir={84} metal={brass ? V3C.brass : '#9EA3A9'} />
        )}
        {/* ---------- belts, pockets, personal detail */}
        {(cut === 'fitted' || cut === 'boxy') && (
          <g>
            <path d={`M -26 ${beltY + 2} C -8 ${beltY} 6 ${beltY - 0.6} 24 ${beltY - 1.6} L 24 ${beltY - 5} C 6 ${beltY - 4} -8 ${beltY - 3.4} -26 ${beltY - 1.4} Z`} fill={cut === 'boxy' ? '#2A1B12' : j.trim} stroke={INK} strokeWidth={DETAIL} />
            <rect x={5.4} y={beltY - 4.6} width={4.4} height={4.2} rx={0.7} fill={cut === 'boxy' ? V3C.brass : '#3A3C41'} stroke={INK} strokeWidth={0.35} />
            <rect x={6.5} y={beltY - 3.6} width={2.2} height={2.2} rx={0.3} fill="none" stroke={INK} strokeWidth={0.3} />
            {[-8, -1].map((x) => (
              <rect key={x} x={x} y={beltY - 4.4} width={1.4} height={5.4} rx={0.4} fill={mix(j.base, '#000', 0.2)} stroke={INK} strokeWidth={0.25} />
            ))}
            {cut === 'fitted' && <path d={`M -24 ${beltY - 3.4} C -8 ${beltY - 4.6} 4 ${beltY - 5} 9 ${beltY - 5.2}`} fill="none" stroke={rimC} strokeWidth={0.4} opacity={0.8} />}
          </g>
        )}
        {cut === 'boxy' && (
          <g>
            {/* chest pocket with a snapped flap */}
            <path d={`M 4.6 ${-T * 0.66} L ${xcMid - 2.6} ${-T * 0.67} L ${xcMid - 2.4} ${-T * 0.5} L 5 ${-T * 0.49} Z`} fill={mix(j.base, '#000', 0.1)} stroke={INK} strokeWidth={DETAIL} />
            <path d={`M 4.2 ${-T * 0.67} L ${xcMid - 2.2} ${-T * 0.68} L ${xcMid - 2.8} ${-T * 0.61} L ${(4.2 + xcMid - 2.2) / 2} ${-T * 0.585} L 4.6 ${-T * 0.61} Z`} fill={j.base} stroke={INK} strokeWidth={DETAIL} />
            <circle cx={(4.2 + xcMid - 2.2) / 2} cy={-T * 0.61} r={0.7} fill={V3C.brass} stroke={INK} strokeWidth={0.2} />
            {/* oiled-leather sheen + belly creases */}
            <path d={`M ${xbUp + 9} ${-T + 20} C ${xbMid + 9} ${-T * 0.52} ${xbLow + 9} -24 ${xbLow + 10} -16`} fill="none" stroke={lightOf(j.base, 0.32)} strokeWidth={1.4} opacity={0.55} />
            <path d={`M ${xBelly - 1} -28 C ${xBelly - 5} -25 ${xBelly - 9} -24.6 ${xBelly - 13} -25.4 M ${xBelly} -21 C ${xBelly - 5} -18.4 ${xBelly - 10} -18.2 ${xBelly - 14} -19.4`} fill="none" stroke={INK} strokeWidth={MICRO} opacity={0.75} />
          </g>
        )}
        {cut === 'adv' && (
          <g>
            {/* big cargo pocket on the skirt + diagonal chest vent */}
            <rect x={-3} y={-21} width={12.4} height={12.6 + hem * 0.6} rx={1.2} fill={lightOf(j.panel, 0.06)} stroke={INK} strokeWidth={DETAIL} />
            <path d={`M -3.4 -21.4 L 9.8 -21.4 L 9.6 -16.6 L -3.2 -16.6 Z`} fill={j.panel} stroke={INK} strokeWidth={DETAIL} />
            <circle cx={3.2} cy={-18} r={0.7} fill={V3C.steel} stroke={INK} strokeWidth={0.2} />
            <Stitch d={`M -2 -15.4 L -2 ${-9.6 + hem * 0.6} L 8.4 ${-9.6 + hem * 0.6} L 8.4 -15.4`} on={j.panel} />
            <Zip d={`M 5 ${-T + 15} L ${xcMid - 3} ${-T + 27}`} pull={[xcMid - 3, -T + 27]} dir={50} />
            <path d={`M -30 ${-3.4 + hem - 3.4} C -8 ${-8.8 + hem} 4 ${-9.4 + hem} 22 ${-10.4 + hem}`} fill="none" stroke="#E9EEF2" strokeWidth={1.1} opacity={0.9} />
            {/* waist adjuster */}
            <path d={`M ${xbLow + 3} ${-T * 0.3} L 2 ${-T * 0.3 - 1}`} stroke={INK} strokeWidth={2.4} />
            <path d={`M ${xbLow + 3} ${-T * 0.3} L 2 ${-T * 0.3 - 1}`} stroke={j.trim} strokeWidth={1.4} />
            <rect x={-2.4} y={-T * 0.3 - 2} width={3.2} height={2.6} rx={0.4} fill="#1B1C1F" stroke={INK} strokeWidth={0.25} />
          </g>
        )}
        {cut === 'hoodie' && (
          <g>
            {/* creased, slept-in jacket */}
            <path d={`M ${xbMid + 4} ${-T * 0.56} C -4 ${-T * 0.5} 4 ${-T * 0.52} ${xcMid - 4} ${-T * 0.44} M ${xbMid + 5} ${-T * 0.42} C -3 ${-T * 0.36} 5 ${-T * 0.38} ${xBelly - 3} ${-T * 0.31} M ${xbLow + 4} -15 C -4 -12.6 4 -13.6 ${xWaist - 2} -12`} fill="none" stroke={INK} strokeWidth={MICRO} opacity={0.75} />
            <path d={`M ${xbUp + 6} ${-T + 12} C -6 ${-T + 17} -2 ${-T + 20} 2 ${-T + 19}`} fill="none" stroke={INK} strokeWidth={MICRO} opacity={0.6} />
            {/* slash pocket with the phone poking out */}
            {has(look, 'phone') && extras && (
              <g transform="translate(5.4 -19.4) rotate(14)">
                <rect x={-2.2} y={-6.4} width={4.6} height={8} rx={0.9} fill={V3C.phone} stroke={INK} strokeWidth={DETAIL} />
                <rect x={-1.5} y={-5.6} width={3.2} height={4.2} rx={0.4} fill={V3C.phoneScreen} opacity={0.55 + 0.25 * Math.sin((frame + seed) / 6)} />
              </g>
            )}
            <path d={`M 1 -22 L 9.6 -15.6`} stroke={INK} strokeWidth={1.3} />
            <Stitch d={`M 0.2 -20.8 L 8.8 -14.4`} on={j.base} />
          </g>
        )}
        {cut === 'plain' && (
          <g>
            <Zip d="M 1.6 -21.4 L 8.6 -14.6" pull={[1.6, -21.4]} dir={60} />
            <path d={`M ${xbMid + 6} ${-T * 0.54} C -3 ${-T * 0.5} 3 ${-T * 0.52} ${xcMid - 5} ${-T * 0.48} M ${xbLow + 5} -13.6 C -4 -12 2 -12.6 ${xWaist - 3} -11.6`} fill="none" stroke={lightOf(j.base, 0.2)} strokeWidth={0.45} opacity={0.8} />
          </g>
        )}
        {cut === 'race' && (
          <g>
            <path d={`M ${xbLow + 1} -13 C -4 -14.6 4 -15 ${xWaist + 1} -15.6`} fill="none" stroke={INK} strokeWidth={DETAIL} />
            <path d={`M ${xbLow + 1} -11.6 C -4 -13.2 4 -13.6 ${xWaist + 1} -14.2`} fill="none" stroke={V3C.neon} strokeWidth={0.6} />
            <path d={`M 8 ${-T + 24} l 3 -1.2 l -0.6 2 l 2.6 -0.6 l -3.4 3.2 l 0.6 -2 l -2.6 0.8 z`} fill="#F4F6FA" stroke={INK} strokeWidth={0.2} />
          </g>
        )}
        {cut === 'loose' && (
          <g>
            {/* baggy folds */}
            <path d={`M ${xbUp + 8} ${-T + 14} C ${xbMid + 12} ${-T * 0.56} ${xbLow + 9} -26 ${xbLow + 12} -13 M 3 ${-T + 18} C 7 ${-T * 0.52} ${xBelly - 6} -27 ${xWaist - 6} -13.4 M ${xcMid - 3} ${-T * 0.56} C ${xBelly - 2} -32 ${xBelly - 1.6} -24 ${xWaist - 1} -17`} fill="none" stroke={INK} strokeWidth={MICRO} opacity={0.75} />
            {/* chest pocket, lighter peeking out */}
            {has(look, 'lighter-pocket') && extras && (
              <g>
                <rect x={8.6} y={-T * 0.7 - 2.6} width={2.4} height={4} rx={0.4} fill={V3C.lighter} stroke={INK} strokeWidth={0.3} />
                <path d={`M 9 ${-T * 0.7 - 1.4} l 1.6 0`} stroke="#FFFFFF" strokeWidth={0.3} opacity={0.8} />
              </g>
            )}
            <path d={`M 5 ${-T * 0.7} L ${xcMid - 2.6} ${-T * 0.71} L ${xcMid - 2.2} ${-T * 0.52} L 5.4 ${-T * 0.51} Z`} fill={mix(j.base, '#000', 0.08)} stroke={INK} strokeWidth={DETAIL} />
            <path d={`M 4.6 ${-T * 0.705} L ${xcMid - 2.2} ${-T * 0.715} L ${xcMid - 2.4} ${-T * 0.645} L 4.8 ${-T * 0.635} Z`} fill={j.base} stroke={INK} strokeWidth={DETAIL} />
            <Stitch d={`M 6.2 ${-T * 0.62} L 6.4 ${-T * 0.53} L ${xcMid - 3.2} ${-T * 0.54}`} on={j.base} />
            {/* drawcord toggle at the waist */}
            <path d={`M ${xWaist - 2} -12 C ${xWaist - 1} -8 ${xWaist - 3} -5 ${xWaist - 2.4} -2`} fill="none" stroke={INK} strokeWidth={0.8} />
            <rect x={xWaist - 3.6} y={-6.6} width={2.2} height={2.6} rx={0.5} fill="#2A2B2F" stroke={INK} strokeWidth={0.25} />
            {has(look, 'mud-flecks') && <Flecks n={22} x={xbLow} y={-26} w={xWaist - xbLow} h={24} seed={seed} color={V3C.dustDark} opacity={0.6} />}
          </g>
        )}
        {dust > 0 && (
          <g>
            <path d={`M -30 -16 C -8 -19 6 -19 30 -20 L 30 22 L -30 22 Z`} fill={V3C.dust} opacity={0.26 * dust} />
            <Flecks n={Math.round(20 * dust)} x={xbLow} y={-22} w={xWaist - xbLow + 4} h={24} seed={seed + 7} color={V3C.dustDark} opacity={0.6} />
          </g>
        )}
        {/* ---------- warm rim along the chest (sun side) */}
        <path d={`M -6 ${-T - 4.2} C -1 ${-T - 6} 5 ${-T - 5.2} 9 ${-T - 2.6} C ${xcTop - 2.4} ${-T + 0.8} ${xcTop - 0.9} ${-T + 5.4} ${xcTop - 0.5} ${-T + 10} C ${xcMid - 0.8} ${-T * 0.62} ${xBelly - 0.9} -27 ${xWaist - 0.9} -16`} fill="none" stroke={rimC} strokeWidth={1} opacity={0.9} />
      </g>
      <path d={g.d} fill="none" stroke={INK} strokeWidth={CONTOUR} />
      {/* ---------- collar */}
      {cut === 'hoodie' ? (
        <>
          <path d={`M -7 ${-T - 3.6} C -2 ${-T - 8} 4 ${-T - 8.4} 8 ${-T - 4.2}`} fill="none" stroke={INK} strokeWidth={6.4} />
          <path d={`M -7 ${-T - 3.6} C -2 ${-T - 8} 4 ${-T - 8.4} 8 ${-T - 4.2}`} fill="none" stroke={hoodie} strokeWidth={4.6} />
          {[0, 1].map((i) => (
            <g key={i}>
              <path d={`M ${6 + i * 1.6} ${-T - 4.8} C ${9 + i} ${-T - 1} ${10.4 + i} ${-T + 4} ${10.2 + i * 1.4} ${-T + 9 + i * 2}`} fill="none" stroke={INK} strokeWidth={1.7} />
              <path d={`M ${6 + i * 1.6} ${-T - 4.8} C ${9 + i} ${-T - 1} ${10.4 + i} ${-T + 4} ${10.2 + i * 1.4} ${-T + 9 + i * 2}`} fill="none" stroke={EXTRA_COLORS.drawstring} strokeWidth={0.8} />
            </g>
          ))}
        </>
      ) : (
        <>
          <path d={`M -6 ${-T - 3.6} C -2 ${-T - 7} 4 ${-T - 7.2} 7 ${-T - 4.2}`} fill="none" stroke={INK} strokeWidth={5.4} />
          <path d={`M -6 ${-T - 3.6} C -2 ${-T - 7} 4 ${-T - 7.2} 7 ${-T - 4.2}`} fill="none" stroke={j.trim} strokeWidth={3.4} />
          <path d={`M -4 ${-T - 5.6} C -1 ${-T - 7.6} 3 ${-T - 7.8} 6 ${-T - 5.2}`} fill="none" stroke={warmRim(j.trim)} strokeWidth={0.4} opacity={0.8} />
        </>
      )}
      {/* ---------- straps and things worn over the jacket */}
      {extras && has(look, 'hydration-pack') && <PriyaStrapsSide look={look} g={g} />}
      {extras && has(look, 'camera-backpack') && (
        <g>
          <path d={`M ${xbUp + 5} ${-T - 3} C -2 ${-T - 2} 4 ${-T * 0.7} 2 ${-T * 0.35} C 0 ${-T * 0.15} -6 -8 ${xbLow + 3} -6`} fill="none" stroke={INK} strokeWidth={5.4} />
          <path d={`M ${xbUp + 5} ${-T - 3} C -2 ${-T - 2} 4 ${-T * 0.7} 2 ${-T * 0.35} C 0 ${-T * 0.15} -6 -8 ${xbLow + 3} -6`} fill="none" stroke={look.helmet.accent} strokeWidth={3.6} />
          <Stitch d={`M ${xbUp + 6} ${-T - 2} C -1 ${-T - 1} 5 ${-T * 0.7} 3 ${-T * 0.35}`} on={look.helmet.accent} />
          <rect x={0.4} y={-T * 0.56} width={4.2} height={3.2} rx={0.5} fill="#1B1C1F" stroke={INK} strokeWidth={0.3} />
          {/* hydration tube over the shoulder, bite valve clipped at the chest */}
          <path d={`M ${xbUp + 8} ${-T - 4.4} C 1 ${-T - 6} 7 ${-T - 1} ${xcTop - 3.4} ${-T + 13}`} fill="none" stroke={INK} strokeWidth={1.7} />
          <path d={`M ${xbUp + 8} ${-T - 4.4} C 1 ${-T - 6} 7 ${-T - 1} ${xcTop - 3.4} ${-T + 13}`} fill="none" stroke="#3E9BE0" strokeWidth={0.9} />
          <rect x={xcTop - 4.4} y={-T + 12.4} width={2} height={3.2} rx={0.6} fill="#1E5F99" stroke={INK} strokeWidth={0.25} />
        </g>
      )}
      {extras && has(look, 'lav-mic') && (
        <g>
          <path d={`M ${xcTop - 4} ${-T + 4} C ${xcTop - 5} ${-T + 12} 5 ${-T + 20} 3 ${-T * 0.56}`} fill="none" stroke="#0D0D0D" strokeWidth={0.45} />
          <ellipse cx={xcTop - 3.6} cy={-T + 2.6} rx={1.5} ry={1.9} fill={V3C.micFoam} stroke={INK} strokeWidth={0.3} />
          <path d={`M ${xcTop - 4.4} ${-T + 1.8} l 1.4 -0.6`} stroke="#5A5C62" strokeWidth={0.3} />
        </g>
      )}
      {extras && has(look, 'one-strap-backpack') && (
        <g>
          <path d={`M ${xbUp + 3} ${-T + 1} C -3 ${-T - 3} 3 ${-T + 6} 1.6 ${-T * 0.5} C 0.6 ${-T * 0.36} -5 ${-T * 0.3} ${xbMid + 2} ${-T * 0.26}`} fill="none" stroke={INK} strokeWidth={4.4} />
          <path d={`M ${xbUp + 3} ${-T + 1} C -3 ${-T - 3} 3 ${-T + 6} 1.6 ${-T * 0.5} C 0.6 ${-T * 0.36} -5 ${-T * 0.3} ${xbMid + 2} ${-T * 0.26}`} fill="none" stroke={V3C.latifPack} strokeWidth={2.8} />
          <rect x={-0.4} y={-T * 0.62} width={3.4} height={2.6} rx={0.4} fill={V3C.latifPackTrim} stroke={INK} strokeWidth={0.25} />
        </g>
      )}
    </g>
  );
};

// ════════════════════════════════════════════════════════════════ NECK
const Neck: React.FC<{look: RiderLook; collar: V; neckTop: V; frame: number}> = ({look, collar, neckTop, frame}) => {
  const seed = lookSeed(look);
  if (has(look, 'neck-buff')) {
    const d = norm(sub(neckTop, collar));
    const n: V = [-d[1], d[0]];
    const mid = lerpV(collar, neckTop, 0.5);
    const back = add(mid, mul(n, d[1] < 0 ? -5.4 : 5.4));
    const fl = Math.sin((frame + seed) / 5) * 1.4;
    const fl2 = Math.sin((frame + seed) / 3.7 + 1) * 1.1;
    return (
      <g {...S}>
        {/* knot tails fluttering behind the neck */}
        <path d={`M ${f(back[0])} ${f(back[1])} C ${f(back[0] - 5)} ${f(back[1] - 1 + fl * 0.4)} ${f(back[0] - 9)} ${f(back[1] + 2 + fl)} ${f(back[0] - 13)} ${f(back[1] + 1 + fl * 1.6)} L ${f(back[0] - 12)} ${f(back[1] + 4.6 + fl * 1.4)} C ${f(back[0] - 8)} ${f(back[1] + 5 + fl)} ${f(back[0] - 4)} ${f(back[1] + 3)} ${f(back[0])} ${f(back[1] + 3)} Z`} fill={V3C.buff} stroke={INK} strokeWidth={CONTOUR} />
        <path d={`M ${f(back[0])} ${f(back[1] + 1.6)} C ${f(back[0] - 4)} ${f(back[1] + 4 + fl2 * 0.4)} ${f(back[0] - 7)} ${f(back[1] + 7 + fl2)} ${f(back[0] - 9.6)} ${f(back[1] + 8.6 + fl2 * 1.5)} L ${f(back[0] - 7)} ${f(back[1] + 10.6 + fl2 * 1.3)} C ${f(back[0] - 4)} ${f(back[1] + 8)} ${f(back[0] - 1)} ${f(back[1] + 5.4)} ${f(back[0] + 1.4)} ${f(back[1] + 3.4)} Z`} fill={coolShadow(V3C.buff)} stroke={INK} strokeWidth={CONTOUR} />
        <line x1={collar[0]} y1={collar[1]} x2={neckTop[0]} y2={neckTop[1]} stroke={INK} strokeWidth={13.4} />
        <line x1={collar[0]} y1={collar[1]} x2={neckTop[0]} y2={neckTop[1]} stroke={V3C.buff} strokeWidth={11.4} />
        {/* bandana pattern + gathered folds */}
        {[0.22, 0.5, 0.78].map((t, i) => {
          const c = lerpV(collar, neckTop, t);
          return (
            <g key={i}>
              <path d={`M ${f(c[0] - n[0] * 5.4)} ${f(c[1] - n[1] * 5.4)} L ${f(c[0] + n[0] * 5.4)} ${f(c[1] + n[1] * 5.4)}`} stroke={i === 1 ? V3C.buffPattern : coolShadow(V3C.buff)} strokeWidth={i === 1 ? 0.9 : 0.5} strokeDasharray={i === 1 ? '0.9 1.2' : undefined} strokeLinecap={i === 1 ? 'butt' : 'round'} />
            </g>
          );
        })}
        <circle cx={f(back[0] + 0.6)} cy={f(back[1] + 1.6)} r={1.9} fill={V3C.buff} stroke={INK} strokeWidth={DETAIL} />
      </g>
    );
  }
  return (
    <g {...S}>
      <line x1={collar[0]} y1={collar[1]} x2={neckTop[0]} y2={neckTop[1]} stroke={INK} strokeWidth={10.4} />
      <line x1={collar[0]} y1={collar[1]} x2={neckTop[0]} y2={neckTop[1]} stroke="#1E1F22" strokeWidth={7.2} />
      <line x1={collar[0] + 1.6} y1={collar[1]} x2={neckTop[0] + 1.6} y2={neckTop[1]} stroke="#2E3035" strokeWidth={1} />
    </g>
  );
};

// ════════════════════════════════════════════════════════════════ SEAT LUGGAGE (Plan's tool roll)
const ToolRoll: React.FC<{at: V}> = ({at}) => (
  <g transform={`translate(${at[0]} ${at[1]}) rotate(-4)`} {...S}>
    <ellipse cx={0} cy={5.4} rx={13} ry={1.4} fill="#000" opacity={0.25} />
    <path d="M -12 -4.6 C -13.6 -4.6 -14.6 -2.4 -14.6 0 C -14.6 2.4 -13.6 4.6 -12 4.6 L 12 4.6 C 13.8 4.6 14.8 2.4 14.8 0 C 14.8 -2.4 13.8 -4.6 12 -4.6 Z" fill={V3C.toolRoll} stroke={INK} strokeWidth={CONTOUR} />
    <path d="M -12 1 L 12.6 1 C 13.6 2.6 13 4.6 12 4.6 L -12 4.6 C -13.4 4.4 -14 2.6 -13.4 1 Z" fill={coolShadow(V3C.toolRoll)} />
    <ellipse cx={-12.2} cy={0} rx={2.2} ry={4.5} fill={mix(V3C.toolRoll, '#000', 0.25)} stroke={INK} strokeWidth={DETAIL} />
    <path d="M -12.2 -2.6 a 1.2 2.6 0 0 1 0 5.2 M -12.2 -1 a 0.5 1 0 0 1 0 2" fill="none" stroke={INK} strokeWidth={MICRO} />
    {[-5, 6].map((x) => (
      <g key={x}>
        <path d={`M ${x} -4.8 L ${x} 4.8`} stroke={INK} strokeWidth={3} />
        <path d={`M ${x} -4.8 L ${x} 4.8`} stroke={V3C.toolRollStrap} strokeWidth={2} />
        <rect x={x - 1.5} y={-2.6} width={3} height={2.6} rx={0.4} fill={V3C.brass} stroke={INK} strokeWidth={0.3} />
      </g>
    ))}
    <path d="M -9 -3.9 L 11.6 -3.9" stroke={warmRim(V3C.toolRoll)} strokeWidth={0.6} opacity={0.9} />
    <Stitch d="M -9.6 -2.6 L 12 -2.6" on={V3C.toolRoll} />
  </g>
);

/** Helmet-top anchor (rig units) for a fitted pose: where an Emote sits. */
export const helmetTopOf = (look: RiderLook, head: V, helmetScale = 1): V => [head[0], head[1] - (17.5 + (has(look, 'helmet-cam') ? 7 : 0) + (has(look, 'helmet-fin') ? 4 : 0)) * helmetScale];

/**
 * Helmet-top anchor in the bike's rig units (cm, rear-axle origin, y up = negative) for a look on a bike
 * variant's own riding pose, or in any side pose (poses.ts presets, blends, a MotoRiderAbsorb world pose).
 * This is where the `emote` prop draws its mark; use it to hang callouts / speech marks on a rider.
 * Stable (no idle motion). Looks without traits: the stock helmet top.
 */
export const rideHelmetTop = (look: RiderLook, variantOrPose: BikeVariant | RideSidePose, helmetScale = 1): V => {
  const pose = typeof variantOrPose === 'string' ? BIKE[variantOrPose].pose : variantOrPose;
  return helmetTopOf(look, ridePose(look, pose).head as V, helmetScale);
};

// ════════════════════════════════════════════════════════════════ MAIN
/**
 * ART-V3 seated / standing rider, side view, facing right, in the bike's cm space. Drawn for looks that
 * carry `traits`; RiderSide routes here. Same props as RiderSide plus the optional acting props.
 */
export const RiderSideV3: React.FC<RiderSideV3Props> = ({look, pose, frame, headTilt = 0, part = 'all', helmetScale = 1, extras = true, emote, ...actIn}) => {
  const uid = cleanId(useId());
  const act = useRideActing(actIn);
  const b = rideBuild(look);
  const gear = gearOf(look);
  const seed = lookSeed(look);
  const stop = Math.max(0, Math.min(1, act.stop ?? 0));
  const P = ridePose(look, pose, {frame, idle: act.idle, mood: act.mood});
  const idle = rideIdle(look, frame, act.idle ?? 1, act.mood);
  const hip = P.hip as V;
  const shoulder = P.shoulder as V;
  const head = P.head as V;
  let hand = P.hand as V;
  let elbow = P.elbow as V;
  let foot = P.foot as V;
  let knee = P.knee as V;
  let onGrip = true;
  let footPitch = 0;
  const habit = look.traits?.idle;
  if (stop > 0 && habit === 'yawn-stretch') {
    // stopped: the throttle hand comes off the bar and rests on the thigh
    const rest: V = add(lerpV(hip, knee, 0.66), [1, -10.5 * b.limb]);
    const ua = len(sub(elbow, shoulder));
    const fa = len(sub(hand, elbow));
    const e = stop * stop * (3 - 2 * stop);
    hand = lerpV(hand, rest, e);
    elbow = bend2(shoulder, hand, ua, fa, 1);
    onGrip = e < 0.05;
  }
  if (stop > 0 && habit === 'weight-shift') {
    // stopped: the near foot slides off the peg and hangs, toe down
    const th = len(sub(knee, hip));
    const sn = len(sub(foot, knee));
    const e = stop * stop * (3 - 2 * stop);
    const hang: V = [foot[0] + 1.5, Math.min(-7, foot[1] + 22)];
    foot = lerpV(foot, hang, e);
    knee = bend2(hip, foot, th, sn, -1);
    footPitch = 24 * e;
  }
  const gaze = act.gaze;
  const tilt = headTilt + rideHeadTilt(look, {frame, idle: act.idle, mood: act.mood, gaze});
  const turn = Math.max(-1, Math.min(1, (gaze ? gaze[0] : 0) + idle.turn));
  const dust = Math.max(0, Math.min(1, Math.max(act.dust ?? 0, has(look, 'dusty-boots') ? 0.32 : 0)));
  const bodyDust = Math.max(0, Math.min(1, (act.dust ?? 0) * 0.8));
  const showFar = part === 'all' || part === 'far';
  const showBody = part === 'all' || part === 'body';
  const showNear = part === 'all' || part === 'near';

  const up = norm(sub(shoulder, hip));
  const collar = add(shoulder, mul(up, 3));
  const neckTop: V = [head[0] + HELMET_SIDE_NECK[0] * helmetScale, head[1] + HELMET_SIDE_NECK[1] * helmetScale - 2];
  const slump = rideSlump(look, act.mood);
  const seated = (pose.hip as V)[1] > -100;
  const top = helmetTopOf(look, head, helmetScale);
  return (
    <g>
      {showFar && (
        <g transform="translate(-3 -2)">
          <ArmV3 look={look} gear={gear} shoulder={shoulder} elbow={P.elbow as V} hand={P.hand as V} k={b.limb} pad={b.pad} far />
        </g>
      )}
      {showBody && (
        <g>
          {extras && (act.luggage ?? true) && has(look, 'tool-roll') && seated && <ToolRoll at={[(pose.hip as V)[0] - 27, (pose.hip as V)[1] + 6.4]} />}
          <Torso look={look} gear={gear} hip={hip} shoulder={shoulder} frame={frame} uid={uid} depth={b.depth} belly={b.belly} slump={slump} waist={b.waist} dust={bodyDust} extras={extras} />
          <Neck look={look} collar={collar} neckTop={neckTop} frame={frame} />
          <g transform={`translate(${head[0]} ${head[1]}) scale(${helmetScale}) rotate(${tilt} ${HELMET_SIDE_NECK[0]} ${HELMET_SIDE_NECK[1]})`}>
            <HelmetSideV3 look={look} frame={frame} tilt={tilt} turn={turn} dust={bodyDust} />
          </g>
        </g>
      )}
      {showNear && (
        <g>
          <LegV3 look={look} gear={gear} hip={hip} knee={knee} foot={foot} k={b.limb} dust={dust} pitch={footPitch} extras={extras} seed={seed} />
          {extras && has(look, 'first-aid-pouch') && (
            <g transform={`translate(${hip[0]} ${hip[1]}) rotate(${angleOf(sub(shoulder, hip)) + 90})`} {...S}>
              <g transform="translate(-9.6 -6) rotate(-4)">
                <rect x={-2} y={-8} width={4} height={3.4} rx={0.6} fill={mix(EXTRA_COLORS.firstAid, '#000', 0.35)} stroke={INK} strokeWidth={DETAIL} />
                <rect x={-6.4} y={-5.6} width={12.8} height={11} rx={2} fill={EXTRA_COLORS.firstAid} stroke={INK} strokeWidth={CONTOUR} />
                <path d="M -6.4 2 L 6.4 2 L 6.4 3.6 C 6.4 4.8 5.6 5.4 4.4 5.4 L -4.4 5.4 C -5.6 5.4 -6.4 4.8 -6.4 3.6 Z" fill={coolShadow(EXTRA_COLORS.firstAid)} />
                <path d="M -6.4 -2.8 L 6.4 -2.8" stroke={INK} strokeWidth={DETAIL} />
                <Zip d="M -5.6 -3.8 L 5.6 -3.8" pull={[5.2, -3.8]} dir={0} metal={V3C.steel} />
                <path d="M -1 -1.4 L 1 -1.4 L 1 0.4 L 2.8 0.4 L 2.8 2.4 L 1 2.4 L 1 4.2 L -1 4.2 L -1 2.4 L -2.8 2.4 L -2.8 0.4 L -1 0.4 Z" fill={EXTRA_COLORS.firstAidCross} />
                <path d="M -5.4 -5 L 5 -5" stroke={warmRim(EXTRA_COLORS.firstAid)} strokeWidth={0.5} opacity={0.9} />
              </g>
            </g>
          )}
          <ArmV3 look={look} gear={gear} shoulder={shoulder} elbow={elbow} hand={hand} k={b.limb} pad={b.pad} onGrip={onGrip} extras={extras} />
          {emote && <Emote kind={emote.kind} frame={frame} at={emote.at} dur={emote.dur} x={top[0]} y={top[1]} side={emote.side ?? -1} size={emote.size ?? 1} />}
        </g>
      )}
    </g>
  );
};
