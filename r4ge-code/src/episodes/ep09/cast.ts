import * as L from '../../components/characters/looks';
import type {RiderLook} from '../../components/characters/looks';
import type {BikeVariant} from '../../components/moto';
import type {Sender} from '../ep08/chat';

/** Ep09 cast. Priya is the one new rider; until her look is in `looks.ts` the build falls back to an existing one. */
const look = (k: string, fallback: RiderLook) => ((L as unknown as Record<string, RiderLook>)[k] ?? fallback);
export const PRIYA = look('PRIYA', L.PENDING);
export type Who9 = 'CAPTAIN' | 'PRIYA' | 'CHAPRII' | 'CREATOR' | 'LATIF' | 'PLAN';
export const LOOK9: Record<Who9, RiderLook> = {CAPTAIN: L.CAPTAIN, PRIYA, CHAPRII: L.CHAPRII, CREATOR: L.CREATOR, LATIF: L.LATIF, PLAN: L.PLAN};
/** Her R15's paint: the client chooses between the two liveries from the design sheet. */
export const PRIYA_LIVERY: string | undefined = 'greypink';
export const BIKE9: Record<Who9, {variant: BikeVariant; livery?: string}> = {
  CAPTAIN: {variant: 'ronin'}, PRIYA: {variant: 'r15', livery: PRIYA_LIVERY}, CHAPRII: {variant: 'r15'},
  CREATOR: {variant: 'himalayan', livery: 'hanle-black'}, LATIF: {variant: 'cb350rs'}, PLAN: {variant: 'classic', livery: 'halcyon-green'},
};
/** Riding order (client's series order: leader first, sweep last). */
export const ORDER: Who9[] = ['CAPTAIN', 'PRIYA', 'CHAPRII', 'CREATOR', 'LATIF', 'PLAN'];

export const S = {
  CAP: {name: 'CAPTAIN', color: '#FF3B2A', look: L.CAPTAIN, me: true},
  R15: {name: 'BLACK R15', color: '#4C8DFF', look: L.CHAPRII},
  LATIF: {name: 'CB350RS', color: '#FFD23A', look: L.LATIF},
  CREATOR: {name: 'HIMALAYAN', color: '#E8D9B8', look: L.CREATOR},
  A: {name: 'DUKE 390', color: '#FF8A2A'},
  B: {name: 'INTERCEPTOR', color: '#5AB6FF'},
  C: {name: 'DOMINAR', color: '#B07CFF'},
  D: {name: 'XPULSE', color: '#FFD23A'},
  E: {name: 'METEOR', color: '#49D6C3'},
} satisfies Record<string, Sender>;
