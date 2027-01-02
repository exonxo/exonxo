import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONTS} from '../../brand/tokens';
import {Banana, BlobCanopy, H, Palm, Steam, Trunk, VGrad, W, mix, rnd, treeBlobs, useSvgId} from './common';
import {PaddyRows, Pebbles, PlainsHorizon, SKIES, SkyGrad, SoftCloud2, Streak2, Sun, Tufts, groundScale} from './kit2';

/**
 * REST AREA — a designated roadside rest stop on the expressway (Ep02 scene 6, the Nicotine
 * Nomad). Bright clear late morning. A tin-roof tea stall (NITAI TEA STALL, Bengali + English)
 * with glass jars of biscuits on the counter, a kettle steaming on the stove, clay cups,
 * snack strips hanging from the roof, a crate of water bottles + a cooler, wooden benches
 * under a big neem for shade, a dustbin, a small faded NO SMOKING plate on the stall post
 * (kept subtle), a blue REST AREA sign by the highway. Front: a gravel parking strip with
 * painted bays for 6 bikes (two staggered rows).
 */
const HORIZON = 900;
const CAM_H = 220;
const scaleAt = groundScale(HORIZON, CAM_H);
const STALL_Y = 1236; // stall + benches ground line
const STALL_X = 190; // stall's left post

const slot = (x: number, y: number) => ({x, y, s: scaleAt(y)});

export const REST = {
  horizonY: HORIZON,
  camH: CAM_H,
  scaleAt,
  /** ground line of the stall/benches (things standing at the stall) */
  stallY: STALL_Y,
  stallPxPerCm: scaleAt(STALL_Y), // ≈ 1.53
  /** parking strip: back + front bike rows */
  backY: 1330,
  frontY: 1450,
  groundY: 1450,
  pxPerCm: scaleAt(1450), // = 2.5
  /** 6 bike bays (rear-axle ground point, facing right). Back row first (draw in this order). */
  bikeSlots: [slot(-80, 1330), slot(300, 1330), slot(680, 1330), slot(-40, 1450), slot(440, 1450), slot(920, 1450)],
  /** riders standing in front of the bikes / at the stall (origin between the feet) */
  riderSlots: [slot(130, 1540), slot(330, 1560), slot(530, 1540), slot(730, 1560), slot(930, 1540), slot(840, 1300)],
  /** seated on the bench under the tree (hip point on the bench top) */
  bench: {x0: 830, x1: 1080, seatY: STALL_Y - 45 * scaleAt(STALL_Y), groundY: STALL_Y, s: scaleAt(STALL_Y)},
  /** the stall counter top (px) for scenes placing water bottles / cups */
  counter: {x0: STALL_X + 30 * scaleAt(STALL_Y), x1: STALL_X + 330 * scaleAt(STALL_Y), y: STALL_Y - 105 * scaleAt(STALL_Y)},
  /** the subtle NO SMOKING plate (centre, px) */
  noSmoking: {x: STALL_X + 430 * scaleAt(STALL_Y), y: STALL_Y - 150 * scaleAt(STALL_Y)},
} as const;

/** Glass jar with a coloured lid, filled with biscuits; cm units, base centre (0,0). */
const Jar: React.FC<{lid: string; fill: string; seed: number}> = ({lid, fill, seed}) => (
  <g>
    <rect x={-9} y={-24} width={18} height={24} rx={3} fill="#DCEBEE" opacity={0.55} />
    <rect x={-8} y={-17 + (seed % 3) * 2} width={16} height={16 - (seed % 3) * 2} rx={2} fill={fill} />
    {Array.from({length: 5}).map((_, i) => (
      <ellipse key={i} cx={-5 + (i % 3) * 5} cy={-14 + Math.floor(i / 3) * 6 + (seed % 3) * 2} rx={3.2} ry={1.6} fill={mix(fill, '#000000', 0.18)} />
    ))}
    <rect x={-10} y={-29} width={20} height={6} rx={2} fill={lid} />
    <rect x={5} y={-22} width={2} height={18} fill="#FFFFFF" opacity={0.6} />
  </g>
);

/** The tin-roof tea stall, cm units, ground-left corner at (0,0), ≈ 440 × 290 cm. */
const Stall: React.FC<{frame: number; id: string}> = ({frame, id}) => {
  const tin = '#9AA6B0';
  const tinD = '#6E7A84';
  const post = '#5E4630';
  const wood = '#8A5A36';
  const woodD = '#5E3B22';
  return (
    <g>
      <ellipse cx={220} cy={4} rx={280} ry={14} fill="#101820" opacity={0.22} />
      {/* back wall: half brick + plywood, shelves */}
      <rect x={10} y={-250} width={420} height={250} fill="#B9A58A" />
      <rect x={10} y={-120} width={420} height={120} fill="#A65A42" />
      {Array.from({length: 6}).map((_, r) => (
        <rect key={r} x={10} y={-120 + r * 20} width={420} height={1.2} fill="#000" opacity={0.2} />
      ))}
      <rect x={10} y={-250} width={420} height={130} fill="#000" opacity={0.18} />
      {[-205, -170].map((y) => (
        <g key={y}>
          <rect x={30} y={y} width={240} height={5} fill={woodD} />
          {Array.from({length: 9}).map((_, i) => (
            <rect key={i} x={36 + i * 26} y={y - 22 + (i % 2) * 4} width={18} height={22 - (i % 2) * 4} rx={2} fill={['#D8432C', '#F2C230', '#3D7FC4', '#E8E2D0', '#4E9A4A'][(i + (y === -205 ? 0 : 2)) % 5]} opacity={0.9} />
          ))}
        </g>
      ))}
      {/* tin roof (sloping down toward the front), corrugations */}
      <path d="M -20 -262 L 460 -262 L 470 -244 L -30 -244 Z" fill={tin} />
      <path d="M -10 -290 L 450 -290 L 460 -262 L -20 -262 Z" fill={tinD} />
      {Array.from({length: 26}).map((_, i) => (
        <rect key={i} x={-22 + i * 19} y={-262} width={7} height={18} fill="#FFFFFF" opacity={0.18} />
      ))}
      <rect x={-30} y={-246} width={500} height={4} fill="#000" opacity={0.2} />
      {/* name board on the roof fascia */}
      <rect x={60} y={-318} width={320} height={46} rx={3} fill="#F2C230" />
      <rect x={64} y={-314} width={312} height={38} rx={2} fill="none" stroke="#9E1F1A" strokeWidth={1.5} />
      <text x={220} y={-298} textAnchor="middle" fontFamily="FreeSans, Inter, sans-serif" fontWeight={700} fontSize={16} fill="#9E1F1A">নিতাই টি স্টল</text>
      <text x={220} y={-281} textAnchor="middle" fontFamily={FONTS.body} fontWeight={900} fontSize={11} letterSpacing={1.5} fill="#9E1F1A">NITAI TEA STALL · CHA · BISCUIT</text>
      {/* posts */}
      {[0, 430].map((x) => (
        <g key={x}>
          <rect x={x - 5} y={-262} width={10} height={262} fill={post} />
          <rect x={x - 5} y={-262} width={3} height={262} fill="#FFFFFF" opacity={0.12} />
        </g>
      ))}
      {/* subtle, slightly faded NO SMOKING plate on the right post */}
      <g transform="translate(430 -150)" opacity={0.75}>
        <rect x={-15} y={-12} width={30} height={24} rx={2} fill="#EDEAE2" />
        <circle cx={0} cy={-2} r={7} fill="none" stroke="#C74B40" strokeWidth={1.6} />
        <rect x={-5} y={-3} width={9} height={2.4} fill="#555" />
        <line x1={-5} y1={-7} x2={5} y2={3} stroke="#C74B40" strokeWidth={1.6} />
        <text x={0} y={10} textAnchor="middle" fontFamily={FONTS.body} fontWeight={800} fontSize={3.6} fill="#666">NO SMOKING</text>
      </g>
      {/* hanging snack strips (generic foil packs) */}
      {Array.from({length: 7}).map((_, i) => {
        const x = 40 + i * 34;
        const sway = Math.sin(frame * 0.05 + i) * 1.5;
        const c = ['#E8452E', '#F2C230', '#2E9A5A', '#3D7FC4', '#E86A2E', '#C33A7A', '#F2C230'][i];
        return (
          <g key={i} transform={`translate(${x} -244) rotate(${sway})`}>
            <line x1={0} y1={0} x2={0} y2={6} stroke="#333" strokeWidth={0.8} />
            {[0, 1, 2].map((j) => (
              <g key={j}>
                <rect x={-8} y={6 + j * 15} width={16} height={13} rx={1.5} fill={c} />
                <rect x={-8} y={6 + j * 15} width={16} height={3} fill="#FFFFFF" opacity={0.35} />
              </g>
            ))}
          </g>
        );
      })}
      {/* counter (wood + glass front) */}
      <rect x={30} y={-108} width={300} height={108} fill={wood} />
      <rect x={30} y={-108} width={300} height={8} fill={mix(wood, '#FFFFFF', 0.15)} />
      <rect x={40} y={-92} width={280} height={56} fill="#2E3B44" opacity={0.85} />
      <rect x={40} y={-92} width={280} height={56} fill="#9FC4D8" opacity={0.2} />
      {Array.from({length: 7}).map((_, i) => (
        <ellipse key={i} cx={58 + i * 38} cy={-48} rx={14} ry={5} fill={['#D9A355', '#C9874A', '#E8C27A'][i % 3]} />
      ))}
      <path d="M 50 -90 L 90 -40" stroke="#FFFFFF" strokeWidth={3} opacity={0.2} />
      <rect x={30} y={-30} width={300} height={30} fill={woodD} />
      {/* biscuit jars on the counter */}
      {Array.from({length: 8}).map((_, i) => (
        <g key={i} transform={`translate(${52 + i * 32} -108)`}>
          <Jar lid={['#D8432C', '#F2C230', '#3D7FC4', '#2E9A5A'][i % 4]} fill={['#D9A355', '#C9874A', '#E8C27A', '#B06A3A'][(i * 3) % 4]} seed={i} />
        </g>
      ))}
      {/* stove table + kettle + clay cups */}
      <rect x={340} y={-90} width={84} height={90} fill={woodD} />
      <rect x={340} y={-90} width={84} height={6} fill={wood} />
      <rect x={352} y={-104} width={60} height={14} rx={3} fill="#3A3D44" />
      <g transform="translate(382 -104)">
        <path d="M -20 0 Q -24 -28 0 -30 Q 24 -28 20 0 Z" fill="#C5CBD0" />
        <path d="M -20 0 Q -24 -28 0 -30 L 0 0 Z" fill="#000" opacity={0.1} />
        <path d="M 18 -16 L 32 -28" stroke="#AEB5BB" strokeWidth={4} strokeLinecap="round" />
        <path d="M -12 -28 Q 0 -44 12 -28" stroke="#8D949A" strokeWidth={2.5} fill="none" />
      </g>
      <Steam x={412} y={-136} frame={frame} h={70} w={8} n={3} seed={2} sw={4} opacity={0.6} />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M ${346 + i * 8} -108 L ${347 + i * 8} -118 L ${353 + i * 8} -118 L ${354 + i * 8} -108 Z`} fill="#B5643C" />
      ))}
      {/* crate of water bottles + cooler box beside the counter (left) */}
      <g transform="translate(-60 0)">
        <rect x={-36} y={-44} width={72} height={44} rx={3} fill="#2F6FB8" />
        {Array.from({length: 6}).map((_, i) => (
          <g key={i}>
            <rect x={-30 + i * 11} y={-68} width={8} height={30} rx={3} fill="#CFE6F2" opacity={0.85} />
            <rect x={-29 + i * 11} y={-73} width={6} height={6} rx={1.5} fill="#2E6BFF" />
          </g>
        ))}
        <rect x={-36} y={-44} width={72} height={8} fill="#FFFFFF" opacity={0.15} />
        {[-24, 0, 24].map((x) => (
          <rect key={x} x={x - 7} y={-30} width={14} height={18} rx={3} fill="#24578F" />
        ))}
      </g>
      <g transform="translate(-118 0)">
        <rect x={-30} y={-52} width={60} height={52} rx={6} fill="#E9ECEF" />
        <rect x={-30} y={-52} width={60} height={12} rx={6} fill="#C8342B" />
        <rect x={-10} y={-34} width={20} height={4} rx={2} fill="#B9BEC2" />
      </g>
      {/* dustbin */}
      <g transform="translate(470 0)">
        <path d="M -16 0 L -19 -50 L 19 -50 L 16 0 Z" fill="#2E8B57" />
        <rect x={-21} y={-56} width={42} height={8} rx={3} fill="#256E46" />
        <path d="M -16 0 L -19 -50 L -8 -50 L -8 0 Z" fill="#000" opacity={0.12} />
      </g>
    </g>
  );
};

/** Wooden bench, cm units, centred at (0,0) ground, length L. */
const Bench: React.FC<{L: number}> = ({L}) => (
  <g>
    <ellipse cx={0} cy={2} rx={L * 0.55} ry={6} fill="#101820" opacity={0.22} />
    <rect x={-L / 2} y={-46} width={L} height={8} rx={2} fill="#9A6A44" />
    <rect x={-L / 2} y={-46} width={L} height={2.5} fill="#FFFFFF" opacity={0.18} />
    <rect x={-L / 2} y={-38} width={L} height={4} fill="#000" opacity={0.18} />
    {[-L / 2 + 12, L / 2 - 18].map((x) => (
      <rect key={x} x={x} y={-38} width={6} height={38} fill="#6A4630" />
    ))}
  </g>
);

export const RestArea: React.FC<{frame: number; children?: React.ReactNode}> = ({frame, children}) => {
  const id = useSvgId('ra');
  const sS = REST.stallPxPerCm;
  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <SkyGrad id={`${id}-sky`} stops={SKIES.morning} y1={HORIZON + 20} />
          <linearGradient id={`${id}-ground`} x1={0} y1={1100} x2={0} y2={H} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor="#C2B496" />
            <stop offset={0.4} stopColor="#B3A486" />
            <stop offset={1} stopColor="#9A8C72" />
          </linearGradient>
          <filter id={`${id}-blurC`} x="-50%" y="-150%" width="200%" height="400%">
            <feGaussianBlur stdDeviation={9} />
          </filter>
          <filter id={`${id}-blurS`} x="-30%" y="-600%" width="160%" height="1300%">
            <feGaussianBlur stdDeviation="22 6" />
          </filter>
          <filter id={`${id}-dapple`} x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur stdDeviation={10} />
          </filter>
          <VGrad id={`${id}-road`} stops={[[0, '#5A6068'], [1, '#3E4249']]} />
        </defs>

        {/* SKY + PLAINS */}
        <rect width={W} height={HORIZON + 30} fill={`url(#${id}-sky)`} />
        <Sun id={`${id}-sun`} x={600} y={200} r={58} glow={480} />
        <Streak2 x={700 - frame * 0.12} y={300} w={520} filter={`url(#${id}-blurS)`} opacity={0.4} />
        <SoftCloud2 x={420 - frame * 0.15} y={620} w={300} seed={12} filter={`url(#${id}-blurC)`} opacity={0.85} />
        <SoftCloud2 x={940 - frame * 0.12} y={700} w={220} seed={6} filter={`url(#${id}-blurC)`} opacity={0.7} />
        <PlainsHorizon horizon={HORIZON} seed={9} />
        <PaddyRows y0={HORIZON + 20} y1={1010} seed={11} rows={3} />
        {/* the expressway beyond, on a low embankment */}
        <rect x={0} y={1010} width={W} height={14} fill="#7FAE52" />
        <rect x={0} y={1024} width={W} height={34} fill={`url(#${id}-road)`} />
        <rect x={0} y={1027} width={W} height={2} fill="#F2F2F0" opacity={0.8} />
        {Array.from({length: 7}).map((_, i) => (
          <rect key={i} x={i * 180 - 20} y={1040} width={70} height={2} fill="#F2F2F0" opacity={0.8} />
        ))}
        <rect x={0} y={1054} width={W} height={2} fill="#E6B620" opacity={0.9} />
        <rect x={0} y={1058} width={W} height={22} fill="#6A9C4A" />
        {/* palms + banana behind the stall */}
        <Palm x={40} y={1082} h={420} seed={41} fill="#4E8A3E" shade="#2F5E2E" trunk="#8C7E6A" />
        <Palm x={600} y={1078} h={360} seed={37} fill="#5D8F55" shade="#3F6E47" trunk="#8C8476" />
        <Banana x={660} y={1086} s={160} seed={5} fill="#6FA852" shade="#2F5E2E" />
        {/* REST AREA sign by the road */}
        <g transform="translate(700 1080)">
          <rect x={-3} y={-150} width={6} height={150} fill="#C3CAD0" />
          <rect x={-70} y={-200} width={140} height={64} rx={6} fill="#1E5BB8" />
          <rect x={-66} y={-196} width={132} height={56} rx={4} fill="none" stroke="#FFFFFF" strokeWidth={2} />
          <text x={-18} y={-172} textAnchor="middle" fontFamily={FONTS.body} fontWeight={900} fontSize={16} fill="#FFFFFF">REST</text>
          <text x={-18} y={-152} textAnchor="middle" fontFamily={FONTS.body} fontWeight={900} fontSize={16} fill="#FFFFFF">AREA</text>
          <rect x={22} y={-188} width={36} height={40} rx={3} fill="#FFFFFF" />
          <path d="M 30 -176 L 50 -176 L 47 -158 L 33 -158 Z" fill="#1E5BB8" />
          <path d="M 50 -172 Q 57 -170 50 -163" stroke="#1E5BB8" strokeWidth={2} fill="none" />
        </g>

        {/* GROUND of the rest area */}
        <rect x={0} y={1080} width={W} height={H - 1080} fill={`url(#${id}-ground)`} />
        <Tufts y={1084} n={50} seed={7} h={14} color="#7FAE52" hi="#A9CF66" />
        <Pebbles y0={1100} y1={H} n={380} seed={13} light="#DCCFB2" dark="#857760" s0={0.8} s1={5} />

        {/* the neem tree (right) */}
        <g transform={`translate(985 ${STALL_Y - 16})`}>
          <ellipse cx={-30} cy={20} rx={300} ry={40} fill="#1E2A30" opacity={0.16} filter={`url(#${id}-dapple)`} />
          <Trunk kind="neem" size={760} fill="#5A4A3C" lw={0} seed={21} />
          <BlobCanopy blobs={treeBlobs('neem', 760, 13).map((b) => ({...b, x: b.x - 60}))} fill="#4E8A3E" shade="#2F5E2E" lw={0} highlight="#8FC060" />
        </g>

        {/* THE STALL */}
        <g transform={`translate(${STALL_X} ${STALL_Y}) scale(${sS})`}>
          <Stall frame={frame} id={id} />
        </g>
        {/* benches under the tree */}
        <g transform={`translate(950 ${STALL_Y + 6}) scale(${sS})`}>
          <Bench L={170} />
        </g>
        <g transform={`translate(${880} ${STALL_Y + 34}) scale(${scaleAt(STALL_Y + 34)})`}>
          <Bench L={120} />
        </g>

        {/* PARKING STRIP: painted bays (perspective) */}
        <rect x={0} y={1286} width={W} height={4} fill="#F2F2F0" opacity={0.75} />
        {Array.from({length: 8}).map((_, i) => {
          const xt = -120 + i * 190;
          return <path key={i} d={`M ${xt} 1290 L ${xt - 60} 1560`} stroke="#F2F2F0" strokeWidth={5} opacity={0.6} />;
        })}
        <rect x={0} y={1560} width={W} height={5} fill="#F2F2F0" opacity={0.5} />
        {/* dappled shade from the neem over the right part */}
        <g filter={`url(#${id}-dapple)`} opacity={0.2}>
          <ellipse cx={820} cy={1290} rx={300} ry={60} fill="#1E2A30" />
          {Array.from({length: 8}).map((_, i) => (
            <ellipse key={i} cx={600 + rnd(i * 3.7) * 420} cy={1260 + rnd(i * 2.3) * 70} rx={16 + rnd(i) * 18} ry={5 + rnd(i * 4) * 5} fill="#FFF6D8" />
          ))}
        </g>

        {children}
      </svg>
    </AbsoluteFill>
  );
};

