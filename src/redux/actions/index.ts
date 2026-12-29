import {
    // SET_USER,
    SET_MODE,
    SET_RAIN,
    SET_MOOD,
    SET_VOLUME,
    SET_SCENE,
  } from '@/store/types/actionType';
import type { Scene } from '@/store/reducers/sceneReducer';
import { Dispatch } from 'redux';

type AppActions = SetModeAction | SetRainAction | SetMoodAction | SetVolumeAction;


  interface SetModeAction {
    type: typeof SET_MODE;
    mode: string;
  }
  
  interface SetRainAction {
    type: typeof SET_RAIN;
    rainMode: string;
    rainValue: number;
  }
  
  interface SetMoodAction {
    type: typeof SET_MOOD;
    moodMode: string;
  }
  
  interface SetVolumeAction {
    type: typeof SET_VOLUME;
    volumeValue: number;
  }


  export const setMode = (payload: string): SetModeAction => ({
    type: SET_MODE,
    mode: payload,
  });
  
  export const setRain = (payload: string, value: number): SetRainAction => ({
    type: SET_RAIN,
    rainMode: payload,
    rainValue: value,
  });
  
  export const setMood = (payload: string): SetMoodAction => ({
    type: SET_MOOD,
    moodMode: payload,
  });
  
  export const setVolume = (payload: number): SetVolumeAction => ({
    type: SET_VOLUME,
    volumeValue: payload,
  });

  export const setScene = (payload: Scene) => ({
    type: SET_SCENE,
    scene: payload,
  });

  export function changeDayNight(currentStatus: string) {
    let status: string;
    if (currentStatus === 'day') status = 'night';
    else if (currentStatus === 'night') status = 'day';
  
    return (dispatch: Dispatch<AppActions>) => {
      dispatch(setMode(status));
    };
  }
  
  export function changeMoodStatus(currentStatus: string) {
    return (dispatch: Dispatch<AppActions>) => {
      dispatch(setMood(currentStatus));
    };
  }
  
  export function changeVolume(currentStatus: number) {
    return (dispatch: Dispatch<AppActions>) => {
      dispatch(setVolume(currentStatus));
    };
  }