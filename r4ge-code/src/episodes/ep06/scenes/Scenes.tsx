import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Emote} from '../../../components/characters/v3/Emote';
import {GripBar, HandlebarTop, MistakeTags, Stamp, StepTag, StepTicks, StepTiles, TopBend, VIEW_TURN, followView, laneShiftOf, overTheLine, trackView} from '../../../components/corner/diagram';
import {RUN_LATIF_BAD, RUN_LATIF_GOOD, sampleRun, type RunDef} from '../../../components/corner/motion';
import {ChaseShot, RiderViewRoad, bikePoint, cameraA, helmetPoint, lastInLaneFrame, project, type ChaseWho} from '../../../components/corner/road';
import {C4, Stage, T, pk} from '../../../components/edu4/kit';
import {ThrottleHandAnimation} from '../../../components/edu5/instruments';
import {SeriesTag} from '../../../components/hud/ep02/common';
import {Cockpit} from '../../../components/moto/cockpit';
import {EASE, ramp} from '../../../lib/anim';
import {Inset} from '../../ep03b/scenes/b_insets';
import {AGAIN, LOOK, OPEN, PRESS, ROLL, RUN_BLIND, RUN_COUNTER, RUN_LATIF_SLOW, RUN_LOOK, RUN_MID, RUN_ROLL, RUN_SEE, RUN_SLOW, SAVE, SLOW, TRACTOR_S, WHY, armsFrame, pressDemo, slowReplayFrame} from '../beats';
import {SCENES} from '../timeline';
import {DialChip, FrameSvg, LOOKS, StepHead, useSF} from './common';
import {EndCard, Pad, SideTrack} from './Own';

/** screen position of the helmet / a point on the bike in Camera A for this run frame */
const pin = (who: ChaseWho, run: RunDef, frame: number) => {
  const s = sampleRun(run, Math.min(Math.max(0, Math.round(frame)), lastInLaneFrame(run)));
  const cam = cameraA(s);
  const h = project(cam, helmetPoint(who, s));
  const g = project(cam, {x: s.x, y: s.y, z: 0});
  const elbow = project(cam, bikePoint(who, s, [34, -98, 62]));
  return {s, helmet: [h.x, h.y] as [number, number], ground: [g.x, g.y] as [number, number], elbow: [elbow.x, elbow.y] as [number, number]};
};
const Note: React.FC<{t: string; k: number; y?: number}> = ({t, k, y = 1560}) => (k <= 0.01 ? null : (
  <g opacity={Math.min(1, k)}><rect x={150} y={y - 34} width={780} height={50} rx={10} fill="rgba(13,13,13,0.78)" /><T x={540} y={y} t={t} size={26} fill="#FFFFFF" maxW={740} rc="note" /></g>
));
const Title: React.FC<{t: string; k?: number}> = ({t, k = 1}) => <T x={540} y={312} t={t} size={76} face="head" maxW={936} k={k} rc="ttl" />;

/* ---------- 1. cold open: the mistake, the title, the stamp ---------- */
export const Open: React.FC = () => {
  const f = useSF();
  const rf = Math.min(f, OPEN.FREEZE);
  const p = pin('LATIF', RUN_LATIF_BAD, rf);
  const named = f >= OPEN.EYES ? 1 : f >= OPEN.BRAKES ? 0 : -1;
  const at = named === 1 ? OPEN.EYES : OPEN.BRAKES;
  return (
    <AbsoluteFill>
      <ChaseShot who="LATIF" run={RUN_LATIF_BAD} frame={rf} projected="wide" eyeLine projectSeconds={4} reveal={ramp(f, 2, 26, EASE.out)} />
      <AbsoluteFill style={{opacity: ramp(f, OPEN.FREEZE, OPEN.FREEZE + 3) * 0.22, background: '#0D0D0D'}} />
      <AbsoluteFill style={{background: C4.red, height: 420, transform: `translateY(${(-420 * (1 - ramp(f, 0, 7, EASE.out))).toFixed(1)}px)`}}>
        <SeriesTag size={30} ink="#FFFFFF" wordmark="white" ep="EP. 06" style={{position: 'absolute', left: 72, top: 262}} />
      </AbsoluteFill>
      <FrameSvg>
        <T x={72} y={384} t="CORNERING 101" size={78} face="head" anchor="start" fill="#FFFFFF" maxW={900} k={ramp(f, 2, 9)} rc="op-t" />
        <DialChip x={868} y={520} kmh={p.s.speedKmh} gear={p.s.gear} k={pk(f, 6, 8)} />
        <MistakeTags k={[pk(f, OPEN.TAGS[0], 8), pk(f, OPEN.TAGS[1], 8), pk(f, OPEN.TAGS[2], 8)]} at={[[72, 500], [72, 600], [72, 700]]} to={[[730, 520], p.helmet, p.elbow]} pulse={named >= 0 ? {i: named, k: 0.5 + 0.5 * Math.sin((f - at) / 2.4) * (1 - ramp(f, at + 24, at + 34))} : undefined} />
        <Stamp text={'NEXT STOP:\nOTHER LANE'} color="red" k={ramp(f, OPEN.STAMP, OPEN.STAMP + 9)} y={900} x={650} size={84} maxW={700} />
        <Note t="PROJECTED PATH. SPEEDS ARE EXAMPLES, NOT ADVICE." k={ramp(f, OPEN.NOTE, OPEN.NOTE + 8)} />
      </FrameSvg>
    </AbsoluteFill>
  );
};

/* ---------- 2. why it ran wide, and the four steps ---------- */
export const Why: React.FC = () => {
  const f = useSF();
  const fix = f >= WHY.FIX;
  if (!fix) {
    const rf = Math.min(40 + f * 0.5, 96);
    const s = sampleRun(RUN_LATIF_BAD, rf);
    return (
      <Stage roadY={1340}>
        <TopBend run={RUN_LATIF_BAD} frame={rf} view={VIEW_TURN} eyeLine={f >= WHY.LOOK - 4 ? {yawDeg: s.headYaw, color: C4.red, k: ramp(f, WHY.LOOK - 4, WHY.LOOK + 6)} : undefined} barInput={f >= WHY.HANDS - 3 ? 0.15 : undefined} barColor={C4.red} path={{kind: 'projected', color: C4.red, progress: ramp(f, WHY.WRONG, WHY.WIDE + 6), seconds: 4}} />
        <Title t="EYES + HANDS = PATH" k={ramp(f, 2, 9)} />
        <StepTag x={72} y={1250} text="LOOKING AT THE OUTSIDE" k={pk(f, WHY.LOOK, 8) * (1 - ramp(f, WHY.WRONG - 8, WHY.WRONG))} id="w1" />
        <StepTag x={72} y={1250} text="GET THEM WRONG: IT RUNS WIDE" k={pk(f, WHY.WIDE, 8)} id="w2" />
      </Stage>
    );
  }
  const g = f - WHY.FIX;
  const rf = Math.min(70 + g * 1.1, 250);
  const s = sampleRun(RUN_LATIF_GOOD, rf);
  return (
    <Stage roadY={1340}>
      <TopBend run={RUN_LATIF_GOOD} frame={rf} view={VIEW_TURN} clip={{top: 520, bottom: 1330}} eyeLine={{yawDeg: s.headYaw, color: C4.good}} barInput={s.press} path={{kind: 'ideal', color: C4.good, progress: ramp(g, 0, 20)}} />
      <StepTiles active={0} done={WHY.STEP.filter((w) => f >= w + 10).length} drop={WHY.STEP.map((w) => pk(f, w - 2, 8))} y={300} />
    </Stage>
  );
};

/* ---------- 3. SLOW ---------- */
export const Slow: React.FC = () => {
  const f = useSF();
  if (f < SLOW.GRIP - 4) return <SideTrack f={f} />;
  if (f < SLOW.UPRIGHT) {
    const lean = 0.6 * ramp(f, SLOW.LEAN - 4, SLOW.LEAN + 22, EASE.inOut);
    return (
      <Stage roadY={1340}>
        <Title t="WHY BEFORE THE BEND?" k={ramp(f, SLOW.GRIP - 4, SLOW.GRIP + 4)} />
        <T x={540} y={420} t="YOUR TYRES HAVE LIMITED GRIP" size={44} maxW={936} k={ramp(f, SLOW.LIMITED - 4, SLOW.LIMITED + 5)} rc="sl-lim" />
        <GripBar lean={lean} y={760} k={ramp(f, SLOW.LIMITED - 6, SLOW.LIMITED + 4)} />
        <T x={540} y={1150} t="WHAT'S LEFT IS ALL YOU HAVE FOR BRAKING" size={40} fill={C4.red} maxW={936} k={ramp(f, SLOW.LEFT, SLOW.LEFT + 8)} rc="sl-left" />
        <T x={540} y={1240} t="A PICTURE, NOT A MEASUREMENT" size={26} fill="#6B6B6B" k={ramp(f, SLOW.LIMITED, SLOW.LIMITED + 8)} rc="sl-pic" />
      </Stage>
    );
  }
  const rf = slowReplayFrame(f);
  const p = pin('CAPTAIN', RUN_SLOW, rf);
  return (
    <AbsoluteFill>
      <ChaseShot who="CAPTAIN" run={RUN_SLOW} frame={rf} projected="lane" />
      <FrameSvg>
        <StepHead n={1} t="SLOW" sub="BRAKE WHILE THE BIKE IS UPRIGHT" k={1} />
        <DialChip x={868} y={520} kmh={p.s.speedKmh} gear={p.s.gear} />
        <StepTag x={72} y={640} text={p.s.brakeLight ? 'BRAKES ON: UPRIGHT' : 'BRAKES OFF: NOW LEAN'} color="green" k={1} to={p.ground} id="sl-up" />
      </FrameSvg>
    </AbsoluteFill>
  );
};

/* ---------- 4. LOOK ---------- */
export const Look: React.FC = () => {
  const f = useSF();
  if (f < LOOK.VIEW) {
    const p = pin('CAPTAIN', RUN_LOOK, f);
    return (
      <AbsoluteFill>
        <ChaseShot who="CAPTAIN" run={RUN_LOOK} frame={f} eyeLine={f >= LOOK.TURN} reveal={ramp(f, LOOK.TURN, LOOK.TURN + 14)} />
        <FrameSvg>
          <StepHead n={2} t="LOOK" sub="TURN YOUR HEAD. LOOK THROUGH THE BEND." k={pk(f, 4, 8)} />
          <StepTag x={72} y={560} text="HEAD FIRST, THEN THE BIKE" color="green" k={pk(f, LOOK.TURN + 4, 8)} to={p.helmet} id="lk-h" />
        </FrameSvg>
      </AbsoluteFill>
    );
  }
  if (f < LOOK.SEE) {
    const s = sampleRun(RUN_LOOK, f);
    return (
      <AbsoluteFill>
        <RiderViewRoad run={RUN_LOOK} frame={f} />
        <FrameSvg>
          <g transform={`rotate(${(-s.lean * 0.5).toFixed(2)} 540 1500)`}><Cockpit bike="ronin" speed={s.speedKmh} gear={s.gear} rpm={s.rpm} frame={f} steer={-s.bar} /></g>
          <StepHead n={2} t="LOOK" sub="TO WHERE YOU WANT TO GO" k={1} />
        </FrameSvg>
      </AbsoluteFill>
    );
  }
  const g = f - LOOK.SEE;
  const s = sampleRun(RUN_SEE, g);
  return (
    <Stage roadY={1340}>
      <TopBend run={RUN_SEE} frame={g} view={trackView(s, 19, 17, 6)} sight={{progress: ramp(g, 4, 24)}} stopBracket={f >= LOOK.STOP - 6 ? Math.max(1.5, (s.speedKmh / 3.6) ** 2 / (2 * 5) + 1.5) : undefined} tractor={{s: TRACTOR_S, show: 1}} />
      <Title t="CAN'T SEE? STAY SLOW." k={ramp(g, 0, 8)} />
      <StepTag x={72} y={1250} text="STOP IN THE ROAD YOU CAN SEE" color="green" k={pk(f, LOOK.STOP - 4, 8)} id="lk-s" />
    </Stage>
  );
};

/* ---------- 5. PRESS ---------- */
export const Press: React.FC = () => {
  const f = useSF();
  if (f < PRESS.LATIF) {
    const d = pressDemo(f);
    return (
      <Stage roadY={1340}>
        <HandlebarTop press={d.press} bar={d.bar} lean={d.lean} curve={d.curve} labels scale={1} clip={{top: 415, bottom: 1330}} />
        <FrameHead n={3} t="PRESS" sub={f < PRESS.RIGHT - 6 ? 'PUSH THE LEFT GRIP: LEAN LEFT' : 'PUSH THE RIGHT GRIP: LEAN RIGHT'} k={pk(f, 4, 8)} />
      </Stage>
    );
  }
  if (f < PRESS.SPLIT) {
    const g = f - PRESS.LATIF;
    const p = pin('LATIF', RUN_LATIF_SLOW, g);
    return (
      <AbsoluteFill>
        <ChaseShot who="LATIF" run={RUN_LATIF_SLOW} frame={g} />
        <FrameSvg><Emote kind="question" frame={g} at={8} dur={PRESS.SPLIT - PRESS.LATIF - 12} x={p.helmet[0] + 40} y={p.helmet[1] - 70} size={4} /></FrameSvg>
      </AbsoluteFill>
    );
  }
  if (f < PRESS.ARMS) {
    const g = f - PRESS.SPLIT;
    const s = sampleRun(RUN_COUNTER, g);
    return (
      <AbsoluteFill>
        <ChaseShot who="CAPTAIN" run={RUN_COUNTER} frame={g} projected="lane" />
        <FrameSvg>
          <rect x={0} y={0} width={1080} height={860} fill={C4.paper} /><rect x={0} y={860} width={1080} height={10} fill={C4.ink} />
          <HandlebarTop press={s.press} bar={s.bar} lean={s.lean} curve={s.curvature} labels scale={0.6} y={-500} clip={{top: 340, bottom: 860}} id="hb2" />
          <rect x={0} y={0} width={1080} height={340} fill={C4.paper} />
          <T x={72} y={316} t="COUNTERSTEERING" size={70} face="head" anchor="start" maxW={936} fill={C4.red} k={ramp(f, PRESS.NAME - 2, PRESS.NAME + 6)} rc="pr-name" />
          <T x={72} y={316} t="SAME MOMENT, TWO VIEWS" size={40} anchor="start" k={ramp(f, PRESS.SPLIT, PRESS.SPLIT + 6) * (1 - ramp(f, PRESS.NAME - 6, PRESS.NAME - 2))} rc="pr-same" />
        </FrameSvg>
      </AbsoluteFill>
    );
  }
  const rf = armsFrame(f);
  const p = pin('CAPTAIN', RUN_COUNTER, rf);
  return (
    <AbsoluteFill>
      <ChaseShot who="CAPTAIN" run={RUN_COUNTER} frame={rf} projected="lane" />
      <FrameSvg>
        <StepHead n={3} t="PRESS" sub="ARMS RELAXED. LET THE BIKE LEAN." k={1} />
        <StepTag x={1008} y={640} anchor="end" text="ELBOWS BENT" color="green" k={pk(f, PRESS.RELAXED, 8)} to={p.elbow} id="pr-el" />
      </FrameSvg>
    </AbsoluteFill>
  );
};
const FrameHead = StepHead;

/* ---------- 6. ROLL ---------- */
export const Roll: React.FC = () => {
  const f = useSF();
  const blind = f >= ROLL.BLIND;
  const run = blind ? RUN_BLIND : RUN_ROLL;
  const rf = blind ? f - ROLL.BLIND : f;
  const p = pin('CAPTAIN', run, rf);
  const exit = f >= ROLL.EXIT;
  return (
    <AbsoluteFill>
      <ChaseShot who="CAPTAIN" run={run} frame={rf} projected="lane" />
      <FrameSvg>
        <StepHead n={4} t="ROLL" sub={!blind ? 'EASE IT ON. JUST ENOUGH TO HOLD SPEED.' : exit ? 'EXIT IN VIEW: NOW ROLL ON' : 'BLIND BEND: HOLD IT STEADY'} k={pk(f, 4, 8)} tone={blind && !exit ? C4.amber : C4.good} />
        <DialChip x={868} y={520} kmh={p.s.speedKmh} gear={p.s.gear} />
        <Inset cx={250} cy={640} r={170} k={pk(f, 8, 8)} gauge={p.s.throttle / 0.45} gaugeColor={C4.good}><ThrottleHandAnimation look={LOOKS.CAPTAIN} open={p.s.throttle / 0.45} /></Inset>
        {!blind ? <StepTag x={1008} y={700} anchor="end" text="NO SUDDEN TWIST" k={pk(f, ROLL.NO1, 8)} id="rl-1" /> : null}
        {!blind ? <StepTag x={1008} y={790} anchor="end" text="NO SNAPPING IT SHUT" k={pk(f, ROLL.NO2, 8)} id="rl-2" /> : null}
      </FrameSvg>
    </AbsoluteFill>
  );
};

/* ---------- 7. too fast mid-corner; all of you in the lane ---------- */
export const Save: React.FC = () => {
  const f = useSF();
  if (f < SAVE.LANE) {
    const p = pin('CAPTAIN', RUN_MID, f);
    const sub = f < SAVE.SQUEEZE - 4 ? "DON'T GRAB THE BRAKE" : f < SAVE.UP - 4 ? 'SQUEEZE GENTLY' : 'BIKE STANDS UP: BRAKE MORE';
    return (
      <AbsoluteFill>
        <ChaseShot who="CAPTAIN" run={RUN_MID} frame={f} projected="lane" />
        <FrameSvg>
          <StepHead t="TOO FAST MID-CORNER?" sub={sub} k={pk(f, 3, 8)} tone={C4.red} />
          <DialChip x={868} y={520} kmh={p.s.speedKmh} gear={p.s.gear} />
          <GripBar variant="inset" lean={0.78 * Math.abs(p.s.lean) / 27} brake={0.62 * p.s.brake} x={72} y={470} k={pk(f, SAVE.DONT, 8)} />
        </FrameSvg>
      </AbsoluteFill>
    );
  }
  const at = 60;
  const smp = sampleRun(RUN_MID, at);
  const off = 1.25 - 1.15 * ramp(f, SAVE.HELMET + 6, SAVE.HELMET + 30, EASE.inOut);
  const ok = !overTheLine(off, smp.lean);
  return (
    <Stage roadY={1340}>
      <TopBend run={RUN_MID} frame={at} mirror view={followView(smp, 110, 1.2, laneShiftOf(true) - 0.9)} outline={{offset: off, ok}} />
      <Title t="STAY IN YOUR LANE. ALL OF YOU." k={ramp(f, SAVE.LANE, SAVE.LANE + 8)} />
      <StepTag x={72} y={1250} text={ok ? 'ALL OF YOU INSIDE' : 'HELMET OVER THE LINE'} color={ok ? 'green' : 'red'} k={pk(f, SAVE.ALL - 4, 8)} id="sv-l" />
    </Stage>
  );
};

/* ---------- 8. practice ---------- */
export const Practice: React.FC = () => <Pad f={useSF()} />;

/* ---------- 9. the same corner, the same camera ---------- */
export const Again: React.FC = () => {
  const f = useSF();
  if (f >= AGAIN.END) return <EndCard f={f - AGAIN.END} line2={AGAIN.LINE2 - AGAIN.END} handle={AGAIN.HANDLE - AGAIN.END} />;
  const p = pin('LATIF', RUN_LATIF_GOOD, f);
  return (
    <AbsoluteFill>
      <ChaseShot who="LATIF" run={RUN_LATIF_GOOD} frame={f} projected="lane" eyeLine={f >= AGAIN.LOOK} projectSeconds={4} reveal={1} />
      <FrameSvg>
        <DialChip x={868} y={330} kmh={p.s.speedKmh} gear={p.s.gear} />
        <StepTicks k={[AGAIN.SLOW, AGAIN.LOOK, AGAIN.PRESS, AGAIN.ROLL].map((a) => pk(f, a, 8))} at={[[72, 300], [72, 400], [72, 500], [72, 600]]} />
        <Stamp text={'STAYED\nIN LANE'} color="green" k={ramp(f, AGAIN.STAMP, AGAIN.STAMP + 9)} y={1080} x={600} size={96} maxW={700} tilt={-5} id="st2" />
      </FrameSvg>
    </AbsoluteFill>
  );
};
void SCENES;
