import {COLORS} from '../../../brand/tokens';
/** Shared ink constants (CONTRACTS §1). */
export const INK = COLORS.ink;
export const CONTOUR = 0.95;
export const DETAIL = 0.5;
export const RIM = '#F5F1E8';
export const HT = 'url(#ht-ink)';
export const HT_WHITE = 'url(#ht-white)';
export const inkProps = {stroke: INK, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
