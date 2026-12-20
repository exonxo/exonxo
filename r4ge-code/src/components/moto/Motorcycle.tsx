import React from 'react';
import {noise1} from '../../lib/anim';
import {blinkOn} from './ink';
import {BIKE, BikePose, BikeVariant} from './geometry';
import {RiderSide} from '../characters/RiderSide';
import {RiderLook} from '../characters/looks';
import {Wheel, WheelStyle, TreadStyle, spinDeg} from './Wheel';
import {ArtProps, Lights} from './bikes/common';
import {RoninArt} from './bikes/Ronin';
import {SportArt} from './bikes/Sport';
import {AdventureArt} from './bikes/Adventure';
import {TourerArt} from './bikes/Tourer';

export {BIKE} from './geometry';
export type {BikeVariant, BikePose, BikeSpec} from './geometry';

type WheelCfg = {
  rimR: number;
  style: WheelStyle;
  tread: TreadStyle;
  rimColor: string;
  spokeColor: string;
  rimStripe?: string;
  discR: number;
  caliperAngle: number;
  caliperColor: string;
  discColor?: string;
};

const IN17 = 21.6; // 17" rim radius (cm)

const WHEELS: Record<BikeVariant, {front: WheelCfg; rear: WheelCfg}> = {
  ronin: {
    front: {rimR: IN17, style: 'alloyY', tread: 'dual', rimColor: '#26272A', spokeColor: '#3A3C41', discR: 14.5, caliperAngle: -128, caliperColor: '#1B1C1F'},
    rear: {rimR: IN17, style: 'alloyY', tread: 'dual', rimColor: '#26272A', spokeColor: '#3A3C41', discR: 11.5, caliperAngle: -150, caliperColor: '#1B1C1F'},
  },
  sport: {
    front: {rimR: IN17, style: 'three', tread: 'road', rimColor: '#2C2D31', spokeColor: '#2C2D31', rimStripe: '#2E6BFF', discR: 15.5, caliperAngle: -125, caliperColor: '#C9A23A'},
    rear: {rimR: IN17, style: 'three', tread: 'road', rimColor: '#2C2D31', spokeColor: '#2C2D31', rimStripe: '#2E6BFF', discR: 11, caliperAngle: -155, caliperColor: '#C9A23A'},
  },
  adventure: {
    front: {rimR: 26.7, style: 'wire', tread: 'knobby', rimColor: '#B9BDC2', spokeColor: '#C7CACE', discR: 15.5, caliperAngle: -125, caliperColor: '#2A2B2E'},
    rear: {rimR: 22.9, style: 'wire', tread: 'knobby', rimColor: '#B9BDC2', spokeColor: '#C7CACE', discR: 13, caliperAngle: -160, caliperColor: '#2A2B2E'},
  },
  tourer: {
    front: {rimR: IN17 + 0.4, style: 'alloy10', tread: 'road', rimColor: '#55595F', spokeColor: '#4A4E54', discR: 16, caliperAngle: -125, caliperColor: '#2A2B2E'},
    rear: {rimR: IN17 + 0.4, style: 'alloy10', tread: 'road', rimColor: '#55595F', spokeColor: '#4A4E54', discR: 13.5, caliperAngle: -160, caliperColor: '#2A2B2E'},
  },
};

const ART: Record<BikeVariant, React.FC<ArtProps>> = {
  ronin: RoninArt,
  sport: SportArt,
  adventure: AdventureArt,
  tourer: TourerArt,
};

/** Suspension bob (cm, + = body down). Single-cylinder idle thump at rest, road texture at speed. */
export const suspensionBob = (variant: BikeVariant, frame: number, speed: number) => {
  const seed = {ronin: 1, sport: 2, adventure: 3, tourer: 4}[variant];
  const idle = Math.sin(frame * 2.1 + seed) * (variant === 'ronin' ? 0.12 : 0.06);
  const k = Math.min(1, speed / 60);
  const road = (noise1(frame * 0.22, seed) * 0.55 + noise1(frame * 0.9, seed + 10) * 0.18) * k;
  return idle + road;
};

export type MotorcycleProps = {
  variant: BikeVariant;
  frame: number;
  speed?: number; // km/h
  indicator?: 'left' | 'right' | null;
  headlight?: boolean;
  brakeLight?: boolean;
  motionBlur?: boolean;
  /** draw the soft ground shadow (default true) */
  shadow?: boolean;
  /** override body bob (cm); MotoRider passes its own so rider + bike move together */
  bob?: number;
};

/** Side-view motorcycle (cm, facing right, ground y=0, origin under rear axle). Returns <g>. */
export const Motorcycle: React.FC<MotorcycleProps> = ({
  variant,
  frame,
  speed = 0,
  indicator = null,
  headlight = true,
  brakeLight = false,
  motionBlur = false,
  shadow = true,
  bob,
}) => {
  const spec = BIKE[variant];
  const w = WHEELS[variant];
  const b = bob ?? suspensionBob(variant, frame, speed);
  const blur = motionBlur ? Math.min(1, Math.max(0, (speed - 8) / 40)) : 0;
  const on = blinkOn(frame);
  const lights: Lights = {
    head: headlight,
    brake: brakeLight,
    left: indicator === 'left' && on,
    right: indicator === 'right' && on,
  };
  const mkWheel = (cfg: WheelCfg, cx: number, r: number) => (
    <Wheel
      cx={cx}
      cy={-r}
      r={r}
      rimR={cfg.rimR}
      style={cfg.style}
      tread={cfg.tread}
      spin={spinDeg(frame, speed, r)}
      blur={blur}
      rimColor={cfg.rimColor}
      spokeColor={cfg.spokeColor}
      rimStripe={cfg.rimStripe}
      discR={cfg.discR}
      caliperAngle={cfg.caliperAngle}
      caliperColor={cfg.caliperColor}
      discColor={cfg.discColor}
    />
  );
  const Art = ART[variant];
  return (
    <g>
      {shadow ? (
        <ellipse cx={spec.wheelbase / 2} cy={0.4} rx={spec.length * 0.55} ry={3.2} fill="#0D0D0D" opacity={0.22} />
      ) : null}
      <Art
        frame={frame}
        bob={b}
        lights={lights}
        rearWheel={mkWheel(w.rear, 0, spec.rearR)}
        frontWheel={mkWheel(w.front, spec.wheelbase, spec.frontR)}
      />
    </g>
  );
};

export type MotoRiderProps = {
  variant: BikeVariant;
  look: RiderLook | null;
  frame: number;
  speed?: number;
  headTilt?: number;
  indicator?: 'left' | 'right' | null;
  motionBlur?: boolean;
  /** deg, pitch about the mid-wheelbase ground point (+ = nose down / braking dive). Keep small. */
  lean?: number;
  headlight?: boolean;
  brakeLight?: boolean;
  shadow?: boolean;
  /** override the seated pose (defaults to BIKE[variant].pose) */
  pose?: BikePose;
};

/**
 * Bike + seated rider in the correct draw order:
 * far arm → motorcycle → torso/head → near leg + arm. Rider rides the suspension bob.
 */
export const MotoRider: React.FC<MotoRiderProps> = ({
  variant,
  look,
  frame,
  speed = 0,
  headTilt = 0,
  indicator = null,
  motionBlur = false,
  lean = 0,
  headlight = true,
  brakeLight = false,
  shadow = true,
  pose,
}) => {
  const spec = BIKE[variant];
  const bob = suspensionBob(variant, frame, speed);
  const p = pose ?? spec.pose;
  const riderT = `translate(0 ${bob})`;
  return (
    <g>
      {shadow ? <ellipse cx={spec.wheelbase / 2} cy={0.4} rx={spec.length * 0.55} ry={3.2} fill="#0D0D0D" opacity={0.22} /> : null}
      <g transform={`rotate(${lean} ${spec.wheelbase / 2} 0)`}>
        {look ? (
          <g transform={riderT}>
            <RiderSide look={look} pose={p} frame={frame} headTilt={headTilt} part="far" />
          </g>
        ) : null}
        <Motorcycle
          variant={variant}
          frame={frame}
          speed={speed}
          indicator={indicator}
          headlight={headlight}
          brakeLight={brakeLight}
          motionBlur={motionBlur}
          shadow={false}
          bob={bob}
        />
        {look ? (
          <g transform={riderT}>
            <RiderSide look={look} pose={p} frame={frame} headTilt={headTilt} part="body" />
            <RiderSide look={look} pose={p} frame={frame} headTilt={headTilt} part="near" />
          </g>
        ) : null}
      </g>
    </g>
  );
};
