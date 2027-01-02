import React from 'react';
import {Anchor, CONTOUR, Contact, DETAIL, HAIR, P9, S, Steam9, shade, tint} from './style';

/**
 * Late Latif's breakfast service: a steel tray, a water bottle, two cutting-chai glasses, a plate of
 * parathas with butter and a small bowl. Each piece also stands alone. Everything is seen from the
 * front and a little above; `squash` is how flat a circle lying on the tray looks (0.36 by default).
 */
const SQ = 0.36;

/** One-litre water bottle (26 cm). The label is a wave, nothing to read. 'grip' = the waist of the bottle. */
export const WaterBottle: React.FC<{anchor?: Anchor; level?: number; shadow?: boolean}> = ({anchor = 'base', level = 0.86, shadow = false}) => {
  const top = -21 * Math.max(0.05, Math.min(1, level));
  return (
    <g {...S} transform={anchor === 'grip' ? 'translate(0 11.4)' : undefined}>
      {shadow && <Contact w={10} />}
      <path d="M -3.7 -0.8 C -3.7 -0.2 -3.2 0 -2.6 0 L 2.6 0 C 3.2 0 3.7 -0.2 3.7 -0.8 L 3.7 -9 C 3.7 -9.8 3.3 -10.4 3.3 -11.4 C 3.3 -12.4 3.7 -13 3.7 -13.8 L 3.7 -18 C 3.7 -20.6 1.8 -21.4 1.6 -23.4 L -1.6 -23.4 C -1.8 -21.4 -3.7 -20.6 -3.7 -18 L -3.7 -13.8 C -3.7 -13 -3.3 -12.4 -3.3 -11.4 C -3.3 -10.4 -3.7 -9.8 -3.7 -9 Z" fill={P9.bottle} strokeWidth={CONTOUR} />
      {/* water */}
      <path d={`M -3.3 ${Math.max(top, -19.6)} L 3.3 ${Math.max(top, -19.6)} L 3.3 -13.8 C 3.3 -13 2.9 -12.4 2.9 -11.4 C 2.9 -10.4 3.3 -9.8 3.3 -9 L 3.3 -1 C 3.3 -0.6 3 -0.4 2.5 -0.4 L -2.5 -0.4 C -3 -0.4 -3.3 -0.6 -3.3 -1 L -3.3 -9 C -3.3 -9.8 -2.9 -10.4 -2.9 -11.4 C -2.9 -12.4 -3.3 -13 -3.3 -13.8 Z`} fill={P9.water} stroke="none" opacity={0.85} />
      <path d={`M -3.3 ${Math.max(top, -19.6)} L 3.3 ${Math.max(top, -19.6)}`} stroke="#FFFFFF" strokeWidth={0.45} opacity={0.8} />
      {/* moulded ribs */}
      <path d="M -3.6 -7.4 L 3.6 -7.4 M -3.6 -5.4 L 3.6 -5.4 M -3.6 -3.4 L 3.6 -3.4 M -3.5 -1.6 L 3.5 -1.6" stroke={shade(P9.bottle, 0.5)} strokeWidth={0.35} opacity={0.7} />
      {/* label band */}
      <rect x={-3.8} y={-18} width={7.6} height={4.4} fill={P9.bottleLabel} strokeWidth={DETAIL} />
      <path d="M -3.8 -15.4 C -2.4 -16.8 -1 -14.4 0.4 -15.6 C 1.6 -16.6 2.8 -15 3.8 -15.6 L 3.8 -13.6 L -3.8 -13.6 Z" fill="#FFFFFF" stroke="none" opacity={0.9} />
      <circle cx={-1.6} cy={-16.9} r={0.5} fill="#FFFFFF" stroke="none" />
      {/* shade, highlight, a few drops of condensation */}
      <path d="M -3.7 -18 L -3.7 -0.8 C -3.7 -0.2 -3.2 0 -2.6 0 L -1.9 0 L -1.9 -20.4 C -2.9 -19.8 -3.7 -19.2 -3.7 -18 Z" fill="#12314A" stroke="none" opacity={0.2} />
      <path d="M 2.5 -12.6 L 2.5 -1.4 M 2.7 -20.2 L 2.7 -18.6" stroke="#FFFFFF" strokeWidth={0.6} opacity={0.9} />
      {[[-1, -10.6], [1.2, -8.6], [-0.4, -4.4], [1.6, -2.4]].map(([x, y], i) => (
        <path key={i} d={`M ${x} ${y} c 0.4 0.5 0.4 0.9 0 1.1 c -0.4 -0.2 -0.4 -0.6 0 -1.1 Z`} fill="#FFFFFF" stroke="none" opacity={0.75} />
      ))}
      {/* neck ring and cap */}
      <rect x={-2} y={-24} width={4} height={0.9} rx={0.3} fill={tint(P9.bottleCap, 0.3)} strokeWidth={0.3} />
      <rect x={-1.9} y={-26.4} width={3.8} height={2.6} rx={0.5} fill={P9.bottleCap} strokeWidth={DETAIL} />
      <path d="M -1.2 -26.2 L -1.2 -24 M -0.4 -26.2 L -0.4 -24 M 0.4 -26.2 L 0.4 -24 M 1.2 -26.2 L 1.2 -24" stroke={shade(P9.bottleCap, 0.5)} strokeWidth={0.25} />
    </g>
  );
};

/**
 * Cutting-chai glass (the small fluted tumbler, 8.6 cm), three quarters full, foam on top.
 * anchor 'grip' = half way up. `steam` draws the wisps (needs `frame`); `level` 0..1.
 */
export const CuttingChai: React.FC<{frame?: number; steam?: boolean; level?: number; anchor?: Anchor; seed?: number; shadow?: boolean}> = ({frame = 0, steam = true, level = 0.78, anchor = 'base', seed = 0, shadow = false}) => {
  const lv = Math.max(0, Math.min(1, level));
  const y = -0.9 - 7 * lv;
  const hw = 2.3 + 0.95 * lv; // half width of the liquid surface
  return (
    <g {...S} transform={anchor === 'grip' ? 'translate(0 4.3)' : undefined}>
      {shadow && <Contact w={7.4} />}
      {/* glass */}
      <path d="M -3.3 -8.6 L 3.3 -8.6 L 2.4 -0.5 C 2.3 -0.1 2 0 1.6 0 L -1.6 0 C -2 0 -2.3 -0.1 -2.4 -0.5 Z" fill={P9.chaiGlass} strokeWidth={CONTOUR} />
      {lv > 0 && (
        <g stroke="none">
          <path d={`M ${-hw} ${y} L ${hw} ${y} L 2.15 -0.9 L -2.15 -0.9 Z`} fill={P9.chai} />
          <path d={`M ${-hw} ${y} L ${-hw * 0.3} ${y} L -0.8 -0.9 L -2.15 -0.9 Z`} fill={shade(P9.chai, 0.4)} opacity={0.7} />
          <ellipse cx={0} cy={y} rx={hw} ry={hw * 0.22} fill={P9.chaiFoam} />
          <ellipse cx={-0.5} cy={y - 0.05} rx={hw * 0.5} ry={hw * 0.1} fill={tint(P9.chaiFoam, 0.5)} />
        </g>
      )}
      {/* flutes on the lower half, thick base */}
      {[-1.5, -0.5, 0.5, 1.5].map((x) => (
        <path key={x} d={`M ${x * 1.18} -5 L ${x} -1`} stroke="#FFFFFF" strokeWidth={0.34} opacity={0.6} />
      ))}
      <path d="M -2.3 -1 L 2.3 -1" stroke="#FFFFFF" strokeWidth={0.5} opacity={0.6} />
      <ellipse cx={0} cy={-8.6} rx={3.3} ry={0.7} fill="none" strokeWidth={DETAIL} />
      <path d="M 2.5 -7.8 L 1.9 -1.4" stroke="#FFFFFF" strokeWidth={0.6} opacity={0.9} />
      <path d="M -3.3 -8.6 L 3.3 -8.6 L 2.4 -0.5 C 2.3 -0.1 2 0 1.6 0 L -1.6 0 C -2 0 -2.3 -0.1 -2.4 -0.5 Z" fill="none" strokeWidth={CONTOUR} />
      {steam && lv > 0 && (
        <g transform="translate(0 -8.8)">
          <Steam9 frame={frame} h={9} w={3.4} seed={seed} />
        </g>
      )}
    </g>
  );
};

/** Small steel bowl (katori) with achaar or curd in it. Origin = centre of the base. */
export const SmallBowl: React.FC<{fill?: 'achaar' | 'dahi' | 'empty'; squash?: number; shadow?: boolean}> = ({fill = 'achaar', squash = SQ, shadow = false}) => {
  const ry = 4.3 * squash;
  return (
    <g {...S}>
      {shadow && <Contact w={9} />}
      <path d={`M -4.3 -3.2 C -4.3 -1 -3 0 -2.2 0 L 2.2 0 C 3 0 4.3 -1 4.3 -3.2 Z`} fill={P9.steel} strokeWidth={CONTOUR} />
      <path d="M -4.3 -3.2 C -4.3 -1 -3 0 -2.2 0 L -1 0 C -1.8 -1 -2.2 -2 -2.2 -3.2 Z" fill={P9.steelDark} stroke="none" opacity={0.7} />
      <path d="M 2.6 -2.6 C 2.6 -1.6 2.2 -0.9 1.6 -0.5" fill="none" stroke="#FFFFFF" strokeWidth={0.6} opacity={0.9} />
      <ellipse cx={0} cy={-3.2} rx={4.3} ry={ry} fill={P9.steelLight} strokeWidth={CONTOUR} />
      {fill !== 'empty' && (
        <g>
          <ellipse cx={0} cy={-3.1} rx={3.6} ry={ry * 0.8} fill={fill === 'achaar' ? P9.achaar : '#FBF7EA'} strokeWidth={DETAIL} />
          {fill === 'achaar' ? (
            <g stroke="none">
              <ellipse cx={-1.2} cy={-3.3} rx={1} ry={0.45} fill="#E8A13A" />
              <ellipse cx={1.2} cy={-2.9} rx={0.9} ry={0.4} fill="#7A9A3A" />
              <ellipse cx={0.2} cy={-3.6} rx={0.6} ry={0.25} fill="#FFD36A" />
            </g>
          ) : (
            <path d="M -2 -3.3 C -1 -3.7 0.6 -3.7 1.8 -3.3" fill="none" stroke="#FFFFFF" strokeWidth={0.5} />
          )}
        </g>
      )}
    </g>
  );
};

/**
 * Steel plate with a stack of aloo parathas and a pat of butter melting on top.
 * Origin = centre of the plate where it touches the surface. `steam` needs `frame`.
 */
export const ParathaPlate: React.FC<{frame?: number; steam?: boolean; squash?: number; shadow?: boolean}> = ({frame = 0, steam = true, squash = SQ, shadow = false}) => {
  const R = 10.6;
  const ry = R * squash;
  const disc = (dx: number, dy: number, rot: number, key: string, top = false) => (
    <g key={key} transform={`translate(${dx} ${dy}) rotate(${rot})`}>
      <ellipse cx={0} cy={0.9} rx={7.9} ry={7.9 * squash} fill={shade(P9.paratha, 0.4)} strokeWidth={DETAIL} />
      <ellipse cx={0} cy={0} rx={7.9} ry={7.9 * squash} fill={P9.paratha} strokeWidth={CONTOUR} />
      {/* blisters where it touched the tawa */}
      {[[-4.4, -0.6, 1.5], [-1.2, 1.1, 1.2], [2.6, -1.1, 1.7], [4.8, 0.7, 1], [0.4, -1.7, 0.9], [-3, 1.5, 0.8]].map(([x, y, r], i) => (
        <ellipse key={i} cx={x} cy={y} rx={r} ry={r * squash * 1.1} fill={P9.parathaSpot} stroke="none" opacity={top ? 0.8 : 0.6} />
      ))}
      <path d={`M -6 ${-2.9 * squash} C -2 ${-7 * squash} 3 ${-7 * squash} 6.4 ${-2.4 * squash}`} fill="none" stroke={tint(P9.paratha, 0.5)} strokeWidth={0.5} opacity={0.9} />
    </g>
  );
  return (
    <g {...S}>
      {shadow && <Contact w={R * 2 + 3} h={ry * 0.8} y={0.8} />}
      {/* plate: rim, well */}
      <ellipse cx={0} cy={0.6} rx={R} ry={ry} fill={P9.steelDark} strokeWidth={CONTOUR} />
      <ellipse cx={0} cy={-0.4} rx={R} ry={ry} fill={P9.steelLight} strokeWidth={CONTOUR} />
      <ellipse cx={0} cy={-0.1} rx={R * 0.84} ry={ry * 0.82} fill={P9.steel} strokeWidth={DETAIL} />
      <path d={`M ${-R * 0.72} ${-ry * 0.5} A ${R * 0.84} ${ry * 0.82} 0 0 1 ${R * 0.2} ${-ry * 0.84}`} fill="none" stroke="#FFFFFF" strokeWidth={0.6} opacity={0.9} />
      {disc(-0.8, -0.6, -4, 'p1')}
      {disc(0.9, -1.7, 5, 'p2')}
      {disc(-0.1, -2.8, -2, 'p3', true)}
      {/* butter: a pat sliding off its own melt */}
      <ellipse cx={0.6} cy={-2.9} rx={3.4} ry={1.1} fill={tint(P9.butter, 0.25)} stroke="none" opacity={0.85} />
      <path d="M -1.2 -4.6 L 1.2 -5 L 2.4 -4.2 L 2.4 -3 L 0 -2.6 L -1.2 -3.4 Z" fill={P9.butter} strokeWidth={DETAIL} />
      <path d="M -1.2 -4.6 L 0 -3.8 L 2.4 -4.2 M 0 -3.8 L 0 -2.6" fill="none" stroke={shade(P9.butter, 0.35)} strokeWidth={HAIR} />
      <path d="M -0.8 -4.5 L 1.1 -4.8" stroke="#FFFFFF" strokeWidth={0.4} opacity={0.9} />
      {steam && (
        <g transform="translate(0 -5.4)">
          <Steam9 frame={frame} h={10} w={5.4} n={3} seed={5} opacity={0.42} />
        </g>
      )}
    </g>
  );
};

/** Where a pair of hands takes the serving tray: its two short ends, `w` apart. */
export const TRAY = {w: 46, d: 31, squash: SQ, lip: 1.5} as const;

/**
 * Empty steel tray. Origin = centre of the tray floor. Children are drawn standing ON it (their own
 * origins on the tray floor; +y is toward the viewer, 1 cm of depth = `squash` cm on screen).
 */
export const SteelTray: React.FC<{children?: React.ReactNode; shadow?: boolean}> = ({children, shadow = false}) => {
  const w = TRAY.w / 2;
  const d = (TRAY.d / 2) * SQ;
  const r = 3.2;
  const box = (x: number, y: number, k: number) =>
    `M ${-x + r} ${-y} L ${x - r} ${-y} C ${x - r * (1 - k)} ${-y} ${x} ${-y + r * SQ * (1 - k)} ${x} ${-y + r * SQ} L ${x} ${y - r * SQ} C ${x} ${y - r * SQ * (1 - k)} ${x - r * (1 - k)} ${y} ${x - r} ${y} L ${-x + r} ${y} C ${-x + r * (1 - k)} ${y} ${-x} ${y - r * SQ * (1 - k)} ${-x} ${y - r * SQ} L ${-x} ${-y + r * SQ} C ${-x} ${-y + r * SQ * (1 - k)} ${-x + r * (1 - k)} ${-y} ${-x + r} ${-y} Z`;
  return (
    <g {...S}>
      {shadow && <Contact w={TRAY.w + 4} h={d * 0.7} y={d + 0.6} />}
      {/* underside lip, rolled rim, floor */}
      <path d={box(w, d, 0.55)} fill={P9.steelDark} strokeWidth={CONTOUR} transform={`translate(0 ${TRAY.lip})`} />
      <path d={box(w, d, 0.55)} fill={P9.steelLight} strokeWidth={CONTOUR} />
      <path d={box(w - 1.7, d - 0.8, 0.55)} fill={P9.steel} strokeWidth={DETAIL} />
      {/* brushed streaks and the reflection of the sky */}
      <path d={`M ${-w + 5} ${-d + 1.6} L ${w - 12} ${-d + 1.6} M ${-w + 9} ${d - 1.5} L ${w - 5} ${d - 1.5}`} stroke="#FFFFFF" strokeWidth={0.55} opacity={0.7} />
      <path d={`M ${-w + 3} ${-d + 2.4} L ${-w + 12} ${-d + 2.4} L ${-w + 6} ${d - 1.4} L ${-w + 3} ${d - 1.4} Z`} fill={P9.steelDark} stroke="none" opacity={0.25} />
      <path d={`M ${w - 16} ${-d + 1} L ${w - 9} ${-d + 1} L ${w - 13} ${d - 1} L ${w - 20} ${d - 1} Z`} fill="#FFFFFF" stroke="none" opacity={0.28} />
      <path d={`M ${-w + 2.6} ${-d + 0.5} L ${w - 2.6} ${-d + 0.5}`} stroke="#FFFFFF" strokeWidth={0.4} opacity={0.9} />
      {children}
    </g>
  );
};

/**
 * The whole service: tray, water bottle, two chais, parathas, a bowl of achaar. Origin = centre of the
 * tray floor. `sway` (cm) slides the loose things a little, for a tray carried by a man who is hurrying.
 */
export const ServingTray: React.FC<{frame?: number; steam?: boolean; sway?: number; shadow?: boolean}> = ({frame = 0, steam = true, sway = 0, shadow = false}) => (
  <SteelTray shadow={shadow}>
    {/* back row first */}
    <g transform={`translate(${-16.4 + sway * 0.5} -1.6) rotate(${sway * 1.6})`}>
      <WaterBottle />
    </g>
    <g transform={`translate(${13.2 + sway * 0.8} -1.7)`}>
      <CuttingChai frame={frame} steam={steam} seed={1} />
    </g>
    <g transform={`translate(${-0.6 + sway * 0.3} 0.6)`}>
      <ParathaPlate frame={frame} steam={steam} />
    </g>
    <g transform={`translate(${-12.6 + sway * 0.6} 3.5)`}>
      <SmallBowl />
    </g>
    <g transform={`translate(${17.4 + sway} 2.7)`}>
      <CuttingChai frame={frame} steam={steam} seed={4} />
    </g>
  </SteelTray>
);
