/**
 * ART-V3 riding views: public API for scene authors.
 *
 *  - <RideActing mood gaze dust stop idle luggage> … </RideActing>   context for every rider inside
 *  - MotoRider / MotoRiderAbsorb: `act={{mood, gaze, dust, stop, idle, luggage}}` and `emote={{kind, at, dur?, side?}}`
 *  - RiderRear: `mood`, `gaze`, `emote`, `dust`, `idle`, `luggage`; riderRearAnchors({... look}).helmetTop
 *  - ridePose(look, pose) / rideHead(look, pose) / rideHelmetTop(look, variant | pose): where the body really is
 */
export {RideActing, useRideActing, MOOD_BODY} from './acting';
export type {RideActingProps} from './acting';
export {ridePose, rideHead, rideHeadTilt, rideBuild, ridePosture} from './build';
export type {RideSidePose, RideBuild, RidePosture} from './build';
export {RiderSideV3, rideHelmetTop, helmetTopOf} from './RiderSideV3';
export type {RideEmote} from './RiderSideV3';
export {gearOf} from './gear';
export {rearBuild} from './RearV3';
