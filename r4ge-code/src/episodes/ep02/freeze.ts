import {CARDS} from './cues';
import {SCENES, type SceneKey} from './timeline';

/**
 * Intro cards are freeze-frames: while a card is up, the scene underneath holds the frame the card
 * hit on (and the episode turns it B&W). When the card wipes off the scene resumes at the real
 * clock (the jump hides under the 8-frame wipe), so scene beats stay locked to the VO.
 */
const WINDOWS = Object.values(CARDS).map((c) => [c.at, c.out + 4] as const);

/** Global frame -> the global frame the picture should show. */
export const frozen = (g: number) => {
  for (const [a, b] of WINDOWS) if (g >= a && g < b) return a;
  return g;
};
export const isFrozen = (g: number) => WINDOWS.some(([a, b]) => g >= a && g < b);

/** Scene-local frame with freezes applied (pass the Sequence-local frame). */
export const sceneFrame = (scene: SceneKey, localFrame: number) => frozen(localFrame + SCENES[scene].from) - SCENES[scene].from;
