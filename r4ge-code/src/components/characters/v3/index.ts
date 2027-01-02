/**
 * ART-V3 character kit: shared helpers for every rider rig (standing, riding, top-down).
 * The standing rig (RiderFront) is the main consumer; the riding rigs can reuse the same builds,
 * visor glass, shading vocabulary and acting so a rider is the same person in every view.
 */
export {SKEL0, skelOf, warpY, frontAnchors as buildAnchors, emoteAnchor, hash01} from './build';
export type {Skel, GearKey} from './build';
export {kitOf, hasTrait, V3_COLORS} from './kit';
export type {Kit} from './kit';
export {idleTic, moodAct, restArms, addAct, gazeXY, ticSeed, NO_ACT} from './acting';
export type {Act, Gaze, GestureArm} from './acting';
export {VisorGlass, visorKindOf} from './Visor';
export type {VisorKind} from './Visor';
export {HelmetFrontV3, HELMET_V3_COLORS} from './HelmetFrontV3';
export * from './shade';
export {Emote, EMOTE_DUR} from './Emote';
export type {EmoteKind} from './Emote';
