import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {RiderSide, SidePose} from '../components/characters/RiderSide';
import {RiderFront, ArmPose} from '../components/characters/RiderFront';
import {CaptainReaction} from '../components/characters/CaptainReaction';
import {CAPTAIN, BRO, RIDER_ADV, RIDER_TOUR} from '../components/characters/looks';
import {COLORS} from '../brand/tokens';

const RONIN_POSE: SidePose = {hip: [44, -90], shoulder: [66, -140], head: [74, -156], elbow: [86, -120], hand: [93, -106], knee: [80, -82], foot: [58, -42]};
const SPORT_POSE: SidePose = {hip: [48, -92], shoulder: [80, -128], head: [92, -138], elbow: [96, -110], hand: [106, -96], knee: [88, -78], foot: [60, -48]};

/** Grey placeholder seat/tank/bars/peg so the seated rider can be judged before bikes exist. */
const PlaceholderBike: React.FC<{pose: SidePose}> = ({pose}) => {
  const [hx, hy] = pose.hip;
  const [fx, fy] = pose.foot;
  const [gx, gy] = pose.hand;
  return (
    <g stroke={COLORS.ink} strokeWidth={1.6} strokeLinejoin="round">
      <circle cx={0} cy={-32} r={30} fill="#555" />
      <circle cx={140} cy={-32} r={30} fill="#555" />
      <path d={`M ${hx - 30} ${hy + 10} L ${hx + 18} ${hy + 6} L ${gx - 8} ${hy - 6} L ${gx - 4} ${hy + 22} L ${hx - 10} ${hy + 40} L ${hx - 34} ${hy + 22} Z`} fill="#9A9A9A" />
      <line x1={gx - 12} y1={gy + 6} x2={gx + 2} y2={gy} stroke="#666" strokeWidth={3} />
      <circle cx={fx} cy={fy + 2} r={2.2} fill="#666" />
    </g>
  );
};

const SideRider: React.FC<{pose: SidePose; look: typeof CAPTAIN; x: number; y: number; s: number; label: string}> = ({pose, look, x, y, s, label}) => {
  const frame = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <RiderSide look={look} pose={pose} frame={frame} part="far" />
      <PlaceholderBike pose={pose} />
      <RiderSide look={look} pose={pose} frame={frame} part="body" />
      <RiderSide look={look} pose={pose} frame={frame} part="near" />
      <text x={0} y={14} fontFamily="JetBrains Mono" fontSize={6} fill={COLORS.ink}>
        {label}
      </text>
    </g>
  );
};

const Side: React.FC = () => (
  <AbsoluteFill style={{background: COLORS.paper}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <SideRider pose={RONIN_POSE} look={CAPTAIN} x={180} y={900} s={5} label="CAPTAIN / ronin pose" />
      <SideRider pose={SPORT_POSE} look={BRO} x={180} y={1780} s={5} label="BRO / sport tuck" />
    </svg>
  </AbsoluteFill>
);

const SideZoom: React.FC = () => (
  <AbsoluteFill style={{background: COLORS.paper}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <SideRider pose={RONIN_POSE} look={CAPTAIN} x={-150} y={1770} s={10} label="" />
      <SideRider pose={SPORT_POSE} look={BRO} x={-260} y={2530} s={10} label="" />
    </svg>
  </AbsoluteFill>
);

const SideAll: React.FC = () => (
  <AbsoluteFill style={{background: COLORS.paper}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <SideRider pose={RONIN_POSE} look={RIDER_ADV} x={100} y={900} s={4} label="ADV" />
      <SideRider pose={RONIN_POSE} look={RIDER_TOUR} x={100} y={1700} s={4} label="TOUR" />
    </svg>
  </AbsoluteFill>
);

const ALL_POSES: ArmPose[] = ['idle', 'crossed', 'point', 'tap', 'thumbsUp', 'shrug', 'facepalm', 'handsOnHips', 'wave'];

const FrontPoses: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: COLORS.paper}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {ALL_POSES.map((p, i) => {
          const cx = 180 + (i % 3) * 360;
          const cy = 610 + Math.floor(i / 3) * 630;
          return (
            <g key={p}>
              <ellipse cx={cx} cy={cy} rx={80} ry={10} fill={COLORS.paperShade} />
              <g transform={`translate(${cx} ${cy}) scale(3.1)`}>
                <RiderFront look={CAPTAIN} frame={frame} pose={p} />
              </g>
              <text x={cx} y={cy + 40} textAnchor="middle" fontFamily="JetBrains Mono" fontSize={26} fill={COLORS.ink}>
                {p}
              </text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

const BroFront: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: COLORS.paper}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <ellipse cx={300} cy={1500} rx={150} ry={18} fill={COLORS.paperShade} />
        <g transform="translate(300 1500) scale(6)">
          <RiderFront look={BRO} frame={frame} pose="thumbsUp" headTilt={-4} />
        </g>
        <ellipse cx={820} cy={1500} rx={110} ry={14} fill={COLORS.paperShade} />
        <g transform="translate(820 1500) scale(4.2)">
          <RiderFront look={CAPTAIN} frame={frame} pose="crossed" headTilt={5} />
        </g>
        <g transform="translate(860 640) scale(2.4)">
          <RiderFront look={RIDER_ADV} frame={frame} pose="idle" headTurn={-0.6} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** Upper-body close-ups for checking hands. */
const FrontZoom: React.FC = () => {
  const frame = useCurrentFrame();
  const list: ArmPose[] = ['crossed', 'point', 'facepalm', 'shrug'];
  return (
    <AbsoluteFill style={{background: COLORS.paper}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {list.map((p, i) => (
          <g key={p} transform={`translate(${270 + (i % 2) * 540} ${1500 + Math.floor(i / 2) * 900}) scale(8.5)`}>
            <RiderFront look={i % 2 ? BRO : CAPTAIN} frame={frame} pose={p} />
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/** Pose blending demo: cycles through every pose with 10-frame poseMix transitions + head turn/tilt. */
const FrontAnim: React.FC = () => {
  const frame = useCurrentFrame();
  const seg = 30;
  const i = Math.floor(frame / seg) % ALL_POSES.length;
  const local = frame % seg;
  const mix = Math.min(1, local / 10);
  const from = ALL_POSES[(i + ALL_POSES.length - 1) % ALL_POSES.length];
  return (
    <AbsoluteFill style={{background: COLORS.paper}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <ellipse cx={540} cy={1600} rx={170} ry={20} fill={COLORS.paperShade} />
        <g transform="translate(540 1600) scale(7)">
          <RiderFront look={CAPTAIN} frame={frame} pose={ALL_POSES[i]} poseFrom={from} poseMix={mix} headTurn={Math.sin(frame / 25) * 0.5} headTilt={Math.sin(frame / 40) * 4} />
        </g>
        <text x={540} y={1700} textAnchor="middle" fontFamily="JetBrains Mono" fontSize={40} fill={COLORS.ink}>
          {from} → {ALL_POSES[i]} ({mix.toFixed(2)})
        </text>
      </svg>
    </AbsoluteFill>
  );
};

const Rim: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: COLORS.bg}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <g transform="translate(540 1700) scale(8)">
          <RiderFront look={CAPTAIN} frame={frame} pose="crossed" lighting="rim-red" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

const Reaction: React.FC = () => {
  const frame = useCurrentFrame();
  return <CaptainReaction frame={frame} duration={90} tiltAt={45} caption="…" />;
};
const ReactionPaper: React.FC = () => {
  const frame = useCurrentFrame();
  return <CaptainReaction frame={frame} duration={90} tiltAt={45} background="paper" pose="idle" />;
};

/** Dev previews owned by the "characters" workstream. Each entry is registered in Root as a composition
 *  with id "dev-characters-<id>" (1080x1920, 30fps). */
export const previews: {id: string; component: React.FC; durationInFrames: number}[] = [
  {id: 'side', component: Side, durationInFrames: 60},
  {id: 'front-poses', component: FrontPoses, durationInFrames: 90},
  {id: 'bro-front', component: BroFront, durationInFrames: 90},
  {id: 'front-anim', component: FrontAnim, durationInFrames: 270},
  {id: 'front-zoom', component: FrontZoom, durationInFrames: 90},
  {id: 'rim', component: Rim, durationInFrames: 90},
  {id: 'reaction', component: Reaction, durationInFrames: 90},
  {id: 'reaction-paper', component: ReactionPaper, durationInFrames: 90},
  {id: 'side-zoom', component: SideZoom, durationInFrames: 60},
  {id: 'side-others', component: SideAll, durationInFrames: 60},
];
