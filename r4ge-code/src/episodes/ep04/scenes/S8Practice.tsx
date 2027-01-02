import React from 'react';
import {AbsoluteFill} from 'remotion';
import {RiderFront} from '../../../components/characters';
import {ControlledStopDemonstration, PRACTICE_RUN} from '../../../components/edu4/ControlledStopDemonstration';
import {C4, Pill, pk} from '../../../components/edu4/kit';
import {VerdictMark} from '../../../components/hud/ep03/common';
import {EASE, ramp} from '../../../lib/anim';
import {L, laneCam, mixCam} from '../../ep03b/scenes/b_rig';
import {FrameSvg, LOOK, Place, bt, useSF, wd} from './common';
import {PadPair} from './PadPair';

const st = bt('practice', 'stop');
const r02 = bt('practice', 'r02_control');
const pause = bt('practice', 'pause');
const c20 = bt('practice', 'c20_yes');
const smile = bt('practice', 'smile');
const r03 = bt('practice', 'r03_engine');
const c21 = bt('practice', 'c21_next');
const fr = bt('practice', 'freeze');
export const PR = {CUE: st.from + 2, BRAKE: st.from + 10, STOP: st.from + 10 + PRACTICE_RUN.stopAt - 1, LOW: wd('practice', 'c19_practice', 'LOW'), SAFE: wd('practice', 'c19_practice', 'SAFE'), BUILD: wd('practice', 'c19_practice', 'BUILD'), TALK: r02.from - 5, YES: wd('practice', 'c20_yes', 'YES'), NEXT: wd('practice', 'c21_next', 'NEXT'), TEASE: c21.from, FREEZE: fr.from};

/** the last two-shot; also the end card's frozen backdrop */
export const PracticeTalk: React.FC<{f: number}> = ({f}) => {
  const wide = laneCam(1.24, 540, 1262);
  const cam = f < c20.from - 2 ? mixCam(laneCam(1.55, 300, 1262), wide, ramp(f, pause.from - 4, pause.from + 10, EASE.inOut)) : mixCam(laneCam(1.6, 800, 1262), wide, ramp(f, PR.YES + 8, smile.from + 2, EASE.inOut));
  const chapCam = laneCam(1.55, 300, 1262);
  const capCam = laneCam(1.6, 800, 1262);
  const view = f < smile.from ? cam : f < c21.from - 3 ? mixCam(wide, chapCam, ramp(f, smile.from + 6, r03.from + 6, EASE.inOut)) : mixCam(capCam, wide, ramp(f, PR.NEXT - 6, PR.NEXT + 10, EASE.inOut));
  const ask = ramp(f, r03.from - 2, r03.from + 8, EASE.inOut) * (1 - ramp(f, c21.from + 6, c21.from + 18, EASE.inOut));
  const nod = Math.sin(Math.PI * ramp(f, PR.YES - 2, PR.YES + 14));
  const th = ramp(f, PR.YES - 4, PR.YES + 8, EASE.inOut) * (1 - ramp(f, r03.from, r03.from + 12, EASE.inOut));
  return (
    <PadPair f={f} cam={view}
      chap={{pose: 'shrug', poseFrom: 'handsOnHips', mix: ask + ramp(f, r02.from + 4, r02.from + 14, EASE.inOut) * (1 - ramp(f, pause.from + 4, pause.from + 16, EASE.inOut)), turn: 0.4, tilt: -3, mood: f > r03.from - 6 ? 'neutral' : 'happy', emote: f > smile.from ? {kind: 'question', at: r03.from + 4, dur: r03.len + 20, side: -1, size: 1.1} : {kind: 'sparkle', at: r02.from + 6, dur: 40, side: -1, size: 1.1}}}
      cap={{pose: 'thumbsUp', poseFrom: 'crossed', mix: th, turn: -0.5 + 0.2 * th, pitch: 0.3 * nod, mood: f > PR.YES ? 'happy' : 'deadpan', emote: {kind: 'dots', at: pause.from + 2, dur: 26, side: 1, size: 1}}} />
  );
};

export const S8Practice: React.FC = () => {
  const f = useSF();
  if (f >= PR.TALK) {
    const frozen = f >= PR.FREEZE;
    return <AbsoluteFill style={frozen ? {filter: 'contrast(1.08) saturate(0.85)'} : undefined}><PracticeTalk f={Math.min(f, PR.FREEZE)} />
      <FrameSvg>
        <Pill x={540} y={330} t="NEXT REEL" size={44} face="head" bg={C4.red} k={pk(f, c21.from + 2, 9)} rc="s8-next" />
        <Pill x={540} y={440} t="WHAT IS ENGINE BRAKING?" size={50} face="head" k={pk(f, c21.from + 8, 9)} rc="s8-engine" />
      </FrameSvg>
    </AbsoluteFill>;
  }
  const sim = f - PR.BRAKE + 1;
  const cam = laneCam(1.13, 480, 1228);
  const ik = pk(f, st.from - 2, 9);
  const good = f > PR.STOP + 4;
  return (
    <AbsoluteFill>
      <ControlledStopDemonstration f={f} sim={sim} run={PRACTICE_RUN} who="CHAPRII" cueDx={440} view={{bx: 210 - 60 * ramp(f, st.from - 40, st.from + 6, EASE.inOut), cam}} cueOn={ramp(f, PR.CUE, PR.CUE + 3)} insets={[ik, ik, ik]} steps={ramp(f, st.from - 4, st.from + 4)}
        extra={(scroll) => {
          // the Captain supervises from the side of the pad, well clear of the riding line
          const p = L.toScreen(9000 + 268, scroll, L.laneTop - 30);
          return <Place x={p.x} y={p.y} s={p.s}><RiderFront look={LOOK.CAPTAIN} frame={f} pose={good ? 'thumbsUp' : 'crossed'} poseFrom="crossed" poseMix={ramp(f, PR.STOP + 4, PR.STOP + 13, EASE.inOut)} headTurn={-0.5} mood={good ? 'happy' : 'focused'} /></Place>;
        }} />
      <FrameSvg>
        {f < st.from - 2 ? (
          <g opacity={1 - ramp(f, st.from - 8, st.from - 3)}>
            <Pill x={540} y={330} t="LOW SPEED" size={54} face="head" k={pk(f, PR.LOW - 3, 9)} rc="s8-low" />
            <Pill x={540} y={440} t="SAFE, TRAFFIC-FREE AREA" size={48} face="head" k={pk(f, PR.SAFE - 3, 9)} rc="s8-safe" />
            <Pill x={540} y={546} t="FULL GEAR + EXPERIENCED HELP" size={40} face="head" k={pk(f, PR.SAFE + 34, 9)} rc="s8-help" />
            <Pill x={540} y={648} t="CONTROL FIRST. SPEED LATER." size={42} face="head" bg={C4.good} fg={C4.ink} k={pk(f, PR.BUILD, 9)} rc="s8-build" />
          </g>
        ) : null}
        <VerdictMark x={830} y={1010} r={56} kind="good" k={pk(f, PR.STOP + 3, 9)} />
      </FrameSvg>
    </AbsoluteFill>
  );
};
