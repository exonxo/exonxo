import React from 'react';
import {C4, T} from '../../edu4/kit';

/**
 * Ep06 shots 5.1 / 5.3: straight-down view of the handlebar, top yoke, dial, front wheel and the front of the tank,
 * bike travelling UP the screen, two black gloves on the grips. Pure function of its props.
 *
 * Sign convention = the motion model (left positive):
 *   press +1 = LEFT glove pushes its grip forward;  bar + = bars turned LEFT (anticlockwise from above);
 *   lean + = bike rolled LEFT;  curve + = path bends LEFT.
 * A left turn therefore reads: press +, bar briefly NEGATIVE (a few degrees to the right), lean grows, bar settles
 * slightly positive, curve grows. The steering is drawn at its true angle (the rig never needs more than 3 degrees).
 *
 * Not to scale on purpose: the PATH line ahead of the wheel is a compressed preview of the next ~25 m, otherwise a
 * 40 m radius would look straight over the 2 m of road that fit in this view.
 */

const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const INK = C4.ink;
const STEEL = '#A9AEB6';
const DARK = '#232428';
const BODY = '#1C1D20';
const GLOVE = '#1A1A1D';
const GLOVE_LINE = '#5B5E66';

/** screen position of the steering axis */
const AX = 540;
const AY = 1020;
/** axle and tyre, px ahead of the steering axis */
const AXLE = 238;
const TYRE_R = 213;
const GRIP_X = 236;
const GRIP_Y = 74;

export type HandlebarTopProps = {
  /** -1..1, + = the LEFT glove pushes its grip forward, - = the right glove */
  press: number;
  /** degrees, + = bars turned left. Clamped to what the rig can show (about 3 degrees is the most the model produces). */
  bar: number;
  /** degrees, + = rolled left */
  lean: number;
  /** path curvature 1/m, + = left */
  curve: number;
  /** PRESS / LEAN / BARS words (42 px) */
  labels?: boolean;
  /** small dial, top left, that reads the bar angle on a magnified scale (the drawing itself stays at the true angle). Default true */
  barGauge?: boolean;
  /** colour of the press arrow and of the path line */
  pressColor?: string;
  pathColor?: string;
  /** dotted ghost of the straight-ahead bar position, so a 2 degree deflection can be seen. Default true. */
  ghost?: boolean;
  /** horizontal placement and overall size (for the split in 5.3): the art is scaled about (540, 1180) then moved. Default scale 1.14 */
  x?: number;
  y?: number;
  scale?: number;
  clip?: {top: number; bottom: number};
  id?: string;
};

/** one gloved hand on its grip, s = -1 left hand, +1 right hand. Local origin = middle of the grip. */
const Glove: React.FC<{s: number; push: number}> = ({s, push}) => (
  <g transform={`scale(${s} 1)`} strokeLinejoin="round" strokeLinecap="round">
    {/* fingers curled over the front of the grip */}
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <rect x={-40 + i * 21} y={-37 - (i === 1 || i === 2 ? 4 : 0) - push * 2} width={20} height={36} rx={9} fill={GLOVE} stroke={INK} strokeWidth={4} />
        <path d={`M ${-35 + i * 21} ${-20 - push * 2} h 10`} stroke={GLOVE_LINE} strokeWidth={2.5} />
      </g>
    ))}
    {/* thumb hooked round the inner end of the grip */}
    <path d="M -44 30 C -62 26 -66 4 -58 -12 C -54 -20 -42 -18 -42 -8 L -40 16 Z" fill={GLOVE} stroke={INK} strokeWidth={4} />
    {/* back of the hand */}
    <path d="M -44 -8 C -46 -20 -30 -22 0 -22 C 30 -22 46 -20 46 -6 L 44 34 C 42 52 24 60 0 60 C -24 60 -40 52 -42 34 Z" fill={GLOVE} stroke={INK} strokeWidth={4.5} />
    {/* knuckle guard, seams, the Captain's red tab */}
    <rect x={-34} y={-15} width={70} height={17} rx={8} fill="#2E2E32" stroke={INK} strokeWidth={3} />
    <path d="M -26 -6.5 h 54" stroke={GLOVE_LINE} strokeWidth={2.5} strokeDasharray="9 7" />
    <path d="M -22 14 C -14 36 14 36 24 14" fill="none" stroke={GLOVE_LINE} strokeWidth={2.5} />
    <rect x={14} y={34} width={22} height={10} rx={3} fill={C4.red} stroke={INK} strokeWidth={2.5} />
  </g>
);

export const HandlebarTop: React.FC<HandlebarTopProps> = ({press, bar, lean, curve, labels = false, pressColor = C4.red, pathColor = C4.good, ghost = true, barGauge = true, x = 0, y = 0, scale = 1.14, clip = {top: 350, bottom: 1330}, id = 'hb'}) => {
  const b = clamp(bar, -6, 6);
  const dx = -clamp(lean, -35, 35) * 2.3; // the top of a rolled bike moves to the inside
  const pr = clamp(press, -1, 1);
  const pAmt = Math.abs(pr);
  const pSide = pr >= 0 ? -1 : 1; // screen side of the pressing hand (-1 = left)
  const rot = (px: number, py: number): [number, number] => {
    const a = rad(-b);
    return [px * Math.cos(a) - py * Math.sin(a), px * Math.sin(a) + py * Math.cos(a)];
  };

  /* path preview: contact patch stays on the centre of the picture, the line bends with the curvature */
  const y0 = AY - AXLE;
  const y1 = 1180 + (clip.top + 26 - y - 1180) / scale;
  const ppm = (y0 - y1) / 25;
  const pathPts: [number, number][] = [];
  for (let d = 0; d <= 25; d += 1) pathPts.push([AX - ((clamp(curve, -0.05, 0.05) * d * d) / 2) * ppm, y0 - d * ppm]);
  const pe = pathPts[pathPts.length - 1];
  const pp = pathPts[pathPts.length - 3];
  const pAng = (Math.atan2(pe[1] - pp[1], pe[0] - pp[0]) * 180) / Math.PI;
  const pathD = pathPts.slice(0, -1).map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');

  /* wrists follow the grips; elbows stay with the rider */
  const arm = (s: number) => {
    const [gx, gy] = rot(s * GRIP_X, GRIP_Y);
    const w: [number, number] = [gx + s * 6, gy + 50];
    const e: [number, number] = [s * 372 - dx * 0.25, 420];
    return {w, e};
  };

  const clipId = `${id}-clip`;
  const gaugeX = 852;
  const gaugeY = 590;
  const L = clamp(lean, -40, 40);

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <rect x={0} y={clip.top} width={1080} height={clip.bottom - clip.top} />
        </clipPath>
        <linearGradient id={`${id}-tank`} x1="0" x2="1">
          <stop offset="0" stopColor="#101113" />
          <stop offset={clamp(0.42 + L * 0.012, 0.1, 0.9)} stopColor="#3A3D44" />
          <stop offset="1" stopColor="#101113" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${clipId})`}>
      <g transform={`translate(${x} ${y}) translate(540 1180) scale(${scale}) translate(-540 -1180)`} strokeLinejoin="round" strokeLinecap="round">
        {/* path ahead */}
        <path d={pathD} fill="none" stroke={INK} strokeWidth={30} />
        <path d="M -20 -24 L 26 0 L -20 24 Z" transform={`translate(${pe[0].toFixed(1)} ${pe[1].toFixed(1)}) rotate(${pAng.toFixed(1)})`} fill={pathColor} stroke={INK} strokeWidth={8} />
        <path d={pathD} fill="none" stroke={pathColor} strokeWidth={20} />
        <path d={pathD} fill="none" stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={4} strokeDasharray="18 20" />

        {/* straight-ahead mark the tyre is read against */}
        <path d={`M ${AX} ${AY - AXLE - TYRE_R - 34} v 22`} stroke={INK} strokeWidth={6} />

        <g transform={`translate(${(AX + dx).toFixed(1)} ${AY})`}>
          {/* ---------- frame-fixed: tank, seat nose, steering head ---------- */}
          <path d="M -40 34 C -58 60 -150 96 -158 190 C -164 262 -134 330 -118 400 L 118 400 C 134 330 164 262 158 190 C 150 96 58 60 40 34 Z" fill={`url(#${id}-tank)`} stroke={INK} strokeWidth={6} />
          {[-1, 1].map((s) => (
            <path key={s} d={`M ${s * 150} 214 C ${s * 152} 262 ${s * 132} 300 ${s * 112} 340 C ${s * 118} 290 ${s * 122} 250 ${s * 150} 214 Z`} fill="#4D5158" stroke={INK} strokeWidth={3.5} />
          ))}
          <path d="M -70 120 C -40 96 40 96 70 120" fill="none" stroke="#5B5E66" strokeWidth={3} />
          <circle cx={0} cy={176} r={30} fill="#2A2C31" stroke={INK} strokeWidth={5} />
          <circle cx={0} cy={176} r={18} fill={STEEL} stroke={INK} strokeWidth={3.5} />
          <path d="M -8 176 h 16" stroke={INK} strokeWidth={4} />
          <path d="M -96 330 C -50 312 50 312 96 330 L 104 400 L -104 400 Z" fill="#26272B" stroke={INK} strokeWidth={5} />
          <path d="M -78 348 C -40 336 40 336 78 348" fill="none" stroke={C4.red} strokeWidth={3} strokeDasharray="9 7" />

          {/* ---------- steering assembly: turns with the bars ---------- */}
          <g transform={`rotate(${(-b).toFixed(3)})`}>
            {/* tyre + fender sit lower than the bars, so they move less when the bike rolls */}
            <g transform={`translate(${(-dx * 0.45).toFixed(1)} 0)`}>
              <rect x={-41} y={-AXLE - TYRE_R} width={82} height={TYRE_R * 2} rx={38} fill="#1A1A1C" stroke={INK} strokeWidth={6} />
              {Array.from({length: 9}, (_, i) => (
                <path key={i} d={`M -24 ${-AXLE - TYRE_R + 30 + i * 22} l 24 -12 l 24 12`} fill="none" stroke="#4A4D54" strokeWidth={4} />
              ))}
              {/* fork legs */}
              {[-1, 1].map((s) => (
                <g key={s}>
                  <rect x={s * 66 - 13} y={-AXLE - 30} width={26} height={AXLE} rx={11} fill="#2C2E33" stroke={INK} strokeWidth={5} />
                  <rect x={s * 66 - 9} y={-AXLE - 24} width={7} height={AXLE - 60} rx={3.5} fill="#55585F" />
                  <rect x={s * 50 - 12} y={-AXLE - 16} width={24} height={30} rx={6} fill={STEEL} stroke={INK} strokeWidth={4} />
                </g>
              ))}
              {/* fender */}
              <path d={`M -48 ${-AXLE - 96} C -48 ${-AXLE - 138} 48 ${-AXLE - 138} 48 ${-AXLE - 96} L 54 ${-AXLE + 64} C 54 ${-AXLE + 96} -54 ${-AXLE + 96} -54 ${-AXLE + 64} Z`} fill={BODY} stroke={INK} strokeWidth={6} />
              <path d={`M -20 ${-AXLE - 104} C -24 ${-AXLE - 60} -24 ${-AXLE + 10} -22 ${-AXLE + 60}`} fill="none" stroke="#4A4D54" strokeWidth={5} />
              <path d={`M 0 ${-AXLE - TYRE_R + 8} V ${-AXLE - TYRE_R + 40}`} stroke="#F2EFE4" strokeWidth={6} />
            </g>

            {/* round headlamp bucket ahead of the yoke */}
            <path d="M -66 -96 C -66 -168 66 -168 66 -96 L 60 -62 C 40 -50 -40 -50 -60 -62 Z" fill={DARK} stroke={INK} strokeWidth={6} />
            <path d="M -58 -112 C -50 -158 50 -158 58 -112" fill="none" stroke={STEEL} strokeWidth={7} />
            <path d="M -36 -134 C -16 -146 16 -146 36 -134" fill="none" stroke="#FFF4DC" strokeWidth={5} />

            {/* mirrors on their stalks */}
            {[-1, 1].map((s) => (
              <g key={s}>
                <path d={`M ${s * 168} 46 C ${s * 196} 10 ${s * 226} -24 ${s * 252} -44`} fill="none" stroke={INK} strokeWidth={11} />
                <path d={`M ${s * 168} 46 C ${s * 196} 10 ${s * 226} -24 ${s * 252} -44`} fill="none" stroke="#3A3C41" strokeWidth={5} />
                <ellipse cx={s * 268} cy={-58} rx={46} ry={27} transform={`rotate(${s * -14} ${s * 268} -58)`} fill={DARK} stroke={INK} strokeWidth={5} />
                <ellipse cx={s * 268} cy={-52} rx={36} ry={15} transform={`rotate(${s * -14} ${s * 268} -52)`} fill="#8FA6B8" stroke={INK} strokeWidth={3} />
              </g>
            ))}

            {/* top yoke, fork caps, stem nut, bar clamps */}
            <path d="M -96 -30 C -96 -44 96 -44 96 -30 L 90 22 C 60 36 -60 36 -90 22 Z" fill="#34373C" stroke={INK} strokeWidth={6} />
            {[-1, 1].map((s) => (
              <g key={s}>
                <circle cx={s * 66} cy={-8} r={19} fill={STEEL} stroke={INK} strokeWidth={4.5} />
                <circle cx={s * 66} cy={-8} r={7} fill="#55585F" stroke={INK} strokeWidth={3} />
              </g>
            ))}
            <circle cx={0} cy={-12} r={14} fill="#55585F" stroke={INK} strokeWidth={4} />

            {/* handlebar tube: rises from the clamps and sweeps back to the grips */}
            {(['#141416', '#3A3C41'] as const).map((c, i) => (
              <path key={c} d={`M -${GRIP_X + 46} ${GRIP_Y + 4} L -150 ${GRIP_Y - 4} C -110 ${GRIP_Y - 10} -80 18 -34 14 L 34 14 C 80 18 110 ${GRIP_Y - 10} 150 ${GRIP_Y - 4} L ${GRIP_X + 46} ${GRIP_Y + 4}`} fill="none" stroke={i ? c : INK} strokeWidth={i ? 13 : 23} />
            ))}
            {[-1, 1].map((s) => (
              <rect key={s} x={s * 30 - 15} y={0} width={30} height={30} rx={7} fill="#55585F" stroke={INK} strokeWidth={4.5} />
            ))}
            <path d="M -18 15 h 36" stroke={INK} strokeWidth={4} />

            {/* round dial, left of centre */}
            <circle cx={-58} cy={-66} r={48} fill="#141517" stroke={INK} strokeWidth={6} />
            <circle cx={-58} cy={-66} r={37} fill="none" stroke="#FFF4DC" strokeWidth={5} strokeDasharray="3 9.9" />
            <path d="M -58 -66 L -34 -84" stroke={C4.red} strokeWidth={5} />
            <circle cx={-58} cy={-66} r={7} fill={STEEL} stroke={INK} strokeWidth={3} />

            {/* controls: s = -1 rider's LEFT (clutch), +1 rider's RIGHT (front brake, throttle) */}
            {[-1, 1].map((s) => (
              <g key={s}>
                {/* switch pod */}
                <rect x={s * 176 - 22} y={GRIP_Y - 30} width={44} height={50} rx={9} fill="#1E1F22" stroke={INK} strokeWidth={5} />
                <circle cx={s * 176} cy={GRIP_Y - 4} r={7} fill={s > 0 ? C4.red : C4.amber} stroke={INK} strokeWidth={3} />
                {/* lever perch + lever in front of the grip */}
                <rect x={s * 170 - 15} y={GRIP_Y - 54} width={30} height={26} rx={6} fill="#55585F" stroke={INK} strokeWidth={4.5} />
                <path d={`M ${s * 176} ${GRIP_Y - 44} C ${s * 220} ${GRIP_Y - 62} ${s * 262} ${GRIP_Y - 50} ${s * 296} ${GRIP_Y - 40}`} fill="none" stroke={INK} strokeWidth={17} />
                <path d={`M ${s * 176} ${GRIP_Y - 44} C ${s * 220} ${GRIP_Y - 62} ${s * 262} ${GRIP_Y - 50} ${s * 296} ${GRIP_Y - 40}`} fill="none" stroke={STEEL} strokeWidth={8} />
                <circle cx={s * 298} cy={GRIP_Y - 40} r={9} fill={STEEL} stroke={INK} strokeWidth={4} />
                {/* grip + bar-end weight */}
                <rect x={s * GRIP_X - 50} y={GRIP_Y - 15} width={100} height={31} rx={11} transform={`rotate(${s * 1.5} ${s * GRIP_X} ${GRIP_Y})`} fill="#0E0E10" stroke={INK} strokeWidth={5} />
                <rect x={s * (GRIP_X + 58) - 9} y={GRIP_Y - 12} width={18} height={27} rx={6} fill={STEEL} stroke={INK} strokeWidth={4} />
              </g>
            ))}
            {/* right side only: brake fluid reservoir on the lever perch, throttle housing at the inner end of the grip */}
            <rect x={136} y={GRIP_Y - 92} width={44} height={36} rx={7} fill="#D8DADC" stroke={INK} strokeWidth={4.5} />
            <rect x={144} y={GRIP_Y - 84} width={28} height={20} rx={4} fill="none" stroke="#7B818A" strokeWidth={3} />
            <rect x={GRIP_X - 62} y={GRIP_Y - 19} width={14} height={39} rx={5} fill="#34373C" stroke={INK} strokeWidth={4} />
            {/* left side only: clutch cable leaving the perch */}
            <path d={`M -160 ${GRIP_Y - 50} C -130 ${GRIP_Y - 76} -110 -20 -92 -34`} fill="none" stroke={INK} strokeWidth={8} />
            <path d={`M -160 ${GRIP_Y - 50} C -130 ${GRIP_Y - 76} -110 -20 -92 -34`} fill="none" stroke="#55585F" strokeWidth={3} />
          </g>

          {/* straight-ahead ghost of the bars */}
          {ghost && Math.abs(b) > 0.25 ? <path d={`M -${GRIP_X + 62} ${GRIP_Y + 2} H -${GRIP_X - 66} M ${GRIP_X - 66} ${GRIP_Y + 2} H ${GRIP_X + 62}`} fill="none" stroke={INK} strokeWidth={4} strokeDasharray="3 11" opacity={clamp(Math.abs(b) * 1.2, 0, 0.85)} /> : null}

          {/* arms and gloves */}
          {[-1, 1].map((s) => {
            const {w, e} = arm(s);
            const ang = (Math.atan2(e[1] - w[1], e[0] - w[0]) * 180) / Math.PI - 90;
            const [gx, gy] = rot(s * GRIP_X, GRIP_Y);
            const pushing = pAmt > 0.04 && pSide === s;
            return (
              <g key={s}>
                <path d={`M ${e[0]} ${e[1]} L ${w[0]} ${w[1]}`} stroke={INK} strokeWidth={98} strokeLinecap="butt" />
                <path d={`M ${e[0]} ${e[1]} L ${w[0]} ${w[1]}`} stroke="#141415" strokeWidth={88} strokeLinecap="butt" />
                <path d={`M ${e[0] - s * 22} ${e[1]} L ${w[0] - s * 22} ${w[1] + 40}`} stroke="#34353A" strokeWidth={6} />
                <g transform={`translate(${w[0].toFixed(1)} ${w[1].toFixed(1)}) rotate(${ang.toFixed(1)})`}>
                  <rect x={-52} y={-4} width={104} height={56} rx={12} fill="#232326" stroke={INK} strokeWidth={5} />
                  <path d="M -40 24 h 80" stroke={GLOVE_LINE} strokeWidth={3} />
                </g>
                <g transform={`translate(${gx.toFixed(1)} ${gy.toFixed(1)}) rotate(${(-b + s * 1.5).toFixed(2)})`}>
                  <Glove s={s} push={pushing ? pAmt : 0} />
                </g>
              </g>
            );
          })}
        </g>

        {/* press arrow: small, at the grip only */}
        {pAmt > 0.04
          ? (() => {
              const [gx, gy] = rot(pSide * GRIP_X, GRIP_Y);
              const cx = AX + dx + gx + pSide * 118;
              const cy = AY + gy + 30;
              const len = 62 + 44 * pAmt;
              const w = 22;
              const hd = 36;
              return (
                <g opacity={clamp(pAmt * 5, 0, 1)}>
                  <path
                    d={`M ${-w / 2} 0 L ${-w / 2} ${-(len - hd)} L ${-w * 1.2} ${-(len - hd)} L 0 ${-len} L ${w * 1.2} ${-(len - hd)} L ${w / 2} ${-(len - hd)} L ${w / 2} 0 Z`}
                    transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)})`}
                    fill={pressColor}
                    stroke={INK}
                    strokeWidth={5}
                  />
                  {labels ? <T x={cx} y={cy + 52} t="PRESS" size={42} face="head" fill={pressColor} rc={`${id}-press`} /> : null}
                </g>
              );
            })()
          : null}

        {/* bar gauge: a magnified READING of the bar angle (full scale = 3 degrees), not a picture of it */}
        {barGauge ? (
          <g transform={`translate(${1080 - gaugeX} ${gaugeY})`}>
            <circle cx={0} cy={-40} r={112} fill={C4.paper} stroke={INK} strokeWidth={6} />
            {[-36, -18, 0, 18, 36].map((a) => (
              <path key={a} d={`M 0 -106 v ${a === 0 ? 20 : 12}`} transform={`translate(0 -34) rotate(${a})`} stroke={a === 0 ? INK : C4.muted} strokeWidth={a === 0 ? 6 : 4} />
            ))}
            <g transform={`translate(0 -34) rotate(${(-clamp(b, -3.4, 3.4) * 12).toFixed(2)})`}>
              <path d="M 0 0 V -84" stroke={Math.abs(b) > 0.25 ? C4.red : INK} strokeWidth={7} />
              <path d="M -78 6 L -40 -2 C -20 -8 20 -8 40 -2 L 78 6" fill="none" stroke={INK} strokeWidth={19} />
              <path d="M -78 6 L -40 -2 C -20 -8 20 -8 40 -2 L 78 6" fill="none" stroke="#3A3C41" strokeWidth={9} />
              <path d="M -82 6 h 26 M 56 6 h 26" stroke={INK} strokeWidth={25} />
              <circle cx={0} cy={0} r={13} fill={STEEL} stroke={INK} strokeWidth={5} />
            </g>
            {labels ? <T x={0} y={122} t="BARS" size={42} face="head" rc={`${id}-bars`} /> : null}
          </g>
        ) : null}

        {/* roll gauge: the bike seen from behind */}
        <g transform={`translate(${gaugeX} ${gaugeY})`}>
          <circle cx={0} cy={-40} r={112} fill={C4.paper} stroke={INK} strokeWidth={6} />
          <path d="M -96 40 H 96" stroke={INK} strokeWidth={6} />
          {[-30, -15, 0, 15, 30].map((a) => (
            <path key={a} d={`M 0 -128 v ${a === 0 ? 20 : 12}`} transform={`translate(0 40) rotate(${a})`} stroke={a === 0 ? INK : C4.muted} strokeWidth={a === 0 ? 6 : 4} />
          ))}
          <g transform={`translate(0 40) rotate(${(-L).toFixed(2)})`}>
            <rect x={-13} y={-52} width={26} height={52} rx={11} fill="#1A1A1C" stroke={INK} strokeWidth={4} />
            <path d="M -30 -56 C -30 -74 30 -74 30 -56 L 24 -44 H -24 Z" fill={BODY} stroke={INK} strokeWidth={4} />
            <rect x={-9} y={-60} width={18} height={9} rx={2} fill={C4.red} stroke={INK} strokeWidth={2.5} />
            <path d="M -34 -108 C -34 -124 34 -124 34 -108 L 28 -66 H -28 Z" fill="#141415" stroke={INK} strokeWidth={4} />
            <circle cx={0} cy={-128} r={19} fill="#E3231F" stroke={INK} strokeWidth={4} />
            <path d="M 0 -150 V -160" stroke={Math.abs(L) > 1.5 ? C4.red : INK} strokeWidth={7} />
          </g>
          {labels ? <T x={0} y={122} t="LEAN" size={42} face="head" rc={`${id}-lean`} /> : null}
        </g>
      </g>
      </g>
    </g>
  );
};
