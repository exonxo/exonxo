import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS} from '../../../brand/tokens';
import {C4, Pill, T, pk} from '../../../components/edu4/kit';
import {EASE, ramp} from '../../../lib/anim';
import {S} from '../cast';
import {type Msg} from '../chat';
import {Courtyard, Hallway, HomeFront} from '../sets';
import {PhoneView} from './Chat';
import {CaptainAnswers, ClassicShot, Crew, Patience, RX} from './Meet';
import {Glint, NameTag, VoiceCard} from './parts';
import {Cam, Focus, FrameSvg, Parked, Stander, bt, mix, useSF, type Act, type Who} from './common';

/* ---------- 3. The Weather Scientist ---------- */
export const Scientist: React.FC = () => {
  const f = useSF();
  const W = bt('scientist', 'h06_baadal'), PA = bt('scientist', 'pause'), P = bt('scientist', 'h07_chaand');
  const K = bt('scientist', 'h25_koibaat'), CM = bt('scientist', 'calm');
  if (f >= K.from - 8) return <CaptainAnswers f={f} from={K.from - 8} line={K.from} end={CM.end} level={1} />;
  if (f >= PA.from) return <ClassicShot f={f} from={PA.from} line={P.from} zoom={0.14} />;
  // a perfectly clear sky, and a man who has read too much about it
  const pt = ramp(f, W.from + 20, W.from + 30);
  return (
    <AbsoluteFill style={{backgroundColor: '#C2B8A6'}}>
      <Cam s={mix(1.12, 1.24, ramp(f, 0, PA.from))} fx={380} fy={1100}>
        <AbsoluteFill style={{transform: 'translateY(-200px)'}}><Courtyard f={f}>
          <Parked who="SCIENTIST" f={0} x={420} y={1500} s={3.3} />
          <Stander who="SCIENTIST" f={f} x={300} y={1610} s={3.3} a={{pose: f < W.from + 20 ? 'phone' : 'point', from: 'phone', k: f < W.from + 20 ? 1 : pt, pitch: 0.45 * (1 - pt), tic: false}} />
        </Courtyard></AbsoluteFill>
      </Cam>
      <FrameSvg>
        <NameTag k={pk(f, 2, 6)} name="THE WEATHER SCIENTIST" sub="BROWN GUERRILLA 450" />
        <Pill x={610} y={520} t="ACTUAL SKY" size={64} face="head" bg="#FFFFFF" fg={C4.ink} k={pk(f, 22, 6)} rc="sc-s" /><Pill x={610} y={620} t="CLOUDS: 0" size={44} bg={C4.ink} k={pk(f, 30, 6)} rc="sc-c" />
      </FrameSvg>
    </AbsoluteFill>
  );
};

/* ---------- 4. Permission pending: caught in full gear ---------- */
export const Pending: React.FC = () => {
  const f = useSF();
  const SN = bt('pending', 'sneak'), A = bt('pending', 'h08_kahan'), D = bt('pending', 'h09_doodh'), H = bt('pending', 'h10_helmet'), CA = bt('pending', 'caught'), NO = bt('pending', 'h21_nahi'), NE = bt('pending', 'no');
  const TH = bt('pending', 'h26_theek'), BO = bt('pending', 'boil');
  if (f >= TH.from - 12) return <CaptainAnswers f={f} from={TH.from - 12} line={TH.from} end={BO.end} level={2} />;
  if (f >= NO.from - 8) {
    // the answer he owes the group, sent from the same spot: not coming
    return (
      <AbsoluteFill>
        <Cam s={mix(1.3, 1.4, ramp(f, NO.from, NE.end, EASE.out))} fx={560} fy={1010}><Hallway f={f}><Stander who="PENDING" f={f} x={560} y={1610} s={4.3} a={{pose: 'phone', pitch: 0.5, turn: 0, tilt: -4, tic: false, mood: 'worried'}} /></Hallway></Cam>
        <FrameSvg>
          <VoiceCard f={f} who="PEND" at={NO.from - 60} play={NO.from} len={NO.len} y={250} />
          <g transform={`rotate(-4 540 600)`}><Pill x={540} y={600} t="NOT COMING" size={104} face="head" bg={COLORS.red} k={pk(f, NE.from - 4, 5)} rc="pe-n" /></g>
        </FrameSvg>
      </AbsoluteFill>
    );
  }
  const st = Math.max(0, Math.min(SN.len - 4, f)) / 14;
  const walk = Math.min(1, (Math.floor(st) + EASE.inOut(st % 1)) / (SN.len / 14));
  const x = mix(330, 560, walk);
  // tiptoe: one step per plucked note of the spy cue (14 frames)
  const stepping = f < SN.end - 4;
  const tip = stepping ? Math.abs(Math.sin((f * Math.PI) / 14)) * 22 : 0;
  const sway = stepping ? 4.5 * Math.sin((f * Math.PI) / 14) * (Math.floor(f / 14) % 2 ? -1 : 1) : 0;
  const voice = (f >= A.from && f < A.end) || (f >= H.from && f < H.end) ? 1 : 0;
  const say = ramp(f, D.from - 6, D.from + 2, EASE.inOut);
  // her second question: a slow look up at his own helmet, then the whole man sinks
  const up = ramp(f, H.end - 6, H.end + 4, EASE.inOut) * (1 - ramp(f, CA.from + 14, CA.from + 22, EASE.inOut));
  const droop = ramp(f, CA.from + 14, CA.from + 26, EASE.inOut);
  const pose: Act['pose'] = droop > 0 ? 'scolded' : say > 0 ? 'shrug' : 'calmDown';
  return (
    <AbsoluteFill>
      <Cam s={f < A.from ? 1 : mix(1.0, 1.42, ramp(f, A.from, H.end, EASE.out))} fx={560} fy={960}>
        <Hallway f={f} voice={voice} outside={<Parked who="PENDING" f={0} x={640} y={1390} s={2.0} />}>
          <g transform={`rotate(${sway.toFixed(2)} ${x} 1610)`}><Stander who="PENDING" f={stepping ? f : 0} x={x} y={1610 - tip} s={4.3} a={{pose, from: droop > 0 ? 'shrug' : 'calmDown', k: droop > 0 ? droop : say > 0 ? say : 1, turn: stepping ? 0.85 : mix(0.85, -0.9, ramp(f, D.from - 8, D.from - 1, EASE.inOut)), pitch: -0.55 * up + 0.55 * droop, tic: false, mood: 'worried', emote: f >= A.from + 4 && f < D.from ? {kind: 'exclaim' as never, at: A.from + 4 + 18, dur: 30} : undefined}} /></g>
        </Hallway>
      </Cam>
      <FrameSvg>
        <NameTag k={pk(f, 2, 6) * (1 - ramp(f, A.from - 4, A.from))} name="PERMISSION PENDING" sub="APACHE RTR 310" />
        <Pill x={330} y={400} t="FROM THE NEXT ROOM" size={40} bg={C4.ink} k={voice ? pk(f, f < D.from ? A.from : H.from, 5) : 0} rc="pe-v" />
      </FrameSvg>
    </AbsoluteFill>
  );
};

/* ---------- 5. the voice note, the mechanic, the dark moment ---------- */
const V = bt('note', 'h11_start'), C1 = bt('note', 'h12_ruk'), L1 = bt('note', 'h13_kaun'), C2 = bt('note', 'h14_hum'), DA = bt('note', 'dark'), LI = bt('note', 'h15_list'), SR = bt('note', 'stare');
/** sound map: the light goes in three steps, like tubes being switched off one after another */
export const DARK = {steps: [DA.from + 4, DA.from + 14, DA.from + 24], line: LI.from, end: SR.end};
const ALL: Who[] = ['HUNTER', 'CREATOR', 'LATIF', 'CAPTAIN', 'PLAN'];
const LIST = ['DUKE 390', 'INTERCEPTOR', 'DOMINAR', 'XPULSE', 'METEOR', 'PULSAR NS', 'GUERRILLA 450', 'APACHE 310', 'WHITE SCRAMBLER', 'THUNDERBIRD'];
/** the Captain alone in the dark with the list of everyone who confirmed: the street is gone, a red light comes from below, the camera never stops coming closer */
const DarkCaptain: React.FC<{f: number}> = ({f}) => {
  const k = DARK.steps.reduce((a, s) => a + (f >= s ? 1 / 3 : 0), 0);
  const creep = ramp(f, DA.from, SR.end, EASE.inOut);
  const s = mix(2.1, 4.1, creep);
  const hx = RX.CAPTAIN! - 3;
  const red = ramp(f, DARK.steps[2], DARK.steps[2] + 14);
  const flick = f >= DARK.steps[2] && f < DARK.steps[2] + 6 ? (f % 2 ? 0.4 : 1) : 1;
  return (
    <AbsoluteFill style={{background: '#050507'}}>
      <Focus s={s} px={hx} py={mix(1150, 1066, creep)} cy={mix(900, 860, creep)}>
        <AbsoluteFill style={{filter: `brightness(${(1 - k * 0.995).toFixed(3)}) saturate(${(1 - k).toFixed(3)})`}}><Crew f={f} who={ALL.filter((w) => w !== 'CAPTAIN')} bikes={ALL} acts={{LATIF: {turn: 0.8, tic: false}, PLAN: {pose: 'crossed', turn: -0.7, tic: false}}} /></AbsoluteFill>
        <FrameSvg>
          <defs><radialGradient id="e8red"><stop offset="0" stopColor="#E0241B" stopOpacity={0.85} /><stop offset="0.55" stopColor="#7A0D0A" stopOpacity={0.5} /><stop offset="1" stopColor="#1A0303" stopOpacity={0} /></radialGradient></defs>
          <ellipse cx={hx} cy={1150} rx={250} ry={300} fill="url(#e8red)" opacity={red * flick * (0.85 + 0.15 * Math.sin(f / 4))} />
        </FrameSvg>
        <AbsoluteFill style={{filter: `brightness(${mix(1, 0.72, k).toFixed(3)}) contrast(${mix(1, 1.18, k).toFixed(3)})`}}>
          <FrameSvg><Stander who="CAPTAIN" f={0} x={RX.CAPTAIN!} y={1544} s={CAP_S} a={{pose: 'idle', from: 'handsOnHips', k: ramp(f, DA.from, DA.from + 20, EASE.inOut), pitch: mix(0, 0.34, creep), tilt: 7 * ramp(f, LI.from + 30, LI.from + 64, EASE.inOut), tic: false}} /></FrameSvg>
        </AbsoluteFill>
        <FrameSvg>
          {/* red light from below and along the edge of the shell; no eyes behind the visor */}
          <defs><linearGradient id="e8low" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#FF2A1E" stopOpacity={0.75} /><stop offset="1" stopColor="#FF2A1E" stopOpacity={0} /></linearGradient></defs>
          <rect x={hx - 260} y={1120} width={520} height={240} fill="url(#e8low)" opacity={0.5 * red * flick} style={{mixBlendMode: 'overlay'}} />
        </FrameSvg>
      </Focus>
      <FrameSvg>
        {/* the list: everyone who confirmed, rising slowly on both sides of him */}
        <g opacity={0.62 * red}>{[170, 910].flatMap((x, c) => Array.from({length: 12}, (_, i) => { const y = 260 + ((i * 150 + c * 75 - (f - DA.from) * 2.2) % 1800 + 1800) % 1800; return <T key={`${c}${i}`} x={x} y={y} t={LIST[(i + c * 5) % LIST.length]} size={30} maxW={300} fill={y > 1270 ? 'none' : '#FF4A3D'} rc={`dk-${c}${i}`} />; }))}</g>
      </FrameSvg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 620px 900px at 50% 46%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.94) 100%)', opacity: k}} />
    </AbsoluteFill>
  );
};
import {MEETPOINT} from '../../../components/env/KolkataMeetPoint';
const CAP_S = MEETPOINT.scaleAt(1544);

export const Note: React.FC = () => {
  const f = useSF();
  const BIKE_AT = V.from + 34;
  const msgs: Msg[] = [{at: -200, kind: 'chip', text: 'SATURDAY, 11:31 PM'}, {at: -200, from: S.CANC, text: '100% coming, bro!'}, {at: -200, kind: 'chip', text: 'SUNDAY, 6:10 AM'}, {at: -200, from: S.CAP, text: 'Where is everyone?'}, {at: 4, from: S.CANC, kind: 'voice', play: V.from, len: V.len}];
  if (f < BIKE_AT) return <PhoneView f={f} msgs={msgs} sub="1 NEW VOICE MESSAGE" />;
  if (f < V.end + 6) {
    const l = f - BIKE_AT;
    return (
      <AbsoluteFill style={{backgroundColor: '#B9B3A6'}}>
        {/* the whole shot sits 220 px high, so the caption never covers the motorcycle */}
        <Cam s={mix(1.0, 1.06, ramp(l, 0, 80))} fx={520} fy={1080}><AbsoluteFill style={{transform: 'translateY(-220px)'}}><HomeFront f={f}><Parked who="CANCELLER" f={0} x={230} y={1530} s={3.7} /></HomeFront></AbsoluteFill></Cam>
        <FrameSvg>
          <Glint x={560} y={930} f={l} at={8} /><Glint x={770} y={1160} f={l} at={18} /><Glint x={380} y={1080} f={l} at={28} /><Glint x={660} y={980} f={l} at={42} />
          <NameTag k={pk(l, 2, 6)} name="THE SERIAL CANCELLER" sub="WHITE SCRAMBLER 400 X" />
          <g transform="rotate(-4 372 540)"><Pill x={372} y={540} t="BIKE: PERFECT" size={58} face="head" bg="#FFFFFF" fg={C4.ink} k={pk(l, 14, 5)} rc="ca-b" /></g>
        </FrameSvg>
      </AbsoluteFill>
    );
  }
  if (f >= DA.from) return <DarkCaptain f={f} />;
  const latif = f >= L1.from - 3 && f < L1.end + 3;
  const late = f >= L1.end + 3;
  return (
    <AbsoluteFill>
    <Focus s={latif ? 2.2 : late ? mix(2.05, 2.1, ramp(f, C2.from, DA.from)) : mix(1.95, 2.05, ramp(f, V.end, L1.from))} px={latif ? RX.LATIF! : RX.CAPTAIN! - 3} py={1150} cy={900}>
      <Crew f={f} who={ALL} bikes={ALL} acts={{
        HUNTER: {pose: 'idle', turn: 0.6, tic: false}, CREATOR: {pose: 'crossed', turn: 0.5, tic: false}, PLAN: {pose: 'crossed', turn: -0.7, tic: false},
        LATIF: {pose: latif ? 'shrug' : 'idle', from: 'idle', k: latif ? ramp(f, L1.from - 2, L1.from + 7) : 1, turn: latif ? 0.55 : 0.8, tic: false, emote: f >= L1.from + 8 ? {kind: 'question', at: L1.from + 8 + 18 + 14, dur: 40} : undefined},
        CAPTAIN: late ? {pose: 'handsOnHips', turn: mix(-0.6, 0, ramp(f, C2.from - 8, C2.from, EASE.inOut)), tic: false} : {pose: 'phone', pitch: 0.5 * (1 - ramp(f, C1.end - 8, C1.end + 2)), tic: false},
      }} />
    </Focus>
    {latif ? null : <FrameSvg><Patience f={f} at={late ? C2.from + 4 : C1.from + 4} from={late ? 8 : 25} to={late ? 0 : 8} /></FrameSvg>}
    </AbsoluteFill>
  );
};
