'use client'
import React, { useState } from 'react';
import { chill, jazzy, sleep, fantasy } from '../../songdata/songData';
import { useSelector } from 'react-redux';
import Player from '../Player/Player';

type MoodState = {
  moodMode: 'chill' | 'jazzy' | 'sleep' | 'fantasy';
};

type RootState = {
  moodState: MoodState;
};

const Footer: React.FC = () => {
  const data = useSelector((state: RootState) => state.moodState);
  const { moodMode } = data;

  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [previousMood, setPreviousMood] = useState(moodMode);

  // Each mood has its own playlist, so start it from the first track
  if (moodMode !== previousMood) {
    setPreviousMood(moodMode);
    setCurrentSongIndex(0);
  }

  const songs = { chill, jazzy, sleep, fantasy }[moodMode];
  const songIndex = currentSongIndex < songs.length ? currentSongIndex : 0;

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-1 px-4 pb-2 sm:pb-5">
      <span className="max-w-full truncate text-sm text-white sm:absolute sm:bottom-10 sm:left-6 sm:max-w-[30%] sm:text-base">
        Song name: {songs[songIndex].name}
      </span>
      <div className="controller pointer-events-auto flex items-center">
        <Player
          currentSongIndex={songIndex}
          setCurrentSongIndex={setCurrentSongIndex}
          songs={songs}
        />
      </div>
    </div>
  );
};

export default Footer;
