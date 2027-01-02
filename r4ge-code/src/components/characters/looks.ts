import {COLORS} from '../../brand/tokens';

/**
 * Character "looks" = the single source of truth for how each rider is dressed.
 * Every drawing (side-view seated rider, front-view standing rider, top-down
 * marker, cover art) must read colours from here so characters stay consistent
 * across scenes and episodes. ALL riders wear full gear: full-face helmet,
 * armoured jacket, gloves, riding pants, riding boots.
 */
/** adventure = with peak. Ep08 shells (drawn by v3/HelmetFrontEp08 and v3ride/HelmetSideEp08): retro = round smooth
 *  full-face with a wide flat visor; motocross = open off-road shell, long peak and chin bar, separate goggles;
 *  sport = sharp race full-face with a rear spoiler. Ep09 (v3/Ep09Priya, v3ride/Ep09PriyaSide): fighter = compact
 *  round street full-face with no spoiler, one chin intake, broad angular paint panels (crown and cheek bands). */
export type HelmetStyle = 'street' | 'adventure' | 'retro' | 'motocross' | 'sport' | 'fighter';
export type VisorStyle = 'dark' | 'black' | 'iridescent' | 'clear-smoke';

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
  /** optional print on the trousers (Ep09). tiger = organic tapered stripes in `stripe`, every `accentEvery`-th one in
   *  `accent`; leopard = open rosettes in `stripe` */
  pantsPattern?: {kind: 'tiger' | 'leopard'; stripe: string; accent?: string; accentEvery?: number};
  boots: {base: string; accent: string};
  gloves: {base: string; knuckle: string};
  /** worn over everything else in the look: the club jersey (merch promo). See `inJersey`. */
  outfit?: 'jersey';
  /** a name lettered on the jacket (chest, back, sleeve): the vendor in the merch promo */
  nameTag?: string;
  /** ART-V3 personality layer (optional: looks without it render exactly as before). See docs/ART-V3.md. */
  traits?: RiderTraits;
};

/** How the eyes read through the visor. 'hidden' = mirrored/dark visor, the head does the acting. */
export type EyeStyle = 'hidden' | 'steady' | 'glasses' | 'wide' | 'sleepy' | 'shades' | 'calm';
export type Mood = 'neutral' | 'happy' | 'worried' | 'deadpan' | 'surprised' | 'proud' | 'sleepy' | 'focused';
export type RiderTraits = {
  /** Body build multipliers around 1 (silhouette test: each rider must be recognisable in black). */
  build: {
    height: number;
    shoulders: number;
    torso: number;
    legs: number;
    belly?: number;
    /** optional (default 1): waist width multiplier (V-shape < 1 < barrel) */
    waist?: number;
    /** optional (default 1): arm and leg thickness multiplier */
    limbs?: number;
    /** optional (default 0): extra neck length in cm (+ = long neck, − = head sunk into the shoulders) */
    neck?: number;
    /** optional (default 1): hip width multiplier on top of `waist` (pelvis, jacket hem, hip joints) */
    hips?: number;
  };
  /** Standing posture: spine lean in degrees (+ = leans back), shoulder slump 0..1, chin lift in degrees. */
  posture: {
    lean: number;
    slump: number;
    chin: number;
    /** optional (default 0): cm the viewer-right hip drops (weight on the other leg) */
    hipDrop?: number;
    /** optional: half the distance between the feet in cm (default 14.6) and how far the toes turn out in cm (default 1.2) */
    feet?: number;
    toeOut?: number;
  };
  eyes: EyeStyle;
  /** Default mood when a scene passes none. */
  mood: Mood;
  /** Signature items, drawn by every view that can show them. */
  accessories: string[];
  /** Named idle tic (a small looping habit) the standing rig plays when idle. */
  idle: string;
  /** Wear and personal detail keywords for the art (scuffs, stickers, dust…). */
  detail: string[];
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
  traits: {build: {height: 1.0, shoulders: 1.17, torso: 1.03, legs: 0.97, belly: 0.75, waist: 1.12, limbs: 1.16}, posture: {lean: 0, slump: 0, chin: 2, feet: 15.6, toeOut: 1.2}, eyes: 'hidden', mood: 'deadpan', accessories: ['comms-unit', 'r4ge-patch', 'red-glove-tab'], idle: 'slow-nod', detail: ['spotless', 'matte-black-armour', 'mirror-visor-reflection']},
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

// ─── Episode 02 cast: "Every Riding Group Has These 5 Guys" ─────────────────────────────────────
// Fixed for the whole episode (and any later appearance): never change a colour, helmet or bike.
// Optional `extras` are drawn by the character components (backpack, helmet cam, pouches).

/** THE LATE LATIF — Honda-CB350RS-style neo-retro scrambler, black with yellow tank panels.
 *  Matte grey helmet with a yellow chin stripe, clear-smoke visor (always slightly open: sleepy),
 *  khaki textile jacket with a hoodie peeking at the collar, riding jeans, brown riding shoes. */
export const LATIF: RiderLook = {
  id: 'latif',
  name: 'The Late Latif',
  helmet: {style: 'street', base: '#7A7E84', accent: '#F2C230', stripe: '#F2C230', visor: 'clear-smoke'},
  jacket: {base: '#8A7B5A', panel: '#5E5440', trim: '#3E3829'},
  pants: '#2C3A52',
  boots: {base: '#5A3E28', accent: '#2E2016'},
  gloves: {base: '#3E3829', knuckle: '#5E5440'},
  traits: {build: {height: 1.0, shoulders: 0.9, torso: 1.0, legs: 1.0, waist: 1.04, limbs: 0.94, neck: -2.5}, posture: {lean: 4, slump: 1, chin: -6, hipDrop: 2.6, feet: 12.4, toeOut: 0.4}, eyes: 'hidden', mood: 'sleepy', accessories: ['hoodie-collar', 'one-strap-backpack', 'phone'], idle: 'yawn-stretch', detail: ['half-zipped', 'visor-cracked-open', 'creased-jacket', 'scuffed-helmet']},
};

/** THE CHAPRII — Yamaha-R15-style faired sportbike: mostly black, blue accents, ONE green claw mark
 *  (generic, no energy-drink logo). Black helmet with blue "race" graphics, dark visor;
 *  black race-style jacket with blue panels and knee sliders. Young, tucks in too much. */
export const CHAPRII: RiderLook = {
  id: 'chaprii',
  name: 'The Chaprii',
  helmet: {style: 'street', base: '#121316', accent: '#1F5BFF', stripe: '#1F5BFF', visor: 'dark'},
  jacket: {base: '#121316', panel: '#1F5BFF', trim: '#2B2F36'}, // trim kept dark: the ONLY green is the claw mark (client note)
  pants: '#121316',
  boots: {base: '#121316', accent: '#1F5BFF'},
  gloves: {base: '#121316', knuckle: '#1F5BFF'},
  traits: {build: {height: 0.88, shoulders: 0.88, torso: 0.93, legs: 0.92, waist: 0.78, limbs: 0.78, neck: 1}, posture: {lean: 6, slump: 0, chin: 8, feet: 18.4, toeOut: 3}, eyes: 'hidden', mood: 'proud', accessories: ['helmet-fin', 'neon-piping', 'knee-sliders', 'claw-mark'], idle: 'swagger-bounce', detail: ['gloss-everything', 'iridescent-visor', 'too-many-stickers-generic']},
};

/** THE CONTENT CREATOR — Royal-Enfield-Himalayan-450-style ADV in Hanle Black. Responsible rider.
 *  White peaked ADV helmet with an action cam on top, sand ADV jacket with grey panels,
 *  a huge camera backpack (tripod strapped on the side). */
export const CREATOR: RiderLook = {
  id: 'creator',
  name: 'The Content Creator',
  helmet: {style: 'adventure', base: '#EDEDED', accent: '#2A2A2A', visor: 'dark'},
  jacket: {base: '#C2AD86', panel: '#6F7074', trim: '#4A4B4F'},
  pants: '#3E3F43',
  boots: {base: '#2A2A2A', accent: '#6F7074'},
  gloves: {base: '#2A2A2A', knuckle: '#C2AD86'},
  traits: {build: {height: 1.0, shoulders: 0.82, torso: 0.98, legs: 1.12, waist: 0.86, limbs: 0.8, neck: 3.2}, posture: {lean: -3, slump: 0.3, chin: 4, feet: 11.6, toeOut: 0.8}, eyes: 'hidden', mood: 'happy', accessories: ['helmet-cam', 'chin-cam', 'camera-backpack', 'tripod', 'lav-mic'], idle: 'check-camera', detail: ['new-clean-gear', 'red-rec-light', 'cable-tidy']},
};

/** THE MAN WITH A PLAN — Royal-Enfield-Classic-350-style retro in dark green (Halcyon-like) with chrome.
 *  Ivory retro full-face helmet with brown accents, clear-smoke visor, brown leather-look armoured
 *  jacket, first-aid pouch on the belt (green with a white cross; never the Red Cross emblem). */
export const PLAN: RiderLook = {
  id: 'plan',
  name: 'The Man With a Plan',
  helmet: {style: 'street', base: '#E6DCC3', accent: '#5A3A24', stripe: '#5A3A24', visor: 'clear-smoke'},
  jacket: {base: '#5A3A24', panel: '#3E281A', trim: '#2A1B12'},
  pants: '#24262C',
  boots: {base: '#2A1B12', accent: '#140D08'},
  gloves: {base: '#2A1B12', knuckle: '#5A3A24'},
  traits: {build: {height: 0.92, shoulders: 1.1, torso: 1.1, legs: 0.86, belly: 0.9, waist: 1.08, limbs: 1.12, neck: -2}, posture: {lean: 0, slump: 0.15, chin: 0, feet: 17, toeOut: 3.4}, eyes: 'hidden', mood: 'worried', accessories: ['retro-goggles', 'first-aid-pouch', 'tool-roll', 'wrist-watch'], idle: 'check-watch', detail: ['oiled-leather', 'brass-zips', 'neat-stitching', 'vintage-goggle-strap']},
};

/** THE NICOTINE NOMAD — Hero-Xpulse-210-style dual-sport in blue. Laid back, always last.
 *  White MX-style peaked helmet with blue graphics, dark visor, faded blue-grey textile jacket,
 *  grey riding pants, black/blue MX boots. */
export const NOMAD: RiderLook = {
  id: 'nomad',
  name: 'The Nicotine Nomad',
  helmet: {style: 'adventure', base: '#F2F4F7', accent: '#1E4FA8', stripe: '#1E4FA8', visor: 'dark'},
  jacket: {base: '#5C6E86', panel: '#1E4FA8', trim: '#3A4657'},
  pants: '#4A4E55',
  boots: {base: '#16181C', accent: '#1E4FA8'},
  gloves: {base: '#16181C', knuckle: '#5C6E86'},
  traits: {build: {height: 1.05, shoulders: 1.28, torso: 1.08, legs: 0.98, belly: 0.45, waist: 1.14, limbs: 1.24, neck: -1}, posture: {lean: 7, slump: 0.4, chin: -2, hipDrop: -3.4, feet: 16.2, toeOut: 2}, eyes: 'hidden', mood: 'neutral', accessories: ['neck-buff', 'lighter-pocket', 'bash-plate-dust'], idle: 'weight-shift', detail: ['dusty-boots', 'faded-jacket', 'mud-flecks', 'sun-bleached-peak']},
};

/** NEWBIE (Ep07) — a college kid on his brand-new red Hunter 350. Excited, nervous, always does what he is told.
 *  Black full-face helmet with a plain painted white X on the crown, sides and back, dark visor; plain short black
 *  textile jacket with light-grey piping and reflective strips; ordinary blue jeans, brown boots, blue gloves. */
export const HUNTER: RiderLook = {
  id: 'hunter',
  name: 'Newbie',
  helmet: {style: 'street', base: '#1C1D20', accent: '#4A4F57', visor: 'dark'},
  jacket: {base: '#1C1D21', panel: '#C9CED4', trim: '#2E3137'},
  pants: '#3E6596',
  boots: {base: '#7E4F2C', accent: '#5A3518'},
  gloves: {base: '#2458A6', knuckle: '#1B3F78'},
  traits: {build: {height: 0.95, shoulders: 0.84, torso: 0.96, legs: 1.02, waist: 0.86, limbs: 0.8, neck: 0.6}, posture: {lean: 1, slump: 0.42, chin: 1, feet: 11.4, toeOut: 0.2}, eyes: 'hidden', mood: 'worried', accessories: ['helmet-x'], idle: 'nervous-fidget', detail: ['brand-new', 'reflective-strips']},
};

// ─── Episode 08 cast: three new recurring riders. One colour theme and one helmet shape each. ─────
// Fixed from here on: never change a colour, helmet or bike.

/** THE SERIAL CANCELLER — white Triumph-Scrambler-400-X-style scrambler with an aftermarket backrest.
 *  The tallest man in the cast: very tall, broad-shouldered but lean and fit (the client asked for him slimmer
 *  than the first, bulky draft), friendly and relaxed. Lives in the group chat, rarely turns
 *  up, so everything he owns is spotless. Theme: WHITE with one warm accent (amber).
 *  Round retro full-face helmet in amber with cream crown stripes and a cream lower band, wide flat dark visor
 *  in a bright trim ring; white touring jacket with amber yoke and side panels; pale trousers, white boots. */
export const CANCELLER: RiderLook = {
  id: 'canceller',
  name: 'The Serial Canceller',
  helmet: {style: 'retro', base: '#F2A01F', accent: '#3A2A1A', stripe: '#F6F1E4', visor: 'dark'},
  jacket: {base: '#F1EFE8', panel: '#F2A01F', trim: '#B9B5AA'},
  pants: '#D8D5CC',
  boots: {base: '#EDEBE4', accent: '#F2A01F'},
  gloves: {base: '#F1EFE8', knuckle: '#F2A01F'},
  traits: {build: {height: 1.1, shoulders: 1.2, torso: 1.05, legs: 1.08, waist: 0.92, limbs: 1.06, neck: 0.6}, posture: {lean: 2, slump: 0.1, chin: 1, hipDrop: 1.4, feet: 16.4, toeOut: 2.2}, eyes: 'hidden', mood: 'happy', accessories: [], idle: 'weight-shift', detail: ['spotless', 'never-ridden-gear']},
};

/** THE WEATHER SCIENTIST — brown (bronze) Royal-Enfield-Guerrilla-450-style roadster. Serious, upright, precise;
 *  over-analyses the weather. Theme: RED, BLACK and WHITE.
 *  White motocross helmet (long raised peak, long chin bar) with red graphics, black goggles with a dark mirrored
 *  lens on a red strap; red fitted jacket with black armour panels; black trousers, black boots, black gloves. */
export const SCIENTIST: RiderLook = {
  id: 'scientist',
  name: 'The Weather Scientist',
  helmet: {style: 'motocross', base: '#F4F5F2', accent: '#17181B', stripe: '#C8201C', visor: 'dark'},
  jacket: {base: '#C8201C', panel: '#17181B', trim: '#101113'},
  pants: '#1B1C1F',
  boots: {base: '#17181B', accent: '#F4F5F2'},
  gloves: {base: '#17181B', knuckle: '#C8201C'},
  traits: {build: {height: 1.0, shoulders: 0.95, torso: 1.0, legs: 1.05, waist: 0.9, limbs: 0.9, neck: 1.4}, posture: {lean: 0, slump: 0, chin: 3, feet: 12.6, toeOut: 0.5}, eyes: 'hidden', mood: 'focused', accessories: [], idle: 'slow-nod', detail: ['pressed-and-zipped']},
};

/** THE PERMISSION PENDING GUY — TVS-Apache-RTR-310-style naked sport in black. Confident stance.
 *  Theme: BLACK with NEON GREEN.
 *  Black sharp race full-face helmet with a rear spoiler and neon-green blades, dark visor; short black sport
 *  jacket with neon-green chevrons and piping; black trousers; neon-green race boots. */
export const PENDING: RiderLook = {
  id: 'pending',
  name: 'The Permission Pending Guy',
  helmet: {style: 'sport', base: '#131417', accent: '#2A2C31', stripe: '#9BFF1F', visor: 'dark'},
  jacket: {base: '#141518', panel: '#9BFF1F', trim: '#26282D'},
  pants: '#141518',
  boots: {base: '#9BFF1F', accent: '#141518'},
  gloves: {base: '#141518', knuckle: '#9BFF1F'},
  traits: {build: {height: 0.98, shoulders: 1.08, torso: 0.98, legs: 1.0, waist: 0.84, limbs: 1.0, neck: 0.4}, posture: {lean: 3, slump: 0, chin: 6, feet: 18.4, toeOut: 2.6}, eyes: 'hidden', mood: 'proud', accessories: [], idle: 'slow-nod', detail: ['matte-black-armour']},
};

/** Ep09 colour tokens for Dharma Priya. ONE neon for the helmet panels, the hydration pack and the gloves, one
 *  visor mirror and one trouser print: change the three defaults below (or pass others to `priyaLook`) and every
 *  view follows. */
export const PRIYA_NEONS = {lime: '#D8F022', pink: '#FF2E9A', orange: '#FF7A1A'} as const;
export const PRIYA_PANTS = {
  /** classic tiger: amber cloth, black organic stripes */
  tiger: {kind: 'tiger', base: '#D98B24', stripe: '#17120D', accentEvery: 0},
  /** dark tiger: charcoal cloth, black stripes, every fourth stripe in the neon */
  darkTiger: {kind: 'tiger', base: '#4A4E57', stripe: '#0F1013', accentEvery: 4},
  /** leopard: tan cloth, dark open rosettes with a deeper tan centre */
  leopard: {kind: 'leopard', base: '#C49A62', stripe: '#2A1D12', accentEvery: 0},
} as const;
export type PriyaPants = keyof typeof PRIYA_PANTS;
export const PRIYA_NEON: string = PRIYA_NEONS.lime;
export const PRIYA_PANTS_KIND: PriyaPants = 'leopard';
/** the mirrored visor: blue shading to violet, fully opaque (trait `blue-mirror-visor`, painted by the Ep09 helmet
 *  drawings; the look's `visor` stays 'dark' for every generic fallback) */
export const PRIYA_VISOR = {a: '#2438E8', b: '#7A2CE0', hi: '#7FB4FF'} as const;

/** DHARMA PRIYA, the Female Rider (Ep09). Fictional name. Custom pink Yamaha-R15-style sport bike (variant `r15`).
 *  Theme: BLACK with ONE NEON (fluorescent yellow-green, see PRIYA_NEON) and printed trousers.
 *  Black compact street full-face helmet with large angular neon panels (one sweeping back from each cheek, one
 *  over the crown), blue-violet mirrored visor that is fully opaque, no lettering or maker's mark; plain black
 *  zip-front riding hoodie, relaxed fit, armour inside; tiger-stripe (or leopard) riding trousers; tall black
 *  touring boots to just under the knee; short black gloves with neon knuckles; slim black hydration pack with
 *  neon trim, sternum strap and a drinking hose over one shoulder (trait `hydration-pack`).
 *  An adult rider of medium frame in relaxed protective gear, a little narrower in the shoulder and wider in the
 *  hip than the men; stands calm with her weight on one leg. Helmet NEVER comes off, no face is ever drawn. */
export const priyaLook = (o: {neon?: string; pants?: PriyaPants} = {}): RiderLook => {
  const neon = o.neon ?? PRIYA_NEON;
  const pt = PRIYA_PANTS[o.pants ?? PRIYA_PANTS_KIND];
  return {
    id: 'priya',
    name: 'Dharma Priya',
    helmet: {style: 'fighter', base: '#141518', accent: '#2B2D33', stripe: neon, visor: 'dark'},
    jacket: {base: '#18191D', panel: '#24262B', trim: '#2E3036'},
    pants: pt.base,
    pantsPattern: {kind: pt.kind, stripe: pt.stripe, accent: pt.accentEvery ? neon : undefined, accentEvery: pt.accentEvery || undefined},
    boots: {base: '#16171B', accent: '#2C2E34'},
    gloves: {base: '#17181C', knuckle: neon},
    traits: {build: {height: 0.94, shoulders: 0.9, torso: 0.97, legs: 1.02, waist: 0.98, limbs: 0.96, neck: 0.2, hips: 1.06}, posture: {lean: 1, slump: 0, chin: 3, hipDrop: 1.8, feet: 13, toeOut: 1.4}, eyes: 'hidden', mood: 'neutral', accessories: ['hydration-pack'], idle: 'easy-stance', detail: ['clean-gear', 'coordinated-neon', 'blue-mirror-visor']},
  };
};
export const PRIYA: RiderLook = priyaLook();

/** CLATIC (merch promo): the man who made the jersey. Client's brief: tall, all black, black full-face with a rear spoiler
 *  and a black visor (shape after the SMK Typhoon, no maker's lettering), his name on his riding gear. White Xpulse 200 rally bike
 *  (variant `xpulse210`, livery `rally200`). Never speaks. */
export const CLATIC: RiderLook = {
  id: 'clatic',
  name: 'Clatic',
  nameTag: 'CLATIC',
  helmet: {style: 'sport', base: '#1D1E21', accent: '#0C0C0E', stripe: '#34363B', visor: 'black'},
  jacket: {base: '#151517', panel: '#232427', trim: '#0E0E10'},
  pants: '#161618',
  boots: {base: '#111113', accent: '#2C2D31'},
  gloves: {base: '#131315', knuckle: '#303238'},
  traits: {build: {height: 1.12, shoulders: 1.1, torso: 1.05, legs: 1.1, waist: 0.9, limbs: 1.0, neck: 0.6}, posture: {lean: 1, slump: 0, chin: 2, feet: 16, toeOut: 1.6}, eyes: 'hidden', mood: 'deadpan', accessories: [], idle: 'slow-nod', detail: ['matte-black-armour']},
};

/** The same rider wearing the club jersey instead of the jacket (parked only: a jersey is not armour). Keeps the helmet and what
 *  is fixed to it; packs, straps and pouches come off so the print is never covered. */
const ON_HELMET = ['comms-unit', 'helmet-fin', 'helmet-cam', 'chin-cam', 'retro-goggles', 'helmet-x', 'wrist-watch'];
export const inJersey = (l: RiderLook): RiderLook => ({
  ...l,
  outfit: 'jersey',
  jacket: {base: '#F6F5F3', panel: '#141414', trim: '#D91A0B'},
  traits: l.traits && {...l.traits, accessories: l.traits.accessories.filter((a) => ON_HELMET.includes(a))},
});

/** Ep08 newcomers with their bikes (variant ids drawn by components/moto). */
export const EP08_CAST = [
  {key: 'CANCELLER', look: CANCELLER, bike: 'scrambler400x', bikeName: 'Scrambler 400 X'},
  {key: 'SCIENTIST', look: SCIENTIST, bike: 'guerrilla450', bikeName: 'Guerrilla 450'},
  {key: 'PENDING', look: PENDING, bike: 'rtr310', bikeName: 'Apache RTR 310'},
] as const;

/** Ep02 cast in story order, with their bikes (variant ids drawn by components/moto). */
export const EP02_CAST = [
  {key: 'CAPTAIN', look: CAPTAIN, bike: 'ronin', bikeName: 'TVS Ronin 225'},
  {key: 'LATIF', look: LATIF, bike: 'cb350rs', bikeName: 'Honda CB350RS'},
  {key: 'CHAPRII', look: CHAPRII, bike: 'r15', bikeName: 'Yamaha R15'},
  {key: 'CREATOR', look: CREATOR, bike: 'himalayan', livery: 'hanle-black', bikeName: 'Himalayan 450'},
  {key: 'PLAN', look: PLAN, bike: 'classic', livery: 'halcyon-green', bikeName: 'Classic 350'},
  {key: 'NOMAD', look: NOMAD, bike: 'xpulse210', bikeName: 'Xpulse 210'},
] as const;

export const LOOKS = {CAPTAIN, BRO, RIDER_ADV, RIDER_TOUR, RIDER_CLASSIC, RIDER_XTREME, RIDER_SPEED, LATIF, CHAPRII, CREATOR, PLAN, NOMAD, HUNTER, CANCELLER, SCIENTIST, PENDING, PRIYA, CLATIC};
