'use client';
import React, { useCallback, useState } from 'react';
import { useSelector } from 'react-redux';
import RainToggleButton from '@/components/RainToggleButton/RainToggleButton';
import Footer from '@/components/Footer/Footer';
import YoutubeVideo from '@/components/YoutubeVideo/YoutubeVideo';
import Header from '@/components/Header/Header';
import ModifierBoard from '@/components/ModifierBoard/ModifierBoard';
import BackgroundVideo from '@/components/BackgroundVideo/BackgroundVideo';
import FocusSetup from '@/components/FocusSetup/FocusSetup';
import PomodoroSession from '@/components/PomodoroSession/PomodoroSession';
import { usePomodoro, type PomodoroSettings } from '@/hooks/usePomodoro';
import { useFocusLock } from '@/hooks/useFocusLock';
import { unlockAudio } from '@/lib/alarm';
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

// Where each picture's subject sits, so narrow screens crop around it
const SCENE_FOCUS: Record<Scene, string> = {
  room: '55% 50%',
  meadow: '48% 50%',
  valley: '70% 50%',
  village: '20% 50%',
  journey: '42% 50%',
};

const Home: React.FC = () => {
  const [setupOpen, setSetupOpen] = useState(false);

  const daynight = useSelector((state: RootState) => state.modeState);
  const rain = useSelector((state: RootState) => state.rainState);
  const { scene } = useSelector((state: RootState) => state.sceneState);

  const { mode } = daynight;
  const { rainMode } = rain;

  const combineMode = `${mode}-${rainMode}`;

  const pomodoro = usePomodoro();
  const { phase } = pomodoro;
  const focusing = phase === 'focus';
  const lock = useFocusLock({
    locked: focusing,
    inSession: phase !== 'idle',
    onLeave: pomodoro.pause,
  });

  const openSetup = useCallback(() => setSetupOpen(true), []);
  const closeSetup = useCallback(() => setSetupOpen(false), []);

  // These run from clicks, which is what lets the browser play sound and go full screen
  const startSession = (settings: PomodoroSettings) => {
    unlockAudio();
    setSetupOpen(false);
    pomodoro.start(settings);
    lock.enter();
  };

  const resume = () => {
    if (focusing) lock.enter();
    pomodoro.resume();
  };

  const resumeWork = () => {
    lock.enter();
    pomodoro.resumeWork();
  };

  const endSession = () => {
    pomodoro.stop();
    lock.release();
  };

  return (
    <main className="relative h-dvh w-full overflow-hidden">
      {/* Background videos of the chosen scene; only the current mode is visible */}
      {Object.entries(SCENE_VIDEOS[scene]).map(([videoMode, src]) => (
        <BackgroundVideo
          key={src}
          src={src}
          active={combineMode === videoMode}
          position={SCENE_FOCUS[scene]}
        />
      ))}
      <Header inSession={phase !== 'idle'} />
      <RainToggleButton />
      <ModifierBoard inSession={phase !== 'idle'} onOpenFocus={openSetup} />

      {phase === 'idle' ? (
        <button
          type="button"
          onClick={openSetup}
          className="absolute bottom-32 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/70 px-6 py-3 text-white shadow-lg backdrop-blur transition-colors hover:bg-orange-500"
        >
          <i className="fas fa-bullseye mr-2"></i>
          Focus mode
        </button>
      ) : (
        <PomodoroSession
          phase={phase}
          secondsLeft={pomodoro.secondsLeft}
          paused={pomodoro.paused}
          round={pomodoro.round}
          rounds={pomodoro.rounds}
          longBreak={pomodoro.longBreak}
          away={lock.away}
          onPause={pomodoro.pause}
          onResume={resume}
          onStartBreak={pomodoro.startBreak}
          onResumeWork={resumeWork}
          onEnd={endSession}
        />
      )}
      {setupOpen && <FocusSetup onStart={startSession} onClose={closeSetup} />}

      <YoutubeVideo />
      <Footer />
    </main>
  );
};

export default Home;
