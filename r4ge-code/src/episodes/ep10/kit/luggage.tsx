import React from 'react';
import {MotoRider, suspensionBob, type MotoRiderProps} from '../../../components/moto';
import {INK, LD, LW} from '../../../components/moto/ink';

/**
 * NEWBIE'S LUGGAGE, the same in every shot of Ep10 once he has packed (client: "consistent luggage throughout"):
 * one slate-blue tail bag on the pillion seat and a pair of small soft saddlebags of the same cloth, black straps,
 * a pale reflective band, a red pull tab. No lettering, no badge. Any other view (rear, top) uses these colours and sizes.
 */
export const LUG = {body: '#3D4B5C', shade: '#2A3441', flap: '#465669', strap: '#15171A', buckle: '#8E939A', band: '#D6DBE1', tab: '#D0211C'} as const;
/** Sizes in cm, for views drawn elsewhere: the tail bag is 34 long, 24 high, 30 wide; each saddlebag 32 long, 27 high, 14 thick. */
export const LUG_CM = {tail: {x0: -15, x1: 19, base: -88, top: -112, width: 30}, bag: {x0: -19, x1: 13, top: -80, bottom: -53, thick: 14}} as const;

const S = {stroke: INK, strokeWidth: LW, strokeLinejoin: 'round' as const};
const TailBag: React.FC = () => (
  <g>
    {/* body: a soft box that follows the pillion seat, a little taller at the back */}
    <path d="M-15 -89.4 C-16.6 -96 -16.4 -104 -14.4 -109.6 Q-13 -112.6 -9 -112.4 L14 -110.6 Q18.4 -110 19 -105.6 C19.8 -98 19.6 -91 18.6 -85.4 C8 -87 -6 -88.4 -15 -89.4 Z" fill={LUG.body} {...S} />
    <path d="M-15 -89.4 C-6 -88.4 8 -87 18.6 -85.4 C19 -88 19.2 -90.4 19.3 -92.6 C8 -94.2 -5 -95.4 -15.9 -96.2 C-15.8 -93.6 -15.5 -91.4 -15 -89.4 Z" fill={LUG.shade} opacity={0.75} />
    {/* lid seam, zip, grab handle */}
    <path d="M-15.6 -104.4 C-5 -103.6 8 -102.6 19.1 -101.2" fill="none" stroke={INK} strokeWidth={LD} />
    <path d="M-15.4 -103.2 C-5 -102.4 8 -101.4 19.1 -100" fill="none" stroke={LUG.flap} strokeWidth={0.7} />
    <path d="M-4 -112 C-3.4 -115.6 5.4 -115 6 -111.2" fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" /><path d="M-4 -112 C-3.4 -115.6 5.4 -115 6 -111.2" fill="none" stroke={LUG.strap} strokeWidth={1.1} strokeLinecap="round" />
    {/* two straps down to the frame, with buckles */}
    {[-8.4, 10.6].map((x) => (
      <g key={x}>
        <path d={`M${x} -112 L${x + 0.6} -84.6 L${x + 3.6} -84.2 L${x + 3} -111.8 Z`} fill={LUG.strap} stroke={INK} strokeWidth={LD * 0.8} />
        <rect x={x - 0.3} y={-100} width={4} height={3} rx={0.5} fill={LUG.buckle} stroke={INK} strokeWidth={LD * 0.8} />
      </g>
    ))}
    {/* reflective band on the rear face, red pull tab on the zip */}
    <path d="M-15.9 -99.6 C-16.2 -97.6 -16 -95 -15.6 -92.8" fill="none" stroke={LUG.band} strokeWidth={1.5} strokeLinecap="round" />
    <path d="M16.6 -101.6 l2.6 3 l-2 0.9 z" fill={LUG.tab} stroke={INK} strokeWidth={LD * 0.7} />
    {/* light from above */}
    <path d="M-12.6 -110.6 Q-11.6 -111.4 -9 -111.3 L13.6 -109.5" fill="none" stroke="#7C8CA0" strokeWidth={0.6} strokeLinecap="round" opacity={0.8} />
  </g>
);
const SaddleBag: React.FC = () => (
  <g>
    {/* yoke strap over the seat, under the tail bag */}
    <path d="M-9 -88 L-8 -79 L-4.4 -79 L-5 -87.6 Z M5 -86.8 L5.6 -79 L9.2 -79 L8.8 -86.4 Z" fill={LUG.strap} stroke={INK} strokeWidth={LD * 0.8} />
    <path d="M-19 -77.4 Q-19.4 -80.4 -16 -80.4 L10.4 -79.6 Q13.4 -79.4 13.2 -76.4 L11.6 -57 Q11 -53 7 -53 L-13.6 -53.4 Q-17.6 -53.6 -18 -57.6 Z" fill={LUG.body} {...S} />
    <path d="M-18 -60 L11.8 -59.4 L11.6 -57 Q11 -53 7 -53 L-13.6 -53.4 Q-17.6 -53.6 -18 -57.6 Z" fill={LUG.shade} opacity={0.7} />
    {/* flap with its buckle strap */}
    <path d="M-19 -77.4 Q-19.4 -80.4 -16 -80.4 L10.4 -79.6 Q13.4 -79.4 13.2 -76.4 L12.9 -70.6 C3 -68.6 -9 -68.8 -18.8 -71.2 Z" fill={LUG.flap} stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
    <path d="M-4.4 -80 L-4 -62.4 L-0.6 -62.4 L-1 -79.9 Z" fill={LUG.strap} stroke={INK} strokeWidth={LD * 0.8} />
    <rect x={-4.9} y={-68.6} width={4.6} height={3.2} rx={0.5} fill={LUG.buckle} stroke={INK} strokeWidth={LD * 0.8} />
    <path d="M-15.4 -57.6 L8.6 -57" fill="none" stroke={LUG.band} strokeWidth={1.4} strokeLinecap="round" />
    <path d="M-16.4 -79.5 L10.2 -78.7" fill="none" stroke="#7C8CA0" strokeWidth={0.6} strokeLinecap="round" opacity={0.8} />
  </g>
);

/** The luggage alone, side view, in the Hunter's cm space (rear axle at 0 0, up is negative). Draw it right after the bike, with the bike's bob. */
export const HunterLuggage: React.FC<{tail?: boolean; bags?: boolean; opacity?: number}> = ({tail = true, bags = true, opacity = 1}) => (
  <g opacity={opacity}>{bags ? <SaddleBag /> : null}{tail ? <TailBag /> : null}</g>
);

/**
 * The Hunter with its luggage on: every MotoRider prop passes through (look = null for the parked bike), `luggage={false}`
 * for the scenes before he packs. Do not use `lean` with it (the bags do not pitch with the bike).
 */
export const LoadedHunter: React.FC<Omit<MotoRiderProps, 'variant'> & {luggage?: boolean}> = ({luggage = true, ...p}) => (
  <g>
    <MotoRider variant="hunter350" {...p} />
    {luggage ? <g transform={`translate(0 ${suspensionBob('hunter350', p.frame, p.speed ?? 0).toFixed(3)})`}><HunterLuggage /></g> : null}
  </g>
);
