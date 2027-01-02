import {COLORS} from '../../../brand/tokens';

/** The four verdict classes of the research, one colour and one word each, everywhere in Ep12. */
export const CLASS = {
  green: {label: 'ALLOWED', color: '#3FAE6A', ink: '#0E2417'},
  red: {label: 'BANNED', color: COLORS.red, ink: '#FFFFFF'},
  amber: {label: 'UNCLEAR', color: '#F2A93B', ink: '#1C1407'},
  grey: {label: 'NO RULE FOUND', color: '#8E8E93', ink: '#121214'},
} as const;
export type ClassKey = keyof typeof CLASS;
