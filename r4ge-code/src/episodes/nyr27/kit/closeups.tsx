import React from 'react';
import {staticFile} from 'remotion';
import {CAPTAIN, PLAN} from '../../../components/characters/looks';
import {H, W} from '../../../components/corner/road/camera';
import {useSafeId} from '../../../components/moto/ink';
import {HandArt} from '../../../components/signals/GloveHand';
import {EASE, ramp} from '../../../lib/anim';
import {Breath, Motes} from './fx';
import {rnd} from './world';

/** Two close-ups of getting ready, drawn large: the chin strap of the Captain's red helmet, and a glove being closed. */
const L = '#050812';
/** street lamps out of focus behind a close-up */
const Bokeh: React.FC<{f: number; spots: [number, number, number][]}> = ({f, spots}) => {
  const id = useSafeId();
  return (
    <g>
      <radialGradient id={id}><stop offset="0" stopColor="#FFD9A0" stopOpacity={0.62} /><stop offset="0.72" stopColor="#FFC078" stopOpacity={0.44} /><stop offset="0.86" stopColor="#FFB566" stopOpacity={0.5} /><stop offset="1" stopColor="#FFB566" stopOpacity={0} /></radialGradient>
      {spots.map(([x, y, r], i) => <circle key={i} cx={x + Math.sin(f / 40 + i) * 6} cy={y} r={r} fill={`url(#${id})`} opacity={0.32 + 0.3 * rnd(i)} />)}
    </g>
  );
};
const Back: React.FC<{f: number; spots: [number, number, number][]}> = ({f, spots}) => {
  const id = useSafeId();
  return <><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0C1734" /><stop offset="0.55" stopColor="#223A66" /><stop offset="1" stopColor="#0B1226" /></linearGradient><rect width={W} height={H} fill={`url(#${id})`} /><Bokeh f={f} spots={spots} /></>;
};
/** the cold of the hour over warm-coloured art: a blue filter, then a little lift */
const Cold: React.FC<{children: React.ReactNode; k?: number}> = ({children, k = 0}) => {
  const id = useSafeId();
  return <><filter id={id} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values={`${0.62 + k} 0 0 0 0.015 0 ${0.68 + k * 0.4} 0 0 0.03 0 0 ${0.98 - k * 0.4} 0 0.075 0 0 0 1 0`} /></filter><g filter={`url(#${id})`}>{children}</g></>;
};

/**
 * The Captain fastens his helmet: head and shoulders, the WHOLE helmet in the frame (client's note), strap under the chin.
 * Three pulls through the ratchet, three clicks. `click` = frames of the clicks.
 */
export const StrapShot: React.FC<{f: number; click: readonly number[]}> = ({f, click}) => {
  const id = useSafeId();
  const tight = click.reduce((s, c) => s + ramp(f, c - 3, c, EASE.out) / click.length, 0), jerk = Math.max(0, ...click.map((c) => (f >= c ? Math.exp(-(f - c) / 2.4) : 0)));
  const sag = 34 * (1 - tight), z = 1.02 + f * 0.0024, tail = 40 + 74 * tight, sweep = ramp(f, 0, 30, (t) => t);
  const bx = 640, by = 1150 + sag * 0.7, a = 20, c = Math.cos((a * Math.PI) / 180), s = Math.sin((a * Math.PI) / 180), hx = bx + (44 + tail) * c, hy = by + (44 + tail) * s;
  const shell = 'M540 348 C742 348 872 482 880 676 C886 822 850 948 778 1030 C716 1092 628 1112 540 1112 C452 1112 364 1092 302 1030 C230 948 194 822 200 676 C208 482 338 348 540 348 Z';
  const port = 'M206 640 C300 566 420 546 540 546 C660 546 780 566 874 640 L878 752 C808 822 680 852 540 852 C400 852 272 822 202 752 Z';
  const glass = 'M214 654 C304 586 424 566 540 566 C656 566 776 586 866 654 L868 742 C800 804 676 832 540 832 C404 832 280 804 212 742 Z';
  const strap = `M392 1066 C410 ${1118 + sag * 0.6} 456 ${1150 + sag} 536 ${1158 + sag} C580 ${1162 + sag} 612 ${1158 + sag * 0.8} ${bx} ${by}`;
  const strap2 = `M700 1062 C694 1090 676 1122 ${bx + 18} ${by - 12}`;
  const both = (d: string, o: React.SVGProps<SVGPathElement>) => <>{<path d={d} {...o} />}<path d={d} {...o} transform="translate(1080 0) scale(-1 1)" /></>;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      <defs>
        <clipPath id={id + 's'}><path d={shell} /></clipPath><clipPath id={id + 'g'}><path d={glass} /></clipPath>
        <linearGradient id={id + 'r'} x1="0.1" y1="0.9" x2="0.85" y2="0.1"><stop offset="0" stopColor="#6E1420" /><stop offset="0.45" stopColor="#B32320" /><stop offset="1" stopColor="#E23C31" /></linearGradient>
        <linearGradient id={id + 'v'} x1="0" y1="0" x2="1" y2="0.5"><stop offset="0" stopColor="#070C18" /><stop offset="0.5" stopColor="#15284A" /><stop offset="1" stopColor="#0A1326" /></linearGradient>
        <linearGradient id={id + 'm'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E4EDF8" /><stop offset="0.45" stopColor="#8EA0B8" /><stop offset="1" stopColor="#46546C" /></linearGradient>
        <linearGradient id={id + 'j'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#191C25" /><stop offset="1" stopColor="#0B0D13" /></linearGradient>
      </defs>
      <Back f={f} spots={[[130, 1010, 104], [968, 520, 92], [84, 430, 66], [1000, 960, 74], [250, 250, 52], [820, 220, 40]]} />
      <g transform={`translate(${540 * (1 - z)} ${800 * (1 - z) + jerk * 5}) scale(${z})`} strokeLinejoin="round" strokeLinecap="round">
        {/* the Captain's jacket as in the series (TorsoV3 RaceJacket): black, rounded shoulder armour, chest plates, zip beside the
            middle, red R4GE badge. High, so the helmet sits in the collar and no neck shows (client's notes) */}
        <path d="M388 1000 V1180 H692 V1000 Z" fill="#10131B" stroke={L} strokeWidth={10} />
        <path d="M-80 2140 V1500 C60 1300 210 1220 356 1184 L724 1184 C870 1220 1020 1300 1160 1500 V2140 Z" fill={`url(#${id}j)`} stroke={L} strokeWidth={11} />
        {/* side panels, then the chest plates with their lit edge and the vent zip */}
        {both('M-60 1640 L176 1590 C228 1720 214 1900 226 2140 H-60 Z', {fill: '#23262F', stroke: L, strokeWidth: 8})}
        {both('M192 1604 C240 1730 226 1900 238 2140', {fill: 'none', stroke: '#6E7788', strokeWidth: 4, strokeDasharray: '14 10'})}
        {both('M232 1330 L492 1392 V1664 L346 1690 L212 1560 Z', {fill: '#2B2F39', stroke: L, strokeWidth: 9})}
        {both('M212 1560 L346 1690 L492 1664 V1640 L352 1664 L220 1540 Z', {fill: '#161A26'})}
        {both('M240 1341 L486 1400', {stroke: '#7D8698', strokeWidth: 6})}
        <path d="M278 1470 L426 1512" stroke={L} strokeWidth={16} /><path d="M278 1470 L426 1512" stroke="#A9B2C2" strokeWidth={6} strokeDasharray="6 6" /><rect x={418} y={1502} width={26} height={16} rx={4} fill={`url(#${id}m)`} stroke={L} strokeWidth={4} transform="rotate(16 430 1510)" />
        {both('M250 1292 C320 1270 376 1262 420 1306', {fill: 'none', stroke: '#A4ACBA', strokeWidth: 7, opacity: 0.85})}
        {[1748, 1800, 1852].map((y) => <g key={y}>{both(`M300 ${y - 8} L486 ${y}`, {stroke: '#474E5E', strokeWidth: 7})}</g>)}
        {/* storm flap and zip, a little to his left */}
        <path d="M530 1300 C548 1560 546 1800 530 2140 H596 C608 1800 610 1560 594 1300 Z" fill="#1B1E27" stroke={L} strokeWidth={7} />
        <path d="M560 1310 C574 1560 572 1800 558 2140" fill="none" stroke={L} strokeWidth={20} /><path d="M560 1314 C574 1560 572 1800 558 2140" fill="none" stroke="#B4BCCA" strokeWidth={9} strokeDasharray="7 6" />
        <path d="M584 1320 C598 1560 596 1800 584 2140" fill="none" stroke="#6E7788" strokeWidth={4} strokeDasharray="14 10" />
        <path d="M548 1320 h26 v32 l-13 18 l-13 -18 Z" fill={`url(#${id}m)`} stroke={L} strokeWidth={5} />
        {/* the badge: always the supplied artwork */}
        <g transform="translate(700 1452) rotate(-3)"><rect x={-100} y={-34} width={200} height={68} rx={10} fill="#07080B" stroke={L} strokeWidth={7} /><rect x={-93} y={-27} width={186} height={54} rx={7} fill="none" stroke="#5B2320" strokeWidth={3} strokeDasharray="9 6" /><image href={staticFile('brand/r4ge-wordmark-red.png')} x={-80} y={-15.3} width={160} height={30.6} /></g>
        {/* shoulder armour */}
        {both('M-30 1420 C10 1290 110 1226 214 1230 C268 1240 282 1320 262 1404 C240 1500 184 1568 112 1580 C30 1580 -40 1510 -30 1420 Z', {fill: '#2A2E3A', stroke: L, strokeWidth: 12})}
        {both('M-16 1470 C80 1506 180 1486 258 1420 M20 1546 C90 1566 160 1540 210 1510 M96 1330 L190 1296 M108 1362 L202 1328', {fill: 'none', stroke: '#10131C', strokeWidth: 8})}
        <path d="M1108 1412 C1066 1298 970 1240 872 1244" fill="none" stroke="#8FB2E2" strokeWidth={13} opacity={0.85} /><path d="M-10 1400 C22 1306 112 1248 200 1248" fill="none" stroke="#5F749C" strokeWidth={9} opacity={0.8} />
        {/* collar */}
        <path d="M352 1150 C430 1216 650 1216 728 1150 L758 1232 C690 1290 600 1312 540 1314 C480 1312 390 1290 322 1232 Z" fill="#23262F" stroke={L} strokeWidth={10} />
        <path d="M338 1224 C420 1280 660 1280 742 1224" fill="none" stroke="#6E7788" strokeWidth={5} strokeDasharray="13 9" />
        {/* padding in the neck opening, then the strap from both sides, under the chin */}
        <path d="M330 1030 C400 1122 680 1122 750 1030 L738 1096 C660 1146 420 1146 342 1096 Z" fill="#0C1222" stroke={L} strokeWidth={9} />
        {[strap2, strap].map((d, i) => <g key={i} fill="none"><path d={d} stroke={L} strokeWidth={50} /><path d={d} stroke={i ? '#2B395A' : '#34456B'} strokeWidth={36} /><path d={d} stroke="#6C86B8" strokeWidth={4} strokeDasharray="10 8" opacity={0.85} transform="translate(0 -9)" /></g>)}
        {/* the shell, all of it */}
        <path d={shell} fill={`url(#${id}r)`} stroke={L} strokeWidth={14} />
        <g clipPath={`url(#${id}s)`}>
          <path d="M180 560 C190 880 300 1040 470 1130 L160 1130 Z" fill="#4A0F1A" opacity={0.6} />
          <path d="M250 1000 C380 1076 700 1076 830 1000 L830 1130 H250 Z" fill="#3E0F1A" opacity={0.75} />
          {/* three black brow vents */}
          <path d="M470 396 C500 388 580 388 610 396 L618 470 C610 494 588 502 540 502 C492 502 470 494 462 470 Z" fill="#0C0F18" stroke={L} strokeWidth={8} /><path d="M490 426 H590 M490 462 H590" stroke="#7D8698" strokeWidth={8} />
          {both('M336 446 L418 412 L428 462 L346 498 Z', {fill: '#0C0F18', stroke: L, strokeWidth: 8})}{both('M358 464 L408 443', {stroke: '#7D8698', strokeWidth: 7})}
          <path d="M660 388 C760 418 822 486 842 578" fill="none" stroke="#FFD0BF" strokeWidth={20} opacity={0.85} /><path d="M640 382 C626 380 634 382 622 378" stroke="#FFD0BF" strokeWidth={14} opacity={0.6} />
          <path d="M240 566 C258 498 300 444 352 410" fill="none" stroke="#F0776A" strokeWidth={9} opacity={0.55} />
          {/* visor: opaque glass, one lamp sliding over it */}
          <path d={port} fill="#0A0E1A" stroke={L} strokeWidth={9} />
          <path d={glass} fill={`url(#${id}v)`} />
          <g clipPath={`url(#${id}g)`}>
            <path d="M200 760 C330 700 750 700 880 760 V860 H200 Z" fill="#2B4A7E" opacity={0.42} />
            <path d={`M${330 + sweep * 200} 540 L${262 + sweep * 200} 860 H${340 + sweep * 200} L${412 + sweep * 200} 540 Z`} fill="#BBD5F8" opacity={0.24} />
            <path d={`M${440 + sweep * 200} 540 L${372 + sweep * 200} 860 H${394 + sweep * 200} L${462 + sweep * 200} 540 Z`} fill="#BBD5F8" opacity={0.32} />
            <path d="M226 652 C312 594 428 576 540 576 C652 576 768 594 854 652" fill="none" stroke="#9FC2F2" strokeWidth={7} opacity={0.7} />
          </g>
          <path d="M210 764 C286 830 408 858 540 858 C672 858 794 830 870 764" fill="none" stroke="#F0655A" strokeWidth={6} opacity={0.8} />
          <path d="M508 838 h64 l-6 22 h-52 Z" fill="#141B2E" stroke={L} strokeWidth={5} />
          {/* chin bar: centre vent, side intakes, the seam */}
          <path d="M432 890 C500 902 580 902 648 890 L636 1034 C628 1056 600 1064 540 1064 C480 1064 452 1056 444 1034 Z" fill="#0C0F18" stroke={L} strokeWidth={8} />{[924, 956, 988, 1020].map((y) => <path key={y} d={`M466 ${y} H614`} stroke="#6F7888" strokeWidth={9} />)}<path d="M516 906 V1048 M564 906 V1048" stroke="#454D5C" strokeWidth={6} />
          {both('M396 880 L336 1000', {stroke: '#6A151E', strokeWidth: 8})}
          {both('M300 884 L388 918 L396 958 L326 936 Z', {fill: '#0C101C', stroke: L, strokeWidth: 7})}{both('M316 902 L386 930 M326 922 L390 946', {stroke: '#52648A', strokeWidth: 5})}
          {both('M232 850 C262 940 330 1016 440 1040', {fill: 'none', stroke: '#4C1018', strokeWidth: 7})}
          <path d="M838 866 C814 942 780 994 730 1030" fill="none" stroke="#FFC7B4" strokeWidth={12} opacity={0.75} />
        </g>
        {/* hinge plates of the visor; the intercom on his left side */}
        {both('M196 640 C176 654 172 748 192 766 L230 748 C238 720 238 684 230 656 Z', {fill: '#1A2338', stroke: L, strokeWidth: 9})}{both('M204 684 V724', {stroke: '#6C86B8', strokeWidth: 7})}
        <path d="M884 850 L906 690" stroke={L} strokeWidth={26} /><path d="M884 850 L906 690" stroke="#343A48" strokeWidth={14} /><circle cx={907} cy={684} r={16} fill="#343A48" stroke={L} strokeWidth={8} />
        <path d="M858 1006 C826 1046 776 1056 716 1046" fill="none" stroke={L} strokeWidth={28} /><path d="M858 1006 C826 1046 776 1056 716 1046" fill="none" stroke="#3D4454" strokeWidth={14} /><ellipse cx={704} cy={1042} rx={36} ry={25} fill="#12151E" stroke={L} strokeWidth={8} />
        <path d="M838 828 C880 820 930 830 938 858 L930 984 C920 1014 860 1016 832 1002 Z" fill="#161A24" stroke={L} strokeWidth={11} /><path d="M922 862 L916 976" stroke="#8FB2E2" strokeWidth={6} opacity={0.7} />
        <path d="M852 944 H902 M850 974 H900" stroke="#3D4454" strokeWidth={14} /><circle cx={894} cy={888} r={30} fill="#3BE38B" opacity={f % 14 < 9 ? 0.32 : 0.1} /><circle cx={894} cy={888} r={12} fill={f % 14 < 9 ? '#7CF5B4' : '#2C7A54'} />
        {/* the ratchet, its toothed tail, the hand */}
        <g transform={`translate(${bx} ${by}) rotate(${a}) scale(0.68)`}>
          <rect x={20} y={-22} width={130 + tail * 1.47} height={44} rx={8} fill="#1B253D" stroke={L} strokeWidth={10} />
          {Array.from({length: 14}, (_, i) => { const x = 66 + tail * 1.47 - i * 17; return x > 62 ? <path key={i} d={`M${x} -15 l9 30`} stroke="#8FA6C9" strokeWidth={6} /> : null; })}
          <rect x={-66} y={-46} width={128} height={92} rx={16} fill={`url(#${id}m)`} stroke={L} strokeWidth={12} /><rect x={-44} y={-26} width={62} height={52} rx={8} fill="#5C6B86" stroke={L} strokeWidth={7} />
          <path d="M28 -42 h26 v84 h-26 z" fill="#E0463A" stroke={L} strokeWidth={7} transform={`rotate(${jerk * -14} 40 40)`} />
        </g>
        <Cold k={0.25}>
          <g transform={`translate(${hx + 106} ${hy + 150}) rotate(-36) scale(22)`}>
            <path d="M-4.6 5.6 L-7.6 40 H9 L4.8 5.6 Z" fill="#2B3038" stroke={L} strokeWidth={0.45} /><path d="M-5.2 13 C-2 14.2 3 14.2 5.6 13 M-5.6 17.6 C-2 18.8 3 18.8 6 17.6" fill="none" stroke={L} strokeWidth={0.32} />
            <path d="M3.2 7 L6.8 38" stroke="#B9CFEA" strokeWidth={0.5} opacity={0.6} />
            <HandArt kind="fist" look={CAPTAIN} lw={0.42} dw={0.24} />
          </g>
        </Cold>
        <Breath x={540} y={960} f={f} at={[-12, 12]} s={2} vx={-3.4} vy={1.4} k={0.6} />
      </g>
      <Motes f={f} k={0.4} col="#CFE0F6" />
    </svg>
  );
};

/** The wrist strap of a brown glove (Classic Guy's): two tugs. */
export const GloveShot: React.FC<{f: number; pull: readonly number[]}> = ({f, pull}) => {
  const k = pull.reduce((s, c) => s + ramp(f, c - 3, c + 1, EASE.out) / pull.length, 0), jerk = Math.max(0, ...pull.map((c) => (f >= c ? Math.exp(-(f - c) / 2.2) : 0)));
  const z = 1 + f * 0.0028, x1 = 8.4 + k * 3.4;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      <Back f={f + 60} spots={[[180, 420, 130], [420, 250, 74], [940, 380, 104], [760, 180, 60], [80, 760, 66]]} />
      <g transform={`translate(${540 * (1 - z)} ${960 * (1 - z)}) scale(${z})`}>
        <Cold>
          <g transform={`translate(${400 + jerk * 7} ${1010 - jerk * 4}) rotate(24) scale(52)`} strokeLinejoin="round" strokeLinecap="round">
            {/* sleeve of the brown jacket */}
            <path d="M-5.6 5.4 C-6.6 10 -7.4 18 -7.8 30 H7.6 C7.4 18 6.6 10 5.6 5.4 Z" fill="#5A3622" stroke={L} strokeWidth={0.3} />
            <path d="M-5.6 5.4 C-6.6 10 -7.4 18 -7.8 30 H-3.6 C-3.4 18 -3 10 -2.4 5.4 Z" fill="#3A2218" />
            <path d="M4.6 7 C5.6 12 6.2 20 6.4 30" fill="none" stroke="#F0D3B4" strokeWidth={0.26} opacity={0.7} />
            <path d="M-5.9 8 C-2 9.2 2 9.2 5.9 8" fill="none" stroke={L} strokeWidth={0.2} />
            <HandArt kind="flat" look={PLAN} lw={0.27} dw={0.15} />
            {/* the closing strap over the cuff, its end in the other hand */}
            <path d={`M-4.5 1.2 C-2 2.1 2 2.1 4.3 1.2 L${x1} ${0.7 - k * 0.3} V${3.5 - k * 0.3} L4.6 4.2 C2 5.1 -2 5.1 -4.9 4.2 Z`} fill="#8A4F28" stroke={L} strokeWidth={0.27} />
            <path d={`M-4.3 1.7 C-2 2.6 2 2.6 4.2 1.7 L${x1} ${1.2 - k * 0.3} M-4.7 3.8 C-2 4.6 2 4.6 4.5 3.7 L${x1} ${3 - k * 0.3}`} fill="none" stroke="#E0A873" strokeWidth={0.12} strokeDasharray="0.36 0.3" />
            <path d="M-4.6 1.5 L-4.9 3.9" stroke="#E0A873" strokeWidth={0.2} />
            <g transform={`translate(${x1 + 9.8} ${4.6 - k * 0.3}) rotate(-68)`}>
              <path d="M-4.9 5.6 C-6 12 -7 20 -7.4 32 H7.2 C7 20 6 12 5 5.6 Z" fill="#5A3622" stroke={L} strokeWidth={0.3} />
              <HandArt kind="fist" look={PLAN} lw={0.27} dw={0.15} />
            </g>
          </g>
        </Cold>
      </g>
      <Motes f={f} k={0.4} col="#CFE0F6" seed={5} />
    </svg>
  );
};
