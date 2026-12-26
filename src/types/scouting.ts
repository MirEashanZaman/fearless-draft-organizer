import { Role } from '@/types/draft';

export interface OpponentChampionStat {
  championId: string;
  role: Role;
  picks: number;
  bans: number;
  note?: string;
}

export interface OpponentTeamProfile {
  id: string;
  name: string;
  region: string;
  gamesPlayed: number;
  sourceLabel: string;
  champions: OpponentChampionStat[];
}

export type AttritionStatus = 'AVAILABLE' | 'LOCKED';

export interface OpponentChampionAttrition extends OpponentChampionStat {
  status: AttritionStatus;
  lockedInGame?: number;
}

export interface OpponentAttritionSummary {
  champions: OpponentChampionAttrition[];
  comfortTotal: number;
  comfortRemaining: number;
  comfortRemainingPct: number;
}
