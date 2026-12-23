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
import {B, SCENES, SCENE_ORDER, type SceneKey} from './timeline';
import {Accordion, Dropped, Redemption} from './scenes/Ride';
import {Apology, Excuses, Fix, Outro, Rules, Volunteer} from './scenes/Stand';

export type Episode07Props = {bgm: boolean};
export const EPISODE07_DEFAULTS: Episode07Props = {bgm: true};
const SCENE_C: Record<SceneKey, React.FC> = {volunteer: Volunteer, dropped: Dropped, excuses: Excuses, accordion: Accordion, apology: Apology, fix: Fix, rules: Rules, redemption: Redemption, outro: Outro};
/** the shout is the picture: no caption over it */
const SHUT_AT = SCENES.redemption.from + B.redemption.group.from;
const Overlay: React.FC = () => { const f = useCurrentFrame(); return <><Vignette strength={0.16} inner={0.7} />{f >= SHUT_AT && f < SCENES.outro.from ? null : <KineticCaptions frame={f} words={CAPTION_WORDS} y={1440} />}<Grain frame={f} opacity={0.02} rate={2} /></>; };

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
