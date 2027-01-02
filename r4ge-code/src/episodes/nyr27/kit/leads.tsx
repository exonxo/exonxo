import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {getStaticFiles, staticFile} from 'remotion';
import {CAPTAIN, type RiderLook} from '../../../components/characters/looks';
import {RiderFront} from '../../../components/characters/RiderFront';

/**
 * The two leaders face to face with the lens (last shot of the invite): full story detail instead of the small road riders.
 * CAPTAIN = the series' own front view. VIIKAARA's leader is drawn after a photo the client sent (27 Dec 2026): matt black
 * helmet, sunset mirror visor, round-lens camera on the chin, comms unit on his left, black armour with perforated plates,
 * kidney belt, yellow armband. The helmet maker's mark is left off. The emblem on the armband is cut from the client's logo
 * file, which is not in the repository; without it the band stays plain.
 * Units: cm of RiderFront (origin between the feet, helmet centre at y -160), rider facing us.
 */
export const HEAD_AT = -160, FIT = 0.95;
type Hands = {/** viewer-left and viewer-right palm */ a: [number, number]; b: [number, number]; /** −1..1, + = helmet to the viewer's right */ turn: number};
const EMBLEM = 'nyr27-local/viikaara-emblem-black.png';
const hasEmblem = () => getStaticFiles().some((x) => x.name === EMBLEM);
const K = '#0B0C10';

/** perforation: rows of small holes inside a pad */
const holes = (x: number, y: number, nx: number, ny: number, dx: number, dy: number, r = 0.32) =>
  Array.from({length: nx * ny}, (_, i) => { const c = i % nx, q = Math.floor(i / nx); return <circle key={i} cx={x + c * dx + (q % 2) * dx * 0.5} cy={y + q * dy} r={r} fill={K} />; });

const Arm: React.FC<{s: 1 | -1; to: [number, number]; emblem: boolean}> = ({s, to, emblem}) => {
  const S = [s * 19.5, -137.5], v = [to[0] - S[0], to[1] - S[1]], d = Math.hypot(v[0], v[1]) || 1, l1 = Math.max(21, d * 0.58), l2 = Math.max(18.5, d * 0.52);
  const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - along * along)), u = [v[0] / d, v[1] / d];
  const E = [S[0] + u[0] * along + s * u[1] * h, S[1] + u[1] * along - s * u[0] * h];
  const ang = (p: number[], q: number[]) => (Math.atan2(-(q[0] - p[0]), q[1] - p[1]) * 180) / Math.PI;
  const at = (p: number[], q: number[]) => `translate(${p[0]} ${p[1]}) rotate(${ang(p, q)}) scale(${s} 1)`;
  return (
    <g>
      <g transform={at(E, to)}>
        <path d={`M-5 -2 C-5.6 5 -4.6 12 -3.6 ${l2 + 1} H3.6 C5 12 6 5 5.2 -2 Z`} fill="#1B1D23" stroke={K} strokeWidth={0.9} />
        <path d={`M-3.4 5.5 L3.8 4.8 L3.4 ${l2 - 5} L0.4 ${l2 - 2.4} L-2.6 ${l2 - 5} Z`} fill="#3A3E48" stroke={K} strokeWidth={0.6} />
        <path d={`M-1.8 8 H2.4 M-1.6 10.6 H2.2 M-1.4 13.2 H2`} stroke="#15171C" strokeWidth={0.8} /><path d="M-3 5.8 L3.6 5.2" stroke="#8D94A3" strokeWidth={0.45} />
      </g>
      <g transform={at(S, E)}>
        <path d={`M-6 -1 C-6.4 8 -5.6 15 -5 ${l1 + 1} H5.2 C6.2 15 6.8 8 6.2 -1 Z`} fill="#1B1D23" stroke={K} strokeWidth={0.9} />
        <path d="M5.2 4 C5.8 9 5.4 14 4.6 19" fill="none" stroke="#6F7E99" strokeWidth={0.5} opacity={0.8} />
        {s < 0 ? <g><path d={`M-3.8 7 C-1 6 2 6 4.4 7 L4.2 ${l1 - 5} L0.4 ${l1 - 2.6} L-3.4 ${l1 - 5} Z`} fill="#30343D" stroke={K} strokeWidth={0.6} />{holes(-2, 9.4, 3, 3, 1.9, 1.9)}</g> : null}
      </g>
      {/* elbow cup */}
      <g transform={`translate(${E[0]} ${E[1]}) rotate(${ang(S, to)}) scale(${s} 1)`}>
        <path d="M-4.4 -5 C-1 -6.8 4 -6.4 6 -3.4 C7 0 6.6 3.6 5 5.8 C1.6 7.2 -2.4 6.6 -4.6 4.6 C-5.4 1.4 -5.4 -2 -4.4 -5 Z" fill="#3A3E48" stroke={K} strokeWidth={0.8} />
        <path d="M-2.6 -3 C0 -4.2 2.6 -4 4 -2.4 M-3 0.4 C0 -0.6 3 -0.4 4.6 0.8 M-2.6 3.6 C0 2.8 2.4 3 3.8 3.8" fill="none" stroke="#15171C" strokeWidth={0.7} /><path d="M5.6 -3 C6.4 0 6 3 4.8 5" fill="none" stroke="#9AA6BC" strokeWidth={0.5} />
      </g>
      {/* yellow armband on his left arm, upright as it is worn */}
      {s > 0 ? (
        <g transform={`translate(${S[0]} ${S[1]}) rotate(${ang(S, E)})`}>
          <g transform={`translate(0 ${l1 * 0.62}) rotate(${-ang(S, E) * 0.7})`}>
            <path d="M-7 -4.9 C-3 -5.8 3 -5.8 7 -4.9 L7.2 4.7 C3 5.6 -3 5.6 -7.2 4.7 Z" fill="#D9AE1E" stroke={K} strokeWidth={0.8} />
            <path d="M-5.6 -3.6 V3.6 M5.6 -3.6 V3.6" stroke={K} strokeWidth={1} /><path d="M-4.6 -3.7 C-2 -4.3 2 -4.3 4.6 -3.7 M-4.6 3.8 C-2 4.4 2 4.4 4.6 3.8" fill="none" stroke={K} strokeWidth={0.5} />
            {emblem ? <image href={staticFile(EMBLEM)} x={-4.1} y={-3.5} width={8.2} height={7} preserveAspectRatio="xMidYMid meet" /> : null}
          </g>
        </g>
      ) : null}
    </g>
  );
};
/** a mirrored pair */
const Two: React.FC<{children: React.ReactNode}> = ({children}) => <>{children}<g transform="scale(-1 1)">{children}</g></>;

const Lead: React.FC<Hands & {emblem: boolean}> = ({a, b, turn, emblem}) => (
  <g strokeLinejoin="round" strokeLinecap="round">
    {/* torso: black mesh jacket, then the armour */}
    <path d="M-22 -140 C-16 -144 -9 -146 -6 -148 H6 C9 -146 16 -144 22 -140 C21 -126 18.6 -112 17.6 -98 L18.4 -84 H-18.4 L-17.6 -98 C-18.6 -112 -21 -126 -22 -140 Z" fill="#16181D" stroke={K} strokeWidth={1.1} />
    <Two>
      <path d="M13.6 -128 C16 -124 16.4 -116 14.6 -110 C13 -112 12.4 -122 13.6 -128 Z" fill="#30343D" stroke={K} strokeWidth={0.6} />{holes(14, -123, 1, 4, 1, 2.6, 0.28)}
      {/* chest plate: raised rim, perforated V inset, the ribbed lower part */}
      <path d="M2 -135.6 L9.4 -137 C12.6 -134 13.6 -128 13 -122 C12.6 -115 11 -108.6 8.6 -106 L2.4 -104.6 Z" fill="#2F333C" stroke={K} strokeWidth={0.9} />
      <path d="M2.8 -134.4 L9 -135.6 C11.4 -133 12.4 -128 11.9 -122" fill="none" stroke="#9AA6BC" strokeWidth={0.5} opacity={0.85} />
      <path d="M4 -132.4 L8.6 -133.4 L11 -126.6 L4.4 -117.4 L3.2 -119.4 L3.4 -127 Z" fill="#1C1F25" stroke={K} strokeWidth={0.5} /><path d="M8.6 -133.4 L4.6 -124.6 L4.4 -117.4" fill="none" stroke="#4A5060" strokeWidth={0.7} />
      {[[7.6, -129.6], [6.6, -127.4], [8.6, -127.2], [5.9, -125.2], [7.8, -125], [5.6, -122.8], [7, -122.4], [10.6, -120.6], [9.4, -118.8], [10.8, -118], [9.6, -116.4]].map(([x, y]) => <circle key={x + y} cx={x} cy={y} r={0.36} fill="#5C6474" />)}
      {[-114.6, -111.4, -108.2].map((y) => <g key={y}><path d={`M3.4 ${y} H7.4 L6.8 ${y + 2.1} H3.5 Z`} fill="#454A56" stroke={K} strokeWidth={0.45} /><path d={`M8.4 ${y} L11 ${y - 0.6} L10.4 ${y + 1.6} L8 ${y + 2.1} Z`} fill="#454A56" stroke={K} strokeWidth={0.45} /></g>)}
      {/* shoulder strap with its clip */}
      <path d="M7.4 -141.6 L15.6 -138.2" stroke={K} strokeWidth={4} /><path d="M7.4 -141.6 L15.6 -138.2" stroke="#23262D" strokeWidth={2.9} />
    </Two>
    <path d="M0 -146 V-88" stroke={K} strokeWidth={1.5} /><path d="M0 -145 V-88" stroke="#77808F" strokeWidth={0.6} strokeDasharray="0.9 0.7" />
    {/* kidney belt, trouser belt */}
    <path d="M-18 -103 C-8 -100.6 8 -100.6 18 -103 L18 -93 C8 -90.8 -8 -90.8 -18 -93 Z" fill="#202329" stroke={K} strokeWidth={0.9} /><path d="M-17 -100.8 C-8 -98.6 8 -98.6 17 -100.8 M-17 -95.2 C-8 -93 8 -93 17 -95.2" fill="none" stroke="#4A5060" strokeWidth={0.45} strokeDasharray="1.2 0.8" /><path d="M3 -101.4 L3.4 -91.8 M9 -102 L9.4 -92.2" stroke={K} strokeWidth={0.6} />
    <Arm s={-1} to={a} emblem={false} /><Arm s={1} to={b} emblem={emblem} />
    {/* shoulder cups */}
    <Two>
      <path d="M13.4 -141.6 C17 -145.4 23.4 -144.6 26.4 -140 C28.4 -136.6 28 -132.4 26 -129.8 C22 -129.6 17 -131 14 -134 C12.6 -136.4 12.4 -139.4 13.4 -141.6 Z" fill="#3A3E48" stroke={K} strokeWidth={0.95} />
      <path d="M15.6 -139.8 C18.4 -142.2 22.4 -141.6 24.4 -138.6 C25.6 -136.4 25.6 -134 24.6 -132.2 C21.6 -132.2 18 -133.4 16 -135.4 C15 -136.8 15 -138.6 15.6 -139.8 Z" fill="#2A2D35" stroke={K} strokeWidth={0.5} />
      {holes(17.2, -138.6, 4, 3, 1.75, 1.7)}<path d="M14.6 -142 C18 -145 23.4 -143.8 26 -139.6" fill="none" stroke="#A9B6CC" strokeWidth={0.6} />
      <rect x={9} y={-142.6} width={4.6} height={3.4} rx={0.7} fill="#4B515E" stroke={K} strokeWidth={0.55} transform="rotate(22 11.3 -141)" /><path d="M10.4 -141.8 L12.2 -141" stroke="#A9B6CC" strokeWidth={0.5} />
    </Two>
    {/* collar: the helmet sits right in it */}
    <path d="M-8.6 -149 C-4 -146.4 4 -146.4 8.6 -149 L9.4 -143.4 C4 -140.8 -4 -140.8 -9.4 -143.4 Z" fill="#202329" stroke={K} strokeWidth={0.8} />
    <g transform={`translate(0 ${HEAD_AT})`}>
      <path d="M-8 11 C-4 15.6 4 15.6 8 11 L8.4 14.4 C4 17 -4 17 -8.4 14.4 Z" fill="#0F1014" stroke={K} strokeWidth={0.6} />
      {/* shell: rounded crown with two ridges, narrow chin */}
      <path d="M0 -17.6 C9 -17.6 13.6 -11.4 14 -3.4 C14.2 2.4 12.6 8 9.6 12 C7.4 14.8 4 15.8 0 15.8 C-4 15.8 -7.4 14.8 -9.6 12 C-12.6 8 -14.2 2.4 -14 -3.4 C-13.6 -11.4 -9 -17.6 0 -17.6 Z" fill="#1B1D23" stroke={K} strokeWidth={1.3} />
      <path d="M-13.2 2.6 C-12 8.6 -9 13.4 -4 14.8 C4 15.6 7.4 14 9.4 11.4 C11.8 8 13 4.6 13.4 2.6 Z" fill="#121318" />
      <g transform={`translate(${turn * 3} 0)`}>
        <path d="M-6.4 -16.2 C-8 -13.4 -8.8 -10.8 -9 -8.2 M6.4 -16.2 C8 -13.4 8.8 -10.8 9 -8.2" fill="none" stroke="#33373F" strokeWidth={0.7} />
        <path d="M-4.6 -15.4 C-2 -16.4 2 -16.4 4.6 -15.4 L3.8 -13.4 C1.6 -14.2 -1.6 -14.2 -3.8 -13.4 Z" fill="#2A2D35" stroke={K} strokeWidth={0.5} />
        <path d="M-10.6 -12 L-8.4 -13.6 L-9.4 -9.6 L-11.6 -8.6 Z M10.6 -12 L8.4 -13.6 L9.4 -9.6 L11.6 -8.6 Z" fill="#0F1014" stroke="#3A3E48" strokeWidth={0.4} />
      </g>
      <path d="M4.4 -16.4 C9 -14.6 12 -10.6 12.8 -6.4" fill="none" stroke="#A9B6CC" strokeWidth={0.8} opacity={0.9} /><path d="M-12.6 -7 C-11.6 -11 -9.4 -14 -6.4 -15.6" fill="none" stroke="#5C6B86" strokeWidth={0.5} />
      {/* mirror visor: lime at the edges, orange and rose in the middle; opaque */}
      <g transform={`translate(${turn * 1.6} 0)`}>
        <path d="M-13.9 -7.4 C-9 -9.6 -4 -9.9 0 -9.9 C4 -9.9 9 -9.6 13.9 -7.4 C14.3 -3.6 14 0.2 13 2.8 C9 5 4 5.7 0 5.7 C-4 5.7 -9 5 -13 2.8 C-14 0.2 -14.3 -3.6 -13.9 -7.4 Z" fill={K} stroke={K} strokeWidth={0.9} />
        <clipPath id="vkv"><path d="M-13.2 -6.9 C-8.6 -8.8 -4 -9.1 0 -9.1 C4 -9.1 8.6 -8.8 13.2 -6.9 C13.6 -3.4 13.3 -0.2 12.4 2.3 C8.6 4.3 4 4.9 0 4.9 C-4 4.9 -8.6 4.3 -12.4 2.3 C-13.3 -0.2 -13.6 -3.4 -13.2 -6.9 Z" /></clipPath>
        <linearGradient id="vkg" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#B9C23A" /><stop offset="0.12" stopColor="#D9B62B" /><stop offset="0.28" stopColor="#E2702F" /><stop offset="0.46" stopColor="#CF4A2E" /><stop offset="0.64" stopColor="#E2703A" /><stop offset="0.8" stopColor="#E09A2B" /><stop offset="0.93" stopColor="#CFC233" /><stop offset="1" stopColor="#8FB548" /></linearGradient>
        <g clipPath="url(#vkv)">
          <rect x={-15} y={-10} width={30} height={16} fill="url(#vkg)" />
          <path d="M-3.4 -10 L-4 6 H-1.6 L-1.2 -10 Z M1.4 -10 L1.8 6 H2.6 L2.2 -10 Z" fill="#F0B392" opacity={0.6} /><path d="M6 -10 L6.6 6" stroke="#7A2E1C" strokeWidth={0.4} opacity={0.8} /><path d="M-11 -10 L-11.6 6 M-9.4 -10 L-9.8 6" stroke="#7A5A14" strokeWidth={0.5} opacity={0.6} />
          <path d="M-15 1.6 C-6 4.4 6 4.4 15 1.6 V8 H-15 Z" fill="#5A1E22" opacity={0.4} />
        </g>
        <path d="M-12.8 -6.8 C-8.4 -8.6 -4 -8.9 0 -8.9 C4 -8.9 8.4 -8.6 12.8 -6.8" fill="none" stroke="#9ED8B4" strokeWidth={0.7} /><circle cx={12.2} cy={-1.4} r={0.45} fill={K} /><circle cx={-12.2} cy={-1.4} r={0.45} fill={K} />
      </g>
      <g transform={`translate(${turn * 3.4} 0)`}>
        {/* chin bar and vents, action camera with its round lens */}
        <path d="M-8.4 7.4 L-4.6 8.4 M8.4 7.4 L5.4 8.2" stroke="#454A56" strokeWidth={0.9} /><path d="M-5 7 C-2 7.8 2 7.8 5 7 L4.4 8.8 C2 9.4 -2 9.4 -4.4 8.8 Z" fill="#2A2D35" stroke={K} strokeWidth={0.5} />
        <path d="M-2.6 14.2 H2.6 L3.2 18 H-2.2 Z" fill="#23262D" stroke={K} strokeWidth={0.6} />
        <rect x={-5.6} y={8.4} width={10.6} height={7.6} rx={1.3} fill="#23262D" stroke={K} strokeWidth={0.9} /><path d="M-4.8 9.4 H-0.6" stroke="#77808F" strokeWidth={0.5} /><rect x={-4.7} y={10.6} width={2.4} height={3.4} rx={0.4} fill="#0F1014" />
        <circle cx={1.6} cy={12} r={4.2} fill="#15171C" stroke={K} strokeWidth={0.9} /><circle cx={1.6} cy={12} r={3.3} fill="none" stroke="#454A56" strokeWidth={0.5} /><circle cx={1.6} cy={12} r={2.1} fill="#0B0C10" stroke="#30343D" strokeWidth={0.4} /><circle cx={1.6} cy={12} r={1.1} fill="#2C4A74" /><path d="M-1 9.8 A3.3 3.3 0 0 1 2.4 8.8" fill="none" stroke="#A9B6CC" strokeWidth={0.5} /><circle cx={-3.5} cy={15} r={0.45} fill="#FF3B2A" />
      </g>
      {/* comms unit on his left, cable to the camera */}
      <path d="M11.4 9 C10 12.6 7.6 14.2 5 14" fill="none" stroke={K} strokeWidth={1.1} />
      <path d="M12 -0.4 L15.2 0.6 C16.4 1.4 16.4 3 15.8 4.6 L13.8 9 C13 10.4 11.4 10.2 10.6 9.2 L10.4 5 Z" fill="#2A2D35" stroke={K} strokeWidth={0.8} /><path d="M14.8 1.6 L13 8" stroke="#A9B6CC" strokeWidth={0.55} /><path d="M12.2 3.4 L13.4 3.8 M11.8 5.4 L13 5.8" stroke="#5C6474" strokeWidth={0.6} />
    </g>
  </g>
);

const memo = new Map<string, string>();
const CAPT: RiderLook = {...CAPTAIN, helmet: {...CAPTAIN.helmet, gradientId: undefined}};
const r1 = (v: number) => Math.round(v * 10) / 10;
/** SVG text of a leader from the hips up, in the units above. Same input, same text. */
export const leadSvg = (who: 'CAPTAIN' | 'V1', h: Hands): string => {
  const a: [number, number] = [r1(h.a[0]), r1(h.a[1])], b: [number, number] = [r1(h.b[0]), r1(h.b[1])], turn = Math.round(h.turn * 40) / 40, key = [who, a, b, turn].join();
  let t = memo.get(key);
  if (t === undefined) {
    if (memo.size > 300) memo.clear();
    t = renderToStaticMarkup(who === 'V1' ? <Lead a={a} b={b} turn={turn} emblem={hasEmblem()} />
      : <RiderFront look={CAPT} frame={0} pose="idle" breathe={false} tic={false} energy={0} contactShadow={false} headTurn={turn} reach={{a: {to: a, k: 1, z: 1, fs: 0.82}, b: {to: b, k: 1, z: 1, fs: 0.82}}} />, {identifierPrefix: 'nyl' + who});
    memo.set(key, t);
  }
  return t;
};
