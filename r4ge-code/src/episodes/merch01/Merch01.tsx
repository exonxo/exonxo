import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {AudioManager} from '../../audio/AudioManager';
import {COLORS} from '../../brand/tokens';
import {Grain} from '../../components/fx/Grain';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {KineticCaptions, type CaptionWord} from '../../components/hud/KineticCaptions';
import {ramp} from '../../lib/anim';
import {MUSIC, QUIET_BED, SFX_CUES, VO} from './sound';
import {SCENES, SCENE_ORDER, VO_LINES, VO_TIMINGS, voEnd, voStart, type SceneKey} from './timeline';
import {Arrive, Box, Card, Custom, Drop, Hero, Open, Order, Sleeve} from './scenes';

/** THE DROP: jersey promo, made by Clatic (docs/MERCH-01-JERSEY.md). Not an episode: no series band, no Episode 1 outro. */
export type Merch01Props = {bgm: boolean};
export const MERCH01_DEFAULTS: Merch01Props = {bgm: true};
const C: Record<SceneKey, React.FC> = {arrive: Arrive, box: Box, open: Open, drop: Drop, sleeve: Sleeve, hero: Hero, order: Order, custom: Custom, card: Card};
/** the three "Ohhh" lie on top of each other: one caption for all */
const SHOWN = VO_LINES.filter((l) => l.id !== 'm1_a02_ohh' && l.id !== 'm1_a03_ohh');
/** on the red stage a red word would vanish: amber there */
const RED_STAGE = new Set(['sleeve', 'order', 'custom']);
const words = (l: (typeof VO_LINES)[number]): CaptionWord[] => { const hl = new Set(l.highlight); return VO_TIMINGS[l.id].words.map((w) => ({text: w.text, start: voStart(l.id) + Math.round(w.startSec * 30), end: voStart(l.id) + Math.round(w.endSec * 30), highlight: hl.has(w.text), color: RED_STAGE.has(l.scene) ? '#FFBE32' : undefined})); };
const Captions: React.FC = () => {
  const f = useCurrentFrame(), key = SCENE_ORDER.find((k) => f < SCENES[k].from + SCENES[k].dur)!, ls = SHOWN.filter((l) => l.scene === key);
  const k = Math.max(0, ...ls.map((l) => ramp(f, voStart(l.id) - 4, voStart(l.id) + 3) * (1 - ramp(f, voEnd(l.id) + 8, voEnd(l.id) + 16))));
  return <>{k > 0 && <AbsoluteFill style={{opacity: 0.72 * k, background: 'radial-gradient(ellipse 560px 190px at 540px 1405px, rgba(10,11,18,1) 0%, rgba(10,11,18,0.8) 45%, rgba(10,11,18,0) 100%)'}} />}<KineticCaptions frame={f} words={ls.flatMap(words)} y={1440} /><Grain frame={f} opacity={0.03} /></>;
};
export const Merch01Picture: React.FC = () => (
  <AbsoluteFill style={{background: COLORS.bg}}><SvgDefs />
    {SCENE_ORDER.map((k) => { const S = C[k]; return <Sequence key={k} name={k} from={SCENES[k].from} durationInFrames={SCENES[k].dur}><S /></Sequence>; })}
    <Captions />
  </AbsoluteFill>
);
export const Merch01Audio: React.FC<Merch01Props> = ({bgm}) => <AudioManager sfx={SFX_CUES} music={bgm ? MUSIC : [...MUSIC.filter((m) => m.kind === 'ambience'), QUIET_BED]} vo={VO} bgm={bgm} />;
export const Merch01: React.FC<Merch01Props> = (p) => <><Merch01Picture /><Merch01Audio {...p} /></>;
