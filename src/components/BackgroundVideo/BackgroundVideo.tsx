'use client'
import React, { useEffect, useRef } from 'react';

interface BackgroundVideoProps {
  src: string;
  active: boolean;
  /** CSS object-position: the part of the picture to keep when it is cropped */
  position?: string;
}

const FADE_MS = 1000;

const BackgroundVideo: React.FC<BackgroundVideoProps> = ({ src, active, position }) => {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    if (active) {
      video.play().catch(() => {});
      return;
    }

    // Keep playing until the fade-out has finished
    const timeout = setTimeout(() => video.pause(), FADE_MS);
    return () => clearTimeout(timeout);
  }, [active]);

  return (
    <video
      ref={ref}
      src={src}
      style={{ objectPosition: position }}
      className={`${
        active ? 'opacity-100' : 'opacity-0'
      } object-cover absolute top-0 left-0 w-full h-full transition-opacity duration-1000`}
      preload={active ? 'auto' : 'none'}
      loop
      muted
      playsInline
    />
  );
};

export default BackgroundVideo;
