import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {Grain} from '../../components/fx/Grain';
import {FormationDiagram} from '../../components/formation';
import {RiderFront} from '../../components/characters/RiderFront';
import {CAPTAIN} from '../../components/characters/looks';
import {TeachTitle} from '../../components/hud/Teach';
import {COLORS, FONTS} from '../../brand/tokens';
import {FrameSvg, Place} from './scenes/common';

/**
 * Instagram Reel cover (1080x1920), ep01 v2 "GROUP RIDING 101".
 * The profile grid crops to 3:4 (y 240–1680): headline, Captain and the diagram all live in that band.
 * Captain stands beside a top-down staggered formation (1s+ offset / 2s+ same track).
 */
export const Ep01Cover: React.FC = () => (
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
