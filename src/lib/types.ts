export interface Player {
  id: number;
  name: string;
  position?: string;
  team: string;
  nationality: string;
  age: number;
  imageUrl: string;
  imageHint: string;
  stats: PlayerStats;
  attributes: PlayerAttributes[];
}

export interface PlayerStats {
  season: string;
  matchesPlayed: number;
  minutes: number;
  goals: number;
  assists: number;
  shots: number;
  passAccuracy: number | null;
  dribblesCompleted: number | null;
  tackles: number | null;
  shotAccuracy: number | null;
  dribbleSuccessRate: number | null;
  teamOfTheWeek?: number;
  touches?: number;
  bigChancesCreated?: number;
  keyPasses?: number;
  interceptions?: number;
  clearances?: number;
  shotsPerGame: number;
  dribblesPerGame: number;
  tacklesPerGame: number;
  minutesPerGame: number;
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
export interface StatsBombAuth {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export interface StatsBombStats {
  games: number;
  goals?: number;
  assists?: number;
  shots?: number;
  pass_success_rate?: number;
  dribbles_completed?: number;
  tackles?: number;
  minutes?: number;
  shot_accuracy?: number;
  dribble_success_rate?: number;
  team_of_the_week_appearances?: number;
  touches?: number;
  big_chances_created?: number;
  key_passes?: number;
  interceptions?: number;
  clearances?: number;
}

export interface StatsBombPlayer {
  player_id: number;
  player_name: string;
  player_nickname: string | null;
  country_name: string;
  team_name: string;
  season_name: string;
  positions: { position_id: number, position_name: string }[];
  stats: StatsBombStats;
}

export interface StatsBombCompetition {
    competition_id: number;
    country_name: string;
    competition_name: string;
    competition_gender: string;
    seasons: {
        season_id: number;
        season_name: string;
    }[];
}