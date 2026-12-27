import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SprayBottle} from '../../../components/props/ep09';
import {EASE, ramp} from '../../../lib/anim';
import {Cam, FrameSvg, Parked, Place, Stander, mix} from './common';
import {Glint, INK, NightLight, NightSky, WallClock, dance} from './midnightKit';

/** Midnight, the R15 rider's garage: a bare bulb, the shutter half up on the moonlit lane, and one very clean motorcycle. */
const GY = 1376;
export const Garage: React.FC<{l: number; party?: boolean}> = ({l, party}) => {
  const swing = 5 * Math.sin(l / 11);
  const bx = 400 - Math.sin((swing * Math.PI) / 180) * 330, by = 560;
  const rub = l * 1.15;
  const d = party ? dance('CHAPRII', l) : null;
  const rx = 262, ry = GY + 26;
  const rider = d
    ? <Stander who="CHAPRII" f={l} x={540} y={ry + d.dy * 4.7} s={4.7} a={d.a} more={d.more} />
    : <Stander who="CHAPRII" f={l} x={rx + 3 * Math.sin(rub)} y={ry} s={4.7}
        a={{pose: 'wipe', turn: 0.5, tilt: 5 + 2.4 * Math.sin(rub), pitch: 0.42 + 0.06 * Math.cos(rub), tic: false, mood: 'proud'}}
        more={{energy: 0.4, hold: {off: {node: <SprayBottle anchor="grip" spray={l % 16 < 5 ? 1 : 0} />, grip: 'fist'}}, sway: {lean: 4 + 1.6 * Math.sin(rub)}, reach: {b: {to: [58 + 6 * Math.sin(rub), -90 + 3 * Math.cos(rub)], k: 1, hand: 'flat', habs: -48}}}} />;
  return (
    <AbsoluteFill style={{background: '#39404C'}}>
      <Cam s={party ? 1 : mix(1, 1.07, ramp(l, 0, 50, EASE.out))} fx={560} fy={1040}>
        <FrameSvg>
          <rect width={1080} height={1920} fill="#6E7683" />
          {Array.from({length: 15}, (_, r) => Array.from({length: 7}, (_, c) => <rect key={`${r}-${c}`} x={c * 180 - (r % 2) * 90} y={r * 84} width={172} height={76} rx={4} fill={(r * 5 + c * 3) % 4 === 0 ? '#79818E' : '#727A87'} />))}
          {/* shutter, half up on the lane */}
          <rect x={620} y={560} width={420} height={690} fill={INK} />
          <NightSky x={634} y={700} w={392} h={330} f={l} moon={[910, 812]} />
          <path d="M 634 1030 V 940 H 700 V 900 H 780 V 960 H 850 V 920 H 900 V 970 H 1026 V 1030 Z" fill="#15204A" /><rect x={724} y={918} width={18} height={22} fill="#FFD36B" /><rect x={866} y={940} width={16} height={20} fill="#FFD36B" />
          <rect x={634} y={1026} width={392} height={224} fill="#3E4C78" />
          {Array.from({length: 7}, (_, i) => <rect key={i} x={630} y={566 + i * 22} width={400} height={20} fill={i % 2 ? '#8E97A3' : '#A3ACB8'} stroke={INK} strokeWidth={2} />)}
          <rect x={626} y={716} width={408} height={16} rx={4} fill="#555D69" stroke={INK} strokeWidth={4} />
          {/* shelf and clock */}
          <WallClock x={122} y={640} r={62} f={l} />
          <rect x={30} y={880} width={300} height={16} fill="#7A5636" stroke={INK} strokeWidth={4} />
          <g stroke={INK} strokeWidth={4}><rect x={48} y={812} width={46} height={68} fill="#C8443A" /><rect x={104} y={834} width={64} height={46} fill="#E0B84E" /><rect x={250} y={806} width={38} height={74} rx={8} fill="#4E86C6" /></g>
          <Place x={210} y={880} s={3.4}><SprayBottle /></Place>
          {/* floor */}
          <rect y={1250} width={1080} height={670} fill="#5B5F69" /><rect y={1246} width={1080} height={8} fill={INK} />
          <path d="M 634 1254 H 1026 L 1180 1920 H 560 Z" fill="#8FA5DA" opacity={0.22} />
          <ellipse cx={600} cy={GY + 8} rx={470} ry={30} fill="#000000" opacity={0.35} />
          <Parked who="CHAPRII" f={0} x={party ? 900 : 968} y={GY} s={4.7} flip />
          {rider}
        </FrameSvg>
        <NightLight x={bx + 110} y={by + 380} r={1120} glow={0.27 + 0.02 * Math.sin(l / 3)} />
        <FrameSvg>
          <g transform={`rotate(${swing.toFixed(2)} 400 180)`}>
            <path d="M 400 0 V 520" stroke={INK} strokeWidth={6} /><path d="M 384 512 h 32 v 26 h -32 z" fill={INK} />
            <circle cx={400} cy={566} r={64} fill="#FFE6A8" opacity={0.35} /><circle cx={400} cy={564} r={30} fill="#FFF6D8" />
          </g>
          {party ? null : [[640, 1000, 6], [600, 948, 12], [820, 1070, 18], [940, 960, 24], [640, 1190, 29], [900, 1150, 34], [820, 1010, 39]].map(([x, y, t]) => <Glint key={t} x={x} y={y} f={l} at={t} s={1.25} />)}
        </FrameSvg>
      </Cam>
    </AbsoluteFill>
  );
};
