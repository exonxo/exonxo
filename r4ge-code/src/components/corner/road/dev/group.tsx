import React from 'react';
import {Composition, useCurrentFrame} from 'remotion';
import {laneCurvature, roadPoint} from '../../motion';
import {ChaseRider, GroupRoad, RoadScene, chaseCam, droneCam, leadCam, lookAt, riderAnchors, sideCam} from '..';
import type {ChaseSample, ChaseWho, RoadCam} from '..';

/** check shots for the Ep07 group kit: `Six` (one rider close, 4 angles), `Line` (six bikes from every camera) */
export const ORDER: ChaseWho[] = ['CAPTAIN', 'LATIF', 'CREATOR', 'CHAPRII', 'HUNTER', 'PLAN'];
const KMH = 40;
export const at = (s: number, extra: Partial<ChaseSample> = {}): ChaseSample => {
  const p = roadPoint(s), v = KMH / 3.6;
  const k = laneCurvature(s);
  const spin = ((s / 0.32) * 180) / Math.PI;
  return {...p, lean: (Math.atan((v * v * k) / 9.81) * 180) / Math.PI, headYaw: (k / 0.025) * 18, bar: k * 80, stiff: 0.1, press: 0, spinFront: spin, spinRear: spin, speedKmh: KMH, ...extra};
};
const ANGLES: [string, number, number, number][] = [['front34', 150, 1.5, 0], ['side', 90, 1.1, 0], ['rear34', 32, 1.7, 0], ['front', 180, 1.3, 0], ['side right', -90, 1.1, 0], ['front34 right', -145, 1.6, 0], ['high front', 160, 3.2, 0], ['rear', 0, 1.7, 0]];
/** frame = rider * 10 + angle */
const Six: React.FC<{time?: 'day' | 'sunset'; lean?: number}> = ({time, lean = 0}) => {
  const f = useCurrentFrame();
  const who = ORDER[Math.floor(f / 10) % 6], [, yaw, h] = ANGLES[f % 10] ?? ANGLES[0];
  const s = at(20, {lean, brakeLight: Math.abs(yaw) < 90});
  // stand on a circle round the bike; yaw 0 = behind, 90 = looking from its right side... seen turning left
  const a = (yaw * Math.PI) / 180, d = 4.6;
  const cam: RoadCam = lookAt({x: s.x + Math.sin(a) * d, y: s.y - Math.cos(a) * d}, h, {x: s.x, y: s.y, z: 0.85}, 1700, yaw);
  return <GroupRoad cam={cam} riders={[{who, sample: s}]} time={time} sunBearing={yaw + 14} />;
};
type LineProps = {view: 'chase' | 'lead' | 'side' | 'sideLeft' | 'drone'; time?: 'day' | 'sunset'; anchors?: boolean; start?: number; gap?: number; n?: number; sun?: number; rate?: number; far?: number; /** camera options */ o?: Record<string, number>};
const Line: React.FC<LineProps> = ({view, time, anchors, start = 100, gap = 18, n = 6, sun, rate = 1, far = 7.15, o}) => {
  const f = useCurrentFrame() * rate;
  const lead = start + (f * KMH) / 3.6 / 30;
  const riders = ORDER.slice(0, n).map((who, i) => ({who, sample: at(lead - i * gap)}));
  const tail = lead - (n - 1) * gap;
  const cam = view === 'chase' ? chaseCam(tail, o) : view === 'lead' ? leadCam(lead, o) : view === 'side' ? sideCam(lead - gap, {distance: far}) : view === 'sideLeft' ? sideCam(lead - gap, {from: 'left', distance: 4.4, ahead: 3}) : droneCam((lead + tail) / 2, o);
  return (
    <GroupRoad cam={cam} riders={riders} time={time} sunBearing={sun ?? cam.yaw}>
      {anchors ? riders.map(({who, sample}) => { const a = riderAnchors(who, sample, cam); return a.helmetTop.visible ? <g key={who}>{(['helmetTop', 'bikeCentre', 'frontWheel', 'rearWheel'] as const).map((k, i) => <circle key={k} cx={a[k].x} cy={a[k].y} r={6} fill={['#FF3B2A', '#FFF', '#0F0', '#0AF'][i]} stroke="#000" />)}</g> : null; }) : null}
    </GroupRoad>
  );
};
/** the older ChaseRider component with every rider (frame = rider) */
const Old: React.FC = () => { const f = useCurrentFrame(), s = at(20), cam = chaseCam(20, {back: 6}); return <RoadScene cam={cam}><ChaseRider who={ORDER[f % 6]} sample={s} cam={f > 5 ? leadCam(20, {ahead: 6}) : cam} /></RoadScene>; };
const C = {width: 1080, height: 1920, fps: 30, durationInFrames: 300};
export const GroupDev: React.FC = () => (
  <>
    <Composition id="Six" component={Six} defaultProps={{}} {...C} />
    <Composition id="SixSun" component={Six} defaultProps={{time: 'sunset' as const}} {...C} />
    <Composition id="SixLean" component={Six} defaultProps={{lean: 18}} {...C} />
    <Composition id="Old" component={Old} defaultProps={{}} {...C} />
    <Composition id="Line" component={Line} defaultProps={{view: 'chase'} as LineProps} {...C} />
  </>
);
