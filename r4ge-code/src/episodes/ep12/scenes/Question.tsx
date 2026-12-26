import React from 'react';
import {AbsoluteFill} from 'remotion';

/** Sounds this scene asks for, LOCAL frames; `kind` is mapped to a file in ../sound.ts. */
export const CUES: {at: number; kind: string}[] = [];
export const QuestionScene: React.FC = () => <AbsoluteFill style={{background: '#2A2A2C'}} />;
