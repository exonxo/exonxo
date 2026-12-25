import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C4} from '../../../../components/edu4/kit';
import {DHABA, Dhaba} from '../../../../components/env/Dhaba';
import {FrameSvg, Stander, type Act} from '../../scenes/common';

/**
 * THE OTHER END OF THE CALL: the Classic rider at the tea stall where the episode began, phone held up in front of his
 * chin bar (helmet on, as always), in a rounded window over Newbie's shot. `dusk` dims the stall for the evening call.
 * (x, y) = the window's top left corner, `z` = how far the stall is zoomed in it; `k` 0..1 pops it in; `talk` makes his helmet bob with his words.
 */
export const StallCall: React.FC<{f: number; k: number; x?: number; y?: number; w?: number; h?: number; z?: number; dusk?: boolean; talk?: boolean; a?: Act}> = ({f, k, x = 560, y = 276, w = 448, h = 400, z = 1.28, dusk, talk, a}) => {
  if (k <= 0.01) return null;
  const kk = Math.min(1, k);
  // the set point that sits in the middle of the window: his chest, where the stall scene stood him
  const px = 905, py = DHABA.groundY + 12 - 136 * DHABA.pxPerCm * 0.96;
  const bob = talk ? Math.sin(f * 0.55) * 0.045 + Math.sin(f * 0.21) * 0.03 : 0;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 40, overflow: 'hidden', transform: `scale(${(0.86 + 0.14 * k).toFixed(3)})`, transformOrigin: '50% 50%', opacity: kk, boxShadow: `0 0 0 8px ${C4.ink}, 0 18px 40px rgba(0,0,0,0.45)`, background: '#1B2230'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(${(w / 2 - px * z).toFixed(1)}px, ${(h / 2 - py * z).toFixed(1)}px) scale(${z})`}}>
          <AbsoluteFill style={dusk ? {filter: 'brightness(0.62) saturate(0.8)'} : undefined}><Dhaba frame={f} /></AbsoluteFill>
          {dusk ? <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(60,52,120,0.5) 0%, rgba(214,120,70,0.34) 62%, rgba(40,44,90,0.5) 100%)', mixBlendMode: 'multiply'}} /> : null}
          <FrameSvg>
            <Stander who="PLAN" f={f + 9} x={px} y={DHABA.groundY + 12} s={DHABA.pxPerCm * 0.96} a={{pose: 'phone', pitch: -0.1 + bob, ...a}} />
          </FrameSvg>
          {dusk ? <AbsoluteFill style={{background: 'rgba(30,34,84,0.26)', mixBlendMode: 'multiply'}} /> : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};
