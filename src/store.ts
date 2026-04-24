import { create } from 'zustand';
import { GameState, WeaponType, Dialogue, Quest, PlayerData } from './types';

interface GameStore extends GameState {
  setGeneratorOn: (on: boolean) => void;
  toggleLight: (room: 'basement' | 'kitchen' | 'upstairs') => void;
  toggleFlashlight: () => void;
  setFlashlightBattery: (val: number | ((prev: number) => number)) => void;
  setActiveWeapon: (weapon: WeaponType) => void;
  setGameOver: (isOver: boolean) => void;
  triggerJumpscare: () => void;
  setDialogue: (dialogue: Dialogue | null) => void;
  completeQuest: (id: string) => void;
  updateRemotePlayer: (id: string, data: Partial<PlayerData>) => void;
  removeRemotePlayer: (id: string) => void;
  setRoomId: (id: string) => void;
  resetGame: () => void;
}

const initialQuests: Quest[] = [
  { id: 'restore', title: 'Power Restoration', description: 'Find the generator in the basement and fix it.', isCompleted: false },
  { id: 'survival', title: 'Eerie Silence', description: 'Survive the night and avoid the shadows.', isCompleted: false },
  { id: 'escape', title: 'The Front Lawn', description: 'Return to the front yard to escape.', isCompleted: false },
];

const initialState: GameState = {
  generatorOn: false,
  basementLightOn: false,
  kitchenLightOn: false,
  upstairsLightOn: false,
  flashlightOn: false,
  flashlightBattery: 1,
  activeWeapon: 'knife',
  isGameOver: false,
  isJumpscare: false,
  currentQuest: 'restore',
  quests: initialQuests,
  dialogue: null,
  remotePlayers: {},
  roomId: 'lobby',
};

export const useGameStore = create<GameStore>((set) => ({
  ...initialState,
  setGeneratorOn: (on) => set((state) => {
    if (on && !state.generatorOn) {
      // Logic for completing the first quest
      const newQuests = state.quests.map(q => q.id === 'restore' ? { ...q, isCompleted: true } : q);
      return { generatorOn: true, quests: newQuests, currentQuest: 'survival' };
    }
    return { generatorOn: on };
  }),
  toggleLight: (room) => set((state) => ({
    [`${room}LightOn`]: !state[`${room}LightOn` as keyof GameState]
  })),
  toggleFlashlight: () => set((state) => ({
    flashlightOn: state.flashlightBattery > 0 ? !state.flashlightOn : false
  })),
  setFlashlightBattery: (val) => set((state) => ({
    flashlightBattery: typeof val === 'function' ? val(state.flashlightBattery) : val,
    flashlightOn: (typeof val === 'function' ? val(state.flashlightBattery) : val) <= 0 ? false : state.flashlightOn
  })),
  setActiveWeapon: (weapon) => set({ activeWeapon: weapon }),
  setGameOver: (isOver) => set({ isGameOver: isOver }),
  triggerJumpscare: () => {
    set({ isJumpscare: true });
    setTimeout(() => set({ isJumpscare: false }), 2000);
  },
  setDialogue: (dialogue) => set({ dialogue }),
  completeQuest: (id) => set((state) => ({
    quests: state.quests.map(q => q.id === id ? { ...q, isCompleted: true } : q)
  })),
  updateRemotePlayer: (id, data) => set((state) => ({
    remotePlayers: {
      ...state.remotePlayers,
      [id]: { ...(state.remotePlayers[id] || { id, position: [0, 0, 0], rotation: [0, 0, 0], activeWeapon: 'knife' }), ...data }
    }
  })),
  removeRemotePlayer: (id) => set((state) => {
    const { [id]: _, ...rest } = state.remotePlayers;
    return { remotePlayers: rest };
  }),
  setRoomId: (id) => set({ roomId: id }),
  resetGame: () => set(initialState),
}));
