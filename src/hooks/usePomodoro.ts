'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

export type PomodoroPhase = 'focus' | 'shortBreak' | 'longBreak';

export const PHASE_SECONDS: Record<PomodoroPhase, number> = {
  focus: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
};

export const PHASE_LABELS: Record<PomodoroPhase, string> = {
  focus: 'Focus',
  shortBreak: 'Short break',
  longBreak: 'Long break',
};

export const SESSIONS_PER_LONG_BREAK = 4;

interface PomodoroState {
  phase: PomodoroPhase;
  completed: number; // finished focus sessions
  remaining: number; // seconds
  endsAt: number | null; // timestamp in ms while running, otherwise null
}

const INITIAL_STATE: PomodoroState = {
  phase: 'focus',
  completed: 0,
  remaining: PHASE_SECONDS.focus,
  endsAt: null,
};

// The next phase is loaded but not started.
const nextPhase = (state: PomodoroState, finished: boolean): PomodoroState => {
  const completed =
    finished && state.phase === 'focus' ? state.completed + 1 : state.completed;

  let phase: PomodoroPhase = 'focus';
  if (state.phase === 'focus') {
    const longBreakDue =
      completed > 0 && completed % SESSIONS_PER_LONG_BREAK === 0;
    phase = longBreakDue ? 'longBreak' : 'shortBreak';
  }

  return { phase, completed, remaining: PHASE_SECONDS[phase], endsAt: null };
};

// Three short beeps, generated in the browser so no audio file is needed.
const playAlarm = (context: AudioContext) => {
  [0, 0.4, 0.8].forEach((offset) => {
    const start = context.currentTime + offset;
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.frequency.value = 880;
    gain.gain.setValueAtTime(0.3, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.3);

    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + 0.3);
  });
};

const notify = (finishedPhase: PomodoroPhase) => {
  if (!('Notification' in window) || Notification.permission !== 'granted') {
    return;
  }
  try {
    new Notification(`${PHASE_LABELS[finishedPhase]} finished`, {
      body:
        finishedPhase === 'focus' ? 'Time for a break.' : 'Time to focus again.',
    });
  } catch {
    // Some mobile browsers do not allow this constructor; the alarm still plays.
  }
};

export const usePomodoro = () => {
  const [state, setState] = useState<PomodoroState>(INITIAL_STATE);
  const audioContext = useRef<AudioContext | null>(null);
  const { phase, endsAt } = state;

  useEffect(() => {
    if (endsAt === null) return;

    const interval = setInterval(() => {
      // Based on the clock, so throttled background tabs stay accurate.
      const remaining = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));

      if (remaining > 0) {
        setState((current) => ({ ...current, remaining }));
        return;
      }

      clearInterval(interval);
      if (audioContext.current) playAlarm(audioContext.current);
      notify(phase);
      setState((current) => nextPhase(current, true));
    }, 250);

    return () => clearInterval(interval);
  }, [endsAt, phase]);

  const start = useCallback(() => {
    // Audio and notification permission both need a user click.
    audioContext.current ??= new AudioContext();
    void audioContext.current.resume();
    if ('Notification' in window && Notification.permission === 'default') {
      void Notification.requestPermission();
    }

    setState((current) => ({
      ...current,
      endsAt: Date.now() + current.remaining * 1000,
    }));
  }, []);

  const pause = useCallback(() => {
    setState((current) => ({ ...current, endsAt: null }));
  }, []);

  const skip = useCallback(() => {
    setState((current) => nextPhase(current, false));
  }, []);

  const reset = useCallback(() => {
    setState(INITIAL_STATE);
  }, []);

  return {
    phase: state.phase,
    completed: state.completed,
    remaining: state.remaining,
    isRunning: state.endsAt !== null,
    start,
    pause,
    skip,
    reset,
  };
};
