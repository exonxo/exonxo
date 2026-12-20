/**
 * R4GE brand + series tokens. Every component reads from here so a future
 * episode (or a rebrand) only touches this file.
 */
export const VIDEO = {width: 1080, height: 1920, fps: 30} as const;

export const COLORS = {
  bg: '#0D0D0D',
  red: '#FF3B2A', // sampled from R4GE_Transparent__red.png (brief said #FF3030; brand file wins)
  redSticker: '#FF3725', // sampled from Red_r4ge_sticker.png
  logoCharcoal: '#262626', // sampled from R4GE_Transparent__black.png
  redDeep: '#B81A1A',
  white: '#F5F5F5',
  grey: '#888888',
  green: '#35D07F',
  amber: '#FFBE32', // caution (ep01 v2 brief)
  ink: '#0D0D0D',
  // Comic environment neutrals (ink & halftone style)
  paper: '#EDE7DC',
  paperShade: '#D9D0C1',
  asphalt: '#3A3A3C',
  asphaltDark: '#2A2A2C',
  steel: '#BFC3C7',
  // Character colours
  broBlue: '#2E6BFF',
  broBlueLight: '#6FA0FF',
  broBlueDark: '#1838A8',
  visorBlue: '#3FD3FF',
  visorPurple: '#8B5CFF',
  gold: '#D9A53A',
  hiVis: '#F2C230',
} as const;

/**
 * Horizon is not freely redistributable, so the repo ships Archivo Expanded
 * (wide grotesque, very close in feel). Drop Horizon into public/fonts and set
 * HAS_HORIZON = true to switch every headline over.
 */
export const HAS_HORIZON = false;
export const FONTS = {
  headline: HAS_HORIZON ? 'Horizon, "Archivo Variable", sans-serif' : '"Archivo Variable", sans-serif',
  headlineStretch: HAS_HORIZON ? '100%' : '125%',
  body: 'Inter, sans-serif',
  mono: '"JetBrains Mono", monospace',
} as const;

/**
 * Instagram Reels / YouTube Shorts UI overlays. Keep critical text inside.
 * top: status + "Reels" header, bottom: caption/username/audio row,
 * right: like/comment/share rail.
 */
export const SAFE = {top: 250, bottom: 420, left: 70, right: 160} as const;
export const SAFE_RECT = {
  x: SAFE.left,
  y: SAFE.top,
  w: VIDEO.width - SAFE.left - SAFE.right,
  h: VIDEO.height - SAFE.top - SAFE.bottom,
};
