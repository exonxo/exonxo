import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {Grain} from '../../components/fx/Grain';
import {Halftone, WordmarkWall} from '../../components/fx/BrandTexture';
import {RiderFront, type ArmPose} from '../../components/characters';
import {FONTS, POST} from '../../brand/tokens';
import {CREW} from '../../components/hud/ep02/common';
import {fitSize} from '../../components/hud/metrics';
import {FrameSvg, LOOK, Place, type Who} from './scenes/common';

/**
 * Ep02 HOOK thumbnail, R4GE post look (red + halftone, ink type, charcoal floor). The exhausted
 * Captain is the zoomed-in hero in the centre; his five guys stand around him, each with a numbered
 * tag in his own crew accent (the only colour outside red/ink/white). The hook, "WHICH ONE ARE YOU?",
 * drives comments.
 * 1080×1920 (9:16 Reel cover). Everything that must read sits inside the profile grid's 3:4 crop
 * (1080×1440, y 240–1680). R4GE marks are the PNGs, never typeset.
 */
type Guy = {who: Exclude<Who, 'CAPTAIN'>; x: number; y: number; s: number; pose: ArmPose; turn: number; tilt: number; tag: string; tx: number; ty: number; rot: number};
const GUYS: Guy[] = [
  // back pair, over the Captain's shoulders
  {who: 'NOMAD', x: 150, y: 1330, s: 2.2, pose: 'shrug', turn: 0.25, tilt: 4, tag: 'THE NOMAD', tx: 22, ty: 868, rot: -4},
  {who: 'CREATOR', x: 945, y: 1300, s: 2.2, pose: 'camera', turn: -0.3, tilt: -3, tag: 'THE CREATOR', tx: 740, ty: 838, rot: 4},
  // the one judging him from behind
  {who: 'PLAN', x: 790, y: 1450, s: 2.15, pose: 'crossed', turn: -0.35, tilt: 2, tag: 'THE PLANNER', tx: 640, ty: 1000, rot: -3},
  // front pair, in the corners
  {who: 'LATIF', x: 120, y: 1790, s: 2.7, pose: 'phone', turn: 0.25, tilt: -3, tag: 'THE LATE ONE', tx: 14, ty: 1232, rot: 3},
  {who: 'CHAPRII', x: 960, y: 1790, s: 2.7, pose: 'thumbsUp', turn: -0.3, tilt: -4, tag: 'THE CHAPRII', tx: 752, ty: 1232, rot: -3},
];
const NO: Record<Guy['who'], number> = {LATIF: 1, CHAPRII: 2, CREATOR: 3, PLAN: 4, NOMAD: 5};

export const Ep02HookCover: React.FC = () => {
  const type: React.CSSProperties = {fontFamily: FONTS.headline, fontStretch: FONTS.headlineStretch, fontWeight: 900, color: POST.ink, whiteSpace: 'nowrap', textTransform: 'uppercase'};
  const head = fitSize('EVERY RIDING GROUP', 'headline', 860, 84, -0.01);
  return (
    <AbsoluteFill style={{background: POST.red, overflow: 'hidden'}}>
      <SvgDefs />
      <Halftone pitch={14} at="50% 62%" reach="90% 55%" />
      {/* charcoal floor (slanted top edge) */}
      <AbsoluteFill style={{clipPath: 'polygon(0 1240px, 1080px 1180px, 1080px 1920px, 0 1920px)', background: POST.charcoal}}>
        <WordmarkWall opacity={0.06} />
      </AbsoluteFill>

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
        <span style={{...type, fontSize: 30, letterSpacing: '0.14em', marginRight: '-0.14em'}}>EP. 02</span>
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 370, textAlign: 'center'}}>
        <div style={{...type, fontSize: head, lineHeight: 1.04, letterSpacing: '-0.01em'}}>EVERY RIDING GROUP</div>
        <div style={{...type, fontSize: head, lineHeight: 1.04, letterSpacing: '-0.01em'}}>HAS THESE</div>
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 548, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 24}}>
        <span style={{...type, fontSize: 210, lineHeight: 0.86, letterSpacing: '-0.03em', color: POST.white}}>5</span>
        <span style={{...type, fontSize: 136, lineHeight: 0.86, letterSpacing: '-0.02em'}}>GUYS</span>
      </div>

      <FrameSvg>
        {GUYS.map((g) => (
          <Place key={g.who} x={g.x} y={g.y} s={g.s}>
            <RiderFront look={LOOK[g.who]} frame={12} pose={g.pose} headTurn={g.turn} headTilt={g.tilt} energy={0} />
          </Place>
        ))}
        {/* the hero: the exhausted Captain, zoomed in, centre */}
        <Place x={505} y={2330} s={8.3}>
          <RiderFront look={LOOK.CAPTAIN} frame={40} pose="facepalm" headTilt={-7} headPitch={0.3} energy={0} />
        </Place>
      </FrameSvg>

      {/* numbered tags: ink pill + the guy's crew colour */}
      {GUYS.map((g) => {
        const c = CREW[g.who];
        return (
          <div
            key={g.tag}
            style={{
              position: 'absolute',
              left: g.tx,
              top: g.ty,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '7px 18px 7px 7px',
              background: POST.ink,
              borderRadius: 999,
              border: `4px solid ${c.accent}`,
              transform: `rotate(${g.rot}deg)`,
              boxShadow: '0 8px 18px rgba(0,0,0,0.35)',
            }}
          >
            <span style={{...type, width: 42, height: 42, borderRadius: 999, background: c.accent, color: c.on, fontSize: 27, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{NO[g.who]}</span>
            <span style={{...type, fontSize: 24, letterSpacing: '0.05em', color: POST.white}}>{g.tag}</span>
          </div>
        );
      })}

      {/* the Captain's own tag */}
      <div style={{position: 'absolute', left: 0, width: 1080, top: 745, display: 'flex', justifyContent: 'center'}}>
        <div style={{padding: '8px 22px', background: POST.white, border: `4px solid ${POST.ink}`, transform: 'rotate(-2deg)', ...type, fontSize: 26, letterSpacing: '0.08em'}}>
          + THE CAPTAIN WHO SURVIVES THEM
        </div>
      </div>

      {/* the hook */}
      <div style={{position: 'absolute', left: 0, width: 1080, top: 1560, display: 'flex', justifyContent: 'center'}}>
        <div style={{padding: '16px 38px', background: POST.white, border: `6px solid ${POST.ink}`, borderRadius: 18, boxShadow: `10px 10px 0 ${POST.ink}`, transform: 'rotate(-2deg)'}}>
          <span style={{...type, fontSize: 62, letterSpacing: '-0.01em'}}>
            WHICH ONE <span style={{color: POST.red}}>ARE YOU?</span>
          </span>
        </div>
      </div>
      <Grain frame={3} opacity={0.05} />
    </AbsoluteFill>
  );
};
