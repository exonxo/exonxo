import React from 'react';
import {isR15Custom, R15_PAINT} from '../bikes/r15CustomPaint';
import {INK, useSafeId} from '../ink';
import {BeamIcon, FuelIcon, Lbl, Seg7, TurnArrow} from './lcd';
import {Bolt, Hose, Ignition, MirrorView, Resolved, Station} from './shared';
import {REDLINE} from './types';

/**
 * The R15 rider's view: low screen, rectangular LCD, clip-ons under the top yoke, long black tank with blue edges.
 * Drawn in the 1080 × 1920 frame. Layout (do not move without checking the Reels that use it):
 *   y 1062–1285 screen, instruments, mirrors: clear of the car ahead at 5.2 m (its wheels end at y ≈ 1048)
 *   x 380–465   may be hidden by the phone, so speed and gear sit to the right of x 480
 *   y 1290–1440 burned-in captions: only near-black shapes here
 *   y > 1500    finished, but Instagram's own interface covers it
 */
const BLUE = '#1F5BFF';
const LCD_ON = '#E9F4FF';
const LCD_DIM = '#8FA9C2';

const Lcd: React.FC<{v: Resolved}> = ({v}) => {
  const {max, red} = REDLINE.r15;
  const N = 24;
  const lit = Math.round((v.rpm / max) * N);
  const x0 = 394, x1 = 686;
  return (
    <g>
      {/* housing, bezel, glass */}
      <path d="M352 1138 Q354 1116 376 1112 L540 1104 L704 1112 Q726 1116 728 1138 L734 1262 Q734 1284 712 1285 H368 Q346 1284 346 1262 Z" fill="#17191D" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M362 1136 Q364 1124 378 1121 L540 1113 L702 1121 Q716 1124 718 1136" fill="none" stroke="#4A4F58" strokeWidth={3.5} strokeLinecap="round" />
      <rect x={380} y={1130} width={320} height={146} rx={12} fill="#080C12" stroke={INK} strokeWidth={5} />
      <rect x={384} y={1134} width={312} height={138} rx={9} fill="#0D1622" />
      {/* rev bar: blocks grow taller to the right, red zone at the end */}
      {Array.from({length: N}, (_, i) => {
        const w = (x1 - x0) / N;
        const isRed = (i / N) * max >= red - 1;
        const h = 13 + (i / N) * 11;
        const c = i < lit ? (isRed ? '#FF4A38' : i > N * 0.72 ? '#FFC94A' : LCD_ON) : isRed ? '#43181A' : '#1B2939';
        return <rect key={i} x={x0 + i * w} y={1166 - h} width={w - 3} height={h} rx={1.6} fill={c} />;
      })}
      <path d={`M${x0} 1171 H${x1}`} stroke="#33485F" strokeWidth={2} />
      {/* speed */}
      <Seg7 t={String(Math.round(v.speed))} x={612} y={1182} h={62} w={36} stroke={10} on={LCD_ON} off="#132030" anchor="end" glow="#9CCBFF" />
      <Lbl x={608} y={1265} t="km/h" s={18} c={LCD_DIM} a="end" />
      {/* gear in its own frame */}
      <rect x={634} y={1180} width={52} height={66} rx={7} fill="#14243A" stroke="#4776B8" strokeWidth={3} />
      <Seg7 t={String(v.gear)} x={660} y={1190} h={46} w={27} stroke={7.5} on="#FFFFFF" anchor="middle" />
      <Lbl x={660} y={1265} t="GEAR" s={17} c={LCD_DIM} />
      {/* clock, trip, fuel */}
      <Seg7 t={v.time} x={396} y={1184} h={25} w={14} stroke={4} on={LCD_ON} />
      <Seg7 t={v.trip.toFixed(1)} x={396} y={1217} h={18} w={10} stroke={3} on={LCD_DIM} />
      <Lbl x={462} y={1235} t="km" s={16} c={LCD_DIM} a="start" />
      <FuelIcon x={403} y={1257} c={v.fuel < 0.15 ? '#FFB81F' : LCD_DIM} s={0.95} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={420 + i * 12} y={1249} width={9} height={15} rx={1.5} fill={i < Math.ceil(v.fuel * 6 - 0.01) ? (v.fuel < 0.18 ? '#FFB81F' : LCD_ON) : '#1B2939'} />
      ))}
      {/* glass reflection */}
      <path d="M384 1143 Q384 1134 393 1134 H470 L400 1272 H393 Q384 1272 384 1263 Z" fill="#FFFFFF" opacity={0.05} />
      <path d="M560 1134 H590 L520 1272 H490 Z" fill="#FFFFFF" opacity={0.035} />
    </g>
  );
};

/** Lamp strip on the cowl either side of the display. */
const Lamps: React.FC<{v: Resolved}> = ({v}) => (
  <g>
    <TurnArrow x={302} y={1166} dir={-1} on={v.left} />
    <TurnArrow x={778} y={1166} dir={1} on={v.right} />
    <g>
      {v.neutral ? <circle cx={310} cy={1199} r={22} fill="#35E07A" opacity={0.2} /> : null}
      <circle cx={310} cy={1199} r={13} fill={v.neutral ? '#2FD874' : '#17241D'} stroke={INK} strokeWidth={3} />
      <path d="M305 1205 V1193 L315 1205 V1193" fill="none" stroke={v.neutral ? '#062B15' : '#3A5546'} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
    </g>
    <BeamIcon x={766} y={1201} on={v.highBeam} s={0.9} />
    <g>
      {v.abs ? <circle cx={316} cy={1234} r={25} fill="#FFB81F" opacity={0.2} /> : null}
      <circle cx={316} cy={1234} r={16} fill="none" stroke={v.abs ? '#FFB81F' : '#40361F'} strokeWidth={3} />
      <Lbl x={316} y={1239} t="ABS" s={13.5} c={v.abs ? '#FFB81F' : '#5A4C2B'} />
    </g>
    <g>
      <path d="M768 1239 a11 11 0 0 1 0 20 M756 1243 h11 v12 h-11 l-6 -4 v-4 Z" fill="none" stroke="#5A2B27" strokeWidth={3} strokeLinejoin="round" />
    </g>
  </g>
);

const FairingMirror: React.FC<{side: 1 | -1; dist: number}> = ({side, dist}) => {
  const id = useSafeId();
  return (
    <g transform={side < 0 ? 'translate(1080 0) scale(-1 1)' : undefined} strokeLinejoin="round" strokeLinecap="round">
      {/* two-bolt stay from the fairing nose */}
      <path d="M838 1258 L856 1234 L934 1204 L944 1220 L872 1262 Z" fill="#17191D" stroke={INK} strokeWidth={7} />
      <path d="M866 1240 L930 1214" stroke="#3E434B" strokeWidth={3.5} />
      <path d="M914 1174 Q912 1152 936 1144 L1052 1120 Q1078 1116 1082 1138 L1084 1172 Q1084 1192 1064 1198 L956 1216 Q922 1220 914 1174 Z" fill="#141519" stroke={INK} strokeWidth={8} />
      <defs><clipPath id={id + 'c'}><path d="M926 1174 Q924 1160 942 1155 L1052 1132 Q1069 1130 1072 1144 L1073 1168 Q1073 1183 1058 1187 L958 1205 Q932 1207 926 1174 Z" /></clipPath></defs>
      <g clipPath={`url(#${id}c)`}><g transform="translate(1000 1170) rotate(-11) scale(0.78)"><MirrorView dist={dist} id={id + 'g'} flip={side < 0} /></g></g>
      <path d="M926 1174 Q924 1160 942 1155 L1052 1132 Q1069 1130 1072 1144 L1073 1168 Q1073 1183 1058 1187 L958 1205 Q932 1207 926 1174 Z" fill="none" stroke={INK} strokeWidth={4} />
      <path d="M922 1160 Q926 1152 940 1149 L1050 1126" fill="none" stroke="#5A6069" strokeWidth={3} />
    </g>
  );
};

export const R15Cockpit: React.FC<{v: Resolved; /** 'greypink' | 'pink' = the custom R15 of Episode 9 (default: the black bike) */ livery?: string}> = ({v, livery}) => {
  const id = useSafeId();
  // paint seen from the saddle: tank, the lines on it, the fairing stripes, fork caps and bar ends
  const c = isR15Custom(livery) ? R15_PAINT[livery] : null;
  const tank = c ? [c.bodySh, c.body, c.bodyDeep, c.body, c.bodySh] : ['#08090A', '#1C1E23', '#131418', '#23262C', '#090A0B'];
  const line = c ? c.accent : BLUE;
  const capFill = c ? '#B8902C' : '#1B2A4E';
  const capHi = c ? '#F4DE92' : '#3F5588';
  const barEnd = c ? c.barEnd : '#1C3F9A';
  const turn = `rotate(${v.steer.toFixed(2)} 540 1390)`;
  return (
    <g>
      <defs>
        <linearGradient id={id + 'scr'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B9CCDD" stopOpacity={0.1} /><stop offset="1" stopColor="#1B232C" stopOpacity={0.55} /></linearGradient>
        <linearGradient id={id + 'tank'} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={tank[0]} /><stop offset="0.2" stopColor={tank[1]} /><stop offset="0.5" stopColor={tank[2]} /><stop offset="0.8" stopColor={tank[3]} /><stop offset="1" stopColor={tank[4]} />
        </linearGradient>
        {c ? <linearGradient id={id + 'tl'} gradientUnits="userSpaceOnUse" x1="0" y1="1990" x2="0" y2="1720"><stop offset="0" stopColor={c.tankLine[0]} /><stop offset="1" stopColor={c.tankLine[1]} /></linearGradient> : null}
        <linearGradient id={id + 'sheen'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A9C4DE" stopOpacity={0} /><stop offset="0.35" stopColor="#A9C4DE" stopOpacity={0.4} /><stop offset="1" stopColor="#A9C4DE" stopOpacity={0.03} /></linearGradient>
      </defs>
      <g strokeLinejoin="round" strokeLinecap="round">
        {/* smoked screen: clear at the top edge so the road stays visible through it */}
        <path d="M268 1246 Q300 1130 372 1084 Q448 1062 540 1062 Q632 1062 708 1084 Q780 1130 812 1246 Z" fill={`url(#${id}scr)`} />
        <path d="M268 1246 Q300 1130 372 1084 Q448 1062 540 1062 Q632 1062 708 1084 Q780 1130 812 1246" fill="none" stroke={INK} strokeWidth={7} />
        <path d="M284 1226 Q314 1136 378 1093 Q452 1071 540 1071 Q600 1071 650 1080" fill="none" stroke="#DCE8F2" strokeWidth={3} opacity={0.75} />
        <path d="M724 1108 Q770 1150 788 1214" fill="none" stroke="#DCE8F2" strokeWidth={5} opacity={0.35} />

        {v.mirrors ? <g><FairingMirror side={1} dist={v.dist} /><FairingMirror side={-1} dist={v.dist} /></g> : null}

        {/* inner fairing: cowl round the instruments, side wings falling to the tank */}
        <path d="M232 1290 L262 1212 Q280 1168 318 1152 L372 1124 H708 L762 1152 Q800 1168 818 1212 L848 1290 L900 1440 L980 1990 H100 L180 1440 Z" fill="#101114" stroke={INK} strokeWidth={8} />
        <path d="M250 1284 L276 1218 Q290 1180 326 1163 M830 1284 L804 1218 Q790 1180 754 1163" fill="none" stroke="#3A3E46" strokeWidth={4} />
        <path d="M206 1440 L246 1316 M874 1440 L834 1316" stroke="#22252A" strokeWidth={5} />
        <path d="M208 1470 L178 1610 M872 1470 L902 1610" stroke={line} strokeWidth={7} opacity={0.85} />
        <Bolt x={262} y={1300} r={7} c="#24272C" /><Bolt x={818} y={1300} r={7} c="#24272C" />
        <Lamps v={v} />
        <g transform="translate(0 -11)"><Lcd v={v} /></g>
        {/* mode / set buttons under the display */}
        <rect x={478} y={1290} width={46} height={11} rx={5} fill="#1E2126" stroke={INK} strokeWidth={3} /><rect x={556} y={1290} width={46} height={11} rx={5} fill="#1E2126" stroke={INK} strokeWidth={3} />

        {/* everything that turns with the bars */}
        <g transform={turn}>
          <Hose d="M742 1300 Q700 1300 676 1336 Q660 1372 668 1440" w={8} c="#141518" hi="#26292E" />
          <Hose d="M330 1322 Q392 1306 416 1346 Q430 1380 414 1448" w={8} c="#141518" hi="#26292E" />
          <Hose d="M750 1352 Q706 1352 690 1392 L684 1452" w={7} c="#121316" hi="#24262B" />
          {/* clip-on tubes from the fork clamps */}
          {[-1, 1].map((s) => (
            <g key={s} transform={s < 0 ? 'translate(1080 0) scale(-1 1)' : undefined}>
              <path d="M654 1376 L812 1332" stroke={INK} strokeWidth={42} /><path d="M654 1376 L812 1332" stroke="#23262B" strokeWidth={30} /><path d="M662 1366 L806 1326" stroke="#363A41" strokeWidth={4} />
            </g>
          ))}
          {/* top yoke with fork caps, stem nut, clamp bolts */}
          <path d="M376 1372 Q380 1338 416 1334 L474 1338 Q540 1354 606 1338 L664 1334 Q700 1338 704 1372 L694 1414 Q680 1436 648 1432 L596 1420 Q540 1452 484 1420 L432 1432 Q400 1436 386 1414 Z" fill="#1D1F24" stroke={INK} strokeWidth={8} />
          <path d="M396 1356 Q402 1346 418 1344 L474 1349 Q540 1364 606 1349 L660 1344" fill="none" stroke="#363A41" strokeWidth={4} />
          {[424, 656].map((x) => (
            <g key={x}>
              <circle cx={x} cy={1384} r={30} fill="#141519" stroke={INK} strokeWidth={5} /><circle cx={x} cy={1384} r={21} fill={capFill} stroke={INK} strokeWidth={3} />
              <path d={`M${x - 8} 1384 L${x - 4} 1377 H${x + 4} L${x + 8} 1384 L${x + 4} 1391 H${x - 4} Z`} fill="#0C0D0F" />
              <path d={`M${x - 15} 1374 A18 18 0 0 1 ${x + 8} 1368`} fill="none" stroke={capHi} strokeWidth={3} />
            </g>
          ))}
          <circle cx={540} cy={1394} r={24} fill="#26292E" stroke={INK} strokeWidth={5} /><path d="M528 1394 L534 1384 H546 L552 1394 L546 1404 H534 Z" fill="#101114" stroke="#3B3F46" strokeWidth={2.4} />
          <Bolt x={470} y={1376} r={6} c="#2A2D32" /><Bolt x={610} y={1376} r={6} c="#2A2D32" />
          <Ignition x={540} y={1462} />
          <Station side="left" at={[912, 1336]} rot={6} bike="r15" v={v} metal="#8E949C" metalHi="#D8DDE3" barEnd={barEnd} />
        </g>
        {/* knees gripping the tank */}
        {[-1, 1].map((s) => (
          <g key={s} transform={s < 0 ? 'translate(1080 0) scale(-1 1)' : undefined}>
            <path d="M770 1990 Q800 1790 900 1748 Q1010 1730 1120 1800 V1990 Z" fill="#15161A" stroke={INK} strokeWidth={9} />
            <path d="M836 1850 Q900 1784 1000 1790" fill="none" stroke="#2F3238" strokeWidth={6} /><path d="M822 1900 Q900 1826 1040 1846" fill="none" stroke={INK} strokeWidth={4} />
          </g>
        ))}
        {/* tank */}
        <path d="M386 1522 Q440 1494 540 1494 Q640 1494 694 1522 Q826 1560 862 1660 Q880 1740 818 1828 L784 1990 H296 L262 1828 Q200 1740 218 1660 Q254 1560 386 1522 Z" fill={`url(#${id}tank)`} stroke={INK} strokeWidth={10} />
        <path d="M266 1640 Q300 1566 404 1534 Q368 1600 356 1700 Q350 1800 372 1920 H322 Q250 1770 266 1640 Z" fill={`url(#${id}sheen)`} />
        <path d="M744 1560 Q800 1594 816 1656 Q824 1720 790 1786 Q800 1660 744 1560 Z" fill="#A9C4DE" opacity={0.2} />
        {c ? null : <path d="M414 1534 Q376 1600 366 1700 Q362 1800 384 1990 M666 1534 Q704 1600 714 1700 Q718 1800 696 1990" fill="none" stroke={BLUE} strokeWidth={8} />}
        <path d="M426 1534 Q390 1602 380 1700 M654 1534 Q690 1602 700 1700" fill="none" stroke={c ? c.bodySh : '#3A3E45'} strokeWidth={3} />
        <path d="M232 1690 Q300 1720 330 1812 M848 1690 Q780 1720 750 1812" fill="none" stroke="#2C2F36" strokeWidth={5} />
        {/* flush filler cap: ring of bolts, key flap */}
        <circle cx={540} cy={1630} r={74} fill="#1A1C20" stroke={INK} strokeWidth={7} /><circle cx={540} cy={1630} r={58} fill="#26292F" stroke={INK} strokeWidth={4} />
        <path d="M494 1598 A56 56 0 0 1 572 1584" fill="none" stroke="#878E98" strokeWidth={5} />
        {[15, 75, 135, 195, 255, 315].map((a) => <Bolt key={a} x={540 + 66 * Math.cos((a * Math.PI) / 180)} y={1630 + 66 * Math.sin((a * Math.PI) / 180)} r={5.5} c="#6A6F77" />)}
        <path d="M514 1622 Q514 1610 526 1610 H554 Q566 1610 566 1622 V1640 Q566 1652 554 1652 H526 Q514 1652 514 1640 Z" fill="#15171A" stroke={INK} strokeWidth={4} /><path d="M524 1620 H556" stroke="#4F545C" strokeWidth={3.4} />
        {c ? (
          <g>
            {/* custom bike: the dark panel on the tank with its coloured outline, in place of the rubber pad */}
            <path d="M448 1742 Q540 1716 632 1742 L648 1990 H432 Z" fill={c.tankPanel} stroke={INK} strokeWidth={5} />
            <path d="M448 1742 L432 1990 M632 1742 L648 1990" fill="none" stroke={`url(#${id}tl)`} strokeWidth={11} />
            <path d="M448 1742 Q540 1716 632 1742" fill="none" stroke={c.tankLine[1]} strokeWidth={5} />
          </g>
        ) : (
          <g>
            {/* rubber tank pad */}
            <path d="M486 1752 Q540 1734 594 1752 L604 1860 Q572 1920 540 1950 Q508 1920 476 1860 Z" fill="#0E0F11" stroke={INK} strokeWidth={5} />
            <path d="M498 1768 L540 1786 L582 1768 M494 1800 L540 1820 L586 1800 M492 1832 L540 1854 L588 1832" fill="none" stroke="#2A2D32" strokeWidth={5} />
          </g>
        )}
        {/* right hand last: its forearm crosses the tank shoulder */}
        <g transform={turn}><Station side="right" at={[912, 1336]} rot={6} bike="r15" v={v} metal="#8E949C" metalHi="#D8DDE3" barEnd={barEnd} /></g>
      </g>
    </g>
  );
};
