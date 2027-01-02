import React from 'react';
import {HUNTER} from '../../../../components/characters/looks';
import {Limb} from '../../../../components/characters/parts/Limb';
import {HelmetX} from '../../../../components/characters/parts/HelmetX';
import {HelmetRear} from '../../../../components/signals';
import {EASE} from '../../../../lib/anim';

/**
 * NEWBIE STANDING, SEEN FROM BEHIND (Ep10's rest stop, the one place in the series where a helmet comes off).
 * Only the back of him is ever drawn: jacket, jeans, boots, and with the helmet off the back of his head (short dark
 * hair, the nape, the backs of the ears). There is no face and no profile in this file, and nothing here can turn him.
 *
 * cm, origin between his feet, up = −y. His look is `HUNTER` (the black jacket with the grey yoke and reflective
 * strips of the rear riding view, blue jeans, brown boots, blue gloves).
 */
export type V2 = [number, number];
const INK = '#0D0D0D';
const LW = 0.95;
const J = HUNTER.jacket, PANTS = HUNTER.pants, BOOT = HUNTER.boots, GLOVE = HUNTER.gloves;
const SKIN = '#B78458', SKIN_SH = '#9A6B45', HAIR = '#16110E', HAIR_HI = '#2E241D';
const S = {stroke: INK, strokeWidth: LW, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

export const BACK = {shoulderY: -136, shoulderX: 17.5, hipY: -87, head: [0, -153.5] as V2, helmet: [0, -155.5] as V2, upper: 27, fore: 24} as const;

/** Newbie's helmet from behind, with its white X (cm, origin at the helmet's centre) */
export const HunterHelmetBack: React.FC = () => <g><HelmetRear look={HUNTER} /><HelmetX x={0} y={-1.6} w={6} h={6.6} s={3.2} /></g>;

export type BackPose = {
  /** where his hands are */
  L: V2; R: V2;
  /** which way each elbow points: 1 = out from the body, −1 = in */
  bendL?: number; bendR?: number;
  /** deg, the upper body leans to his right */
  lean?: number;
  /** 0..1 the head tips back (drinking) */
  tip?: number;
  /** cm he rises on his toes (the stretch) */
  rise?: number;
};
export const REST_POSE: BackPose = {L: [-21, -84], R: [21, -84]};
const m = (a: number, b: number, k: number) => a + (b - a) * k;
export const mixPose = (a: BackPose, b: BackPose, k: number): BackPose => ({
  L: [m(a.L[0], b.L[0], k), m(a.L[1], b.L[1], k)], R: [m(a.R[0], b.R[0], k), m(a.R[1], b.R[1], k)],
  bendL: m(a.bendL ?? 1, b.bendL ?? 1, k), bendR: m(a.bendR ?? 1, b.bendR ?? 1, k),
  lean: m(a.lean ?? 0, b.lean ?? 0, k), tip: m(a.tip ?? 0, b.tip ?? 0, k), rise: m(a.rise ?? 0, b.rise ?? 0, k),
});
/** The pose at frame f from a list of [frame, pose] keys (held before the first and after the last, eased between). */
export const poseAt = (f: number, keys: [number, BackPose][]): BackPose => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (f <= keys[i][0]) {
      const [fa, a] = keys[i - 1], [fb, b] = keys[i];
      return mixPose(a, b, EASE.inOut((f - fa) / Math.max(1, fb - fa)));
    }
  }
  return keys[keys.length - 1][1];
};

/** two-bone arm: the elbow for a shoulder and a hand */
const elbowOf = (s: V2, h: V2, bend: number, side: number): V2 => {
  const a = BACK.upper, b = BACK.fore;
  const dx = h[0] - s[0], dy = h[1] - s[1];
  const d = Math.max(Math.abs(a - b) + 0.5, Math.min(a + b - 0.3, Math.hypot(dx, dy)));
  const ux = dx / Math.hypot(dx, dy), uy = dy / Math.hypot(dx, dy);
  const along = (a * a - b * b + d * d) / (2 * d);
  const off = Math.sqrt(Math.max(0, a * a - along * along));
  // perpendicular that points away from the body for bend = 1
  let nx = -uy, ny = ux;
  if (nx * side < 0) { nx = -nx; ny = -ny; }
  return [s[0] + ux * along + nx * off * bend, s[1] + uy * along + ny * off * bend];
};

const Glove: React.FC<{at: V2; from: V2; open?: boolean}> = ({at, from, open}) => {
  const ang = (Math.atan2(at[1] - from[1], at[0] - from[0]) * 180) / Math.PI - 90;
  return (
    <g transform={`translate(${at[0].toFixed(2)} ${at[1].toFixed(2)}) rotate(${ang.toFixed(1)})`}>
      <rect x={-4.4} y={-3.4} width={8.8} height={5} rx={1.6} fill={GLOVE.knuckle} {...S} />
      <ellipse cx={0} cy={open ? 5.4 : 4.2} rx={open ? 4.2 : 4.7} ry={open ? 6.6 : 5.2} fill={GLOVE.base} {...S} />
      <path d={`M -2.6 ${open ? 3 : 2.4} H 2.6`} stroke={GLOVE.knuckle} strokeWidth={1.3} strokeLinecap="round" />
    </g>
  );
};

/** A plain water bottle, 21 long. Origin at the grip (a third up from the base), cap towards −y. */
export const WaterBottle: React.FC = () => (
  <g>
    <rect x={-3.3} y={-11} width={6.6} height={18} rx={2.2} fill="#CFEAF8" {...S} />
    <rect x={-3.3} y={-3} width={6.6} height={10} rx={2} fill="#7CC0EA" opacity={0.85} />
    <rect x={-3.3} y={-11} width={6.6} height={18} rx={2.2} fill="none" {...S} />
    <path d="M -2 -8 V 4" stroke="#FFFFFF" strokeWidth={1} opacity={0.7} strokeLinecap="round" />
    <rect x={-2.3} y={-14.6} width={4.6} height={4} rx={1} fill="#2D6CC0" {...S} />
  </g>
);
/** His phone, 7.4 × 15: `edge` = seen edge-on at his ear. Origin at its middle. No marks on it. */
export const BackPhone: React.FC<{edge?: boolean}> = ({edge}) => edge
  ? <rect x={-1.1} y={-7.5} width={2.2} height={15} rx={1} fill="#22262B" {...S} />
  : <g><rect x={-3.7} y={-7.5} width={7.4} height={15} rx={1.6} fill="#22262B" {...S} /><rect x={-2.6} y={-6.3} width={2.6} height={2.6} rx={0.8} fill="#3A4048" /></g>;

export const NewbieBack: React.FC<{
  f: number;
  pose?: BackPose;
  /** the helmet is on his head */
  helmet?: boolean;
  /** things in his hands, drawn in the hand's own space (origin at the palm, −y along the forearm's direction) */
  inL?: React.ReactNode;
  inR?: React.ReactNode;
  /** things in his hands that stay upright (origin at the palm) */
  upL?: React.ReactNode;
  upR?: React.ReactNode;
  openHands?: boolean;
  /** draw the right hand's thing over the hand, not under it */
  overR?: boolean;
  /** this arm is on the far side of his body (in front of his chest or face): drawn first, so his back hides it */
  backL?: boolean;
  backR?: boolean;
  /** drawn over his head and arms but under his gloves, in his own cm (the helmet as it comes off) */
  top?: React.ReactNode;
  shadow?: boolean;
}> = ({f, pose = REST_POSE, helmet = true, inL, inR, upL, upR, openHands, overR, backL, backR, top, shadow = true}) => {
  const br = Math.sin(f * 0.09) * 0.35;
  const lean = pose.lean ?? 0, rise = pose.rise ?? 0, tip = pose.tip ?? 0;
  const sx = BACK.shoulderX, sy = BACK.shoulderY - br;
  // hands are given in the standing frame; bring them into the leaning upper body's own space
  const hipY = BACK.hipY;
  const un = (p: V2): V2 => {
    const a = (-lean * Math.PI) / 180, x = p[0], y = p[1] + rise - hipY;
    return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a) + hipY];
  };
  const hL = un(pose.L), hR = un(pose.R);
  const sL: V2 = [-sx, sy], sR: V2 = [sx, sy];
  const eL = elbowOf(sL, hL, pose.bendL ?? 1, -1), eR = elbowOf(sR, hR, pose.bendR ?? 1, 1);
  const arm = (s: V2, e: V2, h: V2, key: string) => (
    <g key={key}>
      <Limb pts={[s, e, h]} w={[9.2, 7.8]} fill={J.base} ht={false} rim={false} />
      <path d={`M ${m(s[0], e[0], 0.25).toFixed(2)} ${m(s[1], e[1], 0.25).toFixed(2)} L ${m(s[0], e[0], 0.8).toFixed(2)} ${m(s[1], e[1], 0.8).toFixed(2)}`} stroke="#E9EDF0" strokeWidth={0.9} strokeDasharray="2.6 1.4" strokeLinecap="round" />
      <circle cx={e[0]} cy={e[1]} r={3.3} fill={J.trim} />
    </g>
  );
  const hand = (h: V2, e: V2, held: React.ReactNode, up: React.ReactNode, over: boolean, key: string) => {
    const ang = (Math.atan2(h[1] - e[1], h[0] - e[0]) * 180) / Math.PI + 90;
    const thing = <g>{held ? <g transform={`translate(${h[0].toFixed(2)} ${h[1].toFixed(2)}) rotate(${ang.toFixed(1)})`}>{held}</g> : null}{up ? <g transform={`translate(${h[0].toFixed(2)} ${h[1].toFixed(2)}) rotate(${(-lean).toFixed(2)})`}>{up}</g> : null}</g>;
    return <g key={key}>{over ? null : thing}<Glove at={h} from={e} open={openHands} />{over ? thing : null}</g>;
  };
  const legs = [-1, 1].map((d) => {
    const hip: V2 = [d * 8, hipY + 2 - rise], knee: V2 = [d * 9, -48 - rise * 0.5], ank: V2 = [d * 9.6, -9];
    return (
      <g key={d}>
        <Limb pts={[hip, knee, ank]} w={[13.6, 11.2]} fill={PANTS} ht={false} rim={false} />
        <path d={`M ${d * 9.6 - 6} -11 C ${d * 9.6 - 6.6} -5 ${d * 9.6 - 6.4} -1 ${d * 9.6 - 6} 0 L ${d * 9.6 + 6} 0 C ${d * 9.6 + 6.4} -1 ${d * 9.6 + 6.6} -5 ${d * 9.6 + 6} -11 Z`} fill={BOOT.base} {...S} />
        <path d={`M ${d * 9.6 - 4} -9.5 C ${d * 9.6 - 4.4} -5 ${d * 9.6 - 4.2} -3 ${d * 9.6 - 4} -2.4 L ${d * 9.6 + 4} -2.4 C ${d * 9.6 + 4.2} -3 ${d * 9.6 + 4.4} -5 ${d * 9.6 + 4} -9.5 Z`} fill={BOOT.accent} opacity={0.75} />
        <rect x={d * 9.6 - 6.3} y={-2.2} width={12.6} height={2.4} rx={0.8} fill="#2A1C12" {...S} strokeWidth={0.6} />
        <path d={`M ${d * 9.6 - 5.4} -12 H ${d * 9.6 + 5.4}`} stroke={INK} strokeWidth={LW} />
      </g>
    );
  });
  const headC = BACK.head;
  return (
    <g>
      {shadow ? <ellipse cx={0} cy={1} rx={30} ry={5} fill="#0B0D10" opacity={0.28} /> : null}
      {legs}
      {/* seat of the jeans with its two pockets */}
      <g transform={`translate(0 ${-rise})`}>
        <path d={`M -14.6 ${hipY - 4} L 14.6 ${hipY - 4} C 16 ${hipY + 3} 15.6 ${hipY + 9} 13.4 ${hipY + 12} L 1.2 ${hipY + 13} L 0 ${hipY + 9} L -1.2 ${hipY + 13} L -13.4 ${hipY + 12} C -15.6 ${hipY + 9} -16 ${hipY + 3} -14.6 ${hipY - 4} Z`} fill={PANTS} {...S} />
        {[-1, 1].map((d) => <path key={d} d={`M ${d * 3.6} ${hipY + 1} L ${d * 11.4} ${hipY + 0.4} L ${d * 11.2} ${hipY + 7} L ${d * 7.5} ${hipY + 9.4} L ${d * 3.8} ${hipY + 7.4} Z`} fill="none" stroke="#2B4A72" strokeWidth={0.7} strokeLinejoin="round" />)}
        <path d={`M 0 ${hipY - 3} V ${hipY + 9}`} stroke="#2B4A72" strokeWidth={0.7} />
      </g>
      {/* upper body */}
      <g transform={`translate(0 ${-rise}) rotate(${lean.toFixed(2)} 0 ${hipY})`}>
        {backL ? <g>{arm(sL, eL, hL, 'aL')}{hand(hL, eL, inL, upL, false, 'hL')}</g> : null}
        {backR ? <g>{arm(sR, eR, hR, 'aR')}{hand(hR, eR, inR, upR, !!overR, 'hR')}</g> : null}
        <path d={`M -6.4 ${sy - 7} C -12 ${sy - 6.4} -17 ${sy - 4.6} -19.6 ${sy - 1} C -19.4 ${sy + 8} -17.6 ${sy + 14} -16.4 ${sy + 20} C -14.4 ${sy + 30} -13.6 ${sy + 36} -14.4 ${hipY - 1} L 14.4 ${hipY - 1} C 13.6 ${sy + 36} 14.4 ${sy + 30} 16.4 ${sy + 20} C 17.6 ${sy + 14} 19.4 ${sy + 8} 19.6 ${sy - 1} C 17 ${sy - 4.6} 12 ${sy - 6.4} 6.4 ${sy - 7} Z`} fill={J.base} {...S} strokeWidth={LW * 1.3} />
        {/* grey yoke, reflective strips, hem */}
        <path d={`M -9.4 ${sy - 5.4} C -4 ${sy - 3.6} 4 ${sy - 3.6} 9.4 ${sy - 5.4} C 10.4 ${sy + 3} 8 ${sy + 10.6} 0 ${sy + 13.6} C -8 ${sy + 10.6} -10.4 ${sy + 3} -9.4 ${sy - 5.4} Z`} fill={J.panel} {...S} strokeWidth={0.7} />
        <path d={`M -5.6 ${sy - 3.4} C -5 ${sy + 3} -2.6 ${sy + 8.4} 0 ${sy + 10.4} C 2.6 ${sy + 8.4} 5 ${sy + 3} 5.6 ${sy - 3.4}`} fill="none" stroke="#9AA1A9" strokeWidth={0.7} />
        <path d={`M -14.6 ${sy + 21} H 14.6`} stroke="#EEF1F3" strokeWidth={1.7} strokeDasharray="3.2 1.3" />
        {[-1, 1].map((d) => <path key={d} d={`M ${d * 13.2} ${sy + 24} C ${d * 12.2} ${sy + 32} ${d * 12} ${sy + 38} ${d * 12.4} ${hipY - 6}`} fill="none" stroke="#EEF1F3" strokeWidth={0.9} />)}
        <path d={`M -14.3 ${hipY - 5.4} H 14.3 V ${hipY - 1} H -14.3 Z`} fill={J.trim} {...S} strokeWidth={0.7} />
        <path d={`M -15.6 ${sy + 1} C -12 ${sy + 4} -10 ${sy + 9} -9.4 ${sy + 15} M 15.6 ${sy + 1} C 12 ${sy + 4} 10 ${sy + 9} 9.4 ${sy + 15}`} fill="none" stroke="#000" strokeWidth={0.6} opacity={0.5} />
        {/* neck and head, or the helmet */}
        {helmet ? (
          <g>
            <rect x={-5.2} y={sy - 12} width={10.4} height={7} fill={J.trim} {...S} />
            <g transform={`translate(${BACK.helmet[0]} ${BACK.helmet[1] - br})`}><HunterHelmetBack /></g>
          </g>
        ) : (
          <g transform={`translate(0 ${-br + tip * 2.6})`}>
            <path d={`M -4.6 ${sy - 4.6} L -4.2 ${headC[1] + 6} L 4.2 ${headC[1] + 6} L 4.6 ${sy - 4.6} Z`} fill={SKIN} {...S} />
            <path d={`M -4.4 ${sy - 9} C -1.6 ${sy - 7.4} 1.6 ${sy - 7.4} 4.4 ${sy - 9} L 4.6 ${sy - 4.6} L -4.6 ${sy - 4.6} Z`} fill={SKIN_SH} opacity={0.55} />
            <path d={`M -7.6 ${sy - 6.6} C -3 ${sy - 4.4} 3 ${sy - 4.4} 7.6 ${sy - 6.6} L 7.2 ${sy - 3} C 3 ${sy - 1.4} -3 ${sy - 1.4} -7.2 ${sy - 3} Z`} fill={J.trim} {...S} strokeWidth={0.7} />
            <g transform={`translate(${headC[0]} ${headC[1]}) scale(1 ${(1 - tip * 0.1).toFixed(3)})`}>
              {[-1, 1].map((d) => <g key={d}><ellipse cx={d * 10.3} cy={1.4} rx={2.1} ry={3.5} fill={SKIN} {...S} /><path d={`M ${d * 10.6} -0.4 C ${d * 11.4} 0.8 ${d * 11.2} 2.4 ${d * 10.4} 3.4`} fill="none" stroke={SKIN_SH} strokeWidth={0.6} /></g>)}
              <ellipse cx={0} cy={0} rx={10.2} ry={11.8} fill={SKIN} {...S} />
              {/* short hair, lower at the nape, a little flattened by the helmet */}
              <path d="M -10.4 1.6 C -11.2 -8.6 -6.4 -12.6 0 -12.7 C 6.4 -12.6 11.2 -8.6 10.4 1.6 C 9.8 4.6 8.6 6.4 7 7.6 C 4.6 9 2.4 9.6 0 9.2 C -2.4 9.6 -4.6 9 -7 7.6 C -8.6 6.4 -9.8 4.6 -10.4 1.6 Z" fill={HAIR} {...S} />
              <path d="M -6.4 -9.4 C -3 -11.4 2.4 -11.6 5.6 -9.8 M -7.8 -4 C -7.4 0.6 -6 4 -4 6.2 M 7.6 -4.4 C 7.4 0.4 6 3.8 4.2 6 M -1.6 -8 C -2.4 -3 -1.8 2.4 -0.6 6.6" fill="none" stroke={HAIR_HI} strokeWidth={0.8} strokeLinecap="round" />
              <path d="M 2.4 -12.4 C 3.6 -14.6 5.6 -15 6.6 -14.2 M -0.6 -12.6 C -0.4 -14.4 0.8 -15.2 2 -15" fill="none" stroke={HAIR} strokeWidth={1.1} strokeLinecap="round" />
            </g>
          </g>
        )}
        {backL ? null : arm(sL, eL, hL, 'aL')}
        {backR ? null : arm(sR, eR, hR, 'aR')}
        {top}
        {backL ? null : hand(hL, eL, inL, upL, false, 'hL')}
        {backR ? null : hand(hR, eR, inR, upR, !!overR, 'hR')}
      </g>
    </g>
  );
};
