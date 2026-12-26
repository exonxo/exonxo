import React from 'react';
import {INK, useSafeId} from '../ink';
import {Grip, HAND_LOOKS, Hand, LeverSet, squeezeParts, SwitchPod} from './Hand';
import {BeamIcon, FuelIcon, Lbl, Seg7, TurnArrow} from './lcd';
import {Bolt, Hose, Ignition, MirrorView, Resolved} from './shared';
import {CockpitBike, REDLINE} from './types';

/**
 * Rider's view of the four crew bikes that share an upright bar: Latif's roadster (cb350rs), Plan's classic (in his dark green),
 * the Creator's adventure bike (himalayan) and Nomad's dual-sport (xpulse210); plus Newbie's hunter350 (Ep07).
 * Same frame zones as R15Cockpit / RoninCockpit: instruments in y 1062–1285, only near-black shapes in the
 * caption strip (y 1290–1440), grips at the same place so RiderPOV scenes can swap bikes.
 */
type Crew = Exclude<CockpitBike, 'ronin' | 'r15'>;
type Style = {
  /** tank paint, left to right across the gradient; `tankW` narrows it about the centre line */
  tank: [string, string, string, string, string]; tankW: number; sheen: string;
  cap: [number, string];
  /** plastics / yoke, bar tube and its highlight */
  yoke: string; forkCap: string; bar: string; barHi: string;
  mirror: 'round' | 'rect'; shell: string; shellHi: string; mirrorY: [number, number];
  metal: string; metalHi: string; barEnd: string;
  brace?: string;
};
const STYLE: Record<Crew, Style> = {
  cb350rs: {tank: ['#060607', '#1B1C1F', '#101113', '#25272B', '#070708'], tankW: 1.02, sheen: '#D5DEE6', cap: [540, '#C9CDD2'], yoke: '#1B1C1F', forkCap: '#B9BEC5', bar: '#1E2024', barHi: '#3A3E44', mirror: 'rect', shell: '#141518', shellHi: '#5A6069', mirrorY: [1118, 1118], metal: '#34373C', metalHi: '#7C828A', barEnd: '#B9BEC5'},
  classic: {tank: ['#101E17', '#2F4A3A', '#23382C', '#3A5A47', '#14241B'], tankW: 1, sheen: '#DCEBE1', cap: [596, '#D7DBE0'], yoke: '#2A2C30', forkCap: '#D7DBE0', bar: '#AEB3BA', barHi: '#F1F3F5', mirror: 'round', shell: '#C4C9CF', shellHi: '#FFFFFF', mirrorY: [1108, 1108], metal: '#9EA3A9', metalHi: '#E4E7EB', barEnd: '#D7DBE0'},
  himalayan: {tank: ['#08090A', '#1B1C1F', '#141517', '#2A2C30', '#0B0C0D'], tankW: 0.98, sheen: '#C9CDD2', cap: [540, '#2A2C30'], yoke: '#1B1C1F', forkCap: '#2A2C30', bar: '#1E2024', barHi: '#3A3E44', mirror: 'rect', shell: '#141518', shellHi: '#5A6069', mirrorY: [1100, 1100], metal: '#34373C', metalHi: '#7C828A', barEnd: '#26282C', brace: '#1E2024'},
  xpulse210: {tank: ['#0B1F45', '#1E4FA8', '#173F88', '#2A60C0', '#0D2450'], tankW: 0.8, sheen: '#DCE8FA', cap: [540, '#2A2C30'], yoke: '#1B1C1F', forkCap: '#2A2C30', bar: '#1E2024', barHi: '#3A3E44', mirror: 'rect', shell: '#141518', shellHi: '#5A6069', mirrorY: [1112, 1112], metal: '#34373C', metalHi: '#7C828A', barEnd: '#26282C', brace: '#1E2024'},
  hunter350: {tank: ['#5E0A0C', '#D0211C', '#AE1916', '#E23A30', '#6E0C0E'], tankW: 1, sheen: '#FFE3DB', cap: [540, '#C9CDD2'], yoke: '#1B1C1F', forkCap: '#2A2C30', bar: '#1E2024', barHi: '#4A4E55', mirror: 'round', shell: '#1A1B1E', shellHi: '#6A6F77', mirrorY: [1112, 1112], metal: '#34373C', metalHi: '#7C828A', barEnd: '#26282C'},
};

const polar = (c: [number, number], r: number, a: number): string => `${(c[0] + r * Math.cos((a * Math.PI) / 180)).toFixed(1)} ${(c[1] + r * Math.sin((a * Math.PI) / 180)).toFixed(1)}`;

/** Warning lamps in a row: left arrow tip at x, 204·k px long, centred on y. */
const LampRow: React.FC<{v: Resolved; x: number; y: number; k?: number}> = ({v, x, y, k = 1}) => {
  const s = 0.92 * k;
  return (
    <g>
      <TurnArrow x={x} y={y} dir={-1} on={v.left} s={s} />
      <g transform={`translate(${x + 56 * k} ${y}) scale(${s})`}>
        {v.neutral ? <circle r={25} fill="#35E07A" opacity={0.2} /> : null}
        <circle r={16} fill={v.neutral ? '#2FD874' : '#17241D'} stroke={INK} strokeWidth={3} />
        <path d="M-5 6 V-6 L5 6 V-6" fill="none" stroke={v.neutral ? '#062B15' : '#3A5546'} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
      </g>
      <g transform={`translate(${x + 103 * k} ${y}) scale(${s})`}><circle r={18} fill="none" stroke={v.abs ? '#FFB81F' : '#40361F'} strokeWidth={3} /><Lbl x={0} y={5.5} t="ABS" s={15} c={v.abs ? '#FFB81F' : '#5A4C2B'} /></g>
      <BeamIcon x={x + 152 * k} y={y} on={v.highBeam} s={s} />
      <TurnArrow x={x + 204 * k} y={y} dir={1} on={v.right} s={s} />
    </g>
  );
};

/** Round analogue speedometer (white on black, bright bezel) with a small display in its lower half. */
const AnalogDial: React.FC<{v: Resolved; c: [number, number]; r: number; max: number; bezel: string; bezelHi: string; face?: string; ink?: string; fig?: number}> = ({v, c, r, max, bezel, bezelHi, face = '#101113', ink = '#F3EFE6', fig = 17}) => {
  const a0 = 150, sweep = 240;
  const ang = (s: number) => a0 + (Math.max(0, Math.min(max, s)) / max) * sweep;
  const na = ang(v.speed);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <circle cx={c[0]} cy={c[1]} r={r + 7} fill={bezel} stroke={INK} strokeWidth={8} />
      <path d={`M${polar(c, r + 2, 196)} A${r + 2} ${r + 2} 0 0 1 ${polar(c, r + 2, 300)}`} fill="none" stroke={bezelHi} strokeWidth={5} />
      <circle cx={c[0]} cy={c[1]} r={r - 6} fill="#060607" stroke={INK} strokeWidth={4} />
      <circle cx={c[0]} cy={c[1]} r={r - 9} fill={face} />
      {Array.from({length: max / 10 + 1}, (_, i) => {
        const a = ang(i * 10), big = i % 2 === 0;
        return <path key={i} d={`M${polar(c, r - 13, a)} L${polar(c, r - (big ? 28 : 21), a)}`} stroke={i * 10 >= max - 20 ? '#FF4A38' : ink} strokeWidth={big ? 4.5 : 2.4} />;
      })}
      {Array.from({length: max / 20 + 1}, (_, i) => {
        const [x, y] = polar(c, r - 44, ang(i * 20)).split(' ').map(Number);
        return <Lbl key={i} x={x} y={y + 6} t={String(i * 20)} s={fig} c={ink} />;
      })}
      {/* display: speed in figures (so it reads on a phone), gear, fuel */}
      <rect x={c[0] - 62} y={c[1] + 14} width={124} height={54} rx={8} fill="#0A0F14" stroke={INK} strokeWidth={4} />
      <rect x={c[0] - 58} y={c[1] + 18} width={116} height={46} rx={5} fill="#101A22" />
      <Seg7 t={String(Math.round(v.speed))} x={c[0] + 18} y={c[1] + 23} h={36} w={20} stroke={6} on="#EAF6FF" off="#16242F" anchor="end" glow="#9CCBFF" />
      <Seg7 t={String(v.gear)} x={c[0] + 41} y={c[1] + 24} h={24} w={13} stroke={4} on="#FFB81F" anchor="middle" />
      <Lbl x={c[0] + 41} y={c[1] + 61} t="GEAR" s={10} c="#8FA9C2" />
      <FuelIcon x={c[0] - 26} y={c[1] + 79} c={v.fuel < 0.15 ? '#FFB81F' : '#A79F8D'} s={0.62} />
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={c[0] - 15 + i * 7.4} y={c[1] + 74} width={5.6} height={10} rx={1.2} fill={i < Math.ceil(v.fuel * 6 - 0.01) ? (v.fuel < 0.18 ? '#FFB81F' : ink) : '#35322A'} />)}
      <Lbl x={c[0]} y={c[1] - 22} t="km/h" s={12} c="#A79F8D" />
      {/* needle */}
      <path d={`M${polar(c, 16, na + 180)} L${polar(c, r - 24, na)}`} stroke={INK} strokeWidth={9} />
      <path d={`M${polar(c, 16, na + 180)} L${polar(c, r - 24, na)}`} stroke="#FF5A3C" strokeWidth={4.5} />
      <circle cx={c[0]} cy={c[1]} r={11} fill="#1B1C1F" stroke={INK} strokeWidth={4} /><circle cx={c[0] - 3} cy={c[1] - 3} r={3} fill="#6A6F77" />
      <path d={`M${polar(c, r - 12, 200)} A${r - 12} ${r - 12} 0 0 1 ${polar(c, r - 12, 262)} L${polar(c, 40, 235)} Z`} fill="#FFFFFF" opacity={0.06} />
    </g>
  );
};

/** Round colour display (adventure bike): rev arc round the edge, speed in the middle, lamps inside. */
const RoundDisplay: React.FC<{v: Resolved; c: [number, number]; r: number; bike: Crew}> = ({v, c, r, bike}) => {
  const {max, red} = REDLINE[bike];
  const N = 32, a0 = 140, sweep = 260;
  const lit = Math.round((v.rpm / max) * N);
  const ON = '#F1F6EE';
  return (
    <g strokeLinejoin="round">
      <circle cx={c[0]} cy={c[1]} r={r + 8} fill="#17181B" stroke={INK} strokeWidth={8} />
      <path d={`M${polar(c, r + 2, 196)} A${r + 2} ${r + 2} 0 0 1 ${polar(c, r + 2, 300)}`} fill="none" stroke="#6A6F77" strokeWidth={4} strokeLinecap="round" />
      <circle cx={c[0]} cy={c[1]} r={r - 6} fill="#07090A" stroke={INK} strokeWidth={4} />
      <circle cx={c[0]} cy={c[1]} r={r - 9} fill="#0E1512" />
      {Array.from({length: N}, (_, i) => {
        const a = a0 + (sweep * i) / N, b = a + sweep / N - 1.8;
        const isRed = (i / N) * max >= red - 1;
        const col = i < lit ? (isRed ? '#FF4A38' : '#7BE08C') : isRed ? '#4A1B14' : '#1F2D25';
        return <path key={i} d={`M${polar(c, r - 13, a)} A${r - 13} ${r - 13} 0 0 1 ${polar(c, r - 13, b)} L${polar(c, r - 27, b)} A${r - 27} ${r - 27} 0 0 0 ${polar(c, r - 27, a)} Z`} fill={col} />;
      })}
      <Seg7 t={String(Math.round(v.speed))} x={c[0] + 30} y={c[1] - 36} h={62} w={34} stroke={10} on={ON} off="#16211B" anchor="end" glow="#C9FFD6" />
      <Seg7 t={String(v.gear)} x={c[0] + 52} y={c[1] - 30} h={34} w={18} stroke={5.6} on="#FFB81F" anchor="middle" />
      <Lbl x={c[0] + 52} y={c[1] + 22} t="GEAR" s={13} c="#8FA596" />
      <Lbl x={c[0] - 8} y={c[1] + 46} t="km/h" s={16} c="#8FA596" />
      <Seg7 t={v.time} x={c[0] - 18} y={c[1] - 62} h={17} w={9.5} stroke={3} on="#8FA596" />
      <LampRow v={v} x={c[0] - 58} y={c[1] + 68} k={0.57} />
      <path d={`M${polar(c, r - 12, 200)} A${r - 12} ${r - 12} 0 0 1 ${polar(c, r - 12, 262)} L${polar(c, 40, 235)} Z`} fill="#FFFFFF" opacity={0.05} />
    </g>
  );
};

/** Slim upright rally display on a tower with a small flyscreen. */
const RallyDisplay: React.FC<{v: Resolved}> = ({v}) => {
  const {max, red} = REDLINE.xpulse210;
  const N = 20, x0 = 440, x1 = 640;
  const lit = Math.round((v.rpm / max) * N);
  const ON = '#EAF6FF';
  return (
    <g strokeLinejoin="round">
      {/* tower stays, flyscreen above */}
      <path d="M470 1300 L486 1220 M610 1300 L594 1220" stroke={INK} strokeWidth={20} /><path d="M470 1300 L486 1220 M610 1300 L594 1220" stroke="#26282C" strokeWidth={10} />
      <path d="M404 1108 Q410 1050 470 1034 Q540 1022 610 1034 Q670 1050 676 1108 L662 1150 H418 Z" fill="#F2F2F0" stroke={INK} strokeWidth={8} />
      <path d="M438 1100 Q446 1066 486 1056 Q540 1048 594 1056 Q634 1066 642 1100 L634 1126 H446 Z" fill="#9FB6C6" stroke={INK} strokeWidth={4} opacity={0.9} />
      <path d="M452 1098 Q462 1072 500 1064" fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={0.6} strokeLinecap="round" />
      <path d="M412 1112 H668" stroke="#1E4FA8" strokeWidth={9} />
      <path d="M418 1138 Q420 1128 432 1128 H648 Q660 1128 662 1138 L668 1262 Q668 1280 650 1281 H430 Q412 1280 412 1262 Z" fill="#17191D" stroke={INK} strokeWidth={8} />
      <rect x={428} y={1140} width={224} height={104} rx={10} fill="#080C12" stroke={INK} strokeWidth={5} /><rect x={432} y={1144} width={216} height={96} rx={7} fill="#0D1622" />
      {Array.from({length: N}, (_, i) => {
        const w = (x1 - x0) / N;
        const isRed = (i / N) * max >= red - 1;
        const c = i < lit ? (isRed ? '#FF4A38' : ON) : isRed ? '#43181A' : '#1B2939';
        return <rect key={i} x={x0 + i * w} y={1150} width={w - 2.6} height={11} rx={1.4} fill={c} />;
      })}
      <Seg7 t={String(Math.round(v.speed))} x={574} y={1170} h={58} w={33} stroke={9.5} on={ON} off="#132030" anchor="end" glow="#9CCBFF" />
      <Lbl x={586} y={1232} t="km/h" s={14} c="#8FA9C2" a="start" />
      <Seg7 t={String(v.gear)} x={616} y={1170} h={34} w={19} stroke={5.6} on="#FFB81F" anchor="middle" />
      <FuelIcon x={447} y={1226} c={v.fuel < 0.15 ? '#FFB81F' : '#8FA9C2'} s={0.7} />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={458 + i * 8} y={1220} width={6} height={12} rx={1.2} fill={i < Math.ceil(v.fuel * 5 - 0.01) ? ON : '#1B2939'} />)}
      <LampRow v={v} x={466} y={1262} k={0.72} />
    </g>
  );
};

/** Newbie's clocks: analogue speedometer with a small display, and a separate round navigation pod to its right. */
const HunterDials: React.FC<{v: Resolved}> = ({v}) => {
  const n: [number, number] = [668, 1196];
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M444 1270 L462 1312 H520 L528 1270 Z M640 1250 L632 1308 H684 L692 1250 Z" fill="#17181B" stroke={INK} strokeWidth={7} />
      <AnalogDial v={v} c={[478, 1176]} r={100} max={160} bezel="#26282C" bezelHi="#8C9197" fig={14} />
      {/* lamps sit in a strip across the foot of the big dial's housing */}
      <path d="M398 1262 H566 Q578 1262 578 1274 V1292 Q578 1304 566 1304 H398 Q386 1304 386 1292 V1274 Q386 1262 398 1262 Z" fill="#141518" stroke={INK} strokeWidth={6} />
      <LampRow v={v} x={408} y={1283} k={0.72} />
      <circle cx={n[0]} cy={n[1]} r={66} fill="#26282C" stroke={INK} strokeWidth={8} />
      <path d={`M${polar(n, 61, 196)} A61 61 0 0 1 ${polar(n, 61, 300)}`} fill="none" stroke="#8C9197" strokeWidth={4} />
      <circle cx={n[0]} cy={n[1]} r={51} fill="#0D2233" stroke={INK} strokeWidth={4} />
      {/* turn arrow, distance bar and clock: a simple pointer, no words */}
      <g transform={`translate(${2 * n[0]} 0) scale(-1 1)`}>
      <path d={`M${n[0] - 10} ${n[1] + 20} V${n[1] - 4} Q${n[0] - 10} ${n[1] - 16} ${n[0] + 2} ${n[1] - 16} H${n[0] + 10}`} fill="none" stroke="#EAF6FF" strokeWidth={9} />
      <path d={`M${n[0] + 8} ${n[1] - 30} L${n[0] + 26} ${n[1] - 16} L${n[0] + 8} ${n[1] - 2} Z`} fill="#EAF6FF" />
      </g>
      <path d={`M${n[0] - 20} ${n[1] + 35} H${n[0] + 20}`} stroke="#1F4A66" strokeWidth={6} /><path d={`M${n[0] - 20} ${n[1] + 35} H${n[0] + 4}`} stroke="#58D6FF" strokeWidth={6} />
      <path d={`M${polar(n, 45, 200)} A45 45 0 0 1 ${polar(n, 45, 262)} L${polar(n, 18, 235)} Z`} fill="#FFFFFF" opacity={0.07} />
    </g>
  );
};

const Mirror: React.FC<{side: 1 | -1; cy: number; dist: number; st: Style}> = ({side, cy, dist, st}) => {
  const id = useSafeId();
  const x = 984;
  const shape = (rx: number, ry: number) => (st.mirror === 'round' ? <ellipse cx={x} cy={cy} rx={rx * 0.86} ry={rx * 0.86} /> : <rect x={x - rx} y={cy - ry} width={rx * 2} height={ry * 2} rx={ry * 0.5} transform={`rotate(-7 ${x} ${cy})`} />);
  const stalk = `M808 1290 Q862 1240 ${x - 42} ${cy + 44}`;
  return (
    <g transform={side < 0 ? 'translate(1080 0) scale(-1 1)' : undefined} strokeLinejoin="round" strokeLinecap="round">
      <path d={stalk} fill="none" stroke={INK} strokeWidth={21} /><path d={stalk} fill="none" stroke={st.mirror === 'round' ? st.shell : '#202226'} strokeWidth={11} />
      <path d={`M812 1280 Q860 1236 ${x - 46} ${cy + 42}`} fill="none" stroke={st.shellHi} strokeWidth={3} opacity={0.7} />
      <path d="M796 1282 L814 1268 L826 1284 L808 1300 Z" fill="#2B2E33" stroke={INK} strokeWidth={4} />
      <g fill={st.shell} stroke={INK} strokeWidth={8}>{shape(78, 55)}</g>
      <defs><clipPath id={id + 'c'}>{shape(66, 44)}</clipPath></defs>
      <g clipPath={`url(#${id}c)`}><g transform={`translate(${x} ${cy}) rotate(-6) scale(0.82 0.95)`}><MirrorView dist={dist} id={id + 'g'} flip={side < 0} /></g></g>
      <g fill="none" stroke={INK} strokeWidth={4}>{shape(66, 44)}</g>
      <path d={`M${x - 68} ${cy - 12} Q${x - 52} ${cy - 46} ${x + 2} ${cy - 50}`} fill="none" stroke={st.shellHi} strokeWidth={3} />
    </g>
  );
};

/** bar control set + glove; `guard` adds the dual-sport hand guard in front of the lever */
const Station: React.FC<{side: 'left' | 'right'; bike: Crew; v: Resolved; st: Style; guard?: string}> = ({side, bike, v, st, guard}) => {
  const k = side === 'right' ? v.brake : v.clutch;
  const t = 'translate(924 1332) rotate(3)';
  return (
    <g transform={side === 'left' ? `translate(1080 0) scale(-1 1) ${t}` : t} strokeLinejoin="round" strokeLinecap="round">
      {guard ? (
        <g>
          <path d="M-150 -70 Q-120 -146 -30 -150 L96 -146 Q150 -138 158 -86 L160 -10 L128 -10 L122 -84 Q30 -108 -110 -60 Z" fill={guard} stroke={INK} strokeWidth={7} />
          <path d="M-112 -84 Q-90 -130 -28 -134 L92 -130" fill="none" stroke="#3E4249" strokeWidth={5} />
          <path d="M-60 -118 L-40 -96 M-20 -124 L0 -102 M20 -126 L40 -104" stroke="#0A0A0B" strokeWidth={6} />
          <path d="M40 -140 L100 -136 L104 -118 L44 -122 Z" fill="#F2F2F0" stroke={INK} strokeWidth={3} />
        </g>
      ) : null}
      <LeverSet pull={squeezeParts(k).pull} brake={side === 'right'} metal={st.metal} metalHi={st.metalHi} />
      <Grip barEnd={st.barEnd} />
      <SwitchPod side={side} />
      {v.hands ? <Hand k={k} look={HAND_LOOKS[bike]} /> : null}
    </g>
  );
};

export const CrewCockpit: React.FC<{bike: Crew; v: Resolved}> = ({bike, v}) => {
  const id = useSafeId();
  const st = STYLE[bike];
  const turn = `rotate(${v.steer.toFixed(2)} 540 1390)`;
  const barD = bike === 'classic' ? 'M540 1330 H600 Q650 1330 690 1306 L750 1284 Q772 1280 792 1290 L824 1306' : 'M540 1326 H600 Q640 1326 676 1310 L748 1292 Q770 1288 790 1294 L824 1306';
  const tankT = `translate(540 0) scale(${st.tankW} 1) translate(-540 0)`;
  return (
    <g>
      <defs>
        <linearGradient id={id + 'tank'} x1="0" y1="0" x2="1" y2="0">
          {st.tank.map((c, i) => <stop key={i} offset={[0, 0.16, 0.45, 0.78, 1][i]} stopColor={c} />)}
        </linearGradient>
        <linearGradient id={id + 'sheen'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={st.sheen} stopOpacity={0} /><stop offset="0.3" stopColor={st.sheen} stopOpacity={0.42} /><stop offset="1" stopColor={st.sheen} stopOpacity={0.03} /></linearGradient>
        <clipPath id={id + 'tk'}><path d="M360 1546 Q430 1502 540 1502 Q650 1502 720 1546 Q858 1604 872 1726 Q876 1830 800 1920 L776 1990 H304 L280 1920 Q204 1830 208 1726 Q222 1604 360 1546 Z" /></clipPath>
      </defs>
      <g strokeLinejoin="round" strokeLinecap="round">
        <g transform={turn}>
          {/* adventure bike: tall clear screen on its stays, in front of everything */}
          {bike === 'himalayan' ? (
            <g>
              <path d="M412 1290 L396 1040 M668 1290 L684 1040" stroke={INK} strokeWidth={15} /><path d="M412 1290 L396 1040 M668 1290 L684 1040" stroke="#26282C" strokeWidth={7} />
              <path d="M352 1210 Q340 1040 380 968 Q420 936 540 934 Q660 936 700 968 Q740 1040 728 1210 Q640 1186 540 1186 Q440 1186 352 1210 Z" fill="#CFE0EA" fillOpacity={0.3} stroke={INK} strokeWidth={8} />
              <path d="M372 1180 Q364 1050 396 986 Q420 962 470 954" fill="none" stroke="#FFFFFF" strokeWidth={5} opacity={0.55} />
              <path d="M700 1010 Q716 1080 710 1170" fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={0.3} />
            </g>
          ) : null}
          {v.mirrors ? <g><Mirror side={1} cy={st.mirrorY[0]} dist={v.dist} st={st} /><Mirror side={-1} cy={st.mirrorY[1]} dist={v.dist} st={st} /></g> : null}
          {/* what sits ahead of the instruments */}
          {bike === 'classic' ? (
            <g>
              {/* painted headlamp casquette that carries the dial, with its bright rim */}
              <path d="M330 1300 Q318 1150 392 1092 Q450 1062 540 1062 Q630 1062 688 1092 Q762 1150 750 1300 Z" fill="#2F4A3A" stroke={INK} strokeWidth={8} />
              <path d="M352 1240 Q350 1150 404 1108 Q450 1084 520 1080" fill="none" stroke="#6E9A80" strokeWidth={5} opacity={0.8} />
              <path d="M340 1292 Q332 1160 400 1102 Q452 1076 540 1076 Q628 1076 680 1102 Q748 1160 740 1292" fill="none" stroke="#E8DFC4" strokeWidth={3} />
            </g>
          ) : bike === 'xpulse210' ? null : (
            <g>
              <path d="M440 1290 Q436 1186 474 1146 Q504 1124 556 1124 Q628 1124 656 1154 Q684 1194 676 1290 Z" fill="#0F1012" stroke={INK} strokeWidth={8} />
              <path d="M500 1142 Q556 1130 616 1146" fill="none" stroke="#454A52" strokeWidth={4} />
            </g>
          )}
          <path d="M392 1330 L404 1270 H676 L688 1330 L700 1500 H380 Z" fill="#0F1012" stroke={INK} strokeWidth={8} />
          <Hose d="M690 1282 Q650 1262 626 1300 Q612 1356 634 1450" w={8} c="#141518" hi="#26292E" />
          <Hose d="M330 1300 Q400 1270 440 1312 Q462 1360 446 1450" w={8} c="#141518" hi="#26292E" />
          <Hose d="M346 1320 Q420 1330 462 1386 L470 1452" w={7} c="#121316" hi="#24262B" />
          {/* top yoke, fork caps, risers */}
          <path d="M388 1384 Q392 1352 426 1350 H654 Q688 1352 692 1384 L684 1424 Q672 1446 640 1442 L584 1434 Q540 1454 496 1434 L440 1442 Q408 1446 396 1424 Z" fill={st.yoke} stroke={INK} strokeWidth={8} />
          <path d="M406 1366 Q412 1360 428 1360 H648" fill="none" stroke="#3A3D43" strokeWidth={4} />
          {[428, 652].map((x) => (
            <g key={x}>
              <circle cx={x} cy={1398} r={29} fill="#141518" stroke={INK} strokeWidth={5} /><circle cx={x} cy={1398} r={20} fill={st.forkCap} stroke={INK} strokeWidth={3} />
              <path d={`M${x - 8} 1398 L${x - 4} 1391 H${x + 4} L${x + 8} 1398 L${x + 4} 1405 H${x - 4} Z`} fill="#0C0D0F" /><path d={`M${x - 15} 1388 A18 18 0 0 1 ${x + 8} 1382`} fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={0.35} />
            </g>
          ))}
          {[490, 590].map((x) => (
            <g key={x}><rect x={x - 21} y={1306} width={42} height={62} rx={8} fill="#1F2125" stroke={INK} strokeWidth={6} /><Bolt x={x - 9} y={1356} r={5} c="#33363C" /><Bolt x={x + 9} y={1356} r={5} c="#33363C" /></g>
          ))}
          <circle cx={540} cy={1406} r={21} fill="#26282C" stroke={INK} strokeWidth={5} /><path d="M530 1406 L535 1397 H545 L550 1406 L545 1415 H535 Z" fill="#101114" />
          <Ignition x={540} y={1468} />
          {[-1, 1].map((s) => (
            <g key={s} transform={s < 0 ? 'translate(1080 0) scale(-1 1)' : undefined} fill="none"><path d={barD} stroke={INK} strokeWidth={42} /><path d={barD} stroke={st.bar} strokeWidth={30} /><path d={barD} stroke={st.barHi} strokeWidth={4} transform="translate(-2 -9)" /></g>
          ))}
          {st.brace ? (
            <g fill="none">
              <path d="M388 1298 Q540 1270 692 1298" stroke={INK} strokeWidth={24} /><path d="M388 1298 Q540 1270 692 1298" stroke={st.brace} strokeWidth={13} />
              {bike === 'xpulse210' ? <g><rect x={452} y={1262} width={176} height={36} rx={17} fill="#17336E" stroke={INK} strokeWidth={7} /><path d="M470 1272 H610" stroke="#3E6BC8" strokeWidth={5} opacity={0.7} /></g> : null}
            </g>
          ) : null}
          {/* instruments */}
          {bike === 'cb350rs' ? (
            <g>
              <path d="M452 1226 L510 1300 H442 L402 1246 Z" fill="#17181B" stroke={INK} strokeWidth={7} />
              <path d="M524 1178 Q526 1164 540 1163 H760 Q776 1164 778 1178 L782 1222 Q782 1236 768 1237 H534 Q520 1236 520 1222 Z" fill="#141518" stroke={INK} strokeWidth={7} />
              <path d="M536 1173 H762" stroke="#3D4148" strokeWidth={3} />
              <LampRow v={v} x={556} y={1203} />
              <AnalogDial v={v} c={[410, 1164]} r={100} max={160} bezel="#B9BEC5" bezelHi="#FFFFFF" />
            </g>
          ) : bike === 'classic' ? (
            <g>
              <AnalogDial v={v} c={[468, 1182]} r={94} max={160} bezel="#D7DBE0" bezelHi="#FFFFFF" face="#14110D" ink="#F1E7CF" />
              {/* small round lamp cluster beside it */}
              <circle cx={650} cy={1196} r={62} fill="#D7DBE0" stroke={INK} strokeWidth={7} /><circle cx={650} cy={1196} r={51} fill="#101113" stroke={INK} strokeWidth={4} />
              <TurnArrow x={622} y={1178} dir={-1} on={v.left} s={0.62} /><TurnArrow x={678} y={1178} dir={1} on={v.right} s={0.62} />
              <g transform="translate(626 1212) scale(0.6)">{v.neutral ? <circle r={25} fill="#35E07A" opacity={0.2} /> : null}<circle r={16} fill={v.neutral ? '#2FD874' : '#17241D'} stroke={INK} strokeWidth={3} /><path d="M-5 6 V-6 L5 6 V-6" fill="none" stroke={v.neutral ? '#062B15' : '#3A5546'} strokeWidth={3} /></g>
              <g transform="translate(652 1218) scale(0.6)"><circle r={18} fill="none" stroke={v.abs ? '#FFB81F' : '#40361F'} strokeWidth={3} /><Lbl x={0} y={5.5} t="ABS" s={15} c={v.abs ? '#FFB81F' : '#5A4C2B'} /></g>
              <BeamIcon x={678} y={1214} on={v.highBeam} s={0.62} />
              <path d="M612 1166 A46 46 0 0 1 668 1152" fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={0.25} />
            </g>
          ) : bike === 'hunter350' ? (
            <HunterDials v={v} />
          ) : bike === 'himalayan' ? (
            <g>
              <path d="M500 1250 L520 1310 H560 L580 1250 Z" fill="#17181B" stroke={INK} strokeWidth={7} />
              <RoundDisplay v={v} c={[540, 1168]} r={102} bike={bike} />
            </g>
          ) : (
            <RallyDisplay v={v} />
          )}
          <Station side="left" bike={bike} v={v} st={st} guard={bike === 'xpulse210' ? '#17181B' : undefined} />
        </g>
        {/* knees gripping the tank */}
        {[-1, 1].map((s) => (
          <g key={s} transform={s < 0 ? 'translate(1080 0) scale(-1 1)' : undefined}>
            <path d="M770 1990 Q800 1790 900 1748 Q1010 1730 1120 1800 V1990 Z" fill={bike === 'hunter350' ? '#33557F' : '#15161A'} stroke={INK} strokeWidth={9} />
            <path d="M836 1850 Q900 1784 1000 1790" fill="none" stroke={bike === 'hunter350' ? '#5B86B8' : '#2F3238'} strokeWidth={6} /><path d="M822 1900 Q900 1826 1040 1846" fill="none" stroke={INK} strokeWidth={4} />
          </g>
        ))}
        {/* tank */}
        <g transform={tankT}>
          {bike === 'himalayan' ? [-1, 1].map((s) => (
            <g key={s} transform={s < 0 ? 'translate(1080 0) scale(-1 1)' : undefined} fill="none">
              <path d="M700 1500 Q840 1520 900 1640 Q920 1720 890 1800" stroke={INK} strokeWidth={26} /><path d="M700 1500 Q840 1520 900 1640 Q920 1720 890 1800" stroke="#1B1C1F" strokeWidth={15} /><path d="M716 1500 Q836 1524 890 1630" stroke="#4A4E55" strokeWidth={3} />
            </g>
          )) : null}
          <path d="M360 1546 Q430 1502 540 1502 Q650 1502 720 1546 Q858 1604 872 1726 Q876 1830 800 1920 L776 1990 H304 L280 1920 Q204 1830 208 1726 Q222 1604 360 1546 Z" fill={`url(#${id}tank)`} stroke={INK} strokeWidth={10} />
          <g clipPath={`url(#${id}tk)`}>
            {bike === 'cb350rs' ? [-1, 1].map((s) => <path key={s} transform={s < 0 ? 'translate(1080 0) scale(-1 1)' : undefined} d="M700 1530 Q850 1590 880 1730 Q880 1800 850 1860 Q840 1700 700 1590 Z" fill="#F2C230" stroke={INK} strokeWidth={4} />) : null}
            {bike === 'classic' ? [-1, 1].map((s) => (
              <g key={s} transform={s < 0 ? 'translate(1080 0) scale(-1 1)' : undefined}>
                <path d="M690 1556 Q828 1612 846 1730 Q848 1820 790 1900" fill="none" stroke="#E8DFC4" strokeWidth={4} /><path d="M684 1570 Q812 1622 830 1732 Q832 1814 778 1890" fill="none" stroke="#E8DFC4" strokeWidth={2} />
                <path d="M770 1700 Q850 1690 880 1760 L880 1900 L800 1900 Q760 1800 770 1700 Z" fill="#1B1C1F" stroke={INK} strokeWidth={4} /><path d="M786 1740 H870 M790 1770 H872 M796 1800 H872 M804 1830 H872" stroke="#3A3D43" strokeWidth={4} />
              </g>
            )) : null}
            {bike === 'xpulse210' ? [-1, 1].map((s) => <path key={s} transform={s < 0 ? 'translate(1080 0) scale(-1 1)' : undefined} d="M700 1520 Q880 1580 890 1700 L800 1660 Q760 1600 690 1560 Z" fill="#F2F2F0" stroke={INK} strokeWidth={4} />) : null}
            {bike === 'hunter350' ? [-1, 1].map((s) => (
              <g key={s} transform={s < 0 ? 'translate(1080 0) scale(-1 1)' : undefined}>
                <path d="M742 1540 Q822 1600 838 1700 Q842 1760 800 1812 Q770 1860 764 1990 H900 V1540 Z" fill="#1B1C1F" stroke={INK} strokeWidth={4} />
                <path d="M742 1540 Q822 1600 838 1700 Q842 1760 800 1812 Q770 1860 764 1990" fill="none" stroke="#EDEAE1" strokeWidth={5} />
              </g>
            )) : null}
            {bike === 'himalayan' ? <path d="M540 1730 V1990" stroke="#34373C" strokeWidth={5} /> : null}
          </g>
          <path d="M254 1710 Q276 1612 384 1560 Q340 1640 330 1740 Q328 1830 356 1920 H318 Q240 1820 254 1710 Z" fill={`url(#${id}sheen)`} />
          <path d="M756 1590 Q826 1640 832 1724 Q832 1780 800 1834 Q808 1690 756 1590 Z" fill={st.sheen} opacity={0.18} />
          <path d="M540 1506 V1542" stroke="#0D0D0D" strokeWidth={5} opacity={0.5} />
        </g>
        {/* filler cap */}
        <circle cx={st.cap[0]} cy={1616} r={bike === 'classic' ? 58 : 66} fill={st.cap[1]} stroke={INK} strokeWidth={7} /><circle cx={st.cap[0]} cy={1616} r={bike === 'classic' ? 40 : 48} fill={bike === 'classic' || bike === 'cb350rs' || bike === 'hunter350' ? '#EEF0F2' : '#3A3D43'} stroke={INK} strokeWidth={4} />
        <path d={`M${st.cap[0] - 40} 1588 A48 48 0 0 1 ${st.cap[0] + 26} 1574`} fill="none" stroke="#FFFFFF" strokeWidth={5} opacity={0.6} />
        <rect x={st.cap[0] - 20} y={1600} width={40} height={32} rx={8} fill="#15161A" stroke={INK} strokeWidth={4} /><path d={`M${st.cap[0] - 12} 1610 H${st.cap[0] + 12}`} stroke="#4F545C" strokeWidth={3.4} />
        <g transform={turn}><Station side="right" bike={bike} v={v} st={st} guard={bike === 'xpulse210' ? '#17181B' : undefined} /></g>
      </g>
    </g>
  );
};
