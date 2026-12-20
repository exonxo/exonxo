import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setCodec('h264');
Config.setCrf(18);
Config.setPixelFormat('yuv420p');
Config.setAudioCodec('aac');
Config.setAudioBitrate('256k');
Config.setConcurrency(4);
// In the cloud container we reuse the preinstalled Chromium. Locally, delete this
// line (or set R4GE_CHROME) and Remotion downloads its own headless shell.
if (process.env.R4GE_CHROME) {
  Config.setBrowserExecutable(process.env.R4GE_CHROME);
}
