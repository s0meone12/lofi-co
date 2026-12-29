import { combineReducers } from "@reduxjs/toolkit";
import modeReducer from "./modeReducer";
import rainReducer from "./rainReducer";
import moodReducer from "./moodReducer";
import volumeReducer from "./volumeReducer";
import sceneReducer from "./sceneReducer";


// Root reducer with proper typing
export const rootReducer = combineReducers({
  modeState: modeReducer,
  rainState: rainReducer,
  moodState: moodReducer,
  volumeState: volumeReducer,
  sceneState: sceneReducer,
});

// Type definition for the state managed by rootReducer
export type RootState = ReturnType<typeof rootReducer>;
