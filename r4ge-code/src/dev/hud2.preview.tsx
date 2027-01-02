import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {SAFE} from '../brand/tokens';
import {BW_FILTER} from '../components/fx/BrandTexture';
import {HighwaySide} from '../components/env/HighwaySide';
import {Dhaba} from '../components/env/Dhaba';
import {BigClock} from '../components/hud/ep02/BigClock';
import {EndCardEp02} from '../components/hud/ep02/EndCardEp02';
import {INTRO, IntroCard, IntroData} from '../components/hud/ep02/IntroCard';
import {ITINERARY_ROWS, Itinerary, WATER_BREAK_ROW} from '../components/hud/ep02/Itinerary';
import {ItineraryToast} from '../components/hud/ep02/ItineraryToast';
import {GroupChat, PhoneBanner} from '../components/hud/ep02/Phone';
import {TimeSkip, SpeakerTag} from '../components/hud/ep02/TimeSkip';
import {TitleCard} from '../components/hud/ep02/TitleCard';
import {CREW} from '../components/hud/ep02/common';

/** Dev previews for the Ep02 "hud2" workstream; each entry becomes composition "dev-hud2-<id>" (1080x1920, 30 fps). */

const SafeGuide: React.FC = () => (
  <>
    <div style={{position: 'absolute', left: SAFE.left, top: SAFE.top, right: SAFE.right, bottom: SAFE.bottom, border: '2px dashed rgba(255,255,255,0.28)'}} />
    {/* caption band */}
    <div style={{position: 'absolute', left: 0, right: 0, top: 1180, height: 300, background: 'rgba(255,255,255,0.05)', borderTop: '1px solid rgba(255,255,255,0.15)', borderBottom: '1px solid rgba(255,255,255,0.15)'}} />
  </>
);
const Grey: React.FC<{children?: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{background: '#7A7A7A'}}>
    <SafeGuide />
    {children}
  </AbsoluteFill>
);
/** Sample scene: the highway set, frozen and B&W (as the episode does under intro cards). */
const FrozenScene: React.FC<{bw?: boolean; time?: 'morning' | 'golden'}> = ({bw = true, time = 'morning'}) => (
  <AbsoluteFill style={{filter: bw ? BW_FILTER : undefined}}>
    <HighwaySide frame={40} scroll={600} time={time} speedBlur={0} />
  </AbsoluteFill>
);

const ItineraryFull: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Grey>
      <Itinerary frame={f} enterAt={0} exitAt={100} updates={[{row: 0, at: 30, stamp: 'DELAYED'}, {row: 1, at: 60, stamp: '8:45 AM', strike: 'time'}]} />
    </Grey>
  );
};
const ItineraryMini: React.FC = () => {
  const f = useCurrentFrame();
  const rows = [ITINERARY_ROWS[0], {...WATER_BREAK_ROW, addAt: 20}, ITINERARY_ROWS[1], ITINERARY_ROWS[2]];
  return (
    <Grey>
      <Itinerary frame={f} mode="mini" rows={rows} updates={[{row: 0, at: -20, stamp: 'DELAYED'}, {row: 1, at: 50, stamp: 'EXTENDED'}]} />
    </Grey>
  );
};
const ItineraryCrumpled: React.FC = () => {
  const f = useCurrentFrame();
  const rows = [ITINERARY_ROWS[0], WATER_BREAK_ROW, ITINERARY_ROWS[1], ITINERARY_ROWS[2]];
  return (
    <AbsoluteFill>
      <Dhaba frame={f} />
      <Itinerary frame={f} mode="crumpled" rows={rows} updates={[{row: 0, at: 0, stamp: 'DELAYED'}, {row: 1, at: 0, stamp: 'EXTENDED'}, {row: 2, at: 0, stamp: '10:15 AM', strike: 'time'}]} />
      <SafeGuide />
    </AbsoluteFill>
  );
};
const Toast: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <FrozenScene bw={false} />
      <ItineraryToast frame={f} at={6} exitAt={50} subject="DEPARTURE" status="DELAYED" tag="UPDATE #1" />
      <ItineraryToast frame={f} at={60} exitAt={110} subject="FIVE-MINUTE BREAK" status="EXTENDED" tag="UPDATE #2" />
      <SafeGuide />
    </AbsoluteFill>
  );
};
const Banner: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <FrozenScene bw={false} />
      <PhoneBanner frame={f} at={8} exitAt={70} />
      <SpeakerTag frame={f} at={40} name="LATIF" accent={CREW.LATIF.accent} pointer="left" />
      <SafeGuide />
    </AbsoluteFill>
  );
};
const Chat: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <GroupChat frame={f} />
      <SafeGuide />
    </AbsoluteFill>
  );
};
const Clock: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <FrozenScene bw={false} />
      <BigClock frame={f} keys={[{at: 4, time: '6:05'}, {at: 30, time: '6:20'}, {at: 55, time: '6:35'}, {at: 80, time: '6:45'}]} />
      <SafeGuide />
    </AbsoluteFill>
  );
};
const introFor = (d: IntroData, align: 'left' | 'right' = 'left'): React.FC => {
  const C: React.FC = () => {
    const f = useCurrentFrame();
    return (
      <AbsoluteFill>
        <FrozenScene />
        <IntroCard frame={f} at={6} data={d} align={align} />
        <SafeGuide />
      </AbsoluteFill>
    );
  };
  return C;
};
const Title: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <FrozenScene />
      <TitleCard frame={f - 4} outAt={70} />
      <SafeGuide />
    </AbsoluteFill>
  );
};
const End: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <EndCardEp02 frame={f} backdrop={<AbsoluteFill style={{opacity: 0.22}}><FrozenScene /></AbsoluteFill>} />
      <SafeGuide />
    </AbsoluteFill>
  );
};
const Skip: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <FrozenScene bw={false} time="golden" />
      <TimeSkip frame={f} at={6} exitAt={50} count={{from: 0, to: 10, dur: 16}} />
      <TimeSkip frame={f} at={60} exitAt={100} label="MEANWHILE" value="+25 MIN" rotate={5} />
      <SpeakerTag frame={f} at={20} name="PLAN" accent={CREW.PLAN.accent} on={CREW.PLAN.on} y={1088} />
      <SpeakerTag frame={f} at={30} name="NOMAD" accent={CREW.NOMAD.accent} align="right" x={920} y={1000} pointer="right" />
      <SafeGuide />
    </AbsoluteFill>
  );
};

export const previews: {id: string; component: React.FC; durationInFrames: number}[] = [
  {id: 'itinerary', component: ItineraryFull, durationInFrames: 120},
  {id: 'itinerary-mini', component: ItineraryMini, durationInFrames: 90},
  {id: 'itinerary-crumpled', component: ItineraryCrumpled, durationInFrames: 60},
  {id: 'toast', component: Toast, durationInFrames: 120},
  {id: 'banner', component: Banner, durationInFrames: 90},
  {id: 'groupchat', component: Chat, durationInFrames: 180},
  {id: 'clock', component: Clock, durationInFrames: 120},
  {id: 'intro-latif', component: introFor(INTRO.LATIF), durationInFrames: 80},
  {id: 'intro-chaprii', component: introFor(INTRO.CHAPRII, 'right'), durationInFrames: 80},
  {id: 'intro-creator', component: introFor(INTRO.CREATOR), durationInFrames: 80},
  {id: 'intro-plan', component: introFor(INTRO.PLAN, 'right'), durationInFrames: 80},
  {id: 'intro-nomad', component: introFor(INTRO.NOMAD), durationInFrames: 80},
  {id: 'title', component: Title, durationInFrames: 90},
  {id: 'endcard', component: End, durationInFrames: 180},
  {id: 'timeskip', component: Skip, durationInFrames: 110},
];
