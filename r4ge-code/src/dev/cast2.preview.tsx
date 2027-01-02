import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ArmPose, RiderFront, SeatedFront, SEATED, clipboardRect} from '../components/characters/RiderFront';
import {CAPTAIN, CHAPRII, CREATOR, LATIF, NOMAD, PLAN, EP02_CAST, RiderLook} from '../components/characters/looks';
import {COLORS} from '../brand/tokens';
import {ChaiGlass} from '../components/characters/parts/props';
import {MotoRider} from '../components/moto/Motorcycle';
import {LatifAsleep, LATIF_BED} from '../components/characters/LatifAsleep';
import {CaptainToCamera, ToCameraVariant} from '../components/characters/CaptainToCamera';
import {groupTurn, turnOrder} from '../components/characters/headTurn';
import {BikeVariant} from '../components/moto/geometry';

const BG = '#C7D3DF';
const FLOOR = '#9AA3AD';

const Label: React.FC<{x: number; y: number; text: string; size?: number}> = ({x, y, text, size = 26}) => (
  <text x={x} y={y} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={700} fontSize={size} fill={COLORS.ink}>
    {text}
  </text>
);

const Stage: React.FC<{children: React.ReactNode; bg?: string}> = ({children, bg = BG}) => (
  <AbsoluteFill style={{background: bg}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      {children}
    </svg>
  </AbsoluteFill>
);

const Shadow: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => <ellipse cx={x} cy={y} rx={34 * s} ry={5 * s} fill="#000" opacity={0.18} />;

/** All six, idle, two rows. */
const Lineup: React.FC = () => {
  const frame = useCurrentFrame();
  const s = 4.2;
  return (
    <Stage>
      <rect x={0} y={880} width={1080} height={40} fill={FLOOR} />
      <rect x={0} y={1780} width={1080} height={40} fill={FLOOR} />
      {EP02_CAST.map((c, i) => {
        const x = 190 + (i % 3) * 350;
        const y = 880 + Math.floor(i / 3) * 900;
        return (
          <g key={c.key}>
            <Shadow x={x} y={y} s={s} />
            <g transform={`translate(${x} ${y}) scale(${s})`}>
              <RiderFront look={c.look} frame={frame + i * 7} pose="idle" />
            </g>
            <Label x={x} y={y + 70} text={c.key} />
          </g>
        );
      })}
    </Stage>
  );
};

type Card = {look: RiderLook; pose: ArmPose; label?: string; headTurn?: number; headTilt?: number};
const SHEET: Card[] = [
  {look: CAPTAIN, pose: 'watch'},
  {look: CAPTAIN, pose: 'watchTap'},
  {look: CAPTAIN, pose: 'clipboard'},
  {look: CAPTAIN, pose: 'slump'},
  {look: LATIF, pose: 'phone'},
  {look: CHAPRII, pose: 'scolded'},
  {look: CREATOR, pose: 'camera'},
  {look: PLAN, pose: 'scold', headTurn: 0.4},
  {look: PLAN, pose: 'tool'},
  {look: NOMAD, pose: 'cigarette'},
  {look: CHAPRII, pose: 'laugh'},
  {look: LATIF, pose: 'chai'},
];

const PoseSheet: React.FC = () => {
  const frame = useCurrentFrame();
  const s = 2.2;
  return (
    <Stage>
      {SHEET.map((c, i) => {
        const x = 180 + (i % 3) * 360;
        const y = 500 + Math.floor(i / 3) * 450;
        return (
          <g key={i}>
            <Shadow x={x} y={y} s={s} />
            <g transform={`translate(${x} ${y}) scale(${s})`}>
              <RiderFront look={c.look} frame={frame} pose={c.pose} headTurn={c.headTurn} headTilt={c.headTilt} />
            </g>
            <Label x={x} y={y + 34} text={`${c.look.id}/${c.pose}`} size={20} />
          </g>
        );
      })}
    </Stage>
  );
};

/** One pose, big, for close inspection. */
const PoseBig: React.FC<Card> = (c) => {
  const frame = useCurrentFrame();
  const s = 11;
  const x = 540;
  const y = 2280;
  return (
    <Stage>
      <Shadow x={x} y={y} s={s} />
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <RiderFront look={c.look} frame={frame} pose={c.pose} headTurn={c.headTurn} headTilt={c.headTilt} />
      </g>
      {c.pose === 'clipboard' &&
        (() => {
          const r = clipboardRect({x, y, scale: s});
          return <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="none" stroke={COLORS.red} strokeWidth={3} strokeDasharray="10 6" />;
        })()}
      <Label x={540} y={140} text={`${c.look.id} / ${c.pose}`} size={40} />
    </Stage>
  );
};

/** Everyone drinking water with the helmet on. */
const Bottle: React.FC = () => {
  const frame = useCurrentFrame();
  const s = 4.2;
  return (
    <Stage>
      {EP02_CAST.map((c, i) => {
        const x = 190 + (i % 3) * 350;
        const y = 880 + Math.floor(i / 3) * 900;
        return (
          <g key={c.key}>
            <Shadow x={x} y={y} s={s} />
            <g transform={`translate(${x} ${y}) scale(${s})`}>
              <RiderFront look={c.look} frame={frame + i * 5} pose="bottle" />
            </g>
            <Label x={x} y={y + 70} text={c.key} />
          </g>
        );
      })}
    </Stage>
  );
};

/** Dhaba table rows (preview-only table; env draws the real one BEFORE the riders). */
const TableRow: React.FC = () => {
  const frame = useCurrentFrame();
  const s = 4.4;
  const poses: ArmPose[] = ['table', 'chai', 'laugh', 'clipboard', 'laugh', 'chai'];
  return (
    <Stage>
      {[0, 1].map((row) => {
        const y = 820 + row * 860;
        const tTop = y + SEATED.tableY * s;
        return (
          <g key={row}>
            {/* table: top band (back edge -> front edge) + front apron, drawn BEFORE the riders */}
            <rect x={20} y={tTop - SEATED.depth * s} width={1040} height={SEATED.depth * s} fill="#B48A5A" />
            <rect x={20} y={tTop} width={1040} height={34} fill="#8A6640" stroke={COLORS.ink} strokeWidth={2} />
            {[0, 1, 2].map((k) => {
              const i = row * 3 + k;
              const c = EP02_CAST[i];
              const x = 190 + k * 350;
              return (
                <g key={c.key} transform={`translate(${x} ${y}) scale(${s})`}>
                  <SeatedFront look={c.look} frame={frame + i * 3} pose={poses[i]} />
                </g>
              );
            })}
            {/* a glass ON the table, drawn after the riders */}
            <g transform={`translate(${row ? 880 : 200} ${tTop - 3 * s}) scale(${s})`}>
              <ChaiGlass />
            </g>
          </g>
        );
      })}
      <Label x={540} y={1840} text="SeatedFront: table / chai / laugh / clipboard" size={26} />
    </Stage>
  );
};

/** Seated on their bikes (side view): accessories must read on the bike too. */
const SideCast: React.FC<{from: number}> = ({from}) => {
  const frame = useCurrentFrame();
  const s = 3.3;
  return (
    <Stage>
      {EP02_CAST.slice(from, from + 3).map((c, i) => {
        const y = 640 + i * 600;
        const liv = 'livery' in c ? c.livery : undefined;
        return (
          <g key={c.key}>
            <rect x={0} y={y} width={1080} height={6} fill={FLOOR} />
            <g transform={`translate(200 ${y}) scale(${s})`}>
              <MotoRider variant={c.bike as BikeVariant} look={c.look} frame={frame} livery={liv} />
            </g>
            <Label x={120} y={y - 520} text={c.key} size={24} />
          </g>
        );
      })}
    </Stage>
  );
};
const Side1: React.FC = () => <SideCast from={0} />;
const Side2: React.FC = () => <SideCast from={3} />;

/** Latif asleep in full gear (room = env stream; here a plain dim wall + floor line). */
const Asleep: React.FC = () => {
  const frame = useCurrentFrame();
  const s = 4.6;
  const fy = 1280;
  return (
    <Stage bg="#2B3242">
      <rect x={0} y={fy} width={1080} height={640} fill="#3A3F4A" />
      <g transform={`translate(560 ${fy}) scale(${s})`}>
        <LatifAsleep frame={frame} />
      </g>
      <circle cx={560 + LATIF_BED.helmet[0] * s} cy={fy + LATIF_BED.helmet[1] * s} r={6} fill="#FF3B2A" />
      <Label x={540} y={1500} text="LatifAsleep (origin = floor centre)" size={26} />
    </Stage>
  );
};

/** Lighter click -> everyone slowly turns toward the Nomad (staggered, nearest first). */
const GroupTurn: React.FC = () => {
  const frame = useCurrentFrame();
  const s = 2.9;
  const y = 1240;
  const crew = [CAPTAIN, LATIF, CHAPRII, CREATOR, PLAN];
  const xs = [80, 255, 430, 605, 780];
  const nomadX = 970;
  const order = turnOrder(xs, nomadX);
  return (
    <Stage>
      <rect x={0} y={y} width={1080} height={680} fill={FLOOR} />
      {crew.map((look, i) => {
        const t = groupTurn(frame, {at: 20, index: order[i], selfX: xs[i], targetX: nomadX});
        return (
          <g key={look.id} transform={`translate(${xs[i]} ${y}) scale(${s})`}>
            <RiderFront look={look} frame={frame + i * 9} pose="bottle" poseFrom="idle" poseMix={0} headTurn={t.headTurn} headTilt={t.headTilt} headPitch={t.headPitch} />
          </g>
        );
      })}
      <g transform={`translate(${nomadX} ${y + 40}) scale(${s})`}>
        <RiderFront look={NOMAD} frame={frame} pose="cigarette" />
      </g>
      <Label x={540} y={1500} text={`groupTurn  f${frame}`} size={26} />
    </Stage>
  );
};

const ToCam: React.FC<{variant: ToCameraVariant; background: 'dark' | 'paper' | 'transparent'}> = ({variant, background}) => {
  const frame = useCurrentFrame();
  return <CaptainToCamera frame={frame} duration={90} variant={variant} background={background} />;
};

/** background="transparent": a (fake) blurred scene sits underneath. */
const BlurBehind: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(#5C9BE6, #BFDDF5 55%, #4E8A3E 56%, #2F5E2E)', filter: 'blur(18px)'}} />
    <AbsoluteFill style={{background: 'rgba(0,0,0,0.25)'}} />
    <ToCam variant="done" background="transparent" />
  </AbsoluteFill>
);

const big = (look: RiderLook, pose: ArmPose, extra: Partial<Card> = {}) => {
  const C: React.FC = () => <PoseBig look={look} pose={pose} {...extra} />;
  return C;
};

/** Dev previews for the Ep02 "cast2" workstream; each entry becomes composition "dev-cast2-<id>" (1080x1920, 30 fps). */
export const previews: {id: string; component: React.FC; durationInFrames: number}[] = [
  {id: 'lineup', component: Lineup, durationInFrames: 120},
  {id: 'poses', component: PoseSheet, durationInFrames: 120},
  {id: 'bottle', component: Bottle, durationInFrames: 90},
  {id: 'table', component: TableRow, durationInFrames: 120},
  {id: 'asleep', component: Asleep, durationInFrames: 300},
  {id: 'turn', component: GroupTurn, durationInFrames: 120},
  {id: 'tocam-deadpan', component: () => <ToCam variant="deadpan" background="dark" />, durationInFrames: 90},
  {id: 'tocam-done', component: () => <ToCam variant="done" background="dark" />, durationInFrames: 90},
  {id: 'tocam-exhausted', component: () => <ToCam variant="exhausted" background="paper" />, durationInFrames: 90},
  {id: 'tocam-transparent', component: BlurBehind, durationInFrames: 90},
  {id: 'side', component: Side1, durationInFrames: 90},
  {id: 'side2', component: Side2, durationInFrames: 90},
  ...SHEET.map((c) => ({id: `pose-${c.pose}`, component: big(c.look, c.pose, c), durationInFrames: 90})),
  {id: 'pose-bottle', component: big(CAPTAIN, 'bottle'), durationInFrames: 90},
  {id: 'pose-lighter', component: big(NOMAD, 'lighter'), durationInFrames: 90},
];
