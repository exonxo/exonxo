import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {Grain} from '../../components/fx/Grain';
import {Halftone} from '../../components/fx/BrandTexture';
import {RiderFront, type ArmPose} from '../../components/characters';
import {HighwaySide} from '../../components/env/HighwaySide';
import {Pebbles, Tufts} from '../../components/env/kit2';
import {FONTS, POST} from '../../brand/tokens';
import {fitSize} from '../../components/hud/metrics';
import {FrameSvg, LOOK, Place, type Who} from '../ep03/scenes/common';

/**
 * Ep01 HOOK thumbnail, R4GE post look over a sunny highway. The Captain is the zoomed-in hero giving
 * the crew's own STOP signal (left arm up in an L, closed fist). The crew stands behind him; the
 * Chaprii thinks it is a hello and waves back: he is "that one guy". The hook asks a question.
 * 1080×1920 (9:16 Reel cover). Everything that must read sits inside the profile grid's 3:4 crop
 * (1080×1440, y 240–1680). R4GE marks are the PNGs, never typeset.
 */
type Guy = {who: Exclude<Who, 'CAPTAIN'>; x: number; y: number; s: number; pose: ArmPose; turn: number; tilt: number};
const GUYS: Guy[] = [
  {who: 'NOMAD', x: 275, y: 1470, s: 2.5, pose: 'idle', turn: 0.2, tilt: 2},
  {who: 'PLAN', x: 125, y: 1545, s: 2.75, pose: 'crossed', turn: 0.3, tilt: -2},
  {who: 'CHAPRII', x: 868, y: 1650, s: 2.6, pose: 'wave', turn: -0.35, tilt: 6},
];
/** slanted top edge of the window (left y, right y) */
const EDGE = {l: 900, r: 826};

export const Ep01HookCover: React.FC = () => {
  const type: React.CSSProperties = {fontFamily: FONTS.headline, fontStretch: FONTS.headlineStretch, fontWeight: 900, color: POST.ink, whiteSpace: 'nowrap', textTransform: 'uppercase'};
  const head = fitSize('GROUP RIDING', 'headline', 950, 160, -0.02);
  return (
    <AbsoluteFill style={{background: POST.red, overflow: 'hidden'}}>
      <SvgDefs />
      <Halftone pitch={14} at="0% 0%" reach="110% 55%" />
      <AbsoluteFill style={{clipPath: `polygon(0 ${EDGE.l}px, 1080px ${EDGE.r}px, 1080px 1920px, 0 1920px)`}}>
        <HighwaySide frame={30} scroll={0} hideForeground speedBlur={0} dhabaSign={false} />
        {/* near shoulder: packed gravel, then grass */}
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
          <path d="M0 1441 L1080 1441 L1080 1920 L0 1920 Z" fill="#C9A878" />
          <path d="M0 1441 L1080 1441 L1080 1456 L0 1456 Z" fill="#8F7552" opacity={0.6} />
          <path d="M0 1690 C 180 1664 330 1700 520 1682 C 720 1662 900 1704 1080 1676 L1080 1920 L0 1920 Z" fill="#5E9E45" />
          <Pebbles y0={1470} y1={1680} n={46} seed={4} light="#E4D2B0" dark="#8F7552" s0={2} s1={7} />
          <Tufts y={1700} n={30} seed={7} h={30} color="#3F7A32" hi="#8CC266" />
          <Tufts y={1850} n={26} seed={9} h={40} color="#3F7A32" hi="#8CC266" />
        </svg>
      </AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <path d={`M0 ${EDGE.l} L1080 ${EDGE.r}`} stroke={POST.ink} strokeWidth={14} />
      </svg>

      {/* series tag: only in the full 9:16 view (above the grid crop) */}
      <div style={{position: 'absolute', left: 0, width: 1080, top: 120, display: 'flex', justifyContent: 'center'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '14px 30px', background: POST.ink, ...type, color: POST.white, fontSize: 30, letterSpacing: '0.14em'}}>
          <span>THE</span>
          <Img src={staticFile('brand/r4ge-wordmark-red.png')} style={{height: 30, display: 'block'}} />
          <span style={{marginRight: '-0.14em'}}>CODE</span>
        </div>
      </div>
      {/* header: logo + episode, then the headline in ink on red */}
      <div style={{position: 'absolute', left: 64, right: 64, top: 272, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
        <Img src={staticFile('brand/r4ge-logo-black.png')} style={{height: 70, display: 'block'}} />
        <span style={{...type, fontSize: 30, letterSpacing: '0.14em', marginRight: '-0.14em'}}>EP. 01</span>
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 362, textAlign: 'center'}}>
        <div style={{...type, fontSize: head, lineHeight: 1, letterSpacing: '-0.02em'}}>GROUP RIDING</div>
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 500, textAlign: 'center'}}>
        <span style={{...type, fontSize: 290, lineHeight: 0.86, letterSpacing: '-0.03em', color: POST.white}}>101</span>
      </div>

      <FrameSvg>
        {GUYS.map((g) => (
          <g key={g.who}>
            <ellipse cx={g.x} cy={g.y} rx={34 * g.s} ry={5 * g.s} fill="#000" opacity={0.25} />
            <Place x={g.x} y={g.y} s={g.s}>
              <RiderFront look={LOOK[g.who]} frame={12} pose={g.pose} headTurn={g.turn} headTilt={g.tilt} energy={0} emote={g.who === 'CHAPRII' ? {kind: 'question', at: 0, dur: 60, size: 1.1} : undefined} />
            </Place>
          </g>
        ))}
        {/* the hero: the Captain, zoomed in, STOP signal up */}
        <Place x={500} y={2130} s={7.1}>
          <RiderFront look={LOOK.CAPTAIN} frame={12} pose="stopL" headTilt={-2} energy={0} />
        </Place>
      </FrameSvg>

      {/* who the episode is about */}
      <div style={{position: 'absolute', left: 738, top: 1462, padding: '8px 18px', background: POST.ink, border: `4px solid ${POST.white}`, transform: 'rotate(-3deg)', ...type, fontSize: 25, letterSpacing: '0.04em', color: POST.white}}>
        THAT ONE GUY
      </div>

      {/* the hook */}
      <div style={{position: 'absolute', left: 0, width: 1080, top: 1548, display: 'flex', justifyContent: 'center'}}>
        <div style={{padding: '16px 34px', background: POST.white, border: `6px solid ${POST.ink}`, borderRadius: 18, boxShadow: `10px 10px 0 ${POST.ink}`, transform: 'rotate(-2deg)'}}>
          <span style={{...type, fontSize: 64, letterSpacing: '-0.01em'}}>
            KNOW <span style={{color: POST.red}}>THIS SIGNAL?</span>
          </span>
        </div>
      </div>
      <Grain frame={3} opacity={0.05} />
    </AbsoluteFill>
  );
};
