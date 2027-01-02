import '@fontsource-variable/archivo/wdth.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';
import '@fontsource/inter/900.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/800.css';
import '@fontsource/jetbrains-mono/700.css';
import {continueRender, delayRender} from 'remotion';

let started = false;
/** Block rendering until every brand font face is loaded (deterministic frames). */
export const ensureFonts = () => {
  if (started || typeof document === 'undefined') return;
  started = true;
  const handle = delayRender('Loading brand fonts');
  Promise.all([
    document.fonts.load('900 100px "Archivo Variable"'),
    document.fonts.load('800 100px Inter'),
    document.fonts.load('900 100px Inter'),
    document.fonts.load('700 100px Inter'),
    document.fonts.load('700 100px "JetBrains Mono"'),
    document.fonts.load('500 100px "JetBrains Mono"'),
    document.fonts.load('500 100px Poppins'),
    document.fonts.load('600 100px Poppins'),
    document.fonts.load('800 100px Poppins'),
  ])
    .then(() => continueRender(handle))
    .catch(() => continueRender(handle));
};
