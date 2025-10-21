export interface Player {
  id: number;
  name: string;
  position?: string; // More flexible for API data
  age: number;
  team: string;
  nationality: string;
  imageUrl: string;
  imageHint: string;
  stats: PlayerStats;
  attributes: PlayerAttributes[];
}

export interface PlayerStats {
  season: string;
  matchesPlayed: number;
  goals: number;
  assists: number;
  shotsPerGame: number;
  passSuccessRate: number;
  dribblesPerGame: number;
  tacklesPerGame: number;
  minutesPerGame?: number;
  teamOfTheWeek?: number;
  touches?: number;
  bigChancesCreated?: number;
  keyPasses?: number;
  interceptions?: number;
  clearances?: number;
}

export interface PlayerAttributes {
  subject: string;
  value: number;
}

export interface TeamFitAnalyzerOutput {
  fitAnalysis: string;
  keyStrengths: string;
  areasForImprovement: string;
}

// StatsBomb API Types
export interface StatsBombStats {
  games: number;
  goals: number;
  assists: number;
  shots: number;
  pass_success: number;
  dribbles_completed: number;
  tackles: number;
  minutes: number;
  shots_on_target_accuracy: number;
  dribble_success: number;
}

export interface StatsBombPlayer {
  player_id: number;
  player_name: string;
  player_nickname: string | null;
  country_name: string;
  team_name: string;
  season_name: string;
  positions: { position_id: number, position: string }[];
  stats: StatsBombStats;
}
