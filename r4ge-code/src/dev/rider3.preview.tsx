import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS} from '../brand/tokens';
import {CAPTAIN, CREATOR, NOMAD, PLAN, RiderLook} from '../components/characters/looks';
import {MotoRider} from '../components/moto/Motorcycle';
import {BikePose, BikeVariant} from '../components/moto/geometry';
import {POSE_HEAD_TILT, blendPose, bumpAbsorb, canStand, dabReach, footDab, seatedRelaxed, seatedStiff, standing, standingLocked} from '../components/moto/poses';
import {MotoRiderAbsorb} from '../components/characters/ep03/AbsorbRider';
import {ArmPose, RiderFront, clapContact} from '../components/characters/RiderFront';
import {TrainingCone} from '../components/characters/ep03/TrainingCone';
import {RiderRear, SignalPose} from '../components/signals/RiderRear';
import {MotoTopDown} from '../components/moto/MotoTopDown';

const BG = '#C7D3DF';
const GROUND = '#B9A58A';
const OK = '#35D07F';
const BAD = '#FF3B2A';

const Stage: React.FC<{children: React.ReactNode; bg?: string}> = ({children, bg = BG}) => (
  <AbsoluteFill style={{background: bg}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      {children}
    </svg>
  </AbsoluteFill>
);

const Label: React.FC<{x: number; y: number; text: string; color?: string; size?: number}> = ({x, y, text, color = COLORS.ink, size = 26}) => (
  <text x={x} y={y} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={700} fontSize={size} fill={color}>
    {text}
  </text>
);

type Rider = {v: BikeVariant; look: RiderLook; livery?: string};
const RIDERS: Record<string, Rider> = {
  himalayan: {v: 'himalayan', look: CREATOR, livery: 'hanle-black'},
  xpulse210: {v: 'xpulse210', look: NOMAD},
  ronin: {v: 'ronin', look: CAPTAIN},
  classic: {v: 'classic', look: PLAN, livery: 'halcyon-green'},
};

type Cell = {name: string; ok: boolean; pose: BikePose; tilt: number};
const cellsFor = (v: BikeVariant): Cell[] => {
  const c: Cell[] = [
    {name: 'SEATED RELAXED', ok: true, pose: seatedRelaxed(v), tilt: POSE_HEAD_TILT.seatedRelaxed},
    {name: 'SEATED STIFF', ok: false, pose: seatedStiff(v), tilt: POSE_HEAD_TILT.seatedStiff},
  ];
  if (canStand(v)) {
    c.push({name: 'STANDING', ok: true, pose: standing(v), tilt: POSE_HEAD_TILT.standing});
    c.push({name: 'STANDING LOCKED', ok: false, pose: standingLocked(v), tilt: POSE_HEAD_TILT.standingLocked});
  }
  return c;
};

/** 2×2 sheet for one bike: ✓ relaxed / ✗ stiff / ✓ standing / ✗ locked. */
const BikeSheet: React.FC<{r: Rider; scale?: number}> = ({r, scale = 2}) => {
  const frame = useCurrentFrame();
  const cells = cellsFor(r.v);
  return (
    <Stage>
      <Label x={540} y={120} text={`${r.v.toUpperCase()}${canStand(r.v) ? '' : ' (no standing pose)'}`} size={34} />
      {cells.map((c, i) => {
        const x = 40 + (i % 2) * 520;
        const y = 760 + Math.floor(i / 2) * 820;
        return (
          <g key={c.name}>
            <rect x={x - 30} y={y} width={540} height={14} fill={GROUND} />
            <g transform={`translate(${x + 50} ${y}) scale(${scale})`}>
              <MotoRider variant={r.v} look={r.look} livery={r.livery} frame={frame} pose={c.pose} headTilt={c.tilt} />
            </g>
            <Label x={x + 240} y={y + 70} text={`${c.ok ? '✓' : '✗'} ${c.name}`} color={c.ok ? '#1E8A50' : BAD} />
          </g>
        );
      })}
    </Stage>
  );
};

/** Everything at once: one row per bike. */
const Overview: React.FC = () => {
  const frame = useCurrentFrame();
  const s = 1.05;
  return (
    <Stage>
      {Object.values(RIDERS).map((r, row) => {
        const y = 330 + row * 440;
        return (
          <g key={r.v}>
            <rect x={0} y={y} width={1080} height={8} fill={GROUND} />
            {cellsFor(r.v).map((c, i) => (
              <g key={c.name} transform={`translate(${50 + i * 262} ${y}) scale(${s})`}>
                <MotoRider variant={r.v} look={r.look} livery={r.livery} frame={frame} pose={c.pose} headTilt={c.tilt} />
                <circle cx={90} cy={30} r={8} fill={c.ok ? OK : BAD} />
              </g>
            ))}
          </g>
        );
      })}
    </Stage>
  );
};

/** ✓ absorbing vs ✗ locked over the same small bump (loops every 90 frames). */
const Bump: React.FC = () => {
  const frame = useCurrentFrame();
  const f = frame % 90;
  const v: BikeVariant = 'himalayan';
  const size = 10;
  const b = bumpAbsorb(f, 20, size, v);
  const rows = [
    {ok: true, pose: standing(v, 0.5), absorb: 1, tilt: POSE_HEAD_TILT.standing, label: '✓ KNEES + ELBOWS ABSORB'},
    {ok: false, pose: standingLocked(v), absorb: 0, tilt: POSE_HEAD_TILT.standingLocked, label: '✗ LOCKED: THROWN AROUND'},
  ];
  const s = 2.6;
  return (
    <Stage>
      {rows.map((r, i) => {
        const y = 820 + i * 820;
        // head-level guide: where the helmet sits with no bump
        const head = r.pose.head[1];
        return (
          <g key={i}>
            <rect x={0} y={y} width={1080} height={20} fill={GROUND} />
            <line x1={60} x2={1020} y1={y + head * s} y2={y + head * s} stroke={r.ok ? OK : BAD} strokeWidth={2} strokeDasharray="10 8" />
            <g transform={`translate(${110} ${y}) scale(${s})`}>
              {/* bump under each tyre */}
              {[{x: 0, h: b.rear}, {x: 151, h: b.front}].map((w, k) =>
                w.h > 0.05 ? <ellipse key={k} cx={w.x} cy={0} rx={18} ry={w.h} fill="#8D7350" /> : null,
              )}
              <MotoRiderAbsorb variant={v} look={CREATOR} livery="hanle-black" frame={frame} pose={r.pose} bikePitch={b.bikePitch} bikeLift={b.bikeLift} compress={b.compress} jolt={b.jolt} absorb={r.absorb} headTilt={r.tilt} speed={5} />
            </g>
            <Label x={540} y={y + 80} text={r.label} color={r.ok ? '#1E8A50' : BAD} />
          </g>
        );
      })}
    </Stage>
  );
};

/** Creator's slow U-turn struggle: foot dab loop (two scales). */
const FootDab: React.FC = () => {
  const frame = useCurrentFrame();
  const reach = dabReach(frame % 60, 4);
  const v: BikeVariant = 'himalayan';
  return (
    <Stage>
      <rect x={0} y={900} width={1080} height={20} fill={GROUND} />
      <g transform={`translate(110 900) scale(3.2)`}>
        <MotoRider variant={v} look={CREATOR} livery="hanle-black" frame={frame} pose={footDab(v, reach)} headTilt={POSE_HEAD_TILT.footDab * reach} />
      </g>
      <rect x={0} y={1700} width={1080} height={20} fill={GROUND} />
      {[0, 0.5, 1].map((r, i) => (
        <g key={r} transform={`translate(${75 + i * 345} 1700) scale(1.3)`}>
          <MotoRider variant={v} look={CREATOR} livery="hanle-black" frame={frame} pose={footDab(v, r)} headTilt={POSE_HEAD_TILT.footDab * r} />
        </g>
      ))}
      <g transform={`translate(110 1300) scale(1.35)`}>
        <MotoRider variant="classic" look={PLAN} livery="halcyon-green" frame={frame} pose={footDab('classic', 1)} headTilt={POSE_HEAD_TILT.footDab} />
      </g>
      <g transform={`translate(560 1300) scale(1.35)`}>
        <MotoRider variant="xpulse210" look={NOMAD} frame={frame} pose={footDab('xpulse210', 1)} headTilt={POSE_HEAD_TILT.footDab} />
      </g>
      <rect x={0} y={1300} width={1080} height={10} fill={GROUND} />
    </Stage>
  );
};

/** Crouch sweep 0 → 1 → 0 on the Himalayan (checks the IK stays on grips / pegs). */
const Crouch: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Stage>
      {(['himalayan', 'xpulse210', 'ronin'] as BikeVariant[]).map((v, i) => {
        const r = RIDERS[v];
        const y = 600 + i * 560;
        return (
          <g key={v}>
            <rect x={0} y={y} width={1080} height={10} fill={GROUND} />
            {[0, 0.5, 1].map((c, k) => (
              <g key={c} transform={`translate(${75 + k * 345} ${y}) scale(1.3)`}>
                <MotoRider variant={v} look={r.look} livery={r.livery} frame={frame} pose={standing(v, c)} headTilt={POSE_HEAD_TILT.standing} />
              </g>
            ))}
          </g>
        );
      })}
    </Stage>
  );
};

type FrontCard = {look: RiderLook; pose: ArmPose; label: string};
const FRONT: FrontCard[] = [
  {look: CAPTAIN, pose: 'cone', label: 'cone'},
  {look: CAPTAIN, pose: 'calmDown', label: 'calmDown'},
  {look: CAPTAIN, pose: 'assess', label: 'assess'},
  {look: CAPTAIN, pose: 'pointDown', label: 'pointDown'},
  {look: PLAN, pose: 'clap', label: 'clap'},
  {look: CREATOR, pose: 'clap', label: 'clap'},
];

/** New Ep03 front poses (2.6 cm → px scale so the hands are readable). */
const FrontPoses: React.FC<{off?: number}> = ({off = 0}) => {
  const frame = useCurrentFrame() + off;
  const s = 2.6;
  return (
    <Stage>
      {FRONT.map((c, i) => {
        const x = 270 + (i % 2) * 540;
        const y = 560 + Math.floor(i / 2) * 610;
        return (
          <g key={i}>
            <ellipse cx={x} cy={y} rx={34 * s} ry={5 * s} fill="#000" opacity={0.18} />
            <g transform={`translate(${x} ${y}) scale(${s})`}>
              <RiderFront look={c.look} frame={frame} pose={c.pose} />
            </g>
            <Label x={x} y={y + 50} text={c.label + (c.pose === 'clap' && clapContact(frame) ? ' (contact)' : '')} />
          </g>
        );
      })}
    </Stage>
  );
};

/** Close-ups of the hands for each new pose (upper body, 4.6 px/cm). */
const FrontZoom: React.FC = () => {
  const frame = useCurrentFrame();
  const s = 4.6;
  const list: FrontCard[] = [FRONT[0], FRONT[1], FRONT[2], FRONT[3], FRONT[4], FRONT[5]];
  return (
    <Stage>
      {list.map((c, i) => {
        const cx = 270 + (i % 2) * 540;
        const cy = 320 + Math.floor(i / 2) * 640;
        return (
          <g key={i}>
            <defs>
              <clipPath id={`fz${i}`}>
                <rect x={cx - 268} y={cy - 318} width={536} height={636} />
              </clipPath>
            </defs>
            <g clipPath={`url(#fz${i})`}>
              <rect x={cx - 268} y={cy - 318} width={536} height={636} fill={(i + Math.floor(i / 2)) % 2 ? '#BFCBD8' : BG} />
              <g transform={`translate(${cx} ${cy + 130 * s}) scale(${s})`}>
                <RiderFront look={c.look} frame={frame} pose={c.pose} />
              </g>
            </g>
            <Label x={cx} y={cy + 300} text={c.label} />
          </g>
        );
      })}
    </Stage>
  );
};

/** Training cones: upright, squashed, tipping, knocked over. */
const Cones: React.FC = () => {
  const frame = useCurrentFrame();
  const t = Math.min(1, (frame % 60) / 20);
  return (
    <Stage>
      <rect x={0} y={900} width={1080} height={16} fill={GROUND} />
      {[{tip: 0}, {squash: 0.5}, {tip: 40}, {tip: 90}, {tip: 90 * t * t}].map((p, i) => (
        <g key={i} transform={`translate(${120 + i * 200} 900) scale(5)`}>
          <TrainingCone {...p} />
        </g>
      ))}
    </Stage>
  );
};

/** blendPose: Plan stiff → relaxed (Drill 01) and Creator seated → standing, 5 steps each. */
const Blend: React.FC = () => {
  const frame = useCurrentFrame();
  const steps = [0, 0.25, 0.5, 0.75, 1];
  return (
    <Stage>
      {steps.map((t, i) => (
        <g key={'c' + i} transform={`translate(${75 + (i % 3) * 345} ${520 + Math.floor(i / 3) * 360}) scale(1.3)`}>
          <MotoRider variant="classic" look={PLAN} livery="halcyon-green" frame={frame} pose={blendPose(seatedStiff('classic'), seatedRelaxed('classic'), t)} headTilt={POSE_HEAD_TILT.seatedStiff + (POSE_HEAD_TILT.seatedRelaxed - POSE_HEAD_TILT.seatedStiff) * t} />
        </g>
      ))}
      {steps.map((t, i) => (
        <g key={'h' + i} transform={`translate(${75 + (i % 3) * 345} ${1300 + Math.floor(i / 3) * 400}) scale(1.3)`}>
          <MotoRider variant="himalayan" look={CREATOR} livery="hanle-black" frame={frame} pose={blendPose(seatedRelaxed('himalayan'), standing('himalayan'), t)} headTilt={POSE_HEAD_TILT.seatedRelaxed + (POSE_HEAD_TILT.standing - POSE_HEAD_TILT.seatedRelaxed) * t} />
        </g>
      ))}
    </Stage>
  );
};

/** Plan on the Classic from behind (rear chase on a dirt trail): rear34 grip, rear34 signalling, flat rear, bike only. */
const ClassicRearSheet: React.FC = () => {
  const frame = useCurrentFrame();
  const cells: {x: number; y: number; s: number; pose: SignalPose; view: 'rear34' | 'rear'; rider?: boolean; brake?: boolean}[] = [
    {x: 300, y: 860, s: 3.3, pose: 'grip', view: 'rear34'},
    {x: 800, y: 860, s: 3.3, pose: 'slowDown', view: 'rear34', brake: true},
    {x: 300, y: 1660, s: 3.3, pose: 'grip', view: 'rear'},
    {x: 800, y: 1660, s: 3.3, pose: 'grip', view: 'rear34', rider: false},
  ];
  return (
    <Stage bg="#BFD6EA">
      <rect x={0} y={560} width={1080} height={360} fill="#C49A6C" />
      <rect x={0} y={1360} width={1080} height={360} fill="#C49A6C" />
      {cells.map((c, i) => (
        <g key={i} transform={`translate(${c.x} ${c.y}) scale(${c.s})`}>
          <RiderRear frame={frame} pose={c.pose} view={c.view} bike="classic" look={PLAN} patch={false} rider={c.rider ?? true} brake={c.brake} />
        </g>
      ))}
    </Stage>
  );
};

/** Close-up of the Classic's tail (mudguard, lamp, plate, silencer, shocks) and the Ronin for comparison. */
const ClassicRearZoom: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Stage bg="#BFD6EA">
      <rect x={0} y={900} width={1080} height={1020} fill="#C49A6C" />
      <g transform="translate(560 1080) scale(7.2)">
        <RiderRear frame={frame} pose="grip" bike="classic" look={PLAN} patch={false} brake={frame % 60 > 30} />
      </g>
      <g transform="translate(290 1850) scale(3)">
        <RiderRear frame={frame} pose="grip" bike="ronin" />
      </g>
      <g transform="translate(790 1850) scale(3)">
        <RiderRear frame={frame} pose="grip" bike="classic" look={PLAN} patch={false} />
      </g>
    </Stage>
  );
};

/** Top-down: helmet yaw looking through a turn (headYaw −60 … 60). */
const TopDownYaw: React.FC = () => {
  const frame = useCurrentFrame();
  const yaws = [-60, -30, 0, 30, 60];
  return (
    <Stage>
      {yaws.map((y, i) => (
        <g key={y} transform={`translate(${120 + i * 210} 700) scale(1.6)`}>
          <MotoTopDown variant="classic" livery="halcyon-green" look={PLAN} frame={frame} headYaw={y} />
          <Label x={0} y={170} text={`${y}°`} size={16} />
        </g>
      ))}
      {yaws.map((y, i) => (
        <g key={'h' + y} transform={`translate(${120 + i * 210} 1350) scale(1.6)`}>
          <MotoTopDown variant="himalayan" livery="hanle-black" look={CREATOR} frame={frame} headYaw={y} />
        </g>
      ))}
    </Stage>
  );
};

export const previews: {id: string; component: React.FC; durationInFrames: number}[] = [
  {id: 'overview', component: Overview, durationInFrames: 60},
  ...Object.entries(RIDERS).map(([k, r]) => ({id: `sheet-${k}`, component: () => <BikeSheet r={r} />, durationInFrames: 60})),
  {id: 'bump', component: Bump, durationInFrames: 90},
  {id: 'footdab', component: FootDab, durationInFrames: 60},
  {id: 'crouch', component: Crouch, durationInFrames: 60},
  {id: 'front', component: () => <FrontPoses />, durationInFrames: 90},
  {id: 'front-zoom', component: FrontZoom, durationInFrames: 90},
  {id: 'cones', component: Cones, durationInFrames: 60},
  {id: 'blend', component: Blend, durationInFrames: 30},
  {id: 'classic-rear', component: ClassicRearSheet, durationInFrames: 60},
  {id: 'classic-rear-zoom', component: ClassicRearZoom, durationInFrames: 60},
  {id: 'topdown-yaw', component: TopDownYaw, durationInFrames: 30},
];
