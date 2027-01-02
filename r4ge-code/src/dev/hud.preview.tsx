import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS, FONTS} from '../brand/tokens';
import {AuraCounter} from '../components/hud/AuraCounter';
import {BroCam} from '../components/hud/BroCam';
import {CinematicTransition, TransitionType, WhipPan} from '../components/hud/CinematicTransition';
import {EpisodeCard} from '../components/hud/EpisodeCard';
import {Headline} from '../components/hud/Headline';
import {CaptionWord, KineticCaptions} from '../components/hud/KineticCaptions';
import {HudLabel} from '../components/hud/Label';
import {wordsFrom} from '../components/hud/KineticCaptions';
import {R4GEOutro} from '../components/hud/R4GEOutro';
import {RouteMap} from '../components/hud/RouteMap';
import {ThoughtBubble} from '../components/hud/ThoughtBubble';
import {ComicAccent} from '../components/fx/ComicAccents';
import {Grain} from '../components/fx/Grain';
import {ImpactFrame} from '../components/fx/ImpactFrame';
import {SpeedLines} from '../components/fx/SpeedLines';
import {Vignette} from '../components/fx/Vignette';
import {SAFE} from '../brand/tokens';

/** Dev previews owned by the "hud" workstream. Each entry is registered in Root as a composition
 *  with id "dev-hud-<id>" (1080x1920, 30fps). */

/** Simple placeholder "scene": paper sky, asphalt road, a blue blob rider with a helmet at HELMET. */
const HELMET = {x: 650, y: 1010};
const Placeholder: React.FC<{tone?: 'paper' | 'dark'}> = ({tone = 'paper'}) => (
  <AbsoluteFill style={{background: tone === 'paper' ? COLORS.paper : COLORS.asphaltDark}}>
    <svg width={1080} height={1920}>
      <rect x={0} y={1180} width={1080} height={740} fill={COLORS.asphalt} />
      <rect x={0} y={1170} width={1080} height={16} fill={COLORS.ink} />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={i * 300 + 20} y={1500} width={160} height={18} fill={COLORS.white} />
      ))}
      <circle cx={260} cy={520} r={120} fill={COLORS.paperShade} />
      {/* grey bike */}
      <g stroke={COLORS.ink} strokeWidth={6}>
        <circle cx={250} cy={1240} r={70} fill={COLORS.asphaltDark} />
        <circle cx={480} cy={1240} r={70} fill={COLORS.asphaltDark} />
        <path d="M250,1240 L330,1150 L450,1150 L480,1240" fill={COLORS.grey} />
        <circle cx={360} cy={1040} r={48} fill={COLORS.red} />
        <rect x={325} y={1080} width={70} height={90} fill={COLORS.ink} />
      </g>
      {/* blue bike + rider */}
      <g stroke={COLORS.ink} strokeWidth={6}>
        <circle cx={600} cy={1240} r={70} fill={COLORS.asphaltDark} />
        <circle cx={850} cy={1240} r={70} fill={COLORS.asphaltDark} />
        <path d="M600,1240 L650,1130 L860,1110 L880,1240 Z" fill={COLORS.broBlue} />
        <path d="M610,1120 L690,1040 L740,1120 Z" fill={COLORS.broBlue} />
        <circle cx={HELMET.x} cy={HELMET.y} r={52} fill={COLORS.white} />
        <path d={`M${HELMET.x - 5},${HELMET.y - 20} h50 v30 h-50 Z`} fill="url(#visor-bro)" />
      </g>
    </svg>
  </AbsoluteFill>
);

const Bg: React.FC<{tone?: 'paper' | 'dark'}> = ({tone = 'paper'}) => (
  <AbsoluteFill style={{background: tone === 'paper' ? COLORS.paper : COLORS.bg}}>
    <SafeGuide />
  </AbsoluteFill>
);
const SafeGuide: React.FC = () => (
  <div style={{position: 'absolute', left: SAFE.left, top: SAFE.top, right: SAFE.right, bottom: SAFE.bottom, border: '2px dashed rgba(136,136,136,0.6)'}} />
);

const AuraMinus: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Placeholder tone="dark" />
      <AuraCounter frame={f - 15} delta={-1000} />
      <SafeGuide />
    </AbsoluteFill>
  );
};
const AuraPlus: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Placeholder />
      <AuraCounter frame={f - 15} delta={1000} />
      <SafeGuide />
    </AbsoluteFill>
  );
};
const BroCamPrev: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <BroCam frame={f - 10} target={HELMET} timecodeStart={90}>
        <Placeholder />
      </BroCam>
      <SafeGuide />
    </AbsoluteFill>
  );
};

const W = (text: string, start: number, end: number, highlight = false): CaptionWord => ({text, start, end, highlight});
const CAPTION_WORDS: CaptionWord[] = [
  W('RELAX,', 10, 22),
  W('VALENTINO.', 22, 40, true),
  W("WE'RE", 60, 66),
  W('GOING', 66, 72),
  W('FOR', 72, 76),
  W('PARATHAS,', 76, 92, true),
  W('NOT', 98, 104),
  W('A', 104, 107),
  W('PODIUM', 107, 116),
  W('FINISH.', 116, 130),
  ...wordsFrom('MAINTAINING A SAFE DISTANCE OF EXACTLY… ONE BAD DECISION.', 160, 7, ['ONE', 'BAD', 'DECISION.']),
  ...wordsFrom("YOU'RE NOT IN A FAST AND FURIOUS SEQUEL, BROTHER.", 240, 6, ['FAST', 'AND', 'FURIOUS']),
];
const Captions: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Placeholder />
      <KineticCaptions frame={f} words={CAPTION_WORDS} />
      <SafeGuide />
    </AbsoluteFill>
  );
};

const HEADLINES: {lines: string[]; highlight: number[]}[] = [
  {lines: ["BRO THINKS HE'S", 'THE MAIN', 'CHARACTER'], highlight: [2]},
  {lines: ["DON'T CHASE.", 'REGROUP SAFELY.'], highlight: [1]},
  {lines: ['REAL AURA', 'FARMING.'], highlight: [1]},
  {lines: ['DISCIPLINE', 'OVER EGO.'], highlight: [1]},
];
const HeadlinePrev: React.FC = () => {
  const f = useCurrentFrame();
  const i = Math.min(3, Math.floor(f / 45));
  const h = HEADLINES[i];
  return (
    <AbsoluteFill>
      {i % 2 === 0 ? <Placeholder /> : <Bg tone="dark" />}
      <Headline frame={(f % 45) - 6} lines={h.lines} highlight={h.highlight} />
      <SafeGuide />
    </AbsoluteFill>
  );
};

const Labels: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Placeholder />
      <AbsoluteFill style={{background: 'rgba(13,13,13,0.0)'}} />
      <HudLabel kind="expectation" text="EXPECTATION: WORLD CHAMPIONSHIP" frame={f - 4} y={300} />
      <HudLabel kind="reality" text="REALITY: BREAKFAST RIDE" frame={f - 20} y={560} />
      <HudLabel kind="good" text="GAP: 2.0 s" frame={f - 30} x={100} y={800} />
      <HudLabel kind="bad" text="GAP: 0.4 s" frame={f - 34} x={100} y={890} />
      <HudLabel kind="info" text="SINGLE FILE ON CURVES" frame={f - 38} x={100} y={980} />
      <SafeGuide />
    </AbsoluteFill>
  );
};

const Bubble: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Placeholder />
      <ThoughtBubble frame={f - 4} x={140} y={330} w={760} h={560} from={{x: HELMET.x - 20, y: HELMET.y - 70}} popAt={70}>
        <AbsoluteFill style={{background: COLORS.bg}}>
          <SpeedLines frame={f} type="radial" cx={380} cy={280} inner={120} color={COLORS.red} count={40} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 220, textAlign: 'center', fontFamily: FONTS.headline, fontStretch: FONTS.headlineStretch, fontWeight: 900, fontSize: 64, color: COLORS.hiVis}}>FANTASY</div>
        </AbsoluteFill>
      </ThoughtBubble>
      <SafeGuide />
    </AbsoluteFill>
  );
};

const Route: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Placeholder tone="dark" />
      <RouteMap frame={f} />
      <SafeGuide />
    </AbsoluteFill>
  );
};

const TYPES: TransitionType[] = ['whip', 'ink-wipe', 'flash', 'glitch'];
const Transitions: React.FC = () => {
  const f = useCurrentFrame();
  const i = Math.min(3, Math.floor(f / 30));
  const lf = f % 30;
  const dur = i === 2 ? 8 : i === 3 ? 10 : 16;
  const a = <Placeholder />;
  const b = <Placeholder tone="dark" />;
  return (
    <AbsoluteFill>
      <CinematicTransition frame={lf - 4} type={TYPES[i]} duration={dur}>
        {i === 0 ? <WhipPan frame={lf - 4} duration={dur}>{lf - 4 < Math.floor(dur / 2) ? a : b}</WhipPan> : lf - 4 < Math.floor(dur / 2) ? a : b}
      </CinematicTransition>
      <div style={{position: 'absolute', left: 80, top: 260, fontFamily: FONTS.mono, fontSize: 40, color: COLORS.red}}>{TYPES[i]}</div>
    </AbsoluteFill>
  );
};

const Outro: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <R4GEOutro frame={f} duration={180} />
      <SafeGuide />
    </AbsoluteFill>
  );
};

const Fx: React.FC = () => {
  const f = useCurrentFrame();
  const impactAt = 40;
  return (
    <AbsoluteFill>
      <ImpactFrame frame={f - impactAt} cx={HELMET.x} cy={HELMET.y}>
        <Placeholder />
        <SpeedLines frame={f} type="horizontal" band={[300, 900]} color={COLORS.ink} opacity={0.5} speed={-80} />
        <ComicAccent kind="sweat" frame={f - 2} x={HELMET.x + 80} y={HELMET.y - 70} size={70} />
        <ComicAccent kind="exclaim" frame={f - 6} x={HELMET.x + 40} y={HELMET.y - 190} size={110} />
        <ComicAccent kind="question" frame={f - 10} x={360} y={900} size={100} />
        <ComicAccent kind="action" frame={f - 12} x={360} y={1000} size={110} />
        <ComicAccent kind="sparkle" frame={f - 14} x={850} y={700} size={80} />
        <ComicAccent kind="puff" frame={(f - 16) % 24} x={560} y={1290} size={90} />
        <ComicAccent kind="anger" frame={f - 18} x={420} y={960} size={60} />
        <Vignette strength={0.5} />
      </ImpactFrame>
      <EpisodeCard frame={f} title="Bro Thinks He's the Main Character" />
      <Grain frame={f} />
      <SafeGuide />
    </AbsoluteFill>
  );
};

/** Grain cost benchmark: identical scene with / without grain. */
const GrainOn: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Placeholder />
      <Grain frame={f} />
    </AbsoluteFill>
  );
};
const GrainOff: React.FC = () => (
  <AbsoluteFill>
    <Placeholder />
  </AbsoluteFill>
);

export const previews: {id: string; component: React.FC; durationInFrames: number}[] = [
  {id: 'aura-minus', component: AuraMinus, durationInFrames: 90},
  {id: 'aura-plus', component: AuraPlus, durationInFrames: 90},
  {id: 'brocam', component: BroCamPrev, durationInFrames: 75},
  {id: 'captions', component: Captions, durationInFrames: 320},
  {id: 'headline', component: HeadlinePrev, durationInFrames: 180},
  {id: 'labels', component: Labels, durationInFrames: 75},
  {id: 'bubble', component: Bubble, durationInFrames: 110},
  {id: 'routemap', component: Route, durationInFrames: 240},
  {id: 'transitions', component: Transitions, durationInFrames: 120},
  {id: 'outro', component: Outro, durationInFrames: 180},
  {id: 'fx', component: Fx, durationInFrames: 90},
  {id: 'grain-on', component: GrainOn, durationInFrames: 150},
  {id: 'grain-off', component: GrainOff, durationInFrames: 150},
];
