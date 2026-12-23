import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {AudioManager} from '../../audio/AudioManager';
import {COLORS} from '../../brand/tokens';
import {Grain} from '../../components/fx/Grain';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {Vignette} from '../../components/fx/Vignette';
import {KineticCaptions} from '../../components/hud/KineticCaptions';
import {CAPTION_WORDS} from './captions';
import {MUSIC, SFX_CUES, VO} from './sound';
import {B, SCENES, SCENE_ORDER, VO_LINES, voEnd, voStart, type SceneKey} from './timeline';
import {ramp} from '../../lib/anim';
import {Accordion, Dropped, PULLED, RULES, Redemption} from './scenes/Ride';
import {Apology, Excuses, Fix, Mirror, Outro, Rules, Volunteer} from './scenes/Stand';

export type Episode07Props = {bgm: boolean};
export const EPISODE07_DEFAULTS: Episode07Props = {bgm: true};
const SCENE_C: Record<SceneKey, React.FC> = {volunteer: Volunteer, dropped: Dropped, excuses: Excuses, accordion: Accordion, apology: Apology, fix: Fix, rules: Rules, redemption: Redemption, mirror: Mirror, outro: Outro};
/** the shout is the picture: no caption over it */
const SHUT_AT = SCENES.redemption.from + B.redemption.group.from;
/** on the road, a soft dark patch under the words so the lane line never runs through them */
const ROAD: SceneKey[] = ['dropped', 'rules', 'redemption'];
const REGROUP_AT = SCENES.rules.from + RULES.REGROUP;
const ROAD_LINES = VO_LINES.filter((l) => l.id === 'e7_c11_mirrors' || l.id === 'e7_c12_tell' || l.id !== 'e7_c07_single' && ROAD.some((k) => voStart(l.id) >= SCENES[k].from && voStart(l.id) < Math.min(SCENES[k].from + SCENES[k].dur, SHUT_AT)));
const CaptionShade: React.FC<{f: number}> = ({f}) => {
  const k = Math.max(0, ...ROAD_LINES.map((l) => ramp(f, voStart(l.id) - 4, voStart(l.id) + 3) * (1 - ramp(f, voEnd(l.id) + 6, voEnd(l.id) + 14))));
  return k <= 0 || (f >= SHUT_AT && f < SCENES.mirror.from) || f >= SCENES.mirror.from + PULLED || (f >= REGROUP_AT && f < SCENES.redemption.from) ? null : <AbsoluteFill style={{opacity: 0.86 * k, background: 'radial-gradient(ellipse 520px 150px at 540px 1405px, rgba(30,31,36,1) 0%, rgba(30,31,36,0.92) 55%, rgba(30,31,36,0) 100%)'}} />;
};
const Overlay: React.FC = () => { const f = useCurrentFrame(); return <><Vignette strength={0.16} inner={0.7} /><CaptionShade f={f} />{f >= SHUT_AT && f < SCENES.mirror.from ? null : <KineticCaptions frame={f} words={CAPTION_WORDS} y={1440} />}<Grain frame={f} opacity={0.02} rate={2} /></>; };

/** Ep07 "The Worst Place for a New Rider": dropped, explained, reordered, ridden again. */
export const Episode07: React.FC<Episode07Props> = ({bgm}) => (
  <AbsoluteFill style={{background: COLORS.bg}}>
    <SvgDefs />
    <AbsoluteFill style={{filter: 'contrast(1.04) saturate(1.05)'}}>
      {SCENE_ORDER.map((k) => { const C = SCENE_C[k]; return <Sequence key={k} name={k} from={SCENES[k].from} durationInFrames={SCENES[k].dur}><C /></Sequence>; })}
    </AbsoluteFill>
    <Overlay />
    <Episode07Audio bgm={bgm} />
  </AbsoluteFill>
);
export const Episode07Audio: React.FC<Episode07Props> = ({bgm}) => <AudioManager sfx={SFX_CUES} music={bgm ? MUSIC : MUSIC.filter((m) => m.kind === 'ambience')} vo={VO} bgm={bgm} />;
