import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {Grain} from '../../components/fx/Grain';
import {Halftone, WordmarkWall} from '../../components/fx/BrandTexture';
import {MotoRider} from '../../components/moto';
import {RiderFront, type ArmPose} from '../../components/characters';
import {FONTS, POST} from '../../brand/tokens';
import {fitSize} from '../../components/hud/metrics';
import {BIKE_OF, FrameSvg, LOOK, Place, type Who} from './scenes/common';

/**
 * Ep02 Reel cover, R4GE post look: "EVERY RIDING GROUP / HAS THESE 5 GUYS" in ink on red +
 * halftone, the five guys with their bikes on a charcoal floor, the exhausted Captain in the
 * centre, in front. Everything that must read sits in the profile grid's 3:4 crop (y 240–1680).
 * The R4GE marks are the PNGs, never typeset.
 */
const BIKES: {who: Who; x: number; y: number; s: number}[] = [
  {who: 'NOMAD', x: -150, y: 1215, s: 1.25},
  {who: 'CREATOR', x: 130, y: 1215, s: 1.25},
  {who: 'PLAN', x: 410, y: 1215, s: 1.25},
  {who: 'CHAPRII', x: 690, y: 1215, s: 1.25},
  {who: 'LATIF', x: -20, y: 1290, s: 1.4},
  {who: 'CAPTAIN', x: 560, y: 1290, s: 1.4},
];
const CREW: {who: Who; x: number; y: number; s: number; pose: ArmPose; turn: number; tilt: number}[] = [
  {who: 'CREATOR', x: 255, y: 1700, s: 2.35, pose: 'camera', turn: 0.15, tilt: -2},
  {who: 'PLAN', x: 540, y: 1690, s: 2.3, pose: 'crossed', turn: 0, tilt: 3},
  {who: 'NOMAD', x: 830, y: 1700, s: 2.35, pose: 'shrug', turn: -0.25, tilt: 5},
  {who: 'LATIF', x: 120, y: 1880, s: 2.75, pose: 'phone', turn: 0.2, tilt: -3},
  {who: 'CHAPRII', x: 960, y: 1880, s: 2.75, pose: 'thumbsUp', turn: -0.3, tilt: -4},
];

export const Ep02Cover: React.FC = () => {
  const type: React.CSSProperties = {fontFamily: FONTS.headline, fontStretch: FONTS.headlineStretch, fontWeight: 900, color: POST.ink, whiteSpace: 'nowrap', textTransform: 'uppercase'};
  return (
    <AbsoluteFill style={{background: POST.red, overflow: 'hidden'}}>
      <SvgDefs />
      <Halftone pitch={14} at="100% 10%" reach="120% 60%" />
      {/* charcoal floor the crew stands on (slanted top edge) */}
      <AbsoluteFill style={{clipPath: 'polygon(0 1020px, 1080px 950px, 1080px 1920px, 0 1920px)', background: POST.charcoal}}>
        <WordmarkWall opacity={0.06} />
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 64, right: 64, top: 276, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
        <Img src={staticFile('brand/r4ge-logo-black.png')} style={{height: 74, display: 'block'}} />
        <span style={{...type, fontSize: 30, letterSpacing: '0.14em', marginRight: '-0.14em'}}>EP. 02</span>
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 400, textAlign: 'center'}}>
        <div style={{...type, fontSize: fitSize('EVERY RIDING GROUP', 'headline', 940, 96, -0.01), lineHeight: 1.04, letterSpacing: '-0.01em'}}>EVERY RIDING GROUP</div>
        <div style={{...type, fontSize: fitSize('EVERY RIDING GROUP', 'headline', 940, 96, -0.01), lineHeight: 1.04, letterSpacing: '-0.01em'}}>HAS THESE</div>
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 585, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 26}}>
        <span style={{...type, fontSize: 330, lineHeight: 0.86, letterSpacing: '-0.03em', color: POST.white}}>5</span>
        <span style={{...type, fontSize: 210, lineHeight: 0.86, letterSpacing: '-0.02em'}}>GUYS</span>
      </div>
      <FrameSvg>
        {BIKES.map((b) => (
          <Place key={b.who} x={b.x} y={b.y} s={b.s}>
            <MotoRider variant={BIKE_OF[b.who].variant} livery={BIKE_OF[b.who].livery} look={null} frame={12} speed={0} />
          </Place>
        ))}
        {CREW.map((c) => (
          <Place key={c.who} x={c.x} y={c.y} s={c.s}>
            <RiderFront look={LOOK[c.who]} frame={12} pose={c.pose} headTurn={c.turn} headTilt={c.tilt} energy={0} />
          </Place>
        ))}
        {/* the exhausted Captain, centre front */}
        <Place x={540} y={2010} s={3.6}>
          <RiderFront look={LOOK.CAPTAIN} frame={40} pose="slump" headTilt={-8} headPitch={0.4} energy={0} />
        </Place>
      </FrameSvg>
      {/* series line under the headline (keeps the exhausted Captain clear) */}
      <div style={{position: 'absolute', left: 0, width: 1080, top: 868, display: 'flex', justifyContent: 'center'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '14px 30px', background: POST.ink, ...type, color: POST.white, fontSize: 30, letterSpacing: '0.14em'}}>
          <span>THE</span>
          <Img src={staticFile('brand/r4ge-wordmark-red.png')} style={{height: 30, display: 'block'}} />
          <span style={{marginRight: '-0.14em'}}>CODE</span>
        </div>
      </div>
      <Grain frame={3} opacity={0.05} />
    </AbsoluteFill>
  );
};
