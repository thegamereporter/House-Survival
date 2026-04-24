export const GRID_SIZE = 1;
export const WALL_HEIGHT = 4;
export const HOUSE_SIZE = 12;
export const YARD_SIZE = 30;

export type WeaponType = 'knife' | 'axe';

export interface Dialogue {
  text: string;
  sender: string;
  timestamp: number;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  isCompleted: boolean;
}

export interface PlayerData {
  id: string;
  position: [number, number, number];
  rotation: [number, number, number];
  activeWeapon: WeaponType;
}

export interface GameState {
  generatorOn: boolean;
  basementLightOn: boolean;
  kitchenLightOn: boolean;
  upstairsLightOn: boolean;
  flashlightOn: boolean;
  flashlightBattery: number;
  activeWeapon: WeaponType;
  isGameOver: boolean;
  isJumpscare: boolean;
  currentQuest: string; // quest ID
  quests: Quest[];
  dialogue: Dialogue | null;
  remotePlayers: Record<string, PlayerData>;
  roomId: string;
}
