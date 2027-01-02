import React from 'react';
import {C4, T} from '../../../../components/edu4/kit';

/**
 * Scene 4: the gear, head to toe. Four round close-ups beside the rider, one per spoken item, each with its label:
 *   CERTIFIED HELMET / STRAP FASTENED (the chin strap clicks shut), ARMOUR (the pads inside a sleeve),
 *   GLOVES (the wrist strap closes), BOOTS OVER THE ANKLE (the shaft stands above the ankle).
 * The close-ups are plain drawings in Newbie's own colours; nothing carries a mark or lettering.
 * Every `k` is a 0..1 progress driven by the scene.
 */
const INK = C4.ink;
const c01 = (v: number) => Math.max(0, Math.min(1, v));
const popS = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 0.14 * Math.sin(Math.PI * t) - (1 - t) ** 3);
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const S = {stroke: INK, strokeWidth: 4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const L = {stroke: INK, strokeWidth: 2.6, fill: 'none', strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

export const GEAR_R = 88;

/** under the chin, from the front: the two halves of the strap hang apart, then swing together and the buckle shuts (`k` 0..1) */
const StrapLens: React.FC<{k: number}> = ({k}) => {
  const e = c01(k / 0.8), sw = (1 - e * e) * 30, click = popS(c01((k - 0.8) / 0.2));
  const web = (d: string) => <><path d={d} fill="none" stroke={INK} strokeWidth={19} strokeLinecap="round" /><path d={d} fill="none" stroke="#DADDE1" strokeWidth={11} strokeLinecap="round" /><path d={d} fill="none" stroke="#9AA0A8" strokeWidth={2.4} strokeDasharray="5 6" strokeLinecap="round" /></>;
  return (
    <g>
      <rect x={-GEAR_R} y={-GEAR_R} width={GEAR_R * 2} height={GEAR_R * 2} fill="#EDE8DC" />
      {/* collar and neck */}
      <path d="M -110 110 V 62 Q -60 40 -34 44 H 34 Q 60 40 110 62 V 110 Z" fill="#2A2C31" {...S} />
      <path d="M -36 -10 H 36 L 40 52 Q 0 66 -40 52 Z" fill="#7B828C" {...S} />
      <path d="M -24 20 Q 0 28 24 20 M -26 36 Q 0 44 26 36" {...L} opacity={0.35} />
      {/* the chin bar of his helmet with its vent */}
      <path d="M -110 -110 H 110 V -34 Q 96 2 56 8 Q 0 14 -56 8 Q -96 2 -110 -34 Z" fill="#30333A" {...S} />
      <path d="M -110 -64 Q 0 -44 110 -64 V -110 H -110 Z" fill="#2E4F86" {...S} />
      <path d="M -70 -84 Q 0 -70 70 -84" {...L} stroke="#9FC0F5" opacity={0.7} />
      <rect x={-22} y={-40} width={44} height={26} rx={6} fill="#C9CED3" {...S} strokeWidth={3} />
      <path d="M -11 -40 V -14 M 0 -40 V -14 M 11 -40 V -14 M -22 -27 H 22" stroke={INK} strokeWidth={2.4} />
      {/* the two halves of the strap: each hangs from its side and they meet under the chin */}
      <g transform={`rotate(${sw.toFixed(1)} -62 2)`}>
        {web('M -62 2 Q -52 40 -12 52')}
        <path d="M -16 44 L 4 49 L 2 60 L -18 57 Z" fill={C4.red} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      </g>
      <g transform={`rotate(${(-sw).toFixed(1)} 62 2)`}>
        {web('M 62 2 Q 52 40 16 52')}
        <rect x={-4} y={40} width={30} height={24} rx={6} fill="#F4F5F6" stroke={INK} strokeWidth={3.4} /><rect x={4} y={47} width={14} height={10} rx={2} fill="#9AA0A8" stroke={INK} strokeWidth={2} />
      </g>
      {click > 0 ? <g transform={`translate(6 52) scale(${click.toFixed(3)})`} stroke={C4.good} strokeWidth={6} strokeLinecap="round">{[150, 180, 210, 330, 0, 30].map((a) => <path key={a} d="M 0 -30 V -43" transform={`rotate(${a + 90})`} />)}</g> : null}
    </g>
  );
};
/** a bent sleeve seen through: the pads at the shoulder and the elbow light up (`k` 0..1) */
const ArmourLens: React.FC<{k: number}> = ({k}) => {
  const a = c01(k * 2), b = c01(k * 2 - 0.7), pad = (kk: number) => ({fill: kk > 0.02 ? C4.amber : '#565A63', opacity: 0.6 + 0.4 * kk});
  return (
    <g>
      <rect x={-GEAR_R} y={-GEAR_R} width={GEAR_R * 2} height={GEAR_R * 2} fill="#EDE8DC" />
      {/* torso edge, upper arm, forearm */}
      <path d="M -110 -110 H -30 Q -8 -70 -14 -20 Q -20 40 -30 110 H -110 Z" fill="#2A2C31" {...S} />
      <path d="M -52 -110 Q -40 -40 -50 110" {...L} stroke="#C9CED3" strokeWidth={3} />
      <path d="M -36 -84 Q 8 -100 34 -72 Q 52 -40 50 0 Q 50 26 26 34 Q 0 36 -6 12 Q -4 -30 -30 -56 Z" fill="#3A3D45" {...S} />
      <path d="M 50 4 Q 54 40 28 62 L -30 96 Q -50 104 -58 86 Q -62 68 -44 60 L 2 26 Q 10 4 26 0 Z" fill="#3A3D45" {...S} />
      <path d="M -20 -78 Q 10 -86 28 -64" {...L} stroke="#C9CED3" strokeWidth={3} />
      {/* the pads: shoulder cup, elbow cup with its ribs */}
      <g transform={`scale(${(0.94 + 0.06 * popS(a)).toFixed(3)})`}>
        <path d="M -28 -80 Q 6 -94 28 -70 Q 36 -54 34 -40 Q 8 -52 -18 -50 Q -30 -62 -28 -80 Z" {...pad(a)} stroke={INK} strokeWidth={3} strokeDasharray={a > 0.02 ? undefined : '7 6'} />
        {a > 0.02 ? <path d="M -16 -70 Q 6 -78 22 -62" {...L} opacity={0.7} /> : null}
      </g>
      <g transform={`translate(30 22) scale(${(0.94 + 0.06 * popS(b)).toFixed(3)}) translate(-30 -22)`}>
        <path d="M 12 -4 Q 44 -14 56 14 Q 58 40 36 56 Q 14 60 6 40 Q 0 16 12 -4 Z" {...pad(b)} stroke={INK} strokeWidth={3} strokeDasharray={b > 0.02 ? undefined : '7 6'} />
        {b > 0.02 ? <path d="M 16 12 Q 34 4 46 20 M 14 28 Q 32 22 46 36" {...L} opacity={0.7} /> : null}
      </g>
    </g>
  );
};
/** the back of a glove: knuckle shell, the wrist strap pulled across and pressed down (`k` 0..1) */
const GloveLens: React.FC<{k: number}> = ({k}) => {
  const e = easeOut(c01(k)), blue = '#2E63C4', dark = '#1E3F86';
  return (
    <g>
      <rect x={-GEAR_R} y={-GEAR_R} width={GEAR_R * 2} height={GEAR_R * 2} fill="#EDE8DC" />
      {/* jacket cuff */}
      <path d="M -44 110 L -36 48 H 40 L 48 110 Z" fill="#17181B" {...S} />
      <path d="M -38 62 H 42" {...L} stroke="#C9CED3" strokeWidth={3} />
      {/* fingers, thumb, the back of the hand */}
      {[-33, -13, 7, 27].map((x, i) => <path key={x} d={`M ${x} -24 V ${-62 - [0, 10, 8, -4][i]} q 0 -9 9 -9 q 9 0 9 9 V -24 Z`} fill={blue} {...S} />)}
      <path d="M -36 -4 Q -62 -10 -66 12 Q -66 24 -54 26 L -36 24 Z" fill={blue} {...S} />
      <path d="M -36 -30 H 46 Q 50 10 40 50 H -32 Q -42 14 -36 -30 Z" fill={blue} {...S} />
      <path d="M -34 30 H 42 L 40 50 H -32 Z" fill={dark} opacity={0.8} />
      <path d="M -30 -32 Q 5 -48 42 -32 Q 44 -14 40 -8 Q 5 -18 -30 -8 Q -34 -18 -30 -32 Z" fill="#26282C" {...S} />
      {[-18, 2, 22].map((x) => <path key={x} d={`M ${x} -34 V -14`} {...L} stroke="#55595F" />)}
      {[-24, -4, 16, 36].map((x) => <path key={x} d={`M ${x} -50 h 0.1`} stroke="#9FC0F5" strokeWidth={5} strokeLinecap="round" opacity={0.8} />)}
      {/* wrist strap: comes across from the left and lands on its patch */}
      <rect x={10} y={22} width={34} height={20} rx={5} fill="#3A3D42" stroke={INK} strokeWidth={2.6} />
      <g transform={`rotate(${((1 - e) * -58).toFixed(1)} -34 32)`}>
        <rect x={-36} y={21} width={76} height={22} rx={7} fill="#17181B" {...S} strokeWidth={3.4} />
        <rect x={22} y={25} width={14} height={14} rx={3} fill={C4.amber} stroke={INK} strokeWidth={2.4} />
      </g>
    </g>
  );
};
/** a boot from the side: the ankle bone marked, the shaft standing well above it (`k` 0..1) */
const BootLens: React.FC<{k: number}> = ({k}) => {
  const e = easeOut(c01(k)), br = '#8A5A33', dk = '#5E3B1F';
  return (
    <g>
      <rect x={-GEAR_R} y={-GEAR_R} width={GEAR_R * 2} height={GEAR_R * 2} fill="#EDE8DC" />
      <rect x={-GEAR_R} y={64} width={GEAR_R * 2} height={30} fill="#CFC8B8" />
      {/* jeans leg */}
      <path d="M -40 -110 H 14 L 10 -42 H -36 Z" fill="#3A66A8" {...S} />
      <path d="M -12 -110 V -44" {...L} stroke="#28487A" />
      {/* shaft, foot, sole with its heel block */}
      <path d="M -38 -50 H 12 Q 14 -8 22 8 Q 60 16 70 38 Q 74 52 66 56 H -40 Q -46 20 -38 -50 Z" fill={br} {...S} />
      <path d="M -42 40 H 70 Q 74 52 66 56 H -40 Z" fill={dk} opacity={0.75} />
      <path d="M -44 56 H 72 V 64 H 18 L 12 60 H -12 L -14 64 H -44 Z" fill="#1B1C1F" {...S} strokeWidth={3} />
      <path d="M 30 14 Q 56 22 64 40" {...L} opacity={0.5} />
      {[-34, -14, 6].map((y) => <g key={y}><path d={`M -40 ${y} H 14`} stroke={INK} strokeWidth={9} strokeLinecap="round" /><path d={`M -40 ${y} H 14`} stroke={dk} strokeWidth={4.6} strokeLinecap="round" /><rect x={-4} y={y - 6} width={12} height={12} rx={2.6} fill="#C9CED3" stroke={INK} strokeWidth={2.2} /></g>)}
      {/* the ankle, and how far the boot goes above it */}
      <g opacity={c01(k * 3)}>
        <circle cx={-12} cy={22} r={9} fill="none" stroke="#FFFFFF" strokeWidth={4} strokeDasharray="5 4" />
        <path d="M -80 22 H 80" stroke="#FFFFFF" strokeWidth={3.4} strokeDasharray="9 7" />
      </g>
      <g transform="translate(46 0)">
        <path d={`M 0 16 V ${(16 - 62 * e).toFixed(1)}`} stroke={INK} strokeWidth={12} strokeLinecap="round" /><path d={`M 0 16 V ${(16 - 62 * e).toFixed(1)}`} stroke={C4.good} strokeWidth={6.4} strokeLinecap="round" />
        {e > 0.3 ? <path d={`M -11 ${(-34 * e).toFixed(1)} L 0 ${(-48 * e - 2).toFixed(1)} L 11 ${(-34 * e).toFixed(1)}`} fill="none" stroke={C4.good} strokeWidth={6.4} strokeLinecap="round" strokeLinejoin="round" /> : null}
      </g>
    </g>
  );
};

const LENS = {helmet: StrapLens, armour: ArmourLens, gloves: GloveLens, boots: BootLens} as const;
export type GearKey = keyof typeof LENS;
/** right edge of the label cards, text size and line pitch of the labels */
export const GEAR_CARD = {x1: 1002, size: 36, pitch: 44} as const;

/**
 * One close-up with its label card. (x, y) = centre of the circle, `r` its radius; the card runs from the circle to the
 * right edge of the safe area and carries the lines of text.
 * `k` = the callout arriving (the circle grows out of the point `from` on the rider, then the card slides out of it),
 * `act` = the action inside the circle, `lines`: each [text, progress], `done` = the green ring and tick.
 */
export const GearLens: React.FC<{id: GearKey; x: number; y: number; r?: number; from: [number, number]; k: number; act: number; lines: [string, number][]; done?: number}> = ({id, x, y, r = 76, from, k, act, lines, done = 0}) => {
  if (k <= 0.01) return null;
  const Art = LENS[id], e = easeOut(c01(k / 0.7)), cx = from[0] + (x - from[0]) * e, cy = from[1] + (y - from[1]) * e, sc = 0.2 + 0.8 * popS(c01(k / 0.7));
  const card = easeOut(c01((k - 0.45) / 0.55)), ch = r - 8, cw = (GEAR_CARD.x1 - x) * card;
  const tx = x + r + 20, ty = y - ((lines.length - 1) * GEAR_CARD.pitch) / 2 + 13;
  return (
    <g>
      {/* the line back to where it is on him */}
      <path d={`M ${from[0]} ${from[1]} L ${cx.toFixed(1)} ${cy.toFixed(1)}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <circle cx={from[0]} cy={from[1]} r={10} fill={done > 0.5 ? C4.good : C4.amber} stroke={INK} strokeWidth={4} />
      {/* the card comes out from behind the circle */}
      {card > 0.01 ? <path d={`M ${x} ${y - ch} H ${(x + cw - 22).toFixed(1)} q 22 0 22 22 V ${y + ch - 22} q 0 22 -22 22 H ${x} Z`} fill={C4.paper} stroke={INK} strokeWidth={5} strokeLinejoin="round" /> : null}
      {lines.map(([t, lk], i) => {
        const le = easeOut(c01(lk));
        return le <= 0.01 ? null : (
          <g key={t} opacity={le} transform={`translate(${((1 - le) * -22).toFixed(1)} 0)`}>
            <T x={tx} y={ty + i * GEAR_CARD.pitch} t={t} size={GEAR_CARD.size} anchor="start" fill={INK} rc={`gear-${id}-${i}`} rise={0} />
          </g>
        );
      })}
      <g transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${(sc * (r / GEAR_R)).toFixed(3)})`}>
        <clipPath id={`e10-gear-${id}`}><circle r={GEAR_R - 3} /></clipPath>
        <circle r={GEAR_R} fill="#EDE8DC" stroke={INK} strokeWidth={7} />
        <g clipPath={`url(#e10-gear-${id})`}><Art k={act} /></g>
        <circle r={GEAR_R} fill="none" stroke={INK} strokeWidth={7} />
        {done > 0.01 ? <circle r={GEAR_R - 7} fill="none" stroke={C4.good} strokeWidth={8} opacity={c01(done)} /> : null}
        {done > 0.01 ? (
          <g transform={`translate(${GEAR_R * 0.72} ${-GEAR_R * 0.72}) scale(${popS(c01(done)).toFixed(3)})`}>
            <circle r={25} fill={C4.good} stroke={INK} strokeWidth={5} /><path d="M -11 0 L -3 9 L 12 -9" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ) : null}
      </g>
    </g>
  );
};

/**
 * Where the armour sits, lit on the rider himself: shoulders, elbows, back, hips, knees. Drawn in the rider's own
 * centimetres (origin on the floor between his feet, up = negative): put it in the same Place as the rider.
 * `at` = the body measures (from the look), `k` = five 0..1 progresses in that order, `dim` 0..1 fades them back.
 */
export const ArmourMarks: React.FC<{at: {shoulderX: number; shoulderY: number; elbowY: number; hipX: number; hipY: number; kneeX: number; kneeY: number}; k: [number, number, number, number, number]; dim?: number}> = ({at, k, dim = 0}) => {
  const pad = (key: string, x: number, y: number, rx: number, ry: number, kk: number, rot = 0) => kk <= 0.01 ? null : (
    <g key={key} transform={`translate(${x} ${y}) rotate(${rot}) scale(${popS(c01(kk)).toFixed(3)})`}>
      <ellipse rx={rx + 2.2} ry={ry + 2.2} fill={C4.amber} opacity={0.3 * (1 - c01(kk))} />
      <ellipse rx={rx} ry={ry} fill={C4.amber} stroke={INK} strokeWidth={0.75} />
      <path d={`M ${-rx * 0.5} ${-ry * 0.2} Q 0 ${-ry * 0.75} ${rx * 0.5} ${-ry * 0.2}`} fill="none" stroke="#FFFFFF" strokeWidth={0.7} strokeLinecap="round" opacity={0.85} />
    </g>
  );
  return (
    <g opacity={1 - 0.4 * c01(dim)}>
      {/* the back protector is on the far side: its outline, dashed, seen through the jacket */}
      {k[2] > 0.01 ? (
        <g transform={`translate(0 ${at.shoulderY + 22}) scale(${popS(c01(k[2])).toFixed(3)})`}>
          <rect x={-6.4} y={-17} width={12.8} height={25} rx={5.4} fill={C4.amber} opacity={0.42} />
          <rect x={-6.4} y={-17} width={12.8} height={25} rx={5.4} fill="none" stroke={C4.amber} strokeWidth={1} strokeDasharray="2.6 1.8" />
          <path d="M -3.6 -10 H 3.6 M -3.6 -4 H 3.6 M -3.6 2 H 3.6" stroke={C4.amber} strokeWidth={0.8} strokeLinecap="round" />
        </g>
      ) : null}
      {[-1, 1].map((sd) => pad(`s${sd}`, sd * (at.shoulderX + 0.6), at.shoulderY + 1.6, 6.2, 4.6, k[0], sd * 24))}
      {[-1, 1].map((sd) => pad(`e${sd}`, sd * (at.shoulderX + 4.4), at.elbowY, 3.9, 5.6, k[1], sd * -6))}
      {[-1, 1].map((sd) => pad(`h${sd}`, sd * (at.hipX + 4.6), at.hipY + 5, 3.4, 5, k[3], sd * 8))}
      {[-1, 1].map((sd) => pad(`k${sd}`, sd * at.kneeX, at.kneeY, 4.6, 6, k[4]))}
    </g>
  );
};
/** a ring that pops round a hand or a boot when it is named (rider centimetres) */
export const GearRing: React.FC<{x: number; y: number; r: number; k: number; dim?: number}> = ({x, y, r, k, dim = 0}) => k <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${popS(c01(k)).toFixed(3)})`} opacity={1 - 0.45 * c01(dim)}>
    <circle r={r} fill="none" stroke={INK} strokeWidth={2.4} /><circle r={r} fill="none" stroke={C4.amber} strokeWidth={1.3} />
  </g>
);

/**
 * The bench beside him, in frame pixels: (x, y) = middle of its top edge, `w` its width, `floor` where its feet stand.
 * `rain` and `warm` 0..1: the folded rain suit and the warm layer are tossed in from the right and land on it; `ok` = the tick.
 */
export const GearBench: React.FC<{x: number; y: number; w: number; floor: number; rain: number; warm: number; ok: number}> = ({x, y, w, floor, rain, warm, ok}) => {
  const wood = '#B98A55', dark = '#8A6238';
  const toss = (kk: number, lx: number, art: React.ReactNode) => {
    if (kk <= 0.005) return null;
    const u = c01(kk / 0.82), e = 1 - (1 - u) ** 1.6, px = lx + (1 - e) * (1180 - x - lx), py = -(Math.sin(u * Math.PI) * 190) - (1 - u) * 120;
    const sq = kk > 0.82 ? Math.sin(c01((kk - 0.82) / 0.18) * Math.PI) * 0.12 : 0;
    return <g transform={`translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${((1 - e) * -38).toFixed(1)}) scale(${(1 + sq).toFixed(3)} ${(1 - sq).toFixed(3)})`}>{art}</g>;
  };
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={floor - y + 4} rx={w / 2 + 10} ry={13} fill="#000" opacity={0.16} />
      {[-1, 1].map((sd) => <g key={sd}>
        <path d={`M ${sd * (w / 2 - 44)} 18 L ${sd * (w / 2 - 30)} ${floor - y} h ${sd * -22} L ${sd * (w / 2 - 66)} 18 Z`} fill={dark} {...S} />
      </g>)}
      <path d={`M ${-(w / 2 - 50)} ${(floor - y) * 0.62} H ${w / 2 - 50}`} stroke={INK} strokeWidth={15} strokeLinecap="round" /><path d={`M ${-(w / 2 - 50)} ${(floor - y) * 0.62} H ${w / 2 - 50}`} stroke={dark} strokeWidth={8} strokeLinecap="round" />
      <rect x={-w / 2} y={0} width={w} height={24} rx={6} fill={wood} {...S} />
      <path d={`M ${-w / 2 + 14} 9 H ${w / 2 - 14}`} stroke="#D9AE7A" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
      {/* the folded rain suit: yellow, with its reflective band */}
      {toss(rain, -w * 0.21, (
        <g>
          <path d="M -84 0 V -30 Q -84 -46 -68 -46 H 68 Q 84 -46 84 -30 V 0 Z" fill="#F2C230" {...S} />
          <path d="M -84 -17 H 84" stroke={INK} strokeWidth={3} /><path d="M -78 -30 H 78" stroke="#C9CED3" strokeWidth={9} strokeLinecap="round" /><path d="M -78 -30 H 78" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" strokeDasharray="14 10" />
          <path d="M -60 -8 H 30" {...L} opacity={0.4} />
        </g>
      ))}
      {/* the warm layer: a folded fleece with its collar */}
      {toss(warm, w * 0.22, (
        <g>
          <path d="M -72 0 V -38 Q -72 -54 -56 -54 H 56 Q 72 -54 72 -38 V 0 Z" fill="#6F86A8" {...S} />
          <path d="M -72 -19 H 72 M -72 -37 H 72" stroke={INK} strokeWidth={3} opacity={0.75} />
          <path d="M -26 -54 Q 0 -70 26 -54 Q 14 -44 0 -46 Q -14 -44 -26 -54 Z" fill="#8FA5C6" {...S} strokeWidth={3.4} />
          <path d="M 0 -46 V -22" stroke={INK} strokeWidth={3} strokeDasharray="5 4" />
        </g>
      ))}
      {ok > 0.01 ? (
        <g transform={`translate(${w * 0.41} -42) scale(${popS(c01(ok)).toFixed(3)})`}>
          <circle r={28} fill={C4.good} stroke={INK} strokeWidth={5} /><path d="M -13 0 L -4 10 L 14 -10" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : null}
    </g>
  );
};
