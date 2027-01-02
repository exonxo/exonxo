import React from 'react';
import {FONTS} from '../../brand/tokens';

/**
 * Indian road signs (IRC:67 look), flat vector, no outlines beyond the sign's own border.
 * Every sign is an SVG <g> centred on (0,0) unless `standalone` is set, in which case it is
 * wrapped in its own <svg> element (for HTML overlays / AbsoluteFill layouts).
 */

export const SIGN_COLORS = {
  red: '#D42A22', // retro-reflective red sheeting (deeper than brand red)
  white: '#FAFAF7',
  black: '#141518',
  rim: '#C9CDD1', // aluminium plate edge
  post: '#B9C0C6',
  postShade: '#7E878F',
  info: '#1B1F24',
  amber: '#FFBE32',
} as const;

/** Wrap a centred <g> in a standalone <svg> of w x h px. */
const Box: React.FC<{w: number; h: number; cy?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({w, h, cy, style, children}) => (
  <svg width={w} height={h} viewBox={`${-w / 2} ${cy ?? -h / 2} ${w} ${h}`} style={{overflow: 'visible', display: 'block', ...style}}>
    {children}
  </svg>
);

const labelStyle: React.CSSProperties = {filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.45))'};

const SignLabel: React.FC<{y: number; size: number; text: string; color: string; shadow: boolean}> = ({y, size, text, color, shadow}) => (
  <text
    x={0}
    y={y}
    textAnchor="middle"
    dominantBaseline="hanging"
    fontFamily={FONTS.body}
    fontWeight={800}
    fontSize={size}
    letterSpacing={size * 0.06}
    fill={color}
    style={shadow ? labelStyle : undefined}
  >
    {text}
  </text>
);

/* ------------------------------------------------------------------------------------------ */
/* Speed limit (mandatory): white disc, red ring, black numerals                               */
/* ------------------------------------------------------------------------------------------ */

export type SpeedLimitSignProps = {
  /** the number on the sign (km/h, Indian signs show the number only) */
  limit: number;
  /** disc diameter in px (default 200) */
  size?: number;
  /** draw a galvanised post of this length (px) below the disc; 0 = no post (default) */
  post?: number;
  /** wrap in its own <svg> (for HTML layouts). Default false: returns a <g> centred on the disc. */
  standalone?: boolean;
  /** optional caption under the disc (standalone/overlay use) */
  label?: string;
  labelColor?: string;
};

export const SpeedLimitSign: React.FC<SpeedLimitSignProps> = ({limit, size = 200, post = 0, standalone = false, label, labelColor = '#F5F5F5'}) => {
  const r = size / 2;
  const ring = size * 0.105;
  const txt = String(Math.round(limit));
  const fs = size * (txt.length >= 3 ? 0.36 : 0.5);
  const pw = Math.max(4, size * 0.07);
  const labelSize = Math.max(18, size * 0.14);
  const g = (
    <g>
      {post > 0 && (
        <g>
          <rect x={-pw / 2} y={0} width={pw} height={r + post} fill={SIGN_COLORS.post} />
          <rect x={-pw / 2} y={0} width={pw * 0.35} height={r + post} fill={SIGN_COLORS.postShade} />
          {/* clamp bands behind the plate edge */}
          <rect x={-pw * 0.8} y={r * 0.55} width={pw * 1.6} height={size * 0.03} fill={SIGN_COLORS.postShade} />
        </g>
      )}
      <circle r={r} fill={SIGN_COLORS.rim} />
      <circle r={r - size * 0.012} fill={SIGN_COLORS.red} />
      <circle r={r - size * 0.012 - ring} fill={SIGN_COLORS.white} />
      {/* faint lower shade on the sheeting so it doesn't read as a flat sticker */}
      <path d={`M ${-(r - ring)} 0 A ${r - ring} ${r - ring} 0 0 0 ${r - ring} 0 Z`} fill="#000" opacity={0.035} transform={`translate(0 ${-size * 0.012})`} />
      <text
        x={0}
        y={fs * 0.355}
        textAnchor="middle"
        fontFamily={FONTS.body}
        fontWeight={800}
        fontSize={fs}
        letterSpacing={-fs * 0.03}
        fill={SIGN_COLORS.black}
      >
        {txt}
      </text>
      {label && <SignLabel y={r + (post > 0 ? post + r : 0) + size * 0.1} size={labelSize} text={label} color={labelColor} shadow />}
    </g>
  );
  if (!standalone) return g;
  const extra = label ? labelSize * 1.8 : 0;
  return (
    <Box w={size * 1.04} h={size * 1.04 + (post > 0 ? post + r : 0) + extra} cy={-size * 0.52}>
      {g}
    </Box>
  );
};

/* ------------------------------------------------------------------------------------------ */
/* Cautionary triangle pictograms (IRC:67) + a non-official poor-visibility info icon           */
/* ------------------------------------------------------------------------------------------ */

export type WarnKind = 'rightBend' | 'leftBend' | 'narrowRoad' | 'roughRoad' | 'poorVisibility';

export const WARN_LABELS: Record<WarnKind, string> = {
  rightBend: 'RIGHT BEND',
  leftBend: 'LEFT BEND',
  narrowRoad: 'NARROW ROAD AHEAD',
  roughRoad: 'ROUGH ROAD',
  poorVisibility: 'POOR VISIBILITY',
};

const S3 = Math.sqrt(3);

/** Arrow bend (IRC "right hand curve"), symbol units: triangle side = 100, centroid (0,0). */
const BendSymbol: React.FC = () => {
  // stem rises, then sweeps right; arrowhead along the end tangent
  const p0 = [-7, 25];
  const p1 = [-7, -2];
  const c = [-7, -17];
  const e = [8, -19];
  const dx = e[0] - c[0];
  const dy = e[1] - c[1];
  const l = Math.hypot(dx, dy);
  const ux = dx / l;
  const uy = dy / l;
  const head = 14;
  const half = 10.5;
  return (
    <g fill={SIGN_COLORS.black}>
      <path d={`M ${p0[0]} ${p0[1]} L ${p1[0]} ${p1[1]} Q ${c[0]} ${c[1]} ${e[0] + ux} ${e[1] + uy}`} fill="none" stroke={SIGN_COLORS.black} strokeWidth={8} strokeLinecap="butt" strokeLinejoin="round" />
      <path d={`M ${e[0] + ux * head} ${e[1] + uy * head} L ${e[0] - uy * half} ${e[1] + ux * half} L ${e[0] + uy * half} ${e[1] - ux * half} Z`} />
    </g>
  );
};

const NarrowSymbol: React.FC = () => (
  <g fill="none" stroke={SIGN_COLORS.black} strokeWidth={6.5} strokeLinejoin="miter" strokeLinecap="butt">
    <path d="M -15 25 L -15 9 L -7 -5 L -7 -22" />
    <path d="M 15 25 L 15 9 L 7 -5 L 7 -22" />
  </g>
);

const RoughSymbol: React.FC = () => (
  <g fill={SIGN_COLORS.black}>
    <path d="M -30 24 L -30 13 L -24 13 Q -17 -6 -10 13 L -7 13 Q 0 -6 7 13 L 10 13 Q 17 -6 24 13 L 30 13 L 30 24 Z" />
  </g>
);

const TriangleSign: React.FC<{size: number; children: React.ReactNode}> = ({size, children}) => {
  // geometry in symbol units (side 100, centroid at 0,0), then scaled to `size`
  const R = 100 / S3; // circumradius
  const pts = (rr: number) => [0, 1, 2].map((i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 3;
    return `${(Math.cos(a) * rr).toFixed(2)} ${(Math.sin(a) * rr).toFixed(2)}`;
  });
  const tri = (rr: number) => `M ${pts(rr).join(' L ')} Z`;
  const k = size / 100;
  // centre the bounding box (centroid sits h/6 below the bbox centre)
  const h = (100 * S3) / 2;
  return (
    <g transform={`scale(${k}) translate(0 ${(h / 6).toFixed(2)})`}>
      {/* plate edge + red border (round joins = rounded corners) */}
      <path d={tri(R - 4)} fill={SIGN_COLORS.rim} stroke={SIGN_COLORS.rim} strokeWidth={9} strokeLinejoin="round" />
      <path d={tri(R - 4.2)} fill={SIGN_COLORS.red} stroke={SIGN_COLORS.red} strokeWidth={6.5} strokeLinejoin="round" />
      <path d={tri(R - 17)} fill={SIGN_COLORS.white} stroke={SIGN_COLORS.white} strokeWidth={2} strokeLinejoin="round" />
      <g transform="translate(0 4)">{children}</g>
    </g>
  );
};

/** Non-official info icon: rounded square, headlamp + beam crossed by fog lines. */
const VisibilityIcon: React.FC<{size: number}> = ({size}) => {
  const k = size / 100;
  const a = SIGN_COLORS.amber;
  return (
    <g transform={`scale(${k})`}>
      <rect x={-46} y={-46} width={92} height={92} rx={18} fill={SIGN_COLORS.info} />
      <rect x={-43} y={-43} width={86} height={86} rx={15.5} fill="none" stroke={a} strokeWidth={3} />
      {/* headlamp (flat lens facing right) */}
      <path d="M -6 -15 Q -30 -15 -30 0 Q -30 15 -6 15 Z" fill="#F5F5F5" />
      <rect x={-6} y={-15} width={3.5} height={30} fill="#F5F5F5" />
      {/* dipped beam lines */}
      {[-11, -3.5, 4, 11.5].map((y, i) => (
        <line key={i} x1={3} y1={y} x2={30} y2={y + 6} stroke={a} strokeWidth={4} strokeLinecap="round" />
      ))}
      {/* fog: wavy line crossing the beam */}
      <path d="M 17 -24 q 5 6 0 12 q -5 6 0 12 q 5 6 0 12 q -5 6 0 12" fill="none" stroke="#F5F5F5" strokeWidth={3.6} strokeLinecap="round" />
      {/* low fog bands */}
      <path d="M -30 30 L -2 30 M 6 30 L 30 30" stroke="#F5F5F5" strokeWidth={3.2} strokeLinecap="round" opacity={0.55} />
    </g>
  );
};

export type WarnIconProps = {
  kind: WarnKind;
  /** triangle side (or square edge for poorVisibility) in px, default 220 */
  size?: number;
  /** caption under the sign; `true` = default caption for the kind */
  label?: string | true;
  labelColor?: string;
  /** soft shadow behind the caption (default true) */
  labelShadow?: boolean;
  standalone?: boolean;
};

/**
 * IRC:67 cautionary sign (red-bordered equilateral triangle, white field, black symbol) for
 * rightBend / leftBend / narrowRoad / roughRoad. `poorVisibility` is deliberately NOT a road
 * sign: a dark rounded-square info icon (headlamp + fog), so we don't invent an official sign.
 * Origin: centre of the sign's bounding box.
 */
export const WarnIcon: React.FC<WarnIconProps> = ({kind, size = 220, label, labelColor = '#F5F5F5', labelShadow = true, standalone = false}) => {
  const tri = kind !== 'poorVisibility';
  const signH = tri ? (size * S3) / 2 : size * 0.92;
  const text = label === true ? WARN_LABELS[kind] : label;
  const labelSize = Math.max(18, size * 0.105);
  const g = (
    <g>
      {kind === 'poorVisibility' ? (
        <VisibilityIcon size={size} />
      ) : (
        <TriangleSign size={size}>
          {kind === 'rightBend' && <BendSymbol />}
          {kind === 'leftBend' && (
            <g transform="scale(-1 1)">
              <BendSymbol />
            </g>
          )}
          {kind === 'narrowRoad' && <NarrowSymbol />}
          {kind === 'roughRoad' && <RoughSymbol />}
        </TriangleSign>
      )}
      {text && <SignLabel y={signH / 2 + size * 0.09} size={labelSize} text={text} color={labelColor} shadow={labelShadow} />}
    </g>
  );
  if (!standalone) return g;
  const w = Math.max(size * 1.06, text ? text.length * labelSize * 0.72 : 0);
  return (
    <Box w={w} h={signH * 1.06 + (text ? size * 0.09 + labelSize * 1.4 : 0)} cy={-signH * 0.53}>
      {g}
    </Box>
  );
};
