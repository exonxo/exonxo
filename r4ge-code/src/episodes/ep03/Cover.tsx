import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {Grain} from '../../components/fx/Grain';
import {Halftone} from '../../components/fx/BrandTexture';
import {MotoRider} from '../../components/moto';
import {RiderFront} from '../../components/characters';
import {TrailEntrance} from '../../components/env/ep03/TrailEntrance';
import {FONTS, POST} from '../../brand/tokens';
import {fitSize} from '../../components/hud/metrics';
import {BIKE_OF, FrameSvg, LOOK, Place} from './scenes/common';

/**
 * Ep03 Reel cover, R4GE post look: "OFF-ROADING 101" in ink + white on red with the halftone, the
 * line "Start with the bike you own." on an ink tape, and a window onto the episode's world below a
 * slanted ink edge: the road ends, the easy dry trail winds away; the Captain stands by his black
 * Ronin, Plan by his green Classic, both looking at the camera. The riders break out over the edge.
 * 1080×1920 (9:16). Everything that must read sits inside the profile grid's 3:4 crop
 * (1080×1440, y 240–1680). The R4GE marks are the PNGs, never typeset.
 */
/** the set sits lower in the window so the trail winding away fills its top half */
const SET_DY = 70;
/** slanted top edge of the window (left y, right y) */
const EDGE = {l: 958, r: 884};
type CoverRider = {who: 'CAPTAIN' | 'PLAN'; x: number; y: number; s: number; pose: 'crossed' | 'handsOnHips'; turn: number; tilt: number; bx: number; by: number; bs: number};
const RIDERS: CoverRider[] = [
  {who: 'CAPTAIN', x: 345, y: 1418, s: 3.0, pose: 'crossed', turn: 0.1, tilt: -3, bx: 112, by: 1478, bs: 2.6},
  {who: 'PLAN', x: 795, y: 1520, s: 3.1, pose: 'handsOnHips', turn: -0.1, tilt: 4, bx: 500, by: 1628, bs: 2.9},
];

export const Ep03Cover: React.FC = () => {
  const type: React.CSSProperties = {fontFamily: FONTS.headline, fontStretch: FONTS.headlineStretch, fontWeight: 900, color: POST.ink, whiteSpace: 'nowrap', textTransform: 'uppercase'};
  const head = fitSize('OFF-ROADING', 'headline', 960, 170, -0.02);
  const sub = 'START WITH THE BIKE YOU OWN.';
  const subSize = fitSize(sub, 'headline', 880, 50, 0);
  return (
    <AbsoluteFill style={{background: POST.red, overflow: 'hidden'}}>
      <SvgDefs />
      <Halftone pitch={14} at="0% 0%" reach="110% 55%" />

      {/* window onto the trail (slanted top edge): the road ends, the easy trail winds away */}
      <AbsoluteFill style={{clipPath: `polygon(0 ${EDGE.l}px, 1080px ${EDGE.r}px, 1080px 1920px, 0 1920px)`}}>
        <AbsoluteFill style={{transform: `translateY(${SET_DY}px) scale(1.08)`, transformOrigin: '540px 1200px'}}>
          <TrailEntrance frame={30} foreground={false} />
        </AbsoluteFill>
      </AbsoluteFill>
      {/* ink edge */}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <path d={`M0 ${EDGE.l} L1080 ${EDGE.r}`} stroke={POST.ink} strokeWidth={14} />
      </svg>

      {/* each rider behind his own bike (helmets break out over the edge): Captain + black Ronin, Plan + green Classic */}
      <FrameSvg>
        {RIDERS.map((r) => (
          <g key={r.who}>
            <ellipse cx={r.bx + 95 * r.bs} cy={r.by + 4} rx={150 * r.bs} ry={9 * r.bs} fill="#000" opacity={0.18} />
            <Place x={r.x} y={r.y} s={r.s}>
              <RiderFront look={LOOK[r.who]} frame={12} pose={r.pose} headTurn={r.turn} headTilt={r.tilt} energy={0} />
            </Place>
            <Place x={r.bx} y={r.by} s={r.bs}>
              <MotoRider variant={BIKE_OF[r.who].variant} livery={BIKE_OF[r.who].livery} look={null} frame={30} speed={0} />
            </Place>
          </g>
        ))}
      </FrameSvg>

      {/* series tag: only in the full 9:16 view (above the grid crop) */}
      <div style={{position: 'absolute', left: 0, width: 1080, top: 120, display: 'flex', justifyContent: 'center'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '14px 30px', background: POST.ink, ...type, color: POST.white, fontSize: 30, letterSpacing: '0.14em'}}>
          <span>THE</span>
          <Img src={staticFile('brand/r4ge-wordmark-red.png')} style={{height: 30, display: 'block'}} />
          <span style={{marginRight: '-0.14em'}}>CODE</span>
        </div>
      </div>
      {/* header: logo + episode */}
      <div style={{position: 'absolute', left: 64, right: 64, top: 300, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
        <Img src={staticFile('brand/r4ge-logo-black.png')} style={{height: 70, display: 'block'}} />
        <span style={{...type, fontSize: 30, letterSpacing: '0.14em', marginRight: '-0.14em'}}>EP. 03</span>
      </div>
      {/* headline */}
      <div style={{position: 'absolute', left: 0, width: 1080, top: 388, textAlign: 'center'}}>
        <div style={{...type, fontSize: head, lineHeight: 1, letterSpacing: '-0.02em'}}>OFF-ROADING</div>
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 518, display: 'flex', justifyContent: 'center'}}>
        <span style={{...type, fontSize: 290, lineHeight: 0.86, letterSpacing: '-0.03em', color: POST.white}}>101</span>
      </div>
      {/* the line, on an ink tape */}
      <div style={{position: 'absolute', left: 0, width: 1080, top: 782, display: 'flex', justifyContent: 'center'}}>
        <div style={{padding: '14px 30px', background: POST.ink, transform: 'rotate(-2.5deg)', boxShadow: '8px 8px 0 rgba(0,0,0,0.25)'}}>
          <span style={{...type, fontSize: subSize, color: POST.white, letterSpacing: '0.01em'}}>
            START WITH THE <span style={{color: POST.red}}>BIKE YOU OWN.</span>
          </span>
        </div>
      </div>
      <Grain frame={3} opacity={0.05} />
    </AbsoluteFill>
  );
};
