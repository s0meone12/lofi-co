'use client';
import React, { useState } from 'react';
import PomodoroClock from '@/components/PomodoroClock/PomodoroClock';
import type { Phase } from '@/hooks/usePomodoro';

interface PomodoroSessionProps {
  phase: Exclude<Phase, 'idle'>;
  secondsLeft: number;
  paused: boolean;
  round: number;
  rounds: number;
  longBreak: boolean;
  away: boolean;
  onPause: () => void;
  onResume: () => void;
  onStartBreak: () => void;
  onResumeWork: () => void;
  onEnd: () => void;
}

const pill =
  'pointer-events-auto rounded-full bg-black/60 px-5 py-2.5 text-sm text-white backdrop-blur hover:bg-black/80';
const primary =
  'rounded-full bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600';

const PomodoroSession: React.FC<PomodoroSessionProps> = ({
  phase,
  secondsLeft,
  paused,
  round,
  rounds,
  longBreak,
  away,
  onPause,
  onResume,
  onStartBreak,
  onResumeWork,
  onEnd,
}) => {
  const [confirming, setConfirming] = useState(false);

  const inRound = ((round - 1) % rounds) + 1;
  const title =
    phase === 'focus'
      ? `Focus · round ${inRound} of ${rounds}`
      : `${longBreak ? 'Long' : 'Short'} break`;

  const interruption =
    phase === 'breakOver'
      ? {
          heading: 'Break’s over',
          text: 'Ready for the next round?',
          action: 'Resume work',
          onAction: onResumeWork,
        }
      : away
        ? {
            heading: 'Focus paused',
            text: 'You left the app. Your time is saved.',
            action: 'Back to focus',
            onAction: onResume,
          }
        : null;

  return (
    <>
      {/* Clicks pass through to the app everywhere except the clock and buttons */}
      <div className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-center gap-4 px-3">
        <p className="rounded-full bg-black/55 px-4 py-1 text-sm tracking-wide text-white backdrop-blur">
          {title}
          {paused && ' · paused'}
        </p>

        <PomodoroClock
          minutes={Math.floor(secondsLeft / 60)}
          seconds={secondsLeft % 60}
          onToggle={paused ? onResume : onPause}
        />

        <div className="flex flex-wrap items-center justify-center gap-2">
          {confirming ? (
            <>
              <button type="button" className={pill} onClick={() => setConfirming(false)}>
                Keep going
              </button>
              <button type="button" className={`${pill} !bg-red-600`} onClick={onEnd}>
                End session
              </button>
            </>
          ) : (
            <>
              <button type="button" className={pill} onClick={paused ? onResume : onPause}>
                {paused ? 'Resume' : 'Pause'}
              </button>
              <button
                type="button"
                className={pill}
                onClick={phase === 'focus' ? onStartBreak : onResumeWork}
              >
                {phase === 'focus' ? 'Take break now' : 'Skip break'}
              </button>
              <button type="button" className={pill} onClick={() => setConfirming(true)}>
                End
              </button>
            </>
          )}
        </div>
      </div>

      {interruption && (
        <div
          role="alertdialog"
          aria-label={interruption.heading}
          className="fixed inset-0 z-[70] flex flex-col items-center justify-center gap-4 bg-black/85 px-6 text-center text-white"
        >
          <h2 className="text-3xl font-bold sm:text-4xl">{interruption.heading}</h2>
          <p className="text-white/70">{interruption.text}</p>
          <button type="button" className={primary} onClick={interruption.onAction}>
            {interruption.action}
          </button>
          <button type="button" className="text-sm text-white/60 underline" onClick={onEnd}>
            End session
          </button>
        </div>
      )}
    </>
  );
};

export default PomodoroSession;
