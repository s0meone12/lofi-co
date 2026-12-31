'use client';
import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from '@/redux/hooks';
import { changeDayNight, setScene } from '@/redux/actions';
import DarkLightSwitch from '@/components/DarkLightSwitch/DarkLightSwitch';
import Link from 'next/link';
import Image from 'next/image';
import { SCENES, type Scene } from '@/store/reducers/sceneReducer';

const SCENE_NAMES: Record<Scene, string> = {
  room: 'original room',
  meadow: 'meadow house',
  valley: 'wizard valley',
  village: 'hill village',
  journey: 'journey road',
};


interface HeaderProps {
  /** While a session runs, breaks included, links that would leave it are hidden */
  inSession?: boolean;
}

const Header: React.FC<HeaderProps> = ({ inSession = false }) => {
  const [fullscreen, setFullscreen] = useState(false);
  const [canFullscreen, setCanFullscreen] = useState(true);
  const [session, setSession] = useState(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const daynight = useSelector((state: any) => state.modeState);
  const dispatch = useDispatch();
  const scene = useSelector((state) => state.sceneState.scene);

  const { mode } = daynight;
  const nextScene = SCENES[(SCENES.indexOf(scene) + 1) % SCENES.length];


  useEffect(() => {
    const fetchSession = async () => {
      const res = await fetch('/api/auth/session');
      const data = await res.json();
      setSession(data);
    };
    fetchSession();
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.reload(); // Refresh to reflect logout
  };

  const daynightHandler = () => {
    dispatch(changeDayNight(mode));
  };

  const sceneHandler = () => {
    dispatch(setScene(nextScene));
  };

  useEffect(() => {
    setCanFullscreen(document.fullscreenEnabled); // false on iPhone
    setFullscreen(!!document.fullscreenElement);
    const handleFullscreenChange = () => {
      setFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.error(`Error attempting to enter fullscreen: ${err.message}`);
      });
    } else {
      document.exitFullscreen().catch((err) => {
        console.error(`Error attempting to exit fullscreen: ${err.message}`);
      });
    }
  };
  

  const logo = (
    <Image
      src="/assets/icons/lofi-logo.gif"
      unoptimized
      alt="Lofi Logo"
      width={150}
      height={150}
      priority
      className="h-auto w-[72px] sm:w-24 lg:w-[150px]"
    />
  );
  const linkClass = 'flex items-center p-2 text-white underline-offset-8 hover:underline';

  return (
    <nav className="absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-1 px-2 sm:px-4">
      {inSession ? <span>{logo}</span> : <Link href="/">{logo}</Link>}

      {!inSession && (
        <div className="flex items-center gap-0 sm:gap-6">
          <Link href="/about" className={linkClass} aria-label="How it works">
            <i className="fas fa-info"></i>
            <span className="hidden text-sm tracking-wide sm:ml-2 sm:inline">How it works</span>
          </Link>
          <a
            href="https://github.com/s0meone12/lofi-co"
            target="_blank"
            rel="noreferrer"
            className={linkClass}
            aria-label="GitHub"
          >
            <i className="fab fa-github"></i>
            <span className="hidden text-sm tracking-wide sm:ml-2 sm:inline">GitHub</span>
          </a>
        </div>
      )}

      <div className="flex items-center gap-1 sm:gap-4">
        <DarkLightSwitch theme={mode} onToggle={daynightHandler} />
        {canFullscreen && !inSession && (
          <button type="button" onClick={toggleFullscreen} aria-label="Full screen" className="p-2">
            <i className={`fa-solid ${fullscreen ? 'fa-compress' : 'fa-expand'} fa-lg text-white`}></i>
          </button>
        )}
        <button
          type="button"
          onClick={sceneHandler}
          aria-label="Switch scene"
          title={`Switch to ${SCENE_NAMES[nextScene]}`}
          className="p-2"
        >
          <i className="fa-solid fa-panorama fa-lg text-white"></i>
        </button>
      </div>

      {inSession ? (
        <span />
      ) : session ? (
        <button
          type="button"
          onClick={handleLogout}
          aria-label="Logout"
          className="flex items-center p-2 text-white lg:mr-16"
        >
          <i className="fas fa-sign-out-alt"></i>
          <span className="hidden text-sm tracking-wide sm:ml-2 sm:inline">Logout</span>
        </button>
      ) : (
        <Link href="/login" className="flex items-center p-2 text-white lg:mr-16" aria-label="Login">
          <i className="fas fa-sign-in-alt"></i>
          <span className="hidden text-sm tracking-wide sm:ml-2 sm:inline">Login</span>
        </Link>
      )}
    </nav>
  );
};

export default Header;
