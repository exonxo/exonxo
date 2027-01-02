import React from 'react';
import {Officer} from '../../../../components/characters/Officer';
import {type RoadCam} from '../../../../components/corner/road/camera';
import {C4, Pill} from '../../../../components/edu4/kit';
import {useSafeId} from '../../../../components/moto/ink';
import {EASE, noise1, ramp} from '../../../../lib/anim';
import {BusFront, CarRear} from '../../../ep10/kit/road/vehicles';
import {B, at, lWordOf, officerMouth} from '../../timeline';
import {CityStreet, Cone, ROAD, bikeShadow, stand, type Thing} from './city';
import {crewSvg, spinOf, type CrewDraw, type CrewSample, type CrewWho} from './crew';
import {Equaliser, Notes, RadioArc, Rings} from './sounds';

/** Every moment of the ride, LOCAL frames of scene `earlier`. */
const b = B.earlier, w = (id: string, t: string, n = 0) => lWordOf('earlier', id, t, n);
const C1 = b.e12_c1_ahead, C2 = b.e12_c2_hear, STOP = b.stop.from;
/** cuts: the ride, "Can this guy hear anything?", the checkpoint, then the stage (kit/Stage) */
export const RIDE = {music: C2.from, stop: STOP, stage: w('e12_c3_signal', 'HEAR')};
const deg = (r: number) => (r * 180) / Math.PI, mix = (a: number, c: number, k: number) => a + (c - a) * k;
/** 35 km/h in metres a frame */
const V = 35 / 3.6 / 30;
/** the beat R15 Guy hears */
const BEAT = 15;
const groove = (f: number) => { const p = (f / BEAT) * Math.PI * 2; return {nod: 0.5 - 0.5 * Math.cos(p), hit: Math.sin(p / 2), roll: Math.sin(p)}; };

/** a camera on the street; `hy` = screen height of the horizon, `dx` = everything moved this many px to the right */
export const camAt = (o: {x: number; y: number; h: number; f: number; hy: number; dx: number; back?: boolean}): RoadCam => ({x: o.x, y: o.y, height: o.h, yaw: (o.back ? 180 : 0) + deg(Math.atan(o.dx / o.f)), pitch: deg(Math.atan((960 - o.hy) / o.f)), focal: o.f});

export const useCrew = (cam: RoadCam, riders: [CrewWho, CrewSample][]) => {
  const uid = useSafeId(), out = {} as Record<CrewWho, CrewDraw>;
  for (const [who, s] of riders) out[who] = crewSvg(who, s, cam, `${uid}${who[1]}`);
  const things: Thing[] = riders.map(([who]) => ({key: who, depth: out[who].depth, node: <g dangerouslySetInnerHTML={{__html: out[who].svg}} />}));
  return {out, things, flat: <>{riders.map(([who, s]) => <React.Fragment key={who}>{bikeShadow(cam, s.x, s.y)}</React.Fragment>)}</>};
};
/** staggered: the Captain in the right track, Classic Guy a second behind in the left, R15 Guy a second behind him in the right */
const TRACK: Record<CrewWho, {x: number; back: number}> = {CAPTAIN: {x: 0.85, back: 0}, PLAN: {x: -0.85, back: 9.7}, CHAPRII: {x: 0.85, back: 19.4}};
const cruise = (who: CrewWho, f: number): CrewSample => {
  const seed = {CAPTAIN: 1, PLAN: 5, CHAPRII: 9}[who], m = V * f;
  const x = (g: number) => TRACK[who].x + 0.1 * Math.sin(g / 41 + seed * 2);
  return {x: x(f), y: m - TRACK[who].back + 0.22 * Math.sin(f / 60 + seed), heading: deg(Math.atan((x(f - 1) - x(f + 1)) / (2 * V))), speedKmh: 35, spinFront: spinOf(who, m), spinRear: spinOf(who, m), bob: noise1(f * 0.3, seed) * 0.7, headYaw: noise1(f / 26, seed) * 5, pitch: noise1(f / 19, seed + 3) * 1.6};
};
const bump = (f: number, from: number, len: number) => Math.sin(Math.PI * ramp(f, from, from + len, (t) => t));

/* ------------------------------------------------ 1. the ride and the Captain's call */
export const RideShot: React.FC<{f: number}> = ({f}) => {
  const AHEAD = w('e12_c1_ahead', 'TRAFFIC'), SLOW = w('e12_c1_ahead', 'SLOW');
  const push = ramp(f, -10, C2.from, EASE.inOut), y0 = V * f;
  const cam = camAt({x: -2.1 + 0.25 * push, y: y0 + 36 - 2 * push, h: 2.15, f: mix(10000, 10600, push), hy: mix(640, 612, push), dx: mix(510, 600, push), back: true});
  const g = groove(f), talk = f >= C1.from && f < C1.from + C1.len;
  // two calls go out; each reaches Classic Guy, who nods, and dies in R15 Guy's music
  const calls = [AHEAD, SLOW], nod = calls.reduce((s, c) => s + 15 * bump(f, c + 15, 9) + 9 * bump(f, c + 25, 9), 0);
  const cap = cruise('CAPTAIN', f), cla = cruise('PLAN', f), r15 = cruise('CHAPRII', f);
  const {out, things, flat} = useCrew(cam, [
    ['CAPTAIN', {...cap, headYaw: (cap.headYaw ?? 0) * 0.5 - 7 * bump(f, C1.from - 6, 30), pitch: talk ? 2.4 * Math.sin(f * 0.62) * Math.sin(f * 0.21) : cap.pitch}],
    ['PLAN', {...cla, pitch: (cla.pitch ?? 0) + nod}],
    ['CHAPRII', {...r15, headYaw: 5 * g.hit, pitch: -3 + 15 * g.nod, tip: 6 * g.roll, press: 0.5 * g.hit, shrug: 0.45 * g.nod}],
  ]);
  const C = out.CAPTAIN, P = out.PLAN, R = out.CHAPRII;
  return (
    <CityStreet cam={cam} openKerb flat={flat} things={[...things, stand(cam, 'taxi', {x: 3.6, y: -118 - 0.24 * f}, <CarRear paint="#F2C014" />)]}>
      <Rings f={f} x={C.unit[0]} y={C.unit[1]} from={C1.from} to={C1.from + C1.len} r={62} />
      {calls.map((c, i) => <g key={i}>
        <RadioArc a={C.unit} b={P.unit} t={ramp(f, c, c + 14, (t) => t)} k={1 - ramp(f, c + 22, c + 32)} lift={170} />
        <RadioArc a={C.unit} b={R.unit} t={ramp(f, c + 2, c + 15, (t) => t)} k={1 - ramp(f, c + 15, c + 23)} lift={95} end={0.8} />
        <Rings f={f} x={P.unit[0]} y={P.unit[1]} from={c + 14} to={c + 26} r={48} every={7} />
      </g>)}
      <Equaliser f={f} x={R.unit[0]} y={R.unit[1]} s={0.95} side={1} uid="eq-ride" />
      <Notes f={f} x={R.top[0]} y={R.top[1] - 6} s={0.95} rise={250} spread={120} n={9} />
      <Pill x={540} y={400} t="A FEW MINUTES EARLIER" size={50} face="head" bg={C4.red} k={1 - ramp(f, 78, 85)} rc="earlier-plate" />
    </CityStreet>
  );
};

/* ------------------------------------------------ 2. "Can this guy hear anything?" */
export const MusicShot: React.FC<{f: number}> = ({f}) => {
  const y0 = V * f, t = f - RIDE.music, push = ramp(t, 0, C2.len, (x) => x);
  const cam = camAt({x: -1.25, y: y0 - TRACK.PLAN.back + 18.4 - 0.9 * push, h: 1.6, f: 7700, hy: 622, dx: 335, back: true});
  const g = groove(f), GUY = w('e12_c2_hear', 'CAN'), look = ramp(f, GUY - 1, GUY + 8) * (1 - ramp(f, C2.from + C2.len - 11, C2.from + C2.len - 2));
  const shake = ramp(f, w('e12_c2_hear', 'HEAR'), w('e12_c2_hear', 'HEAR') + 4) * (1 - ramp(f, w('e12_c2_hear', 'ANYTHING') + 10, w('e12_c2_hear', 'ANYTHING') + 15));
  const cla = cruise('PLAN', f), r15 = cruise('CHAPRII', f);
  const {out, things, flat} = useCrew(cam, [
    ['PLAN', {...cla, headYaw: -46 * look + 7 * shake * Math.sin((f - w('e12_c2_hear', 'HEAR')) * 0.75), pitch: 2 * look, tip: 5 * look}],
    // drumming with nothing but his helmet and shoulders: both gloves stay on the grips
    ['CHAPRII', {...r15, headYaw: 13 * g.hit, pitch: -7 + 25 * g.nod, tip: 13 * g.roll, press: 1 * Math.sign(g.hit) * Math.sqrt(Math.abs(g.hit)), shrug: 0.8 * g.nod}],
  ]);
  const P = out.PLAN, R = out.CHAPRII;
  return (
    <CityStreet cam={cam} openKerb flat={flat} things={[...things, stand(cam, 'taxi', {x: 4.5, y: -40}, <CarRear paint="#F2C014" />), stand(cam, 'car', {x: 3.6, y: -160}, <CarRear paint="#E9ECEF" />)]}>
      <Equaliser f={f} x={R.unit[0]} y={R.unit[1]} s={1.4} side={1} uid="eq-music" />
      <Notes f={f} x={R.top[0]} y={R.top[1] - 8} s={1.35} rise={310} spread={190} n={11} />
      <Rings f={f} x={P.unit[0]} y={P.unit[1]} from={C2.from} to={C2.from + C2.len - 6} r={70} />
    </CityStreet>
  );
};

/* ------------------------------------------------ 3. the checkpoint */
/** his raised palm, cm */
const PALM = [34, -172];
const OFF = {x: -3, y: 1.4}, CONES = [1.9, 5.1, 8.3, 11.5, 14.7].map((y) => ({x: -1.35, y}));
/** R15 Guy: 30 km/h, passes the first cone, hears the shout, looks up, brakes hard but smoothly (5 m/s²) and stops in clear road */
const R0 = -13.1, RV = 30 / 3.6 / 30, NOTICE = b.e12_c3_signal.from + 6, BRAKE = NOTICE + 7, A = 5 / 900, HALT = BRAKE + RV / A;
const r15Y = (f: number) => { const t = Math.min(f, HALT) - BRAKE, y = R0 + RV * (Math.min(f, BRAKE) - STOP); return t <= 0 ? y : y + RV * t - (A * t * t) / 2; };
const r15V = (f: number) => (f <= BRAKE ? RV : Math.max(0, RV - A * (f - BRAKE)));
/** the two who heard it: rolling the last metres to the kerb, brake light on */
const pulled = (who: 'CAPTAIN' | 'PLAN', f: number): CrewSample => {
  const end = who === 'CAPTAIN' ? -3.9 : -7.5, T0 = STOP + (who === 'CAPTAIN' ? 16 : 28), a = 3 / 900, d = (g: number) => { const t = Math.max(0, T0 - g); return (a * t * t) / 2; };
  const x = (q: number) => mix(-1.08, TRACK[who].x, ramp(q, 0, 9, (t) => t * t * (3 - 2 * t))), D = d(f);
  return {x: x(D), y: end - D, heading: deg(Math.atan((x(D + 0.1) - x(Math.max(0, D - 0.1))) / 0.2)), speedKmh: a * Math.max(0, T0 - f) * 108, spinFront: spinOf(who, -D), spinRear: spinOf(who, -D), brakeLight: true, feet: ramp(f, T0 - 10, T0 + 2), bob: 1.2 * ramp(f, T0 - 30, T0 - 10) * (1 - ramp(f, T0, T0 + 6))};
};
export const StopShot: React.FC<{f: number}> = ({f}) => {
  const y = r15Y(f), v = r15V(f), g = groove(f), awake = ramp(f, NOTICE, NOTICE + 5), stopK = ramp(f, BRAKE - 14, BRAKE + 26, EASE.inOut);
  const crane = ramp(f, STOP + 8, NOTICE + 16, EASE.inOut);
  // behind R15 Guy at his speed at first; the camera rises, slows down over the two parked bikes and lets him roll on
  const cy = -20.7 + 15.1 * (1 - (1 - Math.min(1, (f - STOP) / 98)) ** 1.8);
  const late = ramp(f, STOP + 32, STOP + 96, EASE.inOut), pan = ramp(f, STOP + 4, STOP + 82, EASE.inOut);
  const cam = camAt({x: mix(-0.6, -1.6, late), y: cy, h: mix(2.35, 3.25, crane), f: mix(2350, 2050, crane), hy: mix(520, 440, crane), dx: mix(-88, 95, pan)});
  const x = mix(0.8, 0.35, ramp(y, 5, 12, (t) => t * t * (3 - 2 * t))), dist = y - R0;
  const drum = 1 - awake, jerk = awake * (1 - ramp(f, NOTICE + 14, NOTICE + 30));
  const r15: CrewSample = {
    x, y, heading: v > 0.02 ? deg(Math.atan(0.45 / 7)) * bump(y, 5, 7) : 0, speedKmh: v * 108, spinFront: spinOf('CHAPRII', dist), spinRear: spinOf('CHAPRII', dist), brakeLight: f >= BRAKE,
    headYaw: drum * 8 * g.hit + 34 * ramp(f, HALT - 6, HALT + 6), pitch: drum * (-3 + 17 * g.nod) - 17 * jerk, tip: drum * 9 * g.roll, press: drum * 0.7 * g.hit, shrug: drum * 0.5 * g.nod + 0.9 * jerk, feet: ramp(f, HALT - 9, HALT + 3), bob: 1.6 * stopK * (1 - ramp(f, HALT, HALT + 7)),
  };
  const {out, things, flat} = useCrew(cam, [['CAPTAIN', {...pulled('CAPTAIN', f), headYaw: -30 * ramp(f, STOP + 34, STOP + 46)}], ['PLAN', {...pulled('PLAN', f), headYaw: -26 * ramp(f, STOP + 22, STOP + 34)}], ['CHAPRII', r15]]);
  const R = out.CHAPRII, WAVE = STOP + 32, SHOUT = b.e12_c3_signal.from - 3;
  const pose = f < WAVE ? {pose: 'stop' as const} : f < SHOUT ? {pose: 'wave' as const, poseFrom: 'stop' as const, poseMix: ramp(f, WAVE, WAVE + 11)} : {pose: 'shout' as const, poseFrom: 'wave' as const, poseMix: ramp(f, SHOUT, SHOUT + 10)};
  return (
    <CityStreet cam={cam} flat={flat} things={[...things.filter((t) => t.depth > 1.6),
      stand(cam, 'officer', {...OFF, z: ROAD.kerbH}, <Officer frame={f} {...pose} mouth={officerMouth(at('earlier', f))} mood="stern" headTurn={0.25 + 0.55 * ramp(f, STOP + 40, SHOUT + 8)} lean={3 * ramp(f, SHOUT, SHOUT + 10)} />),
      stand(cam, 'palm', {...OFF, y: OFF.y - 0.01, z: ROAD.kerbH}, <g opacity={(0.55 + 0.45 * Math.sin(f * 0.55)) * (1 - ramp(f, WAVE - 5, WAVE + 1))} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round">{[-46, 0, 46].map((q) => <path key={q} d="M 0 -17 V -29" transform={`translate(${PALM[0]} ${PALM[1]}) rotate(${q})`} />)}</g>),
      ...CONES.map((c, i) => stand(cam, `cone${i}`, c, <Cone />)),
      stand(cam, 'bus', {x: 3.6, y: 82 - 0.19 * (f - STOP)}, <BusFront />)]}>
      <Equaliser f={f} x={R.unit[0]} y={R.unit[1]} s={mix(1.25, 0.6, crane)} side={-1} k={1 - awake} uid="eq-stop" />
      <Notes f={f} x={R.top[0]} y={R.top[1] - 6} s={mix(1.25, 0.6, crane)} rise={mix(300, 150, crane)} spread={mix(150, 80, crane)} k={1 - awake} />
      {f >= NOTICE ? <g opacity={ramp(f, NOTICE, NOTICE + 3) * (1 - ramp(f, NOTICE + 24, NOTICE + 32))} stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" paintOrder="stroke">
        {[-40, 0, 40].map((a) => <path key={a} d={`M 0 -${26 + 6 * awake} V -${54 + 8 * awake}`} transform={`translate(${R.top[0]} ${R.top[1] + 6}) rotate(${a})`} />)}
      </g> : null}
    </CityStreet>
  );
};
export const STOP_CUES = {brake: BRAKE, halt: Math.round(HALT), notice: NOTICE, pulled: STOP + 16};
