import React from 'react';
import {staticFile} from 'remotion';
import {INK, useSafeId} from '../ink';
import {BeamIcon, FuelIcon, Lbl, Seg7, TurnArrow} from './lcd';
import {Bolt, Hose, Ignition, MirrorView, Resolved, Station} from './shared';
import {REDLINE} from './types';

/**
 * The Captain's view: wide flat bar with the yellow/black pad, small round LCD left of centre, stalk mirrors
 * (right one tall, left one lower, as on the bike), round black tank with the R4GE sticker.
 * Same zones as R15Cockpit. The instrument is bigger than life so the speed reads on a phone.
 */
const ON = '#FFF4DC';
const DIM = '#A79F8D';
const C: [number, number] = [402, 1168];
const R = 96;
const pt = (r: number, a: number): string => `${(C[0] + r * Math.cos((a * Math.PI) / 180)).toFixed(1)} ${(C[1] + r * Math.sin((a * Math.PI) / 180)).toFixed(1)}`;

const Pod: React.FC<{v: Resolved}> = ({v}) => {
  const {max, red} = REDLINE.ronin;
  const N = 30;
  const a0 = 152, sweep = 236;
  const lit = Math.round((v.rpm / max) * N);
  return (
    <g strokeLinejoin="round">
      {/* bracket to the top yoke, shell, bezel */}
      <path d={`M${C[0] + 40} ${C[1] + 60} L${C[0] + 98} ${C[1] + 134} H${C[0] + 30} L${C[0] - 10} ${C[1] + 80} Z`} fill="#17181B" stroke={INK} strokeWidth={7} />
      <circle cx={C[0]} cy={C[1]} r={R + 6} fill="#17181B" stroke={INK} strokeWidth={8} />
      <path d={`M${pt(R - 1, 190)} A${R - 1} ${R - 1} 0 0 1 ${pt(R - 1, 300)}`} fill="none" stroke="#6A6F77" strokeWidth={4} strokeLinecap="round" />
      <circle cx={C[0]} cy={C[1]} r={R - 9} fill="#0A0A09" stroke={INK} strokeWidth={4} />
      <circle cx={C[0]} cy={C[1]} r={R - 12} fill="#15140F" />
      {/* rev arc */}
      {Array.from({length: N}, (_, i) => {
        const a = a0 + (sweep * i) / N, b = a + sweep / N - 1.9;
        const isRed = (i / N) * max >= red - 1;
        const c = i < lit ? (isRed ? '#FF4A38' : ON) : isRed ? '#4A1B14' : '#302C22';
        return <path key={i} d={`M${pt(80, a)} A80 80 0 0 1 ${pt(80, b)} L${pt(67, b)} A67 67 0 0 0 ${pt(67, a)} Z`} fill={c} />;
      })}
      <Seg7 t={String(Math.round(v.speed))} x={C[0] + 24} y={C[1] - 34} h={56} w={31} stroke={9} on={ON} off="#1F1D16" anchor="end" glow="#FFE9B8" />
      <Seg7 t={String(v.gear)} x={C[0] + 47} y={C[1] - 28} h={33} w={18} stroke={5.4} on="#FFB81F" anchor="middle" />
      <Lbl x={C[0] + 46} y={C[1] + 22} t="GEAR" s={13} c={DIM} />
      <Lbl x={C[0] - 6} y={C[1] + 40} t="km/h" s={16} c={DIM} />
      <Seg7 t={v.time} x={C[0] - 16} y={C[1] - 60} h={18} w={10} stroke={3} on={DIM} />
      <FuelIcon x={C[0] - 42} y={C[1] + 57} c={v.fuel < 0.15 ? '#FFB81F' : DIM} s={0.72} />
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={C[0] - 28 + i * 10} y={C[1] + 51} width={7.5} height={12} rx={1.4} fill={i < Math.ceil(v.fuel * 6 - 0.01) ? (v.fuel < 0.18 ? '#FFB81F' : ON) : '#302C22'} />)}
      <Seg7 t={v.trip.toFixed(1)} x={C[0] + 2} y={C[1] + 68} h={11} w={6} stroke={2} on={DIM} anchor="middle" />
      <path d={`M${pt(R - 14, 200)} A${R - 14} ${R - 14} 0 0 1 ${pt(R - 14, 262)} L${pt(40, 235)} Z`} fill="#FFFFFF" opacity={0.05} />
    </g>
  );
};

/** Lamp bar on the yoke cover beside the round display. */
const Lamps: React.FC<{v: Resolved}> = ({v}) => (
  <g>
    <path d="M524 1178 Q526 1164 540 1163 H760 Q776 1164 778 1178 L782 1222 Q782 1236 768 1237 H534 Q520 1236 520 1222 Z" fill="#141518" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M536 1173 H762" stroke="#3D4148" strokeWidth={3} strokeLinecap="round" />
    <TurnArrow x={556} y={1203} dir={-1} on={v.left} s={0.92} />
    <TurnArrow x={760} y={1203} dir={1} on={v.right} s={0.92} />
    <g>
      {v.neutral ? <circle cx={612} cy={1203} r={24} fill="#35E07A" opacity={0.2} /> : null}
      <circle cx={612} cy={1203} r={15} fill={v.neutral ? '#2FD874' : '#17241D'} stroke={INK} strokeWidth={3} />
      <path d="M607 1209 V1197 L617 1209 V1197" fill="none" stroke={v.neutral ? '#062B15' : '#3A5546'} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
    </g>
    <circle cx={659} cy={1203} r={17} fill="none" stroke={v.abs ? '#FFB81F' : '#40361F'} strokeWidth={3} /><Lbl x={659} y={1208.5} t="ABS" s={14.5} c={v.abs ? '#FFB81F' : '#5A4C2B'} />
    <BeamIcon x={708} y={1203} on={v.highBeam} />
  </g>
);

const StalkMirror: React.FC<{side: 1 | -1; cy: number; dist: number}> = ({side, cy, dist}) => {
  const id = useSafeId();
  const x = 984;
  return (
    <g transform={side < 0 ? 'translate(1080 0) scale(-1 1)' : undefined} strokeLinejoin="round" strokeLinecap="round">
      <path d={`M808 1290 Q${862} ${1240} ${x - 42} ${cy + 44}`} fill="none" stroke={INK} strokeWidth={21} /><path d={`M808 1290 Q${862} ${1240} ${x - 42} ${cy + 44}`} fill="none" stroke="#202226" strokeWidth={11} />
      <path d={`M812 1280 Q860 1236 ${x - 46} ${cy + 42}`} fill="none" stroke="#4A4E55" strokeWidth={3} />
      <path d="M796 1282 L814 1268 L826 1284 L808 1300 Z" fill="#2B2E33" stroke={INK} strokeWidth={4} />
      <ellipse cx={x} cy={cy} rx={76} ry={54} fill="#141518" stroke={INK} strokeWidth={8} transform={`rotate(-9 ${x} ${cy})`} />
      <defs><clipPath id={id + 'c'}><ellipse cx={x} cy={cy} rx={65} ry={44} transform={`rotate(-9 ${x} ${cy})`} /></clipPath></defs>
      <g clipPath={`url(#${id}c)`}><g transform={`translate(${x} ${cy}) rotate(-6) scale(0.82 0.95)`}><MirrorView dist={dist} id={id + 'g'} flip={side < 0} /></g></g>
      <ellipse cx={x} cy={cy} rx={65} ry={44} fill="none" stroke={INK} strokeWidth={4} transform={`rotate(-9 ${x} ${cy})`} />
      <path d={`M${x - 66} ${cy - 10} Q${x - 50} ${cy - 46} ${x + 2} ${cy - 49}`} fill="none" stroke="#5A6069" strokeWidth={3} />
    </g>
  );
};

export const RoninCockpit: React.FC<{v: Resolved}> = ({v}) => {
  const id = useSafeId();
  const turn = `rotate(${v.steer.toFixed(2)} 540 1390)`;
  const barD = 'M540 1326 H600 Q640 1326 676 1312 L748 1296 Q770 1292 790 1296 L824 1306';
  return (
    <g>
      <defs>
        <linearGradient id={id + 'tank'} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#070708" /><stop offset="0.16" stopColor="#1B1C1F" /><stop offset="0.45" stopColor="#111214" /><stop offset="0.78" stopColor="#24262A" /><stop offset="1" stopColor="#080809" />
        </linearGradient>
        <linearGradient id={id + 'sheen'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D5DEE6" stopOpacity={0} /><stop offset="0.3" stopColor="#D5DEE6" stopOpacity={0.42} /><stop offset="1" stopColor="#D5DEE6" stopOpacity={0.03} /></linearGradient>
        <clipPath id={id + 'pad'}><rect x={446} y={1247} width={200} height={40} rx={19} /></clipPath>
      </defs>
      <g strokeLinejoin="round" strokeLinecap="round">
        <g transform={turn}>
          {v.mirrors ? <g><StalkMirror side={1} cy={1112} dist={v.dist} /><StalkMirror side={-1} cy={1168} dist={v.dist} /></g> : null}
          {/* back of the headlamp bucket + the small cowl, seen past the instruments */}
          <path d="M440 1290 Q436 1186 474 1146 Q504 1124 556 1124 Q628 1124 656 1154 Q684 1194 676 1290 Z" fill="#0F1012" stroke={INK} strokeWidth={8} />
          <path d="M500 1142 Q556 1130 616 1146" fill="none" stroke="#454A52" strokeWidth={4} />
          <path d="M392 1330 L404 1270 H676 L688 1330 L700 1500 H380 Z" fill="#0F1012" stroke={INK} strokeWidth={8} />
          <Hose d="M690 1282 Q650 1262 626 1300 Q612 1356 634 1450" w={8} c="#141518" hi="#26292E" />
          <Hose d="M330 1300 Q400 1270 440 1312 Q462 1360 446 1450" w={8} c="#141518" hi="#26292E" />
          <Hose d="M346 1320 Q420 1330 462 1386 L470 1452" w={7} c="#121316" hi="#24262B" />
          {/* top yoke, fork caps, risers */}
          <path d="M388 1384 Q392 1352 426 1350 H654 Q688 1352 692 1384 L684 1424 Q672 1446 640 1442 L584 1434 Q540 1454 496 1434 L440 1442 Q408 1446 396 1424 Z" fill="#1B1C1F" stroke={INK} strokeWidth={8} />
          <path d="M406 1366 Q412 1360 428 1360 H648" fill="none" stroke="#33363B" strokeWidth={4} />
          {[428, 652].map((x) => (
            <g key={x}>
              <circle cx={x} cy={1398} r={29} fill="#141518" stroke={INK} strokeWidth={5} /><circle cx={x} cy={1398} r={20} fill="#2A2C30" stroke={INK} strokeWidth={3} />
              <path d={`M${x - 8} 1398 L${x - 4} 1391 H${x + 4} L${x + 8} 1398 L${x + 4} 1405 H${x - 4} Z`} fill="#0C0D0F" /><path d={`M${x - 15} 1388 A18 18 0 0 1 ${x + 8} 1382`} fill="none" stroke="#474B52" strokeWidth={3} />
            </g>
          ))}
          {[490, 590].map((x) => (
            <g key={x}><rect x={x - 21} y={1306} width={42} height={62} rx={8} fill="#1F2125" stroke={INK} strokeWidth={6} /><Bolt x={x - 9} y={1356} r={5} c="#33363C" /><Bolt x={x + 9} y={1356} r={5} c="#33363C" /></g>
          ))}
          <circle cx={540} cy={1406} r={21} fill="#26282C" stroke={INK} strokeWidth={5} /><path d="M530 1406 L535 1397 H545 L550 1406 L545 1415 H535 Z" fill="#101114" />
          <Ignition x={540} y={1468} />
          {/* flat tapered bar */}
          {[-1, 1].map((s) => (
            <g key={s} transform={s < 0 ? 'translate(1080 0) scale(-1 1)' : undefined} fill="none"><path d={barD} stroke={INK} strokeWidth={42} /><path d={barD} stroke="#1E2024" strokeWidth={30} /><path d={barD} stroke="#383C42" strokeWidth={4} transform="translate(-2 -9)" /></g>
          ))}
          <Lamps v={v} />
          <Pod v={v} />
          {/* bar pad: yellow and black bands, blank. It ends at y 1287, above the caption strip */}
          <g>
            <path d="M470 1310 L466 1268 M622 1310 L626 1268" stroke={INK} strokeWidth={16} /><path d="M470 1310 L466 1268 M622 1310 L626 1268" stroke="#26282C" strokeWidth={8} />
            <rect x={446} y={1247} width={200} height={40} rx={19} fill="#E2B32A" stroke={INK} strokeWidth={7} />
            <g clipPath={`url(#${id}pad)`}><path d={[462, 508, 554, 600].map((x) => `M${x} 1290 l28 -48 h22 l-28 48 Z`).join(' ')} fill="#141416" /><path d="M446 1254 H646" stroke="#FFF2B0" strokeWidth={5} opacity={0.5} /><rect x={446} y={1276} width={200} height={12} fill="#0D0D0D" opacity={0.3} /></g>
          </g>
          <Station side="left" at={[924, 1332]} rot={3} bike="ronin" v={v} metal="#34373C" metalHi="#7C828A" barEnd="#26282C" />
        </g>
        {/* knees gripping the tank */}
        {[-1, 1].map((s) => (
          <g key={s} transform={s < 0 ? 'translate(1080 0) scale(-1 1)' : undefined}>
            <path d="M770 1990 Q800 1790 900 1748 Q1010 1730 1120 1800 V1990 Z" fill="#15161A" stroke={INK} strokeWidth={9} />
            <path d="M836 1850 Q900 1784 1000 1790" fill="none" stroke="#2F3238" strokeWidth={6} /><path d="M822 1900 Q900 1826 1040 1846" fill="none" stroke={INK} strokeWidth={4} />
          </g>
        ))}
        {/* tank: rounder and shorter than the R15's */}
        <path d="M360 1546 Q430 1502 540 1502 Q650 1502 720 1546 Q858 1604 872 1726 Q876 1830 800 1920 L776 1990 H304 L280 1920 Q204 1830 208 1726 Q222 1604 360 1546 Z" fill={`url(#${id}tank)`} stroke={INK} strokeWidth={10} />
        <path d="M254 1710 Q276 1612 384 1560 Q340 1640 330 1740 Q328 1830 356 1920 H318 Q240 1820 254 1710 Z" fill={`url(#${id}sheen)`} />
        <path d="M756 1590 Q826 1640 832 1724 Q832 1780 800 1834 Q808 1690 756 1590 Z" fill="#D5DEE6" opacity={0.18} />
        <path d="M240 1810 Q296 1800 336 1850 M840 1810 Q784 1800 744 1850" fill="none" stroke="#3B3F45" strokeWidth={5} />
        <path d="M540 1506 V1542 M540 1690 V1712" stroke="#2A2C31" strokeWidth={5} />
        <circle cx={540} cy={1616} r={72} fill="#1B1C1F" stroke={INK} strokeWidth={7} /><circle cx={540} cy={1616} r={54} fill="#2A2C30" stroke={INK} strokeWidth={4} />
        <path d="M498 1586 A52 52 0 0 1 568 1573" fill="none" stroke="#8B9098" strokeWidth={5} />
        {[0, 60, 120, 180, 240, 300].map((a) => <Bolt key={a} x={540 + 63 * Math.cos((a * Math.PI) / 180)} y={1616 + 63 * Math.sin((a * Math.PI) / 180)} r={5} c="#6A6F77" />)}
        <rect x={518} y={1598} width={44} height={36} rx={9} fill="#15161A" stroke={INK} strokeWidth={4} /><path d="M527 1608 H552" stroke="#4F545C" strokeWidth={3.4} />
        {/* the club sticker (supplied artwork) */}
        <image href={staticFile('brand/r4ge-sticker.png')} x={440} y={1722} width={200} height={111} preserveAspectRatio="xMidYMid meet" />
        <g transform={turn}><Station side="right" at={[924, 1332]} rot={3} bike="ronin" v={v} metal="#34373C" metalHi="#7C828A" barEnd="#26282C" /></g>
      </g>
    </g>
  );
};
