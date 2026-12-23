import React from 'react';
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';
import {ensureFonts} from '../../brand/fonts';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {SeriesOutro} from '../../components/hud/series';
import {Pad, SideTrack} from './scenes/Own';
ensureFonts();
const W: React.FC<{C: React.FC<{f: number}>}> = ({C}) => { const f = useCurrentFrame(); return <AbsoluteFill style={{background: '#111'}}><SvgDefs /><C f={f} /></AbsoluteFill>; };
const V = {width: 1080, height: 1920, fps: 30};
registerRoot(() => (
  <>
    <Composition id="DevSide" component={() => <W C={SideTrack} />} durationInFrames={300} {...V} />
    <Composition id="DevPad" component={() => <W C={Pad} />} durationInFrames={200} {...V} />
    <Composition id="DevEnd" component={() => <W C={({f}) => <SeriesOutro f={f} lines={['RIDE WITH SKILL.', 'NOT EGO.']} />} />} durationInFrames={100} {...V} />
  </>
));
