import {VIDEO} from '../brand/tokens';

/** seconds -> frames */
export const sec = (s: number) => Math.round(s * VIDEO.fps);
