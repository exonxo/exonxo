import {CAPTAIN, CHAPRII, PLAN, type RiderLook} from '../../../components/characters/looks';

/** Ep12: the three riders wear a helmet intercom (they talk to each other on the ride). The drawing is the accessory 'intercom' of the V3 helmets. */
const withUnit = (l: RiderLook, on = false): RiderLook => ({...l, traits: l.traits && {...l.traits, accessories: [...l.traits.accessories, on ? 'intercom-on' : 'intercom']}});
/** R15 Guy: his unit is the subject of the episode, its small light is green while it plays music. */
export const R15_GUY = withUnit(CHAPRII, true);
export const R15_GUY_OFF = withUnit(CHAPRII);
export const CAP = withUnit(CAPTAIN);
export const CLASSIC_GUY = withUnit(PLAN);
