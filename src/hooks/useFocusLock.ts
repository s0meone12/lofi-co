'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

// A web page cannot forbid leaving. This does what browsers allow: full screen, capturing
// shortcuts such as Alt+Tab where supported (Chrome and Edge), and noticing when the user leaves.

type KeyboardLock = { lock?: () => Promise<void>; unlock?: () => void };

const keyboard = () => (navigator as Navigator & { keyboard?: KeyboardLock }).keyboard;

interface FocusLockOptions {
  /** A focus session is on screen */
  locked: boolean;
  /** Any session, including breaks */
  inSession: boolean;
  onLeave: () => void;
}

export function useFocusLock({ locked, inSession, onLeave }: FocusLockOptions) {
  const [away, setAway] = useState(false);
  const leave = useRef(onLeave);

  useEffect(() => {
    leave.current = onLeave;
  }, [onLeave]);

  /** Must be called from a click, or the browser refuses full screen */
  const enter = useCallback(async () => {
    setAway(false);
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.();
      await keyboard()?.lock?.();
    } catch {
      // Not supported (iPhone) or refused: the session still runs and leaving is still noticed
    }
  }, []);

  const release = useCallback(() => {
    setAway(false);
    keyboard()?.unlock?.();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }, []);

  useEffect(() => {
    if (!locked || away) return;
    let blurCheck = 0;

    const left = () => {
      setAway(true);
      leave.current();
    };
    const onVisibility = () => {
      if (document.hidden) left();
    };
    const onBlur = () => {
      // Clicking into the YouTube player also blurs the window, but the page keeps focus
      blurCheck = window.setTimeout(() => {
        if (!document.hasFocus()) left();
      }, 200);
    };
    const onFullscreen = () => {
      if (!document.fullscreenElement) left();
    };

    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('fullscreenchange', onFullscreen);
    window.addEventListener('blur', onBlur);
    return () => {
      window.clearTimeout(blurCheck);
      document.removeEventListener('visibilitychange', onVisibility);
      document.removeEventListener('fullscreenchange', onFullscreen);
      window.removeEventListener('blur', onBlur);
    };
  }, [locked, away]);

  // Breaks are free time, so shortcuts work again
  useEffect(() => {
    if (!locked) keyboard()?.unlock?.();
  }, [locked]);

  useEffect(() => {
    if (!inSession) return;

    // Ask before closing or reloading, and keep the Back button on this page
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    const stay = () => window.history.pushState(window.history.state, '', window.location.href);
    stay();

    // Keep phone screens awake, so a locked screen is not counted as leaving
    let wakeLock: WakeLockSentinel | undefined;
    let ended = false;
    const stayAwake = async () => {
      if (document.hidden) return;
      try {
        wakeLock = await navigator.wakeLock?.request('screen');
        if (ended) await wakeLock?.release();
      } catch {
        // Refused, for example in battery saver mode
      }
    };
    void stayAwake();

    window.addEventListener('beforeunload', warn);
    window.addEventListener('popstate', stay);
    document.addEventListener('visibilitychange', stayAwake);
    return () => {
      ended = true;
      void wakeLock?.release();
      window.removeEventListener('beforeunload', warn);
      window.removeEventListener('popstate', stay);
      document.removeEventListener('visibilitychange', stayAwake);
    };
  }, [inSession]);

  return { away: away && locked, enter, release };
}
