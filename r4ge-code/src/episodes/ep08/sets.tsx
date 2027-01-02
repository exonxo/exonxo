import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useSafeId} from '../../components/moto/ink';

/** Ep08 home sets: flat, inked, in the series' environment colours. Frame px (1080 x 1920). Children are drawn on the floor. */
const INK = '#1B1C1F';
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill><svg viewBox="0 0 1080 1920" width={1080} height={1920}>{children}</svg></AbsoluteFill>;

/** The Serial Canceller's house front on a bright morning: wall, closed curtains, door, drive. Floor line y = 1400. */
export const HomeFront: React.FC<{f: number; children?: React.ReactNode}> = ({f, children}) => {
  const id = useSafeId();
  return (
    <Svg>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8FC6EE" /><stop offset="1" stopColor="#F8E3B8" /></linearGradient>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F3E6CF" /><stop offset="1" stopColor="#DCC9A8" /></linearGradient>
      </defs>
      <rect width={1080} height={700} fill={`url(#${id}s)`} />
      <circle cx={900} cy={250} r={150} fill="#FFF3C8" opacity={0.55} /><circle cx={900} cy={250} r={70} fill="#FFF8DE" />
      <rect x={-10} y={420} width={1100} height={990} fill={`url(#${id}w)`} stroke={INK} strokeWidth={6} />
      <rect x={-10} y={420} width={1100} height={46} fill="#B8563F" stroke={INK} strokeWidth={6} />
      {/* window, curtains drawn */}
      <rect x={110} y={640} width={360} height={330} rx={8} fill="#5E7892" stroke={INK} strokeWidth={8} />
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${140 + i * 60} 648 q ${10 + 4 * Math.sin(f / 40 + i)} 160 0 314`} stroke="#43586E" strokeWidth={10} fill="none" />)}
      <rect x={92} y={962} width={396} height={26} fill="#C9B48E" stroke={INK} strokeWidth={6} />
      {/* door */}
      <rect x={700} y={690} width={270} height={712} fill="#7A4E2E" stroke={INK} strokeWidth={8} />
      <rect x={730} y={730} width={210} height={250} fill="#8C5C38" stroke={INK} strokeWidth={5} /><rect x={730} y={1020} width={210} height={330} fill="#8C5C38" stroke={INK} strokeWidth={5} />
      <circle cx={742} cy={1060} r={13} fill="#E2C15A" stroke={INK} strokeWidth={4} />
      <path d="M 800 600 h 70 l 16 44 h -102 z" fill="#F2D67A" stroke={INK} strokeWidth={5} />
      {/* drive */}
      <rect x={-10} y={1400} width={1100} height={530} fill="#B9B3A6" />
      <path d="M -10 1400 H 1090" stroke={INK} strokeWidth={8} />
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${540 + (i - 2.5) * 190} 1400 L ${540 + (i - 2.5) * 520} 1920`} stroke="#A49E90" strokeWidth={4} />)}
      {[1500, 1640, 1820].map((y) => <path key={y} d={`M -10 ${y} H 1090`} stroke="#A49E90" strokeWidth={4} />)}
      {/* plants */}
      {[36, 1010].map((x, i) => <g key={x} transform={`translate(${x} 1400)`}><path d="M -44 -90 h 88 l -12 90 h -64 z" fill="#B8563F" stroke={INK} strokeWidth={6} />{[-1, 0, 1].map((j) => <ellipse key={j} cx={j * 30} cy={-150 - Math.abs(j) * -24} rx={30} ry={70} transform={`rotate(${j * 24 + 2 * Math.sin(f / 30 + i)} ${j * 30} -100)`} fill="#3E8C52" stroke={INK} strokeWidth={5} />)}</g>)}
      {children}
    </Svg>
  );
};

/** The Weather Scientist's courtyard: a low wall and a very large, perfectly clear sky. Floor line y = 1330. */
export const Courtyard: React.FC<{f: number; children?: React.ReactNode}> = ({f, children}) => {
  const id = useSafeId();
  return (
    <Svg>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2F84E0" /><stop offset="1" stopColor="#CDE9FF" /></linearGradient></defs>
      <rect width={1080} height={1240} fill={`url(#${id})`} />
      <circle cx={870} cy={520} r={190} fill="#FFFFFF" opacity={0.16} /><circle cx={870} cy={520} r={120} fill="#FFFFFF" opacity={0.2} /><circle cx={870} cy={520} r={66} fill="#FFF6C9" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={-20 + i * 150} y={1090 - (i * 53) % 90} width={120 + (i * 37) % 50} height={170} fill="#A9C8E6" />)}
      {[0, 1].map((i) => <path key={i} d={`M ${200 + i * 520 + (f * 1.4) % 60} ${760 + i * 90} l 14 -8 l 14 8`} stroke="#1F4E86" strokeWidth={5} fill="none" strokeLinecap="round" />)}
      <rect x={-10} y={1180} width={1100} height={160} fill="#E4D5BA" stroke={INK} strokeWidth={6} /><rect x={-10} y={1160} width={1100} height={34} fill="#F4E9D4" stroke={INK} strokeWidth={6} />
      <rect x={-10} y={1330} width={1100} height={600} fill="#C2B8A6" /><path d="M -10 1330 H 1090" stroke={INK} strokeWidth={8} />
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${540 + (i - 2.5) * 200} 1330 L ${540 + (i - 2.5) * 560} 1920`} stroke="#AFA592" strokeWidth={4} />)}
      {[1440, 1600, 1800].map((y) => <path key={y} d={`M -10 ${y} H 1090`} stroke="#AFA592" strokeWidth={4} />)}
      {children}
    </Svg>
  );
};

/**
 * The Permission Pending Guy's hallway: the way to another room on the left, the front door on the right. Floor line y = 1420.
 * `open` 0..1 swings the door; `outside` is drawn behind the door's glass and in the gap; `voice` 0..1 draws sound from the other room.
 */
export const HALL = {floorY: 1420, doorX: 700, glass: {x: 760, y: 610, w: 190, h: 330}} as const;
export const Hallway: React.FC<{f: number; open?: number; voice?: number; outside?: React.ReactNode; children?: React.ReactNode}> = ({f, open = 0, voice = 0, outside, children}) => {
  const id = useSafeId();
  const g = HALL.glass;
  const out = (
    <g>
      <rect x={700} y={520} width={300} height={900} fill="#CFE6F7" />
      <rect x={700} y={1180} width={300} height={240} fill="#B9B3A6" />
      {outside}
    </g>
  );
  return (
    <Svg>
      <defs>
        <clipPath id={`${id}g`}><rect x={g.x} y={g.y} width={g.w} height={g.h} rx={6} /></clipPath>
        <clipPath id={`${id}d`}><rect x={708} y={528} width={284} height={892} /></clipPath>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#F6D98C" /><stop offset="1" stopColor="#B8854A" /></linearGradient>
      </defs>
      <rect width={1080} height={1430} fill="#E6D6BE" />
      <rect y={300} width={1080} height={20} fill="#CDBA9C" />
      {/* the other room */}
      <rect x={70} y={560} width={250} height={862} fill={`url(#${id}r)`} stroke={INK} strokeWidth={8} />
      <path d="M 70 560 h 250 v 862" stroke="#8A6A45" strokeWidth={20} fill="none" />
      {voice > 0 ? [0, 1, 2].map((i) => <path key={i} d={`M ${350 + i * 34} ${900 - 46 - i * 26} q ${30 + i * 8} ${46 + i * 26} 0 ${92 + i * 52}`} stroke="#FF3B2A" strokeWidth={10} fill="none" strokeLinecap="round" opacity={voice * (0.45 + 0.55 * Math.abs(Math.sin(f / 3 + i)))} />) : null}
      {/* clock, key hooks, shoe rack */}
      <circle cx={590} cy={660} r={58} fill="#FBF6EA" stroke={INK} strokeWidth={8} /><path d="M 590 660 L 590 622 M 590 660 L 564 678" stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <rect x={470} y={820} width={170} height={22} rx={6} fill="#8A6A45" stroke={INK} strokeWidth={5} />{[0, 1, 2].map((i) => <path key={i} d={`M ${502 + i * 52} 842 v 26 m -9 0 a 9 12 0 1 0 18 0 a 9 12 0 1 0 -18 0`} stroke={INK} strokeWidth={5} fill={i === 1 ? '#E2C15A' : 'none'} />)}
      <rect x={400} y={1230} width={250} height={190} fill="#9A7448" stroke={INK} strokeWidth={7} /><path d="M 400 1322 H 650" stroke={INK} strokeWidth={6} />
      {[0, 1].map((i) => <path key={i} d={`M ${430 + i * 110} 1316 q 4 -40 44 -40 h 30 q 10 22 0 40 z`} fill={i ? '#3A3F4A' : '#C7473B'} stroke={INK} strokeWidth={5} />)}
      {/* skirting and floor */}
      <rect y={1392} width={1080} height={30} fill="#CDBA9C" stroke={INK} strokeWidth={5} />
      <rect y={1420} width={1080} height={500} fill="#B88A5E" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M ${540 + (i - 3) * 170} 1420 L ${540 + (i - 3) * 470} 1920`} stroke="#9E7448" strokeWidth={4} />)}
      {/* front door: outside first, then the leaf hinged on the right */}
      <g clipPath={`url(#${id}d)`}>{out}</g>
      <g transform={`translate(992 0) scale(${(1 - 0.42 * open).toFixed(4)} 1) translate(-992 0)`}>
        <rect x={708} y={528} width={284} height={892} fill="#6E4428" stroke={INK} strokeWidth={7} />
        <g clipPath={`url(#${id}g)`}>{out}<rect x={g.x} y={g.y} width={g.w} height={g.h} fill="#BFE3FF" opacity={0.22} /><path d={`M ${g.x + 30} ${g.y} l -60 ${g.h} h 40 l 60 ${-g.h} z`} fill="#FFFFFF" opacity={0.25} /></g>
        <rect x={g.x} y={g.y} width={g.w} height={g.h} rx={6} fill="none" stroke={INK} strokeWidth={7} />
        <rect x={750} y={1010} width={210} height={330} fill="#7C4F30" stroke={INK} strokeWidth={5} />
        <rect x={722} y={960} width={20} height={70} rx={8} fill="#E2C15A" stroke={INK} strokeWidth={4} />
      </g>
      <rect x={700} y={520} width={300} height={900} fill="none" stroke="#4A2E1B" strokeWidth={16} />
      {open > 0.01 ? <path d={`M ${708} 1420 L ${708 + 284 * 0.42 * open} 1420 L ${708 + 284 * 0.42 * open - 250 * open} 1920 L ${708 - 560 * open} 1920 Z`} fill="#FFF3C8" opacity={0.35} /> : null}
      {children}
    </Svg>
  );
};
