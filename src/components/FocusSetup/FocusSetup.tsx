'use client';
import React, { useEffect, useState } from 'react';
import { DEFAULT_SETTINGS, type PomodoroSettings } from '@/hooks/usePomodoro';

const PRESETS: { id: string; name: string; settings: PomodoroSettings }[] = [
  { id: 'classic', name: 'Classic', settings: DEFAULT_SETTINGS },
  { id: 'deep', name: 'Deep work', settings: { focus: 50, shortBreak: 10, longBreak: 20, rounds: 4 } },
  { id: 'short', name: 'Short', settings: { focus: 15, shortBreak: 3, longBreak: 10, rounds: 4 } },
];

const FIELDS: { key: keyof PomodoroSettings; label: string; max: number }[] = [
  { key: 'focus', label: 'Focus (min)', max: 180 },
  { key: 'shortBreak', label: 'Short break (min)', max: 60 },
  { key: 'longBreak', label: 'Long break (min)', max: 90 },
  { key: 'rounds', label: 'Rounds before long break', max: 12 },
];

const STORAGE_KEY = 'pomodoro-settings';

const clamp = (value: unknown, max: number, fallback: number) => {
  const number = Math.round(Number(value));
  return number >= 1 ? Math.min(number, max) : fallback;
};

interface FocusSetupProps {
  onStart: (settings: PomodoroSettings) => void;
  onClose: () => void;
}

const FocusSetup: React.FC<FocusSetupProps> = ({ onStart, onClose }) => {
  const [preset, setPreset] = useState('classic');
  const [custom, setCustom] = useState<Record<keyof PomodoroSettings, string>>({
    focus: '25',
    shortBreak: '5',
    longBreak: '15',
    rounds: '4',
  });

  // Bring back the last choice; storage may be empty, malformed or blocked
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
      if (!saved) return;
      if (typeof saved.preset === 'string') setPreset(saved.preset);
      if (saved.custom) setCustom((current) => ({ ...current, ...saved.custom }));
    } catch {
      // Keep the defaults
    }
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ preset, custom }));
    } catch {
      // Storage is optional
    }

    const chosen = PRESETS.find((item) => item.id === preset)?.settings;
    if (chosen) return onStart(chosen);

    onStart(
      Object.fromEntries(
        FIELDS.map(({ key, max }) => [key, clamp(custom[key], max, DEFAULT_SETTINGS[key])])
      ) as unknown as PomodoroSettings
    );
  };

  const option = (id: string, name: string, detail: string) => (
    <label
      key={id}
      className={`cursor-pointer rounded-xl border p-3 text-center transition-colors ${
        preset === id ? 'border-orange-400 bg-orange-500/20' : 'border-white/15 bg-white/5 hover:bg-white/10'
      }`}
    >
      <input
        type="radio"
        name="preset"
        value={id}
        checked={preset === id}
        onChange={() => setPreset(id)}
        className="sr-only"
      />
      <span className="block font-semibold">{name}</span>
      <span className="block text-xs text-white/60">{detail}</span>
    </label>
  );

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-3"
      onClick={onClose}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-label="Set up focus mode"
        onSubmit={submit}
        onClick={(event) => event.stopPropagation()}
        noValidate
        className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-[#14141d] p-5 text-white shadow-2xl sm:p-6"
      >
        <h2 className="text-xl font-semibold">Focus mode</h2>
        <p className="mt-1 text-sm text-white/60">
          Work in focused rounds with a break after each one.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2">
          {PRESETS.map(({ id, name, settings }) =>
            option(id, name, `${settings.focus} min · ${settings.shortBreak} min break`)
          )}
          {option('custom', 'Custom', 'Your own times')}
        </div>

        {preset === 'custom' && (
          <div className="mt-4 grid grid-cols-2 gap-3">
            {FIELDS.map(({ key, label, max }) => (
              <label key={key} className="flex flex-col justify-end text-xs text-white/70">
                {label}
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={max}
                  value={custom[key]}
                  onChange={(event) => setCustom({ ...custom, [key]: event.target.value })}
                  className="mt-1 w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-base text-white"
                />
              </label>
            ))}
          </div>
        )}

        <p className="mt-4 text-xs leading-relaxed text-white/60">
          While you focus, the app goes full screen and hides its links. If you leave, the timer
          pauses until you come back. A long break follows every fourth round unless you change it.
        </p>

        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-lg bg-white/10 py-3 hover:bg-white/20"
          >
            Not now
          </button>
          <button
            type="submit"
            className="flex-[2] rounded-lg bg-orange-500 py-3 font-semibold hover:bg-orange-600"
          >
            Start focusing
          </button>
        </div>
      </form>
    </div>
  );
};

export default FocusSetup;
