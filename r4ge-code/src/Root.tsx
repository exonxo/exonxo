import React from 'react';
import {AbsoluteFill, Composition, Img, staticFile} from 'remotion';
import {VIDEO} from './brand/tokens';
import {ensureFonts} from './brand/fonts';
import {SvgDefs} from './components/fx/SvgDefs';
import {Episode01, EP01_DEFAULTS} from './episodes/ep01/Episode01';
import {Ep01Cover, Ep01CoverColour} from './episodes/ep01/Cover';
import {Episode02, EP02_DEFAULTS} from './episodes/ep02/Episode02';
import {EP02_DURATION} from './episodes/ep02/timeline';
import {Episode03, EP03_DEFAULTS} from './episodes/ep03/Episode03';
import {EP03_DURATION} from './episodes/ep03/timeline';
import {Episode03b, EP03B_DEFAULTS} from './episodes/ep03b/Episode03b';
import {EP03_DURATION as EP03B_DURATION} from './episodes/ep03b/timeline';
import {Episode04, Episode04Audio, EP04_DEFAULTS} from './episodes/ep04/Episode04';
import {EP04_DURATION} from './episodes/ep04/timeline';
import {Ep04Cover} from './episodes/ep04/Cover';
import {Episode05, Episode05Audio, EP05_DEFAULTS} from './episodes/ep05/Episode05';
import {EP05_DURATION} from './episodes/ep05/timeline';
import {Ep05Cover} from './episodes/ep05/Cover';
import {Short01, Short01Audio, SHORT01_DEFAULTS} from './episodes/short01/Short01';
import {Short02, Short02Audio, SHORT02_DEFAULTS} from './episodes/short02/Short02';
import {Short02Cover} from './episodes/short02/Cover';
import {Episode06, Episode06Audio, EPISODE06_DEFAULTS} from './episodes/ep06/Episode06';
import {Ep06Cover} from './episodes/ep06/Cover';
import {Ep07Cover} from './episodes/ep07/Cover';
import {Ep08Cover} from './episodes/ep08/Cover';
import {Episode07, Episode07Audio, EPISODE07_DEFAULTS} from './episodes/ep07/Episode07';
import {Episode08, Episode08Audio, EPISODE08_DEFAULTS} from './episodes/ep08/Episode08';
import {Episode09, Episode09Audio, EPISODE09_DEFAULTS} from './episodes/ep09/Episode09';
import {EP09_DURATION} from './episodes/ep09/timeline';
import {Episode10, Episode10Audio, EPISODE10_DEFAULTS} from './episodes/ep10/Episode10';
import {EP10_DURATION} from './episodes/ep10/timeline';
import {Ep10Cover} from './episodes/ep10/Cover';
import {Episode12, Episode12Audio, EPISODE12_DEFAULTS} from './episodes/ep12/Episode12';
import {EP12_DURATION} from './episodes/ep12/timeline';
import {Episode11, Episode11Audio, EPISODE11_DEFAULTS} from './episodes/ep11/Episode11';
import {EP11_DURATION} from './episodes/ep11/timeline';
import {Ep11Cover} from './episodes/ep11/Cover';
import {Ep12Cover} from './episodes/ep12/Cover';
import {NewYearRide2027, NewYearRide2027Audio, NYR_DEFAULTS} from './episodes/nyr27/NewYearRide2027';
import {Merch01, Merch01Audio, MERCH01_DEFAULTS} from './episodes/merch01/Merch01';
import {M1_DURATION} from './episodes/merch01/timeline';
import {Cover as NewYearRide2027Cover} from './episodes/nyr27/Cover';
import {NYR_DURATION} from './episodes/nyr27/timeline';
import {EP08_DURATION} from './episodes/ep08/timeline';
import {EP06_DURATION} from './episodes/ep06/timeline';
import {EP07_DURATION} from './episodes/ep07/timeline';
import {SHORT02_DURATION} from './episodes/short02/timeline';
import {Short01Cover} from './episodes/short01/Cover';
import {SHORT01_DURATION} from './episodes/short01/timeline';
import {Ep03Cover} from './episodes/ep03/Cover';
import {Ep02Cover} from './episodes/ep02/Cover';
import {Ep01HookCover} from './episodes/ep01/HookCover';
import {Ep02HookCover} from './episodes/ep02/HookCover';
import {Episode01 as Episode01V1, EP01_DEFAULTS as EP01V1_DEFAULTS} from './episodes/ep01v1/Episode01';
import {Ep01Cover as Ep01V1Cover} from './episodes/ep01v1/Cover';
import {EP01_DURATION as EP01V1_DURATION} from './episodes/ep01v1/timeline';
import {EP01_DURATION} from './episodes/ep01/timeline';
import {EpisodeTemplate} from './episodes/_template/EpisodeTemplate';
import {EPISODE_DURATION as TEMPLATE_DURATION} from './episodes/_template/timeline';
import {previews as vehicles} from './dev/vehicles.preview';
import {previews as characters} from './dev/characters.preview';
import {previews as env} from './dev/env.preview';
import {previews as audio} from './dev/audio.preview';
import {previews as hud} from './dev/hud.preview';
import {previews as signals} from './dev/signals.preview';
import {previews as formation} from './dev/formation.preview';
import {previews as roadkit} from './dev/roadkit.preview';
import {previews as bikes2} from './dev/bikes2.preview';
import {previews as cast2} from './dev/cast2.preview';
import {previews as env2} from './dev/env2.preview';
import {previews as hud2} from './dev/hud2.preview';
import {previews as env3} from './dev/env3.preview';
import {previews as rider3} from './dev/rider3.preview';
import {previews as char3} from './dev/char3.preview';
import {previews as ride3v} from './dev/ride3v.preview';
import {previews as edu3} from './dev/edu3.preview';
import {previews as emote} from './dev/emote.preview';
import {previews as ronin3} from './dev/ronin3.preview';
import {previews as bikeviews} from './components/moto/sheet/previews';
import {previews as art4} from './dev/art4.preview';
import {ep08Previews as ep08} from './components/moto/sheet/ep08';
import {ep09R15Previews} from './components/moto/sheet/ep09r15';
import {ep09Previews as ep09} from './components/moto/sheet/ep09';
import {BikeSheet} from './components/moto/sheet/BikeSheet';
import {previews as ep09envA} from './episodes/ep09/dev';
import {shootPreviews} from './episodes/ep09/shootDev';
import {Ep09Cover} from './episodes/ep09/Cover';
const ep09env = [...ep09envA, ...shootPreviews];
import {previews9c} from './episodes/ep09/dev9c';
// Episode 09 props and poses (check sheets)
import {previews as ep09props} from './dev/ep09props.preview';

ensureFonts();

const withDefs = (C: React.FC): React.FC => () => (
  <AbsoluteFill style={{background: '#0D0D0D'}}>
    <SvgDefs />
    <C />
  </AbsoluteFill>
);

/** Logo proof: the wordmark is ALWAYS the supplied PNG, never typeset. */
const Smoke: React.FC = () => (
  <AbsoluteFill style={{background: '#0D0D0D', flexDirection: 'column'}}>
    <SvgDefs />
    <div style={{flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <Img src={staticFile('brand/r4ge-logo-white.png')} style={{width: 780}} />
    </div>
    <div style={{flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0D0D0D'}}>
      <Img src={staticFile('brand/r4ge-logo-red.png')} style={{width: 780}} />
    </div>
    <div style={{flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F5F5F5'}}>
      <Img src={staticFile('brand/r4ge-logo-black.png')} style={{width: 780}} />
    </div>
    <div style={{flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#262626'}}>
      <Img src={staticFile('brand/r4ge-sticker.png')} style={{width: 780}} />
    </div>
  </AbsoluteFill>
);

const groups = {vehicles, characters, env, audio, hud, signals, formation, roadkit, bikes2, cast2, env2, hud2, env3, rider3, ride3v, edu3, emote, ronin3, char3, bikeviews, art4, ep08, ep09: [...ep09, ...ep09R15Previews]};

export const RemotionRoot: React.FC = () => (
  <>
    {/* ── Episode 01 ── render: npx remotion render Ep01 out/R4GE-Code-Ep01.mp4 */}
    <Composition id="Ep01" component={Episode01} durationInFrames={EP01_DURATION} defaultProps={EP01_DEFAULTS} {...VIDEO} />
    <Composition id="Ep01Cover" component={Ep01Cover} durationInFrames={1} {...VIDEO} />
    <Composition id="Ep01HookCover" component={Ep01HookCover} durationInFrames={1} {...VIDEO} />
    <Composition id="Ep01CoverColour" component={Ep01CoverColour} durationInFrames={1} {...VIDEO} />
    {/* ── Episode 02 ── render: npx remotion render Ep02 out/R4GE-Code-Ep02.mp4 */}
    <Composition id="Ep02" component={Episode02} durationInFrames={EP02_DURATION} defaultProps={EP02_DEFAULTS} {...VIDEO} />
    <Composition id="Ep02Cover" component={Ep02Cover} durationInFrames={1} {...VIDEO} />
    <Composition id="Ep02HookCover" component={Ep02HookCover} durationInFrames={1} {...VIDEO} />
    {/* ── Episode 03 ── render: npx remotion render Ep03 out/R4GE-Code-Ep03.mp4 */}
    <Composition id="Ep03" component={Episode03} durationInFrames={EP03_DURATION} defaultProps={EP03_DEFAULTS} {...VIDEO} />
    {/* Ep03 v2 (faster cut, ART-V3): npx remotion render Ep03b out/R4GE-Code-Ep03-v2.mp4 */}
    <Composition id="Ep03b" component={Episode03b} durationInFrames={EP03B_DURATION} defaultProps={EP03B_DEFAULTS} {...VIDEO} />
    {/* Ep04 emergency braking: npx remotion render Ep04 out/R4GE-Code-Ep04.mp4 */}
    <Composition id="Ep04" component={Episode04} durationInFrames={EP04_DURATION} defaultProps={EP04_DEFAULTS} {...VIDEO} />
    <Composition id="Ep04Audio" component={Episode04Audio} durationInFrames={EP04_DURATION} defaultProps={EP04_DEFAULTS} {...VIDEO} />
    <Composition id="Ep04Cover" component={Ep04Cover} durationInFrames={1} {...VIDEO} />
    {/* Ep05 engine braking & rev matching: npx remotion render Ep05 out/R4GE-Code-Ep05.mp4 */}
    <Composition id="Ep05" component={Episode05} durationInFrames={EP05_DURATION} defaultProps={EP05_DEFAULTS} {...VIDEO} />
    <Composition id="Ep05Audio" component={Episode05Audio} durationInFrames={EP05_DURATION} defaultProps={EP05_DEFAULTS} {...VIDEO} />
    <Composition id="Ep05Cover" component={Ep05Cover} durationInFrames={1} {...VIDEO} />
    {/* Short 01 "1 second = 17 metres" (single-lesson Reel): npx remotion render Short01 out/R4GE-Code-Short01.mp4 */}
    <Composition id="Short01" component={Short01} durationInFrames={SHORT01_DURATION} defaultProps={SHORT01_DEFAULTS} {...VIDEO} />
    <Composition id="Short01Cover" component={Short01Cover} durationInFrames={1} {...VIDEO} />
    <Composition id="Short01Audio" component={Short01Audio} durationInFrames={SHORT01_DURATION} defaultProps={SHORT01_DEFAULTS} {...VIDEO} />
    {/* Short 02 "How to stop fast": npx remotion render Short02 out/R4GE-Code-Short02.mp4 */}
    <Composition id="Short02" component={Short02} durationInFrames={SHORT02_DURATION} defaultProps={SHORT02_DEFAULTS} {...VIDEO} />
    <Composition id="Short02Cover" component={Short02Cover} durationInFrames={1} {...VIDEO} />
    {/* Ep06 "Cornering 101": npx remotion render Episode06 out/R4GE-Code-Ep06.mp4 */}
    {/* Ep07 "The Worst Place for a New Rider": npx remotion render Episode07 out/R4GE-Code-Ep07.mp4 */}
    <Composition id="Episode06" component={Episode06} durationInFrames={EP06_DURATION} defaultProps={EPISODE06_DEFAULTS} {...VIDEO} />
    <Composition id="Episode07" component={Episode07} durationInFrames={EP07_DURATION} defaultProps={EPISODE07_DEFAULTS} {...VIDEO} />
    <Composition id="Episode06Audio" component={Episode06Audio} durationInFrames={EP06_DURATION} defaultProps={EPISODE06_DEFAULTS} {...VIDEO} />
    <Composition id="Episode07Audio" component={Episode07Audio} durationInFrames={EP07_DURATION} defaultProps={EPISODE07_DEFAULTS} {...VIDEO} />
    {/* Ep08 "100% Coming, Bro.": npx remotion render Episode08 out/R4GE-Code-Ep08.mp4 */}
    <Composition id="Episode08" component={Episode08} durationInFrames={EP08_DURATION} defaultProps={EPISODE08_DEFAULTS} {...VIDEO} />
    <Composition id="Episode08Audio" component={Episode08Audio} durationInFrames={EP08_DURATION} defaultProps={EPISODE08_DEFAULTS} {...VIDEO} />
    <Composition id="Ep06Cover" component={Ep06Cover} durationInFrames={1} {...VIDEO} />
    <Composition id="Ep07Cover" component={Ep07Cover} durationInFrames={1} {...VIDEO} />
    <Composition id="Ep08Cover" component={Ep08Cover} durationInFrames={1} {...VIDEO} />
    <Composition id="Ep09Cover" component={Ep09Cover} durationInFrames={1} {...VIDEO} />
    {/* Ep09 "When a Female Rider Joins the Group" */}
    <Composition id="Episode09" component={Episode09} durationInFrames={EP09_DURATION} defaultProps={EPISODE09_DEFAULTS} {...VIDEO} />
    <Composition id="Episode09Audio" component={Episode09Audio} durationInFrames={EP09_DURATION} defaultProps={EPISODE09_DEFAULTS} {...VIDEO} />
    {/* Ep10 "Your First Long-Distance Solo Ride": npx remotion render Episode10 out/R4GE-Code-Ep10.mp4 */}
    <Composition id="Episode10" component={Episode10} durationInFrames={EP10_DURATION} defaultProps={EPISODE10_DEFAULTS} {...VIDEO} />
    <Composition id="Episode10Audio" component={Episode10Audio} durationInFrames={EP10_DURATION} defaultProps={EPISODE10_DEFAULTS} {...VIDEO} />
    <Composition id="Ep10Cover" component={Ep10Cover} durationInFrames={1} {...VIDEO} />
    {/* Ep11 "Clutch In or Clutch Out?": npx remotion render Episode11 out/R4GE-Code-Ep11.mp4 */}
    <Composition id="Episode11" component={Episode11} durationInFrames={EP11_DURATION} defaultProps={EPISODE11_DEFAULTS} {...VIDEO} />
    <Composition id="Episode11Audio" component={Episode11Audio} durationInFrames={EP11_DURATION} defaultProps={EPISODE11_DEFAULTS} {...VIDEO} />
    {/* Ep12 "Can Traffic Police Fine You for Using an Intercom?": npx remotion render Episode12 out/R4GE-Code-Ep12.mp4 */}
    <Composition id="Episode12" component={Episode12} durationInFrames={EP12_DURATION} defaultProps={EPISODE12_DEFAULTS} {...VIDEO} />
    <Composition id="Episode12Audio" component={Episode12Audio} durationInFrames={EP12_DURATION} defaultProps={EPISODE12_DEFAULTS} {...VIDEO} />
    <Composition id="Ep12Cover" component={Ep12Cover} durationInFrames={1} {...VIDEO} />
    {/* Jersey promo "THE DROP", made by Clatic (not an episode): needs public/merch-local, see docs/MERCH-01-JERSEY.md */}
    <Composition id="Merch01" component={Merch01} durationInFrames={M1_DURATION} defaultProps={MERCH01_DEFAULTS} {...VIDEO} />
    <Composition id="Merch01Audio" component={Merch01Audio} durationInFrames={M1_DURATION} defaultProps={MERCH01_DEFAULTS} {...VIDEO} />
    {/* Announcement film "NEW YEAR RIDE 2027" (not an episode): npx remotion render NewYearRide2027 out/R4GE-New-Year-Ride-2027.mp4 */}
    <Composition id="NewYearRide2027" component={NewYearRide2027} durationInFrames={NYR_DURATION} defaultProps={NYR_DEFAULTS} {...VIDEO} />
    <Composition id="NewYearRide2027Audio" component={NewYearRide2027Audio} durationInFrames={NYR_DURATION} defaultProps={NYR_DEFAULTS} {...VIDEO} />
    <Composition id="NewYearRide2027Cover" component={NewYearRide2027Cover} durationInFrames={1} {...VIDEO} />
    <Composition id="Ep11Cover" component={Ep11Cover} durationInFrames={1} {...VIDEO} />
    <Composition id="Ep09Meetup" lazyComponent={() => import('./episodes/ep09/devMeetup')} durationInFrames={EP09_DURATION} {...VIDEO} />
    <Composition id="Short02Audio" component={Short02Audio} durationInFrames={SHORT02_DURATION} defaultProps={SHORT02_DEFAULTS} {...VIDEO} />
    <Composition id="Ep03Cover" component={Ep03Cover} durationInFrames={1} {...VIDEO} />
    {/* ── Episode 01 v1 (previous version, frozen: "Bro Thinks He's the Main Character") ── */}
    <Composition id="Ep01V1" component={Episode01V1} durationInFrames={EP01V1_DURATION} defaultProps={EP01V1_DEFAULTS} {...VIDEO} />
    <Composition id="Ep01V1Cover" component={Ep01V1Cover} durationInFrames={1} {...VIDEO} />
    <Composition id="EpTemplate" component={EpisodeTemplate} durationInFrames={TEMPLATE_DURATION} {...VIDEO} />
    {/* bike character sheets: frame 0 = the Captain's bike, frame 1 = the R15 rider's bike */}
    <Composition id="BikeSheet" component={BikeSheet} durationInFrames={7} {...VIDEO} />
    <Composition id="Smoke" component={Smoke} durationInFrames={30} {...VIDEO} />
    {/* Ep09 environment sheets (viewpoint lay-by, country ride, meetup check) */}
    {ep09env.map((p) => <Composition key={p.id} id={p.id} component={withDefs(p.component)} durationInFrames={p.durationInFrames} {...VIDEO} />)}
    {previews9c.map((p) => <Composition key={p.id} id={p.id} component={withDefs(p.component)} durationInFrames={p.durationInFrames} {...VIDEO} />)}
    {Object.entries(groups).flatMap(([g, list]) =>
      list.map((p) => (
        <Composition key={`${g}-${p.id}`} id={`dev-${g}-${p.id}`} component={withDefs(p.component)} durationInFrames={p.durationInFrames} {...VIDEO} />
      )),
    )}
    {/* Episode 09 props and poses: dev-ep09props-<id> */}
    {ep09props.map((p) => (
      <Composition key={`ep09props-${p.id}`} id={`dev-ep09props-${p.id}`} component={withDefs(p.component)} durationInFrames={p.durationInFrames} {...VIDEO} />
    ))}
  </>
);
