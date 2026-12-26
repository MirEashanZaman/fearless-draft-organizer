export type Role = 'Top' | 'Jg' | 'Mid' | 'Bot' | 'Sup';

export type DamageType = 'AD' | 'AP' | 'Hybrid' | 'Tank';

export type Side = 'BLUE' | 'RED';

export type ActionType = 'BAN' | 'PICK';

export type DraftPhase = 'BAN_1' | 'PICK_1' | 'BAN_2' | 'PICK_2';

export type SeriesFormat = 'Bo3' | 'Bo5';

export type FearlessMode = 'SOFT' | 'HARD';

export interface Champion {
  id: string;
  name: string;
  roles: Role[];
  damageType: DamageType;
  engage: boolean;
  imageUrl: string;
}

export interface DraftAction {
  step: number;
  side: Side;
  type: ActionType;
  phase: DraftPhase;
  slotIndex: number;
}

export interface GameState {
  blueBans: (string | null)[];
  redBans: (string | null)[];
  bluePicks: (string | null)[];
  redPicks: (string | null)[];
  stepIndex: number;
  notes: string;
}

export interface SeriesState {
  format: SeriesFormat;
  fearlessMode: FearlessMode;
  currentGameIndex: number;
  games: GameState[];
}

export const DRAFT_ORDER: readonly DraftAction[] = [
  { step: 0, side: 'BLUE', type: 'BAN', phase: 'BAN_1', slotIndex: 0 },
  { step: 1, side: 'RED', type: 'BAN', phase: 'BAN_1', slotIndex: 0 },
  { step: 2, side: 'BLUE', type: 'BAN', phase: 'BAN_1', slotIndex: 1 },
  { step: 3, side: 'RED', type: 'BAN', phase: 'BAN_1', slotIndex: 1 },
  { step: 4, side: 'BLUE', type: 'BAN', phase: 'BAN_1', slotIndex: 2 },
  { step: 5, side: 'RED', type: 'BAN', phase: 'BAN_1', slotIndex: 2 },
  { step: 6, side: 'BLUE', type: 'PICK', phase: 'PICK_1', slotIndex: 0 },
  { step: 7, side: 'RED', type: 'PICK', phase: 'PICK_1', slotIndex: 0 },
  { step: 8, side: 'RED', type: 'PICK', phase: 'PICK_1', slotIndex: 1 },
  { step: 9, side: 'BLUE', type: 'PICK', phase: 'PICK_1', slotIndex: 1 },
  { step: 10, side: 'BLUE', type: 'PICK', phase: 'PICK_1', slotIndex: 2 },
  { step: 11, side: 'RED', type: 'PICK', phase: 'PICK_1', slotIndex: 2 },
  { step: 12, side: 'RED', type: 'BAN', phase: 'BAN_2', slotIndex: 3 },
  { step: 13, side: 'BLUE', type: 'BAN', phase: 'BAN_2', slotIndex: 3 },
  { step: 14, side: 'RED', type: 'BAN', phase: 'BAN_2', slotIndex: 4 },
  { step: 15, side: 'BLUE', type: 'BAN', phase: 'BAN_2', slotIndex: 4 },
  { step: 16, side: 'RED', type: 'PICK', phase: 'PICK_2', slotIndex: 3 },
  { step: 17, side: 'BLUE', type: 'PICK', phase: 'PICK_2', slotIndex: 3 },
  { step: 18, side: 'BLUE', type: 'PICK', phase: 'PICK_2', slotIndex: 4 },
  { step: 19, side: 'RED', type: 'PICK', phase: 'PICK_2', slotIndex: 4 },
];
