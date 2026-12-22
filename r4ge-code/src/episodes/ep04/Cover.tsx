import React from 'react';
import {AbsoluteFill} from 'remotion';
import {POST} from '../../brand/tokens';
import {Halftone, WordmarkWall} from '../../components/fx/BrandTexture';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {SeriesTag} from '../../components/hud/ep02/common';
import {BIKE} from '../../components/moto';
import {Wheel} from '../../components/moto/Wheel';
import {poseOf} from '../../components/edu4/ControlledStopDemonstration';
import {Arrow, C4, T} from '../../components/edu4/kit';
import {RigBike, rigPt} from '../ep03b/scenes/b_rig';
import {LOOK, Place} from './scenes/common';

/** Cutaway of the front end: fork stanchion, spring and oil in the slider, disc, caliper, brake line. */
const Cutaway: React.FC = () => {
  const coil = Array.from({length: 9}, (_, i) => `M -15 ${-150 + i * 15} L 15 ${-143 + i * 15} L -15 ${-135 + i * 15}`).join(' ');
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <g transform="translate(-14 96) scale(5.6)"><Wheel cx={0} cy={0} r={30.5} rimR={21.6} style="split5" spin={14} tread="dual" rimColor="#4A4E55" spokeColor="#6A6E76" discR={16} discColor="#C9CDD3" caliperAngle={20} caliperColor={C4.red} /></g>
      <g transform="translate(-14 96) rotate(-24)">
        <rect x={-17} y={-330} width={34} height={190} fill="#E3E6EA" stroke={C4.ink} strokeWidth={6} />
        <path d="M -27 -160 H 27 V -6 A 27 27 0 0 1 -27 -6 Z" fill="#3A3D43" stroke={C4.ink} strokeWidth={6} />
        <path d="M -18 -152 H 18 V -26 H -18 Z" fill="#F7F3EA" />
        <rect x={-18} y={-76} width={36} height={50} fill={C4.amber} />
        <path d={coil} stroke={C4.red} strokeWidth={6} fill="none" />
        <circle r={13} fill="#C9CDD3" stroke={C4.ink} strokeWidth={5} />
      </g>
      <path d="M 76 128 C 130 70 80 -40 -40 -190" stroke={C4.ink} strokeWidth={13} fill="none" />
      <path d="M 76 128 C 130 70 80 -40 -40 -190" stroke={C4.red} strokeWidth={6} fill="none" />
    </g>
  );
};

/** Reel cover (3:4 grid crop keeps y 240–1680). */
export const Ep04Cover: React.FC = () => {
  const x = 120;
  const y = 1500;
  const s = 4.15;
  const c: [number, number] = [806, 1004];
  const hub = rigPt('ronin', x, y, s, [BIKE.ronin.wheelbase, -BIKE.ronin.frontR], 5.4);
  return (
    <AbsoluteFill style={{background: POST.red, overflow: 'hidden'}}>
      <SvgDefs />
      <Halftone pitch={14} at="100% 0%" reach="120% 70%" />
      <AbsoluteFill style={{top: 1330, height: 590, background: POST.charcoal, overflow: 'hidden'}}><WordmarkWall /></AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
        <T x={64} y={352} t="EVERYONE CAN" size={96} face="head" anchor="start" maxW={690} fill={POST.ink} rc="cv-1" />
        <T x={64} y={470} t="ACCELERATE." size={150} face="head" anchor="start" maxW={952} fill={POST.ink} rc="cv-2" />
        <T x={64} y={612} t="CAN YOU" size={150} face="head" anchor="start" maxW={600} fill="#FFFFFF" rc="cv-3" />
        <T x={64} y={796} t="STOP?" size={240} face="head" anchor="start" maxW={690} fill="#FFFFFF" rc="cv-4" />
        <rect x={0} y={y} width={1080} height={10} fill="#F4F1EA" />
        <Place x={x} y={y} s={s}><RigBike variant="ronin" look={LOOK.CAPTAIN} frame={0} distCm={40} dive={5.4} load={0.5} brake pose={poseOf('CAPTAIN')} /></Place>
        <Arrow a={[hub[0] - 10, y - 16]} b={[hub[0] - 190, y - 16]} w={26} color="#FFFFFF" />
        <path d={`M ${c[0] + 20} ${c[1] + 200} L ${hub[0]} ${hub[1]}`} stroke={POST.ink} strokeWidth={16} />
        <path d={`M ${c[0] + 20} ${c[1] + 200} L ${hub[0]} ${hub[1]}`} stroke="#FFFFFF" strokeWidth={8} />
        <circle cx={hub[0]} cy={hub[1]} r={16} fill="#FFFFFF" stroke={POST.ink} strokeWidth={6} />
        <clipPath id="cv-c"><circle cx={c[0]} cy={c[1]} r={206} /></clipPath>
        <circle cx={c[0]} cy={c[1]} r={222} fill={POST.ink} />
        <circle cx={c[0]} cy={c[1]} r={206} fill="#F1EDE4" />
        <g clipPath="url(#cv-c)"><g transform={`translate(${c[0]} ${c[1]})`}><Cutaway /></g></g>
        <circle cx={c[0]} cy={c[1]} r={206} fill="none" stroke="#FFFFFF" strokeWidth={8} />
        <g transform="rotate(-2 540 1590)">
          <rect x={64} y={1540} width={952} height={104} fill="#FFFFFF" />
          <T x={540} y={1614} t="EMERGENCY BRAKING 101" size={70} face="head" maxW={890} fill={POST.ink} rc="cv-5" />
        </g>
      </svg>
      <div style={{position: 'absolute', top: 1716, left: 0, width: 1080, display: 'flex', justifyContent: 'center'}}><SeriesTag ep="EP. 04" ink="#FFFFFF" wordmark="red" size={34} /></div>
    </AbsoluteFill>
  );
};
