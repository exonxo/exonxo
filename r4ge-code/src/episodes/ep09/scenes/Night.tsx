import React from 'react';
import {AbsoluteFill} from 'remotion';
import {T, faceWidth, pk} from '../../../components/edu4/kit';
import {HelmetFrontV3} from '../../../components/characters/v3';
import {skelOf} from '../../../components/characters/v3/build';
import {EASE, hash, ramp, shake} from '../../../lib/anim';
import {CHAT, Composer} from '../../ep08/chat';
import {LOOK9, PRIYA} from '../cast';
import {Cam, Focus, FrameSvg, Stander, bt, mix, useSF, w} from './common';
import {TimeCard, TyreIris} from './nightCard';
import {Bolt, CAP_AT, LightDefs, Rain, StormSet, StormSky} from './nightStorm';

const card = bt('night', 'card'), buzz = bt('night', 'buzz'), h01 = bt('night', 'h01_join'), push = bt('night', 'push'), ohno = bt('night', 'h02_ohno'), thunder = bt('night', 'thunder');
/** Cut points: wide -> medium -> phone -> helmet -> doom. */
const MED = buzz.from + 17, PHONE = buzz.end, HELMET = push.from, DOOM = thunder.from;

/** Sound cues, LOCAL frames. */
export const CARD_AT = card.from;
export const BUZZ_AT = [buzz.from + 6, buzz.from + 13, PHONE + 2];
export const MSG_AT = PHONE + 2;
/** a crack over the wide shot; a soft far one behind the phone; the big one */
export const LIGHTNING_AT = [buzz.from + 2, h01.from + 42, DOOM];

/** One flash = one rise, one slow fall: never a flicker, and never closer than a second and a half apart. */
const flashK = (f: number, at: number, tau = 4) => (f < at ? 0 : Math.exp(-(f - at) / tau));
const buzzX = (f: number) => BUZZ_AT.reduce((a, b) => a + (f >= b && f < b + 5 ? (f % 2 ? 1 : -1) : 0), 0);

/** where his phone is in the wide set: in the pocket, and up in his hand */
const POCKET = {x: CAP_AT.x + 15 * CAP_AT.s, y: CAP_AT.y - 96 * CAP_AT.s}, HAND = {x: CAP_AT.x + 8.5 * CAP_AT.s, y: CAP_AT.y - 149 * CAP_AT.s};

/* ---------- 2. the storm: wide, then in on the phone's light ---------- */
const Storm: React.FC<{f: number}> = ({f}) => {
  const med = f >= MED;
  const k = ramp(f, MED - 5, MED + 5, EASE.inOut);
  const j = buzzX(f);
  const lit = ramp(f, BUZZ_AT[0], BUZZ_AT[0] + 2);
  const set = (
    <StormSet f={f} flash={0.8 * flashK(f, LIGHTNING_AT[0])} cap={{pose: 'phone', from: 'pocket', k, tic: false}} more={{propAt: 0.12}}
      phone={{x: mix(POCKET.x, HAND.x, k) + j * 3, y: mix(POCKET.y, HAND.y, k), k: lit * mix(0.75, 1, k), r: mix(130, 260, k)}}
      bolts={<Bolt x={560} y1={1050} seed={21} k={flashK(f, LIGHTNING_AT[0], 2.4)} w={13} />} />
  );
  return (
    <AbsoluteFill>
      {med ? <Focus s={2.3 + 0.2 * ramp(f, MED, PHONE, (t) => t)} px={285} py={735} cx={540} cy={800}>{set}</Focus>
        : <Focus s={1.02 + 0.09 * ramp(f, card.end - 8, MED, (t) => t)} px={480} py={1000} cx={540} cy={1000}>{set}</Focus>}
      <Rain f={f} />
    </AbsoluteFill>
  );
};

/* ---------- 3. her message, spoken by her: the whole text is there at once, each word lights as she says it ---------- */
const WORDS: {t: string; at: number}[][] = [
  [{t: 'Hi!', at: w('night', 'h01_join', 'HI')}],
  [{t: 'Can', at: w('night', 'h01_join', 'CAN')}, {t: 'I', at: w('night', 'h01_join', 'I', 2)}, {t: 'join', at: w('night', 'h01_join', 'JOIN')}],
  [{t: "Sunday's", at: w('night', 'h01_join', 'SUNDAY')}, {t: 'ride?', at: w('night', 'h01_join', 'RIDE')}],
];
const MS = 98;
const FROM = {color: '#FF7AB8'};
const PhoneShot: React.FC<{f: number}> = ({f}) => {
  const t = f - PHONE, j = buzzX(f);
  const k = pk(f, MSG_AT - 1, 5);
  const z = 1.0 + 0.05 * ramp(f, PHONE, HELMET, (x) => x);
  const bx = 96, by = 590, bw = 888, bh = 478;
  return (
    <AbsoluteFill>
      <Cam s={1.5} y={-160}><StormSky f={f} flash={0.4 * flashK(f, LIGHTNING_AT[1], 6)} /></Cam>
      <Rain f={f} near={false} />
      <Cam s={z} fy={820} x={j * 9 + Math.sin(t * 0.06) * 6} y={Math.cos(t * 0.05) * 7} r={-1.1 + Math.sin(t * 0.045) * 0.7 + j * 0.5}>
        <FrameSvg>
          <LightDefs />
          <defs><clipPath id="n9-scr"><rect x={56} y={206} width={968} height={1500} rx={74} /></clipPath></defs>
          <rect x={20} y={170} width={1040} height={1572} rx={110} fill="#9CC4FF" opacity={0.35} filter="url(#n9-soft)" />
          <rect x={30} y={180} width={1020} height={1552} rx={100} fill="#08090C" stroke="#5A6478" strokeWidth={6} />
          <g clipPath="url(#n9-scr)">
            <rect x={56} y={206} width={968} height={1500} fill={CHAT.bg} />
            <rect x={56} y={206} width={968} height={244} fill="#1E1E21" />
            <clipPath id="n9-av"><circle r={64} /></clipPath>
            <g transform="translate(166 348)"><circle r={64} fill="#3A3A40" /><g clipPath="url(#n9-av)"><g transform="scale(2.95)"><HelmetFrontV3 look={PRIYA} frame={0} /></g></g><circle r={64} fill="none" stroke={FROM.color} strokeWidth={5} /></g>
            <T x={256} y={342} t="PRIYA" size={64} face="head" anchor="start" fill="#FFFFFF" rc="nm-h" />
            <T x={258} y={396} t="UNKNOWN NUMBER" size={36} anchor="start" fill="#C4C4CA" rc="nm-u" />
            <T x={540} y={530} t="SATURDAY, 9:31 PM" size={30} fill={CHAT.dim} rc="nm-d" />
            <g opacity={Math.min(1, k * 1.6)} transform={`translate(${bx} ${by + bh}) scale(${(0.7 + 0.3 * k).toFixed(3)}) translate(${-bx} ${-(by + bh)})`}>
              <rect x={bx} y={by} width={bw} height={bh} rx={44} fill="#34343A" stroke="rgba(255,255,255,0.14)" strokeWidth={3} />
              <T x={bx + 44} y={by + 72} t="PRIYA" size={42} anchor="start" fill={FROM.color} rc="nm-b" />
              {WORDS.map((ln, li) => {
                let x = bx + 44;
                return ln.map((wd) => {
                  const on = ramp(f, wd.at - 1, wd.at + 2);
                  const el = <g key={wd.t}><T x={x} y={by + 188 + li * 118} t={wd.t} size={MS} anchor="start" fill="#A4A4AE" rc={`nm-${wd.t}`} /><g opacity={on}><T x={x} y={by + 188 + li * 118} t={wd.t} size={MS} anchor="start" fill="#FFFFFF" rc={`nm2-${wd.t}`} /></g></g>;
                  x += faceWidth(`${wd.t} `, 'label', MS);
                  return el;
                });
              })}
            </g>
            <g transform="translate(16 1148) scale(0.97)"><Composer f={f} text="" typed={0} y={0} /></g>
          </g>
          {/* rain on the glass: a few beads, one of them running */}
          {Array.from({length: 15}, (_, i) => {
            const x = 90 + ((hash(i * 5) + 1) / 2) * 900, run = i % 5 === 0, y = [1300, 1108, 1330, 1570, 1640][i % 5] + hash(i) * 22 + (run ? Math.max(0, t - i * 2) * 1.6 : 0), r = 6 + ((hash(i + 8) + 1) / 2) * 9;
            return <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}><ellipse rx={r} ry={r * 1.2} fill="#BFD6FF" opacity={0.2} /><path d={`M ${-r * 0.5} ${-r * 0.4} Q 0 ${-r} ${r * 0.5} ${-r * 0.5}`} stroke="#FFFFFF" strokeWidth={2.5} fill="none" opacity={0.7} strokeLinecap="round" /></g>;
          })}
        </FrameSvg>
      </Cam>
    </AbsoluteFill>
  );
};

/* ---------- 4. dead still. Then the smallest "no" ---------- */
const HEAD = skelOf(LOOK9.CAPTAIN).headY;
const Helmet: React.FC<{f: number}> = ({f}) => {
  const s = mix(17, 28, ramp(f, HELMET, DOOM, EASE.inOut));
  const x = 540, y = 800 - HEAD * s;
  const t = ramp(f, ohno.from, ohno.end, (q) => q);
  const turn = -0.42 * Math.sin(t * Math.PI * 2) * Math.min(1, (1 - t) * 4);
  const pitch = 0.16;
  const man = <Stander who="CAPTAIN" f={0} x={x} y={y} s={s} a={{pose: 'idle', turn, pitch, tic: false}} more={{breathe: false}} />;
  const flick = 0.94 + 0.06 * Math.sin(f * 0.9);
  const vx = x + turn * 4 * 1.08 * s, vy = 800 + (pitch * 5.6 - 1) * 1.08 * s;
  const u = s / 28;
  return (
    <AbsoluteFill>
      <Cam s={1.4 + 0.1 * ramp(f, HELMET, DOOM)}><StormSky f={f} flash={0} /></Cam>
      <Rain f={f} near={false} />
      <FrameSvg>
        <LightDefs />
        <defs>
          <radialGradient id="n9-up" gradientUnits="userSpaceOnUse" cx={540} cy={1240} r={760}><stop offset="0" stopColor="#fff" /><stop offset="0.5" stopColor="#fff" stopOpacity="0.55" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
          <mask id="n9-upm" maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}><rect width={1080} height={1920} fill="url(#n9-up)" /></mask>
        </defs>
        <g filter="url(#n9-dark)">{man}</g>
        <g mask="url(#n9-upm)" opacity={0.8 * flick}><g filter="url(#n9-cold)">{man}</g></g>
        {/* the message, small, on the outside of the glass */}
        <g transform={`translate(${vx.toFixed(1)} ${vy.toFixed(1)}) scale(${(u * (1 - Math.abs(turn) * 0.14)).toFixed(3)} ${u.toFixed(3)})`} opacity={flick}>
          <ellipse rx={210} ry={74} fill="#7FB2FF" opacity={0.45} filter="url(#n9-soft)" />
          <g transform="skewX(-4)">
            <rect x={-150} y={-62} width={300} height={124} rx={20} fill="#DCE9FF" opacity={0.92} />
            <T x={-126} y={-12} t="Hi! Can I join" size={34} anchor="start" fill="#1B2A44" rc="nr-1" />
            <T x={-126} y={36} t="Sunday's ride?" size={34} anchor="start" fill="#1B2A44" rc="nr-2" />
          </g>
        </g>
      </FrameSvg>
      <Rain f={f} k={0.55} />
    </AbsoluteFill>
  );
};

/* ---------- 5. doom: one great flash, even the street lamp gives up, and the tyre shuts on the helmet ---------- */
const Doom: React.FC<{f: number}> = ({f}) => {
  const t = f - DOOM;
  const sh = shake(f, DOOM, 26, 4, 3);
  const fl = flashK(f, DOOM, 6), bk = flashK(f, DOOM, 3);
  const z = 1.22 - 0.14 * ramp(f, DOOM, DOOM + 5, EASE.out);
  return (
    <AbsoluteFill>
      <Cam x={sh.x} y={sh.y} r={sh.r} s={1.05}>
        <Focus s={z} px={480} py={960} cx={540} cy={960}>
          <StormSet f={f} flash={fl} lampOn={t < 2 ? 1 : 0} cap={{pose: 'phone', tic: false}} phone={{...HAND, k: 0.9, r: 220}}
            bolts={<>
            <Bolt x={150} y1={1050} seed={77} k={bk} w={9} /><Bolt x={520} y1={1050} seed={21} k={bk} w={17} />
            <Bolt x={860} y1={1060} seed={52} k={bk} w={10} />
            </>} />
        </Focus>
        <Rain f={f} />
      </Cam>
      {t >= 5 ? <TyreIris f={f} r={mix(1250, 135, ramp(f, DOOM + 4, thunder.end - 1, (q) => q))} x={mix(400, 262, ramp(f, DOOM + 4, thunder.end - 2))} y={mix(800, 590, ramp(f, DOOM + 4, thunder.end - 2))}><AbsoluteFill style={{background: '#0D0D0D'}} /></TyreIris> : null}
    </AbsoluteFill>
  );
};

/** "Earlier that night": the card, the Captain alone in the storm, her message, "Oh no.", thunder. */
export const NightScene: React.FC = () => {
  const f = useSF();
  const IRIS = card.end - 9;
  return (
    <AbsoluteFill style={{background: '#0D0D0D'}}>
      {f >= IRIS && f < PHONE ? <Storm f={f} /> : null}
      {f < IRIS ? <TimeCard f={f} /> : f < card.end + 1 ? <TyreIris f={f} r={mix(20, 1300, ramp(f, IRIS, card.end + 1, EASE.in))} x={430} y={820}><TimeCard f={f} /></TyreIris> : null}
      {f >= PHONE && f < HELMET ? <PhoneShot f={f} /> : null}
      {f >= HELMET && f < DOOM ? <Helmet f={f} /> : null}
      {f >= DOOM ? <Doom f={f} /> : null}
    </AbsoluteFill>
  );
};
