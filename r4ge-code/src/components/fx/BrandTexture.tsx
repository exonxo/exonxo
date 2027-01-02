import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {POST} from '../../brand/tokens';

/**
 * Textures of the R4GE post look (see the style sheet).
 * - WordmarkWall: the white wordmark PNG used as a repeating mask, filled charcoal-raised, rotated:
 *   the wall behind every charcoal post. Static, so it costs one raster.
 * - Halftone: a dot screen in the halftone red, heaviest in one corner and fading out (red grounds).
 * The R4GE mark is never typeset: the wall is built from the PNG.
 */
export const WordmarkWall: React.FC<{color?: string; tile?: number; angle?: number; opacity?: number}> = ({
  color = POST.charcoalRaised,
  tile = 250,
  angle = -16,
  opacity = 1,
}) => {
  const url = `url(${staticFile('brand/r4ge-wordmark-white.png')})`;
  const tileH = Math.round((tile * 699) / 3654);
  const mask: React.CSSProperties = {
    WebkitMaskImage: url,
    maskImage: url,
    WebkitMaskSize: `${tile}px ${tileH}px`,
    maskSize: `${tile}px ${tileH}px`,
    WebkitMaskRepeat: 'repeat',
    maskRepeat: 'repeat',
    // a gap between rows/columns so it reads as rows of the mark, as on the posts
    WebkitMaskPosition: '0 0',
  };
  return (
    <AbsoluteFill style={{overflow: 'hidden', opacity}}>
      <div
        style={{
          position: 'absolute',
          left: '-40%',
          top: '-25%',
          width: '180%',
          height: '150%',
          transform: `rotate(${angle}deg)`,
          background: color,
          ...mask,
        }}
      />
    </AbsoluteFill>
  );
};

/** Dot screen. `at` = the corner (in % of the box) where dots are heaviest. */
export const Halftone: React.FC<{color?: string; pitch?: number; at?: string; reach?: string; style?: React.CSSProperties}> = ({
  color = POST.halftone,
  pitch = 12,
  at = '100% 0%',
  reach = '120% 95%',
  style,
}) => {
  const fade = `radial-gradient(${reach} at ${at}, rgba(0,0,0,1) 0%, rgba(0,0,0,0.6) 40%, rgba(0,0,0,0) 78%)`;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: `radial-gradient(circle, ${color} 34%, rgba(198,29,11,0) 38%) 0 0 / ${pitch}px ${pitch}px`,
        WebkitMaskImage: fade,
        maskImage: fade,
        pointerEvents: 'none',
        ...style,
      }}
    />
  );
};

/** High-contrast black-and-white treatment for illustrated riders (the posts' B&W photography). */
export const BW_FILTER = 'grayscale(1) contrast(1.25) brightness(0.95)';
