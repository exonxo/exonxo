import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONTS} from '../../../brand/tokens';
import {LightStand} from '../../../components/env/ShootGear';
import {CameraFront, SpareLens} from '../../../components/props/ep09';
import {EASE, ramp} from '../../../lib/anim';
import {Cam, FrameSvg, Place, Stander, mix} from './common';
import {INK, NightLight, NightSky, dance, lerpPt} from './midnightKit';

/** Wedding card, cm, held at its bottom edge (origin = where the thumb is). Generic: two garlands and two words. */
const Card: React.FC = () => (
  <g strokeLinejoin="round">
    <rect x={-18} y={-42} width={36} height={45} rx={1.4} fill="#B3202F" stroke={INK} strokeWidth={1} />
    <rect x={-16} y={-40} width={32} height={41} rx={0.8} fill="#FFF3DC" stroke="#E3B04B" strokeWidth={0.9} />
    {Array.from({length: 9}, (_, i) => <circle key={i} cx={-13.6 + i * 3.4} cy={-36.6 + Math.sin((i / 8) * Math.PI) * 3.4} r={2} fill={i % 2 ? '#FF9A2E' : '#FFC23D'} />)}
    <g textAnchor="middle" fontFamily={FONTS.headline} fontWeight={900} fill="#B3202F" stroke="none"><text y={-20} fontSize={5.3}>WEDDING</text><text y={-12} fontSize={5.6} fill="#4A2A1E">SUNDAY</text></g>
    <path d="M 0 -2.6 C -5 -6 -3.4 -9.6 0 -7.2 C 3.4 -9.6 5 -6 0 -2.6 Z" fill="#E0344A" />
  </g>
);

const RX = 400, S = 5.5, RY = 1702, BIN: [number, number] = [918, 1130];
/** Rider cm -> frame px. */
const px = (p: [number, number]): [number, number] => [RX + p[0] * S, RY + p[1] * S];
/** Midnight, the Creator's table: five cameras, every battery on charge, and the card for Sunday's wedding, until `not`. */
export const Studio: React.FC<{l: number; not: number; len: number; party?: boolean}> = ({l, not, len, party}) => {
  const d = party ? dance('CREATOR', l, 8) : null;
  const HOLD: [number, number] = [47, -112], BACK: [number, number] = [34, -120], OUT: [number, number] = [62, -128], REST: [number, number] = [50, -126];
  const wind = ramp(l, not - 8, not - 2, EASE.inOut), fling = ramp(l, not - 2, not + 2, EASE.out), ease = ramp(l, not + 6, not + 14, EASE.inOut);
  const hand = lerpPt(lerpPt(lerpPt(HOLD, BACK, wind), OUT, fling), REST, ease);
  const gone = l >= not;
  const t = ramp(l, not, not + 13, (x) => x);
  const from = px(OUT);
  const cx = mix(from[0], BIN[0], t), cy = mix(from[1], BIN[1] + 130, t * t) - 470 * t * (1 - t);
  const thud = l >= not + 11 ? Math.exp(-(l - not - 11) / 4) * Math.sin((l - not - 11) * 1.5) : 0;
  return (
    <AbsoluteFill style={{background: '#3B3450'}}>
      <Cam s={party ? 1 : mix(1, 1.06, ramp(l, 0, len, EASE.inOut))} fx={600} fy={1000}>
        <FrameSvg>
          <rect width={1080} height={1920} fill="#7A6E92" /><rect y={1000} width={1080} height={300} fill="#6C6084" />
          {/* window */}
          <rect x={742} y={560} width={300} height={330} fill={INK} /><NightSky x={756} y={574} w={272} h={302} f={l} moon={[960, 660]} /><path d="M 892 574 V 876 M 756 724 H 1028" stroke={INK} strokeWidth={10} />
          {/* prints on a line */}
          <path d="M -10 620 Q 330 690 700 600" stroke={INK} strokeWidth={4} fill="none" />
          {[[60, 640, '#E9A15B'], [215, 662, '#6FA8D8'], [560, 640, '#7FB07A']].map(([x, y, c], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${(3 * Math.sin(l / 16 + i)).toFixed(2)})`}><rect x={-52} y={0} width={104} height={124} fill="#F6F3EA" stroke={INK} strokeWidth={4} /><rect x={-42} y={10} width={84} height={78} fill={c as string} /><path d="M -42 88 L -10 44 L 10 66 L 24 52 L 42 88 Z" fill="#2E3646" /><rect x={-6} y={-12} width={12} height={24} fill="#C8443A" /></g>)}
          <Place x={86} y={1330} s={2.75}><LightStand face={1} /></Place>
          {d
            ? <Stander who="CREATOR" f={l} x={RX + 130} y={RY + d.dy * S} s={S} a={d.a} more={d.more} />
            : <Stander who="CREATOR" f={l} x={RX} y={RY} s={S} a={{pose: 'offer', turn: gone ? mix(0.55, 0.05, ramp(l, not + 9, not + 15)) : 0.5, tilt: gone ? -5 : 4 + 2 * Math.sin(l / 7), pitch: gone ? 0 : 0.12, tic: false, mood: gone ? 'proud' : 'happy'}}
                more={{energy: 0.3, hold: {main: gone ? null : {node: <Card />, grip: 'thumb', r: 5 * Math.sin(l / 6)}}, reach: {b: {to: hand, k: 1, hand: gone ? 'open' : 'fist', habs: gone ? mix(118, 150, ease) : 186}}}} />}
          {/* the bin: back rim, the card on its way in, front */}
          <g transform={`rotate(${(thud * 7).toFixed(2)} ${BIN[0]} 1500)`}>
            <ellipse cx={BIN[0]} cy={BIN[1]} rx={106} ry={24} fill="#1B1D22" stroke={INK} strokeWidth={8} />
            {!party && gone && cy < BIN[1] + 128 ? <g transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${(t * 560).toFixed(1)}) scale(${mix(S, S * 0.8, t).toFixed(2)}) translate(0 20)`}><Card /></g> : null}
            <path d={`M ${BIN[0] - 106} ${BIN[1]} A 106 24 0 0 0 ${BIN[0] + 106} ${BIN[1]} L ${BIN[0] + 82} 1520 H ${BIN[0] - 82} Z`} fill="#5C7F8E" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
            {[-60, -20, 20, 60].map((x) => <path key={x} d={`M ${BIN[0] + x} ${BIN[1] + 44} L ${BIN[0] + x * 0.8} 1490`} stroke="#48687A" strokeWidth={9} strokeLinecap="round" />)}
          </g>
          {/* the table */}
          <path d="M -20 1126 H 780 L 812 1246 H -20 Z" fill="#B98556" stroke={INK} strokeWidth={8} strokeLinejoin="round" /><rect x={-20} y={1246} width={832} height={700} fill="#8A5E3A" stroke={INK} strokeWidth={8} /><path d="M 40 1290 H 760 V 1420 H 40 Z" fill="#9A6B44" stroke={INK} strokeWidth={5} /><rect x={350} y={1344} width={100} height={16} rx={8} fill={INK} />
          {[86, 240, 394, 548, 702].map((x, i) => <Place key={x} x={x} y={1142} s={5.7}><CameraFront lens={i % 2 ? 'tele' : 'zoom'} rec={i === 2 && l % 24 < 14} flash={party ? 0 : Math.max(0, 1 - Math.abs(l - (gone ? not + 14 : -20) - i * 2) / 3) * 0.6} /></Place>)}
          {[[160, 0], [470, 1], [626, 0]].map(([x, z]) => <Place key={x} x={x} y={1232} s={5.2}><SpareLens kind={z ? 'zoom' : 'prime'} /></Place>)}
          {/* batteries on charge: green lights running along */}
          {[[24, 0], [250, 1], [330, 2], [706, 3]].map(([x, i]) => <g key={i} transform={`translate(${x} 1196)`} stroke={INK} strokeWidth={4}><rect width={70} height={40} rx={5} fill="#24262C" /><rect x={7} y={-14} width={25} height={26} rx={3} fill="#4B505B" /><rect x={38} y={-14} width={25} height={26} rx={3} fill="#4B505B" />{[0, 1].map((j) => <circle key={j} cx={20 + j * 31} cy={26} r={6} stroke="none" fill="#4CFF8A" opacity={0.45 + 0.55 * Math.max(0, Math.sin(l / 5 - i * 0.9 - j * 0.6))} />)}</g>)}
        </FrameSvg>
        <NightLight x={380} y={860} r={1040} warm="#FFE2B8" glow={0.2 + 0.02 * Math.sin(l / 9)} dark="#474073" />
      </Cam>
    </AbsoluteFill>
  );
};
