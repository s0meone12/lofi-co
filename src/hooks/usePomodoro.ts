'use client';
import { useCallback, useEffect, useState } from 'react';
import { chime, startAlarm } from '@/lib/alarm';

/** Lengths are in minutes; a long break follows every `rounds` focus sessions */
export interface PomodoroSettings {
  focus: number;
  shortBreak: number;
  longBreak: number;
  rounds: number;
}

export type Phase = 'idle' | 'focus' | 'break' | 'breakOver';

interface Session {
  phase: Phase;
  round: number;
  /** When the running countdown ends. Null while paused or not counting. */
  endsAt: number | null;
  /** Milliseconds left at the moment it was last paused */
  left: number;
}

const IDLE: Session = { phase: 'idle', round: 1, endsAt: null, left: 0 };
const MINUTE = 60_000;

export const DEFAULT_SETTINGS: PomodoroSettings = { focus: 25, shortBreak: 5, longBreak: 15, rounds: 4 };

export function usePomodoro() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [session, setSession] = useState(IDLE);
  // Time is read from the clock rather than counted, so a throttled tab stays accurate
  const [now, setNow] = useState(0);

  const { phase, round, endsAt } = session;
  const msLeft = endsAt === null ? session.left : Math.max(0, endsAt - now);
  const paused = endsAt === null && (phase === 'focus' || phase === 'break');
  const longBreak = round % settings.rounds === 0;

  const run = useCallback((next: Phase, nextRound: number, ms: number) => {
    const time = Date.now();
    setNow(time);
    setSession({ phase: next, round: nextRound, endsAt: time + ms, left: ms });
  }, []);

  const startBreak = useCallback(
    () => run('break', round, (longBreak ? settings.longBreak : settings.shortBreak) * MINUTE),
    [run, round, longBreak, settings]
  );

  useEffect(() => {
    if (endsAt === null) return;
    const tick = () => setNow(Date.now());
    const id = window.setInterval(tick, 250);
    // Hidden tabs can slow a repeating timer to once a minute; a single timeout stays on time
    const last = window.setTimeout(tick, Math.max(0, endsAt - Date.now()) + 50);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(last);
    };
  }, [endsAt]);

  useEffect(() => {
    if (endsAt === null || msLeft > 0) return;
    if (phase === 'focus') {
      chime();
      startBreak();
    } else if (phase === 'break') {
      setSession({ phase: 'breakOver', round, endsAt: null, left: 0 });
    }
  }, [msLeft, endsAt, phase, round, startBreak]);

  useEffect(() => {
    if (phase === 'breakOver') return startAlarm();
  }, [phase]);

  const start = useCallback(
    (chosen: PomodoroSettings) => {
      setSettings(chosen);
      run('focus', 1, chosen.focus * MINUTE);
    },
    [run]
  );

  const pause = useCallback(() => {
    setSession((current) =>
      current.endsAt === null
        ? current
        : { ...current, endsAt: null, left: Math.max(0, current.endsAt - Date.now()) }
    );
  }, []);

  const resume = () => {
    if (paused) run(phase, round, session.left);
  };

  /** Starts the next focus session, whether the break has finished or is being skipped */
  const resumeWork = () => run('focus', round + 1, settings.focus * MINUTE);

  const stop = () => setSession(IDLE);

  return {
    phase,
    paused,
    round,
    rounds: settings.rounds,
    longBreak,
    secondsLeft: Math.ceil(msLeft / 1000),
    start,
    pause,
    resume,
    startBreak,
    resumeWork,
    stop,
  };
}
