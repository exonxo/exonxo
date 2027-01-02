import React from 'react';
import {AbsoluteFill} from 'remotion';
import {HelmetFrontV3} from '../../../components/characters/v3';
import {LatifRoom, ROOM} from '../../../components/env/LatifRoom';
import {SeriesIntro} from '../../../components/hud/series';
import {EASE, ramp} from '../../../lib/anim';
import {pk} from '../../../components/edu4/kit';
import {CANCELLER, S} from '../cast';
import {ChatGround, Feed, WeatherShot, type Msg, type ShotKind} from '../chat';
import {Hallway} from '../sets';
import {Stamp} from './Chat';
import {INK, Sleeper, VoiceCard} from './parts';
import {Cam, FrameSvg, Place, Stander, bt, mix, useSF} from './common';

/* ---------- 1. Saturday night: who is behind each promise ---------- */
const H1 = bt('promise', 'h01_pakka'), H2 = bt('promise', 'h02_checked'), H3 = bt('promise', 'h03b_confirm'), SH = bt('promise', 'shadow'), ST = bt('promise', 'stamp');
const CUT2 = H2.from - 5, CUT3 = H3.from - 5;
/** sound map: a cut to the next person, the shadow, the flood of replies, the stamp */
export const PROMISE = {cuts: [0, CUT2, CUT3], shadow: SH.from, flood: [0, 3, 6, 9, 12, 15].map((k) => ST.from + k), stamp: ST.from + 12};
const FLOOD: Msg[] = ([['A', 'Pakka!'], ['B', 'Full tank done!'], ['C', 'See you at 6!'], ['D', 'In!'], ['E', 'Coming!'], ['F', 'Done!']] as const).map(([w, text], i) => ({at: PROMISE.flood[i], from: S[w], text}));

/** moonlight over a day set */
const Night: React.FC<{k?: number}> = ({k = 0.62}) => <AbsoluteFill style={{background: `rgba(20,32,92,${k})`, mixBlendMode: 'multiply'}} />;

const KINDS: ShotKind[] = ['radar', 'sat', 'wind', 'temp', 'graph'];
/** the Weather Scientist's desk at night: five screens, all of them about tomorrow's breakfast */
const ScreenRoom: React.FC<{f: number; l: number}> = ({f, l}) => (
  <AbsoluteFill style={{background: '#10131F'}}>
    <FrameSvg>
      <rect width={1080} height={1500} fill="#171C2E" /><rect y={1500} width={1080} height={420} fill="#0C0F19" />
      <ellipse cx={540} cy={1000} rx={640} ry={520} fill="#3D74C8" opacity={0.2 + 0.03 * Math.sin(f / 5)} />
      {KINDS.map((kind, i) => { const [x, y, w, h] = [[60, 720, 300, 250], [390, 690, 300, 250], [720, 720, 300, 250], [30, 1010, 270, 230], [780, 1010, 270, 230]][i]; return (
        <g key={kind} transform={`translate(${x} ${y})`}><rect x={-14} y={-14} width={w + 28} height={h + 28} rx={18} fill="#0A0B10" stroke={INK} strokeWidth={6} /><WeatherShot kind={kind} w={w} h={h} seed={i + 3} /></g>); })}
      <Stander who="SCIENTIST" f={f} x={540} y={1640} s={3.9} a={{pose: 'phone', pitch: 0.25, turn: mix(-0.7, 0.7, ramp(l, 6, 46, EASE.inOut)), tic: false}} />
      <rect x={-10} y={1400} width={1100} height={530} fill="#3B2A20" stroke={INK} strokeWidth={8} /><rect x={-10} y={1386} width={1100} height={34} fill="#5A4030" stroke={INK} strokeWidth={6} />
      <AbsGlow />
    </FrameSvg>
  </AbsoluteFill>
);
const AbsGlow: React.FC = () => <rect x={-10} y={1386} width={1100} height={90} fill="#5E93E6" opacity={0.16} />;

export const Promise1: React.FC = () => {
  const f = useSF();
  const intro = <SeriesIntro f={f} ep="EP. 08" title={['100% COMING, BRO.']} />;
  if (f < CUT2) {
    // already in bed, the phone at his ear: the promise is made lying down
    return (
      <AbsoluteFill>
        <Cam s={mix(1.3, 1.4, ramp(f, 0, CUT2, EASE.out))} fx={ROOM.bed.headX + 130} fy={1120}>
          <LatifRoom frame={f} time="11:31" light={0} phoneLit>
            <Place x={ROOM.clock.cx + 108} y={1090} s={ROOM.wallPxPerCm * 0.95}><HelmetFrontV3 look={CANCELLER} frame={0} /></Place>
            <Place x={ROOM.bed.x + 62} y={ROOM.bed.y} s={ROOM.bed.s * 1.04}><Sleeper f={f} down={0} snore={0} /></Place>
          </LatifRoom>
          <Night k={0.45} />
        </Cam>
        <FrameSvg><VoiceCard f={f} who="CANC" at={-60} play={H1.from} len={H1.len} /></FrameSvg>
        {intro}
      </AbsoluteFill>
    );
  }
  if (f < CUT3) {
    return (
      <AbsoluteFill>
        <Cam s={mix(1.02, 1.1, ramp(f, CUT2, CUT3, EASE.out))} fx={540} fy={1050}><ScreenRoom f={f} l={f - CUT2} /></Cam>
        <FrameSvg><VoiceCard f={f} who="SCI" at={CUT2 - 60} play={H2.from} len={H2.len} /></FrameSvg>
        {intro}
      </AbsoluteFill>
    );
  }
  if (f < ST.from) {
    // he whispers it; then a shadow crosses the lit doorway and he stops breathing
    const s = ramp(f, SH.from, SH.end - 6, (t) => t);
    const fear = ramp(f, SH.from + 6, SH.from + 12, EASE.inOut);
    return (
      <AbsoluteFill>
        <Cam s={mix(1.1, 1.22, ramp(f, CUT3, ST.from, EASE.out))} fx={430} fy={1080}>
          <Hallway f={f}>
            <rect width={1080} height={1920} fill="rgba(16,24,78,0.66)" style={{mixBlendMode: 'multiply'}} />
            <rect x={80} y={570} width={230} height={850} fill="#FFD98A" opacity={0.75} />
            <clipPath id="e8door"><rect x={80} y={570} width={230} height={850} /></clipPath>
            <g clipPath="url(#e8door)"><g transform={`translate(${mix(-120, 400, s).toFixed(1)} ${(6 * Math.sin(f / 2.5)).toFixed(1)})`} fill="#2A1C18" opacity={0.86}><circle cx={0} cy={770} r={62} /><circle cx={34} cy={722} r={34} /><path d="M -88 1420 C -96 1100 -92 900 -40 840 H 40 C 92 900 96 1100 88 1420 Z" /></g></g>
            <Stander who="PENDING" f={f < SH.from + 6 ? f : 0} x={585} y={1610} s={4.3} a={{pose: fear > 0 ? 'seatFreeze' : 'phone', from: 'phone', k: fear > 0 ? fear : 1, pitch: 0.3 * (1 - fear), turn: -0.9 * fear, tic: false, mood: fear > 0 ? 'worried' : 'neutral', emote: f >= SH.from + 8 ? {kind: 'exclaim' as never, at: SH.from + 8 + 18, dur: 30} : undefined}} />
          </Hallway>
        </Cam>
        <FrameSvg><VoiceCard f={f} who="PEND" at={CUT3 - 60} play={H3.from} len={H3.len} k={1 - ramp(f, SH.from + 2, SH.from + 8)} /></FrameSvg>
        {intro}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <ChatGround />
      <FrameSvg>
        <Feed f={f} msgs={FLOOD} top={430} bottom={1262} />
        <Stamp a="SATURDAY NIGHT" b="25 CONFIRMED" k={pk(f, PROMISE.stamp, 5)} y={1444} />
      </FrameSvg>
      {intro}
    </AbsoluteFill>
  );
};
