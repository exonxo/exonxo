import {RiderLook} from '../looks';
/** Visor paint for a look (gradients live in SvgDefs). */
export const visorFill = (look: RiderLook) =>
  look.helmet.visor === 'iridescent' ? 'url(#visor-bro)' : look.helmet.visor === 'dark' ? 'url(#visor-dark)' : '#4C5662';
export const shellFill = (look: RiderLook) => (look.helmet.gradientId ? `url(#${look.helmet.gradientId})` : look.helmet.base);
