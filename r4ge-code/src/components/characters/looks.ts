import {COLORS} from '../../brand/tokens';

/**
 * Character "looks" = the single source of truth for how each rider is dressed.
 * Every drawing (side-view seated rider, front-view standing rider, top-down
 * marker, cover art) must read colours from here so characters stay consistent
 * across scenes and episodes. ALL riders wear full gear: full-face helmet,
 * armoured jacket, gloves, riding pants, riding boots.
 */
export type HelmetStyle = 'street' | 'adventure'; // adventure = with peak
export type VisorStyle = 'dark' | 'iridescent' | 'clear-smoke';

export type RiderLook = {
  id: string;
  name: string;
  helmet: {
    style: HelmetStyle;
    base: string; // main shell colour
    gradientId?: string; // optional SvgDefs gradient for the shell
    accent: string; // vents / chin-bar / spoiler / graphic colour
    stripe?: string; // optional centre stripe over the crown
    visor: VisorStyle;
  };
  jacket: {base: string; panel: string; trim: string; patch?: string};
  pants: string;
  boots: {base: string; accent: string};
  gloves: {base: string; knuckle: string};
};

/** CAPTAIN: host. Black TVS-Ronin-style roadster with high-fender mod.
 *  Gloss red full-face helmet (no maker logos), dark smoked visor,
 *  black jacket with red panels + small "R4GE" chest patch. Helmet NEVER comes off. */
export const CAPTAIN: RiderLook = {
  id: 'captain',
  name: 'Captain',
  helmet: {style: 'street', base: '#E3231F', gradientId: 'helmet-red', accent: '#0D0D0D', visor: 'dark'},
  jacket: {base: '#161616', panel: COLORS.red, trim: '#2A2A2A', patch: 'R4GE'},
  pants: '#1C1C1E',
  boots: {base: '#0D0D0D', accent: '#3A3A3A'},
  gloves: {base: '#121212', knuckle: COLORS.red},
};

/** BRO: overconfident but well-geared. Electric-blue faired sportbike (#07).
 *  White helmet with electric-blue graphics + iridescent mirror visor ("main character").
 *  Electric-blue jacket with white shoulder/arm panels. */
export const BRO: RiderLook = {
  id: 'bro',
  name: 'Bro',
  helmet: {style: 'street', base: '#F4F6FA', accent: COLORS.broBlue, stripe: COLORS.broBlue, visor: 'iridescent'},
  jacket: {base: COLORS.broBlue, panel: '#F4F6FA', trim: COLORS.broBlueDark},
  pants: '#15171C',
  boots: {base: '#F4F6FA', accent: COLORS.broBlue},
  gloves: {base: '#F4F6FA', knuckle: COLORS.broBlue},
};

/** Group rider on the adventure bike: grey peaked ADV helmet, olive jacket with hi-vis yellow panels. */
export const RIDER_ADV: RiderLook = {
  id: 'adv',
  name: 'Group rider (ADV)',
  helmet: {style: 'adventure', base: '#8C9096', accent: '#2A2A2A', visor: 'clear-smoke'},
  jacket: {base: '#4E5A47', panel: COLORS.hiVis, trim: '#2E352A'},
  pants: '#2B2B2B',
  boots: {base: '#3A332B', accent: '#1A1A1A'},
  gloves: {base: '#2A2A2A', knuckle: '#4E5A47'},
};

/** Group rider on the tourer: white helmet, charcoal jacket with hi-vis panels. */
export const RIDER_TOUR: RiderLook = {
  id: 'tour',
  name: 'Group rider (Tourer)',
  helmet: {style: 'street', base: '#ECECEC', accent: '#3A3A3A', visor: 'dark'},
  jacket: {base: '#3B3F45', panel: COLORS.hiVis, trim: '#24272B'},
  pants: '#1F2124',
  boots: {base: '#141414', accent: '#3A3A3A'},
  gloves: {base: '#1E1E1E', knuckle: '#3B3F45'},
};

export const LOOKS = {CAPTAIN, BRO, RIDER_ADV, RIDER_TOUR};
