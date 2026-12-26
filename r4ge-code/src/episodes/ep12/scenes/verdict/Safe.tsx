import React from 'react';
import {AbsoluteFill} from 'remotion';
import {RiderFront} from '../../../../components/characters';
import {C4, Pill, T, faceWidth} from '../../../../components/edu4/kit';
import {BIKE, Motorcycle} from '../../../../components/moto';
import {EASE, noise1, ramp} from '../../../../lib/anim';
import {AutoRear, BusFront, CarRear} from '../../../ep10/kit/road/vehicles';
import {INTERCOM_C} from '../../kit/Intercom';
import {R15_GUY} from '../../kit/looks';
import {CityStreet, stand} from '../../kit/ride/city';
import {spinOf, type CrewSample, type CrewWho} from '../../kit/ride/crew';
import {camAt, useCrew} from '../../kit/ride/shots';
import {Notes, RadioArc, Rings} from '../../kit/ride/sounds';
import {TaxiFront} from '../../kit/ride/taxi';
import {HEAD_CM, mixShot, type Shot} from '../../kit/Stage';
import {Facades, Sky} from '../../kit/stage/facades';
import {SideStand} from '../../kit/stage/props';
import {RoadNear, Street, StreetLife, sc} from '../../kit/stage/street';
import {CUT, END, w} from './timing';

/**
 * v4 and v5, the safe way to use an intercom. Four pictures: he rides with the music low and hears a taxi's horn; in
 * traffic the music goes off; parked, he sets the unit up; on the move, one short call. LOCAL frames of `verdict`.
 */
const LOW = w('v4_low', 'LOW'), HORN = w('v4_low', 'HORN') - 1, HEARD = HORN + 5, JAM = w('v4_low', 'IN') + 1, CHIP = w('v4_low', 'SWITCH') - 6, OFF = w('v4_low', 'SWITCH') + 2;
const PRESS = [w('v5_setup', 'SET') + 5, w('v5_setup', 'BEFORE') + 1, w('v5_setup', 'RIDE')], TALK = w('v5_setup', 'KEEP') - 6, CALL = TALK + 7, GOT = w('v5_setup', 'SHORT') - 2;
/** Sounds this half asks for, LOCAL frames; `kind` is mapped to a file in ../../sound.ts. */
export const SAFE_CUES: {at: number; kind: string}[] = [
  {at: CUT.ride, kind: 'ride_by'}, {at: LOW, kind: 'tick'}, {at: HORN, kind: 'horn_near'}, {at: OFF, kind: 'beep_off'},
  ...PRESS.map((at) => ({at, kind: 'click'})),
  {at: TALK, kind: 'ride_by'}, {at: CALL, kind: 'beep_on'}, {at: GOT, kind: 'tick'},
];

const lin = (t: number) => t, mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** a title is there on the first frame of its picture and only settles */
const settle = (f: number, cut: number) => 0.88 + 0.12 * ramp(f, cut, cut + 7, EASE.out);
const bump = (f: number, from: number, len: number) => Math.sin(Math.PI * ramp(f, from, from + len, lin));

/* ------------------------------------------------ one motion track: 30 km/h, then gently down to 16 in the traffic */
const V1 = 30 / 3.6 / 30, V2 = 16 / 3.6 / 30, B0 = JAM + 3, B1 = B0 + 44, Y0 = 90;
const slow = (f: number) => Math.min(1, Math.max(0, (f - B0) / (B1 - B0)));
const roadY = (f: number) => { const k = slow(f); return Y0 + V1 * (f - CUT.ride) - (V1 - V2) * ((B1 - B0) * k * k * 0.5 + Math.max(0, f - B1)); };
/** the other lane, 10 km/h */
const ONCOMING = 10 / 3.6 / 30;
const speed = (f: number) => mix(30, 16, slow(f));
const rider = (who: CrewWho, f: number, x: number, y: number, kmh: number, seed: number): CrewSample => ({
  x: x + 0.05 * Math.sin(f / 37 + seed), y, heading: 0, speedKmh: kmh, spinFront: spinOf(who, y), spinRear: spinOf(who, y), bob: noise1(f * 0.3, seed) * 0.6, headYaw: noise1(f / 26, seed) * 3, pitch: noise1(f / 19, seed + 3) * 1.4,
});

/* ------------------------------------------------ small things drawn on top */
const Tick: React.FC<{x: number; y: number; r: number; k: number}> = ({x, y, r, k}) => (k <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${(r / 30) * k})`} opacity={Math.min(1, k * 1.5)}>
    <circle r={30} fill={C4.good} stroke={C4.ink} strokeWidth={6} /><path d="M -13 1 L -4 11 L 14 -10" fill="none" stroke="#FFFFFF" strokeWidth={8.5} strokeLinecap="round" strokeLinejoin="round" />
  </g>
));
const Speaker: React.FC<{mute?: number}> = ({mute = 0}) => (
  <g strokeLinecap="round" strokeLinejoin="round">
    <path d="M -20 -9 H -9 L 6 -21 V 21 L -9 9 H -20 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={3} />
    <path d="M 14 -8 Q 20 0 14 8" fill="none" stroke="#FFFFFF" strokeWidth={5} opacity={1 - mute} />
    {mute > 0 ? <path d={`M -24 -24 L ${mix(-24, 24, mute)} ${mix(-24, 24, mute)}`} stroke={C4.ink} strokeWidth={15} /> : null}
    {mute > 0 ? <path d={`M -24 -24 L ${mix(-24, 24, mute)} ${mix(-24, 24, mute)}`} stroke={C4.red} strokeWidth={7} /> : null}
  </g>
);
/** the unit's own volume: a tile beside the helmet, tied to the unit by a thin line. `level` 0..5 bars; `off` 0..1 turns it into MUSIC OFF */
const Volume: React.FC<{unit: [number, number]; x: number; y: number; level: number; off?: number; k?: number}> = ({unit, x, y, level, off = 0, k = 1}) => {
  const word = 'MUSIC OFF', wide = 116 + faceWidth(word, 'head', 44) + 34, W = mix(236, wide, off), right = x > unit[0], x0 = right ? x : x - W, px = right ? x0 + 40 : x0 + W - 40;
  // the line stops at the edge of the unit, so that its light stays free
  const len = Math.hypot(px - unit[0], y + 40 - unit[1]), ax = unit[0] + ((px - unit[0]) / len) * 34, ay = unit[1] + ((y + 40 - unit[1]) / len) * 34, tie = `M ${ax.toFixed(1)} ${ay.toFixed(1)} L ${px} ${y + 40}`;
  return (
    <g opacity={k}>
      <path d={tie} stroke={C4.ink} strokeWidth={9} strokeLinecap="round" /><path d={tie} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" />
      <rect x={x0} y={y - 44} width={W} height={88} rx={18} fill={C4.ink} stroke="#FFFFFF" strokeWidth={4} />
      <g transform={`translate(${x0 + 52} ${y})`}><Speaker mute={off} /></g>
      <g opacity={1 - Math.min(1, off * 2)}>{[0, 1, 2, 3, 4].map((i) => { const h = 16 + i * 10, on = Math.min(1, Math.max(0, level - i)); return <g key={i}><rect x={x0 + 98 + i * 24} y={y + 28 - h} width={16} height={h} rx={4} fill="#4A4D54" /><rect x={x0 + 98 + i * 24} y={y + 28 - h} width={16} height={h} rx={4} fill={C4.good} opacity={on} /></g>; })}</g>
      {off > 0.8 ? <T x={x0 + 100} y={y + 16} t={word} size={44} face="head" fill="#FFFFFF" anchor="start" rc="vs-off" k={off * 5 - 4} rise={0} /> : null}
    </g>
  );
};
/** the green light of the unit: a soft glow, no equaliser (that belongs to the loud ride of scene 3) */
const Glow: React.FC<{f: number; at: [number, number]; k?: number; id: string}> = ({f, at, k = 1, id}) => (k <= 0.01 ? null : (
  <g opacity={k}><radialGradient id={id}><stop offset="0" stopColor={INTERCOM_C.on} stopOpacity={0.7} /><stop offset="1" stopColor={INTERCOM_C.on} stopOpacity={0} /></radialGradient><circle cx={at[0]} cy={at[1]} r={46 + 4 * Math.sin(f * 0.3)} fill={`url(#${id})`} /></g>
));
/** a horn: two short pulses, each three arcs opening from (x, y) towards the rider (`dir` in degrees) */
const Horn: React.FC<{f: number; x: number; y: number; dir: number}> = ({f, x, y, dir}) => (
  <g transform={`translate(${x} ${y}) rotate(${dir})`} fill="none" strokeLinecap="round">
    {[0, 8].flatMap((d) => [0, 1, 2].map((i) => {
      const t = (f - HORN - d - i * 2) / 13;
      if (t <= 0 || t >= 1) return null;
      const r = 172 + 210 * t, a = 0.3 + 0.06 * t, p = `M ${(r * Math.cos(a)).toFixed(1)} ${(-r * Math.sin(a)).toFixed(1)} A ${r} ${r} 0 0 1 ${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`;
      return <g key={`${d}${i}`} opacity={Math.min(1, t * 6) * Math.min(1, (1 - t) * 2.4)}><path d={p} stroke={C4.ink} strokeWidth={25} /><path d={p} stroke="#FFD83A" strokeWidth={14} /></g>;
    }))}
  </g>
);

/* ------------------------------------------------ A1. music low, and he hears the horn */
const LowShot: React.FC<{f: number}> = ({f}) => {
  const y = roadY(f), t = ramp(f, CUT.ride, JAM, lin);
  // from the footpath ahead of him: his left side, with the unit, is towards us
  const cam = camAt({x: -3.5, y: y + 7.1 - 0.35 * t, h: 1.45, f: 3300, hy: 625, dx: 1010, back: true});
  const look = ramp(f, HEARD, HEARD + 6, EASE.inOut), beat = Math.sin(((f - CUT.ride) / 15) * Math.PI) ** 2, down = ramp(f, LOW - 2, LOW + 7, EASE.inOut);
  const s = rider('CHAPRII', f, -0.9, y, 30, 9);
  const {out, things, flat} = useCrew(cam, [['CHAPRII', {...s, pitch: (s.pitch ?? 0) + 3 * beat * (1 - 0.6 * down) + 7 * look, headYaw: (s.headYaw ?? 0) * (1 - look) - 26 * look, tip: 3 * look}]]);
  const R = out.CHAPRII, taxi = stand(cam, 'taxi', {x: 0.75, y: y - 13 + 1.6 * t}, <TaxiFront lamps={f >= HORN && f < HORN + 20} />);
  return (
    <CityStreet cam={cam} openKerb flat={flat} things={[...things, taxi, stand(cam, 'bus', {x: 0.4, y: y - 44}, <BusFront lights={false} />)]}>
      <Horn f={f} x={790} y={740} dir={194} />
      <g opacity={0.9}><Notes f={f} x={R.top[0]} y={R.top[1] - 8} s={1.05} rise={170} spread={80} n={4} k={1 - down} /></g>
      <g opacity={0.85 * ramp(f, LOW, LOW + 10) * (1 - look)}><Notes f={f + 9} x={R.top[0]} y={R.top[1] - 8} s={0.72} rise={115} spread={62} n={3} /></g>
      <Glow f={f} at={R.unit} id="vs-g1" />
      <Volume unit={R.unit} x={470} y={455} level={mix(4, 1, down)} />
      {f >= HEARD ? <g opacity={ramp(f, HEARD, HEARD + 3)} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round">{[-40, 0, 40].map((a) => <path key={a} d={`M 0 -30 V -${50 + 10 * look}`} transform={`translate(${R.top[0]} ${R.top[1] + 6}) rotate(${a})`} />)}</g> : null}
      <Pill x={522} y={330} t="CAN YOU HEAR A HORN?" size={50} face="head" bg={C4.red} k={settle(f, CUT.ride)} rc="vs-ask" />
      <Tick x={962} y={294} r={36} k={ramp(f, HEARD + 2, HEARD + 8, EASE.snap)} />
    </CityStreet>
  );
};

/* ------------------------------------------------ A2. in traffic the music goes off */
const JamShot: React.FC<{f: number}> = ({f}) => {
  const y = roadY(f), t = f - JAM, V = V2, k = ramp(f, JAM, CUT.setup, lin);
  // behind him on the same side, so the unit stays towards us
  const cam = camAt({x: -3.05, y: y - 6.1 + 0.3 * k, h: 1.5, f: 2900, hy: 600, dx: -800});
  const out0 = ramp(f, OFF - 1, OFF + 3), near = roadY(B1) + 9.6 - V * (B1 - JAM);
  const s = rider('CHAPRII', f, -0.9, y, speed(f), 9), back = 1 - ramp(f, JAM, JAM + 9, EASE.inOut);
  const {out, things, flat} = useCrew(cam, [['CHAPRII', {...s, led: f < OFF, brakeLight: f >= B0 && f < B1, headYaw: (s.headYaw ?? 0) - 16 * back, pitch: (s.pitch ?? 0) + 4 * back, bob: (s.bob ?? 0) + 1.1 * bump(f, B0, B1 - B0 + 8)}]]);
  const R = out.CHAPRII;
  return (
    <CityStreet cam={cam} openKerb flat={flat} things={[...things,
      stand(cam, 'car', {x: 0.15, y: near + V * t}, <CarRear paint="#E9ECEF" brake={f < B1 - 8} />),
      stand(cam, 'auto', {x: -0.5, y: near + 9.5 + V * t}, <AutoRear />),
      stand(cam, 'taxi2', {x: 4.1, y: roadY(JAM) + 14 - ONCOMING * t}, <TaxiFront />),
      stand(cam, 'bus2', {x: 3.9, y: roadY(JAM) + 45 - ONCOMING * t}, <BusFront lights={false} />)]}>
      <g opacity={0.85 * (1 - ramp(f, CHIP, OFF + 2))}><Notes f={f + 9} x={R.top[0]} y={R.top[1] - 8} s={0.72} rise={115} spread={62} n={3} /></g>
      <Glow f={f} at={R.unit} k={1 - out0} id="vs-g2" />
      <Volume unit={R.unit} x={560} y={455} level={1} off={ramp(f, CHIP, CHIP + 5, EASE.inOut)} />
      <Pill x={540} y={330} t="IN TRAFFIC" size={54} face="head" bg={C4.red} k={settle(f, JAM)} rc="vs-traffic" />
    </CityStreet>
  );
};

/* ------------------------------------------------ B1. parked: the unit is set up before the ride */
const Layer: React.FC<{shot: Shot; p: number; blur?: number; children: React.ReactNode}> = ({shot, p, blur = 0, children}) => (
  <svg viewBox="-40 -40 1160 2000" width={1160} height={2000} style={{position: 'absolute', left: -40, top: -40, filter: blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : undefined}}>
    <g transform={`translate(540 960) scale(${(shot.z ** p).toFixed(4)}) translate(${(-540 - (shot.x - 540) * p).toFixed(2)} ${(-960 - (shot.y - 960) * p).toFixed(2)})`}>{children}</g>
  </svg>
);
/** he stands on the kerb side of the bike; it faces left, so its left side (stand down) is towards the kerb */
const MAN = {x: 640, y: 1392, s: 3.62}, BIKE_AT = {x: 470, y: 1322};
const HisBike: React.FC = React.memo(() => (
  <g transform={`translate(${BIKE_AT.x + (BIKE.r15.wheelbase / 2) * sc(BIKE_AT.y)} ${BIKE_AT.y}) scale(${-sc(BIKE_AT.y)} ${sc(BIKE_AT.y)})`}><SideStand /><Motorcycle variant="r15" frame={0} bob={0} speed={0} headlight={false} /></g>
));
HisBike.displayName = 'HisBike';
const headAt = (z: number, sx: number, sy: number): Shot => ({x: MAN.x + (540 - sx) / z, y: MAN.y - HEAD_CM.r15 * MAN.s + (960 - sy) / z, z});
const LIST = ['GROUP', 'VOLUME', 'ROUTE'];
const ParkedShot: React.FC<{f: number}> = ({f}) => {
  const shot = mixShot(headAt(1.5, 735, 560), headAt(1.95, 740, 610), ramp(f, CUT.setup, TALK, EASE.inOut));
  const push = PRESS.reduce((q, p) => q + bump(f, p - 5, 10), 0), up = ramp(f, CUT.setup - 14, CUT.setup + 4), soft = Math.max(0, (shot.z - 1.15) / 1.1);
  return (
    <AbsoluteFill style={{background: '#C9D8DE', overflow: 'hidden'}}>
      <Layer shot={shot} p={0.3} blur={soft * 2}><Sky /></Layer>
      <Layer shot={shot} p={0.8} blur={soft * 5}><Facades /></Layer>
      <Layer shot={shot} p={0.88} blur={soft * 3.6}><Street /><StreetLife frame={f} /></Layer>
      <Layer shot={shot} p={1}>
        <RoadNear /><HisBike />
        <g transform={`translate(${MAN.x} ${MAN.y}) scale(${MAN.s})`}>
          <g fill="#1E1812"><ellipse cx={-15} cy={2} rx={38} ry={4.6} opacity={0.13} /><ellipse cx={-6} cy={1} rx={25} ry={3} opacity={0.16} /></g>
          <RiderFront look={R15_GUY} frame={f} pose="idle" tic={false} mood="neutral" headTurn={-0.35} headTilt={3 - 0.8 * push} headPitch={0.1}
            reach={{b: {to: [32 - 2 * push, -121.4 - 2 * push], k: up, hand: 'point', habs: 135, hs: 1, fs: 1, elbow: -1, z: 2}}} />
          {PRESS.map((p) => { const q = (f - p) / 11; return q <= 0 || q >= 1 ? null : <circle key={p} cx={15} cy={-135.5} r={5 + 9 * q} fill="none" stroke="#FFFFFF" strokeWidth={1.5} opacity={1 - q} />; })}
        </g>
      </Layer>
      <AbsoluteFill style={{background: 'linear-gradient(215deg, rgba(255,226,166,0.26) 0%, rgba(255,226,166,0.06) 42%, rgba(255,226,166,0) 60%)'}} />
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {LIST.map((t, i) => { const y = 470 + i * 104, k = ramp(f, PRESS[i], PRESS[i] + 6, EASE.snap); return (
          <g key={t}>
            <rect x={72} y={y - 44} width={352} height={88} rx={18} fill={C4.ink} stroke="#FFFFFF" strokeWidth={4} />
            <circle cx={122} cy={y} r={24} fill="none" stroke="#8B8F98" strokeWidth={5} /><Tick x={122} y={y} r={29} k={k} />
            <T x={166} y={y + 15} t={t} size={42} face="head" fill="#FFFFFF" anchor="start" rc={`vs-list${i}`} />
          </g>); })}
        <Pill x={540} y={330} t="SET IT UP PARKED" size={54} face="head" bg={C4.red} k={settle(f, CUT.setup)} rc="vs-parked" />
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------ B2. on the move: one short call */
const Bubble: React.FC<{to: [number, number]; x: number; y: number; t: string; k: number; rc: string}> = ({to, x, y, t, k, rc}) => {
  if (k <= 0.01) return null;
  const size = 56, W = faceWidth(t, 'head', size) + 76, d = `M ${x + 26} ${y - 58} H ${x + W - 26} Q ${x + W} ${y - 58} ${x + W} ${y - 32} V ${y + 32} Q ${x + W} ${y + 58} ${x + W - 26} ${y + 58} H ${x + 96} L ${to[0]} ${to[1]} L ${x + 40} ${y + 58} H ${x + 26} Q ${x} ${y + 58} ${x} ${y + 32} V ${y - 32} Q ${x} ${y - 58} ${x + 26} ${y - 58} Z`;
  return (
    <g transform={`translate(${to[0]} ${to[1]}) scale(${k.toFixed(3)}) translate(${-to[0]} ${-to[1]})`} opacity={Math.min(1, k * 1.4)}>
      <path d={d} fill="#FFFFFF" stroke={C4.ink} strokeWidth={8} strokeLinejoin="round" /><T x={x + W / 2} y={y + 20} t={t} size={size} face="head" rc={rc} />
    </g>
  );
};
const TalkShot: React.FC<{f: number}> = ({f}) => {
  const t = f - TALK, y = 230 + V1 * t, k = ramp(f, TALK, END, lin);
  const cam = camAt({x: 0, y: y + 12.6 - 0.5 * k, h: 1.55, f: 5400, hy: 625, dx: 112, back: true});
  const cap = rider('CAPTAIN', f, 0.85, y, 30, 1), r15 = rider('CHAPRII', f, -0.85, y - 14, 30, 9), says = f >= CALL && f < GOT ? 1 : 0;
  const {out, things, flat} = useCrew(cam, [
    ['CAPTAIN', {...cap, led: true, headYaw: -15 + (cap.headYaw ?? 0) * 0.5, pitch: (cap.pitch ?? 0) + says * 2.4 * Math.sin(f * 0.62)}],
    ['CHAPRII', {...r15, pitch: (r15.pitch ?? 0) + 13 * bump(f, GOT - 2, 12)}],
  ]);
  const C = out.CAPTAIN, R = out.CHAPRII;
  return (
    <CityStreet cam={cam} openKerb flat={flat} things={[...things, stand(cam, 'car', {x: 3.5, y: y - 60 - 0.2 * t}, <CarRear paint="#E9ECEF" />)]}>
      <Rings f={f} x={C.unit[0]} y={C.unit[1]} from={CALL - 2} to={GOT} r={56} />
      <RadioArc a={C.unit} b={R.unit} t={ramp(f, CALL + 3, CALL + 15, lin)} k={1 - ramp(f, GOT + 6, GOT + 14)} lift={30} />
      <Rings f={f} x={R.unit[0]} y={R.unit[1]} from={CALL + 14} to={CALL + 28} r={44} every={7} />
      <Bubble to={[C.unit[0] + 22, C.unit[1] - 18]} x={400} y={482} t="LEFT AHEAD." k={ramp(f, CALL, CALL + 5, EASE.snap)} rc="vs-call" />
      <Tick x={948} y={430} r={36} k={ramp(f, GOT, GOT + 6, EASE.snap)} />
      <Pill x={540} y={330} t="KEEP TALK SHORT" size={54} face="head" bg={C4.red} k={settle(f, TALK)} rc="vs-short" />
    </CityStreet>
  );
};

export const SafeUse: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill style={{background: '#92C7EC'}}>
    {f < JAM ? <LowShot f={f} /> : f < CUT.setup ? <JamShot f={f} /> : f < TALK ? <ParkedShot f={f} /> : <TalkShot f={f} />}
  </AbsoluteFill>
);
