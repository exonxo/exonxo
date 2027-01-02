import React from 'react';
import {useCurrentFrame} from 'remotion';
import {FONTS, POST} from '../../brand/tokens';
import {EASE, ramp} from '../../lib/anim';
import {Grain} from '../../components/fx/Grain';
import {Vignette} from '../../components/fx/Vignette';
import {KineticCaptions} from '../../components/hud/KineticCaptions';
import {EndCardEp02, INTRO, IntroCard, ItineraryToast, TitleCard} from '../../components/hud/ep02';
import {CAPTION_WORDS, TRANSLATIONS} from './captions';
import {CARDS, END, END_BEATS, END_DUR, LATER, TITLE, TOASTS, type CrewKey} from './cues';
import {BW_FILTER} from '../../components/fx/BrandTexture';
import {AbsoluteFill} from 'remotion';
import {DhabaFreeze} from './scenes/S7Dhaba';

/** English meaning under a Bengali line (the romanised words are the caption above). */
const TranslationStrip: React.FC<{f: number}> = ({f}) => {
  const t = TRANSLATIONS.find((x) => f >= x.from && f < x.to);
  if (!t) return null;
  const k = Math.min(ramp(f, t.from + 4, t.from + 10, EASE.out), 1 - ramp(f, t.to - 6, t.to, EASE.in));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1548, display: 'flex', justifyContent: 'center', opacity: k}}>
      <div
        style={{
          maxWidth: 820,
          padding: '12px 26px',
          borderRadius: 14,
          background: 'rgba(22,21,22,0.78)',
          color: POST.white,
          fontFamily: FONTS.post,
          fontWeight: 600,
          fontSize: 38,
          lineHeight: 1.25,
          textAlign: 'center',
          transform: `translateY(${((1 - k) * 12).toFixed(1)}px)`,
        }}
      >
        <span style={{color: POST.muted, fontWeight: 500, fontSize: 28, letterSpacing: 2, display: 'block', marginBottom: 2}}>BENGALI · TRANSLATION</span>
        {t.text}
      </div>
    </div>
  );
};

/** Cards alternate sides so consecutive freezes don't feel copy-pasted. */
const CARD_ALIGN: Record<CrewKey, 'left' | 'right'> = {LATIF: 'left', CHAPRII: 'right', CREATOR: 'left', PLAN: 'right', NOMAD: 'left'};
const CARD_Y: Record<CrewKey, number> = {LATIF: 560, CHAPRII: 560, CREATOR: 560, PLAN: 560, NOMAD: 560};

export const Ep02Overlays: React.FC<{captions: boolean; grain: boolean}> = ({captions, grain}) => {
  const f = useCurrentFrame();
  const inEnd = f >= END.card + END_BEATS.outAt;
  const inChat = f >= LATER.at && f < LATER.end; // full-screen phone: no burned-in captions over it
  return (
    <>
      <Vignette strength={0.34} inner={0.6} />
      {/* title band (the frame prop is LOCAL: 0 = band drop) */}
      {f >= TITLE.at && f < TITLE.out + 12 && <TitleCard frame={f - TITLE.at} outAt={TITLE.out - TITLE.at} />}
      {(Object.keys(CARDS) as CrewKey[]).map((k) => (
        <IntroCard key={k} frame={f} at={CARDS[k].at} exitAt={CARDS[k].out} data={INTRO[k]} align={CARD_ALIGN[k]} y={CARD_Y[k]} />
      ))}
      <ItineraryToast frame={f} at={TOASTS.delayed.at} exitAt={TOASTS.delayed.out} subject="DEPARTURE" status="DELAYED" tag="UPDATE #1" />
      <ItineraryToast frame={f} at={TOASTS.extended.at} exitAt={TOASTS.extended.out} subject="5-MIN BREAK" status="EXTENDED" tag="UPDATE #4" />
      {captions && !inEnd && !inChat && <KineticCaptions frame={f} words={CAPTION_WORDS} y={1340} />}
      {captions && <TranslationStrip f={f} />}
      {f >= END.card && (
        <EndCardEp02
          frame={f - END.card}
          duration={END_DUR}
          beats={END_BEATS}
          backdrop={
            <AbsoluteFill style={{filter: BW_FILTER}}>
              <DhabaFreeze frame={49} />
              <AbsoluteFill style={{background: 'rgba(22,21,22,0.62)'}} />
            </AbsoluteFill>
          }
        />
      )}
      {grain && <Grain frame={f} opacity={0.022} rate={2} />}
    </>
  );
};
