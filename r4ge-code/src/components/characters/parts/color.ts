/** Colour helpers so every part derives its single shadow tone + rim from the look colours. */
const parse = (hex: string): [number, number, number] => {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = (r: number, g: number, b: number) =>
  '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');

export const mix = (a: string, b: string, t: number) => {
  const A = parse(a);
  const B = parse(b);
  return toHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
};
export const luminance = (c: string) => {
  const [r, g, b] = parse(c);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
};
/** The one shadow tone for a fill. */
export const shadowOf = (c: string) => (luminance(c) > 0.2 ? mix(c, '#0D0D0D', 0.3) : mix(c, '#000000', 0.45));
/** Lighter key-side tone (used mostly on near-black gear so it still reads). */
export const lightOf = (c: string, t = 0.16) => mix(c, '#FFFFFF', t);
export const isDark = (c: string) => luminance(c) < 0.18;
/** Darken a colour (far-side limbs). */
export const darken = (c: string, t: number) => mix(c, '#000000', t);
