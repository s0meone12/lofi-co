'use client';
import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import RainToggleButton from '@/components/RainToggleButton/RainToggleButton';
import Footer from '@/components/Footer/Footer';
import { useTimer } from 'react-timer-hook';
import YoutubeVideo from '@/components/YoutubeVideo/YoutubeVideo';
import Header from '@/components/Header/Header';
import ModifierBoard from '@/components/ModifierBoard/ModifierBoard';
import BackgroundVideo from '@/components/BackgroundVideo/BackgroundVideo';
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
  meadow: {
    'night-clear': '/assets/video/Meadow-Night-clear.mp4',
    'night-rain': '/assets/video/Meadow-Night-rainny.mp4',
    'day-clear': '/assets/video/Meadow-Day-sunny.mp4',
    'day-rain': '/assets/video/Meadow-Day-rainny.mp4',
  },
  valley: {
    'night-clear': '/assets/video/Valley-Night-clear.mp4',
    'night-rain': '/assets/video/Valley-Night-rainny.mp4',
    'day-clear': '/assets/video/Valley-Day-sunny.mp4',
    'day-rain': '/assets/video/Valley-Day-rainny.mp4',
  },
  village: {
    'night-clear': '/assets/video/Village-Night-clear.mp4',
    'night-rain': '/assets/video/Village-Night-rainny.mp4',
    'day-clear': '/assets/video/Village-Day-sunny.mp4',
    'day-rain': '/assets/video/Village-Day-rainny.mp4',
  },
  journey: {
    'night-clear': '/assets/video/Journey-Night-clear.mp4',
    'night-rain': '/assets/video/Journey-Night-rainny.mp4',
    'day-clear': '/assets/video/Journey-Day-sunny.mp4',
    'day-rain': '/assets/video/Journey-Day-rainny.mp4',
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
        <BackgroundVideo key={src} src={src} active={combineMode === videoMode} />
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
