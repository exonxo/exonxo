import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS} from '../brand/tokens';
import {CAPTAIN, CHAPRII, CREATOR, LATIF, Mood, NOMAD, PLAN, RiderLook} from '../components/characters/looks';
import {MotoRider} from '../components/moto/Motorcycle';
import {BikePose, BikeVariant} from '../components/moto/geometry';
import {POSE_HEAD_TILT, canStand, footDab, seatedRelaxed, seatedStiff, standing, standingLocked} from '../components/moto/poses';
import {RiderRear} from '../components/signals/RiderRear';
import {MotoTopDown} from '../components/moto/MotoTopDown';
import {RideActing} from '../components/characters/v3ride/acting';

/**
 * ART-V3 riding sheet (dev-ride3v-*): the six riders on their own bikes, side view, silhouette test,
 * rear chase view and top-down. Pure function of frame.
 */
const SKY = '#BFD6EC';
const GROUND = '#B9A58A';

type Rider = {key: string; v: BikeVariant; look: RiderLook; livery?: string; rear?: 'ronin' | 'r15' | 'classic'};
const CAST: Rider[] = [
  {key: 'CAPTAIN', v: 'ronin', look: CAPTAIN, rear: 'ronin'},
  {key: 'PLAN', v: 'classic', look: PLAN, livery: 'halcyon-green', rear: 'classic'},
  {key: 'CREATOR', v: 'himalayan', look: CREATOR, livery: 'hanle-black', rear: 'ronin'},
  {key: 'LATIF', v: 'cb350rs', look: LATIF, rear: 'ronin'},
  {key: 'CHAPRII', v: 'r15', look: CHAPRII, rear: 'r15'},
  {key: 'NOMAD', v: 'xpulse210', look: NOMAD, rear: 'ronin'},
];

const Stage: React.FC<{children: React.ReactNode; bg?: string}> = ({children, bg = SKY}) => (
  <AbsoluteFill style={{background: bg}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <defs>
        <filter id="ride3v-black" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="0 0 0 0 0.05  0 0 0 0 0.05  0 0 0 0 0.06  0 0 0 1 0" />
        </filter>
      </defs>
      {children}
    </svg>
  </AbsoluteFill>
);

const Label: React.FC<{x: number; y: number; text: string; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'}> = ({x, y, text, color = COLORS.ink, size = 26, anchor = 'middle'}) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily="JetBrains Mono" fontWeight={700} fontSize={size} fill={color}>
    {text}
  </text>
);

const Title: React.FC<{text: string; sub?: string}> = ({text, sub}) => (
  <g>
    <Label x={540} y={86} text={text} size={34} />
    {sub ? <Label x={540} y={122} text={sub} size={18} color="#3A4654" /> : null}
  </g>
);

/** Six riders on their own bikes, 2 × 3. */
const SideSheet: React.FC<{black?: boolean; pose?: (v: BikeVariant) => BikePose; tilt?: number; dust?: number}> = ({black = false, pose, tilt, dust}) => {
  const frame = useCurrentFrame();
  const S = 2.25;
  return (
    <Stage bg={black ? '#E9E4D8' : SKY}>
      <Title text={black ? 'SILHOUETTE TEST' : 'RIDING, SIDE VIEW'} sub={black ? 'who is it, in solid black?' : 'each on their own bike (ART-V3)'} />
      {CAST.map((r, i) => {
        const x = 46 + (i % 2) * 530;
        const y = 640 + Math.floor(i / 2) * 590;
        return (
          <g key={r.key}>
            {!black && <rect x={x - 46} y={y} width={540} height={16} fill={GROUND} />}
            <g transform={`translate(${x + 96} ${y}) scale(${S})`} filter={black ? 'url(#ride3v-black)' : undefined}>
              <RideActing dust={dust}>
                <MotoRider variant={r.v} look={r.look} livery={r.livery} frame={frame + i * 13} speed={0} shadow={!black} pose={pose ? pose(r.v) : undefined} headTilt={tilt ?? 0} />
              </RideActing>
            </g>
            <Label x={x + 224} y={y + 62} text={`${r.key} · ${r.v}`} size={22} color={black ? '#55504A' : COLORS.ink} />
          </g>
        );
      })}
    </Stage>
  );
};

/** Close-ups (upper body) so the detail pass can be judged. */
const Zoom: React.FC<{from: number}> = ({from}) => {
  const frame = useCurrentFrame();
  const S = 5.4;
  return (
    <Stage>
      <Title text="DETAIL CLOSE-UPS" />
      {CAST.slice(from, from + 2).map((r, i) => {
        const y = 1010 + i * 880;
        return (
          <g key={r.key}>
            <rect x={0} y={y} width={1080} height={20} fill={GROUND} />
            <g transform={`translate(${-10 - (r.v === 'r15' ? 40 : 0)} ${y}) scale(${S})`}>
              <MotoRider variant={r.v} look={r.look} livery={r.livery} frame={frame} speed={0} />
            </g>
            <Label x={1040} y={y - 800} text={r.key} size={28} anchor="end" />
          </g>
        );
      })}
    </Stage>
  );
};

/** Rear chase view: Captain / Plan / Creator / Nomad. */
const RearSheet: React.FC = () => {
  const frame = useCurrentFrame();
  const list = [CAST[0], CAST[1], CAST[2], CAST[5]];
  return (
    <Stage>
      <Title text="REAR CHASE VIEW" sub="what the rider behind sees" />
      {list.map((r, i) => {
        const x = 300 + (i % 2) * 520;
        const y = 900 + Math.floor(i / 2) * 880;
        return (
          <g key={r.key}>
            <rect x={x - 300} y={y - 6} width={540} height={18} fill={GROUND} />
            <g transform={`translate(${x} ${y}) scale(3.5)`}>
              <RiderRear frame={frame + i * 9} pose="grip" look={r.look} bike={r.rear} patch={r.key === 'CAPTAIN'} headTurn={i === 2 ? 0.25 : 0} />
            </g>
            <Label x={x - 40} y={y + 64} text={`${r.key} · ${r.rear}`} size={22} />
          </g>
        );
      })}
    </Stage>
  );
};

/** Rear view for the other two as well (Latif on the Ronin plate, Chaprii on the R15) + signal poses. */
const RearMore: React.FC = () => {
  const frame = useCurrentFrame();
  const cells: {r: Rider; pose: 'grip' | 'slowDown' | 'stopFist' | 'singleFile'; view?: 'rear' | 'rear34'}[] = [
    {r: CAST[3], pose: 'grip'},
    {r: CAST[4], pose: 'grip'},
    {r: CAST[0], pose: 'stopFist'},
    {r: CAST[5], pose: 'slowDown', view: 'rear'},
  ];
  return (
    <Stage>
      <Title text="REAR: LATIF, CHAPRII + SIGNALS" />
      {cells.map((c, i) => {
        const x = 300 + (i % 2) * 520;
        const y = 900 + Math.floor(i / 2) * 880;
        return (
          <g key={i}>
            <rect x={x - 300} y={y - 6} width={540} height={18} fill={GROUND} />
            <g transform={`translate(${x} ${y}) scale(3.5)`}>
              <RiderRear frame={frame + i * 9} pose={c.pose} view={c.view} look={c.r.look} bike={c.r.rear} patch={c.r.key === 'CAPTAIN'} />
            </g>
            <Label x={x - 40} y={y + 64} text={`${c.r.key} · ${c.pose}`} size={22} />
          </g>
        );
      })}
    </Stage>
  );
};

const TopSheet: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Stage bg="#3A3D42">
      <Label x={540} y={86} text="TOP-DOWN" size={34} color="#F2F2F0" />
      {CAST.map((r, i) => {
        const x = 190 + (i % 3) * 350;
        const y = 560 + Math.floor(i / 3) * 800;
        return (
          <g key={r.key}>
            <g transform={`translate(${x} ${y}) scale(2.9)`}>
              <MotoTopDown variant={r.v} livery={r.livery} look={r.look} frame={frame} headYaw={i === 2 ? 25 : i === 5 ? -20 : 0} />
            </g>
            <Label x={x} y={y + 360} text={r.key} size={22} color="#F2F2F0" />
          </g>
        );
      })}
    </Stage>
  );
};

/** Every Ep03 preset on every bike that has one: hands must stay on the grips, feet on the pegs. */
const PoseMatrix: React.FC<{set: number}> = ({set}) => {
  const frame = useCurrentFrame();
  const riders = set === 0 ? [CAST[0], CAST[1], CAST[2]] : [CAST[3], CAST[4], CAST[5]];
  const S = 1.5;
  return (
    <Stage>
      <Title text="POSE PRESETS × BUILD" sub="gloves on the grips, boots on the pegs" />
      {riders.map((r, ri) => {
        const cells: {n: string; p: BikePose; t: number}[] = [
          {n: 'default', p: undefined as unknown as BikePose, t: 0},
          {n: 'relaxed', p: seatedRelaxed(r.v), t: POSE_HEAD_TILT.seatedRelaxed},
          {n: 'stiff', p: seatedStiff(r.v), t: POSE_HEAD_TILT.seatedStiff},
          {n: canStand(r.v) ? 'standing' : 'dab .5', p: canStand(r.v) ? standing(r.v) : footDab(r.v, 0.5), t: canStand(r.v) ? POSE_HEAD_TILT.standing : 8},
          {n: canStand(r.v) ? 'locked' : '-', p: canStand(r.v) ? standingLocked(r.v) : seatedRelaxed(r.v), t: canStand(r.v) ? POSE_HEAD_TILT.standingLocked : 0},
          {n: 'dab 1', p: footDab(r.v, 1), t: POSE_HEAD_TILT.footDab},
        ];
        return cells.map((c, ci) => {
          const x = 30 + (ci % 3) * 350;
          const y = 420 + ri * 580 + Math.floor(ci / 3) * 280;
          return (
            <g key={r.key + ci}>
              <rect x={x - 30} y={y} width={350} height={8} fill={GROUND} />
              <g transform={`translate(${x + 60} ${y}) scale(${S})`}>
                <MotoRider variant={r.v} look={r.look} livery={r.livery} frame={frame} pose={c.p} headTilt={c.t} />
              </g>
              <Label x={x + 150} y={y + 30} text={`${r.key} ${c.n}`} size={15} />
            </g>
          );
        });
      })}
    </Stage>
  );
};

/** Moods + gaze through the visor (head close-ups). */
const Acting: React.FC = () => {
  const frame = useCurrentFrame();
  const moods: Mood[] = ['neutral', 'happy', 'worried', 'deadpan', 'surprised', 'proud', 'sleepy', 'focused'];
  const S = 5;
  return (
    <Stage>
      <Title text="HEAD ACTING" sub="mood (rows: 6 riders) · columns: 4 moods, then gaze" />
      {CAST.map((r, ri) =>
        [0, 1, 2, 3].map((ci) => {
          const m = moods[(ri * 3 + ci * 2) % moods.length];
          const x = 40 + ci * 262;
          const y = 430 + ri * 250;
          const head = [70, -157];
          return (
            <g key={r.key + ci}>
              <clipPath id={`act-${ri}-${ci}`}>
                <rect x={x} y={y - 210} width={250} height={236} rx={10} />
              </clipPath>
              <rect x={x} y={y - 210} width={250} height={236} rx={10} fill="#D6E4F2" />
              <g clipPath={`url(#act-${ri}-${ci})`}>
                <g transform={`translate(${x + 110} ${y - 96}) scale(${S}) translate(${-head[0]} ${-head[1]})`}>
                  <RideActing mood={m} gaze={ci === 3 ? [-0.8, 0.5] : ci === 2 ? [1, -0.3] : undefined}>
                    <MotoRider variant="ronin" look={r.look} frame={frame + ci * 17} headTilt={ci === 1 ? -8 : ci === 3 ? 10 : 0} shadow={false} />
                  </RideActing>
                </g>
              </g>
              <Label x={x + 125} y={y + 20} text={`${r.key.toLowerCase()} · ${m}`} size={14} />
            </g>
          );
        }),
      )}
    </Stage>
  );
};

/** Dust 0 / 0.5 / 1 on two riders. */
const Dust: React.FC = () => {
  const frame = useCurrentFrame();
  const rows = [CAST[2], CAST[5], CAST[0]];
  return (
    <Stage>
      <Title text="DUST 0 · 0.5 · 1" sub="boots and lower legs after dirt" />
      {rows.map((r, ri) =>
        [0, 0.5, 1].map((d, ci) => {
          const x = 20 + ci * 356;
          const y = 620 + ri * 560;
          return (
            <g key={r.key + ci}>
              <rect x={x - 20} y={y} width={356} height={10} fill={GROUND} />
              <g transform={`translate(${x + 40} ${y}) scale(1.6)`}>
                <RideActing dust={d}>
                  <MotoRider variant={r.v} look={r.look} livery={r.livery} frame={frame} pose={canStand(r.v) && ci === 2 ? standing(r.v) : undefined} />
                </RideActing>
              </g>
              <Label x={x + 160} y={y + 40} text={`${r.key} dust ${d}`} size={16} />
            </g>
          );
        }),
      )}
    </Stage>
  );
};

/** Standstill habits + emotes: what each rider does when the group stops (stop = 1). */
const Habits: React.FC = () => {
  const frame = useCurrentFrame();
  const S = 2.25;
  const emo: {kind: 'dots' | 'sweat' | 'sparkle' | 'zzz' | 'note' | 'question'; mood: Mood; note: string}[] = [
    {kind: 'dots', mood: 'deadpan', note: 'two fingers cover the brake'},
    {kind: 'sweat', mood: 'worried', note: 'bolt upright, elbows in'},
    {kind: 'sparkle', mood: 'happy', note: 'cranes forward, looks around'},
    {kind: 'zzz', mood: 'sleepy', note: 'one hand off, slouched'},
    {kind: 'note', mood: 'proud', note: 'chin on the tank'},
    {kind: 'question', mood: 'neutral', note: 'leans back, foot dangling'},
  ];
  return (
    <Stage>
      <Title text="AT A STOP: HABITS + EMOTES" sub="stop = 1 · emote beside the helmet · mood = body language" />
      {CAST.map((r, i) => {
        const x = 46 + (i % 2) * 530;
        const y = 640 + Math.floor(i / 2) * 590;
        return (
          <g key={r.key}>
            <rect x={x - 46} y={y} width={540} height={16} fill={GROUND} />
            <g transform={`translate(${x + 96} ${y}) scale(${S})`}>
              <MotoRider variant={r.v} look={r.look} livery={r.livery} frame={frame + i * 13} speed={0} act={{stop: 1, mood: emo[i].mood}} emote={{kind: emo[i].kind, at: 0, dur: 600}} />
            </g>
            <Label x={x + 224} y={y + 58} text={r.key} size={22} />
            <Label x={x + 224} y={y + 84} text={emo[i].note} size={16} color="#3A4654" />
          </g>
        );
      })}
    </Stage>
  );
};

/** Rear view: moods, gaze and emotes. */
const RearActing: React.FC = () => {
  const frame = useCurrentFrame();
  const cells: {r: Rider; mood: Mood; gaze?: [number, number]; kind: 'exclaim' | 'sweat' | 'sparkle' | 'zzz'}[] = [
    {r: CAST[1], mood: 'worried', kind: 'sweat'},
    {r: CAST[2], mood: 'happy', gaze: [0.8, 0], kind: 'sparkle'},
    {r: CAST[3], mood: 'sleepy', kind: 'zzz'},
    {r: CAST[0], mood: 'focused', gaze: [-0.9, 0], kind: 'exclaim'},
  ];
  return (
    <Stage>
      <Title text="REAR: MOOD + GAZE + EMOTE" />
      {cells.map((c, i) => {
        const x = 300 + (i % 2) * 520;
        const y = 900 + Math.floor(i / 2) * 880;
        return (
          <g key={i}>
            <rect x={x - 300} y={y - 6} width={540} height={18} fill={GROUND} />
            <g transform={`translate(${x} ${y}) scale(3.5)`}>
              <RiderRear frame={frame + i * 9} pose="grip" look={c.r.look} bike={c.r.rear} patch={c.r.key === 'CAPTAIN'} mood={c.mood} gaze={c.gaze} emote={{kind: c.kind, at: 0, dur: 600}} dust={i === 1 ? 0.8 : 0} />
            </g>
            <Label x={x - 40} y={y + 64} text={`${c.r.key} · ${c.mood}`} size={22} />
          </g>
        );
      })}
    </Stage>
  );
};

export const previews: {id: string; component: React.FC; durationInFrames: number}[] = [
  {id: 'side', component: () => <SideSheet />, durationInFrames: 120},
  {id: 'silhouette', component: () => <SideSheet black />, durationInFrames: 120},
  {id: 'rear', component: RearSheet, durationInFrames: 120},
  {id: 'rear-more', component: RearMore, durationInFrames: 120},
  {id: 'topdown', component: TopSheet, durationInFrames: 60},
  {id: 'zoom-a', component: () => <Zoom from={0} />, durationInFrames: 120},
  {id: 'zoom-b', component: () => <Zoom from={2} />, durationInFrames: 120},
  {id: 'zoom-c', component: () => <Zoom from={4} />, durationInFrames: 120},
  {id: 'poses-a', component: () => <PoseMatrix set={0} />, durationInFrames: 60},
  {id: 'poses-b', component: () => <PoseMatrix set={1} />, durationInFrames: 60},
  {id: 'acting', component: Acting, durationInFrames: 240},
  {id: 'dust', component: Dust, durationInFrames: 60},
  {id: 'habits', component: Habits, durationInFrames: 120},
  {id: 'rear-acting', component: RearActing, durationInFrames: 120},
];
