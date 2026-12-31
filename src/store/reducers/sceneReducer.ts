import { SET_SCENE } from "../types/actionType";

// In the order the scene button steps through them; the first one is the default
export const SCENES = ['room', 'meadow', 'valley', 'village', 'journey'] as const;

export type Scene = (typeof SCENES)[number];

interface SceneState {
  scene: Scene;
}

interface Action {
  type: string;
  scene?: Scene;
}

const INITIAL_STATE: SceneState = {
  scene: SCENES[0],
};

const sceneReducer = (state: SceneState = INITIAL_STATE, action: Action): SceneState => {
  switch (action.type) {
    case SET_SCENE:
      return {
        ...state,
        scene: action.scene || state.scene,
      };
    default:
      return state;
  }
};

export default sceneReducer;
