import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {POST} from '../../../brand/tokens';
import {riderSvg} from '../../../components/corner/road/GroupRider';
import type {RoadCam} from '../../../components/corner/road/camera';
import {headCentre} from '../../../components/corner/road/riderBody';
import {SEATING, WHO} from '../../../components/corner/road/riderParts';
import type {ChaseWho} from '../../../components/corner/road/riderParts';
import {RiderFront} from '../../../components/characters/RiderFront';
import {SvgDefs} from '../../../components/fx/SvgDefs';
import {T, faceWidth} from '../../../components/edu4/kit';

/**
 * New Year Ride 2027, square poster (1080 x 1080, exported at 2160). The crew is the series' own 2D drawing (client: "stick to
 * 2D", "full details"); sky, road, trees and mist are a painted background (scripts/nyr27-poster), made with the same camera so
 * the drawn riders stand on their own shadows. The rising sun is the zero of 2027. The ride is the message; the two crews are a
 * small credit (client's decision). Instagram's profile grid (3:4) trims a square to x 135..945: all type stays 20 px inside that.
 */
export const POSTER = {
  title: 'NEW YEAR RIDE', what: 'FIRST BREAKFAST RIDE OF THE YEAR', day: 'SUN 3 JAN', report: '6:00 AM', leave: '6:30 AM',
  from: 'AIRPORT–BELGHARIA', to: "MOTHER'S HUT, KRISHNANAGAR", join: 'SIGN UP: LINK IN BIO', close: 'CLOSES FRI 1 JAN, 8 PM',
};
export const L = 155, R = 925, MID = 540, INK = POST.ink, AMBER = '#FFC24A';
export const layer: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: 1080, height: 1080};
export const pic = (n: string) => staticFile(`nyr27/poster-${n}`);

// ───────── the crew, through the same lens as the background (scene.py: F, HY, VX, EYE, POS) ─────────
const HY = 612, VX = 700, F = 4300, EYE = 0.9;
/** RiderFront: middle of the helmet above the floor, cm; and its size against the road rider */
const HEAD = 160, FIT = 0.95;
/** arms reach towards the lens, so they are drawn shorter; less = elbows closer in */
const ARM: Partial<Record<ChaseWho, number>> = {CAPTAIN: 0.82, PLAN: 0.8};
/** drawn for a frame 3x as large, then scaled down: every bolt, vent and seam is kept */
const BIG = 3;
const CAM: RoadCam = {x: 0, y: 0, height: EYE, yaw: 180, pitch: 0, focal: F * BIG};
const CREW: {who: ChaseWho; r: number; d: number; yaw: number; livery?: string}[] = [
  {who: 'CAPTAIN', r: -0.79, d: 13, yaw: 0}, {who: 'CHAPRII', r: 1.02, d: 19.2, yaw: 5}, {who: 'PLAN', r: -0.5, d: 26.5, yaw: -5}, {who: 'PRIYA', r: 1.12, d: 31.5, yaw: 0, livery: 'priya'},
  {who: 'CREATOR', r: -0.4, d: 40, yaw: 7}, {who: 'LATIF', r: 1.15, d: 46, yaw: 0}, {who: 'HUNTER', r: 0.16, d: 56, yaw: -4},
];
/** knee armour, seam and thigh zip over the plain knees of the road rider; cm, origin in the middle of the viewer-right knee */
const Knee: React.FC<{who: ChaseWho}> = ({who}) => {
  const c = WHO[who].look.pants, denim = who === 'LATIF' || who === 'HUNTER', a = who === 'CREATOR' ? '#5A5446' : '#2E3138';
  return denim ? (
    <g fill="none" strokeLinecap="round"><path d="M-5.6 -5 C-2 -3.4 3 -3.8 6 -5.4 M-5.4 1 C-1 3 3 2.6 6 0.8 M-4 5 C-1 6 2 6 4 5.2" stroke="#1C2836" strokeWidth={0.7} opacity={0.6} /><path d="M6.6 -7 C7.6 2 7.2 12 6.4 22" stroke="#D3A24A" strokeWidth={0.5} strokeDasharray="1.4 1" /></g>
  ) : (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M-6.4 -5.4 C-3 -8.4 3.4 -8.4 6.6 -5.6 L7 3.4 L3.6 9.6 H-3.4 L-6.8 3.4 Z" fill={a} stroke="#0B0C0F" strokeWidth={1.1} />
      <path d="M-4 -3.8 C-1.6 -5.6 2 -5.6 4.2 -4 L4.4 2.4 L2.2 6.6 H-2 L-4.2 2.4 Z" fill="#17191E" stroke="#0B0C0F" strokeWidth={0.7} />
      <path d="M-2.4 -1.6 H2.6 M-2.4 1.2 H2.6" stroke="#6D7480" strokeWidth={0.8} /><path d="M-5.6 -5.2 C-2.6 -7.4 3 -7.4 5.8 -5.4" fill="none" stroke="#C9B79A" strokeWidth={0.8} opacity={0.75} />
      <path d="M-7.6 -6 C-8.4 0 -8.2 5 -7 12" fill="none" stroke={c === '#19191B' ? '#4A4F59' : '#5E6470'} strokeWidth={0.5} strokeDasharray="1.4 1" />
    </g>
  );
};
const Rider: React.FC<{i: number}> = ({i}) => {
  const {who, r, d, yaw, livery} = CREW[i], k = F / d, X = VX + r * k, lamp = HY + (EYE - (who === 'CREATOR' ? 1.03 : who === 'CHAPRII' || who === 'PRIYA' ? 0.74 : 0.89)) * (F / (d - 1.3));
  // the rider himself is the detailed front view of the stories (helmet, jacket, badge), hands on the grips of the road bike
  const g = SEATING[WHO[who].bike].grip, zc = SEATING[WHO[who].bike].wheelbase / 2, kg = F / (d - (g[2] - zc) / 100), hc = headCentre(who), kh = F / (d - (hc[2] - zc) / 100);
  const u = (kh / 100) * FIT, yHead = HY + EYE * kh + (hc[1] / 100) * kh, top = yHead + HEAD * u;
  const gx = ((g[0] / 100) * kg) / u, gy = (HY + (EYE + (g[1] - 1) / 100) * kg - top) / u;
  const html = riderSvg(who, {x: -r, y: -d, heading: 0, headYaw: yaw, spinFront: 40 * i, spinRear: 70 * i, speedKmh: 40}, CAM, `ny${i}`, {time: 'morning', sunBearing: 184, headlight: true}, livery, (id) => /^r(Thigh|Shin|Knee|Boot|Sole|Shaft|Slider|Glove|Fingers|Knuckle|Cuff|Band)/.test(id));
  return (
    <g>
      <ellipse cx={X} cy={HY + EYE * k} rx={0.34 * k} ry={0.05 * k} fill="#1A0F12" opacity={0.6} />
      <clipPath id={`ny-c${i}`}><rect x={-90} y={-230} width={180} height={150} /></clipPath>
      <g transform={`translate(${X} ${top}) scale(${u})`}><g clipPath={`url(#ny-c${i})`}>
        <RiderFront look={WHO[who].look} frame={0} pose="idle" breathe={false} tic={false} energy={0} contactShadow={false} headTurn={yaw / 40} reach={{a: {to: [-gx, gy], k: 1, z: 1, fs: ARM[who]}, b: {to: [gx, gy], k: 1, z: 1, fs: ARM[who]}}} />
      </g></g>
      <g transform={`translate(${VX} ${HY}) scale(${1 / BIG}) translate(-540 -960)`} dangerouslySetInnerHTML={{__html: html}} />
      {WHO[who].bike !== 'r15' && [-1, 1].map((s) => { const kn = SEATING[WHO[who].bike].knee, kk = F / (d - (kn[2] + 8 - zc) / 100); return <g key={s} transform={`translate(${X + (s * (kn[0] + 2.8) * kk) / 100} ${HY + (EYE + (kn[1] + 5) / 100) * kk}) scale(${(s * kk) / 100} ${kk / 100})`}><Knee who={who} /></g>; })}
      <circle cx={X} cy={lamp} r={0.42 * k} fill="url(#ny-lamp)" style={{mixBlendMode: 'screen'}} opacity={0.8} />
    </g>
  );
};
/** morning mist between the rows */
const Mist: React.FC<{y: number; h: number; o: number}> = ({y, h, o}) => <rect x={-20} y={y - h} width={1120} height={h * 2} fill="url(#ny-mist)" opacity={o} />;

/** the seven riders with their lamps and mist, on the 1080 square (also used by the tall posters) */
export const CrewArt: React.FC = () => (
  <svg viewBox="0 0 1080 1080" width={1080} height={1080} style={layer}>
    <defs>
      <radialGradient id="ny-lamp"><stop offset="0" stopColor="#FFF6DC" stopOpacity={0.95} /><stop offset="0.16" stopColor="#FFE7AE" stopOpacity={0.6} /><stop offset="0.45" stopColor="#FFC871" stopOpacity={0.2} /><stop offset="1" stopColor="#FFB55A" stopOpacity={0} /></radialGradient>
      <linearGradient id="ny-mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFC98A" stopOpacity={0} /><stop offset="0.5" stopColor="#FFC98A" /><stop offset="1" stopColor="#FFC98A" stopOpacity={0} /></linearGradient>
    </defs>
    <SvgDefs />
    <Rider i={6} /><Rider i={5} /><Mist y={HY + 62} h={52} o={0.3} /><Rider i={4} /><Rider i={3} /><Mist y={HY + 104} h={50} o={0.17} /><Rider i={2} /><Rider i={1} /><Rider i={0} />
  </svg>
);

export const Poster: React.FC<{partnerLogo?: boolean}> = ({partnerLogo = true}) => {
  // 2 0 2 7: four equal cells across the safe width, the second one is the sun
  const S2 = 272, cell = (R - L) / 4, base = 398, cx = (i: number) => L + cell * (i + 0.5);
  const wJoin = faceWidth(POSTER.join, 'label', 34);
  return (
    <AbsoluteFill style={{background: INK, overflow: 'hidden'}}>
      <Img src={pic('sky.jpg')} style={layer} />
      <svg viewBox="0 0 1080 1080" width={1080} height={1080} style={layer}>
        <T x={MID} y={192} t={POSTER.title} size={112} face="head" fill="#FFFFFF" maxW={R - L} rc="po-title" />
        {['2', '', '2', '7'].map((c, i) => (c ? <T key={i} x={cx(i)} y={base} t={c} size={S2} face="head" fill="#FFFFFF" rc={`po-y${i}`} /> : null))}
      </svg>
      <Img src={pic('crew.png')} style={layer} />
      <CrewArt />
      <svg viewBox="0 0 1080 1080" width={1080} height={1080} style={layer}>
        <defs>
          <pattern id="ny-dot" width={18} height={18} patternUnits="userSpaceOnUse"><circle cx={9} cy={9} r={4.4} fill={POST.halftone} /></pattern>
          <linearGradient id="ny-fade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#000" /><stop offset="0.45" stopColor="#222" /><stop offset="1" stopColor="#999" /></linearGradient>
          <mask id="ny-mask"><rect x={0} y={780} width={1080} height={300} fill="url(#ny-fade)" /></mask>
        </defs>
        {/* the two crews: a small credit */}
        <image href={staticFile('brand/r4ge-wordmark-white.png')} x={MID - 24 - 158} y={50} width={158} height={(158 * 699) / 3654} />
        <rect x={MID - 1} y={34} width={2} height={62} fill="#FFFFFF" opacity={0.45} />
        {partnerLogo ? <image href={staticFile('nyr27-local/viikaara-logo.png')} x={MID + 26} y={24} width={80} height={81.8} /> : <T x={MID + 24} y={80} t="VIIKAARA" size={42} face="head" anchor="start" fill="#FFFFFF" rc="po-partner" />}
        {/* the ride */}
        <path d="M 0 846 L 1080 808 V 1080 H 0 Z" fill={POST.red} />
        <path d="M 0 846 L 1080 808 V 1080 H 0 Z" fill="url(#ny-dot)" mask="url(#ny-mask)" />
        <T x={L} y={924} t={POSTER.day} size={92} face="head" anchor="start" fill={INK} maxW={402} rc="po-day" />
        {[['REPORT', POSTER.report], ['LEAVE', POSTER.leave]].map(([a, b], i) => (
          <g key={a} transform={`translate(${584 + i * 183} 0)`}><T x={0} y={878} t={a} size={30} anchor="start" fill="#FFFFFF" rc={`po-a${i}`} /><T x={0} y={924} t={b} size={48} face="head" anchor="start" fill={INK} maxW={158} rc={`po-b${i}`} /></g>
        ))}
        <rect x={753} y={852} width={3} height={74} fill={INK} opacity={0.55} />
        <T x={L} y={982} t={`${POSTER.from}  →  ${POSTER.to}`} size={40} anchor="start" fill="#FFFFFF" maxW={R - L} rc="po-route" />
        <rect y={1008} width={1080} height={72} fill={INK} />
        <T x={L} y={1056} t={POSTER.join} size={34} anchor="start" fill="#FFFFFF" rc="po-join" />
        <T x={R} y={1056} t={POSTER.close} size={34} anchor="end" fill={AMBER} maxW={R - L - wJoin - 24} rc="po-close" />
      </svg>
    </AbsoluteFill>
  );
};
