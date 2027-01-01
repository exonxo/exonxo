import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS} from '../../../brand/tokens';
import {HelmetFrontV3} from '../../../components/characters/v3';
import {C4, Pill, T, faceWidth, pk} from '../../../components/edu4/kit';
import {LatifRoom, ROOM} from '../../../components/env/LatifRoom';
import {EASE, ramp} from '../../../lib/anim';
import {CANCELLER, PENDING, S} from '../cast';
import {ChatGround, Feed, WeatherShot, type Msg} from '../chat';
import {Courtyard, HALL, Hallway, HomeFront} from '../sets';
import {PhoneView, REPLY} from './Chat';
import {ClassicShot} from './Meet';
import {Cam, Flash, FrameSvg, Parked, Place, Stander, bt, mix, useSF, w} from './common';

const INK = '#1B1C1F';
/** Name card, top left under the safe line: who this is, and what he rides. */
const NameTag: React.FC<{k: number; name: string; sub: string; y?: number}> = ({k, name, sub, y = 296}) => (k <= 0.01 ? null : (
  <g opacity={Math.min(1, k * 1.5)} transform={`translate(${((1 - Math.min(1, k)) * -80).toFixed(1)} 0)`}>
    <rect x={56} y={y - 60} width={Math.min(940, faceWidth(name, 'head', 58) + 56)} height={84} fill={C4.ink} />
    <T x={84} y={y} t={name} size={58} face="head" anchor="start" fill="#FFFFFF" maxW={880} rc="nt-1" />
    <rect x={56} y={y + 24} width={faceWidth(sub, 'label', 32) + 56} height={56} fill={COLORS.red} />
    <T x={84} y={y + 63} t={sub} size={32} anchor="start" fill="#FFFFFF" rc="nt-2" />
  </g>
));
const Glint: React.FC<{x: number; y: number; f: number; at: number}> = ({x, y, f, at}) => { const k = ramp(f, at, at + 5) * (1 - ramp(f, at + 6, at + 14)); return k <= 0 ? null : <path d={`M ${x} ${y - 34 * k} L ${x + 8 * k} ${y - 8 * k} L ${x + 34 * k} ${y} L ${x + 8 * k} ${y + 8 * k} L ${x} ${y + 34 * k} L ${x - 8 * k} ${y + 8 * k} L ${x - 34 * k} ${y} L ${x - 8 * k} ${y - 8 * k} Z`} fill="#FFFFFF" />; };

/* ---------- 3. The Serial Canceller ---------- */
/** A very large shape under a blanket: only an arm and a phone are out. cm, origin = floor under the middle of the bed, head on the left. */
export const Sleeper: React.FC<{f: number; down: number; snore: number}> = ({f, down, snore}) => {
  const b = 1 + 0.035 * Math.sin((f / 30 / 3.2) * Math.PI * 2);
  const arm = mix(-52, 8, down);
  return (
    <g strokeLinejoin="round">
      <rect x={-112} y={-98} width={12} height={98} rx={3} fill="#7C5A38" stroke={INK} strokeWidth={1.4} /><rect x={104} y={-62} width={10} height={62} rx={3} fill="#7C5A38" stroke={INK} strokeWidth={1.4} />
      <rect x={-104} y={-34} width={212} height={14} fill="#A27A50" stroke={INK} strokeWidth={1.4} /><rect x={-102} y={-48} width={208} height={16} rx={5} fill="#E7E3DA" stroke={INK} strokeWidth={1.4} />
      <path d="M -100 -48 q 2 -16 22 -16 h 22 q 14 2 12 16 z" fill="#F4F2EC" stroke={INK} strokeWidth={1.4} />
      <g transform={`translate(0 -48) scale(1 ${b.toFixed(4)}) translate(0 48)`}>
        <path d="M -92 -48 C -92 -78 -70 -86 -52 -84 C -30 -110 28 -118 52 -92 C 76 -86 98 -74 102 -48 Z" fill="#E8E1D2" stroke={INK} strokeWidth={1.6} />
        <path d="M -56 -84 C -46 -70 -44 -58 -46 -48 M 50 -92 C 56 -76 54 -60 50 -48 M -10 -104 C -4 -86 -6 -66 -8 -48" stroke="#C9BFA9" strokeWidth={1.4} fill="none" />
        <path d="M -92 -62 H 102" stroke="#C8553E" strokeWidth={5} opacity={0.9} />
      </g>
      <g transform={`translate(-62 -70) rotate(${arm})`}>
        <path d="M 0 -6 L -26 -5 L -27 6 L 0 8 Z" fill="#F2EFE8" stroke={INK} strokeWidth={1.4} />
        <path d="M -26 -5 q -9 -1 -11 5 q 0 6 10 6 z" fill="#B9825A" stroke={INK} strokeWidth={1.2} />
        <g transform="translate(-34 -4) rotate(-12)"><rect x={-4} y={-13} width={8} height={16} rx={1.6} fill="#15161A" stroke={INK} strokeWidth={1} /><rect x={-3} y={-12} width={6} height={13} rx={1} fill="#CFE6FF" opacity={1 - down} /></g>
      </g>
      {snore > 0 ? [0, 1, 2].map((i) => { const t = ((f / 22 + i / 3) % 1); return <text key={i} x={-58 + t * 26 + i * 4} y={-96 - t * 44} fontSize={9 + t * 9} fontFamily="Inter, sans-serif" fontWeight={900} fill="#FFFFFF" stroke={INK} strokeWidth={0.5} opacity={snore * (1 - t)}>z</text>; }) : null}
    </g>
  );
};
export const Canceller: React.FC = () => {
  const f = useSF();
  const V = bt('canceller', 's01_bike'), SL = bt('canceller', 'sleep'), C2 = bt('canceller', 'c02_noworries'), PA = bt('canceller', 'pause'), P1 = bt('canceller', 'p01_owner');
  // the bike holds for the rest of the voice note and a second more; then the bedroom
  const BIKE_AT = V.from + 28, BED_AT = SL.from, Z = SL.from + 24, SENT = C2.end - 6;
  const msgs: Msg[] = [{at: -200, kind: 'chip', text: 'SATURDAY, 11:31 PM'}, {at: -200, from: S.CANC, text: '100% coming, bro!'}, {at: -200, kind: 'chip', text: 'SUNDAY, 6:10 AM'}, {at: -200, from: S.CAP, text: 'Where is everyone?'}, {at: 16, from: S.CANC, kind: 'voice', play: V.from, len: V.len}, {at: SENT, from: S.CAP, text: REPLY}];
  if (f < BIKE_AT) return <PhoneView f={f} msgs={msgs} sub="1 NEW VOICE MESSAGE" />;
  if (f < BED_AT) {
    const l = f - BIKE_AT;
    return (
      <AbsoluteFill style={{backgroundColor: '#B9B3A6'}}>
        {/* the whole shot sits 220 px high, so the caption never covers the motorcycle */}
        <Cam s={mix(1.0, 1.05, ramp(l, 0, 30))} fx={520} fy={1080}><AbsoluteFill style={{transform: 'translateY(-220px)'}}><HomeFront f={f}><Parked who="CANCELLER" f={0} x={230} y={1530} s={3.7} /></HomeFront></AbsoluteFill></Cam>
        <FrameSvg>
          <Glint x={560} y={930} f={l} at={6} /><Glint x={770} y={1160} f={l} at={12} /><Glint x={380} y={1080} f={l} at={18} />
          <NameTag k={pk(l, 2, 6)} name="THE SERIAL CANCELLER" sub="WHITE SCRAMBLER 400 X" />
          <g transform="rotate(-4 372 540)"><Pill x={372} y={540} t="BIKE: PERFECT" size={58} face="head" bg="#FFFFFF" fg={C4.ink} k={pk(l, 10, 5)} rc="ca-b" /></g>
        </FrameSvg>
      </AbsoluteFill>
    );
  }
  if (f < C2.from - 3) {
    const l = f - BED_AT;
    const down = ramp(f, Z + 6, Z + 18, EASE.inOut);
    return (
      <AbsoluteFill>
        <Cam s={mix(1.32, 1.45, ramp(l, 0, C2.from - BED_AT, EASE.out))} fx={ROOM.bed.headX + 110} fy={1130}>
          <LatifRoom frame={f} time="6:10" light={0.45} phoneLit={down < 0.5}>
            <Place x={ROOM.clock.cx + 108} y={1090} s={ROOM.wallPxPerCm * 0.95}><HelmetFrontV3 look={CANCELLER} frame={0} /></Place>
            <Place x={ROOM.bed.x + 62} y={ROOM.bed.y} s={ROOM.bed.s * 1.04}><Sleeper f={f} down={down} snore={ramp(f, Z + 18, Z + 26)} /></Place>
          </LatifRoom>
        </Cam>
        <FrameSvg><NameTag k={pk(l, 2, 6) * (1 - ramp(f, C2.from - 8, C2.from - 2))} name="THE OWNER" sub="ALSO PERFECT" /></FrameSvg>
      </AbsoluteFill>
    );
  }
  if (f < PA.from) return <PhoneView f={f} msgs={msgs} sub="1 NEW VOICE MESSAGE" reply={f < SENT ? {text: REPLY, from: C2.from, to: SENT - 6} : undefined} />;
  return <ClassicShot f={f} from={PA.from} line={P1.from} zoom={0.12} />;
};

/* ---------- 4. The Weather Scientist ---------- */
export const Scientist: React.FC = () => {
  const f = useSF();
  const W1 = bt('scientist', 'w01_radar'), RE = bt('scientist', 'reply'), PA = bt('scientist', 'pause'), P2 = bt('scientist', 'p02_launch');
  const T87 = w('scientist', 'w01_radar', '87') - 5, TNOT = w('scientist', 'w01_radar', 'NOT') - 4, SENT = RE.from + 26;
  const msgs: Msg[] = [{at: -200, kind: 'chip', text: 'SATURDAY, 11:31 PM'}, {at: -200, from: S.SCI, text: 'Weather looks good. I checked twice.'}, {at: -200, kind: 'chip', text: 'SUNDAY, 6:14 AM'}, {at: 2, from: S.SCI, kind: 'images', n: (g) => Math.max(0, Math.min(7, Math.floor((g - 6) / 8) + 1))}, {at: 60, from: S.SCI, text: 'Bro, look at this.'}, {at: SENT, from: S.CAP, text: REPLY}];
  if (f < W1.from) return <PhoneView f={f} msgs={msgs} sub="7 NEW PHOTOS" />;
  if (f >= T87 && f < TNOT) {
    // the radar picture itself: one small patch, a long way off
    const l = f - T87;
    return (
      <AbsoluteFill style={{background: '#0A1712'}}>
        <FrameSvg>
          <g transform={`translate(540 880) scale(${mix(1.0, 1.06, ramp(l, 0, TNOT - T87)).toFixed(4)}) translate(-540 -880)`}>
            <g transform="translate(90 430)"><WeatherShot kind="radar" w={900} h={900} seed={2} /></g>
            <path d="M 540 880 L 340 680" stroke="#FFFFFF" strokeWidth={8} strokeDasharray="20 16" strokeDashoffset={-l * 2} />
            <Pill x={600} y={960} t="YOU" size={46} face="head" bg="#FFFFFF" fg={C4.ink} k={pk(l, 2, 5)} rc="sc-y" />
            <circle cx={300} cy={640} r={mix(120, 136, Math.abs(Math.sin(l / 5)))} fill="none" stroke="#FFFFFF" strokeWidth={10} />
            <Pill x={672} y={640} t="87 KM AWAY" size={72} face="head" bg={COLORS.red} k={pk(l, 5, 5)} rc="sc-k" />
          </g>
        </FrameSvg>
      </AbsoluteFill>
    );
  }
  if (f < RE.from) {
    // a perfectly clear sky, and a man who has read too much about it
    const l = f - W1.from;
    const late = f >= TNOT;
    return (
      <AbsoluteFill style={{backgroundColor: '#C2B8A6'}}>
        <Cam s={late ? mix(1.4, 1.46, ramp(f, TNOT, RE.from)) : mix(1.12, 1.18, ramp(l, 0, T87 - W1.from))} fx={380} fy={late ? 950 : 1130}>
          <AbsoluteFill style={{transform: 'translateY(-200px)'}}><Courtyard f={f}>
            <Parked who="SCIENTIST" f={0} x={420} y={1500} s={3.3} />
            <Stander who="SCIENTIST" f={f} x={300} y={1610} s={3.3} a={late ? {pose: 'crossed', turn: 0.25 * Math.sin((f - TNOT) / 4), tic: false} : {pose: f < W1.from + 60 ? 'phone' : 'point', from: 'phone', k: ramp(l, 60, 70), pitch: f < W1.from + 60 ? 0.45 : 0, tic: false}} />
          </Courtyard></AbsoluteFill>
        </Cam>
        <FrameSvg>
          <NameTag k={pk(l, 2, 6) * (late ? 0 : 1)} name="THE WEATHER SCIENTIST" sub="BROWN GUERRILLA 450" />
          {late ? null : <g><Pill x={610} y={520} t="ACTUAL SKY" size={64} face="head" bg="#FFFFFF" fg={C4.ink} k={pk(l, 34, 6)} rc="sc-s" /><Pill x={610} y={620} t="CLOUDS: 0" size={44} bg={C4.ink} k={pk(l, 42, 6)} rc="sc-c" /></g>}
        </FrameSvg>
      </AbsoluteFill>
    );
  }
  if (f < PA.from) return <PhoneView f={f} msgs={msgs} sub="7 NEW PHOTOS" reply={f < SENT ? {text: REPLY, from: RE.from + 8, to: RE.from + 9, tag: 'PASTE'} : undefined} />;
  return <ClassicShot f={f} from={PA.from} line={P2.from} zoom={0.12} />;
};

/* ---------- 5. Permission pending ---------- */
/** One boot, close: two straps open, then it comes off. Colours from his look. */
const Boot: React.FC<{l: number}> = ({l}) => {
  const b = PENDING.boots, gl = PENDING.gloves;
  const s1 = ramp(l, 3, 11, EASE.out), s2 = ramp(l, 13, 21, EASE.out), off = ramp(l, 25, 40, EASE.inOut);
  const strap = (y: number, k: number) => (
    <g transform={`translate(392 ${y}) rotate(${(-64 * k).toFixed(1)})`}>
      <rect x={-6} y={-30} width={350} height={60} rx={12} fill="#15161A" stroke={INK} strokeWidth={8} />
      <rect x={250} y={-22} width={78} height={44} rx={8} fill={b.accent} stroke={INK} strokeWidth={6} />
    </g>
  );
  const hand = (y: number, k: number, show: number) => (show <= 0 ? null : (
    <g opacity={show} transform={`translate(${392 + 330 * Math.cos((-64 * k * Math.PI) / 180)} ${y + 330 * Math.sin((-64 * k * Math.PI) / 180)})`}>
      <path d="M -30 -50 H 150 Q 190 -50 190 -10 V 30 Q 190 62 150 62 H -30 Q -70 62 -70 10 Q -70 -50 -30 -50 Z" fill={gl.base} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={-44 + i * 52} y={-46} width={40} height={30} rx={10} fill={gl.knuckle} stroke={INK} strokeWidth={5} />)}
    </g>
  ));
  return (
    <AbsoluteFill style={{background: '#B88A5E'}}>
      <FrameSvg>
        <rect width={1080} height={1000} fill="#E6D6BE" /><rect y={972} width={1080} height={44} fill="#CDBA9C" stroke={INK} strokeWidth={6} />
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${540 + (i - 2) * 260} 1016 L ${540 + (i - 2) * 700} 1920`} stroke="#9E7448" strokeWidth={5} />)}
        <ellipse cx={660} cy={1500} rx={420} ry={34} fill="#000000" opacity={0.18} />
        {/* the leg and the sock stay */}
        <path d="M 430 300 H 690 L 704 1180 Q 708 1262 780 1276 L 900 1300 Q 960 1316 960 1380 V 1470 H 440 Z" fill="#3A3D45" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <path d="M 430 300 H 690 L 696 700 H 432 Z" fill="#1F2126" stroke={INK} strokeWidth={9} />
        <g transform={`translate(${(off * 620).toFixed(1)} ${(-off * 420).toFixed(1)}) rotate(${(off * 22).toFixed(2)} 700 1400)`}>
          <path d="M 392 640 H 728 L 742 1170 Q 748 1246 826 1262 L 968 1292 Q 1040 1310 1040 1384 V 1462 H 392 Z" fill={b.base} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
          <path d="M 372 1462 H 1052 V 1500 Q 1052 1530 1022 1530 H 372 Z" fill="#15161A" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d={`M ${420 + i * 78} 1530 v -26`} stroke="#3A3D45" strokeWidth={10} />)}
          <path d="M 392 640 H 728 L 730 716 H 392 Z" fill={b.accent} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <path d="M 880 1274 L 968 1292 Q 1040 1310 1040 1384 V 1462 H 850 Q 846 1350 880 1274 Z" fill={b.accent} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <path d="M 392 1240 Q 470 1250 500 1330 Q 512 1400 500 1462 H 392 Z" fill={b.accent} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <path d="M 590 760 H 700 L 708 1150 Q 650 1190 590 1150 Z" fill={b.accent} stroke={INK} strokeWidth={8} strokeLinejoin="round" opacity={0.95} />
          <path d="M 742 1170 Q 700 1230 640 1240" stroke={INK} strokeWidth={7} fill="none" />
          {strap(860, s1)}{strap(1070, s2)}
        </g>
        {hand(860, s1, ramp(l, 0, 3) * (1 - ramp(l, 11, 14)))}{hand(1070, s2, ramp(l, 11, 14) * (1 - ramp(l, 22, 25)))}
      </FrameSvg>
    </AbsoluteFill>
  );
};
export const Pending: React.FC = () => {
  const f = useSF();
  const SN = bt('pending', 'sneak'), LA = bt('pending', 'latch'), F1 = bt('pending', 'f01_where'), HO = bt('pending', 'hold'), G1 = bt('pending', 'g01_nowhere'), CL = bt('pending', 'close'), BO = bt('pending', 'boots'), MS = bt('pending', 'msg'), ST = bt('pending', 'stare'), P3 = bt('pending', 'p03_confirm');
  if (f < SN.from) {
    // last night
    return (
      <AbsoluteFill>
        <ChatGround />
        <FrameSvg>
          <Feed f={f} msgs={[{at: -200, kind: 'chip', text: 'SATURDAY, 11:42 PM'}, {at: 3, from: S.PEND, text: 'Confirmed, bhai! Nothing can stop me.'}]} top={400} bottom={1080} />
          <Pill x={540} y={520} t="LAST NIGHT" size={96} face="head" bg={COLORS.red} k={pk(f, 0, 5)} rc="pe-l" />
        </FrameSvg>
      </AbsoluteFill>
    );
  }
  if (f >= BO.from && f < MS.from) return <Boot l={((f - BO.from) * 42) / BO.len} />;
  if (f >= MS.from && f < ST.from) return <PhoneView f={f} msgs={[{at: -200, kind: 'chip', text: 'SUNDAY, 6:21 AM'}, {at: MS.from + 3, from: S.PEND, text: 'Sorry boys. Family commitment.'}]} sub="20 OF 25 CANCELLED" />;
  if (f >= ST.from) return <ClassicShot f={f} from={ST.from} line={P3.from} zoom={0.5} phone angry />;
  // the hallway
  const l = f - SN.from;
  const st = Math.max(0, Math.min(SN.len, l)) / 14;
  const walk = Math.min(1, (Math.floor(st) + EASE.inOut(st % 1)) / (SN.len / 14));
  const frozen = f >= F1.from;
  const open = f < LA.from ? 0 : f < CL.from ? 0.55 * ramp(f, LA.from + 4, LA.from + 16, EASE.out) : 0.55 * (1 - ramp(f, CL.from + 4, CL.from + 30, EASE.inOut));
  const x = mix(300, 560, walk);
  // tiptoe: one step per plucked note of the spy cue (14 frames), the body rocking from foot to foot
  const stepping = !frozen && f < LA.from;
  const tip = stepping ? Math.abs(Math.sin((l * Math.PI) / 14)) * 22 : 0;
  const sway = stepping ? 4.5 * Math.sin((l * Math.PI) / 14) * (Math.floor(l / 14) % 2 ? -1 : 1) : 0;
  const voice = f >= F1.from && f < F1.end ? 1 : 0;
  const droop = ramp(f, CL.from + 6, CL.from + 26, EASE.inOut);
  const toRoom = f >= G1.from - 4 ? ramp(f, G1.from - 4, G1.from + 3, EASE.inOut) * (1 - ramp(f, CL.from + 2, CL.from + 12, EASE.inOut)) : 0;
  const s = frozen ? mix(1.0, 1.32, ramp(f, F1.from, HO.end, EASE.out)) * mix(1, 0.86, ramp(f, CL.from, CL.from + 20, EASE.inOut)) : 1;
  return (
    <AbsoluteFill>
      <Cam s={s} fx={560} fy={1000}>
        <Hallway f={f} open={open} voice={voice} outside={<Parked who="PENDING" f={0} x={640} y={1390} s={2.0} />}>
          <g transform={`rotate(${sway.toFixed(2)} ${x} 1610)`}><Stander who="PENDING" f={frozen ? F1.from : f} x={x} y={1610 - tip} s={4.3} a={{pose: f < LA.from ? 'calmDown' : f < CL.from + 6 ? 'point' : 'scolded', from: f < CL.from + 6 ? 'calmDown' : 'point', k: f < LA.from ? 1 : f < CL.from + 6 ? ramp(f, LA.from, LA.from + 6) : ramp(f, CL.from + 6, CL.from + 16), turn: f < LA.from ? mix(-0.9, 0.85, ramp(l, 10, 24, EASE.inOut)) : mix(0.85, -0.9, toRoom), pitch: 0.55 * droop, tic: false, mood: frozen ? 'worried' : 'proud', emote: f >= F1.from ? (f < HO.from ? {kind: 'exclaim', at: F1.from + 2 + 18, dur: 36} : f < CL.from ? {kind: 'sweat', at: HO.from - 30 + 18, dur: 90} : undefined) : undefined}} /></g>
        </Hallway>
      </Cam>
      <FrameSvg>
        <NameTag k={pk(l, 2, 6) * (1 - ramp(f, F1.from - 4, F1.from))} name="THE PERMISSION PENDING GUY" sub="APACHE RTR 310" />
        <Pill x={330} y={400} t="FROM THE NEXT ROOM" size={40} bg={C4.ink} k={voice ? pk(f, F1.from, 5) : 0} rc="pe-v" />
      </FrameSvg>
      <Flash k={0} />
    </AbsoluteFill>
  );
};
