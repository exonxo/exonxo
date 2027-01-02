/**
 * Paint of the custom R15 (Episode 9, the new rider's bike). ONE place for every colour of both schemes: the side
 * view (bikes/R15Custom.tsx), the top view (MotoTopDown.tsx) and the solid model (views/r15custom3d.tsx) all read
 * this table, so a change of shade or of the graphic here changes every view.
 *
 *  'greypink'  true to the owner's bike: matt titanium-grey bodywork (no gloss streak), hot-pink wheels, an angular
 *              slash on the side fairing and the tail that runs light pink → magenta → violet → blue, a thin
 *              pink-to-violet outline round a dark panel on top of the tank, a thin blue line along the edge of the
 *              upper fairing, smoked screen, clear-lens indicators.
 *  'pink'      the written brief ("custom pink"): pink bodywork with a gloss streak, darker pink on the recessed
 *              panels, black lower fairing, frame and engine, the same slash (it starts near-white so that it
 *              reads on pink), black wheels with a pink line on the rim.
 *
 * No maker's name, model lettering, emblem or sponsor mark in either; the plate is blank.
 */
export type R15CustomLivery = 'pink' | 'greypink';
export const R15_CUSTOM_LIVERIES: R15CustomLivery[] = ['greypink', 'pink'];
export const isR15Custom = (l?: string | null): l is R15CustomLivery => l === 'pink' || l === 'greypink';

export type R15Paint = {
  /** matt paint: no gloss streak, soft shading, dim edge light */
  matt: boolean;
  /** main body colour, its shadow tone, its lit tone, and the tone of recessed / layered panels */
  body: string; bodySh: string; bodyHi: string; bodyDeep: string;
  /** lower fairing below the crease (belly) and its shadow */
  belly: string; bellySh: string;
  /** front mudguard */
  guard: string; guardSh: string;
  /** cast wheels: rim, spokes, the lit edge of a spoke, and an optional thin line on the rim */
  rim: string; spoke: string; spokeHi: string; rimLine?: string;
  /** the slash graphic, rear end → front end */
  slash: [string, string, string, string];
  /** dark shape under the slash that lifts it off the paint (null = none) */
  slashBack: string | null;
  /** thin line along the edge of the upper fairing beside the headlight */
  accent: string;
  /** outline of the dark panel on top of the tank, rear → front */
  tankLine: [string, string];
  /** dark panel on top of the tank */
  tankPanel: string;
  /** smoked screen */
  screen: string; screenO: number;
  /** front brake caliper, bar-end weights */
  caliper: string; barEnd: string;
};

export const R15_PAINT: Record<R15CustomLivery, R15Paint> = {
  greypink: {
    matt: true,
    body: '#787C83', bodySh: '#51555C', bodyHi: '#9A9EA5', bodyDeep: '#5F636A',
    belly: '#6C7077', bellySh: '#474A51',
    guard: '#1B1C1F', guardSh: '#08080A',
    rim: '#E6399B', spoke: '#E6399B', spokeHi: '#FF8CCB',
    slash: ['#FFB3DD', '#EC3FA6', '#8F4FDB', '#3D8BF2'],
    slashBack: '#2A2C31',
    accent: '#35A7F5',
    tankLine: ['#F04CAE', '#8F4FDB'],
    tankPanel: '#33363C',
    screen: '#262A30', screenO: 0.72,
    caliper: '#1E1F22', barEnd: '#1E1F22',
  },
  pink: {
    matt: false,
    body: '#F2589F', bodySh: '#B92F74', bodyHi: '#FFA6CF', bodyDeep: '#D43F88',
    belly: '#17181B', bellySh: '#060607',
    guard: '#F2589F', guardSh: '#B92F74',
    rim: '#1C1D20', spoke: '#25272B', spokeHi: '#7C8088', rimLine: '#FF6DB4',
    slash: ['#FFF1F8', '#C253E6', '#6F4FE0', '#2F86F2'],
    slashBack: '#1B1420',
    accent: '#35A7F5',
    tankLine: ['#FFF1F8', '#8F4FDB'],
    tankPanel: '#1D1E22',
    screen: '#262A30', screenO: 0.72,
    caliper: '#1E1F22', barEnd: '#FF6DB4',
  },
};

/** where the four slash colours sit along the graphic (pink carries further than blue) */
export const SLASH_STOPS = [0, 0.42, 0.76, 1];

/** colour of the slash at t (0 = rear end, 1 = front end): the solid model has no gradients, it draws bands */
export const slashAt = (p: R15Paint, t: number): string => {
  const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const u = Math.min(0.9999, Math.max(0, t));
  const i = u < SLASH_STOPS[1] ? 0 : u < SLASH_STOPS[2] ? 1 : 2;
  const k = (u - SLASH_STOPS[i]) / (SLASH_STOPS[i + 1] - SLASH_STOPS[i]);
  const a = hex(p.slash[i]);
  const b = hex(p.slash[i + 1]);
  return '#' + a.map((v, j) => Math.round(v + (b[j] - v) * k).toString(16).padStart(2, '0')).join('');
};
