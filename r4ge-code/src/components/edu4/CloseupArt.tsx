import React from 'react';
import type {RiderLook} from '../characters/looks';
import {mix as mixHex} from '../characters/parts/color';
import {E} from '../hud/ep03/common';
import {capsule as tube} from '../signals/GloveHand';

/**
 * Art pass v4 close-ups of the controls (hand on the lever, boot on the pedal), drawn in a ±100 box for <Inset>.
 * Same props, pivots and motion as the Ep03b originals (episodes/ep03b/scenes/b_insets), which that episode keeps.
 * Three scales of detail: silhouette (separate fingers, knuckle shell, boot shaft, toe box, heel), surface form
 * (straps, buckles, seams, armour plates, each with one highlight and one shadow edge), micro (stitches, tread).
 */
const INK = '#161516';
const STEEL = '#B9BEC5';
const STEEL_SH = '#7E848C';
const STEEL_HI = '#E6E9ED';
const RUBBER = '#1B1C1F';
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const W = 2.4; // contour
const D = 1.5; // inner detail

/** Rider's-eye view of the right hand on the throttle grip, front brake lever ahead of it.
 *  reach 0..1: fingers leave the grip and cover the lever. squeeze 0..1: lever pulled to the grip. */
export const LeverArt: React.FC<{look: RiderLook; reach: number; squeeze: number; hot?: boolean}> = ({look, reach, squeeze, hot = false}) => {
  const glove = mixHex(look.gloves.base, '#3A3C41', 0.14);
  const gloveHi = mixHex(glove, '#FFFFFF', 0.16);
  const gloveSh = mixHex(glove, '#000000', 0.38);
  const armour = mixHex(look.gloves.knuckle, '#FFFFFF', 0.1);
  const armourHi = mixHex(armour, '#FFFFFF', 0.4);
  const armourSh = mixHex(armour, '#000000', 0.4);
  const seam = mixHex(glove, '#FFFFFF', 0.34);
  const sleeve = look.jacket.base;
  const sleeveHi = mixHex(sleeve, '#FFFFFF', 0.22);
  const px = -40;
  const py = 2;
  const ang = lerp(-17, -3.5, squeeze);
  const a = (ang * Math.PI) / 180;
  const leverY = (x: number) => py + ((x - px) / Math.cos(a)) * Math.sin(a);
  const fingers = [
    {x: 4, w: 14.5, over: 9},
    {x: 20.5, w: 15, over: 11},
    {x: 37, w: 14.5, over: 10},
    {x: 52.5, w: 13, over: 7},
  ];
  const leverCol = hot ? '#E9A39B' : STEEL;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* handlebar, switch housing, master cylinder with its reservoir */}
      <rect x={-130} y={22} width={150} height={15} rx={7} fill={STEEL_SH} stroke={INK} strokeWidth={W} />
      <rect x={-128} y={24.5} width={146} height={3.4} rx={1.7} fill="#D9DDE2" opacity={0.7} />
      <rect x={-92} y={-24} width={30} height={24} rx={5} fill="#34373C" stroke={INK} strokeWidth={W} />
      <rect x={-88} y={-20} width={22} height={5} rx={2.5} fill="#5A5E66" />
      <rect x={-84} y={-11} width={14} height={7} rx={2} fill="#B9A25C" stroke={INK} strokeWidth={1.2} opacity={0.9} />
      <path d="M -66 -10 L -56 -4" stroke={INK} strokeWidth={9} /><path d="M -66 -10 L -56 -4" stroke="#2C2E33" strokeWidth={5} />
      <rect x={-64} y={-12} width={34} height={30} rx={6} fill="#2C2E33" stroke={INK} strokeWidth={W} />
      <rect x={-60} y={-8} width={26} height={7} rx={3} fill="#4A4D54" />
      <circle cx={-36} cy={10} r={2.6} fill={STEEL} stroke={INK} strokeWidth={1} />
      <rect x={-58} y={12} width={36} height={36} rx={7} fill="#232528" stroke={INK} strokeWidth={W} />
      <path d="M -54 16 L -27 16" stroke="#4A4D54" strokeWidth={2} />
      <circle cx={-46} cy={38} r={4.6} fill={E.bad} stroke={INK} strokeWidth={1.6} />
      <rect x={-38} y={24} width={10} height={6} rx={2} fill="#4A4D54" stroke={INK} strokeWidth={1.2} />
      {/* throttle grip: flange, ribs, bar-end weight */}
      <rect x={-22} y={15} width={104} height={29} rx={10} fill={RUBBER} stroke={INK} strokeWidth={W} />
      <rect x={-24} y={12.5} width={9} height={34} rx={3.5} fill="#26282C" stroke={INK} strokeWidth={1.8} />
      {Array.from({length: 11}, (_, i) => (
        <path key={i} d={`M ${-10 + i * 8.6} 18.5 L ${-10 + i * 8.6} 40.5`} stroke="#3A3C41" strokeWidth={2} />
      ))}
      <path d="M -12 19.4 L 76 19.4" stroke="#55585F" strokeWidth={1.4} opacity={0.8} />
      <rect x={80} y={17} width={11} height={25} rx={4} fill={STEEL} stroke={INK} strokeWidth={W} />
      <path d="M 82.6 20 L 82.6 39" stroke={STEEL_HI} strokeWidth={1.6} />
      {/* brake lever (pivots on the perch): blade with a bevel, adjuster wheel, ball end */}
      <g transform={`translate(${px} ${py}) rotate(${ang.toFixed(2)})`}>
        <path d="M -6 -6.5 L 14 -8 C 44 -12.5 78 -10.5 110 -7.4 a 7.4 7.4 0 1 1 0 13.2 C 78 1.6 44 0.8 14 4.4 L -6 6.5 Z" fill={leverCol} stroke={INK} strokeWidth={W} />
        <path d="M 16 -5 C 46 -9.4 78 -7.6 108 -4.6" stroke="#FFFFFF" strokeWidth={1.8} opacity={0.75} fill="none" />
        <path d="M 16 2.4 C 46 -0.8 78 -0.2 106 2.6" stroke={STEEL_SH} strokeWidth={1.6} opacity={0.8} fill="none" />
        <circle cx={114} cy={-0.8} r={3} fill={STEEL_HI} opacity={0.7} />
        <rect x={7} y={-10.5} width={9} height={17} rx={2.5} fill="#3A3D43" stroke={INK} strokeWidth={1.4} />
        <path d="M 9.4 -7 L 13.6 -7 M 9.4 -2 L 13.6 -2 M 9.4 3 L 13.6 3" stroke="#8C9095" strokeWidth={1.1} />
        <circle r={4.4} fill="#4A4D54" stroke={INK} strokeWidth={1.8} /><circle r={1.5} fill={STEEL_HI} />
      </g>
      {/* forearm in the jacket sleeve: seam and cuff closure */}
      <path d="M 2 70 L 64 68 L 88 130 L 14 130 Z" fill={sleeve} stroke={INK} strokeWidth={W} />
      <path d="M 48 70 L 70 130" stroke={sleeveHi} strokeWidth={1.4} strokeDasharray="4 3" opacity={0.7} />
      <path d="M 5 74 L 17 128" stroke={sleeveHi} strokeWidth={2} opacity={0.55} />
      {/* gauntlet cuff: flared, piped edge, wrist strap with a buckle */}
      <path d="M 0 50 L 60 48 C 64.6 56 67.4 64 68.4 72.6 L -2.4 76.6 C -2.4 67 -1.4 58 0 50 Z" fill={glove} stroke={INK} strokeWidth={W} />
      <path d="M 44 49 L 60 48 C 64.6 56 67.4 64 68.4 72.6 L 50 73.6 C 49.6 64 47.6 56 44 49 Z" fill={gloveSh} opacity={0.7} />
      <path d="M -0.6 72.4 L 66.6 68.6" stroke={seam} strokeWidth={1.4} strokeDasharray="3 2.4" opacity={0.75} />
      <path d="M 1 54 L 7 73" stroke={gloveHi} strokeWidth={2} opacity={0.7} />
      <path d="M -1.4 58.4 L 63 55.4 L 64.6 63.4 L -1.8 66.6 Z" fill={mixHex(glove, '#000000', 0.22)} stroke={INK} strokeWidth={D} />
      <path d="M 0 59.8 L 62 56.8" stroke={gloveHi} strokeWidth={1} opacity={0.6} />
      <rect x={34} y={55.2} width={13} height={10} rx={2} fill={STEEL} stroke={INK} strokeWidth={1.3} transform="rotate(-2.6 40 60)" />
      <path d="M 37 57.6 L 44 57.3" stroke="#FFFFFF" strokeWidth={1.2} opacity={0.85} />
      {look.id === 'captain' && <rect x={8} y={57.8} width={13} height={7} rx={2} fill={E.bad} stroke={INK} strokeWidth={1.2} transform="rotate(-2.6 14 61)" />}
      {/* thumb wrapped under the grip: two joints, crease, lit edge */}
      <path d="M 6 46 C -3 48 -12 44 -16 35" stroke={INK} strokeWidth={18.4} fill="none" />
      <path d="M 6 46 C -3 48 -12 44 -16 35" stroke={glove} strokeWidth={13.6} fill="none" />
      <path d="M 2 41.6 C -4 42 -9 39.6 -12 34" stroke={gloveHi} strokeWidth={1.6} fill="none" opacity={0.7} />
      <path d="M -9.6 46 L -4 38.6" stroke={INK} strokeWidth={1.2} opacity={0.65} />
      <path d="M -20.6 39 L -12 32.6" stroke={armour} strokeWidth={5} opacity={0.9} />
      {/* back of the hand: tapers to the wrist, shadow on the outer edge, stretch panel and seams */}
      <path d="M -4 22 C -5 13 3 10 12 10 L 52 10 C 61 10 65 15 64.4 24 C 64 34 62.4 42 60.4 48 C 59 53 54 55 49 55 L 12 56 C 5 56 1 53 0 47 C -2 38 -3.6 30 -4 22 Z" fill={glove} stroke={INK} strokeWidth={W} />
      <path d="M 52 24 C 58 26 62 25 64.2 27 C 63.6 35 62.2 42 60.4 48 C 59 53 54 55 49 55 L 30 55.6 C 44 50 51 40 52 24 Z" fill={gloveSh} opacity={0.75} />
      <path d="M 10 34 C 22 31 38 31 50 34 L 48.6 44 C 37 41.6 23 41.6 11.4 44.4 Z" fill={mixHex(glove, '#000000', 0.2)} stroke={INK} strokeWidth={1.1} />
      {[18, 26, 34, 42].map((x) => <path key={x} d={`M ${x} 33.4 L ${x - 0.4} 42.6`} stroke={seam} strokeWidth={1} opacity={0.55} />)}
      <path d="M 4 50.4 C 20 47.4 40 47 57 49.6" stroke={seam} strokeWidth={1.4} strokeDasharray="3 2.4" opacity={0.75} fill="none" />
      <path d="M -1.6 24 C -1 32 0.6 40 2.4 47" stroke={gloveHi} strokeWidth={2} opacity={0.75} fill="none" />
      {/* fingers: wrapped on the grip → reaching over the lever → pulling it in. Two joints each, armour pad, tip seam */}
      {fingers.map((fg, i) => {
        const kx = fg.x + 4;
        const tip = lerp(3, leverY(kx) - fg.over, reach);
        const tx = kx - 1.5 * reach;
        const my = lerp(15, tip, 0.52);
        const mx = lerp(kx, tx, 0.52);
        const long = 15 - tip > 16;
        return (
          <g key={i}>
            <path d={tube([kx, 16], [mx, my], fg.w, fg.w * 0.96)} fill={glove} stroke={INK} strokeWidth={W} />
            <path d={tube([mx, my], [tx, tip], fg.w * 0.95, fg.w * 0.8)} fill={glove} stroke={INK} strokeWidth={W} />
            <path d={`M ${kx} 15 L ${mx} ${my}`} stroke={glove} strokeWidth={fg.w - 3} />
            <path d={`M ${kx - fg.w * 0.3} 13 L ${tx - fg.w * 0.24} ${tip + 1}`} stroke={gloveHi} strokeWidth={1.8} opacity={0.75} />
            <path d={`M ${kx + fg.w * 0.34} 13 L ${tx + fg.w * 0.27} ${tip + 2}`} stroke={gloveSh} strokeWidth={2.4} opacity={0.6} />
            {long ? (
              <g>
                <rect x={lerp(kx, mx, 0.5) - fg.w * 0.3} y={lerp(15, my, 0.5) - (15 - my) * 0.3} width={fg.w * 0.6} height={(15 - my) * 0.6} rx={2.4} fill={armour} stroke={INK} strokeWidth={1.1} />
                <path d={`M ${lerp(kx, mx, 0.5) - fg.w * 0.18} ${lerp(15, my, 0.5) - (15 - my) * 0.2} l ${fg.w * 0.36} 0`} stroke={armourHi} strokeWidth={1.1} />
                <path d={`M ${mx - fg.w * 0.34} ${my + 0.6} Q ${mx} ${my - 1.8} ${mx + fg.w * 0.34} ${my + 0.6}`} stroke={INK} strokeWidth={1.2} fill="none" opacity={0.75} />
              </g>
            ) : null}
            <path d={`M ${tx - fg.w * 0.26} ${tip + 2.6} Q ${tx} ${tip + 0.4} ${tx + fg.w * 0.26} ${tip + 2.6}`} stroke={seam} strokeWidth={1.1} fill="none" opacity={0.7} />
          </g>
        );
      })}
      {/* moulded knuckle shell over the finger roots: four bumps, lit top edge, shadow lip, vent slots */}
      <path d="M 3 26 C 1.6 17 6 12 13 12.6 C 16 9 24 9 27.6 12.4 C 31 9 40 9 43.6 12.4 C 47 9.6 54.4 10 57.4 13.4 C 62.4 15.6 63.4 21 61 26 C 46 21.6 20 21.6 3 26 Z" fill={armour} stroke={INK} strokeWidth={1.8} />
      <path d="M 5 24.6 C 22 20.4 44 20.4 59.6 24.6 L 61 26 C 46 21.6 20 21.6 3 26 Z" fill={armourSh} opacity={0.85} />
      <path d="M 7 16 C 9 13.6 12 13 15 14 M 19 12.6 C 22 11 25 11.2 27 13 M 34 12.4 C 37 11 40.6 11.2 42.6 13 M 49 12.8 C 52 11.8 55 12.4 57 14.4" stroke={armourHi} strokeWidth={1.5} fill="none" />
      <path d="M 14 17.4 L 14 20 M 30 16.4 L 30 19 M 46 16.4 L 46 19" stroke={INK} strokeWidth={2} opacity={0.7} />
    </g>
  );
};

/** Right boot on the footpeg from the bike's right side; the rear brake pedal sits under the toe.
 *  reach 0..1: toe comes down to rest on the pedal. press 0..1: toe pushes the pedal down. */
export const PedalArt: React.FC<{look: RiderLook; reach: number; press: number}> = ({look, reach, press}) => {
  const boot = mixHex(look.boots.base, '#3A3C41', 0.16);
  const bootHi = mixHex(boot, '#FFFFFF', 0.3);
  const bootSh = mixHex(boot, '#000000', 0.42);
  const plate = mixHex(look.boots.accent, '#FFFFFF', 0.12);
  const plateHi = mixHex(plate, '#FFFFFF', 0.4);
  const plateSh = mixHex(plate, '#000000', 0.4);
  const pants = mixHex(look.pants, '#4A4C52', 0.18);
  const pantsHi = mixHex(pants, '#FFFFFF', 0.24);
  const pantsSh = mixHex(pants, '#000000', 0.35);
  const pegX = -8;
  const pegY = 22;
  const footDeg = lerp(-7, 0, reach) + 7 * press;
  const toeDrop = Math.max(0, 66 * Math.sin((footDeg * Math.PI) / 180));
  const pedalDeg = (Math.asin(Math.min(0.5, toeDrop / 112)) * 180) / Math.PI;
  const buckle = (x: number, y: number) => (
    <g>
      <rect x={x} y={y} width={15} height={10} rx={2} fill={STEEL} stroke={INK} strokeWidth={1.2} />
      <path d={`M ${x + 2.4} ${y + 2.6} l 10 0`} stroke="#FFFFFF" strokeWidth={1.3} opacity={0.9} />
      <path d={`M ${x + 4} ${y + 5} v 3 M ${x + 7.5} ${y + 5} v 3 M ${x + 11} ${y + 5} v 3`} stroke={STEEL_SH} strokeWidth={1.2} />
    </g>
  );
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* engine case + frame behind (quiet) */}
      <path d="M -130 -130 L 60 -130 C 70 -80 40 -30 -10 -22 L -130 -8 Z" fill="#CFC9BC" />
      <circle cx={-44} cy={-58} r={46} fill="#C3BDB0" />
      <circle cx={-44} cy={-58} r={30} fill="none" stroke="#B3AD9F" strokeWidth={4} />
      <path d="M 30 -130 L 112 60" stroke="#C3BDB0" strokeWidth={16} />
      {/* exhaust low behind */}
      <path d="M -130 62 L 130 50" stroke={INK} strokeWidth={25} />
      <path d="M -130 62 L 130 50" stroke={STEEL_SH} strokeWidth={20} />
      <path d="M -130 56 L 130 44" stroke="#D9DDE2" strokeWidth={3} opacity={0.7} />
      {/* brake pedal: pivot behind/below the peg, ribbed pad under the toe */}
      <g transform={`translate(-58 40) rotate(${pedalDeg.toFixed(2)})`}>
        <path d="M 0 0 C 30 6 70 2 104 -8" stroke={INK} strokeWidth={13} fill="none" />
        <path d="M 0 0 C 30 6 70 2 104 -8" stroke={STEEL} strokeWidth={8.4} fill="none" />
        <path d="M 4 -1.6 C 32 3.6 70 0 102 -9.6" stroke={STEEL_HI} strokeWidth={1.6} fill="none" opacity={0.9} />
        <rect x={98} y={-16} width={30} height={12} rx={3.5} fill="#34373C" stroke={INK} strokeWidth={W} />
        {[104, 111, 118].map((x) => (
          <path key={x} d={`M ${x} -14 L ${x} -6`} stroke="#6A6E76" strokeWidth={2} />
        ))}
        <circle r={7} fill="#4A4D54" stroke={INK} strokeWidth={W} /><circle r={2.4} fill={STEEL_HI} />
      </g>
      {/* footpeg with a serrated top */}
      <rect x={pegX - 15} y={pegY} width={30} height={12} rx={4} fill={RUBBER} stroke={INK} strokeWidth={W} />
      <path d={`M ${pegX - 10} ${pegY + 4} h 20 M ${pegX - 10} ${pegY + 8} h 20`} stroke="#3C3E43" strokeWidth={1.6} strokeDasharray="2.4 2.4" />
      {/* shin: trouser leg with its side seam and folds, tucked into the boot */}
      <g transform={`rotate(${(footDeg * 0.25).toFixed(2)} -40 -26)`}>
        <path d="M -80 -140 L -8 -140 L -8 -90 L -77 -90 Z" fill={pants} stroke={INK} strokeWidth={W} />
        <path d="M -80 -140 L -62 -140 L -60 -90 L -77 -90 Z" fill={pantsSh} opacity={0.7} />
        <path d="M -42 -140 L -40 -98" stroke={pantsHi} strokeWidth={1.4} strokeDasharray="4 3" opacity={0.8} />
        <path d="M -12 -138 L -12 -100" stroke={pantsHi} strokeWidth={2} opacity={0.6} />
        <path d="M -70 -108 C -56 -102 -36 -102 -14 -110 M -66 -120 C -54 -116 -40 -116 -30 -119" stroke={INK} strokeWidth={1.2} fill="none" opacity={0.55} />
        {/* boot shaft: wider at the calf, padded collar, shin plate, stretch panel at the back, two ratchet straps */}
        <path d="M -79 -96 L -5 -96 C -4 -74 -5 -52 -7 -32 C -8 -22 -15 -16 -25 -16 L -57 -16 C -67 -16 -72 -22 -73 -32 C -75 -52 -78 -74 -79 -96 Z" fill={boot} stroke={INK} strokeWidth={W} />
        <path d="M -79 -96 L -62 -96 C -61 -72 -59 -46 -56 -16 L -57 -16 C -67 -16 -72 -22 -73 -32 C -75 -52 -78 -74 -79 -96 Z" fill={bootSh} opacity={0.75} />
        {[-84, -76, -68, -60].map((y) => <path key={y} d={`M -76.6 ${y} L -64 ${y + 1.6}`} stroke={INK} strokeWidth={1.1} opacity={0.6} />)}
        <path d="M -30 -88 L -7.4 -88 C -6.6 -70 -7.6 -52 -9.4 -36 L -26 -34 C -31 -52 -32 -70 -30 -88 Z" fill={plate} stroke={INK} strokeWidth={D} />
        <path d="M -11 -85 C -10.4 -70 -11.2 -54 -12.6 -39" stroke={plateHi} strokeWidth={1.8} fill="none" />
        <path d="M -28.4 -84 C -29.6 -68 -28.6 -52 -25 -36.6" stroke={plateSh} strokeWidth={2.4} fill="none" opacity={0.8} />
        <path d="M -22 -80 L -16 -80 M -22 -75 L -16 -75" stroke={INK} strokeWidth={2} opacity={0.7} />
        <path d="M -81 -100 L -3 -100 C -1 -96 -1 -92 -3 -88 L -81 -88 C -83 -92 -83 -96 -81 -100 Z" fill={mixHex(boot, '#FFFFFF', 0.1)} stroke={INK} strokeWidth={1.8} />
        <path d="M -78 -97.4 L -6 -97.4" stroke={bootHi} strokeWidth={1.5} opacity={0.7} />
        <path d="M -78 -91 L -6 -91" stroke={bootHi} strokeWidth={1} strokeDasharray="3 2.4" opacity={0.55} />
        <path d="M -77.4 -73 L -24 -73 L -24 -62.6 L -76.4 -62.6 Z" fill={mixHex(plate, '#000000', 0.2)} stroke={INK} strokeWidth={D} />
        <path d="M -74.6 -49 L -22 -49 L -22 -38.6 L -73.6 -38.6 Z" fill={mixHex(plate, '#000000', 0.2)} stroke={INK} strokeWidth={D} />
        <path d="M -76 -71 L -40 -71 M -73 -47 L -38 -47" stroke={plateHi} strokeWidth={1.1} opacity={0.7} />
        {buckle(-36, -72.8)}
        {buckle(-34, -48.8)}
      </g>
      {/* foot: pivots on the peg. Heel cup, ankle disc and fold, instep strap, toe box with its seam, welted sole with a heel */}
      <g transform={`rotate(${footDeg.toFixed(2)} ${pegX} ${pegY})`}>
        <path d="M -70 14 C -75 -4 -72 -24 -64 -36 L -10 -38 C -4 -26 14 -16 34 -11 C 52 -8 68 -4 73 6 C 74 9 74 12 73 14 Z" fill={boot} stroke={INK} strokeWidth={W} />
        <path d="M -68 4 L 72 4 L 73 14 L -70 14 Z" fill={bootSh} opacity={0.6} />
        <path d="M -70 14 C -75 -4 -72 -22 -65.4 -34 L -47 -31 C -52 -16 -52 0 -48 14 Z" fill={plate} stroke={INK} strokeWidth={D} />
        <path d="M -62 -26 C -65.6 -14 -66 -2 -64 9" stroke={plateHi} strokeWidth={1.6} fill="none" opacity={0.85} />
        <path d="M 38 -10 C 54 -7.4 68 -3.6 73 6 C 74 9 74 12 73 14 L 34 14 C 32 6 33.4 -2.6 38 -10 Z" fill={plate} stroke={INK} strokeWidth={D} />
        <path d="M 42 -5.6 C 54 -3.6 64 -0.4 69 5.6" stroke={plateHi} strokeWidth={1.8} fill="none" />
        <path d="M 33.4 -8 C 28.6 -1 28 7 30 13" stroke={bootHi} strokeWidth={1.1} strokeDasharray="3 2.4" fill="none" opacity={0.6} />
        <path d="M -8 -32 C 4 -20 22 -12.6 36 -9" stroke={bootHi} strokeWidth={2} opacity={0.7} fill="none" />
        {[0, 1, 2].map((i) => <path key={i} d={`M ${-22 + i * 9} ${-30 + i * 4.4} C ${-16 + i * 9} ${-24 + i * 4} ${-14 + i * 9} ${-16 + i * 3} ${-18 + i * 9} ${-9 + i * 2}`} stroke={INK} strokeWidth={1.3} fill="none" opacity={0.65} />)}
        <circle cx={-40} cy={-24} r={9.4} fill={plate} stroke={INK} strokeWidth={D} />
        <circle cx={-40} cy={-24} r={4} fill={mixHex(plate, '#000000', 0.35)} stroke={INK} strokeWidth={1} />
        <path d="M -46 -29 A 8 8 0 0 1 -35.4 -30.4" stroke={plateHi} strokeWidth={1.5} fill="none" />
        <path d="M -52 -12.6 L 6 -5 L 4.6 5 L -53 -2.6 Z" fill={mixHex(plate, '#000000', 0.2)} stroke={INK} strokeWidth={D} />
        <path d="M -50 -10.4 L 4 -3.2" stroke={plateHi} strokeWidth={1.1} opacity={0.7} />
        <g transform="rotate(7.5 -12 -4)">{buckle(-20, -9)}</g>
        {/* welt + outsole + heel block, tread lugs */}
        <path d="M -71 11.6 L 73.6 11.6" stroke={bootHi} strokeWidth={1.2} strokeDasharray="3 2.4" opacity={0.6} />
        <path d="M -73 13 L 74.4 13 C 75 17 73.6 20.4 71 21.4 C 46 24 4 24 -31 23 L -35 31.4 L -71 31.4 C -73.6 26 -74 19 -73 13 Z" fill="#0E0E10" stroke={INK} strokeWidth={2.2} />
        <path d="M -70 16.4 L 71 16.4" stroke="#3A3C41" strokeWidth={1.4} />
        {[-64, -55, -46].map((x) => <path key={x} d={`M ${x} 26 v 5`} stroke="#3A3C41" strokeWidth={2.2} />)}
        {[-22, -10, 2, 14, 26, 38, 50, 62].map((x) => <path key={x} d={`M ${x} 19.4 v 3.6`} stroke="#3A3C41" strokeWidth={2.2} />)}
      </g>
    </g>
  );
};
