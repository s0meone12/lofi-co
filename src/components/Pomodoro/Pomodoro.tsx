'use client';
import React from 'react';
import {
  PHASE_LABELS,
  PHASE_SECONDS,
  usePomodoro,
} from '@/hooks/usePomodoro';

type PomodoroProps = ReturnType<typeof usePomodoro>;

const buttonClass =
  'px-3 py-1 text-sm rounded bg-gray-800 text-gray-300 hover:bg-gray-700';

const Pomodoro: React.FC<PomodoroProps> = ({
  phase,
  completed,
  remaining,
  isRunning,
  start,
  pause,
  skip,
  reset,
}) => {
  const minutes = String(Math.floor(remaining / 60)).padStart(2, '0');
  const seconds = String(remaining % 60).padStart(2, '0');
  const started = remaining < PHASE_SECONDS[phase];

  return (
    <div className="flex flex-col items-center justify-center h-[150px] space-y-2">
      <span className="text-sm text-[#f3a952]">{PHASE_LABELS[phase]}</span>
      <span className="text-4xl font-semibold tabular-nums text-white">
        {minutes}:{seconds}
      </span>
      <span className="text-xs text-gray-400">
        Focus sessions done: {completed}
      </span>
      <div className="flex space-x-2">
        {isRunning ? (
          <button className={buttonClass} onClick={pause}>
            Pause
          </button>
        ) : (
          <button
            className="px-3 py-1 text-sm rounded bg-orange-500 text-white hover:bg-orange-600"
            onClick={start}
          >
            {started ? 'Resume' : 'Start'}
          </button>
        )}
        <button className={buttonClass} onClick={skip}>
          Skip
        </button>
        <button className={buttonClass} onClick={reset}>
          Reset
        </button>
      </div>
    </div>
  );
};

export default Pomodoro;
