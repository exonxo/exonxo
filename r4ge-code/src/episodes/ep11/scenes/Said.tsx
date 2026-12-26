import React from 'react';
import {Stub, type Cue} from './common';

/** Placeholders until the scenes are drawn. */
export const CUES_SAID: Record<'claim1' | 'claim2' | 'claim3', Cue[]> = {claim1: [], claim2: [], claim3: []};
export const Claim1Scene: React.FC = () => <Stub scene="claim1" />;
export const Claim2Scene: React.FC = () => <Stub scene="claim2" />;
export const Claim3Scene: React.FC = () => <Stub scene="claim3" />;
