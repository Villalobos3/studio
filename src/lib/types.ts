export interface Player {
  id: number;
  name: string;
  position?: 'LW' | 'ST' | 'RW' | 'CAM' | 'CM' | 'CDM' | 'LB' | 'CB' | 'RB' | 'GK';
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
