import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {Grain} from '../../components/fx/Grain';
import {FormationDiagram} from '../../components/formation';
import {RiderFront} from '../../components/characters/RiderFront';
import {BRO, CAPTAIN, RIDER_ADV, RIDER_TOUR} from '../../components/characters/looks';
import {TeachTitle} from '../../components/hud/Teach';
import {COLORS, FONTS, POST} from '../../brand/tokens';
import {BW_FILTER, Halftone} from '../../components/fx/BrandTexture';
import {FrameSvg, Place} from './scenes/common';

/**
 * Previous full-colour cover, kept as Ep01CoverColour.
 * Instagram Reel cover (1080x1920), ep01 v2 "GROUP RIDING 101".
 * The profile grid crops to 3:4 (y 240–1680): headline, Captain and the diagram all live in that band.
 * Captain stands beside a top-down staggered formation (1s+ offset / 2s+ same track).
 */
export const Ep01CoverColour: React.FC = () => (
  <AbsoluteFill style={{background: COLORS.bg}}>
    <SvgDefs />
    <AbsoluteFill style={{filter: 'contrast(1.06) saturate(1.04)'}}>
      <FormationDiagram
        frame={40}
        secondPx={215}
        leaderY={720}
        bikeScale={1}
        camera={{s: 1.1, fx: 360, fy: 720, x: 330}}
        numbers={1}
        offsetDim={1}
        offsetLabel="1s+"
        sameTrackDim={1}
        sameTrackLabel="2s+"
        wobble={0}
      />
    </AbsoluteFill>
    {/* left shade so the Captain and the headline read over the road */}
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(13,13,13,0.92) 0%, rgba(13,13,13,0.7) 38%, rgba(13,13,13,0) 62%)'}} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(13,13,13,0.95) 12%, rgba(13,13,13,0.55) 36%, rgba(13,13,13,0) 48%)'}} />
    <FrameSvg>
      <Place x={290} y={1545} s={4.0}>
        <RiderFront look={CAPTAIN} frame={12} pose="crossed" headTurn={0.3} headTilt={-4} />
      </Place>
    </FrameSvg>
    <TeachTitle frame={40} lines={['GROUP RIDING', '101']} colors={[COLORS.white, COLORS.red]} y={290} maxSize={150} />
    <div style={{position: 'absolute', left: 0, width: 1080, top: 640, textAlign: 'center', fontFamily: FONTS.body, fontWeight: 600, fontSize: 44, color: 'rgba(245,245,245,0.9)', textShadow: '0 3px 16px rgba(0,0,0,0.7)'}}>
      Know the rules before you ride.
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1600, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22}}>
      <span style={{fontFamily: FONTS.mono, fontWeight: 700, fontSize: 30, color: COLORS.white, letterSpacing: '0.12em'}}>EP 01 ·</span>
      <span style={{fontFamily: FONTS.headline, fontStretch: FONTS.headlineStretch, fontWeight: 900, fontSize: 34, color: COLORS.white}}>THE</span>
      <Img src={staticFile('brand/r4ge-wordmark-red.png')} style={{height: 56}} />
      <span style={{fontFamily: FONTS.headline, fontStretch: FONTS.headlineStretch, fontWeight: 900, fontSize: 34, color: COLORS.white}}>CODE</span>
    </div>
    <Grain frame={3} opacity={0.04} />
  </AbsoluteFill>
);

/**
 * Reel cover in the R4GE post look ("MEET THE CREW" post): red ground with halftone from the top-right,
 * ink display caps, and the crew in black and white, helmets on, breaking the giant "101".
 * Everything that must read sits in the profile grid's 3:4 crop (y 240-1680); the red runs full bleed.
 * The R4GE mark is the PNG, never typeset.
 */
export const Ep01Cover: React.FC = () => {
  const type: React.CSSProperties = {fontFamily: FONTS.headline, fontStretch: FONTS.headlineStretch, fontWeight: 900, color: POST.ink, whiteSpace: 'nowrap', textTransform: 'uppercase'};
  return (
    <AbsoluteFill style={{background: POST.red, overflow: 'hidden'}}>
      <SvgDefs />
      <Halftone pitch={14} at="100% 12%" reach="120% 70%" />
      {/* top bar (inside the 3:4 crop): ink logo left, episode label right */}
      <div style={{position: 'absolute', left: 64, right: 64, top: 276, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
        <Img src={staticFile('brand/r4ge-logo-black.png')} style={{height: 74, display: 'block'}} />
        <span style={{...type, fontSize: 30, letterSpacing: '0.14em', marginRight: '-0.14em'}}>EP. 01</span>
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 440, textAlign: 'center'}}>
        <div style={{...type, fontSize: 98, lineHeight: 1, letterSpacing: '-0.01em'}}>GROUP RIDING</div>
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 548, textAlign: 'center'}}>
        <div style={{...type, fontSize: 430, lineHeight: 0.86, letterSpacing: '-0.03em'}}>101</div>
      </div>
      {/* the crew, B&W, overlapping the bottom of "101" */}
      <AbsoluteFill style={{filter: BW_FILTER}}>
        <FrameSvg>
          <Place x={200} y={1800} s={5.4}>
            <RiderFront look={RIDER_ADV} frame={12} pose="handsOnHips" headTurn={0.35} headTilt={-3} />
          </Place>
          <Place x={880} y={1800} s={5.4}>
            <RiderFront look={RIDER_TOUR} frame={12} pose="crossed" headTurn={-0.35} headTilt={3} />
          </Place>
          <Place x={350} y={1990} s={6.2}>
            <RiderFront look={BRO} frame={12} pose="thumbsUp" headTurn={0.2} headTilt={-4} />
          </Place>
          <Place x={720} y={1990} s={6.2}>
            <RiderFront look={CAPTAIN} frame={12} pose="crossed" headTurn={-0.15} headTilt={2} />
          </Place>
        </FrameSvg>
      </AbsoluteFill>
      {/* series line at the foot of the 3:4 crop */}
      <div style={{position: 'absolute', left: 0, width: 1080, top: 1580, display: 'flex', justifyContent: 'center'}}>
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
