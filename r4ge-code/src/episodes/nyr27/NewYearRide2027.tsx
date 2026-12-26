import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {AudioManager} from '../../audio/AudioManager';
import {COLORS} from '../../brand/tokens';
import {Grain} from '../../components/fx/Grain';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {Vignette} from '../../components/fx/Vignette';
import {KineticCaptions} from '../../components/hud/KineticCaptions';
import {ramp} from '../../lib/anim';
import {CAPTION_WORDS} from './captions';
import {MUSIC, SFX_CUES, VO} from './sound';
import {CARD_FROM, SCENES, SCENE_ORDER, VO_LINES, voEnd, voStart, type SceneKey} from './timeline';
import {Crew} from './scenes/Crew';
import {End, Join} from './scenes/Cards';
import {Hook} from './scenes/Hook';
import {Invite} from './scenes/Invite';
import {Journey} from './scenes/Journey';
import {Meetup} from './scenes/Meetup';

export type NyrProps = {bgm: boolean};
export const NYR_DEFAULTS: NyrProps = {bgm: true};
const SCENE_C: Record<SceneKey, React.FC> = {hook: Hook, crew: Crew, journey: Journey, meetup: Meetup, invite: Invite, end: End, join: Join};

/** a soft dark patch under the spoken words, so they read over any picture */
const CaptionShade: React.FC<{f: number}> = ({f}) => {
  const k = Math.max(0, ...VO_LINES.map((l) => (f >= SCENES[l.scene as SceneKey].from + SCENES[l.scene as SceneKey].dur ? 0 : 1) * ramp(f, voStart(l.id) - 4, voStart(l.id) + 3) * (1 - ramp(f, voEnd(l.id) + 8, voEnd(l.id) + 16))));
  return k <= 0 ? null : <AbsoluteFill style={{opacity: 0.66 * k, background: 'radial-gradient(ellipse 560px 190px at 540px 1405px, rgba(10,11,18,1) 0%, rgba(10,11,18,0.8) 45%, rgba(10,11,18,0) 100%)'}} />;
};
/** the words of one scene only: a caption never hangs over a cut into the next scene */
const WORDS = SCENE_ORDER.map((k) => ({...SCENES[k], words: CAPTION_WORDS.filter((w) => w.start >= SCENES[k].from && w.start < SCENES[k].from + SCENES[k].dur)}));
const Overlay: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= CARD_FROM) return null;
  const {words} = WORDS.find((s) => f < s.from + s.dur)!;
  return <><Vignette strength={0.24} inner={0.62} /><CaptionShade f={f} /><KineticCaptions frame={f} words={words} y={1440} /><Grain frame={f} opacity={0.03} /></>;
};

/**
 * NEW YEAR RIDE 2027: the announcement film of R4GE's first breakfast ride of the year. Not an episode of "The R4GE
 * Code": no series band, no Episode 1 outro. Every fact on screen comes from constants.ts.
 */
export const NewYearRide2027: React.FC<NyrProps> = ({bgm}) => <><NyrPicture /><NewYearRide2027Audio bgm={bgm} /></>;
export const NyrPicture: React.FC = () => (
  <AbsoluteFill style={{background: COLORS.bg}}>
    <SvgDefs />
    <AbsoluteFill style={{filter: 'contrast(1.04) saturate(1.06)'}}>
      {SCENE_ORDER.map((k) => { const C = SCENE_C[k]; return <Sequence key={k} name={k} from={SCENES[k].from} durationInFrames={SCENES[k].dur}><C /></Sequence>; })}
    </AbsoluteFill>
    <Overlay />
  </AbsoluteFill>
);
export const NewYearRide2027Audio: React.FC<NyrProps> = ({bgm}) => <AudioManager sfx={SFX_CUES} music={bgm ? MUSIC : MUSIC.filter((m) => m.kind === 'ambience')} vo={VO} bgm={bgm} />;
