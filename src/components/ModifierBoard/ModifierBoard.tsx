'use client'
import { useState } from 'react';
import { useDispatch, useSelector } from '@/redux/hooks';
import Slider from '@mui/material/Slider';
import Stack from '@mui/material/Stack';
import AmbientSound from '../AmbientSound/AmbientSound';
import TodoList from '../TodoList/TodoList';
import { changeMoodStatus, changeVolume, setRain } from '../../redux/actions';

interface ModifierBoardProps {
  /** A Pomodoro session is running */
  inSession: boolean;
  onOpenFocus: () => void;
}

// A sheet along the bottom on phones, a card beside the buttons on larger screens
const PANEL =
  'fixed inset-x-2 bottom-2 max-h-[60dvh] overflow-y-auto rounded-xl bg-black/90 p-5 text-white sm:absolute sm:inset-x-auto sm:bottom-auto sm:right-full sm:top-0 sm:max-h-[min(calc(55dvh+60px),calc(100dvh-9.5rem))] sm:w-96 sm:p-6 md:h-[450px]';

const ModifierBoard: React.FC<ModifierBoardProps> = ({ inSession, onOpenFocus }) => {
  const dispatch = useDispatch();
  /*eslint-disable-next-line @typescript-eslint/no-explicit-any */
  const moodState = useSelector((state: any) => state.moodState);
  /*eslint-disable-next-line @typescript-eslint/no-explicit-any */
  const rainState = useSelector((state: any) => state.rainState);
  /*eslint-disable-next-line @typescript-eslint/no-explicit-any */
  const volumeState = useSelector((state: any) => state.volumeState);

  const { rainValue } = rainState;
  const { moodMode } = moodState;
  const { volumeValue } = volumeState;

  const [openMood, setOpenMood] = useState(false);
  const [openFocus, setOpenFocus] = useState(false);

  const [cityTraffic, setCityTraffic] = useState(0);
  const [fireplace, setFireplace] = useState(0);
  const [snow, setSnow] = useState(0);
  const [summerStorm, setSummerStorm] = useState(0);
  const [fan, setFan] = useState(0);
  const [forestNight, setForestNight] = useState(0);
  const [wave, setWave] = useState(0);
  const [wind, setWind] = useState(0);
  const [people, setPeople] = useState(0);
  const [river, setRiver] = useState(0);
  const [rainForest, setRainForest] = useState(0);

  const toggleMood = () => {
    setOpenMood(!openMood);
    setOpenFocus(false);
  };

  const toggleFocus = () => {
    setOpenFocus(!openFocus);
    setOpenMood(false);
  };

  const closeButton = (onClick: () => void) => (
    <button
      type="button"
      onClick={onClick}
      aria-label="Close panel"
      className="absolute right-3 top-3 p-2 text-white/70 hover:text-white"
    >
      <i className="fas fa-times"></i>
    </button>
  );

  const handleRainSliderChange = (_: Event, value: number | number[]) => {
    if (typeof value === 'number') {
      dispatch(setRain(value > 0 ? 'rain' : 'clear', value));
    }
  };

  // City rain is not listed here: its volume lives in the store
  const sounds = [
    { label: 'City traffic', value: cityTraffic, setValue: setCityTraffic, src: '/assets/musics/city_traffic.mp3' },
    { label: 'Fireplace', value: fireplace, setValue: setFireplace, src: '/assets/musics/fireplace.mp3' },
    { label: 'Snow', value: snow, setValue: setSnow, src: '/assets/musics/snow.mp3' },
    { label: 'Summer Storm', value: summerStorm, setValue: setSummerStorm, src: '/assets/musics/summer_storm.mp3' },
    { label: 'Fan', value: fan, setValue: setFan, src: '/assets/musics/fan.mp3' },
    { label: 'Forest Night', value: forestNight, setValue: setForestNight, src: '/assets/musics/forest_night.mp3' },
    { label: 'Wave', value: wave, setValue: setWave, src: '/assets/musics/waves.mp3' },
    { label: 'Wind', value: wind, setValue: setWind, src: '/assets/musics/wind.mp3' },
    { label: 'People', value: people, setValue: setPeople, src: '/assets/musics/people_talk_inside.mp3' },
    { label: 'River', value: river, setValue: setRiver, src: '/assets/musics/river.mp3' },
    { label: 'Rain Forest', value: rainForest, setValue: setRainForest, src: '/assets/musics/rain_forest.mp3' },
  ];

  const handleMoodChange = (e: React.MouseEvent<HTMLDivElement>) => {
    dispatch(changeMoodStatus(e.currentTarget.id));
  };

  const handleVolumeChange = (e: Event, newValue: number | number[]) => {
    if (typeof newValue === 'number') {
      dispatch(changeVolume(newValue));
    }
  };

  return (
    <div className="relative">
      {/* Players stay mounted so sounds keep going when the panel is closed */}
      <AmbientSound src="/assets/musics/rain_city.mp3" volume={rainValue} />
      {sounds.map(({ label, value, src }) => (
        <AmbientSound key={label} src={src} volume={value} />
      ))}

      <div className="fixed right-2 top-36 z-50 flex w-12 flex-col items-center rounded-full bg-black/80 text-gray-300 sm:right-5 sm:top-[max(8.5rem,calc(45%-70px))] sm:w-[60px]">
        <button
          type="button"
          aria-label="Mood and sounds"
          className={`p-3 text-xl sm:p-4 sm:text-3xl ${openMood ? 'text-yellow-500' : ''}`}
          onClick={toggleMood}
        >
          <i className="fas fa-sliders-h"></i>
        </button>

        {openMood && (
          <div className={PANEL}>
            {closeButton(toggleMood)}
            <h4 className="text-lg font-semibold">Mood</h4>
            <div className="flex mt-4">
              {['sleep', 'jazzy', 'chill', 'fantasy'].map((mood) => (
                <div
                  key={mood}
                  id={mood}
                  onClick={handleMoodChange}
                  className={`flex flex-col items-center justify-center w-full h-[85px] mx-1 p-2 rounded-lg cursor-pointer bg-[#14141d] text-[#4e5054]`}
                >
                  <i className={`fas ${
                    mood === 'sleep'
                      ? 'fa-moon'
                      : mood === 'jazzy'
                      ? 'fa-guitar'
                      : mood === 'fantasy'
                      ? 'fa-hat-wizard'
                      : 'fa-coffee'
                  } fa-2x ${
                    moodMode === mood ? 'text-[#f3a952]' : 'text-[#4e5054]'
                  }`}></i>
                  <span className={`${moodMode === mood ? 'text-[#ffff]' : 'text-[#4e5054]'}`}>{mood.charAt(0).toUpperCase() + mood.slice(1)}</span>
                </div>
              ))}
            </div>

            <div className="my-6">
              <Stack 
                direction="row" 
                spacing={2} 
                sx={{ mb: 1 }}
                alignItems="center"
                >
                <i className="fas fa-volume-down fa-lg text-[#f3a952]"></i>
                <Slider
                  value={volumeValue}
                  onChange={handleVolumeChange}
                 
                  sx={{
                    height: 10,
                    color: '#f3a952',
                    '& .MuiSlider-rail': {
                      backgroundColor: '#4e5054',
                    },
                  }}
                />
                <i className="fas fa-volume-up fa-lg text-[#f3a952]"></i>
              </Stack>
            </div>

            <h5 className="font-semibold mb-2">Background Noise</h5>
            <div className="overflow-y-auto h-60 w-full p-2 no-scrollbar">
            <div className="flex justify-between items-center mb-3">
                  <span className='text-[#4e5054]'>
                    City rain
                    </span>
                  <Slider
                    value={rainValue}
                    onChange={handleRainSliderChange}
                    className="w-2/3"
                    sx={{
                      height: 10,
                      width: 180,
                      color: '#f3a952',
                      '& .MuiSlider-rail': {
                        backgroundColor: '#4e5054',
                      },
                    }}
                  />
                </div>
              {sounds.map(({ label, value, setValue }) => (
                <div key={label} className="flex justify-between items-center mb-3">
                  <span className='text-[#4e5054]'>
                    {label}
                    </span>
                  <Slider
                    value={value}
                    onChange={(_, newValue) => setValue(newValue as number)}
                    className="w-2/3"
                    sx={{
                      height: 10,
                      width: 180,
                      color: '#f3a952',
                      '& .MuiSlider-rail': {
                        backgroundColor: '#4e5054',
                      },
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          aria-label="Focus and to-do list"
          className={`p-3 text-xl sm:p-4 sm:text-3xl ${openFocus ? 'text-yellow-500' : ''}`}
          onClick={toggleFocus}
        >
          <i className="fas fa-book-reader"></i>
        </button>

        {openFocus && (
          <div className={PANEL}>
            {closeButton(toggleFocus)}
            <h4 className="text-lg font-semibold">Focus Mode</h4>
            {inSession ? (
              <p className="py-3 text-sm text-white/70">
                Your Pomodoro is running. Use the buttons under the timer to pause or end it.
              </p>
            ) : (
              <button
                type="button"
                className="my-3 w-full rounded-lg bg-orange-500 py-2.5 font-semibold hover:bg-orange-600"
                onClick={() => {
                  setOpenFocus(false);
                  onOpenFocus();
                }}
              >
                Set up Pomodoro
              </button>
            )}
            <h4 className="pt-2 text-lg font-semibold ">To-do List</h4>
            <TodoList />
          </div>
        )}
      </div>
    </div>
  );
};

export default ModifierBoard;
