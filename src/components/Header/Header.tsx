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


const Header: React.FC = () => {
  const [fullscreen, setFullscreen] = useState(false);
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
  

  return (
    <nav className="absolute left-0 w-full z-10 flex items-center">
      <Link href="/">
        <Image
          src="/assets/icons/lofi-logo.gif"
          unoptimized
          alt="Lofi Logo"
          width={150}
          height={150}
          className="max-w-[150px] max-h-[150px]"
        />
      </Link> 
      <div className="flex justify-center w-full relative">
        {/* Middle-left section */}
        <div className="absolute left-[22%] transform-translate-x-1/4 flex space-x-10">
          <Link href="/about" className="flex items-center text-white">
            <i className="fas fa-info"></i>
            <span className="ml-2 text-sm tracking-wide relative after:content-[''] after:block after:h-[2px] after:bg-white after:absolute after:bottom-[-6px] after:left-0 after:right-0 after:opacity-0 after:scale-x-0 after:origin-left after:transition-transform after:duration-250 after:ease-&lsqb;cubic-bezier(0.25,0.46,0.45,0.94)&rsqb; hover:after:opacity-100 hover:after:scale-x-100">
              How it works
            </span>
          </Link>
          <a
            href="https://github.com/s0meone12/lofi-co"
            target="_blank"
            rel="noreferrer"
            className="flex items-center text-white"
          >
            <i className="fab fa-github"></i>
            <span className="ml-2 text-sm tracking-wide relative after:content-[''] after:block after:h-[2px] after:bg-white after:absolute after:bottom-[-6px] after:left-0 after:right-0 after:opacity-0 after:scale-x-0 after:origin-left after:transition-transform after:duration-250 after:ease-&lsqb;cubic-bezier(0.25,0.46,0.45,0.94)&rsqb; hover:after:opacity-100 hover:after:scale-x-100">
              GitHub
            </span>
          </a>
        </div>

        {/* Middle-right section */}
        <div className="absolute right-[35%] transform translate-x-1/4 flex space-x-5">
          <DarkLightSwitch theme={mode} onToggle={daynightHandler} />
          <button onClick={toggleFullscreen} className="fullscreen-btn">
            {fullscreen ? (
              <i className="fa-solid fa-compress fa-lg text-white"></i>
            ) : (
              <i className="fa-solid fa-expand fa-lg text-white"></i>
            )}
          </button>
          <button
            type="button"
            onClick={sceneHandler}
            aria-label="Switch scene"
            title={`Switch to ${SCENE_NAMES[nextScene]}`}
            // Positioned outside the group so the day/night switch does not shift left
            className="absolute left-full top-1/2 -translate-y-1/2 pl-5"
          >
            <i className="fa-solid fa-panorama fa-lg text-white"></i>
          </button>
        </div>
      </div>

      {session ? (
        <button onClick={handleLogout} className="flex items-center text-white pr-20">
          <i className="fas fa-sign-out-alt"></i>
          <span className="ml-2 text-sm">Logout</span>
        </button>
      ) : (
        <Link href="/login" className="flex items-center text-white pr-20">
          <i className="fas fa-sign-in-alt"></i>
          <span className="ml-2 text-sm">Login</span>
        </Link>
      )}

    </nav>
  );
};

export default Header;
