import law from '../../../../../research/ep12/intercom-law.json';
import {CLASS, type ClassKey} from '../classes';
import {stateIdOf, type StateFills, type StateId} from './IndiaMap';

/** The three map layers of Ep12, straight from the research file (36 rows), so that the map can never say something else. */
export type Layer = 'intercom_while_riding' | 'earphones_while_riding' | 'any_mobile_phone_use';
export const classesOf = (layer: Layer): Record<StateId, ClassKey> =>
  Object.fromEntries(law.jurisdictions.map((j) => [stateIdOf(j.jurisdiction), j[layer].toLowerCase() as ClassKey])) as Record<StateId, ClassKey>;
/** The same as colours for <IndiaMap fills>. */
export const fillsOf = (layer: Layer): StateFills => Object.fromEntries(Object.entries(classesOf(layer)).map(([id, c]) => [id, CLASS[c].color]));
