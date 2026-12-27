import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {COLORS} from '../../brand/tokens';
import {Grain} from '../../components/fx/Grain';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {Vignette} from '../../components/fx/Vignette';
import {KineticCaptions} from '../../components/hud/KineticCaptions';
import {ramp} from '../../lib/anim';
import {AudioManager} from '../../audio/AudioManager';
import {CAPTION_WORDS} from './captions';
import {MUSIC, SFX_CUES, VO} from './sound';
import {B, SCENES, SCENE_ORDER, VO_LINES, voEnd, voStart, at, type SceneKey} from './timeline';
import {ChatOpen} from './scenes/Chat';
import {NightScene} from './scenes/Night';
import {ArrivalScene, ConnectionScene, MeetScene} from './scenes/Meetup';
import {RideShots} from './scenes/Ride';
import {RideStart, RideStop, ShootScene} from './scenes/Shoot';
import {BreakingScene, ConciergeScene, SupportScene, TwistScene} from './scenes/Dhaba9';

export type Episode09Props = {bgm: boolean};
export const EPISODE09_DEFAULTS: Episode09Props = {bgm: true};
const RideScene: React.FC = () => <><RideShots /><RideStart /><RideStop /></>;
const SCENE_C: Record<SceneKey, React.FC> = {night: NightScene, chat: ChatOpen, meet: MeetScene, arrival: ArrivalScene, connection: ConnectionScene, ride: RideScene, shoot: ShootScene, concierge: ConciergeScene, breaking: BreakingScene, twist: TwistScene, support: SupportScene};
/** a soft dark patch under the spoken words, so they read over any picture */
const CaptionShade: React.FC<{f: number}> = ({f}) => {
  const k = Math.max(0, ...VO_LINES.map((l) => ramp(f, voStart(l.id) - 4, voStart(l.id) + 3) * (1 - ramp(f, voEnd(l.id) + 6, voEnd(l.id) + 14))));
  return k <= 0 ? null : <AbsoluteFill style={{opacity: 0.86 * k, background: 'radial-gradient(ellipse 520px 150px at 540px 1405px, rgba(22,21,22,1) 0%, rgba(22,21,22,0.92) 55%, rgba(22,21,22,0) 100%)'}} />;
};
/** no caption over the cheer: the last one would linger into it */
const PARTY = [at('chat', B.chat.party.from), at('chat', B.chat.party.from + B.chat.party.len)];
const Overlay: React.FC = () => { const f = useCurrentFrame(); return <><Vignette strength={0.16} inner={0.7} /><CaptionShade f={f} />{f >= PARTY[0] && f < PARTY[1] ? null : <KineticCaptions frame={f} words={CAPTION_WORDS} y={1440} linger={9} />}<Grain frame={f} opacity={0.02} /></>; };

/** Ep09 "When a Female Rider Joins the Group": a sketch. Cold open, title card after scene 2, the outro's logo page. */
export const Episode09Audio: React.FC<Episode09Props> = ({bgm}) => <AudioManager sfx={SFX_CUES} music={bgm ? MUSIC : MUSIC.filter((m) => m.kind === 'ambience')} vo={VO} bgm={bgm} />;
export const Episode09: React.FC<Episode09Props> = ({bgm}) => (
  <AbsoluteFill style={{background: COLORS.bg}}>
    <SvgDefs />
    <AbsoluteFill style={{filter: 'contrast(1.04) saturate(1.05)'}}>
      {SCENE_ORDER.map((k) => { const C = SCENE_C[k]; return <Sequence key={k} name={k} from={SCENES[k].from} durationInFrames={SCENES[k].dur}><C /></Sequence>; })}
    </AbsoluteFill>
    <Overlay />
    <Episode09Audio bgm={bgm} />
  </AbsoluteFill>
);
