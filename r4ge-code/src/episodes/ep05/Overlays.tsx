import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {POST} from '../../brand/tokens';
import {Grain} from '../../components/fx/Grain';
import {Vignette} from '../../components/fx/Vignette';
import {KineticCaptions} from '../../components/hud/KineticCaptions';
import {SeriesTag} from '../../components/hud/ep02/common';
import {T, pk} from '../../components/edu4/kit';
import {EASE, ramp} from '../../lib/anim';
import {CAPTION_WORDS} from './captions';
import {END, END_HIT, END_LOGO, TITLE} from './cues';

const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>{children}</svg>;

/** ENGINE BRAKING & REV MATCHING: a red band across the frame (no logo opening). */
const TitleBand: React.FC<{f: number}> = ({f}) => {
  const k = ramp(f, TITLE.at, TITLE.hit, EASE.in) * (1 - ramp(f, TITLE.out, TITLE.out + 7, EASE.in));
  const p = 1 + 0.05 * Math.sin(Math.PI * ramp(f, TITLE.hit, TITLE.hit + 7));
  return (
    <Svg>
      <g transform={`translate(${-1200 * (1 - k)} 0) rotate(-3 540 900)`}>
        <rect x={-80} y={610} width={1240} height={560} fill={POST.ink} />
        <rect x={-80} y={630} width={1240} height={520} fill={POST.red} />
        <g transform={`translate(540 890) scale(${p.toFixed(3)}) translate(-540 -890)`}>
          <T x={540} y={790} t="ENGINE BRAKING" size={104} face="head" fill={POST.ink} maxW={940} rc="tb-1" />
          <T x={540} y={890} t="&" size={84} face="head" fill="#FFFFFF" rc="tb-2" />
          <T x={540} y={1006} t="REV MATCHING" size={118} face="head" fill="#FFFFFF" maxW={940} rc="tb-3" />
          <T x={540} y={1096} t="EP. 05" size={44} fill={POST.ink} rc="tb-4" />
        </g>
      </g>
    </Svg>
  );
};

/** Cut to black, then the next episode's title. */
const Teaser: React.FC<{f: number}> = ({f}) => {
  const row = (i: number) => ramp(f, END_HIT + 5 + i * 4, END_HIT + 12 + i * 4, EASE.out);
  const L = ['WHY NEW RIDERS', "SHOULDN'T RIDE", 'AT THE BACK'];
  return (
    <AbsoluteFill style={{background: '#0B0B0C'}}>
      <Svg>
        <g transform={`translate(540 640) scale(${pk(f, END_HIT - 3, 8).toFixed(3)})`}>
          <rect x={-150} y={-62} width={300} height={112} fill={POST.red} />
          <T x={0} y={22} t="EP06" size={82} face="head" fill="#FFFFFF" rc="te-0" />
        </g>
        {L.map((t, i) => <g key={t} opacity={row(i)} transform={`translate(0 ${(26 * (1 - row(i))).toFixed(1)})`}><T x={540} y={816 + i * 108} t={t} size={92} face="head" fill={i === 2 ? POST.red : '#FFFFFF'} maxW={900} rc={`te-${i + 1}`} /></g>)}
        <T x={540} y={1330} t="@r4ge.crew" size={46} fill="#FFFFFF" k={ramp(f, END_LOGO + 8, END_LOGO + 15)} rc="te-h" />
      </Svg>
      <div style={{position: 'absolute', top: 1190, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: ramp(f, END_LOGO, END_LOGO + 7)}}><SeriesTag ink="#FFFFFF" wordmark="red" size={52} ep="" /></div>
    </AbsoluteFill>
  );
};

export const CAPTION_Y = 1340;
export const Ep05Overlays: React.FC<{captions: boolean; grain: boolean}> = ({captions, grain}) => {
  const f = useCurrentFrame();
  const inEnd = f >= END.card;
  return (
    <>
      <Vignette strength={0.2} inner={0.68} />
      {f >= TITLE.at && f < TITLE.out + 8 ? <TitleBand f={f} /> : null}
      {captions && !inEnd ? <KineticCaptions frame={f} words={CAPTION_WORDS} y={CAPTION_Y} /> : null}
      {inEnd ? <Teaser f={f} /> : null}
      {grain && <Grain frame={f} opacity={0.02} rate={2} />}
    </>
  );
};
