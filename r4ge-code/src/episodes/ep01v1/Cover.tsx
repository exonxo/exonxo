import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {Grain} from '../../components/fx/Grain';
import {HighwaySide, HIGHWAY} from '../../components/env/HighwaySide';
import {MotoRider, BIKE} from '../../components/moto';
import {BRO} from '../../components/characters/looks';
import {Headline} from '../../components/hud/Headline';
import {COLORS, FONTS} from '../../brand/tokens';
import {Place, toPx} from './scenes/common';

/**
 * Instagram Reel cover (1080x1920). The profile grid crops to 3:4 (y 240–1680),
 * so the headline, Bro and the red tracking box all live inside that band.
 */
export const Ep01Cover: React.FC = () => {
  const s = 3.4;
  const x = 150;
  const g = HIGHWAY.laneY.near + 60;
  const h = toPx(x, g, s, BIKE.sport.pose.head as [number, number]);
  const box = 190;
  return (
    <AbsoluteFill style={{background: COLORS.bg}}>
      <SvgDefs />
      <AbsoluteFill style={{filter: 'contrast(1.06) saturate(1.04)'}}>{/* v2: same light grade as the episode (no vintage desaturation) */}
        <HighwaySide frame={20} scroll={1400} dhabaSign={false}>
          <Place x={x} y={g} s={s}>
            <MotoRider variant="sport" look={BRO} frame={20} speed={60} motionBlur headTilt={10} />
          </Place>
        </HighwaySide>
      </AbsoluteFill>
      {/* BRO CAM tracking box */}
      <div
        style={{
          position: 'absolute',
          left: h.x - box / 2,
          top: h.y - box / 2,
          width: box,
          height: box,
          border: `6px solid ${COLORS.red}`,
          boxShadow: `0 0 0 3px ${COLORS.bg}, 0 0 40px ${COLORS.red}88`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: h.x - box / 2,
          top: h.y - box / 2 - 54,
          background: COLORS.red,
          color: COLORS.white,
          fontFamily: FONTS.mono,
          fontWeight: 700,
          fontSize: 30,
          padding: '6px 14px',
          letterSpacing: '0.06em',
        }}
      >
        ● REC BRO CAM
      </div>
      <Headline frame={40} lines={['BRO THINKS', "HE'S THE MAIN", 'CHARACTER']} highlight={[2]} y={560} maxSize={150} burst="none" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1545, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22}}>
        <span style={{fontFamily: FONTS.mono, fontWeight: 700, fontSize: 30, color: COLORS.white, letterSpacing: '0.12em'}}>EP 01 ·</span>
        <span style={{fontFamily: FONTS.headline, fontStretch: FONTS.headlineStretch, fontWeight: 900, fontSize: 34, color: COLORS.white}}>THE</span>
        <Img src={staticFile('brand/r4ge-wordmark-red.png')} style={{height: 64}} />
        <span style={{fontFamily: FONTS.headline, fontStretch: FONTS.headlineStretch, fontWeight: 900, fontSize: 34, color: COLORS.white}}>CODE</span>
      </div>
      <Grain frame={3} opacity={0.05} />
    </AbsoluteFill>
  );
};
