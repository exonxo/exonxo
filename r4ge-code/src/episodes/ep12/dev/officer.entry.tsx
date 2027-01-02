import React from 'react';
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';
import {ensureFonts} from '../../../brand/fonts';
import {RiderFront} from '../../../components/characters/RiderFront';
import {Officer, type OfficerPose, type OfficerProps} from '../../../components/characters/Officer';
import {T} from '../../../components/edu4/kit';
import {R15_GUY} from '../kit/looks';

/** Check sheet of the traffic officer: faces, mouths, turns, all poses, back view, beside R15 Guy.
 *  ENTRY=src/episodes/ep12/dev/officer.entry.tsx SLIM=1 R4GE_SLOTS=2 SCALE=1 OUT=out/frames/ep12-officer node scripts/stills.mjs Dev sheet:0 */
ensureFonts();
const W = 2400, H = 3000;
const Cell: React.FC<{x: number; y: number; w: number; h: number; s: number; cy: number; label: string; bg?: string; children: React.ReactNode}> = ({x, y, w, h, s, cy, label, bg = '#C3D8EA', children}) => (
  <svg x={x} y={y} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
    <rect width={w} height={h} fill={bg} />
    {/* cy = the body height (cm) that sits in the middle of the cell */}
    <g transform={`translate(${w / 2} ${h / 2 - cy * s}) scale(${s})`}>{children}</g>
    <T x={w / 2} y={40} t={label} size={30} face="head" fill="#161516" rc={`${label}${x}${y}`} />
  </svg>
);
const POSES: OfficerPose[] = ['stand', 'shout', 'point', 'stop', 'wave', 'explain', 'count', 'hips', 'smirk'];
const MOODS: Partial<Record<OfficerPose, OfficerProps['mood']>> = {shout: 'angry', point: 'angry', stop: 'stern', explain: 'calm', count: 'calm', smirk: 'amused'};
const DX: Partial<Record<OfficerPose, number>> = {shout: -18, point: -20, stop: -9, wave: 14, explain: -10};
const TALK: Partial<Record<OfficerPose, number>> = {shout: 1, point: 0.7, explain: 0.35, count: 0.3};
const Sheet: React.FC = () => {
  const f = useCurrentFrame() + 11;
  const face = (i: number, row: number, label: string, p: Partial<OfficerProps>) => (
    <Cell key={label} x={i * 480 + 6} y={row * 520 + 6} w={468} h={508} s={10.6} cy={-160.5} label={label}><Officer frame={f} pose="stand" {...p} /></Cell>
  );
  const body = (i: number, row: number, label: string, node: React.ReactNode) => (
    <Cell key={label} x={i * 400 + 6} y={1040 + row * 640 + 6} w={388} h={628} s={2.9} cy={-94} label={label}>{node}</Cell>
  );
  return (
    <AbsoluteFill style={{background: '#F3EEE2'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {face(0, 0, 'ANGRY', {mood: 'angry', mouth: 0.15})}
        {face(1, 0, 'STERN', {mood: 'stern'})}
        {face(2, 0, 'CALM', {mood: 'calm'})}
        {face(3, 0, 'AMUSED', {mood: 'amused'})}
        {face(4, 0, 'ANGRY · MOUTH 1', {mood: 'angry', mouth: 1})}
        {face(0, 1, 'MOUTH 0', {mood: 'calm', mouth: 0})}
        {face(1, 1, 'MOUTH 0.5', {mood: 'calm', mouth: 0.5})}
        {face(2, 1, 'MOUTH 1', {mood: 'calm', mouth: 1})}
        {face(3, 1, 'TURN +0.8', {mood: 'stern', headTurn: 0.8})}
        {face(4, 1, 'TURN -0.8 · DOWN', {mood: 'calm', headTurn: -0.8, headPitch: 0.5})}
        {POSES.map((p, i) => body(i % 6, Math.floor(i / 6), p.toUpperCase(), <g transform={`translate(${DX[p] ?? 0} 0)`}><Officer frame={f} pose={p} mood={MOODS[p] ?? 'stern'} mouth={TALK[p] ?? 0} /></g>))}
        {body(3, 1, 'BACK', <Officer frame={f} pose="stand" view="back" />)}
        {body(4, 1, 'BACK · HIPS', <Officer frame={f} pose="hips" view="back" />)}
        {body(5, 1, 'WITH R15 GUY', <g transform="scale(0.8)"><g transform="translate(-48 0)"><Officer frame={f} pose="point" mood="angry" mouth={0.6} /></g><g transform="translate(54 0)"><RiderFront look={R15_GUY} frame={f} pose="idle" /></g></g>)}
      </svg>
      {/* blends: every 1/6 of the way from one pose to the next */}
      <svg x={0} y={2320} width={W} height={680} viewBox={`0 0 ${W} 680`} style={{position: 'absolute', top: 2320, left: 0}}>
        {[0, 0.2, 0.4, 0.6, 0.8, 1].map((k, i) => (
          <Cell key={k} x={i * 400 + 6} y={6} w={388} h={660} s={2.9} cy={-94} label={`BLEND ${Math.round(k * 100)}`} bg="#E3D9C4"><g transform="translate(-16 0)"><Officer frame={f} poseFrom="shout" pose="explain" poseMix={k} moodFrom="angry" mood="calm" moodMix={k} mouth={0.3} /></g></Cell>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
/** Waist-up close-ups of the poses, to judge hands and cloth. */
const Close: React.FC = () => {
  const f = useCurrentFrame() + 11;
  return (
    <AbsoluteFill style={{background: '#F3EEE2'}}>
      <svg width={W} height={2010} viewBox={`0 0 ${W} 2010`}>
        {[...POSES, 'back' as const].map((p, i) => (
          <Cell key={p} x={(i % 5) * 480 + 6} y={Math.floor(i / 5) * 1000 + 6} w={468} h={988} s={i === 9 ? 7 : 6.2} cy={-134} label={p.toUpperCase()}>
            {p === 'back' ? <Officer frame={f} pose="stand" view="back" /> : <g transform={`translate(${(DX[p] ?? 0) * 1.2} 0)`}><Officer frame={f} pose={p} mood={MOODS[p] ?? 'stern'} mouth={TALK[p] ?? 0} /></g>}
          </Cell>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
/** Blends that cross the body: eight steps each, to catch a hand that pops. */
const PAIRS: [OfficerPose, OfficerPose][] = [['stand', 'stop'], ['explain', 'smirk'], ['explain', 'count'], ['point', 'count'], ['stand', 'hips']];
const Blends: React.FC = () => {
  const f = useCurrentFrame() + 11;
  return (
    <AbsoluteFill style={{background: '#F3EEE2'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {PAIRS.map(([a, b], r) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <Cell key={`${a}${i}`} x={i * 300 + 4} y={r * 600 + 4} w={292} h={592} s={3} cy={-128} label={i === 0 ? a.toUpperCase() : i === 7 ? b.toUpperCase() : ' '}><Officer frame={f + i} poseFrom={a} pose={b} poseMix={i / 7} mood="calm" /></Cell>
        )))}
      </svg>
    </AbsoluteFill>
  );
};
const Dev: React.FC = () => (useCurrentFrame() >= 250 ? <Blends /> : useCurrentFrame() >= 200 ? <Close /> : <Sheet />);
registerRoot(() => <Composition id="Dev" component={Dev} durationInFrames={300} fps={30} width={W} height={H} />);
