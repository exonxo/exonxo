import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C4, Header, Pill, Stage, T, pk, pw} from '../../../components/edu4/kit';
import {BrakeLeverCloseup, RearBrakePedalCloseup} from '../../../components/edu4/Closeups';
import {ControlledStopDemonstration, OverlapTimeline, STOP_RUN, STOP_VIEW, poseOf} from '../../../components/edu4/ControlledStopDemonstration';
import {TechniqueLabel} from '../../../components/hud/ep03/TechniqueLabel';
import {VerdictMark} from '../../../components/hud/ep03/common';
import {EASE, ramp} from '../../../lib/anim';
import {Inset} from '../../ep03b/scenes/b_insets';
import {L, PX, camPt, laneCam, mixCam, rigPt} from '../../ep03b/scenes/b_rig';
import {FrameSvg, LOOK, bt, useSF, wd} from './common';

const c09 = bt('hero', 'c09_here');
const cue = bt('hero', 'cue');
const c10 = bt('hero', 'c10_steps');
const c11 = bt('hero', 'c11_body');
const c12 = bt('hero', 'c12_together');
const rp = bt('hero', 'replay');
const w10 = (w: string) => wd('hero', 'c10_steps', w);
const w11 = (w: string) => wd('hero', 'c11_body', w);
const w12 = (w: string) => wd('hero', 'c12_together', w);
const THR = w10('THROTTLE');
const BOTH = w10('BOTH');
const CLU = w10('PULL');
export const HERO = {CUE: cue.from + 6, FREEZE: cue.from + 10, THR, BOTH, CLU, EYES: w11('EYES'), KNEES: w11('KNEES'), ARMS: w11('ARMS'), UP: w11('UPRIGHT') - 6, TL: c12.from - 6, GRAB: w12('GRAB') - 6, STOMP: w12('STOMP') - 6, GEARS: w12('WASTE') - 2, RP: rp.from - 4, RP_CUE: rp.from + 14, RP_BRAKE: rp.from + 22, RP_STOP: rp.from + 118, C10: c10.from};
/** display frame → simulation time: real time, freeze, ultra slow motion through the steps, slow replay */
const simOf = (f: number) =>
  f >= HERO.RP
    ? pw(f, [[HERO.RP, -18], [HERO.RP_CUE, -8], [HERO.RP_BRAKE, 0], [HERO.RP_STOP, STOP_RUN.stopAt], [HERO.RP_STOP + 14, STOP_RUN.stopAt + 12]])
    : pw(f, [[0, -HERO.FREEZE - 4], [HERO.FREEZE, -4], [THR - 6, -3.4], [THR + 14, 2.4], [BOTH, 3.2], [w10('PROGRESSIVELY') + 14, 6], [CLU + 4, 7], [CLU + 30, 11.5], [c11.from, 13], [c11.end + 10, 18]]);

const Wrong: React.FC<{f: number; at: number; x: number; y: number; t: string; children: React.ReactNode; g: number; rc: string}> = ({f, at, x, y, t, children, g, rc}) => (
  <g>
    <Inset cx={x} cy={y} r={128} k={pk(f, at, 9)} gauge={g} gaugeColor={C4.red}>{children}</Inset>
    <VerdictMark x={x + 118} y={y - 112} r={42} kind="bad" k={pk(f, at + 8, 9)} />
    <T x={x} y={y + 208} t={t} size={32} rc={rc} k={ramp(f, at + 4, at + 11)} />
  </g>
);

export const S5Hero: React.FC = () => {
  const f = useSF();
  // ── "These actions happen almost together… don't grab, stomp or waste time changing gears" ──
  if (f >= HERO.TL && f < HERO.RP) {
    const list = f >= HERO.GRAB - 6;
    const snap = (a: number) => ramp(f, a + 5, a + 8, (x) => x);
    return (
      <Stage roadY={1236}>
        <Header f={f} at={HERO.TL} t="ONE SMOOTH ACTION" rc="s5-one" out={HERO.GRAB - 10} />
        {!list ? <OverlapTimeline f={f} at={HERO.TL + 2} playTo={HERO.GRAB - 14} /> : (
          <g>
            <Header f={f} at={HERO.GRAB - 6} t="AVOID" rc="s5-avoid" fill={C4.red} />
            <Wrong f={f} at={HERO.GRAB} x={288} y={570} t="GRABBING THE FRONT" g={snap(HERO.GRAB)} rc="s5-w1"><BrakeLeverCloseup look={LOOK.CAPTAIN} throttle={0} reach={1} squeeze={snap(HERO.GRAB)} hot={f > HERO.GRAB + 8} dial={false} /></Wrong>
            <Wrong f={f} at={HERO.STOMP} x={792} y={570} t="STOMPING ON THE REAR" g={snap(HERO.STOMP)} rc="s5-w2"><RearBrakePedalCloseup look={LOOK.CAPTAIN} reach={1} press={1.5 * snap(HERO.STOMP)} /></Wrong>
            <Wrong f={f} at={HERO.GEARS} x={540} y={960} t="WASTING TIME ON GEARS" g={0} rc="s5-w3">
              <rect x={-52} y={-74} width={104} height={148} rx={18} fill="#1B1C1F" stroke={C4.ink} strokeWidth={4} />
              {[0, 1, 2].map((i) => { const on = Math.floor(Math.max(0, f - HERO.GEARS - 4) / 9) === i; return <T key={i} x={0} y={-26 + i * 44} t={`${3 - i}`} size={40} face="mono" fill={on ? C4.amber : '#5B5F67'} rc={`s5-g${i}`} />; })}
            </Wrong>
          </g>
        )}
      </Stage>
    );
  }

  const replay = f >= HERO.RP;
  const sim = simOf(f);
  // the camera pushes in on the rider for the body-position line
  const body = replay ? 0 : ramp(f, c10.end - 2, c11.from + 14, EASE.inOut);
  const rider = laneCam(2.2, 322, 1226);
  const cam = replay ? STOP_VIEW.cam : mixCam(STOP_VIEW.cam, rider, body);
  const off = replay ? 0 : ramp(f, c10.end - 6, c10.end + 4, EASE.in);
  const pop = (at: number) => (replay ? pk(f, HERO.RP + 3, 9) : pk(f, at, 9) * (1 - off));
  const pose = poseOf('CAPTAIN');
  const at = (p: [number, number], dive = 3) => camPt(cam, rigPt('ronin', STOP_VIEW.bx, L.laneY, PX, p, dive));
  const frozen = !replay && f >= HERO.FREEZE && f < THR - 6;
  const steps = replay ? ramp(f, HERO.RP, HERO.RP + 8) : ramp(f, c10.from - 2, c10.from + 6) * (1 - off);
  const cueOn = replay ? ramp(f, HERO.RP_CUE, HERO.RP_CUE + 3) : ramp(f, HERO.CUE, HERO.CUE + 3);
  const slow = replay ? f < HERO.RP_STOP : f >= THR - 8;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={frozen ? {filter: `saturate(${1 - 0.55 * ramp(f, HERO.FREEZE, HERO.FREEZE + 5) * (1 - ramp(f, THR - 14, THR - 6))})`} : undefined}>
        <ControlledStopDemonstration f={frozen ? HERO.FREEZE : f} sim={sim} cueOn={cueOn} view={{bx: STOP_VIEW.bx, cam}} insets={[pop(THR - 16), pop(BOTH - 2), pop(CLU - 6)]} steps={steps} />
      </AbsoluteFill>
      <FrameSvg>
        {!replay && f < c10.from ? <Pill x={540} y={322} t="CONTROLLED EMERGENCY STOP" size={42} face="head" rc="s5-title" k={ramp(f, c09.from, c09.from + 8) * (1 - ramp(f, c10.from - 6, c10.from - 1))} /> : null}
        <Pill x={540} y={frozen && f < c10.from ? 430 : 772} t={frozen && f < c10.from ? 'STOP CUE' : 'SLOW MOTION'} size={30} bg={frozen && f < c10.from ? C4.red : 'rgba(22,21,22,0.85)'} k={frozen && f < c10.from ? pk(f, HERO.FREEZE, 8) : slow && body < 0.05 && f >= THR - 8 ? 1 : 0} rc="s5-slow" />
      </FrameSvg>
      {body > 0.5 && !replay ? (
        <>
          <TechniqueLabel frame={f} at={HERO.EYES} exitAt={HERO.TL - 8} anchor={at([pose.head[0] + 8, pose.head[1]])} label={[706, 330]} text="EYES UP" kind="good" size={44} />
          <TechniqueLabel frame={f} at={HERO.KNEES} exitAt={HERO.TL - 8} anchor={at([pose.knee[0], pose.knee[1]])} label={[400, 980]} side="left" text="KNEES IN" kind="good" size={44} />
          <TechniqueLabel frame={f} at={HERO.ARMS} exitAt={HERO.TL - 8} anchor={at([pose.elbow[0], pose.elbow[1]])} label={[616, 500]} text="ARMS RELAXED" kind="good" size={36} />
          <TechniqueLabel frame={f} at={HERO.UP} exitAt={HERO.TL - 8} anchor={at([pose.hip[0], pose.hip[1] - 16])} label={[392, 610]} side="left" text="UPRIGHT" kind="good" size={44} />
        </>
      ) : null}
      {replay ? <FrameSvg><VerdictMark x={830} y={1010} r={58} kind="good" k={pk(f, HERO.RP_STOP + 3, 9)} /></FrameSvg> : null}
    </AbsoluteFill>
  );
};
