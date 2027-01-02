import {RiderLook} from '../looks';

/**
 * What each V3 rider actually wears: the CUT of the gear, not its colours (colours stay in looks.ts).
 * Body detail must differ per person, not only the accessories (client note).
 */
export type Kit = {
  /** race = fitted textile with sculpted armour; leather = boxy, quilted; adv = long, cargo pockets;
   *  open = half-zipped over a hoodie; tight = short race jacket; worn = loose, faded textile;
   *  plain = short hooded textile, thin piping, reflective strips; sport = short street-sport jacket, chevron chest
 *  panel, shoulder sliders, piping in the panel colour. pants denim = ordinary jeans, nothing worn outside.
 *  Ep09 (drawn by v3/Ep09Priya): ridetop = relaxed zip-front riding hoodie with armour inside, print = printed
 *  riding trousers (look.pantsPattern), tall = touring boot to just under the knee */
  jacket: 'race' | 'leather' | 'adv' | 'open' | 'tight' | 'worn' | 'plain' | 'sport' | 'ridetop' | 'jersey';
  pants: 'armour' | 'classic' | 'cargo' | 'jeans' | 'race' | 'mx' | 'denim' | 'print';
  boots: 'race' | 'classic' | 'adv' | 'short' | 'mx' | 'pull' | 'tall';
  cuffs: 'gauntlet' | 'short';
  /** hard knuckle protector over the glove */
  knuckles: boolean;
  /** zip / buckle metal */
  metal: string;
  /** how far the jacket hem sits below (+) or above (−) the hip line, cm */
  hem: number;
};

const KITS: Record<string, Kit> = {
  captain: {jacket: 'race', pants: 'armour', boots: 'race', cuffs: 'gauntlet', knuckles: true, metal: '#7C8087', hem: -2.6},
  plan: {jacket: 'leather', pants: 'classic', boots: 'classic', cuffs: 'short', knuckles: false, metal: '#C9A24A', hem: 1.4},
  creator: {jacket: 'adv', pants: 'cargo', boots: 'adv', cuffs: 'short', knuckles: false, metal: '#A9AEB4', hem: 7.5},
  latif: {jacket: 'open', pants: 'jeans', boots: 'short', cuffs: 'short', knuckles: false, metal: '#8E9399', hem: 2.4},
  chaprii: {jacket: 'tight', pants: 'race', boots: 'race', cuffs: 'gauntlet', knuckles: true, metal: '#B9C2D0', hem: -4.4},
  nomad: {jacket: 'worn', pants: 'mx', boots: 'mx', cuffs: 'gauntlet', knuckles: true, metal: '#8A8F96', hem: 3.2},
  hunter: {jacket: 'plain', pants: 'denim', boots: 'pull', cuffs: 'short', knuckles: false, metal: '#AEB4BB', hem: -0.6},
  // Ep08: a tall lean man in a spotless touring jacket; a pressed fitted jacket zipped to the top; a short sport jacket
  canceller: {jacket: 'adv', pants: 'cargo', boots: 'adv', cuffs: 'gauntlet', knuckles: false, metal: '#C9CDD2', hem: 3},
  scientist: {jacket: 'race', pants: 'armour', boots: 'adv', cuffs: 'gauntlet', knuckles: true, metal: '#B9BEC5', hem: -1.6},
  pending: {jacket: 'sport', pants: 'race', boots: 'race', cuffs: 'short', knuckles: true, metal: '#8A8F96', hem: -3.6},
  // Ep09: relaxed zip-front riding hoodie, printed trousers tucked into tall touring boots
  // merch promo: the vendor, fitted black armour
  clatic: {jacket: 'race', pants: 'armour', boots: 'race', cuffs: 'gauntlet', knuckles: true, metal: '#5E6269', hem: -2},
  priya: {jacket: 'ridetop', pants: 'print', boots: 'tall', cuffs: 'short', knuckles: false, metal: '#A4A9B0', hem: 2.2},
};

const DEFAULT: Kit = {jacket: 'race', pants: 'armour', boots: 'race', cuffs: 'gauntlet', knuckles: false, metal: '#8E9399', hem: -2.6};

const baseKit = (look: RiderLook): Kit => KITS[look.id] ?? DEFAULT;
export const kitOf = (look: RiderLook): Kit => (look.outfit === 'jersey' ? {...baseKit(look), jacket: 'jersey', cuffs: 'short', knuckles: false, hem: 4.4} : baseKit(look));

export const hasTrait = (look: RiderLook, k: string) => !!look.traits && (look.traits.accessories.includes(k) || look.traits.detail.includes(k));

/** Extra, fixed colours for V3 body accessories (generic objects; character colours stay in looks.ts). */
export const V3_COLORS = {
  brass: '#C9A24A',
  toolRoll: '#B08A52',
  toolRollStrap: '#5A3A24',
  buff: '#B5562F',
  buffStripe: '#E9C46A',
  lighter: '#C9CDD2',
  dust: '#B99D78',
  mud: '#7A5C3A',
  redTab: '#E3231F',
  denimThread: '#D9A441',
  neonGlow: '#5C9BFF',
  reflective: '#E4E8EC',
  tube: '#6FB6E8',
  oneStrapPack: '#3D4652',
  mic: '#111214',
} as const;
