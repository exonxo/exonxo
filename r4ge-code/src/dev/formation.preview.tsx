import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS, FONTS} from '../brand/tokens';
import {EASE, ramp} from '../lib/anim';
import {
  DEFAULT_RIDERS,
  fitCamera,
  FORMATION,
  FormationDiagram,
  formationLayout,
  FormationMini,
  lerpCam,
  MiniState,
} from '../components/formation';

/** Dev previews owned by the "formation" workstream (ep01 v2). Registered in Root as "dev-formation-<id>". */

const NOTE = 'NOT TO SCALE · 2 s @ 60 km/h ≈ 33 m';

/** Guide overlay: the episode's caption band (y 1170-1345) + Instagram UI, to check label placement. */
const SafeGuides: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1170, height: 175, background: 'rgba(255,59,42,0.16)', borderTop: '2px dashed rgba(255,59,42,0.7)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 420, background: 'rgba(0,0,0,0.25)'}} />
    <div style={{position: 'absolute', right: 0, top: 0, bottom: 0, width: 160, background: 'rgba(0,0,0,0.18)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 250, background: 'rgba(0,0,0,0.18)'}} />
  </AbsoluteFill>
);

/** 1. Staggered: thirds, numbers, 1s / 2s dimensions, then the roadside-marker count (0.0 / 1.0 / 2.0). */
const StaggerTiming: React.FC = () => {
  const f = useCurrentFrame();
  const crossAt = 200;
  return (
    <AbsoluteFill>
      <FormationDiagram
        frame={f}
        thirds={ramp(f, 6, 24) * (1 - ramp(f, 120, 140))}
        numbers={ramp(f, 10, 28)}
        offsetDim={ramp(f, 30, 66)}
        sameTrackDim={ramp(f, 70, 106)}
        note={NOTE}
        noteProgress={ramp(f, 90, 110)}
        timing={{crossAt, progress: ramp(f, 130, 150)}}
      />
      <SafeGuides />
    </AbsoluteFill>
  );
};

/** 2. Staggered -> single file (drop back first, then line up), camera pulls out, then extra gap. */
const MorphSingle: React.FC = () => {
  const f = useCurrentFrame();
  const single = ramp(f, 40, 160, (x) => x);
  const extra = ramp(f, 190, 240, EASE.inOut);
  const base = {riders: DEFAULT_RIDERS, secondPx: FORMATION.secondPx, leaderY: FORMATION.leaderY, bikeScale: FORMATION.bikeScale, extraSec: 1, sideBySide: 0, pair: [3, 2] as [number, number], curve: 0, fracLeader: FORMATION.fracLeaderTrack, fracOffset: FORMATION.fracOffsetTrack, fracSingle: FORMATION.fracSingle};
  const target = fitCamera(formationLayout({...base, single: 1, extra: 0}), 1250);
  const cam = lerpCam({...target, s: 1}, target, EASE.inOut(ramp(f, 60, 170)));
  const dimsOn = ramp(f, 165, 185);
  return (
    <AbsoluteFill>
      <FormationDiagram
        frame={f}
        single={single}
        extra={extra}
        camera={cam}
        numbers={1}
        offsetDim={1 - ramp(f, 20, 34)}
        sameTrackDim={1 - ramp(f, 20, 34)}
        dims={[
          {a: 0, b: 1, label: extra > 0.5 ? '3s' : '2s+', sub: extra > 0.5 ? 'MORE WHEN NEEDED' : undefined, progress: dimsOn, kind: 'side'},
          {a: 1, b: 2, label: extra > 0.5 ? '3s' : '2s+', progress: dimsOn, kind: 'side'},
        ]}
        note={NOTE}
      />
      <SafeGuides />
    </AbsoluteFill>
  );
};

/** 3. Bad example: the Bro rides up alongside rider 3 (two abreast in one lane), red X, then drops back. */
const SideBySide: React.FC = () => {
  const f = useCurrentFrame();
  const sbs = ramp(f, 30, 80, EASE.inOut) * (1 - ramp(f, 140, 190, EASE.inOut));
  return (
    <AbsoluteFill>
      <FormationDiagram frame={f} numbers={1} sideBySide={sbs} brake={[undefined, undefined, undefined, f >= 140 && f < 180]} sameTrackDim={ramp(f, 200, 230)} />
      <SafeGuides />
    </AbsoluteFill>
  );
};

/** 4. Bend: single file on a curve with 2 s gaps (bends keep camera s = 1; tighter secondPx). */
const Bend: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <FormationDiagram
        frame={f}
        curve={0.55}
        secondPx={190}
        leaderY={330}
        single={1}
        numbers={1}
        dims={[
          {a: 0, b: 1, label: '2s+', progress: ramp(f, 20, 50), kind: 'side'},
          {a: 1, b: 2, label: '2s+', progress: ramp(f, 35, 65), kind: 'side'},
        ]}
        note={NOTE}
        noteProgress={ramp(f, 50, 70)}
      />
      <SafeGuides />
    </AbsoluteFill>
  );
};

/** 5. FormationMini cycling all four states, plus the four settled states side by side. */
const Mini: React.FC = () => {
  const f = useCurrentFrame();
  const seq: {at: number; state: MiniState}[] = [
    {at: 0, state: 'staggered'},
    {at: 50, state: 'single'},
    {at: 130, state: 'slowing'},
    {at: 180, state: 'stopped'},
    {at: 240, state: 'staggered'},
  ];
  const statics: MiniState[] = ['staggered', 'single', 'slowing', 'stopped'];
  return (
    <AbsoluteFill style={{background: '#1F2226'}}>
      <div style={{position: 'absolute', left: 520, top: 330, width: 380, fontFamily: FONTS.body, fontWeight: 800, fontSize: 34, color: COLORS.white, lineHeight: 1.2}}>
        (hand-signal demo sits here)
      </div>
      <FormationMini frame={f} sequence={seq} x={90} y={290} scale={1.25} enter={ramp(f, 0, 14)} />
      {statics.map((s, i) => (
        <FormationMini key={s} frame={f} state={s} x={90 + i * 205} y={860} scale={0.62} />
      ))}
      <SafeGuides />
    </AbsoluteFill>
  );
};

export const previews: {id: string; component: React.FC; durationInFrames: number}[] = [
  {id: 'stagger-timing', component: StaggerTiming, durationInFrames: 300},
  {id: 'morph-single', component: MorphSingle, durationInFrames: 280},
  {id: 'side-by-side', component: SideBySide, durationInFrames: 260},
  {id: 'bend-single', component: Bend, durationInFrames: 150},
  {id: 'mini', component: Mini, durationInFrames: 320},
];
