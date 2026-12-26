import React from 'react';

/**
 * THE TRAFFIC OFFICER (Ep12; fictional): white half-face helmet, dark goggles, a thick moustache, face visible below
 * the goggles. No name plate, no badge, no crest, no lettering. Same units as RiderFront: cm, origin between the
 * feet, y up is negative. INTERFACE IS FIXED (scenes are built on it); the drawing below is a stand-in.
 */
export type OfficerPose =
  | 'stand' // arms relaxed, whistle on its cord
  | 'shout' // leaning in, one arm thrown out towards the other person (viewer's right), other hand on the belt
  | 'point' // pointing at the helmet of the person on the viewer's right
  | 'stop' // the traffic STOP signal: one flat open palm raised to the front (never a fist)
  | 'wave' // waving a vehicle to the kerb: arm sweeping to the viewer's left
  | 'explain' // calm, one open hand in front at chest height
  | 'count' // calm, counting a point on the fingers
  | 'hips' // both hands on the belt
  | 'smirk'; // turned away, a fist held in front of the moustache to hide a smile
export type OfficerProps = {
  frame: number;
  pose: OfficerPose;
  /** blend source; poseMix 0 = poseFrom, 1 = pose */
  poseFrom?: OfficerPose;
  poseMix?: number;
  /** 0..1 how far the mouth is open (use officerMouth(globalFrame)) */
  mouth?: number;
  /** face and body language (eyes stay hidden behind the goggles: brows, moustache, mouth, neck, shoulders act) */
  mood?: 'angry' | 'stern' | 'calm' | 'amused';
  moodFrom?: 'angry' | 'stern' | 'calm' | 'amused';
  moodMix?: number;
  /** -1..1, + = towards the viewer's right */
  headTurn?: number;
  /** deg, + = towards the viewer's right */
  headTilt?: number;
  /** -1..1, + = down */
  headPitch?: number;
  /** deg, whole upper body, + = towards the viewer's right */
  lean?: number;
  /** 'front' or seen from behind */
  view?: 'front' | 'back';
  shadow?: boolean;
};
/** cm: use for framing close-ups */
export const OFFICER = {height: 178, headY: -161, mouthY: -150, chestY: -125, beltY: -96} as const;

export const Officer: React.FC<OfficerProps> = ({mouth = 0, headTurn = 0, headTilt = 0, lean = 0, pose}) => (
  <g stroke="#161516" strokeWidth={1}>
    <path d="M -12 0 L -14 -92 L 14 -92 L 12 0 L 2 0 L 0 -70 L -2 0 Z" fill="#8A7A55" />
    <g transform={`rotate(${lean} 0 -92)`}>
      <path d="M -24 -140 Q 0 -150 24 -140 L 17 -90 L -17 -90 Z" fill="#F4F2EC" />
      <path d={pose === 'stop' ? 'M 22 -138 L 36 -130 L 34 -168' : pose === 'shout' || pose === 'point' ? 'M 22 -138 L 62 -146' : 'M 22 -138 L 28 -100'} fill="none" stroke="#F4F2EC" strokeWidth={8} />
      <g transform={`rotate(${headTilt} 0 -148) translate(${headTurn * 3} 0)`}>
        <ellipse cx={0} cy={-158} rx={10} ry={13} fill="#B07A4E" />
        <path d="M -13 -160 Q 0 -186 13 -160 Z" fill="#FFFFFF" />
        <rect x={-10} y={-163} width={20} height={6} fill="#1A1A1C" />
        <rect x={-6} y={-153.5} width={12} height={2.6} fill="#1A1A1C" />
        <ellipse cx={0} cy={-148.6} rx={3.4} ry={0.4 + mouth * 2.4} fill="#4A1414" />
      </g>
    </g>
  </g>
);
