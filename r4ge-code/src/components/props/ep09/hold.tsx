import React from 'react';
import type {HandItem} from '../../characters/ep09/hold';
import {CameraSide, SpareLens} from './Camera';
import {Gimbal, LedPanel, Tripod} from './CameraKit';
import {CleaningCloth, SprayBottle} from './Cleaning';
import {BungeeNet, RolledMat, TailBag, TieStrap} from './Luggage';
import {Napkin, TISSUE_BOX, TissueBox, TissuePack} from './Tissue';
import {CuttingChai, ParathaPlate, ServingTray, SteelTray, TRAY, WaterBottle} from './Tray';

/**
 * Ready-made hand items for RiderFront's `hold` prop: the right prop, the right grip, the right
 * origin. Each is a function of the frame (pass the shot's frame so steam, sway and trembling run).
 *
 *   <RiderFront pose="offer" hold={{main: HOLD.tissuePack()}} ... />
 *   <RiderFront pose="offerBoth" hold={{both: HOLD.tissueBox(f)}} ... />
 *   <RiderFront pose="wipe" hold={{off: HOLD.spray()}} ... />     (the cloth is the pose's own)
 *
 * `main` / `off` items go in one hand; `both` items carry `w`, the distance between the two hands.
 */
export const HOLD = {
  // one hand
  cloth: (): HandItem => ({node: <CleaningCloth />, grip: 'palm'}),
  clothHanging: (frame = 0): HandItem => ({node: <CleaningCloth state="hanging" frame={frame} />, grip: 'thumb', dy: 1}),
  spray: (spray = 0): HandItem => ({node: <SprayBottle anchor="grip" spray={spray} />, grip: 'fist'}),
  tissuePack: (): HandItem => ({node: <TissuePack />, grip: 'palm'}),
  napkin: (frame = 0): HandItem => ({node: <Napkin state="held" frame={frame} />, grip: 'thumb', dy: 1}),
  bottle: (): HandItem => ({node: <WaterBottle anchor="grip" />, grip: 'fist'}),
  chai: (frame = 0, steam = true): HandItem => ({node: <CuttingChai anchor="grip" frame={frame} steam={steam} />, grip: 'thumb', dy: -1.6, s: 1.15}),
  camera: (): HandItem => ({node: <CameraSide lens="zoom" />, grip: 'thumb'}),
  cameraTele: (): HandItem => ({node: <CameraSide lens="tele" />, grip: 'thumb'}),
  lens: (kind: 'prime' | 'zoom' = 'zoom'): HandItem => ({node: <SpareLens kind={kind} />, grip: 'palm', dy: 1}),
  ledPanel: (on = 1): HandItem => ({node: <LedPanel anchor="grip" on={on} />, grip: 'fist'}),
  gimbal: (sway = 0): HandItem => ({node: <Gimbal anchor="grip" sway={sway} />, grip: 'fist'}),
  tripod: (): HandItem => ({node: <Tripod state="folded" anchor="grip" />, grip: 'fist'}),
  tailBag: (): HandItem => ({node: <TailBag anchor="grip" />, grip: 'fist'}),
  strap: (frame = 0): HandItem => ({node: <TieStrap state="loose" frame={frame} />, grip: 'fist'}),
  net: (frame = 0): HandItem => ({node: <BungeeNet state="bunched" frame={frame} />, grip: 'thumb'}),
  // both hands
  tissueBox: (frame = 0, pull = 1): HandItem => ({node: <TissueBox frame={frame} pull={pull} />, w: TISSUE_BOX.w}),
  tray: (frame = 0, sway = 0): HandItem => ({node: <ServingTray frame={frame} sway={sway} />, w: TRAY.w}),
  trayEmpty: (): HandItem => ({node: <SteelTray />, w: TRAY.w}),
  plate: (frame = 0): HandItem => ({node: <ParathaPlate frame={frame} />, w: 20}),
  mat: (): HandItem => ({node: <RolledMat />, w: 40}),
} as const;
