'use client';
import React, { useId } from 'react';

// Which of the seven segments (a = top, then clockwise, g = middle) light up for each digit
const LIT: Record<string, string> = {
  '0': 'abcdef',
  '1': 'bc',
  '2': 'abged',
  '3': 'abgcd',
  '4': 'fgbc',
  '5': 'afgcd',
  '6': 'afgedc',
  '7': 'abc',
  '8': 'abcdefg',
  '9': 'abcdfg',
};

// Sizes are in drawing units; the clock scales as a whole
const DIGIT_WIDTH = 100;
const HEIGHT = 180;
const THICK = 23;
const GAP = 3;
const SPACE = 20;
const COLON_WIDTH = 30;
const COLON_RADIUS = 13;

type Point = [number, number];

const across = (y: number): Point[] => {
  const left = THICK / 2 + GAP;
  const right = DIGIT_WIDTH - left;
  const half = THICK / 2;
  return [
    [left, y],
    [left + half, y - half],
    [right - half, y - half],
    [right, y],
    [right - half, y + half],
    [left + half, y + half],
  ];
};

const down = (x: number, top: number, bottom: number): Point[] => {
  const half = THICK / 2;
  return [
    [x, top],
    [x + half, top + half],
    [x + half, bottom - half],
    [x, bottom],
    [x - half, bottom - half],
    [x - half, top + half],
  ];
};

const MIDDLE = HEIGHT / 2;
const EDGE = THICK / 2;

const SEGMENTS: Record<string, Point[]> = {
  a: across(EDGE),
  b: down(DIGIT_WIDTH - EDGE, EDGE + GAP, MIDDLE - GAP),
  c: down(DIGIT_WIDTH - EDGE, MIDDLE + GAP, HEIGHT - EDGE - GAP),
  d: across(HEIGHT - EDGE),
  e: down(EDGE, MIDDLE + GAP, HEIGHT - EDGE - GAP),
  f: down(EDGE, EDGE + GAP, MIDDLE - GAP),
  g: across(MIDDLE),
};

interface PomodoroClockProps {
  minutes: number;
  seconds: number;
  onToggle: () => void;
}

const PomodoroClock: React.FC<PomodoroClockProps> = ({ minutes, seconds, onToggle }) => {
  const clipId = `clock-${useId().replace(/:/g, '')}`;
  const text = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const characters = text.split('');
  const widthOf = (character: string) => (character === ':' ? COLON_WIDTH : DIGIT_WIDTH);
  const width =
    characters.reduce((sum, character) => sum + widthOf(character), 0) + SPACE * (characters.length - 1);

  // The clip is described in fractions of the element's box, so it follows any screen size
  let offset = 0;
  const shapes = characters.map((character, index) => {
    const x = offset;
    offset += widthOf(character) + SPACE;

    if (character === ':') {
      return [MIDDLE - 34, MIDDLE + 34].map((y) => (
        <ellipse
          key={`${index}-${y}`}
          cx={(x + COLON_WIDTH / 2) / width}
          cy={y / HEIGHT}
          rx={COLON_RADIUS / width}
          ry={COLON_RADIUS / HEIGHT}
        />
      ));
    }

    return LIT[character].split('').map((segment) => (
      <polygon
        key={`${index}-${segment}`}
        points={SEGMENTS[segment].map(([px, py]) => `${(x + px) / width},${py / HEIGHT}`).join(' ')}
      />
    ));
  });

  return (
    <>
      <svg className="absolute h-0 w-0" aria-hidden="true">
        <clipPath id={clipId} clipPathUnits="objectBoundingBox">
          {shapes}
        </clipPath>
      </svg>
      <button
        type="button"
        onClick={onToggle}
        aria-label={`Pomodoro timer ${text}, start or pause`}
        // the button stays unclipped, so the gaps between the digits can be clicked too
        className="pointer-events-auto relative block"
        style={{ width: 'min(max(31vw, 300px), 92vw, 110vh)', aspectRatio: `${width} / ${HEIGHT}` }}
      >
        {/* A soft shade around the digits, cut out under them, so they read on bright scenery */}
        <svg
          className="absolute inset-0 h-full w-full overflow-visible opacity-70"
          viewBox="0 0 1 1"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <filter id={`${clipId}-shade`} x="-0.2" y="-0.4" width="1.4" height="1.8">
            <feGaussianBlur stdDeviation={`${9 / width} ${9 / HEIGHT}`} result="soft" />
            <feComposite in="soft" in2="SourceAlpha" operator="out" />
          </filter>
          <g filter={`url(#${clipId}-shade)`} fill="#03162b">
            {shapes}
          </g>
        </svg>
        <span
          className="absolute inset-0"
          style={{
            clipPath: `url(#${clipId})`,
            // frosted glass: the scenery shows through, softened and lifted
            background: 'rgba(222, 244, 252, 0.52)',
            backdropFilter: 'blur(6px) brightness(1.15)',
            WebkitBackdropFilter: 'blur(6px) brightness(1.15)',
          }}
        />
      </button>
    </>
  );
};

export default PomodoroClock;
