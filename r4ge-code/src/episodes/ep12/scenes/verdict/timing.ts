import {B, lWordOf} from '../../timeline';

/** Scene 9 "verdict", LOCAL frames. Cards.tsx draws [0, CUT.ride), Safe.tsx draws [CUT.ride, end). Hard cuts. */
const b = B.verdict;
export const V2 = b.e12_v2_answer, V3 = b.e12_v3_earphones, V4 = b.e12_v4_low, V5 = b.e12_v5_setup;
/** local frame on which a spoken word starts: w('v2_answer', 'BAN'); the third argument skips that many words */
export const w = (id: 'v2_answer' | 'v3_earphones' | 'v4_low' | 'v5_setup', word: string, after = 0) => lWordOf('verdict', `e12_${id}`, word, after);
export const CUT = {ears: V3.from - 8, ride: V4.from - 9, setup: V5.from - 15};
export const END = b.hold.from + b.hold.len;
