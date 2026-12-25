import React from 'react';
import {AbsoluteFill} from 'remotion';
import {HUNTER} from '../../../components/characters/looks';
import {C4, Pill, T} from '../../../components/edu4/kit';
import {Dhaba, DHABA} from '../../../components/env/Dhaba';
import {SeriesIntro} from '../../../components/hud/series';
import {EASE, pop, ramp} from '../../../lib/anim';
import {HeadlineScrim} from '../../ep01/scenes/common';
import {Focus, FrameSvg, Stander, bt, mix, useSF, w} from './common';

/**
 * Scene 1, the chai stall. Newbie announces his first solo ride with the route on his phone; the Classic rider asks
 * six things he has not thought about. Each question stays on screen as a chip, and the phone sinks a little with each.
 * The series band carries the title over the opening line and slides away before the questions.
 */
const S = 'stall' as const;
const L = {
  solo: bt(S, 'h01_solo'), smug: bt(S, 'smug'), tyres: bt(S, 'p01_tyres'), umm: bt(S, 'h02_umm'), blank: bt(S, 'blank'),
  list: bt(S, 'p02_list'), sink: bt(S, 'sink'), cab: bt(S, 'p03_cab'), after: bt(S, 'after'),
};
/** the phone insert: from "Siliguri" to just before "I'll reach by lunchtime" */
const INS = {from: w(S, 'h01_solo', 'SILIGURI') - 3, to: w(S, 'h01_solo', "I'LL") - 4};
const BAND_OUT = L.smug.from - 6;
/** the six questions, each on its spoken word, in the two rows above the riders' heads */
const CHIPS: {t: string; at: number; x: number; y: number}[] = [
  {t: 'TYRES?', at: L.tyres.from + 2, x: 262, y: 316},
  {t: 'FUEL STOPS?', at: w(S, 'p02_list', 'FUEL'), x: 262, y: 412},
  {t: 'ROUTE?', at: w(S, 'p02_list', 'ROUTE'), x: 262, y: 508},
  {t: 'PUNCTURE KIT?', at: w(S, 'p02_list', 'PUNCTURE'), x: 748, y: 316},
  {t: 'WEATHER?', at: w(S, 'p02_list', 'WEATHER'), x: 748, y: 412},
  {t: 'EMERGENCY CONTACTS?', at: w(S, 'p02_list', 'EMERGENCY'), x: 748, y: 508},
];
/** sounds for the lead's sound map (local frames) */
export const CUES_STALL: {at: number; kind: string}[] = [
  {at: INS.from, kind: 'whoosh'}, {at: BAND_OUT, kind: 'band'}, ...CHIPS.map((c) => ({at: c.at, kind: 'chip'})), {at: L.after.from + 2, kind: 'crickets'},
];

/** Our own plain route screen (no app is copied): one line north from Kolkata to Siliguri. */
const PhoneRoute: React.FC<{k: number; f: number}> = ({k, f}) => {
  if (k <= 0.001) return null;
  const draw = ramp(f, INS.from + 6, INS.from + 40, EASE.inOut);
  const path = 'M 0 210 C -60 120 70 70 20 -10 C -30 -80 60 -130 10 -200';
  const len = 560;
  const chip = pop(f - (INS.from + 30));
  return (
    <g transform={`translate(540 ${(900 + (1 - k) * 260).toFixed(1)}) scale(${(0.82 + 0.18 * k).toFixed(3)})`} opacity={Math.min(1, k * 1.4)}>
      {/* the hand that holds it: his blue glove comes up from below with the phone */}
      <path d="M -236 520 L -236 250 C -236 214 -214 196 -190 200 L 150 330 C 196 350 206 400 196 520 Z" fill={HUNTER.gloves.base} stroke={C4.ink} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -150 520 L -150 430 M -70 520 L -70 440" stroke={HUNTER.gloves.knuckle} strokeWidth={8} strokeLinecap="round" />
      <rect x={-215} y={-380} width={430} height={770} rx={54} fill="#17181B" stroke={C4.ink} strokeWidth={6} />
      <rect x={-193} y={-352} width={386} height={714} rx={34} fill="#EEF1EA" />
      {/* a quiet map: fields, a river, the route */}
      <path d="M -193 80 C -90 40 40 130 193 70 L 193 150 C 60 200 -80 110 -193 160 Z" fill="#CFE3EC" />
      <path d="M -193 -210 C -100 -250 60 -190 193 -230 L 193 -352 L -193 -352 Z" fill="#DCE7D2" />
      <path d={path} fill="none" stroke="#C9CFC6" strokeWidth={16} strokeLinecap="round" />
      <path d={path} fill="none" stroke={C4.red} strokeWidth={10} strokeLinecap="round" strokeDasharray={`${len} ${len}`} strokeDashoffset={len * (1 - draw)} />
      <circle cx={0} cy={210} r={17} fill="#FFFFFF" stroke={C4.ink} strokeWidth={6} />
      <g opacity={ramp(f, INS.from + 34, INS.from + 42)}>
        <path d="M 10 -200 m 0 6 c -22 -30 -30 -40 -30 -56 a 30 30 0 1 1 60 0 c 0 16 -8 26 -30 56 z" fill={C4.red} stroke={C4.ink} strokeWidth={5} strokeLinejoin="round" />
        <circle cx={10} cy={-250} r={10} fill="#FFFFFF" />
      </g>
      <T x={0} y={290} t="KOLKATA" size={44} face="head" fill={C4.ink} maxW={340} rc="st-kol" />
      <g opacity={ramp(f, INS.from + 34, INS.from + 42)}><T x={0} y={-296} t="SILIGURI" size={44} face="head" fill={C4.ink} maxW={340} rc="st-sil" /></g>
      <g transform={`translate(0 40) scale(${chip.toFixed(3)})`}>
        <rect x={-168} y={-44} width={336} height={88} rx={18} fill={C4.ink} />
        <T x={0} y={-2} t="ABOUT 550 KM" size={38} face="head" fill="#FFFFFF" maxW={300} rc="st-km" />
        <T x={0} y={30} t="ROUTE-DEPENDENT" size={20} fill="#C9CED6" maxW={300} rc="st-rd" />
      </g>
      {/* thumb over the lower edge */}
      <path d="M -226 300 C -180 270 -128 290 -132 336 C -136 374 -190 386 -226 372 Z" fill={HUNTER.gloves.base} stroke={C4.ink} strokeWidth={6} strokeLinejoin="round" />
      {[150, 214, 278].map((yy) => <rect key={yy} x={186} y={yy} width={52} height={54} rx={22} fill={HUNTER.gloves.base} stroke={C4.ink} strokeWidth={6} />)}
    </g>
  );
};

export const StallScene: React.FC = () => {
  const f = useSF();
  const y = DHABA.groundY, s = DHABA.pxPerCm * 0.96;
  // the insert: the two-shot blurs back, the phone comes up from his hand, then goes back down
  const ins = ramp(f, INS.from, INS.from + 9, EASE.out) * (1 - ramp(f, INS.to - 7, INS.to, EASE.in));
  // Newbie: proud with the phone up; every question lowers it and him a little
  const asked = CHIPS.reduce((n, c) => n + ramp(f, c.at, c.at + 10, EASE.out), 0) / CHIPS.length;
  const down = Math.max(asked, ramp(f, L.sink.from, L.sink.end));
  const proud = ramp(f, INS.to, INS.to + 8) * (1 - ramp(f, L.tyres.from, L.tyres.from + 8));
  const ummTilt = ramp(f, L.umm.from - 2, L.umm.from + 6) * (1 - ramp(f, L.list.from, L.list.from + 12));
  // the Classic rider: drinking his chai, turns to him on "lunchtime", to us for the last line
  const turnToHim = ramp(f, w(S, 'h01_solo', 'LUNCHTIME') - 2, L.smug.from + 8, EASE.inOut);
  const toUs = ramp(f, L.cab.from + 44, L.cab.from + 58, EASE.inOut) * (1 - ramp(f, L.after.from + 2, L.after.from + 14, EASE.inOut));
  const zoom = mix(1.78, 1.96, ramp(f, 0, L.after.end, EASE.out));
  return (
    <AbsoluteFill style={{background: '#9FC0CF'}}>
      <AbsoluteFill style={{filter: ins > 0.01 ? `blur(${(ins * 9).toFixed(1)}px) brightness(${(1 - 0.28 * ins).toFixed(3)})` : undefined}}>
        <Focus s={zoom} px={640} py={1180} cy={930}>
          <Dhaba frame={f} />
          <FrameSvg>
            <Stander who="HUNTER" f={f} x={520} y={y} s={s} a={{
              pose: down > 0.02 ? 'idle' : 'phone', from: 'phone', k: down > 0.02 ? Math.min(1, down * 0.92) : 1,
              turn: mix(0.5, 0.1, down), pitch: mix(0, 0.5, down) * (1 - 0.6 * ummTilt), tilt: -4 * proud + 5 * ummTilt, tic: false,
              emote: f >= L.umm.from ? (f < L.sink.from ? {kind: 'sweat', at: L.umm.from + 2, dur: L.list.from - L.umm.from + 30} : {kind: 'dizzy', at: L.sink.from + 2, dur: 60}) : (proud > 0 ? {kind: 'sparkle', at: INS.to + 2, dur: 40} : undefined),
            }} />
            <Stander who="PLAN" f={f + 9} x={772} y={y + 12} s={s} a={{
              pose: 'chai', turn: mix(0, -0.8, turnToHim) * (1 - toUs), tilt: 3 * toUs, tic: false,
              emote: f >= L.smug.from && f < L.tyres.from + 20 ? {kind: 'dots', at: L.smug.from, dur: 44} : undefined,
            }} />
          </FrameSvg>
        </Focus>
      </AbsoluteFill>
      <HeadlineScrim k={0.9 * ramp(f, CHIPS[0].at - 6, CHIPS[0].at + 4)} top={170} height={470} />
      <FrameSvg>
        <PhoneRoute k={ins} f={f} />
        {CHIPS.map((c, i) => {
          const k = pop(f - c.at);
          return k <= 0.01 ? null : <g key={c.t} transform={`translate(${c.x} ${c.y}) scale(${k.toFixed(3)}) translate(${-c.x} ${-c.y})`}><Pill x={c.x} y={c.y} t={c.t} size={c.t.length > 14 ? 31 : 42} face="head" bg={f < (CHIPS[i + 1]?.at ?? L.sink.from) ? C4.red : '#F1EDE4'} fg={f < (CHIPS[i + 1]?.at ?? L.sink.from) ? '#FFFFFF' : C4.ink} rc={`st-chip-${i}`} /></g>;
        })}
      </FrameSvg>
      <SeriesIntro f={f} ep="EP. 10" title={['YOUR FIRST', 'SOLO RIDE']} out={BAND_OUT} />
    </AbsoluteFill>
  );
};
