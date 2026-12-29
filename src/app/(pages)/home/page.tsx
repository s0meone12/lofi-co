'use client';
import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import RainToggleButton from '@/components/RainToggleButton/RainToggleButton';
import Footer from '@/components/Footer/Footer';
import { useTimer } from 'react-timer-hook';
import YoutubeVideo from '@/components/YoutubeVideo/YoutubeVideo';
import Header from '@/components/Header/Header';
import ModifierBoard from '@/components/ModifierBoard/ModifierBoard';
import type { Scene } from '@/store/reducers/sceneReducer';

interface RootState {
  modeState: {
    mode: string;
  };
  rainState: {
    rainMode: string;
  };
  sceneState: {
    scene: Scene;
  };
}

const SCENE_VIDEOS = {
  room: {
    'night-clear': '/assets/video/Night-clear.mp4',
    'night-rain': '/assets/video/Night-rainny.mp4',
    'day-clear': '/assets/video/Day-sunny.mp4',
    'day-rain': '/assets/video/Day-rainny.mp4',
  },
  harbour: {
    'night-clear': '/assets/video/Harbour-Night-clear.mp4',
    'night-rain': '/assets/video/Harbour-Night-rainny.mp4',
    'day-clear': '/assets/video/Harbour-Day-sunny.mp4',
    'day-rain': '/assets/video/Harbour-Day-rainny.mp4',
  },
};

const Home: React.FC = () => {
  const [timerStart, setTimerStart] = useState(false);

  const daynight = useSelector((state: RootState) => state.modeState);
  const rain = useSelector((state: RootState) => state.rainState);
  const { scene } = useSelector((state: RootState) => state.sceneState);

  const { mode } = daynight;
  const { rainMode } = rain;

  const combineMode = `${mode}-${rainMode}`;

  const expiryTimestamp = new Date();
  expiryTimestamp.setSeconds(expiryTimestamp.getSeconds() + 0);

  const { seconds, minutes, hours, isRunning, pause, resume, restart } =
    useTimer({
      expiryTimestamp,
      onExpire: () => setTimerStart(false),
    });

  const setTimerHandler = (
    hour: number,
    minute: number,
    second: number
  ): void => {
    const time = new Date();
    const setupTimer =
      Number(hour) * 3600 + Number(second) + Number(minute) * 60;
    time.setSeconds(time.getSeconds() + setupTimer);
    restart(time);
  };

  const handleRestart = () => {
    const newExpiryTimestamp = new Date();
    newExpiryTimestamp.setSeconds(newExpiryTimestamp.getSeconds() + 600); // Example: Add 10 minutes
    restart(newExpiryTimestamp, true); // Restart the timer and auto-start it
  };

  return (
    <>
      {/* Background videos of the chosen scene; only the current mode is visible */}
      {Object.entries(SCENE_VIDEOS[scene]).map(([videoMode, src]) => (
        <video
          key={src}
          className={`${
            combineMode === videoMode ? 'opacity-100' : 'opacity-0'
          } object-cover absolute top-0 left-0 w-full h-full transition-opacity duration-1000`}
          autoPlay
          loop
          muted
        >
          <source src={src} type="video/mp4" />
        </video>
      ))}
      <Header/>
      <RainToggleButton />
      <ModifierBoard
        seconds={seconds}
        minutes={minutes}
        hours={hours}
        isRunning={isRunning}
        pause={pause}
        resume={resume}
        restart={handleRestart}
        setTimerHandler={setTimerHandler}
        setTimerStart={setTimerStart}
        timerStart={timerStart}
      />
      <YoutubeVideo />
      <Footer/>
    </>
  );
};

export default Home;
