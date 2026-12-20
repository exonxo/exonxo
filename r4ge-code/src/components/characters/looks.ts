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
 *  all-black jacket (v2) + small R4GE chest patch (wordmark artwork). Helmet NEVER comes off. */
export const CAPTAIN: RiderLook = {
  id: 'captain',
  name: 'Captain',
  helmet: {style: 'street', base: '#E3231F', gradientId: 'helmet-red', accent: '#0D0D0D', visor: 'dark'},
  // v2 (client): jacket is fully black. Panels are a slightly lifted black so the cut still reads.
  jacket: {base: '#141415', panel: '#232326', trim: '#2C2C30', patch: 'R4GE'},
  pants: '#19191B',
  boots: {base: '#0D0D0D', accent: '#333336'},
  gloves: {base: '#121213', knuckle: '#2E2E32'},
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

/** Crew rider on the Himalayan-style ADV: grey peaked ADV helmet, olive jacket with hi-vis yellow panels. */
export const RIDER_ADV: RiderLook = {
  id: 'adv',
  name: 'Group rider (ADV)',
  helmet: {style: 'adventure', base: '#8C9096', accent: '#2A2A2A', visor: 'clear-smoke'},
  jacket: {base: '#4E5A47', panel: COLORS.hiVis, trim: '#2E352A'},
  pants: '#2B2B2B',
  boots: {base: '#3A332B', accent: '#1A1A1A'},
  gloves: {base: '#2A2A2A', knuckle: '#4E5A47'},
};

/** Crew rider on the KTM-390-Adventure-style ADV: white helmet, charcoal jacket with hi-vis panels. */
export const RIDER_TOUR: RiderLook = {
  id: 'tour',
  name: 'Group rider (Tourer)',
  helmet: {style: 'street', base: '#ECECEC', accent: '#3A3A3A', visor: 'dark'},
  jacket: {base: '#3B3F45', panel: COLORS.hiVis, trim: '#24272B'},
  pants: '#1F2124',
  boots: {base: '#141414', accent: '#3A3A3A'},
  gloves: {base: '#1E1E1E', knuckle: '#3B3F45'},
};

/** Crew rider on the Royal-Enfield-Classic/Meteor-style cruiser: matte olive-green helmet, brown leather-look riding jacket. */
export const RIDER_CLASSIC: RiderLook = {
  id: 'classic',
  name: 'Crew rider (Classic)',
  helmet: {style: 'street', base: '#4F5B3E', accent: '#2A2F22', visor: 'clear-smoke'},
  jacket: {base: '#6B4A33', panel: '#4A3324', trim: '#2E2119'},
  pants: '#2A2C33',
  boots: {base: '#3B2A1E', accent: '#1A1410'},
  gloves: {base: '#3B2A1E', knuckle: '#1A1410'},
};

/** Crew rider on the Hero-Xtreme-125R-style commuter-sport: red helmet with white graphics, grey textile jacket with red accents. */
export const RIDER_XTREME: RiderLook = {
  id: 'xtreme',
  name: 'Crew rider (Xtreme 125)',
  helmet: {style: 'street', base: '#F2F2F2', accent: '#C8102E', stripe: '#C8102E', visor: 'dark'},
  jacket: {base: '#5C6168', panel: '#C8102E', trim: '#33363B'},
  pants: '#1E2024',
  boots: {base: '#161616', accent: '#C8102E'},
  gloves: {base: '#1A1A1A', knuckle: '#5C6168'},
};

/** Crew rider on the Triumph-Speed-400-style roadster: matte grey helmet, navy jacket with white piping. */
export const RIDER_SPEED: RiderLook = {
  id: 'speed',
  name: 'Crew rider (Speed 400)',
  helmet: {style: 'street', base: '#6E737A', accent: '#1C1E22', visor: 'dark'},
  jacket: {base: '#1F2B45', panel: '#E9E9E9', trim: '#141C2E'},
  pants: '#202226',
  boots: {base: '#121212', accent: '#3A3A3A'},
  gloves: {base: '#151515', knuckle: '#1F2B45'},
};

export const LOOKS = {CAPTAIN, BRO, RIDER_ADV, RIDER_TOUR, RIDER_CLASSIC, RIDER_XTREME, RIDER_SPEED};
