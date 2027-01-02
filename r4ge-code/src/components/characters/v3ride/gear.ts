import {RiderLook} from '../looks';

/**
 * Per-person riding gear (ART-V3 character bible → drawing switches). Colours always come from the look;
 * this only picks the CUT of each garment so no two riders share a body.
 */
export type JacketCut = 'fitted' | 'boxy' | 'adv' | 'hoodie' | 'race' | 'loose' | 'plain' | 'sport' | 'ridetop';
export type BootType = 'touring' | 'laced' | 'adv' | 'shoe' | 'race' | 'mx' | 'pull' | 'tall';
export type PantsType = 'textile' | 'leather' | 'cargo' | 'jeans' | 'race' | 'mx' | 'denim' | 'print';
export type GloveType = 'gauntlet' | 'short';

export type Gear = {
  cut: JacketCut;
  boot: BootType;
  pants: PantsType;
  glove: GloveType;
  /** torso outline: chest depth, waist depth (front), back depth, extra hem length (cm) */
  chest: number;
  waist: number;
  back: number;
  hem: number;
};

const GEAR: Record<string, Gear> = {
  // fitted, sculpted armour, waist belt: a clean V
  captain: {cut: 'fitted', boot: 'touring', pants: 'textile', glove: 'gauntlet', chest: 1.12, waist: 0.84, back: 1.0, hem: 0},
  // boxy leather, quilted shoulders, belly over the belt
  plan: {cut: 'boxy', boot: 'laced', pants: 'leather', glove: 'gauntlet', chest: 1.04, waist: 1.06, back: 1.06, hem: 1},
  // long ADV jacket on a thin frame
  creator: {cut: 'adv', boot: 'adv', pants: 'cargo', glove: 'gauntlet', chest: 0.9, waist: 0.86, back: 0.9, hem: 5},
  // half-zipped over a hoodie, shapeless
  latif: {cut: 'hoodie', boot: 'shoe', pants: 'jeans', glove: 'short', chest: 0.9, waist: 1.02, back: 1.08, hem: 2},
  // tight race jacket with a back hump
  chaprii: {cut: 'race', boot: 'race', pants: 'race', glove: 'gauntlet', chest: 0.92, waist: 0.8, back: 0.9, hem: -1},
  // worn, patched, loose
  nomad: {cut: 'loose', boot: 'mx', pants: 'mx', glove: 'short', chest: 1.1, waist: 1.12, back: 1.12, hem: 3},
  // Newbie: plain short hooded textile on a slim frame, ordinary jeans, pull-on boots
  hunter: {cut: 'plain', boot: 'pull', pants: 'denim', glove: 'short', chest: 0.92, waist: 0.88, back: 0.94, hem: 0},
  // Ep08. Canceller: the tallest rider, broad shoulders over a trim waist, in a touring jacket
  canceller: {cut: 'adv', boot: 'adv', pants: 'cargo', glove: 'gauntlet', chest: 1.1, waist: 0.94, back: 1.04, hem: 2},
  // Scientist: fitted and exact
  scientist: {cut: 'fitted', boot: 'adv', pants: 'textile', glove: 'gauntlet', chest: 0.96, waist: 0.86, back: 0.94, hem: 0},
  // Pending: short sport jacket
  pending: {cut: 'sport', boot: 'race', pants: 'race', glove: 'short', chest: 1.04, waist: 0.84, back: 0.96, hem: -1},
  // merch promo: the vendor, tall and lean in fitted black armour
  clatic: {cut: 'fitted', boot: 'race', pants: 'textile', glove: 'gauntlet', chest: 1.04, waist: 0.86, back: 0.98, hem: 0},
  // Ep09 Priya: relaxed riding hoodie, printed trousers, tall touring boots (drawn by Ep09PriyaSide / Ep09PriyaRear)
  priya: {cut: 'ridetop', boot: 'tall', pants: 'print', glove: 'short', chest: 0.98, waist: 0.96, back: 0.98, hem: 1},
};

export const gearOf = (look: RiderLook): Gear => GEAR[look.id] ?? {cut: 'fitted', boot: 'touring', pants: 'textile', glove: 'gauntlet', chest: 1, waist: 1, back: 1, hem: 0};
