// Short synthesised bell, so no sound file has to load before the alarm can ring

let context: AudioContext | null = null;

/** Browsers only allow sound after a click, so call this from the button that starts a session */
export function unlockAudio(): void {
  try {
    context ??= new AudioContext();
    void context.resume();
  } catch {
    context = null;
  }
}

export function chime(): void {
  navigator.vibrate?.([200, 100, 200]);
  if (!context) return;

  const start = context.currentTime;
  [659.25, 783.99, 987.77].forEach((frequency, index) => {
    if (!context) return;
    const tone = context.createOscillator();
    const volume = context.createGain();
    const at = start + index * 0.22;

    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(0, at);
    volume.gain.linearRampToValueAtTime(0.35, at + 0.02);
    volume.gain.exponentialRampToValueAtTime(0.001, at + 0.7);

    tone.connect(volume).connect(context.destination);
    tone.start(at);
    tone.stop(at + 0.75);
  });
}

/** Rings until the returned function is called, giving up after two minutes */
export function startAlarm(): () => void {
  let rings = 0;
  chime();
  const id = window.setInterval(() => {
    if (++rings >= 60) window.clearInterval(id);
    else chime();
  }, 2000);
  return () => window.clearInterval(id);
}
