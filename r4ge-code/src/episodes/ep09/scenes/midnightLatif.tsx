import React from 'react';
import {AbsoluteFill} from 'remotion';
import {LatifRoom} from '../../../components/env/LatifRoom';
import {EASE, ramp} from '../../../lib/anim';
import {COLORS} from '../../../brand/tokens';
import {Focus, Stander, mix} from './common';
import {INK, NightLight, dance} from './midnightKit';

/** Twin-bell alarm clock, cm, origin under its feet (about 21 cm tall). `ring` 0..1 shakes the bells. */
const Alarm: React.FC<{f: number; c: string; i: number; ring?: number}> = ({f, c, i, ring = 0}) => (
  <g transform={`rotate(${(ring * 9 * Math.sin(f * 2.3 + i)).toFixed(2)})`} stroke={INK} strokeLinejoin="round" strokeLinecap="round">
    <path d="M -5 -3 L -7 0 M 5 -3 L 7 0" strokeWidth={1.8} />
    <path d="M -4 -17.5 V -21.5 H 4 V -17.5" fill="none" strokeWidth={1.2} />
    <g transform="rotate(-32 0 -9.5)"><path d="M -4.4 -18.6 A 4.4 4 0 0 1 4.4 -18.6 Z" fill="#E9C25A" strokeWidth={0.9} /></g><g transform="rotate(32 0 -9.5)"><path d="M -4.4 -18.6 A 4.4 4 0 0 1 4.4 -18.6 Z" fill="#E9C25A" strokeWidth={0.9} /></g>
    <circle cy={-9.5} r={8.8} fill={c} strokeWidth={1.1} /><circle cy={-9.5} r={6.7} fill="#FBF7EC" strokeWidth={0.7} />
    {[0, 90, 180, 270].map((a) => <path key={a} d="M 0 -15.2 V -14" transform={`rotate(${a} 0 -9.5)`} strokeWidth={0.8} />)}
    <path d="M 0 -9.5 V -13" transform={`rotate(4 0 -9.5)`} strokeWidth={1.3} /><path d="M 0 -9.5 V -14.6" transform="rotate(26 0 -9.5)" strokeWidth={0.9} />
    <path d="M 0 -9.5 V -14.4" transform={`rotate(${Math.floor((f + i * 4) / 10) * 24} 0 -9.5)`} stroke={COLORS.red} strokeWidth={0.5} />
  </g>
);
const COL = ['#E5483B', '#3F8FD6', '#F2B632', '#46B27A', '#F07F3A', '#8D6BD1', '#E5689B', '#39B3B3'];
const BS = 3.33, RX = 640, RY = 1424;
/** Midnight, Latif sitting up in bed, helmet on, behind a row of eight alarm clocks, with a ninth in his hand. `first` = the word FIRST. */
export const LatifMidnight: React.FC<{l: number; first: number; len: number; party?: boolean}> = ({l, first, len, party}) => {
  const d = party ? dance('LATIF', l, 4) : null;
  const ring = party ? 0.5 : ramp(l, first, first + 2) * (1 - 0.6 * ramp(l, first + 6, first + 14));
  const b = party ? 1 : 1 + 0.012 * Math.sin(l / 9);
  return (
    <AbsoluteFill style={{background: '#2A3346'}}>
      <Focus s={party ? 1.5 : mix(1.52, 1.62, ramp(l, 0, len, EASE.out))} px={650} py={1040} cx={540} cy={party ? 960 : 950}>
        <LatifRoom frame={l} time="0:05" light={0} phoneLit>
          <defs><clipPath id="latif-bed"><rect x={0} y={0} width={1080} height={1200} /></clipPath></defs>
          {/* bed: head and foot boards, pillow behind him */}
          <g strokeLinejoin="round" stroke={INK} strokeWidth={5}>
            <rect x={296} y={960} width={40} height={340} rx={10} fill="#7C5A38" /><rect x={980} y={1080} width={34} height={220} rx={10} fill="#7C5A38" />
            <rect x={320} y={1182} width={676} height={104} fill="#8A6540" /><path d="M 350 1130 q -12 -98 62 -104 l 92 4 q 50 12 34 110 z" fill="#F4F2EC" /><rect x={332} y={1118} width={654} height={70} rx={14} fill="#E7E3DA" />
          </g>
          <g clipPath="url(#latif-bed)">{d
            ? <Stander who="LATIF" f={l} x={RX} y={RY + d.dy * BS} s={BS} a={d.a} more={{...d.more, contactShadow: false}} />
            : <Stander who="LATIF" f={l} x={RX} y={RY - 7 * ring * Math.abs(Math.sin(l * 0.9))} s={BS} a={{pose: 'offer', turn: mix(0.32, 0, ramp(l, first - 6, first)), tilt: 6 + 3 * Math.sin(l / 8), pitch: mix(0.16, -0.05, ramp(l, first - 6, first)), tic: false, mood: 'happy'}}
                more={{contactShadow: false, hold: {main: {node: <Alarm f={l} c="#E5483B" i={9} ring={ring} />, grip: 'palm', s: 1.15}}, reach: {b: {to: [45, mix(-116, -128, ramp(l, first - 5, first + 1, EASE.out))], k: 1, hand: 'palmUp', habs: -104}}}} />}</g>
          {/* the blanket over his legs */}
          <g strokeLinejoin="round" transform={`translate(0 1240) scale(1 ${b.toFixed(4)}) translate(0 -1240)`}>
            <path d="M 326 1244 V 1156 C 400 1122 480 1122 540 1106 C 600 1090 690 1088 748 1106 C 830 1128 920 1120 992 1152 V 1244 Z" fill="#4F6E8A" stroke={INK} strokeWidth={5} />
            <path d="M 326 1186 C 480 1152 560 1140 650 1138 C 780 1138 880 1160 992 1182" stroke="#C9B27A" strokeWidth={12} fill="none" />
            <path d="M 560 1112 C 552 1150 548 1190 552 1240 M 742 1112 C 756 1150 758 1200 752 1240" stroke="#3D586F" strokeWidth={5} fill="none" />
          </g>
          {/* the clocks, on a plank along the edge of the bed */}
          <rect x={326} y={1240} width={668} height={16} rx={4} fill="#8A5E3A" stroke={INK} strokeWidth={4} />
          {COL.map((c, i) => <g key={c} transform={`translate(${372 + i * 82} ${1241 - 10 * ring * Math.abs(Math.sin(l * 0.8 + i * 1.3))}) scale(${3.9 + (i % 3) * 0.45})`}><Alarm f={l} c={c} i={i} ring={Math.max(ring, 0.25 * Math.max(0, Math.sin(l / 4 - i)))} /></g>)}
        </LatifRoom>
        <NightLight x={470} y={1000} r={720} glow={0.22} dark="#36426E" />
      </Focus>
    </AbsoluteFill>
  );
};
