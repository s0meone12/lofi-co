import { SET_SCENE } from "../types/actionType";

export type Scene = 'room' | 'harbour';

interface SceneState {
  scene: Scene;
}

interface Action {
  type: string;
  scene?: Scene;
}

const INITIAL_STATE: SceneState = {
  scene: 'room',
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
