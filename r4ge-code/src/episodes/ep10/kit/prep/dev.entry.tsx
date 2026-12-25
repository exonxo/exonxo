import React from 'react';
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';
import {ensureFonts} from '../../../../brand/fonts';
import {SvgDefs} from '../../../../components/fx/SvgDefs';
import {MotoRider} from '../../../../components/moto';
import {Place, Stander} from '../../scenes/common';
import {GARAGE, GarageSet} from '../GarageSet';
import {LoadedHunter} from '../luggage';
import {LoadView} from './LoadView';
import {PackLayout} from './PackLayout';
import {OverloadPile} from './Pile';
import {RouteCard, RouteCardMini} from './RouteCard';

/**
 * Check sheets for the prep kit (one sheet per frame):
 *   ENTRY=src/episodes/ep10/kit/prep/dev.entry.tsx SLIM=1 OUT=out/frames/ep10-prep-kit node scripts/stills.mjs Sheet card:0 mini:1
 */
ensureFonts();
const Svg: React.FC<{bg?: string; children: React.ReactNode}> = ({bg = '#D9D2C4', children}) => (
  <AbsoluteFill style={{background: bg}}><SvgDefs /><svg viewBox="0 0 1080 1920" width={1080} height={1920}>{children}</svg></AbsoluteFill>
);
const SHEETS: React.FC[] = [
  () => <Svg><RouteCard /></Svg>,
  () => <Svg><RouteCard k={{route: 0.5, estimate: 1, weather: 0.5, fuel: 0.6, rest: 0, share: 0, night: 0}} y={270} /><RouteCardMini x={360} y={1320} w={360} /></Svg>,
  // 2: the overloaded bike in the garage, with both riders for scale
  () => (
    <GarageSet f={0}>
      <AbsoluteFill><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <Stander who="HUNTER" f={0} x={215 + 47 * GARAGE.pxPerCm} y={GARAGE.floorY - 6} s={GARAGE.pxPerCm} a={{turn: 0.6}} />
        <Place x={215} y={GARAGE.floorY} s={GARAGE.pxPerCm}><MotoRider variant="hunter350" look={null} frame={0} headlight={false} /><OverloadPile f={0} /></Place>
        <Stander who="PLAN" f={0} x={900} y={GARAGE.floorY + 30} s={GARAGE.pxPerCm} a={{pose: 'crossed', turn: -0.7}} />
      </svg></AbsoluteFill>
    </GarageSet>
  ),
  // 3: the packed bike
  () => (
    <GarageSet f={0}>
      <AbsoluteFill><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <Place x={300} y={GARAGE.floorY} s={GARAGE.pxPerCm}><LoadedHunter look={null} frame={0} headlight={false} /></Place>
        <Stander who="HUNTER" f={0} x={130} y={GARAGE.floorY + 24} s={GARAGE.pxPerCm} a={{turn: 0.6}} />
      </svg></AbsoluteFill>
    </GarageSet>
  ),
  // 4: the floor layout; 5, 6, 7: the see-through bike at its start, middle and end
  () => <PackLayout />,
  () => <LoadView f={0} k={{tail: 0, bags: 0, rear: 0, level: 0, loose: 0, strapBad: 0, strapOk: 0}} />,
  () => <LoadView f={5} k={{tail: 1, bags: 1, rear: 1, level: 0.3, loose: 1, strapBad: 1, strapOk: 0}} />,
  () => <LoadView f={9} k={{tail: 1, bags: 1, rear: 1, level: 1, loose: 0, strapBad: 1, strapOk: 1}} />,
];
const Sheet: React.FC = () => { const C = SHEETS[useCurrentFrame()] ?? SHEETS[0]; return <C />; };
registerRoot(() => <Composition id="Sheet" component={Sheet} durationInFrames={40} fps={30} width={1080} height={1920} />);
