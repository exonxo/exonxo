import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {COLORS} from '../../brand/tokens';
import {Grain} from '../../components/fx/Grain';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {Vignette} from '../../components/fx/Vignette';
import {KineticCaptions} from '../../components/hud/KineticCaptions';
import {ramp} from '../../lib/anim';
import {CAPTION_WORDS} from './captions';
import {CARD_FROM, SCENES, SCENE_ORDER, VO_LINES, voEnd, voStart, type SceneKey} from './timeline';

/** a soft dark patch under the spoken words, so they read over any picture */
const CaptionShade: React.FC<{f: number}> = ({f}) => {
  const k = Math.max(0, ...VO_LINES.map((l) => ramp(f, voStart(l.id) - 4, voStart(l.id) + 3) * (1 - ramp(f, Math.min(voEnd(l.id), CARD_FROM - 8) + 6, Math.min(voEnd(l.id), CARD_FROM - 8) + 14))));
  return k <= 0 ? null : <AbsoluteFill style={{opacity: 0.86 * k, background: 'radial-gradient(ellipse 520px 150px at 540px 1405px, rgba(22,21,22,1) 0%, rgba(22,21,22,0.92) 55%, rgba(22,21,22,0) 100%)'}} />;
};
/** No grain, vignette or captions once the screenshot card comes in: it must be perfectly still. */
const Overlay: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= CARD_FROM) return null;
  return <><Vignette strength={0.16} inner={0.7} /><CaptionShade f={f} /><KineticCaptions frame={f} words={CAPTION_WORDS} y={1440} /><Grain frame={f} opacity={0.02} /></>;
};

/**
 * The picture of Ep11: the given scenes at their places in the timeline, under the captions. The episode passes all
 * seven; a dev root (ep11/dev/*.entry.tsx) passes only its own, so that one unfinished scene cannot break another's stills.
 */
export const Ep11Picture: React.FC<{scenes: Partial<Record<SceneKey, React.FC>>}> = ({scenes}) => (
  <AbsoluteFill style={{background: COLORS.bg}}>
    <SvgDefs />
    <AbsoluteFill style={{filter: 'contrast(1.04) saturate(1.05)'}}>
      {SCENE_ORDER.map((k) => { const C = scenes[k]; return C ? <Sequence key={k} name={k} from={SCENES[k].from} durationInFrames={SCENES[k].dur}><C /></Sequence> : null; })}
    </AbsoluteFill>
    <Overlay />
  </AbsoluteFill>
);
