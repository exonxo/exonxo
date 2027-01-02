import * as L from '../../components/characters/looks';
import type {RiderLook} from '../../components/characters/looks';
import {BIKE, type BikeVariant} from '../../components/moto';
import type {Sender} from './chat';

/** Ep08 cast. The three recurring riders introduced here are identified by helmet picture and bike nickname, never by a name. */
const look = (k: string, fallback: RiderLook) => ((L as unknown as Record<string, RiderLook>)[k] ?? fallback);
export const CANCELLER = look('CANCELLER', L.NOMAD);
export const SCIENTIST = look('SCIENTIST', L.CREATOR);
export const PENDING = look('PENDING', L.CHAPRII);
const bike = (k: string, fallback: BikeVariant) => ((BIKE as Record<string, unknown>)[k] ? (k as BikeVariant) : fallback);
export const NEW_BIKE: Record<'CANCELLER' | 'SCIENTIST' | 'PENDING', BikeVariant> = {CANCELLER: bike('scrambler400x', 'himalayan'), SCIENTIST: bike('guerrilla450', 'hunter350'), PENDING: bike('rtr310', 'r15')};

export const S = {
  CAP: {name: 'CAPTAIN', color: '#FF3B2A', look: L.CAPTAIN, me: true},
  CANC: {name: 'WHITE SCRAMBLER', color: '#F4EFE6', look: CANCELLER},
  SCI: {name: 'BROWN GUERRILLA', color: '#D39A62', look: SCIENTIST},
  PEND: {name: 'APACHE 310', color: '#8CFF3F', look: PENDING},
  LATIF: {name: 'CB350RS', color: '#FFD23A', look: L.LATIF},
  PLAN: {name: 'CLASSIC 350', color: '#5FC08A', look: L.PLAN},
  A: {name: 'DUKE 390', color: '#FF8A2A'},
  B: {name: 'INTERCEPTOR', color: '#5AB6FF'},
  C: {name: 'DOMINAR', color: '#B07CFF'},
  D: {name: 'XPULSE', color: '#FFD23A'},
  E: {name: 'METEOR', color: '#49D6C3'},
  F: {name: 'PULSAR NS', color: '#FF6FA8'},
} satisfies Record<string, Sender>;
