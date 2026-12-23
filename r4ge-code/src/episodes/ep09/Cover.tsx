import React from 'react';
import {AbsoluteFill} from 'remotion';
import {POST} from '../../brand/tokens';
import {RiderFront} from '../../components/characters';
import {C4, Pill, T} from '../../components/edu4/kit';
import {Viewpoint} from '../../components/env/Viewpoint';
import {Halftone} from '../../components/fx/BrandTexture';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {SeriesTag} from '../../components/hud/ep02/common';
import {MotoRider} from '../../components/moto';
import {CuttingChai, HOLD, WaterBottle} from '../../components/props/ep09';
import {BIKE9, LOOK9} from './cast';
import {Focus, FrameSvg, Place} from './scenes/common';

/**
 * Reel cover. Instagram shows the centre 4:5 (y 285 to 1635) in the feed and the centre 3:4 on the grid: the headline
 * and all five riders sit inside the 4:5. Priya stands by her R15 at the viewpoint; the three keep a polite distance with
 * a cloth, a camera and tripod, chai and water; the Classic rider, front corner, has turned to the viewer.
 */
const F = 40;
const shadow = (x: number, y: number, rx: number) => <ellipse cx={x - rx * 0.25} cy={y + 4} rx={rx} ry={rx * 0.13} fill="#2B2440" opacity={0.26} />;
export const Ep09Cover: React.FC = () => (
  <AbsoluteFill style={{background: POST.red, overflow: 'hidden'}}>
    <SvgDefs />
    <AbsoluteFill>
      <Focus s={1.5} px={600} py={1196} cy={1010}><Viewpoint frame={F} light={0.7} noSign noMilestone /></Focus>
    </AbsoluteFill>
    <FrameSvg>
      {/* her bike, side-on; Latif has gone round the far side of it with the refreshments */}
      {shadow(800, 1318, 100)}
      <Place x={800} y={1318} s={2.46}>
        <RiderFront look={LOOK9.LATIF} frame={F} pose="offerBoth" headTurn={-0.5} headTilt={-3} tic={false} energy={0}
          hold={{both: {w: 34, node: <g><g transform="translate(-17 -7)"><WaterBottle anchor="grip" /></g><g transform="translate(17 -8) scale(1.7)"><CuttingChai anchor="grip" frame={F} /></g></g>}}} />
      </Place>
      {shadow(516, 1402, 320)}
      <Place x={300} y={1402} s={2.62}><MotoRider {...BIKE9.PRIYA} look={null} frame={F} speed={0} /></Place>
      {/* Priya, a step in front of her bike */}
      {shadow(452, 1448, 86)}
      <Place x={452} y={1448} s={2.86}><RiderFront look={LOOK9.PRIYA} frame={F} pose="idle" headTurn={0.12} tic={false} /></Place>
      {/* the R15 rider with his cloth, the Creator with camera and tripod */}
      {shadow(106, 1452, 88)}
      <Place x={106} y={1452} s={2.7}><RiderFront look={LOOK9.CHAPRII} frame={F} pose="offer" hold={{main: HOLD.clothHanging(F)}} tic={false} energy={0} /></Place>
      {shadow(968, 1488, 88)}
      <Place x={968} y={1488} s={2.7}><RiderFront look={LOOK9.CREATOR} frame={F} pose="camera" headTurn={-0.35} tic={false} energy={0} /></Place>
      {/* the Classic rider, front corner, arms crossed, looking at you */}
      <Place x={190} y={2050} s={4}><RiderFront look={LOOK9.PLAN} frame={F} pose="crossed" headTurn={0} tic={false} contactShadow={false} emote={{kind: 'dots', at: 0, dur: 400, side: 1, size: 1}} /></Place>
    </FrameSvg>
    <AbsoluteFill style={{height: 760, background: POST.red}}><Halftone pitch={14} at="100% 0%" reach="120% 70%" /></AbsoluteFill>
    <FrameSvg>
      <rect x={0} y={754} width={1080} height={12} fill={POST.ink} />
      <T x={64} y={470} t="WHEN SHE" size={150} face="head" anchor="start" maxW={952} fill={POST.ink} rc="c9-1" />
      <T x={64} y={592} t="JOINS" size={150} face="head" anchor="start" maxW={952} fill="#FFFFFF" rc="c9-2" />
      <T x={64} y={714} t="THE RIDE" size={150} face="head" anchor="start" maxW={952} fill="#FFFFFF" rc="c9-3" />
      <Pill x={700} y={1580} t="BREAKFAST RIDE?" size={50} face="head" bg={C4.ink} rc="c9-4" />
    </FrameSvg>
    <div style={{position: 'absolute', top: 300, left: 64}}><SeriesTag ep="EP. 09" ink={POST.ink} wordmark="white" size={40} /></div>
  </AbsoluteFill>
);
