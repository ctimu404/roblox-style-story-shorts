import React from 'react';
import {Composition} from 'remotion';
import {StoryComp, StoryProps} from './StoryComp';

// Props come from library/remotion_pass.py (--props=props_<id>.json). These defaults only keep the Studio preview alive.
const defaults: StoryProps = {
  video: 'example_clean.mp4', duration: 10, segs: [], lines: [] as any,
  hook: {words: ['YOUR', 'HOOK', 'HERE'], accent: 2, endSeg: 1},
  slams: [], cuts: [], shaky: [], rewind: null, end: null,
} as any;

export const RemotionRoot: React.FC = () => (
  <Composition id="Story" component={StoryComp as any} fps={30} width={1080} height={1920} durationInFrames={300}
    defaultProps={defaults as any}
    calculateMetadata={({props}: any) => ({durationInFrames: Math.ceil(props.duration * 30)})} />
);
