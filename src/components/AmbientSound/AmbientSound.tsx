'use client'
import React, { useEffect, useRef } from 'react';

interface AmbientSoundProps {
  src: string;
  /** 0 to 100. Nothing is downloaded or played while this is 0. */
  volume: number;
}

const Loop: React.FC<AmbientSoundProps> = ({ src, volume }) => {
  const ref = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    ref.current.volume = volume / 100;
    // The browser may block playback until the user interacts with the page
    ref.current.play().catch(() => {});
  }, [volume]);

  return <audio ref={ref} src={src} loop />;
};

const AmbientSound: React.FC<AmbientSoundProps> = (props) =>
  props.volume > 0 ? <Loop {...props} /> : null;

export default AmbientSound;
