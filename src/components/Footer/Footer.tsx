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
    <div className="absolute bottom-0 pt-10 w-full h-40 max-h-32 flex items-center px-6 overflow-hidden">
      <div className="author flex items-center">
        <div className='pb-12'>
          <span className="text-white">Song name: {songs[songIndex].name}</span>
        </div>
      </div>
      <div className="controller flex items-center absolute left-1/2 transform -translate-x-1/2">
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
