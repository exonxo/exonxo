/** Ep06 road kit: the one road of motion.ts through a pinhole camera, Camera A, and the riders seen from behind. */
export {H, W, horizonY, pathOf, project, projectPolygon, projectPolyline, ribbonPath, stripEdges, toCamera} from './camera';
export type {Projected, RoadCam, WorldPoint} from './camera';
export {CAMERA_A, RIDER_EYE, cameraA, cameraRider} from './cameraA';
export {EyeLine, ROAD_OVERLAY, RoadArrow, RoadScene} from './RoadScene';
export type {EyeLineProps, RoadArrowProps, RoadSceneProps} from './RoadScene';
export {ChaseRider, MAX_LEAN, bikeFrame, bikePoint, helmetPoint} from './ChaseRider';
export type {ChaseRiderProps, ChaseSample} from './ChaseRider';
export {BODY_HALF, ChaseShot, eyeTarget, lastInLaneFrame} from './ChaseShot';
export type {ChaseShotProps} from './ChaseShot';
export {RiderViewRoad} from './RiderViewRoad';
export type {ChaseWho} from './riderParts';
/** Ep07: the whole group on the same road, from any side. */
export {GroupRoad, riderAnchors} from './GroupRoad';
export type {GroupRiderDef, GroupRoadProps, RiderAnchors} from './GroupRoad';
export {chaseCam, droneCam, leadCam, lookAt, sideCam} from './cameras';
export type {ChaseCamOpts, DroneCamOpts, LeadCamOpts, SideCamOpts} from './cameras';
/** Ep09: any other road for the same kit (the default stays the Ep06 road). */
export {EP06_TRACK, makeTrack} from './track';
export type {RoadPalette, RoadTrack, RoadWorld, TrackSection} from './track';
export type {RoadTime} from './light';
export {groundPath} from './camera';
export type {Item} from './scenery';
