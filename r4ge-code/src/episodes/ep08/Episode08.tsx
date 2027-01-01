import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {COLORS} from '../../brand/tokens';
import {Grain} from '../../components/fx/Grain';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {Vignette} from '../../components/fx/Vignette';
import {AudioManager} from '../../audio/AudioManager';
import {KineticCaptions} from '../../components/hud/KineticCaptions';
import {ramp} from '../../lib/anim';
import {CAPTION_WORDS} from './captions';
import {MUSIC, SFX_CUES, VO} from './sound';
import {SCENES, SCENE_ORDER, VO_LINES, voEnd, voStart, type SceneKey} from './timeline';
import {Breakfast, Outro} from './scenes/Breakfast';
import {Note, Pending, Scientist} from './scenes/Excuses';
import {Reality} from './scenes/Meet';
import {Pickup} from './scenes/Pickup';
import {Promise1} from './scenes/Promise';
import {Raid} from './scenes/Raid';

export type Episode08Props = {bgm: boolean};
export const EPISODE08_DEFAULTS: Episode08Props = {bgm: true};
const SCENE_C: Record<SceneKey, React.FC> = {promise: Promise1, reality: Reality, scientist: Scientist, pending: Pending, note: Note, raid: Raid, pickup: Pickup, breakfast: Breakfast, outro: Outro};
/** a soft dark patch under the spoken words, so they read over any picture */
const CaptionShade: React.FC<{f: number}> = ({f}) => {
  const k = Math.max(0, ...VO_LINES.filter((l) => l.id !== 'e8_h15_list' && l.id !== 'e8_h22_pakka' /* already in the dark */).map((l) => ramp(f, voStart(l.id) - 4, voStart(l.id) + 3) * (1 - ramp(f, voEnd(l.id) + 6, voEnd(l.id) + 14))));
  return k <= 0 ? null : <AbsoluteFill style={{opacity: 0.86 * k, background: 'radial-gradient(ellipse 520px 150px at 540px 1405px, rgba(22,21,22,1) 0%, rgba(22,21,22,0.92) 55%, rgba(22,21,22,0) 100%)'}} />;
};
const Overlay: React.FC = () => { const f = useCurrentFrame(); return <><Vignette strength={0.16} inner={0.7} /><CaptionShade f={f} /><KineticCaptions frame={f} words={CAPTION_WORDS} y={1440} /><Grain frame={f} opacity={0.02} rate={2} /></>; };

/** Ep08 "100% Coming, Bro.": 25 confirm on Saturday night, 5 turn up on Sunday morning. A sketch; it ends on the series outro. */
export const Episode08: React.FC<Episode08Props> = ({bgm}) => <AbsoluteFill><Episode08Picture /><Episode08Audio bgm={bgm} /></AbsoluteFill>;
/** the picture without any sound: stills and picture renders */
export const Episode08Picture: React.FC = () => (
  <AbsoluteFill style={{background: COLORS.bg}}>
    <SvgDefs />
    <AbsoluteFill style={{filter: 'contrast(1.04) saturate(1.05)'}}>
      {SCENE_ORDER.map((k) => { const C = SCENE_C[k]; return <Sequence key={k} name={k} from={SCENES[k].from} durationInFrames={SCENES[k].dur}><C /></Sequence>; })}
    </AbsoluteFill>
    <Overlay />
  </AbsoluteFill>
);
export const Episode08Audio: React.FC<Episode08Props> = ({bgm}) => <AudioManager sfx={SFX_CUES} music={bgm ? MUSIC : MUSIC.filter((m) => m.kind === 'ambience')} vo={VO} bgm={bgm} />;
