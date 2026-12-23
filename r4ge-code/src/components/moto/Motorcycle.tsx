import React from 'react';
import {noise1} from '../../lib/anim';
import {blinkOn} from './ink';
import {BIKE, BikePose, BikeVariant} from './geometry';
import {RiderSide} from '../characters/RiderSide';
import {RiderLook} from '../characters/looks';
import type {RideActingProps} from '../characters/v3ride/acting';
import type {RideEmote} from '../characters/v3ride/RiderSideV3';
import {Wheel, WheelStyle, TreadStyle, spinDeg} from './Wheel';
import {ArtProps, DetailLevel, Lights} from './bikes/common';
import {RoninArt} from './bikes/Ronin';
import {SportArt} from './bikes/Sport';
import {AdventureArt} from './bikes/Adventure';
import {TourerArt} from './bikes/Tourer';
import {HimalayanArt} from './bikes/Himalayan';
import {Ktm390AdvArt} from './bikes/Ktm390Adv';
import {ClassicArt} from './bikes/Classic';
import {Xtreme125Art} from './bikes/Xtreme125';
import {Speed400Art} from './bikes/Speed400';
import {Cb350rsArt} from './bikes/Cb350rs';
import {R15Art} from './bikes/R15';
import {R15CustomArt} from './bikes/R15Custom';
import {isR15Custom, R15_PAINT} from './bikes/r15CustomPaint';
import {Xpulse210Art} from './bikes/Xpulse210';
import {Hunter350Art} from './bikes/Hunter350';
import {Scrambler400xArt} from './bikes/Scrambler400x';
import {Guerrilla450Art} from './bikes/Guerrilla450';
import {Rtr310Art} from './bikes/Rtr310';

export {BIKE, CREW_VARIANTS, EP02_VARIANTS, LIVERIES} from './geometry';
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
  discPetal?: boolean;
};

const IN17 = 21.6; // 17" rim radius (cm)
const IN18 = 22.9;
const IN19 = 24.1;
const IN21 = 26.7;

const WHEELS: Record<BikeVariant, {front: WheelCfg; rear: WheelCfg}> = {
  // all-black Captain spec: black split-spoke alloys, dark discs, black calipers, block-pattern dual tyres
  ronin: {
    front: {rimR: IN17, style: 'split5', tread: 'dual', rimColor: '#232427', spokeColor: '#2E3034', discR: 15, caliperAngle: -140, caliperColor: '#1B1C1F', discColor: '#5A5E64'},
    rear: {rimR: IN17, style: 'split5', tread: 'dual', rimColor: '#232427', spokeColor: '#2E3034', discR: 12, caliperAngle: -35, caliperColor: '#1B1C1F', discColor: '#5A5E64'},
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
  // ---- crew bikes
  himalayan: {
    front: {rimR: IN21, style: 'wire', tread: 'knobby', rimColor: '#26272A', spokeColor: '#B9BDC2', discR: 16, caliperAngle: -150, caliperColor: '#2A2B2E'},
    rear: {rimR: IN17, style: 'wire', tread: 'knobby', rimColor: '#26272A', spokeColor: '#B9BDC2', discR: 13, caliperAngle: -30, caliperColor: '#2A2B2E'},
  },
  ktm390adv: {
    front: {rimR: IN19, style: 'alloyY', tread: 'dual', rimColor: '#1F2023', spokeColor: '#2A2B2F', rimStripe: '#FF6A00', discR: 16, caliperAngle: -125, caliperColor: '#2A2B2E'},
    rear: {rimR: IN17, style: 'alloyY', tread: 'dual', rimColor: '#1F2023', spokeColor: '#2A2B2F', rimStripe: '#FF6A00', discR: 12, caliperAngle: -160, caliperColor: '#2A2B2E'},
  },
  classic: {
    front: {rimR: IN19, style: 'wire', tread: 'road', rimColor: '#D3D7DC', spokeColor: '#C9CDD2', discR: 14, caliperAngle: -150, caliperColor: '#2A2B2E'},
    rear: {rimR: IN18, style: 'wire', tread: 'road', rimColor: '#D3D7DC', spokeColor: '#C9CDD2', discR: 12, caliperAngle: -30, caliperColor: '#2A2B2E'},
  },
  xtreme125: {
    front: {rimR: IN17, style: 'split5', tread: 'road', rimColor: '#1F2023', spokeColor: '#26272B', rimStripe: '#C8102E', discR: 13.5, caliperAngle: -125, caliperColor: '#2A2B2E'},
    rear: {rimR: IN17, style: 'split5', tread: 'road', rimColor: '#1F2023', spokeColor: '#26272B', rimStripe: '#C8102E', discR: 0, caliperAngle: -160, caliperColor: '#2A2B2E'},
  },
  speed400: {
    front: {rimR: IN17, style: 'alloy10', tread: 'road', rimColor: '#1F2023', spokeColor: '#2A2B2F', discR: 15, caliperAngle: -125, caliperColor: '#2A2B2E'},
    rear: {rimR: IN17, style: 'alloy10', tread: 'road', rimColor: '#1F2023', spokeColor: '#2A2B2F', discR: 11.5, caliperAngle: -160, caliperColor: '#2A2B2E'},
  },
  // ---- Ep02 crew
  cb350rs: {
    front: {rimR: IN19, style: 'alloy10', tread: 'dual', rimColor: '#1F2023', spokeColor: '#2A2B2F', discR: 15.5, caliperAngle: -150, caliperColor: '#26272A', discColor: '#9EA3A9'},
    rear: {rimR: IN17, style: 'alloy10', tread: 'dual', rimColor: '#1F2023', spokeColor: '#2A2B2F', discR: 12, caliperAngle: -35, caliperColor: '#26272A', discColor: '#9EA3A9'},
  },
  r15: {
    front: {rimR: IN17, style: 'alloyY', tread: 'road', rimColor: '#1C1D20', spokeColor: '#25272B', rimStripe: '#1F5BFF', discR: 14.5, caliperAngle: -150, caliperColor: '#1F5BFF', discColor: '#A9ADB2'},
    rear: {rimR: IN17, style: 'alloyY', tread: 'road', rimColor: '#1C1D20', spokeColor: '#25272B', rimStripe: '#1F5BFF', discR: 11, caliperAngle: -35, caliperColor: '#2A2B2E', discColor: '#A9ADB2'},
  },
  xpulse210: {
    front: {rimR: IN21, style: 'wire', tread: 'knobby', rimColor: '#1E1F22', spokeColor: '#C9CDD2', discR: 14.5, caliperAngle: -150, caliperColor: '#2A2B2E'},
    rear: {rimR: IN18, style: 'wire', tread: 'knobby', rimColor: '#1E1F22', spokeColor: '#C9CDD2', discR: 12, caliperAngle: -35, caliperColor: '#2A2B2E'},
  },
  // ---- Ep07 (300 / 270 mm discs)
  hunter350: {
    front: {rimR: IN17, style: 'split5', tread: 'road', rimColor: '#1C1D20', spokeColor: '#2B2D31', discR: 15, caliperAngle: -150, caliperColor: '#26272A', discColor: '#A9ADB2'},
    rear: {rimR: IN17, style: 'split5', tread: 'road', rimColor: '#1C1D20', spokeColor: '#2B2D31', discR: 13.5, caliperAngle: -35, caliperColor: '#26272A', discColor: '#A9ADB2'},
  },
  // ---- Ep08. Scrambler 400 X: black cast wheels, five pairs of spokes, 320 mm front disc on this side;
  // the rear disc is on the far side (chain and sprocket are drawn on this side by the bike art). Dual-purpose tyres.
  scrambler400x: {
    front: {rimR: IN19, style: 'split5', tread: 'dual', rimColor: '#1C1D20', spokeColor: '#2A2C30', discR: 16, caliperAngle: -158, caliperColor: '#26272A', discColor: '#A9ADB2'},
    rear: {rimR: IN17, style: 'split5', tread: 'dual', rimColor: '#1C1D20', spokeColor: '#2A2C30', discR: 0, caliperAngle: -35, caliperColor: '#26272A'},
  },
  // Guerrilla 450: black cast wheels with slim paired spokes and a machined rim edge, block-pattern tyres, 310 / 270 mm discs
  guerrilla450: {
    front: {rimR: IN17, style: 'split5', tread: 'block', rimColor: '#1C1D20', spokeColor: '#2A2C30', rimStripe: '#8E939A', discR: 15.5, caliperAngle: -152, caliperColor: '#26272A', discColor: '#A9ADB2'},
    rear: {rimR: IN17, style: 'split5', tread: 'block', rimColor: '#1C1D20', spokeColor: '#2A2C30', rimStripe: '#8E939A', discR: 13.5, caliperAngle: -35, caliperColor: '#26272A', discColor: '#A9ADB2'},
  },
  // Apache RTR 310, black paint: the wheels are red (maker's pictures), slim paired spokes, 300 / 240 mm discs, gold front caliper
  rtr310: {
    front: {rimR: IN17, style: 'split5', tread: 'road', rimColor: '#C8261F', spokeColor: '#C8261F', discR: 15, caliperAngle: -158, caliperColor: '#C9A23A', discColor: '#A9ADB2'},
    rear: {rimR: IN17, style: 'split5', tread: 'road', rimColor: '#C8261F', spokeColor: '#C8261F', discR: 12, caliperAngle: -35, caliperColor: '#26272A', discColor: '#A9ADB2'},
  },
};

/** Livery-specific wheel overrides, keyed `${variant}:${livery}`. */
const WHEEL_LIVERY: Record<string, {front?: Partial<WheelCfg>; rear?: Partial<WheelCfg>}> = {
  'classic:halcyon-green': {front: {rimColor: '#DADDE1', spokeColor: '#C9CDD2'}, rear: {rimColor: '#DADDE1', spokeColor: '#C9CDD2'}},
  'himalayan:hanle-black': {front: {rimColor: '#1C1D20', spokeColor: '#9CA1A7'}, rear: {rimColor: '#1C1D20', spokeColor: '#9CA1A7'}},
  // Episode 9, the custom R15 (colours in bikes/r15CustomPaint.ts): ten slim spokes, 282 mm petal front disc with the
  // caliper behind the fork leg, 220 mm rear disc
  ...Object.fromEntries(
    (['greypink', 'pink'] as const).map((l) => {
      const c = R15_PAINT[l];
      const w = {style: 'alloy10' as const, rimColor: c.rim, spokeColor: c.spoke, rimStripe: c.rimLine, discColor: '#A9ADB2'};
      return [`r15:${l}`, {front: {...w, discR: 14.1, caliperAngle: -168, caliperColor: c.caliper, discPetal: true}, rear: {...w, discR: 11, caliperAngle: -140, caliperColor: '#34373C'}}];
    }),
  ),
};

const ART: Record<BikeVariant, React.FC<ArtProps>> = {
  ronin: RoninArt,
  sport: SportArt,
  adventure: AdventureArt,
  tourer: TourerArt,
  himalayan: HimalayanArt,
  ktm390adv: Ktm390AdvArt,
  classic: ClassicArt,
  xtreme125: Xtreme125Art,
  speed400: Speed400Art,
  cb350rs: Cb350rsArt,
  r15: R15Art,
  xpulse210: Xpulse210Art,
  hunter350: Hunter350Art,
  scrambler400x: Scrambler400xArt,
  guerrilla450: Guerrilla450Art,
  rtr310: Rtr310Art,
};

/** Suspension bob (cm, + = body down). Single-cylinder idle thump at rest, road texture at speed. */
export const suspensionBob = (variant: BikeVariant, frame: number, speed: number) => {
  const seed = {ronin: 1, sport: 2, adventure: 3, tourer: 4, himalayan: 5, ktm390adv: 6, classic: 7, xtreme125: 8, speed400: 9, cb350rs: 10, r15: 11, xpulse210: 12, hunter350: 13, scrambler400x: 14, guerrilla450: 15, rtr310: 16}[variant];
  // big long-stroke singles thump a little more at idle (Classic, CB350RS, Ronin, Himalayan)
  const thump = variant === 'ronin' || variant === 'classic' || variant === 'cb350rs' || variant === 'hunter350' ? 0.12 : variant === 'himalayan' ? 0.09 : 0.06;
  const idle = Math.sin(frame * 2.1 + seed) * thump;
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
  /** paint scheme id (see LIVERIES in geometry.ts); undefined = the variant's default look */
  livery?: string;
  /** the six cast bikes: 'low' drops bolts, seams and hoses for small bikes (default 'full') */
  detail?: DetailLevel;
  /** custom R15 only: draw the left flank (same axes; mirror with scale(-1 1) to face left). Default 'right' */
  side?: 'right' | 'left';
  /** custom R15 only: side stand down (parked) */
  stand?: boolean;
};

/** The dark patches right under the tyres that glue a bike to the road (ronin, r15). */
const DETAILED: Partial<Record<BikeVariant, true>> = {ronin: true, r15: true, cb350rs: true, classic: true, himalayan: true, xpulse210: true, hunter350: true, scrambler400x: true, guerrilla450: true, rtr310: true};
const ContactShadow: React.FC<{variant: BikeVariant}> = ({variant}) =>
  DETAILED[variant] ? (
    <g fill="#0D0D0D">
      <ellipse cx={0} cy={0.3} rx={13} ry={1.5} opacity={0.5} />
      <ellipse cx={BIKE[variant].wheelbase} cy={0.3} rx={12} ry={1.5} opacity={0.5} />
      <ellipse cx={BIKE[variant].wheelbase / 2} cy={0.5} rx={44} ry={1.8} opacity={0.16} />
    </g>
  ) : null;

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
  livery,
  detail = 'full',
  side,
  stand,
}) => {
  const spec = BIKE[variant];
  const fine = detail === 'full' && !!DETAILED[variant] && livery !== 'stock';
  const base = WHEELS[variant];
  const custom = variant === 'r15' && isR15Custom(livery);
  const lw = livery ? WHEEL_LIVERY[`${variant}:${livery}`] : undefined;
  const w = lw ? {front: {...base.front, ...lw.front}, rear: {...base.rear, ...lw.rear}} : base;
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
      discR={custom && side === 'left' ? 0 : cfg.discR}
      caliperAngle={cfg.caliperAngle}
      caliperColor={cfg.caliperColor}
      discColor={cfg.discColor}
      discPetal={cfg.discPetal}
      detail={fine}
    />
  );
  const Art = ART[variant];
  if (custom) {
    return (
      <g>
        {shadow ? <ellipse cx={spec.wheelbase / 2} cy={0.4} rx={spec.length * 0.55} ry={3.2} fill="#0D0D0D" opacity={0.22} /> : null}
        {shadow ? <ContactShadow variant={variant} /> : null}
        <R15CustomArt frame={frame} bob={b} lights={lights} livery={livery} detail={detail} side={side} stand={stand} rearWheel={mkWheel(w.rear, 0, spec.rearR)} frontWheel={mkWheel(w.front, spec.wheelbase, spec.frontR)} />
      </g>
    );
  }
  return (
    <g>
      {shadow ? (
        <ellipse cx={spec.wheelbase / 2} cy={0.4} rx={spec.length * 0.55} ry={3.2} fill="#0D0D0D" opacity={0.22} />
      ) : null}
      {shadow ? <ContactShadow variant={variant} /> : null}
      <Art
        frame={frame}
        bob={b}
        lights={lights}
        livery={livery}
        detail={detail}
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
  /** paint scheme id (see LIVERIES in geometry.ts); undefined = the variant's default look */
  livery?: string;
  /** ART-V3 rider acting (looks with traits only): mood / gaze / dust / stop / idle / luggage, see v3ride/acting */
  act?: RideActingProps;
  /** ART-V3: an emotion mark beside the rider's helmet (follows the head): {kind, at, dur?, side?} */
  emote?: RideEmote;
  /** see MotorcycleProps.detail */
  detail?: DetailLevel;
  /** see MotorcycleProps.side (custom R15 only; the rider is the same from both flanks) */
  side?: 'right' | 'left';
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
  livery,
  act,
  emote,
  detail,
  side,
}) => {
  const spec = BIKE[variant];
  const bob = suspensionBob(variant, frame, speed);
  const p = pose ?? spec.pose;
  const riderT = `translate(0 ${bob})`;
  return (
    <g>
      {shadow ? <ellipse cx={spec.wheelbase / 2} cy={0.4} rx={spec.length * 0.55} ry={3.2} fill="#0D0D0D" opacity={0.22} /> : null}
      {shadow ? <ContactShadow variant={variant} /> : null}
      <g transform={`rotate(${lean} ${spec.wheelbase / 2} 0)`}>
        {look ? (
          <g transform={riderT}>
            <RiderSide look={look} pose={p} frame={frame} headTilt={headTilt} part="far" {...act} />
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
          livery={livery}
          detail={detail}
          side={side}
        />
        {look ? (
          <g transform={riderT}>
            <RiderSide look={look} pose={p} frame={frame} headTilt={headTilt} part="body" {...act} />
            <RiderSide look={look} pose={p} frame={frame} headTilt={headTilt} part="near" {...act} emote={emote} />
          </g>
        ) : null}
      </g>
    </g>
  );
};
