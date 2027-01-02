import React from 'react';
import {AbsoluteFill} from 'remotion';
import {RiderFront} from '../../../components/characters';
import {ABSWheelAnimation} from '../../../components/edu4/ABSWheelAnimation';
import {BrakeLeverCloseup, ClutchLeverCloseup, RearBrakePedalCloseup} from '../../../components/edu4/Closeups';
import {ControlledStopDemonstration, PRACTICE_RUN, STOP_RUN, STOP_VIEW, controls, poseOf} from '../../../components/edu4/ControlledStopDemonstration';
import {Arrow, C4, Pill, Stage, T, pk, pw} from '../../../components/edu4/kit';
import {Wheel} from '../../../components/moto/Wheel';
import {TechniqueLabel} from '../../../components/hud/ep03/TechniqueLabel';
import {VerdictMark} from '../../../components/hud/ep03/common';
import {EASE, ramp, shake} from '../../../lib/anim';
import {Inset} from '../../ep03b/scenes/b_insets';
import {L, PX, RigBike, camPt, laneCam, mixCam, rigPt} from '../../ep03b/scenes/b_rig';
import {PromiseBand, RiderPOV} from '../../short01/scenes/pov';
import {ALL, BD, FO, GRAB, HOOK, PR, ST, bt} from '../beats';
import {SCENES} from '../timeline';
import {BIKE} from '../../../components/moto';
import {BIKE_OF, FrameSvg, LOOK, Place, useSF} from './common';

/** distance to the car ahead (cm), one curve across the hook and the grab shot; it never gets hit */
const gapAt = (g: number) => 520 + 1100 * Math.exp(-g / 46);

/* 1 */
export const Hook: React.FC = () => {
  const f = useSF();
  return (
    <AbsoluteFill>
      <RiderPOV f={f} dist={f * 50} gap={gapAt(f)} brake={ramp(f, HOOK.LIGHTS, HOOK.LIGHTS + 2)} focus={0} phone={false} shakeY={2 * Math.sin(f * 1.1)} />
      <PromiseBand lines={['STOP FAST.', "DON'T CRASH.", 'THE EMERGENCY STOP, STEP BY STEP']} k={1 + 0.03 * Math.sin(Math.PI * ramp(f, 0, 6))} />
    </AbsoluteFill>
  );
};

/** the front wheel turns with the road, then stops turning while the road keeps sliding under it */
const LockedWheel: React.FC<{f: number}> = ({f}) => {
  const lockAt = GRAB.LOCK - 2;
  const spin = (Math.min(f, lockAt) * 22 * 180) / (Math.PI * 30.5 * 9.6);
  const locked = f >= lockAt;
  const j = locked ? 3 * Math.sin(f * 2.4) : 0;
  const slide = Math.max(0, f - lockAt) * 22;
  return (
    <g>
      {locked ? <rect x={Math.max(-20, 540 - slide)} y={1188} width={Math.min(560, slide)} height={22} fill="#0C0D0F" /> : null}
      <g transform={`translate(${540 + j} ${1190 - 30.5 * 9.6}) scale(9.6)`}><Wheel cx={0} cy={0} r={30.5} rimR={21.6} style="split5" spin={spin} tread="dual" rimColor="#4A4E55" spokeColor="#6A6E76" discR={15} discColor={locked ? '#FF8D81' : '#B9BEC5'} caliperAngle={-34} caliperColor={C4.red} /></g>
      {locked ? <g stroke={C4.ink} strokeWidth={9} strokeLinecap="round" opacity={0.65}>{[0, 1, 2].map((i) => <path key={i} d={`M ${180 - i * 26} ${1160 - i * 44} h ${-70 - 12 * Math.sin(f * 1.7 + i)}`} />)}</g> : null}
      <Pill x={540} y={530} t={locked ? 'WHEEL STOPS. BIKE SLIDES.' : 'WHEEL TURNING'} size={46} bg={locked ? C4.red : C4.good} fg={locked ? '#FFFFFF' : C4.ink} rc="gr-5" />
    </g>
  );
};

/** schematic: the R15 tips a little over its front wheel, then the camera moves in on the rider's arms */
const Pitch: React.FC<{f: number}> = ({f}) => {
  const body = f >= GRAB.BODY;
  const s = 3.5;
  const road = 1190;
  const wb = BIKE.r15.wheelbase;
  const x = 540 - (wb * s) / 2;
  const deg = 8 * ramp(f, GRAB.LIFT - 2, GRAB.LIFT + 9, EASE.out) + 0.35 * Math.sin(f * 0.9) * ramp(f, GRAB.LIFT + 9, GRAB.LIFT + 14);
  const load = Math.max(0.25 * ramp(f, GRAB.REAR, GRAB.REAR + 10), ramp(f, GRAB.THROWN - 3, GRAB.THROWN + 7, EASE.out));
  const z = 1 + 0.42 * ramp(f, GRAB.BODY - 1, GRAB.BODY + 9, EASE.inOut);
  const lift = wb * s * Math.sin((deg * Math.PI) / 180);
  return (
    <Stage roadY={road}>
      <defs><clipPath id="s2-pitch"><rect x={0} y={470} width={1080} height={road - 470 + 8} /></clipPath></defs>
      <g clipPath="url(#s2-pitch)">
        <g transform={`translate(640 ${road}) scale(${z.toFixed(3)}) translate(-640 ${-road})`}>
          {!body && deg > 1 ? <g opacity={ramp(f, GRAB.LIFT + 3, GRAB.LIFT + 9)}><rect x={x - 70} y={road - lift} width={140} height={lift} fill={C4.red} opacity={0.28} /></g> : null}
          <g transform={`rotate(${deg.toFixed(2)} ${x + wb * s} ${road})`}>
            <Place x={x} y={road} s={s}><RigBike variant="r15" livery={BIKE_OF.CHAPRII.livery} look={LOOK.CHAPRII} frame={f} distCm={0} dive={5 * ramp(f, GRAB.REAR, GRAB.REAR + 8, EASE.out)} load={load} brake pose={poseOf('CHAPRII')} headTilt={9 * load} shadow={false} /></Place>
          </g>
        </g>
      </g>
      {!body ? <Arrow a={[x - 96, road - 40]} b={[x - 96, road - 190]} w={18} color={C4.red} k={ramp(f, GRAB.LIFT + 2, GRAB.LIFT + 12)} /> : <Arrow a={[330, 560]} b={[600, 560]} w={22} color={C4.red} k={ramp(f, GRAB.THROWN - 2, GRAB.THROWN + 8)} />}
      <T x={540} y={330} t={body ? 'ON ANY BIKE' : 'EVEN WITH ABS'} size={84} face="head" maxW={936} rc="gr-6" />
      <T x={540} y={426} t={body ? 'WEIGHT ON YOUR ARMS' : 'REAR WHEEL CAN LIFT'} size={84} face="head" maxW={936} fill={C4.red} k={body ? ramp(f, GRAB.THROWN, GRAB.THROWN + 7, EASE.out) : ramp(f, GRAB.LIFT, GRAB.LIFT + 7, EASE.out)} rc="gr-7" />
      <T x={1008} y={492} t="ILLUSTRATION" size={24} fill={C4.muted} anchor="end" rc="gr-8" />
    </Stage>
  );
};

/* 2 */
export const Grab: React.FC = () => {
  const f = useSF();
  const snap = ramp(f, GRAB.SNAP, GRAB.SNAP + 3);
  if (f >= GRAB.REAR) return <Pitch f={f} />;
  if (f >= GRAB.WHEEL) {
    return (
      <Stage roadY={1190} scroll={f * 22}>
        <LockedWheel f={f} />
        <T x={540} y={330} t="NO ABS?" size={84} face="head" maxW={936} rc="gr-3" />
        <T x={540} y={426} t="FRONT WHEEL CAN LOCK" size={84} face="head" maxW={936} fill={C4.red} k={ramp(f, GRAB.LOCK, GRAB.LOCK + 7, EASE.out)} rc="gr-4" />
      </Stage>
    );
  }
  const g = SCENES.hook.dur + f;
  const s = shake(f, GRAB.SNAP + 2, 14, 8, 6);
  return (
    <AbsoluteFill>
      <RiderPOV f={f} dist={SCENES.hook.dur * 50 + f * 44} gap={gapAt(g)} brake={1} focus={0} phone={false} brakeSqueeze={snap} shakeY={s.y} />
      <FrameSvg>
        <Inset cx={540} cy={590} r={236} k={pk(f, 1, 8)} rim={C4.red} gauge={snap} gaugeColor={C4.red}><BrakeLeverCloseup look={LOOK.CHAPRII} throttle={0} reach={ramp(f, 2, GRAB.SNAP)} squeeze={snap} hot={f > GRAB.SNAP + 3} dial={false} /></Inset>
        <VerdictMark x={738} y={420} r={62} kind="bad" k={pk(f, bt('grab', 'c02_lock').from, 8)} />
        <Pill x={540} y={290} t="GRAB THE BRAKE!" size={70} face="head" bg={C4.red} k={pk(f, 3, 8)} rc="gr-1" />
      </FrameSvg>
    </AbsoluteFill>
  );
};

const Step: React.FC<{n: number; t: string; sub?: string; k: number}> = ({n, t, sub, k}) => (k <= 0.01 ? null : (
  <g opacity={Math.min(1, k)} transform={`translate(0 ${((1 - Math.min(1, k)) * -30).toFixed(1)})`}>
    <rect x={72} y={250} width={936} height={sub ? 172 : 124} rx={26} fill="rgba(22,21,22,0.94)" />
    <circle cx={140} cy={312} r={42} fill={C4.good} /><T x={140} y={331} t={`${n}`} size={54} face="head" rc="st-n" />
    <T x={206} y={336} t={t} size={68} face="head" anchor="start" maxW={770} fill="#FFFFFF" rc="st-t" />
    {sub ? <T x={206} y={396} t={sub} size={40} anchor="start" maxW={770} fill={C4.amber} rc="st-s" /> : null}
  </g>
));

/* 3: one simulation in slow motion, one big close-up per step */
const simSteps = (f: number) => pw(f, [[0, -9], [ST.THR - 4, -3.4], [ST.THR + 14, 2.2], [ST.BOTH, 2.6], [ST.SQ, 3.4], [ST.HARD, 8], [ST.HARDEND, 15], [ST.CL, 15.5], [SCENES.steps.dur, 24]]);
export const Steps: React.FC = () => {
  const f = useSF();
  const sim = simSteps(f);
  const c = controls(STOP_RUN, sim);
  const n = f < ST.BOTH - 2 ? 1 : f < ST.CL - 2 ? 2 : 3;
  const on = [ST.THR - 8, ST.BOTH - 2, ST.CL - 2][n - 1];
  const k = pk(f, on, 8);
  // the clutch is shown on its own clock here so the pull is seen while it is being said
  const pull = ramp(f, ST.CL + 2, ST.CL + 16, EASE.inOut);
  const at = (p: [number, number]) => camPt(STOP_VIEW.cam, rigPt('ronin', STOP_VIEW.bx, L.laneY, PX, p, c.m.dive));
  const pose = poseOf('CAPTAIN');
  const hand = at([pose.hand[0], pose.hand[1]]);
  return (
    <AbsoluteFill>
      <ControlledStopDemonstration stopBox={false} f={f} sim={sim} cueOn={1} />
      <FrameSvg>
        <Step n={1} t="THROTTLE OFF" k={n === 1 ? k : 0} />
        <Step n={2} t="BOTH BRAKES" sub={f >= ST.HARD - 3 ? 'THEN PRESS HARDER' : 'SQUEEZE. DON’T GRAB.'} k={n === 2 ? k : 0} />
        <Step n={3} t="CLUTCH IN" sub="WHILE STILL BRAKING" k={n === 3 ? k : 0} />
        {n === 1 ? <Inset cx={770} cy={620} r={200} k={k} anchor={hand}><BrakeLeverCloseup look={LOOK.CAPTAIN} throttle={c.throttle} reach={0} squeeze={0} /></Inset> : null}
        {n === 2 ? (
          <g>
            <Inset cx={846} cy={968} r={150} k={k} anchor={at([64, -31])} gauge={c.brake * 0.62} gaugeColor={C4.good}><RearBrakePedalCloseup look={LOOK.CAPTAIN} reach={ramp(f, ST.BOTH, ST.BOTH + 8)} press={c.brake * 0.7} /></Inset>
            <Inset cx={780} cy={606} r={164} k={pk(f, on + 3, 8)} anchor={hand} gauge={c.brake} gaugeColor={C4.good}><BrakeLeverCloseup look={LOOK.CAPTAIN} throttle={0} reach={ramp(f, ST.BOTH + 2, ST.BOTH + 10)} squeeze={c.brake} dial={false} /></Inset>
          </g>
        ) : null}
        {n === 3 ? <Inset cx={770} cy={640} r={196} k={k} anchor={hand} gauge={pull} gaugeColor="#7FB4FF"><ClutchLeverCloseup look={LOOK.CAPTAIN} reach={ramp(f, ST.CL - 2, ST.CL + 5)} pull={pull} /></Inset> : null}
      </FrameSvg>
    </AbsoluteFill>
  );
};

/* 4 */
export const Body: React.FC = () => {
  const f = useSF();
  const cam = mixCam(laneCam(1.9, 322, 1226), laneCam(2.2, 322, 1226), ramp(f, 0, SCENES.body.dur, EASE.inOut));
  const pose = poseOf('CAPTAIN');
  const at = (p: [number, number]) => camPt(cam, rigPt('ronin', STOP_VIEW.bx, L.laneY, PX, p, 3));
  return (
    <AbsoluteFill>
      <ControlledStopDemonstration stopBox={false} f={f} sim={24 + f * 0.12} view={{bx: STOP_VIEW.bx, cam}} cueOn={1} />
      <TechniqueLabel frame={f} at={BD.EYES} exitAt={999} anchor={at([pose.head[0] + 8, pose.head[1]])} label={[640, 330]} text="EYES UP" kind="good" size={52} />
      <TechniqueLabel frame={f} at={BD.KNEES} exitAt={999} anchor={at([pose.knee[0], pose.knee[1]])} label={[424, 990]} side="left" text="KNEES IN" kind="good" size={46} />
      <TechniqueLabel frame={f} at={BD.UP} exitAt={999} anchor={at([pose.hip[0], pose.hip[1] - 16])} label={[436, 610]} side="left" text="STRAIGHT" kind="good" size={46} />
    </AbsoluteFill>
  );
};

/* 5 */
export const Follow: React.FC = () => {
  const f = useSF();
  return (
    <Stage roadY={1190} scroll={f * 12}>
      <ABSWheelAnimation f={f} at={-30} sensorAt={0} lockAt={2} actAt={18} groundY={1190} />
      <Pill x={540} y={232} t="FOLLOW @r4ge.crew" size={62} face="label" bg={C4.red} k={pk(f, 2, 8)} rc="fo-1" />
      <Pill x={540} y={338} t="NEXT: WHAT ABS CAN’T DO" size={49} face="head" k={pk(f, FO.ABS, 8)} rc="fo-2" />
    </Stage>
  );
};

/* 6: the full stop in real time */
export const All: React.FC = () => {
  const f = useSF();
  const k = pk(f, 2, 8);
  return (
    <AbsoluteFill>
      <ControlledStopDemonstration stopBox={false} f={f} sim={f - ALL.BRAKE + 1} cueOn={ramp(f, ALL.BRAKE - 8, ALL.BRAKE - 5)} insets={[k, k, k]} steps={ramp(f, 0, 6)} />
      <FrameSvg>
        <Pill x={540} y={176} t="ALL TOGETHER" size={56} face="head" bg={C4.ink} k={k} rc="al-1" />
        <VerdictMark x={830} y={1010} r={62} kind="good" k={pk(f, ALL.BRAKE + STOP_RUN.stopAt - 2, 8)} />
      </FrameSvg>
    </AbsoluteFill>
  );
};

/* 7 */
export const Practice: React.FC = () => {
  const f = useSF();
  const stop = PR.BRAKE + PRACTICE_RUN.stopAt;
  const good = ramp(f, stop, stop + 9, EASE.inOut);
  return (
    <AbsoluteFill>
      <ControlledStopDemonstration stopBox={false} f={f} sim={f - PR.BRAKE + 1} run={PRACTICE_RUN} who="CHAPRII" cueDx={440} view={{bx: 170, cam: laneCam(1.13, 480, 1228)}} cueOn={ramp(f, PR.BRAKE - 8, PR.BRAKE - 5)}
        extra={(scroll) => { const p = L.toScreen(9000 + 268, scroll, L.laneTop - 30); return <Place x={p.x} y={p.y} s={p.s}><RiderFront look={LOOK.CAPTAIN} frame={f} pose="thumbsUp" poseFrom="crossed" poseMix={good} headTurn={-0.5} mood={good > 0.5 ? 'happy' : 'focused'} /></Place>; }} />
      <FrameSvg>
        {f < PR.SAVE ? (
          <g>
            <Pill x={540} y={340} t="START SLOW" size={86} face="head" k={pk(f, PR.SLOW, 8)} rc="pr-1" />
            <Pill x={540} y={480} t="EMPTY, SAFE AREA" size={62} face="head" bg={C4.good} fg={C4.ink} k={pk(f, PR.SAFE, 8)} rc="pr-2" />
          </g>
        ) : (
          <g>
            <Pill x={540} y={340} t="SAVE THIS" size={92} face="head" k={pk(f, PR.SAVE, 8)} rc="pr-3" />
            <Pill x={540} y={490} t="SEND TO A NEW RIDER" size={58} face="head" bg={C4.red} k={pk(f, PR.SEND, 8)} rc="pr-4" />
          </g>
        )}
      </FrameSvg>
    </AbsoluteFill>
  );
};
